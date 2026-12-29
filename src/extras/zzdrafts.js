// ===== مساعد المنصة يولّد تدريبات جديدة — مسودات تُراجع قبل النشر =====
// المساعد (Workers AI) يولّد أسئلة من محتوى الدرس، فتُحفظ في gen_drafts بحالة pending،
// ولا يظهر أي سؤال للطلاب إلا بعد أن يعتمده المعلم من صفحة المراجعة.
const __DRAFT_COUNT_MAX = 10;

async function __draftTables(env) {
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS gen_drafts (id TEXT PRIMARY KEY, lesson_id TEXT NOT NULL, title TEXT NOT NULL, kicker TEXT, grade TEXT, subject TEXT, questions TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', model TEXT, created_at TEXT NOT NULL, reviewed_at TEXT)"
  ).run();
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS gen_quizzes (id TEXT PRIMARY KEY, lesson_id TEXT NOT NULL, title TEXT NOT NULL, kicker TEXT, grade TEXT, subject TEXT, questions TEXT NOT NULL, created_at TEXT NOT NULL)"
  ).run();
}

function __draftClean(v) {
  return String(v == null ? "" : v).replace(/\s+/g, " ").trim();
}

// تحقق صارم: أربعة اختيارات مختلفة، إجابة واحدة صحيحة، وتعليل موجود
function __draftValidate(list) {
  if (!Array.isArray(list)) return { ok: false, error: "\u0627\u0644\u0645\u0633\u0627\u0639\u062f \u0645\u0627 \u0631\u062c\u0639\u0634 \u0642\u0627\u0626\u0645\u0629 \u0623\u0633\u0626\u0644\u0629" };
  const out = [];
  const seen = new Set();
  for (const raw of list) {
    if (!raw || typeof raw !== "object") continue;
    const q = __draftClean(raw.q || raw.question);
    const why = __draftClean(raw.why || raw.explain);
    const opts = Array.isArray(raw.options) ? raw.options.map(__draftClean) : [];
    const correct = Number(raw.correct);
    if (q.length < 8 || q.length > 300) continue;
    if (why.length < 6 || why.length > 300) continue;
    if (opts.length !== 4) continue;
    if (opts.some((o) => !o || o.length > 120)) continue;
    if (new Set(opts).size !== 4) continue;
    if (!Number.isInteger(correct) || correct < 0 || correct > 3) continue;
    if (seen.has(q)) continue;
    seen.add(q);
    out.push({ q, options: opts, correct, why });
    if (out.length >= __DRAFT_COUNT_MAX) break;
  }
  if (!out.length) return { ok: false, error: "\u0645\u0627 \u0641\u064a\u0634 \u0633\u0624\u0627\u0644 \u0635\u0627\u0644\u062d \u0641\u064a \u0627\u0644\u0645\u0633\u0648\u062f\u0629" };
  return { ok: true, questions: out };
}

function __draftMeta(row) {
  let qs = [];
  try { qs = JSON.parse(row.questions); } catch (e) { qs = []; }
  return {
    id: row.id,
    lessonId: row.lesson_id,
    title: row.title,
    kicker: row.kicker,
    grade: row.grade,
    subject: row.subject,
    status: row.status,
    model: row.model,
    at: row.created_at,
    count: qs.length,
    questions: qs,
  };
}

