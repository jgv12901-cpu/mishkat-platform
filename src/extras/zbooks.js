// ===== مكتبة الكتب: كتب PDF ملك عام مخزّنة داخل المنصة، مرقّمة بفهرس =====
// كل كتاب: رقم ثابت، عنوان، مؤلف، تصنيف، حقبة، ملاحظة، وملف PDF في جدول files (kind = 'book')
const __LIB_CHUNK = 700000;
const __LIB_MAX = 40 * 1024 * 1024;

function __libRemote(fileId) {
  // file_id for a proxied book looks like: remote:<archive.org identifier>:<pdf file name>
  if (typeof fileId !== "string" || fileId.indexOf("remote:") !== 0) return null;
  const rest = fileId.slice(7);
  const cut = rest.lastIndexOf(":");
  if (cut < 1) return null;
  return { id: rest.slice(0, cut), file: rest.slice(cut + 1) };
}

function __libMeta(row) {
  const remote = __libRemote(row.file_id);
  return {
    n: row.n,
    title: row.title,
    author: row.author || "",
    category: row.category || "عام",
    era: row.era || "",
    note: row.note || "",
    size: row.size || 0,
    parts: row.parts || 1,
    fileId: row.file_id,
    remote: !!remote,
    kind: /^(ws|text):/.test(String(row.file_id || "")) ? "text" : "pdf",
    source: row.src_item || "",
    license: row.rights_basis || "",
    url: /^(ws|text):/.test(String(row.file_id || "")) ? "#/t/" + row.n
      : (remote ? "/api/library/bookfile/" + row.n : "/books/" + row.n + ".pdf"),
    dl: /^(ws|text):/.test(String(row.file_id || "")) ? "" : (remote ? "/api/library/bookfile/" + row.n + "?dl=1" : "/books/" + row.n + ".pdf"),
  };
}

