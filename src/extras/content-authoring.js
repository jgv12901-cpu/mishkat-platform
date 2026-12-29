// ===== إضافة محتوى من المعلم (دروس وتدريبات تُحفظ في D1 وتظهر فورًا) =====
var __baseLessons = LESSONS.slice();
var __baseQuizzes = QUIZZES.slice();
var __customState = { at: 0, lessons: [], quizzes: [] };

function __buildGrounding() {
  return LESSONS.map((l) => {
    const body = (l.sections || []).map((s) => `${s.heading}: ${s.body} ${(s.examples || []).map((e) => `${e.text} (${e.note})`).join("، ")}`).join("\n");
    return `## ${l.title}\n${l.intro}\n${body}\n${l.tip ? "خلاصة: " + l.tip : ""}`;
  }).join("\n\n").slice(0, 7e3);
}

function __applyCustom() {
  const L = __baseLessons.concat(__customState.lessons);
  const Q = __baseQuizzes.concat(__customState.quizzes);
  LESSONS.length = 0;
  for (const x of L) LESSONS.push(x);
  QUIZZES.length = 0;
  for (const x of Q) QUIZZES.push(x);
  for (const k of Object.keys(LESSON_BY_ID)) delete LESSON_BY_ID[k];
  for (const l of L) LESSON_BY_ID[l.id] = l;
  for (const k of Object.keys(QUIZ_BY_ID)) delete QUIZ_BY_ID[k];
  for (const q of Q) QUIZ_BY_ID[q.id] = q;
  GROUNDING = __buildGrounding();
}

function __safeParse(s, fallback) {
  try {
    const v = JSON.parse(s);
    return v == null ? fallback : v;
  } catch (e) {
    return fallback;
  }
}

function __rowToLesson(r, i) {
  return {
    id: r.id,
    order: 900 + i,
    grade: r.grade,
    subject: r.subject,
    title: r.title,
    kicker: r.kicker || "",
    intro: r.intro || "",
    sections: __safeParse(r.sections, []),
    tip: r.tip || "",
    quizId: r.quiz_id || null,
    custom: true
  };
}

function __rowToQuiz(r, i) {
  return {
    id: r.id,
    order: 900 + i,
    grade: r.grade,
    subject: r.subject,
    title: r.title,
    kicker: r.kicker || "",
    intro: r.intro || "",
    questions: __safeParse(r.questions, []),
    custom: true
  };
}

async function __loadCustom(env, force) {
  if (!force && Date.now() - __customState.at < 5000) return;
  const lr = await env.DB.prepare("SELECT * FROM custom_lessons ORDER BY created_at ASC").all();
  const qr = await env.DB.prepare("SELECT * FROM custom_quizzes ORDER BY created_at ASC").all();
  __customState.lessons = (lr.results || []).map(__rowToLesson);
  __customState.quizzes = (qr.results || []).map(__rowToQuiz);
  __customState.at = Date.now();
  __applyCustom();
}

function __bad(msg) {
  return json({ error: msg }, 400);
}

function __normLesson(body) {
  const title = String(body.title || "").trim();
  const grade = String(body.grade || "").trim();
  const subject = String(body.subject || "").trim();
  const intro = String(body.intro || "").trim();
  const tip = String(body.tip || "").trim();
  const kicker = String(body.kicker || "").trim();
  const quizId = body.quizId ? String(body.quizId).trim() : null;
  if (!title) return { error: "اكتب عنوان الدرس." };
  if (!GRADE_NAME[grade]) return { error: "اختر الصف." };
  if (!SUBJECT_NAME[subject]) return { error: "اختر المادة." };
  const rawSections = Array.isArray(body.sections) ? body.sections : [];
  const sections = [];
  for (const s of rawSections) {
    const heading = String((s && s.heading) || "").trim();
    const bodyText = String((s && s.body) || "").trim();
    if (!heading && !bodyText) continue;
    if (!heading) return { error: "كل قسم لازم يكون له عنوان." };
    if (!bodyText) return { error: "قسم «" + heading + "» ناقصه الشرح." };
    const examples = (Array.isArray(s.examples) ? s.examples : [])
      .map((e) => ({ text: String((e && e.text) || "").trim(), note: String((e && e.note) || "").trim() }))
      .filter((e) => e.text);
    sections.push({ heading, body: bodyText, examples });
  }
  if (!sections.length) return { error: "أضف قسمًا واحدًا على الأقل (عنوان + شرح)." };
  return {
    data: {
      title,
      grade,
      subject,
      kicker: kicker || `${SUBJECT_NAME[subject]} · ${GRADE_NAME[grade]}`,
      intro: intro || `${title} — ${SUBJECT_NAME[subject]}، ${GRADE_NAME[grade]}.`,
      sections,
      tip,
      quizId
    }
  };
}

function __normQuiz(body) {
  const title = String(body.title || "").trim();
  const grade = String(body.grade || "").trim();
  const subject = String(body.subject || "").trim();
  const intro = String(body.intro || "").trim();
  const kicker = String(body.kicker || "").trim();
  if (!title) return { error: "اكتب عنوان التدريب." };
  if (!GRADE_NAME[grade]) return { error: "اختر الصف." };
  if (!SUBJECT_NAME[subject]) return { error: "اختر المادة." };
  const rawQ = Array.isArray(body.questions) ? body.questions : [];
  const questions = [];
  for (let i = 0; i < rawQ.length; i++) {
    const q = rawQ[i] || {};
    const text = String(q.q || "").trim();
    if (!text) continue;
    const options = (Array.isArray(q.options) ? q.options : []).map((o) => String(o || "").trim());
    if (options.length !== 4 || options.some((o) => !o)) return { error: "السؤال " + (i + 1) + ": لازم أربع اختيارات مكتملة." };
    const correct = Number(q.correct);
    if (!Number.isInteger(correct) || correct < 0 || correct > 3) return { error: "السؤال " + (i + 1) + ": اختر الإجابة الصحيحة." };
    const why = String(q.why || "").trim();
    if (!why) return { error: "السؤال " + (i + 1) + ": اكتب التعليل." };
    questions.push({ q: text, options, correct, why });
  }
  if (!questions.length) return { error: "أضف سؤالًا واحدًا على الأقل." };
  return {
    data: {
      title,
      grade,
      subject,
      kicker: kicker || `${SUBJECT_NAME[subject]} · ${GRADE_NAME[grade]}`,
      intro: intro || `${title} — تدريب على ${SUBJECT_NAME[subject]}، ${GRADE_NAME[grade]}.`,
      questions
    }
  };
}