function __draftPrompt(lesson, count) {
  const body = (lesson.sections || []).map((s) => s.heading + ": " + s.body).join("\n");
  return [
    "\u0623\u0646\u062a \u0645\u0633\u0627\u0639\u062f \u0645\u0646\u0635\u0629 \u00ab\u0645\u0634\u0643\u0627\u0629\u00bb \u0627\u0644\u062a\u0639\u0644\u064a\u0645\u064a\u0629\u060c \u0648\u0645\u0647\u0645\u062a\u0643 \u0625\u0646\u062a\u0627\u062c \u0623\u0633\u0626\u0644\u0629 \u062a\u062f\u0631\u064a\u0628 \u062c\u062f\u064a\u062f\u0629 \u0645\u0646 \u0645\u062d\u062a\u0648\u0649 \u062f\u0631\u0633 \u0645\u0639\u064a\u0646.",
    "",
    "\u0627\u0644\u062f\u0631\u0633: " + lesson.title,
    "\u0627\u0644\u0635\u0641: " + (lesson.grade || "") + " \u2014 \u0627\u0644\u0645\u0627\u062f\u0629: " + (lesson.subject || ""),
    lesson.intro ? "\u0627\u0644\u0645\u0642\u062f\u0645\u0629: " + lesson.intro : "",
    body,
    lesson.tip ? "\u0627\u0644\u062e\u0644\u0627\u0635\u0629: " + lesson.tip : "",
    "",
    "\u0627\u0644\u0645\u0637\u0644\u0648\u0628: " + count + " \u0633\u0624\u0627\u0644\u064b\u0627 \u0645\u0646 \u0645\u062a\u0639\u062f\u062f \u0627\u0644\u0627\u062e\u062a\u064a\u0627\u0631 \u0628\u0627\u0644\u0639\u0631\u0628\u064a\u0629\u060c \u0645\u0628\u0646\u064a\u0629 \u0639\u0644\u0649 \u0645\u062d\u062a\u0648\u0649 \u0627\u0644\u062f\u0631\u0633 \u0641\u0642\u0637.",
    "\u0634\u0631\u0648\u0637 \u0635\u0627\u0631\u0645\u0629:",
    "1) \u0623\u0631\u0628\u0639\u0629 \u0627\u062e\u062a\u064a\u0627\u0631\u0627\u062a \u0644\u0643\u0644 \u0633\u0624\u0627\u0644\u060c \u0648\u0627\u062d\u062f \u0641\u0642\u0637 \u0635\u062d\u064a\u062d \u0648\u0628\u0627\u0642\u064a\u0647\u0627 \u062e\u0637\u0623 \u0648\u0627\u0636\u062d\u060c \u0648\u0644\u0627 \u062a\u062a\u0643\u0631\u0631 \u0627\u0644\u0627\u062e\u062a\u064a\u0627\u0631\u0627\u062a.",
    "2) \u0643\u0644 \u0633\u0624\u0627\u0644 \u0644\u0647 \u0625\u062c\u0627\u0628\u0629 \u0648\u0627\u062d\u062f\u0629 \u0645\u062f\u0627\u0641\u0639 \u0639\u0646\u0647\u0627 \u0628\u0644\u0627 \u0645\u062c\u0627\u0644 \u0644\u0644\u062a\u0623\u0648\u064a\u0644\u060c \u0648\u062a\u0639\u0644\u064a\u0644 why \u064a\u0634\u0631\u062d \u0633\u0628\u0628 \u0627\u0644\u0635\u062d\u0629 \u0641\u064a \u062c\u0645\u0644\u0629 \u0648\u0627\u062d\u062f\u0629 \u0623\u0648 \u0627\u062b\u0646\u062a\u064a\u0646.",
    "3) \u0645\u0645\u0646\u0648\u0639 \u0646\u0642\u0644 \u0623\u064a \u0633\u0624\u0627\u0644 \u0645\u0646 \u0643\u062a\u0627\u0628 \u0623\u0648 \u0645\u0644\u062e\u0635 \u0623\u0648 \u0645\u0646 \u0623\u0633\u0626\u0644\u0629 \u0627\u0644\u062f\u0631\u0633 \u0627\u0644\u0645\u0648\u062c\u0648\u062f\u0629\u061b \u0627\u0643\u062a\u0628 \u0623\u0633\u0626\u0644\u0629 \u062c\u062f\u064a\u062f\u0629 \u0628\u0635\u064a\u0627\u063a\u062a\u0643.",
    "4) \u0644\u0627 \u062a\u062e\u062a\u0631\u0639 \u0645\u0639\u0644\u0648\u0645\u0627\u062a \u062e\u0627\u0631\u062c \u0627\u0644\u062f\u0631\u0633\u060c \u0648\u0625\u0646 \u0643\u0627\u0646 \u0627\u0644\u0645\u062d\u062a\u0648\u0649 \u0642\u0644\u064a\u0644\u064b\u0627 \u0641\u0627\u0643\u062a\u0641 \u0628\u0623\u0633\u0626\u0644\u0629 \u0645\u0646 \u0645\u0627 \u0641\u064a\u0647.",
    "5) \u0627\u0644\u0623\u0631\u0642\u0627\u0645 \u0628\u0623\u0631\u0642\u0627\u0645 \u0639\u0631\u0628\u064a\u0629 \u0645\u0634\u0631\u0642\u064a\u0629 \u0645\u062b\u0644 \u0627\u0644\u0645\u062d\u062a\u0648\u0649\u060c \u0648\u0628\u062f\u0648\u0646 \u0623\u064a \u0634\u0631\u062d \u062e\u0627\u0631\u062c \u0627\u0644\u0640 JSON.",
    "",
    "\u0623\u0631\u062c\u0639 \u0645\u0635\u0641\u0648\u0641\u0629 JSON \u0641\u0642\u0637 \u0628\u0647\u0630\u0627 \u0627\u0644\u0634\u0643\u0644:",
    '[{"q":"\u0646\u0635 \u0627\u0644\u0633\u0624\u0627\u0644","options":["\u0623","\u0628","\u062c","\u062f"],"correct":0,"why":"\u0627\u0644\u062a\u0639\u0644\u064a\u0644"}]',
  ].join("\n");
}