var __libBooksOrigFetch = worker_default.fetch;
worker_default.fetch = async function (req, env, ctx) {
  const url = new URL(req.url);
  const path = url.pathname;

  if (path === "/api/library/catalog" && req.method === "GET") {
    const rows = await env.DB.prepare(
      "SELECT b.n, b.title, b.author, b.category, b.era, b.note, b.file_id, f.size, b.parts, b.cleared, b.src_item, b.rights_basis FROM library_books b LEFT JOIN files f ON f.id = b.file_id WHERE COALESCE(b.cleared,1)=1 ORDER BY b.n ASC LIMIT 500"
    ).all();
    const books = (rows.results || []).map(__libMeta);
    const cats = {};
    for (const b of books) cats[b.category || "عام"] = (cats[b.category || "عام"] || 0) + 1;
    return json({ total: books.length, books, categories: cats });
  }

  if (path === "/api/library/add" && req.method === "POST") {
    const user = await currentUser(req, env);
    if (!user || user.role !== "teacher") return json({ error: "غير مسموح" }, 403);
    let form;
    try {
      form = await req.formData();
    } catch (e) {
      return json({ error: "اختر ملف الكتاب" }, 400);
    }
    const f = form.get("file");
    if (!f || typeof f === "string") return json({ error: "اختر ملف الكتاب" }, 400);
    const filename = String(f.name || "book.pdf");
    if (!/pdf$/i.test(filename) && !/pdf/.test(String(f.type || ""))) return json({ error: "الكتاب لازم يكون PDF" }, 400);
    const bytes = new Uint8Array(await f.arrayBuffer());
    if (!bytes.length) return json({ error: "الملف فارغ" }, 400);
    if (bytes.length > __LIB_MAX) return json({ error: "حجم الملف أكبر من ٤٠ ميجابايت" }, 413);

    const title = String(form.get("title") || "").trim().slice(0, 180) || filename.replace(/\.[a-z0-9]+$/i, "");
    const author = String(form.get("author") || "").trim().slice(0, 120);
    const category = String(form.get("category") || "عام").trim().slice(0, 60);
    const era = String(form.get("era") || "").trim().slice(0, 120);
    const note = String(form.get("note") || "").trim().slice(0, 400);

    const id = "bk_" + randomHex(8);
    const chunks = Math.max(1, Math.ceil(bytes.length / __LIB_CHUNK));
    const now = new Date().toISOString();
    await env.DB.prepare(
      "INSERT INTO files (id, title, filename, mime, size, chunks, uploaded_by, created_at, kind) VALUES (?,?,?,?,?,?,?,?,?)"
    )
      .bind(id, title, filename, "application/pdf", bytes.length, chunks, user.id, now, "book")
      .run();
    for (let start = 0; start < chunks; start += 4) {
      const batch = [];
      for (let i = start; i < Math.min(start + 4, chunks); i++) {
        const part = bytes.subarray(i * __LIB_CHUNK, Math.min((i + 1) * __LIB_CHUNK, bytes.length));
        batch.push(env.DB.prepare("INSERT INTO file_chunks (file_id, idx, data) VALUES (?,?,?)").bind(id, i, part));
      }
      await env.DB.batch(batch);
    }

    const maxRow = await env.DB.prepare("SELECT COALESCE(MAX(n), 0) AS mx FROM library_books").first();
    const n = Number((maxRow && maxRow.mx) || 0) + 1;
    await env.DB.prepare(
      "INSERT INTO library_books (n, title, author, category, era, note, file_id, created_at) VALUES (?,?,?,?,?,?,?,?)"
    )
      .bind(n, title, author, category, era, note, id, now)
      .run();
    return json({ book: __libMeta({ n, title, author, category, era, note, file_id: id, size: bytes.length }) });
  }

  // تنزيل الكتاب ببثّ متدرج (لا يُجمَّع الملف كاملًا في الذاكرة)
  const pdf = path.match(/^\/api\/library\/pdf\/(\d{1,4})$/);
  if (pdf && req.method === "GET") {
    const row = await env.DB.prepare(
      "SELECT f.id, f.filename, f.mime, f.size, f.chunks, b.title FROM library_books b JOIN files f ON f.id = b.file_id WHERE b.n = ?"
    )
      .bind(Number(pdf[1]))
      .first();
    if (!row) return new Response("لا يوجد كتاب بهذا الرقم", { status: 404 });
    const wantDl = url.searchParams.get("dl") === "1";
    const headers = new Headers();
    headers.set("content-type", row.mime || "application/pdf");
    headers.set("content-length", String(row.size));
    headers.set(
      "content-disposition",
      (wantDl ? "attachment" : "inline") + "; filename*=UTF-8''" + encodeURIComponent(row.filename || "book.pdf")
    );
    headers.set("cache-control", "public, max-age=86400");
    headers.set("access-control-allow-origin", "*");

    let idx = 0;
    const total = Number(row.chunks) || 1;
    const stream = new ReadableStream({
      async pull(controller) {
        if (idx >= total) { controller.close(); return; }
        const start = idx;
        const end = Math.min(start + 3, total);
        idx = end;
        try {
          const res = await env.DB.prepare(
            "SELECT idx, data FROM file_chunks WHERE file_id = ? AND idx >= ? AND idx < ? ORDER BY idx"
          ).bind(row.id, start, end).all();
          for (const r of res.results || []) {
            const d = r.data;
            let u8;
            if (d instanceof ArrayBuffer) u8 = new Uint8Array(d);
            else if (d && d.buffer instanceof ArrayBuffer) u8 = new Uint8Array(d.buffer, d.byteOffset, d.byteLength);
            else u8 = Uint8Array.from(d || []);
            controller.enqueue(u8);
          }
        } catch (e) {
          controller.error(e);
        }
      },
    });
    return new Response(stream, { status: 200, headers });
  }


  const textroute = path.match(/^\/api\/library\/text\/(\d{1,4})$/);
  if (textroute && req.method === "GET") {
    const n = Number(textroute[1]);
    const row = await env.DB.prepare(
      "SELECT b.n, b.title, b.author, b.category, b.note, b.file_id, b.cleared, b.src_item, b.rights_basis FROM library_books b WHERE b.n = ?"
    ).bind(n).first();
    if (!row || row.cleared === 0) return json({ error: "لا يوجد كتاب بهذا الرقم" }, 404);
    const parts = await env.DB.prepare(
      "SELECT body FROM book_text_parts WHERE n = ? ORDER BY idx ASC"
    ).bind(n).all();
    if (!parts.results || !parts.results.length) return json({ error: "لا يوجد نص لهذا الكتاب" }, 404);
    return json({ book: __libMeta(row), parts: parts.results.map((r) => r.body) });
  }

  const bookfile = path.match(/^\/api\/library\/bookfile\/(\d{1,4})$/);
  if (bookfile && req.method === "GET") {
    const row = await env.DB.prepare(
      "SELECT b.n, b.title, b.file_id, b.cleared FROM library_books b WHERE b.n = ?"
    )
      .bind(Number(bookfile[1]))
      .first();
    if (!row || row.cleared === 0) return json({ error: "لا يوجد كتاب بهذا الرقم" }, 404);
    const remote = __libRemote(row.file_id);
    if (!remote) return Response.redirect("/books/" + row.n + ".pdf", 302);
    const target = "https://archive.org/download/" + encodeURIComponent(remote.id) + "/" + encodeURIComponent(remote.file);
    const headers = { "content-type": "application/pdf", "cache-control": "public, max-age=86400" };
    if (url.searchParams.get("dl") === "1") {
      headers["content-disposition"] = "attachment; filename=\"book-" + row.n + ".pdf\"";
    } else {
      headers["content-disposition"] = "inline; filename=\"book-" + row.n + ".pdf\"";
    }
    const range = req.headers.get("range");
    if (range) headers["range"] = range;
    let upstream;
    try {
      upstream = await fetch(target, { headers: range ? { range } : {}, redirect: "follow" });
    } catch (e) {
      return json({ error: "تعذّر جلب ملف الكتاب الآن، حاول بعد قليل" }, 502);
    }
    if (!upstream.ok && upstream.status !== 206) {
      return json({ error: "ملف الكتاب غير متاح حاليًا على المصدر" }, 502);
    }
    headers["content-type"] = "application/pdf";
    if (upstream.headers.get("content-length")) headers["content-length"] = upstream.headers.get("content-length");
    if (upstream.headers.get("content-range")) headers["content-range"] = upstream.headers.get("content-range");
    if (upstream.headers.get("accept-ranges")) headers["accept-ranges"] = upstream.headers.get("accept-ranges");
    return new Response(upstream.body, { status: upstream.status === 206 ? 206 : 200, headers });
  }

  const one = path.match(/^\/api\/library\/book\/(\d{1,4})$/);
  if (one && req.method === "GET") {
    const row = await env.DB.prepare(
      "SELECT b.n, b.title, b.author, b.category, b.era, b.note, b.file_id, f.size, b.parts, b.cleared, b.src_item, b.rights_basis FROM library_books b LEFT JOIN files f ON f.id = b.file_id WHERE b.n = ?"
    )
      .bind(Number(one[1]))
      .first();
    if (!row || row.cleared === 0) return json({ error: "لا يوجد كتاب بهذا الرقم" }, 404);
    return json({ book: __libMeta(row) });
  }

  const del = path.match(/^\/api\/library\/book\/(\d{1,4})$/);
  if (del && req.method === "DELETE") {
    const user = await currentUser(req, env);
    if (!user || user.role !== "teacher") return json({ error: "غير مسموح" }, 403);
    const row = await env.DB.prepare("SELECT file_id FROM library_books WHERE n = ?").bind(Number(del[1])).first();
    if (!row) return json({ error: "لا يوجد كتاب بهذا الرقم" }, 404);
    await env.DB.prepare("DELETE FROM file_chunks WHERE file_id = ?").bind(row.file_id).run();
    await env.DB.prepare("DELETE FROM files WHERE id = ?").bind(row.file_id).run();
    await env.DB.prepare("DELETE FROM library_books WHERE n = ?").bind(Number(del[1])).run();
    return json({ ok: true });
  }

  return __libBooksOrigFetch(req, env, ctx);
};
