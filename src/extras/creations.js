// ===== إبداعاتي: كتابات الطلاب مع موافقة المعلم =====
function __firstName(name) {
  const s = String(name || "").trim();
  return s.split(/\s+/)[0] || "طالب";
}

function __creationRow(r, withBody) {
  const out = {
    id: r.id,
    title: r.title,
    kind: r.kind || "",
    status: r.status,
    author: r.author_name ? __firstName(r.author_name) : "",
    at: r.created_at,
    note: r.teacher_note || ""
  };
  if (withBody) out.body = r.body;
  return out;
}

async function __creationsApi(req, env, url) {
  const rest = url.pathname.replace(/^\/api\/creations/, "");
  const method = req.method;
  const user = await currentUser(req, env);

  // المعرض: المنشور فقط — متاح للزوار أيضًا
  if (rest === "/showcase" && method === "GET") {
    const rows = await env.DB.prepare(
      "SELECT c.*, u.name AS author_name FROM creations c JOIN users u ON u.id = c.user_id WHERE c.status = 'approved' ORDER BY c.updated_at DESC LIMIT 100"
    ).all();
    return json({ creations: (rows.results || []).map((r) => __creationRow(r, true)) });
  }

  if (!user) return json({ error: "سجّل الدخول أولًا" }, 401);

  // إرسال إبداع جديد
  if ((rest === "" || rest === "/") && method === "POST") {
    const body = await req.json().catch(() => ({}));
    const title = String(body.title || "").trim();
    const text = String(body.body || "").trim();
    const kind = String(body.kind || "").trim().slice(0, 40);
    if (title.length < 3) return json({ error: "اكتب عنوانًا للعمل (٣ حروف على الأقل)." }, 400);
    if (title.length > 120) return json({ error: "العنوان طويل جدًا، اختصره." }, 400);
    if (text.length < 20) return json({ error: "اكتب العمل نفسه (٢٠ حرفًا على الأقل)." }, 400);
    if (text.length > 5000) return json({ error: "العمل طويل جدًا، أقصى حد ٥٠٠٠ حرف." }, 400);
    const id = "cr_" + randomHex(6);
    const now = new Date().toISOString();
    await env.DB.prepare(
      "INSERT INTO creations (id, user_id, title, body, kind, status, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?)"
    ).bind(id, user.id, title, text, kind, "pending", now, now).run();
    return json({ ok: true, creation: { id, title, kind, status: "pending", at: now } });
  }

  // إبداعاتي (الطالب)
  if (rest === "/mine" && method === "GET") {
    const rows = await env.DB.prepare("SELECT * FROM creations WHERE user_id = ? ORDER BY created_at DESC LIMIT 100").bind(user.id).all();
    return json({ creations: (rows.results || []).map((r) => __creationRow(r, true)) });
  }

  // للمعلم: المعلّق والمنشور
  if (rest === "/pending" && method === "GET") {
    if (user.role !== "teacher") return json({ error: "هذه الصفحة للمعلم فقط" }, 403);
    const rows = await env.DB.prepare(
      "SELECT c.*, u.name AS author_name FROM creations c JOIN users u ON u.id = c.user_id ORDER BY (c.status = 'pending') DESC, c.created_at DESC LIMIT 200"
    ).all();
    const all = (rows.results || []).map((r) => __creationRow(r, true));
    return json({ pending: all.filter((x) => x.status === "pending"), approved: all.filter((x) => x.status === "approved"), rejected: all.filter((x) => x.status === "rejected").slice(0, 20) });
  }

  // موافقة/رفض
  const act = rest.match(/^\/([\w-]+)\/(approve|reject)$/);
  if (act && method === "POST") {
    if (user.role !== "teacher") return json({ error: "هذه الصفحة للمعلم فقط" }, 403);
    const body = await req.json().catch(() => ({}));
    const note = String(body.note || "").trim().slice(0, 300);
    const status = act[2] === "approve" ? "approved" : "rejected";
    const row = await env.DB.prepare("SELECT id FROM creations WHERE id = ?").bind(act[1]).first();
    if (!row) return json({ error: "العمل غير موجود" }, 404);
    await env.DB.prepare("UPDATE creations SET status = ?, teacher_note = ?, updated_at = ? WHERE id = ?")
      .bind(status, note, new Date().toISOString(), act[1]).run();
    return json({ ok: true, id: act[1], status });
  }

  // حذف الطالب لعمله
  const del = rest.match(/^\/([\w-]+)$/);
  if (del && method === "DELETE") {
    const row = await env.DB.prepare("SELECT user_id FROM creations WHERE id = ?").bind(del[1]).first();
    if (!row) return json({ error: "العمل غير موجود" }, 404);
    if (row.user_id !== user.id && user.role !== "teacher") return json({ error: "غير مسموح" }, 403);
    await env.DB.prepare("DELETE FROM creations WHERE id = ?").bind(del[1]).run();
    return json({ ok: true, deleted: del[1] });
  }

  return json({ error: "المسار غير موجود" }, 404);
}

var __crOrigFetch = worker_default.fetch;
worker_default.fetch = async function (req, env, ctx) {
  const url = new URL(req.url);
  if (url.pathname === "/api/creations" || url.pathname.startsWith("/api/creations/")) {
    try {
      return await __creationsApi(req, env, url);
    } catch (e) {
      return json({ error: "حدث خطأ في الإبداعات", detail: String((e && e.message) || e) }, 500);
    }
  }
  return __crOrigFetch(req, env, ctx);
};