function __draftParse(text) {
  const s = String(text || "");
  const a = s.indexOf("[");
  const b = s.lastIndexOf("]");
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; }
}

async function __draftGenerate(env, lesson, count) {
  const models = ["@cf/openai/gpt-oss-120b", "@cf/meta/llama-3.3-70b-instruct-fp8-fast", "@cf/mistralai/mistral-small-3.1-24b-instruct"];
  const prompt = __draftPrompt(lesson, count);
  let lastErr = null;
  for (const model of models) {
    try {
      const res = await env.AI.run(model, {
        messages: [
          { role: "system", content: "\u0623\u0646\u062a \u0645\u0639\u0644\u0645 \u0645\u0627\u062f\u0629 \u062f\u0642\u064a\u0642\u060c \u0648\u0644\u0627 \u062a\u062e\u062a\u0631\u0639 \u0645\u0639\u0644\u0648\u0645\u0627\u062a\u060c \u0648\u062a\u0631\u062f \u0628\u0640 JSON \u0635\u0627\u0644\u062d \u0641\u0642\u0637." },
          { role: "user", content: prompt },
        ],
        max_tokens: 1600,
      });
      const text = res && (res.response || (res.choices && res.choices[0] && res.choices[0].message && res.choices[0].message.content) || res.result) || "";
      const parsed = __draftParse(text);
      const v = __draftValidate(parsed);
      if (v.ok) return { ok: true, questions: v.questions, model };
      lastErr = v.error;
    } catch (e) {
      lastErr = String(e && e.message || e);
    }
  }
  return { ok: false, error: lastErr || "\u062a\u0639\u0630\u0631 \u0627\u0644\u062a\u0648\u0644\u064a\u062f" };
}

