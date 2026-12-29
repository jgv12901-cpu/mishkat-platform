// ===== مذكرات القدرات (PDF): رفع المعلم + عرض وتحميل للطلاب =====
// تُخزَّن في نفس جدول files مع kind = 'note'، والأجزاء في file_chunks.
const __NOTE_MAX = 20 * 1024 * 1024;
const __NOTE_CHUNK = 700000;

function __noteMeta(row) {
  return {
    id: row.id,
    title: row.title,
    filename: row.filename,
    mime: row.mime,
    size: row.size,
    at: row.created_at,
    url: "/api/files/" + row.id + "/download",
    dl: "/api/files/" + row.id + "/download?dl=1",
  };
}

var __notesOrigFetch = worker_default.fetch;
worker_default.fetch = async function (req, env, ctx) {
  const url = new URL(req.url);
  const path = url.pathname;

  // تنزيل الملف كمرفق بدل فتحه داخل الصفحة
  const dlFile = path.match(/^\/api\/files\/([\w-]+)\/download$/);
  if (dlFile && req.method === "GET" && url.searchParams.get("dl") === "1") {
    const res = await __notesOrigFetch(req, env, ctx);
    if (!res || !res.ok) return res;
    const row = await env.DB.prepare("SELECT filename FROM files WHERE id = ?").bind(dlFile[1]).first();
    const name = (row && row.filename) || "note.pdf";
    const headers = new Headers(res.headers);
    headers.set("content-disposition", "attachment; filename*=UTF-8''" + encodeURIComponent(name));
    return new Response(res.body, { status: res.status, headers });
  }

  if (path === "/api/notes" && req.method === "GET") {
    const rows = await env.DB.prepare(
      "SELECT id, title, filename, mime, size, created_at FROM files WHERE kind = 'note' ORDER BY created_at DESC LIMIT 200"
    ).all();
    return json({ notes: (rows.results || []).map(__noteMeta) });
  }

  if (path === "/api/notes" && req.method === "POST") {
    const user = await currentUser(req, env);
    if (!user || user.role !== "teacher") return json({ error: "\u063a\u064a\u0631 \u0645\u0633\u0645\u0648\u062d" }, 403);
    let form;
    try {
      form = await req.formData();
    } catch (e) {
      return json({ error: "\u0627\u062e\u062a\u0631 \u0645\u0644\u0641 \u0627\u0644\u0645\u0630\u0643\u0631\u0629" }, 400);
    }
    const f = form.get("file");
    if (!f || typeof f === "string") return json({ error: "\u0627\u062e\u062a\u0631 \u0645\u0644\u0641 \u0627\u0644\u0645\u0630\u0643\u0631\u0629" }, 400);
    const filename = String(f.name || "note.pdf");
    if (!/pdf$/i.test(filename) && !/pdf/.test(String(f.type || ""))) {
      return json({ error: "\u0627\u0644\u0645\u0630\u0643\u0631\u0629 \u0644\u0627\u0632\u0645 \u062a\u0643\u0648\u0646 PDF" }, 400);
    }
    const bytes = new Uint8Array(await f.arrayBuffer());
    if (!bytes.length) return json({ error: "\u0627\u0644\u0645\u0644\u0641 \u0641\u0627\u0631\u063a" }, 400);
    if (bytes.length > __NOTE_MAX) {
      return json({ error: "\u062d\u062c\u0645 \u0627\u0644\u0645\u0644\u0641 \u0623\u0643\u0628\u0631 \u0645\u0646 20 \u0645\u064a\u062c\u0627\u0628\u0627\u064a\u062a" }, 413);
    }
    const title = String(form.get("title") || "").trim().slice(0, 140) || filename.replace(/\.[a-z0-9]+$/i, "");
    const id = "n_" + randomHex(8);
    const chunks = Math.max(1, Math.ceil(bytes.length / __NOTE_CHUNK));
    const now = new Date().toISOString();
    await env.DB.prepare(
      "INSERT INTO files (id, title, filename, mime, size, chunks, uploaded_by, created_at, kind) VALUES (?,?,?,?,?,?,?,?,?)"
    )
      .bind(id, title, filename, "application/pdf", bytes.length, chunks, user.id, now, "note")
      .run();
    for (let start = 0; start < chunks; start += 4) {
      const batch = [];
      for (let i = start; i < Math.min(start + 4, chunks); i++) {
        const part = bytes.subarray(i * __NOTE_CHUNK, Math.min((i + 1) * __NOTE_CHUNK, bytes.length));
        batch.push(env.DB.prepare("INSERT INTO file_chunks (file_id, idx, data) VALUES (?,?,?)").bind(id, i, part));
      }
      await env.DB.batch(batch);
    }
    return json({ note: __noteMeta({ id, title, filename, mime: "application/pdf", size: bytes.length, created_at: now }) });
  }

  const delNote = path.match(/^\/api\/notes\/([\w-]+)$/);
  if (delNote && req.method === "DELETE") {
    const user = await currentUser(req, env);
    if (!user || user.role !== "teacher") return json({ error: "\u063a\u064a\u0631 \u0645\u0633\u0645\u0648\u062d" }, 403);
    await env.DB.prepare("DELETE FROM file_chunks WHERE file_id = ?").bind(delNote[1]).run();
    await env.DB.prepare("DELETE FROM files WHERE id = ? AND kind = 'note'").bind(delNote[1]).run();
    return json({ ok: true });
  }

  return __notesOrigFetch(req, env, ctx);
};
