// ===== العروض التقديمية (بور بوينت): رفع المعلم + عرض للطلاب =====
// التخزين في D1 على أجزاء (BLOB) لأن الحساب مش مفعّل عليه KV/R2،
// وحد الصف في D1 حوالي ٢ ميجابايت، فبنقسم الملف لأجزاء ٧٠٠ كيلوبايت.
const __SLIDE_MAX = 20 * 1024 * 1024;
const __SLIDE_CHUNK = 700000;

function __slideOk(mime, name) {
  const n = String(name || "").toLowerCase();
  return (
    /pdf$/.test(n) ||
    /pptx?$/.test(n) ||
    /\.odp$/.test(n) ||
    /presentation|pdf|powerpoint|opendocument/.test(String(mime || ""))
  );
}

function __slideMime(mime, name) {
  const n = String(name || "").toLowerCase();
  if (/pdf$/.test(n)) return "application/pdf";
  if (/pptx$/.test(n)) return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
  if (/ppt$/.test(n)) return "application/vnd.ms-powerpoint";
  if (/odp$/.test(n)) return "application/vnd.oasis.opendocument.presentation";
  return mime || "application/octet-stream";
}

function __slideMeta(row) {
  return {
    id: row.id,
    title: row.title,
    filename: row.filename,
    mime: row.mime,
    size: row.size,
    at: row.created_at,
    url: "/api/files/" + row.id + "/download",
    kind: /pdf/.test(row.mime) ? "pdf" : "office",
  };
}

var __slidesOrigFetch = worker_default.fetch;
worker_default.fetch = async function (req, env, ctx) {
  const url = new URL(req.url);
  const path = url.pathname;

  if (path === "/api/files" && req.method === "GET") {
    const rows = await env.DB.prepare(
      "SELECT id, title, filename, mime, size, created_at FROM files ORDER BY created_at DESC LIMIT 200"
    ).all();
    return json({ files: (rows.results || []).map(__slideMeta) });
  }

  if (path === "/api/files" && req.method === "POST") {
    const user = await currentUser(req, env);
    if (!user || user.role !== "teacher") return json({ error: "\u063a\u064a\u0631 \u0645\u0633\u0645\u0648\u062d" }, 403);
    let form;
    try {
      form = await req.formData();
    } catch (e) {
      return json({ error: "\u0627\u062e\u062a\u0631 \u0645\u0644\u0641 \u0627\u0644\u0639\u0631\u0636" }, 400);
    }
    const f = form.get("file");
    if (!f || typeof f === "string") return json({ error: "\u0627\u062e\u062a\u0631 \u0645\u0644\u0641 \u0627\u0644\u0639\u0631\u0636" }, 400);
    const filename = String(f.name || "presentation.pptx");
    if (!__slideOk(f.type, filename)) {
      return json({ error: "\u0627\u0644\u0645\u0644\u0641 \u0644\u0627\u0632\u0645 \u064a\u0643\u0648\u0646 \u0628\u0648\u0631\u0628\u0648\u064a\u0646\u062a \u0623\u0648 PDF" }, 400);
    }
    const bytes = new Uint8Array(await f.arrayBuffer());
    if (!bytes.length) return json({ error: "\u0627\u0644\u0645\u0644\u0641 \u0641\u0627\u0631\u063a" }, 400);
    if (bytes.length > __SLIDE_MAX) {
      return json({ error: "\u062d\u062c\u0645 \u0627\u0644\u0645\u0644\u0641 \u0623\u0643\u0628\u0631 \u0645\u0646 20 \u0645\u064a\u062c\u0627\u0628\u0627\u064a\u062a" }, 413);
    }
    const title = String(form.get("title") || "").trim().slice(0, 140) || filename.replace(/\.[a-z0-9]+$/i, "");
    const id = "f_" + randomHex(8);
    const chunks = Math.max(1, Math.ceil(bytes.length / __SLIDE_CHUNK));
    const now = new Date().toISOString();
    await env.DB.prepare(
      "INSERT INTO files (id, title, filename, mime, size, chunks, uploaded_by, created_at) VALUES (?,?,?,?,?,?,?,?)"
    )
      .bind(id, title, filename, __slideMime(f.type, filename), bytes.length, chunks, user.id, now)
      .run();
    for (let start = 0; start < chunks; start += 4) {
      const batch = [];
      for (let i = start; i < Math.min(start + 4, chunks); i++) {
        const part = bytes.subarray(i * __SLIDE_CHUNK, Math.min((i + 1) * __SLIDE_CHUNK, bytes.length));
        batch.push(env.DB.prepare("INSERT INTO file_chunks (file_id, idx, data) VALUES (?,?,?)").bind(id, i, part));
      }
      await env.DB.batch(batch);
    }
    return json({ file: __slideMeta({ id, title, filename, mime: __slideMime(f.type, filename), size: bytes.length, created_at: now }) });
  }

  const dl = path.match(/^\/api\/files\/([\w-]+)\/download$/);
  if (dl && req.method === "GET") {
    const row = await env.DB.prepare("SELECT * FROM files WHERE id = ?").bind(dl[1]).first();
    if (!row) return json({ error: "\u0627\u0644\u0645\u0644\u0641 \u063a\u064a\u0631 \u0645\u0648\u062c\u0648\u062f" }, 404);
    const parts = [];
    for (let start = 0; start < row.chunks; start += 6) {
      const res = await env.DB.prepare(
        "SELECT idx, data FROM file_chunks WHERE file_id = ? AND idx >= ? AND idx < ? ORDER BY idx"
      )
        .bind(row.id, start, start + 6)
        .all();
      for (const r of res.results || []) {
        const d = r.data;
        if (d instanceof ArrayBuffer) parts.push(new Uint8Array(d));
        else if (d && d.buffer instanceof ArrayBuffer) parts.push(new Uint8Array(d.buffer, d.byteOffset, d.byteLength));
        else parts.push(Uint8Array.from(d || []));
      }
    }
    const out = new Uint8Array(row.size);
    let off = 0;
    for (const p of parts) {
      if (off + p.length > out.length) break;
      out.set(p, off);
      off += p.length;
    }
    return new Response(out, {
      headers: {
        "content-type": row.mime,
        "content-length": String(row.size),
        "content-disposition": "inline; filename*=UTF-8''" + encodeURIComponent(row.filename),
        "cache-control": "public, max-age=600",
        "access-control-allow-origin": "*",
      },
    });
  }

  const del = path.match(/^\/api\/files\/([\w-]+)$/);
  if (del && req.method === "DELETE") {
    const user = await currentUser(req, env);
    if (!user || user.role !== "teacher") return json({ error: "\u063a\u064a\u0631 \u0645\u0633\u0645\u0648\u062d" }, 403);
    await env.DB.prepare("DELETE FROM file_chunks WHERE file_id = ?").bind(del[1]).run();
    await env.DB.prepare("DELETE FROM files WHERE id = ?").bind(del[1]).run();
    return json({ ok: true });
  }

  return __slidesOrigFetch(req, env, ctx);
};