var __draftOrigFetch = worker_default.fetch;
worker_default.fetch = async function (req, env, ctx) {
  const url = new URL(req.url);
  const path = url.pathname;

  // دمج التدريبات المعتمدة في قائمة البنوك
  if (path === "/api/quizzes" && req.method === "GET") {
    const res = await __draftOrigFetch(req, env, ctx);
    try {
      await __draftTables(env);
      const rows = await env.DB.prepare("SELECT * FROM gen_quizzes ORDER BY created_at DESC LIMIT 500").all();
      const extra = (rows.results || []).map((r) => {
        let n = 0;
        try { n = JSON.parse(r.questions).length; } catch (e) { n = 0; }
        return {
          id: r.id, title: r.title, kicker: r.kicker || "\u0645\u0633\u0627\u0639\u062f \u0645\u0634\u0643\u0627\u0629",
          grade: r.grade, subject: r.subject, count: n, lessonId: r.lesson_id, generated: true,
        };
      });
      const data = await res.clone().json();
      data.quizzes = (data.quizzes || []).concat(extra);
      return json(data);
    } catch (e) {
      return res;
    }
  }

  // قائمة التدريبات المولّدة المنشورة (للمعلم)
  if (path === "/api/gen-quizzes" && req.method === "GET") {
    const user = await currentUser(req, env);
    if (!user || user.role !== "teacher") return json({ error: "\u063a\u064a\u0631 \u0645\u0633\u0645\u0648\u062d" }, 403);
    await __draftTables(env);
    const rows = await env.DB.prepare("SELECT * FROM gen_quizzes ORDER BY created_at DESC LIMIT 200").all();
    const list = (rows.results || []).map((r) => {
      let n = 0;
      try { n = JSON.parse(r.questions).length; } catch (e) { n = 0; }
      return { id: r.id, lessonId: r.lesson_id, title: r.title, grade: r.grade, subject: r.subject, count: n, at: r.created_at };
    });
    return json({ quizzes: list });
  }

  // أسئلة تدريب مولّدة (تُقرأ في صفحة الحل)
  const gq = path.match(/^\/api\/gen-quizzes\/([\w-]+)$/);
  if (gq && req.method === "GET") {
    await __draftTables(env);
    const row = await env.DB.prepare("SELECT * FROM gen_quizzes WHERE id = ?").bind(gq[1]).first();
    if (!row) return json({ error: "\u0627\u0644\u062a\u062f\u0631\u064a\u0628 \u063a\u064a\u0631 \u0645\u0648\u062c\u0648\u062f" }, 404);
    let qs = [];
    try { qs = JSON.parse(row.questions); } catch (e) { qs = []; }
    return json({ quiz: { id: row.id, title: row.title, kicker: row.kicker, grade: row.grade, subject: row.subject, intro: "\u062a\u062f\u0631\u064a\u0628 \u0625\u0636\u0627\u0641\u064a \u0645\u0648\u0644\u0651\u062f \u0645\u0646 \u0645\u0633\u0627\u0639\u062f \u0627\u0644\u0645\u0646\u0635\u0629 \u0648\u0645\u0631\u0627\u062c\u0639 \u0642\u0628\u0644 \u0627\u0644\u0646\u0634\u0631.", questions: qs.map((it, i) => ({ i, q: it.q, options: it.options, why: it.why })) } });
  }

  // تصحيح تدريب مولّد (نفس شكل تصحيح باقي التدريبات، والنتيجة تُحفظ لحساب الطالب)
  const gqSubmit = path.match(/^\/api\/gen-quizzes\/([\w-]+)\/submit$/);
  if (gqSubmit && req.method === "POST") {
    await __draftTables(env);
    const row = await env.DB.prepare("SELECT * FROM gen_quizzes WHERE id = ?").bind(gqSubmit[1]).first();
    if (!row) return json({ error: "\u0627\u0644\u062a\u062f\u0631\u064a\u0628 \u063a\u064a\u0631 \u0645\u0648\u062c\u0648\u062f" }, 404);
    let qs = [];
    try { qs = JSON.parse(row.questions); } catch (e) { qs = []; }
    const body = await req.json().catch(() => ({}));
    const answers = Array.isArray(body.answers) ? body.answers : [];
    let score = 0;
    const detail = qs.map((item, i) => {
      const chosen = Number.isInteger(answers[i]) ? answers[i] : -1;
      const correct = chosen === item.correct;
      if (correct) score++;
      return { i, q: item.q, options: item.options, chosen, correctIndex: item.correct, correct, why: item.why };
    });
    const now = new Date().toISOString();
    const user = await currentUser(req, env);
    if (!user) return json({ attempt: { id: "", quizId: row.id, score, total: qs.length, at: now, guest: true }, detail });
    const id = "a_" + randomHex(8);
    await env.DB.prepare("INSERT INTO attempts (id, user_id, quiz_id, score, total, created_at) VALUES (?,?,?,?,?,?)").bind(id, user.id, row.id, score, qs.length, now).run();
    const stmts = detail.map((d) => env.DB.prepare("INSERT INTO answers (attempt_id, question_index, chosen, correct) VALUES (?,?,?,?)").bind(id, d.i, d.chosen, d.correct ? 1 : 0));
    if (stmts.length) await env.DB.batch(stmts);
    return json({ attempt: { id, quizId: row.id, score, total: qs.length, at: now }, detail });
  }

  if (path === "/api/drafts" && req.method === "GET") {
    const user = await currentUser(req, env);
    if (!user || user.role !== "teacher") return json({ error: "\u063a\u064a\u0631 \u0645\u0633\u0645\u0648\u062d" }, 403);
    await __draftTables(env);
    const status = url.searchParams.get("status") || "pending";
    const rows = await env.DB.prepare("SELECT * FROM gen_drafts WHERE status = ? ORDER BY created_at DESC LIMIT 100").bind(status).all();
    return json({ drafts: (rows.results || []).map(__draftMeta) });
  }

  if (path === "/api/drafts" && req.method === "POST") {
    const user = await currentUser(req, env);
    if (!user || user.role !== "teacher") return json({ error: "\u063a\u064a\u0631 \u0645\u0633\u0645\u0648\u062d" }, 403);
    let body = {};
    try { body = await req.json(); } catch (e) { body = {}; }
    const lesson = LESSON_BY_ID[String(body.lessonId || "")];
    if (!lesson) return json({ error: "\u0627\u0644\u062f\u0631\u0633 \u063a\u064a\u0631 \u0645\u0648\u062c\u0648\u062f" }, 404);
    const count = Math.min(__DRAFT_COUNT_MAX, Math.max(3, Number(body.count) || 5));
    await __draftTables(env);
    const recent = await env.DB.prepare("SELECT created_at FROM gen_drafts WHERE lesson_id = ? ORDER BY created_at DESC LIMIT 1").bind(lesson.id).first();
    if (recent && Date.now() - Date.parse(recent.created_at) < 60000) {
      return json({ error: "\u0627\u0633\u062a\u0646\u0649 \u062f\u0642\u064a\u0642\u0629 \u0642\u0628\u0644 \u062a\u0648\u0644\u064a\u062f \u0645\u0633\u0648\u062f\u0629 \u062c\u062f\u064a\u062f\u0629 \u0644\u0646\u0641\u0633 \u0627\u0644\u062f\u0631\u0633" }, 429);
    }
    const gen = await __draftGenerate(env, lesson, count);
    if (!gen.ok) return json({ error: gen.error || "\u062a\u0639\u0630\u0631 \u0627\u0644\u062a\u0648\u0644\u064a\u062f" }, 502);
    const id = "d_" + randomHex(8);
    const now = new Date().toISOString();
    await env.DB.prepare(
      "INSERT INTO gen_drafts (id, lesson_id, title, kicker, grade, subject, questions, status, model, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)"
    )
      .bind(id, lesson.id, "\u062a\u062f\u0631\u064a\u0628 \u0645\u0648\u0644\u0651\u062f \u2014 " + lesson.title, "\u0645\u0633\u0627\u0639\u062f \u0645\u0634\u0643\u0627\u0629", lesson.grade, lesson.subject, JSON.stringify(gen.questions), "pending", gen.model, now)
      .run();
    return json({ draft: __draftMeta({ id, lesson_id: lesson.id, title: "\u062a\u062f\u0631\u064a\u0628 \u0645\u0648\u0644\u0651\u062f \u2014 " + lesson.title, kicker: "\u0645\u0633\u0627\u0639\u062f \u0645\u0634\u0643\u0627\u0629", grade: lesson.grade, subject: lesson.subject, questions: JSON.stringify(gen.questions), status: "pending", model: gen.model, created_at: now }) });
  }

  const approve = path.match(/^\/api\/drafts\/([\w-]+)\/approve$/);
  if (approve && req.method === "POST") {
    const user = await currentUser(req, env);
    if (!user || user.role !== "teacher") return json({ error: "\u063a\u064a\u0631 \u0645\u0633\u0645\u0648\u062d" }, 403);
    await __draftTables(env);
    const row = await env.DB.prepare("SELECT * FROM gen_drafts WHERE id = ?").bind(approve[1]).first();
    if (!row) return json({ error: "\u0627\u0644\u0645\u0633\u0648\u062f\u0629 \u063a\u064a\u0631 \u0645\u0648\u062c\u0648\u062f\u0629" }, 404);
    if (row.status !== "pending") return json({ error: "\u0627\u0644\u0645\u0633\u0648\u062f\u0629 \u062a\u0645\u062a \u0645\u0631\u0627\u062c\u0639\u062a\u0647\u0627 \u0628\u0627\u0644\u0641\u0639\u0644" }, 409);
    const v = __draftValidate(JSON.parse(row.questions));
    if (!v.ok) return json({ error: v.error }, 400);
    const qid = "gq-" + row.lesson_id + "-" + randomHex(3);
    const now = new Date().toISOString();
    await env.DB.prepare(
      "INSERT INTO gen_quizzes (id, lesson_id, title, kicker, grade, subject, questions, created_at) VALUES (?,?,?,?,?,?,?,?)"
    )
      .bind(qid, row.lesson_id, row.title, row.kicker, row.grade, row.subject, JSON.stringify(v.questions), now)
      .run();
    await env.DB.prepare("UPDATE gen_drafts SET status = 'approved', reviewed_at = ? WHERE id = ?").bind(now, row.id).run();
    return json({ ok: true, quizId: qid });
  }

  const reject = path.match(/^\/api\/drafts\/([\w-]+)\/reject$/);
  if (reject && req.method === "POST") {
    const user = await currentUser(req, env);
    if (!user || user.role !== "teacher") return json({ error: "\u063a\u064a\u0631 \u0645\u0633\u0645\u0648\u062d" }, 403);
    await __draftTables(env);
    await env.DB.prepare("UPDATE gen_drafts SET status = 'rejected', reviewed_at = ? WHERE id = ?").bind(new Date().toISOString(), reject[1]).run();
    return json({ ok: true });
  }

  const delGq = path.match(/^\/api\/gen-quizzes\/([\w-]+)$/);
  if (delGq && req.method === "DELETE") {
    const user = await currentUser(req, env);
    if (!user || user.role !== "teacher") return json({ error: "\u063a\u064a\u0631 \u0645\u0633\u0645\u0648\u062d" }, 403);
    await __draftTables(env);
    await env.DB.prepare("DELETE FROM gen_quizzes WHERE id = ?").bind(delGq[1]).run();
    return json({ ok: true });
  }

  return __draftOrigFetch(req, env, ctx);
};
