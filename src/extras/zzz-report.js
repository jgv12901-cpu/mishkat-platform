// زر «بلّغ عن خطأ» في الدروس والتدريبات: الطالب يبعت ملاحظة، والملاحظات بتتجمع للمعلم في جدول واحد.
var __repOrigFetch = worker_default.fetch;
var __repReady = false;

async function __repTables(env) {
  if (__repReady) return;
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS reports (id TEXT PRIMARY KEY, kind TEXT, ref_id TEXT, title TEXT, grade TEXT, subject TEXT, note TEXT, page TEXT, user_id TEXT, created_at TEXT, status TEXT)"
  ).run();
  __repReady = true;
}

worker_default.fetch = async function (req, env, ctx) {
  let path = "";
  try {
    path = new URL(req.url).pathname;
  } catch (e) {
    return __repOrigFetch(req, env, ctx);
  }

  // إرسال بلاغ
  if (path === "/api/report" && req.method === "POST") {
    let body = {};
    try {
      body = await req.json();
    } catch (e) {
      body = {};
    }
    const kind = String(body.kind || "").slice(0, 20);
    const refId = String(body.id || "").slice(0, 120);
    if (!kind || !refId) return json({ error: "\u0628\u0644\u0627\u063a \u063a\u064a\u0631 \u0645\u0643\u062a\u0645\u0644" }, 400);
    try {
      await __repTables(env);
      const user = await currentUser(req, env);
      const id = "r_" + randomHex(8);
      await env.DB.prepare(
        "INSERT INTO reports (id, kind, ref_id, title, grade, subject, note, page, user_id, created_at, status) VALUES (?,?,?,?,?,?,?,?,?,?,?)"
      )
        .bind(
          id, kind, refId,
          String(body.title || "").slice(0, 200),
          String(body.grade || "").slice(0, 12),
          String(body.subject || "").slice(0, 20),
          String(body.note || "").slice(0, 1200),
          String(body.page || "").slice(0, 300),
          user ? user.id : "",
          new Date().toISOString(),
          "new"
        )
        .run();
      return json({ ok: true, id });
    } catch (e) {
      return json({ error: "\u062a\u0639\u0630\u0631 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0628\u0644\u0627\u063a" }, 500);
    }
  }

  // قائمة البلاغات (للمعلم فقط)
  if (path === "/api/reports" && req.method === "GET") {
    const user = await currentUser(req, env);
    if (!user || user.role !== "teacher") return json({ error: "\u063a\u064a\u0631 \u0645\u0633\u0645\u0648\u062d" }, 403);
    try {
      await __repTables(env);
      const rows = await env.DB.prepare("SELECT * FROM reports ORDER BY created_at DESC LIMIT 300").all();
      return json({ reports: rows.results || [] });
    } catch (e) {
      return json({ reports: [] });
    }
  }

  return __repOrigFetch(req, env, ctx);
};