async function __contentApi(req, env, url) {
  const rest = url.pathname.replace(/^\/api\/content/, "");
  const method = req.method;
  const user = await currentUser(req, env);
  if (!user) return json({ error: "سجّل الدخول أولًا" }, 401);
  if (user.role !== "teacher") return json({ error: "هذه الصفحة للمعلم فقط" }, 403);

  if ((rest === "" || rest === "/list") && method === "GET") {
    const lr = await env.DB.prepare("SELECT * FROM custom_lessons ORDER BY created_at DESC").all();
    const qr = await env.DB.prepare("SELECT * FROM custom_quizzes ORDER BY created_at DESC").all();
    return json({
      lessons: (lr.results || []).map((r) => ({
        id: r.id, title: r.title, grade: r.grade, subject: r.subject, kicker: r.kicker,
        intro: r.intro, sections: __safeParse(r.sections, []), tip: r.tip, quizId: r.quiz_id, at: r.created_at
      })),
      quizzes: (qr.results || []).map((r) => ({
        id: r.id, title: r.title, grade: r.grade, subject: r.subject, kicker: r.kicker,
        intro: r.intro, questions: __safeParse(r.questions, []), at: r.created_at
      }))
    });
  }

  if (rest === "/lesson" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    const v = __normLesson(body);
    if (v.error) return __bad(v.error);
    const d = v.data;
    const now = new Date().toISOString();
    const id = body.id ? String(body.id) : "cl_" + randomHex(6);
    const existing = body.id ? await env.DB.prepare("SELECT id FROM custom_lessons WHERE id = ?").bind(id).first() : null;
    if (existing) {
      await env.DB.prepare(
        "UPDATE custom_lessons SET grade=?, subject=?, title=?, kicker=?, intro=?, sections=?, tip=?, quiz_id=?, updated_at=? WHERE id=?"
      ).bind(d.grade, d.subject, d.title, d.kicker, d.intro, JSON.stringify(d.sections), d.tip, d.quizId, now, id).run();
    } else {
      await env.DB.prepare(
        "INSERT INTO custom_lessons (id, grade, subject, title, kicker, intro, sections, tip, quiz_id, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)"
      ).bind(id, d.grade, d.subject, d.title, d.kicker, d.intro, JSON.stringify(d.sections), d.tip, d.quizId, now, now).run();
    }
    await __loadCustom(env, true);
    return json({ ok: true, lesson: { id, ...d } });
  }

  if (rest === "/quiz" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    const v = __normQuiz(body);
    if (v.error) return __bad(v.error);
    const d = v.data;
    const now = new Date().toISOString();
    const id = body.id ? String(body.id) : "cq_" + randomHex(6);
    const existing = body.id ? await env.DB.prepare("SELECT id FROM custom_quizzes WHERE id = ?").bind(id).first() : null;
    if (existing) {
      await env.DB.prepare(
        "UPDATE custom_quizzes SET grade=?, subject=?, title=?, kicker=?, intro=?, questions=?, updated_at=? WHERE id=?"
      ).bind(d.grade, d.subject, d.title, d.kicker, d.intro, JSON.stringify(d.questions), now, id).run();
    } else {
      await env.DB.prepare(
        "INSERT INTO custom_quizzes (id, grade, subject, title, kicker, intro, questions, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?)"
      ).bind(id, d.grade, d.subject, d.title, d.kicker, d.intro, JSON.stringify(d.questions), now, now).run();
    }
    await __loadCustom(env, true);
    return json({ ok: true, quiz: { id, ...d } });
  }

  if (rest === "/delete" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    const type = String(body.type || "");
    const id = String(body.id || "");
    if (!id || (type !== "lesson" && type !== "quiz")) return __bad("طلب غير صحيح.");
    if (type === "lesson") await env.DB.prepare("DELETE FROM custom_lessons WHERE id = ?").bind(id).run();
    else await env.DB.prepare("DELETE FROM custom_quizzes WHERE id = ?").bind(id).run();
    await __loadCustom(env, true);
    return json({ ok: true, deleted: id });
  }

  return json({ error: "المسار غير موجود" }, 404);
}

var __ceOrigFetch = worker_default.fetch;
worker_default.fetch = async function (req, env, ctx) {
  const url = new URL(req.url);
  if (url.pathname.startsWith("/api/")) {
    try {
      await __loadCustom(env, false);
    } catch (e) {
      // لا نُسقط الطلب لو تعذّر تحميل المحتوى المضاف
    }
  }
  if (url.pathname === "/api/content" || url.pathname.startsWith("/api/content/")) {
    try {
      return await __contentApi(req, env, url);
    } catch (e) {
      return json({ error: "حدث خطأ في إضافة المحتوى", detail: String((e && e.message) || e) }, 500);
    }
  }
  return __ceOrigFetch(req, env, ctx);
};
