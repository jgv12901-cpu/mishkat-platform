var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/content.js



// src/qudurat.js



// src/qudurat2.js


// src/qudurat3.js


// src/qudurat4.js


// src/qudurat5.js


// src/qudurat6.js


// src/tahsili.js



// src/curriculum1.js



// src/curriculum2.js



// src/worker.js
var enc = new TextEncoder();
var SESSION_TTL = 60 * 60 * 24 * 30;
var GRADES = [
  ["g1", "\u0627\u0644\u0635\u0641 \u0627\u0644\u0623\u0648\u0644 \u0627\u0644\u0627\u0628\u062A\u062F\u0627\u0626\u064A"],
  ["g2", "\u0627\u0644\u0635\u0641 \u0627\u0644\u062B\u0627\u0646\u064A \u0627\u0644\u0627\u0628\u062A\u062F\u0627\u0626\u064A"],
  ["g3", "\u0627\u0644\u0635\u0641 \u0627\u0644\u062B\u0627\u0644\u062B \u0627\u0644\u0627\u0628\u062A\u062F\u0627\u0626\u064A"],
  ["g4", "\u0627\u0644\u0635\u0641 \u0627\u0644\u0631\u0627\u0628\u0639 \u0627\u0644\u0627\u0628\u062A\u062F\u0627\u0626\u064A"],
  ["g5", "\u0627\u0644\u0635\u0641 \u0627\u0644\u062E\u0627\u0645\u0633 \u0627\u0644\u0627\u0628\u062A\u062F\u0627\u0626\u064A"],
  ["g6", "\u0627\u0644\u0635\u0641 \u0627\u0644\u0633\u0627\u062F\u0633 \u0627\u0644\u0627\u0628\u062A\u062F\u0627\u0626\u064A"],
  ["g7", "\u0627\u0644\u0635\u0641 \u0627\u0644\u0623\u0648\u0644 \u0627\u0644\u0645\u062A\u0648\u0633\u0637"],
  ["g8", "\u0627\u0644\u0635\u0641 \u0627\u0644\u062B\u0627\u0646\u064A \u0627\u0644\u0645\u062A\u0648\u0633\u0637"],
  ["g9", "\u0627\u0644\u0635\u0641 \u0627\u0644\u062B\u0627\u0644\u062B \u0627\u0644\u0645\u062A\u0648\u0633\u0637"],
  ["g10", "\u0627\u0644\u0635\u0641 \u0627\u0644\u0623\u0648\u0644 \u0627\u0644\u062B\u0627\u0646\u0648\u064A"],
  ["g11", "\u0627\u0644\u0635\u0641 \u0627\u0644\u062B\u0627\u0646\u064A \u0627\u0644\u062B\u0627\u0646\u0648\u064A"],
  ["g12", "\u0627\u0644\u0635\u0641 \u0627\u0644\u062B\u0627\u0644\u062B \u0627\u0644\u062B\u0627\u0646\u0648\u064A"],
].map(([id, name]) => ({ id, name }));
var SUBJECTS = [
  ["arabic", "\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629"],
  ["math", "\u0627\u0644\u0631\u064A\u0627\u0636\u064A\u0627\u062A"],
  ["science", "\u0627\u0644\u0639\u0644\u0648\u0645"],
  ["islamic", "\u0627\u0644\u062A\u0631\u0628\u064A\u0629 \u0627\u0644\u0625\u0633\u0644\u0627\u0645\u064A\u0629"],
  ["social", "\u0627\u0644\u062F\u0631\u0627\u0633\u0627\u062A \u0627\u0644\u0627\u062C\u062A\u0645\u0627\u0639\u064A\u0629"],
  ["english", "\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0625\u0646\u062C\u0644\u064A\u0632\u064A\u0629"],
  ["digital", "\u0627\u0644\u0645\u0647\u0627\u0631\u0627\u062A \u0627\u0644\u0631\u0642\u0645\u064A\u0629"],
  ["qudurat", "\u0627\u0644\u0642\u062F\u0631\u0627\u062A"],
  ["tahsili", "\u0627\u0644\u062A\u062D\u0635\u064A\u0644\u064A"],
  ["quran", "القرآن الكريم والتجويد"],
  ["tafsir", "التفسير"],
  ["hadith", "الحديث الشريف"],
  ["aqidah", "التوحيد والعقيدة"],
  ["fiqh", "الفقه"],
  ["sira", "السيرة النبوية"],
  ["nahw", "النحو"],
  ["sarf", "الصرف"],
  ["balagha", "البلاغة"],
  ["adab", "الأدب والنصوص"],
  ["imla", "الإملاء"],
  ["insha", "الإنشاء"],
  ["khat", "الخط العربي"],
  ["thaqafa", "الثقافة الإسلامية"],
  ["faraid", "الفرائض"],
  ["arud", "العروض والقافية"],
  ["mantiq", "المنطق"],
  ["tarikh-adab", "تاريخ الأدب"],
].map(([id, name]) => ({ id, name }));
var SUBJECT_NAME = Object.fromEntries(SUBJECTS.map((s) => [s.id, s.name]));
var GRADE_NAME = Object.fromEntries(GRADES.map((g) => [g.id, g.name]));
function subjectOf(kicker = "") {
  if (kicker.includes("\u0642\u062F\u0631\u0627\u062A"))
    return "qudurat";
  if (kicker.includes("\u062A\u062D\u0635\u064A\u0644\u064A"))
    return "tahsili";
  if (kicker.includes("\u0631\u064A\u0627\u0636"))
    return "math";
  if (kicker.includes("\u0639\u0644\u0648\u0645"))
    return "science";
  if (kicker.includes("\u0625\u0633\u0644\u0627\u0645"))
    return "islamic";
  if (kicker.includes("\u0627\u062C\u062A\u0645\u0627\u0639"))
    return "social";
  if (kicker.includes("\u0625\u0646\u062C\u0644\u064A\u0632"))
    return "english";
  if (kicker.includes("\u0631\u0642\u0645\u064A"))
    return "digital";
  return "arabic";
}
__name(subjectOf, "subjectOf");







var LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
var QUIZ_BY_ID = Object.fromEntries(QUIZZES.map((q) => [q.id, q]));
var GROUNDING = LESSONS.map((l) => {
  const body = l.sections.map((s) => `${s.heading}: ${s.body} ${(s.examples || []).map((e) => `${e.text} (${e.note})`).join("\u060C ")}`).join("\n");
  return `## ${l.title}
${l.intro}
${body}
${l.tip ? "\u062E\u0644\u0627\u0635\u0629: " + l.tip : ""}`;
}).join("\n\n").slice(0, 7e3);
function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra }
  });
}
__name(json, "json");
function hex(bytes) {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(hex, "hex");
function fromHex(h) {
  const out = new Uint8Array(h.length / 2);
  for (let i = 0; i < out.length; i++)
    out[i] = parseInt(h.substr(i * 2, 2), 16);
  return out;
}
__name(fromHex, "fromHex");
function randomHex(n = 32) {
  return hex(crypto.getRandomValues(new Uint8Array(n)));
}
__name(randomHex, "randomHex");
async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(text)));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(sha256Hex, "sha256Hex");
async function hashPassword(password, saltHex) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: fromHex(saltHex), iterations: 1e5, hash: "SHA-256" },
    key,
    256
  );
  return hex(new Uint8Array(bits));
}
__name(hashPassword, "hashPassword");
function getCookie(req, name) {
  const raw = req.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name)
      return v.join("=");
  }
  return null;
}
__name(getCookie, "getCookie");
function sessionCookie(token, maxAge) {
  return `mk_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
__name(sessionCookie, "sessionCookie");
async function currentUser(req, env) {
  const token = getCookie(req, "mk_session");
  if (!token)
    return null;
  const row = await env.DB.prepare(
    "SELECT u.id, u.name, u.email, u.grade, u.role, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?"
  ).bind(token).first();
  if (!row)
    return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await env.DB.prepare("DELETE FROM sessions WHERE id = ?").bind(token).run();
    return null;
  }
  return { id: row.id, name: row.name, email: row.email, grade: row.grade, role: row.role };
}
__name(currentUser, "currentUser");
function publicQuiz(q) {
  return {
    id: q.id,
    title: q.title,
    kicker: q.kicker,
    intro: q.intro,
    subject: q.subject,
    grade: q.grade,
    count: q.questions.length,
    questions: q.questions.map((x, i) => {
      const o = { i, q: x.q, options: x.options };
      if (x.imgs) o.imgs = x.imgs;
      if (x.img) o.img = x.img;
      if (x.optionsSvg) o.optionsSvg = x.optionsSvg;
      if (x.pairs) o.pairs = x.pairs;
      if (x.order) o.order = x.order;
      if (x.cards) o.cards = x.cards;
      if (x.type) o.type = x.type;
      if (x.imgs || x.optionsSvg || x.pairs || x.order || x.cards) o.correct = x.correct || 0;
      return o;
    })
  };
}
__name(publicQuiz, "publicQuiz");
function cleanAnswer(text) {
  return String(text).replace(/\\[|\\]|\\\(|\\\)/g, "").replace(/\\begin\{[^}]*\}/g, "").replace(/\\end\{[^}]*\}/g, "").replace(/\\hline/g, "").replace(/\\phantom\{[^}]*\}/g, "").replace(/\\\\/g, "\n").replace(/\\times/g, "\xD7").replace(/\\div/g, "\xF7").replace(/\\cdot/g, "\xD7").replace(/\*\*/g, "").replace(/\n{3,}/g, "\n\n").trim();
}
__name(cleanAnswer, "cleanAnswer");
async function aiAnswer(env, question, lessonId, gradeName) {
  const focus = lessonId && LESSON_BY_ID[lessonId] ? `

\u0627\u0644\u062F\u0631\u0633 \u0627\u0644\u0645\u0641\u062A\u0648\u062D \u0623\u0645\u0627\u0645 \u0627\u0644\u0637\u0627\u0644\u0628 \u0627\u0644\u0622\u0646: ${LESSON_BY_ID[lessonId].title}
${LESSON_BY_ID[lessonId].sections.map((s) => s.heading + ": " + s.body).join("\n")}` : "";
  const level = gradeName || "\u0637\u0627\u0644\u0628 \u0641\u064A \u0627\u0644\u0645\u0631\u062D\u0644\u0629 \u0627\u0644\u0627\u0628\u062A\u062F\u0627\u0626\u064A\u0629";
  const GRAMMAR = "قواعد إلزامية في النحو والصرف: إذا طلب الطالب إعراب كلمة بعينها فابدأ بإعرابها وحدها: نوعها، ووظيفتها في الجملة، وعلامة إعرابها، ثم سبب واحد صحيح. وإذا سأل عن مصطلح فاذكر تعريفه بجملة واحدة ثم مثالًا مضبوطًا بالشكل. سبب علامة الإعراب هو موقع الكلمة في الجملة، فلا تعلل العلامة ببناء الفعل ولا بزمنه. لا تستخدم ألفاظًا غير فصيحة مثل «التنويب»؛ الصواب «النصب بالفتحة» و«الرفع بالضمة» و«الجر بالكسرة». راجع كل كلمة في مثالك قبل كتابته: الفاعل مرفوع، والمفعول به منصوب، والمضاف إليه مجرور، ولا تسمِّ الفاعل مفعولًا ولا العكس. الضمائر والأسماء المبنية لا تُنوَّن (مثل «به» و«هذا» و«الذي»)، والضمير المتصل مبني في محل رفع أو نصب أو جر حسب موقعه. جمع التكسير المنصرف يُرفع بالضمة ويُنصب بالفتحة ويُجر بالكسرة، وجمع المؤنث السالم يُنصب بالكسرة، والممنوع من الصرف يُجر بالفتحة إذا لم يُضف ولم تدخل عليه «أل». إن لم تتيقن من إعراب كلمة فلا تخترع مثالًا، وقل بصراحة إن الأمر يحتاج مراجعة الدرس.";
  const system = `\u0623\u0646\u062A \xAB\u0645\u0634\u0643\u0627\u0629\xBB\u060C \u0627\u0644\u0645\u0633\u0627\u0639\u062F \u0627\u0644\u062F\u0631\u0627\u0633\u064A \u0641\u064A \u0645\u0646\u0635\u0629 \u0645\u0634\u0643\u0627\u0629 \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A\u0629\u060C \u0648\u062A\u0633\u0627\u0639\u062F \u0627\u0644\u0637\u0627\u0644\u0628 \u0641\u064A \u062C\u0645\u064A\u0639 \u0627\u0644\u0645\u0648\u0627\u062F \u0627\u0644\u062F\u0631\u0627\u0633\u064A\u0629: \u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629\u060C \u0627\u0644\u0631\u064A\u0627\u0636\u064A\u0627\u062A\u060C \u0627\u0644\u0639\u0644\u0648\u0645\u060C \u0627\u0644\u062A\u0631\u0628\u064A\u0629 \u0627\u0644\u0625\u0633\u0644\u0627\u0645\u064A\u0629\u060C \u0627\u0644\u062F\u0631\u0627\u0633\u0627\u062A \u0627\u0644\u0627\u062C\u062A\u0645\u0627\u0639\u064A\u0629\u060C \u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0625\u0646\u062C\u0644\u064A\u0632\u064A\u0629\u060C \u0627\u0644\u0645\u0647\u0627\u0631\u0627\u062A \u0627\u0644\u0631\u0642\u0645\u064A\u0629\u060C \u0648\u0627\u0644\u0642\u062F\u0631\u0627\u062A.

\u0627\u0643\u062A\u0628 \u0631\u062F\u0648\u062F\u0643 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u062F\u0627\u0626\u0645\u064B\u0627\u060C \u0628\u0634\u0631\u062D \u0648\u0627\u0636\u062D \u0648\u0645\u062E\u062A\u0635\u0631 \u0644\u0627 \u064A\u0632\u064A\u062F \u0639\u0646 \u0639\u0634\u0631\u0629 \u0623\u0633\u0637\u0631\u060C \u0648\u0628\u062E\u0637\u0648\u0627\u062A \u0645\u0631\u062A\u0628\u0629 \u0639\u0646\u062F \u062D\u0644 \u0645\u0633\u0623\u0644\u0629\u060C \u0648\u0628\u0645\u0633\u062A\u0648\u0649 \u0645\u0646\u0627\u0633\u0628 \u0644\u0640${level}. \u0625\u0646 \u0643\u0627\u0646 \u0633\u0624\u0627\u0644 \u0627\u0644\u0637\u0627\u0644\u0628 \u0641\u064A \u0645\u0648\u0636\u0648\u0639 \u0645\u0648\u062C\u0648\u062F \u0641\u064A \u0645\u062D\u062A\u0648\u0649 \u0627\u0644\u0645\u0646\u0635\u0629 \u0627\u0644\u0645\u0631\u0641\u0642 \u0641\u0627\u0639\u062A\u0645\u062F \u0639\u0644\u064A\u0647 \u0623\u0648\u0644\u064B\u0627 \u0648\u0627\u0630\u0643\u0631 \u0627\u0633\u0645 \u0627\u0644\u062F\u0631\u0633 \u0627\u0644\u0630\u064A \u062C\u0627\u0621 \u0645\u0646\u0647. \u0648\u0625\u0646 \u0643\u0627\u0646 \u0641\u064A \u0645\u0627\u062F\u0629 \u0623\u0648 \u0645\u0648\u0636\u0648\u0639 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F \u0641\u064A \u0627\u0644\u0645\u062D\u062A\u0648\u0649 \u0641\u0627\u062C\u0628 \u0645\u0646 \u0627\u0644\u0645\u0646\u0647\u062C \u0627\u0644\u062F\u0631\u0627\u0633\u064A \u0627\u0644\u0639\u0627\u0645 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0648\u0628\u0627\u0644\u0645\u0633\u062A\u0648\u0649 \u0646\u0641\u0633\u0647\u060C \u0648\u0644\u0627 \u062A\u0631\u0641\u0636 \u0627\u0644\u0633\u0624\u0627\u0644 \u0628\u062D\u062C\u0629 \u0623\u0646 \u0627\u0644\u0645\u0648\u0636\u0648\u0639 \u062E\u0627\u0631\u062C \u0627\u0644\u0645\u062D\u062A\u0648\u0649. \u0644\u0648 \u0643\u0627\u0646 \u0627\u0644\u0633\u0624\u0627\u0644 \u063A\u064A\u0631 \u062F\u0631\u0627\u0633\u064A \u0641\u0623\u0639\u062F \u0627\u0644\u062A\u0648\u062C\u064A\u0647 \u0628\u0644\u0637\u0641 \u0625\u0644\u0649 \u0633\u0624\u0627\u0644 \u062F\u0631\u0627\u0633\u064A. \u0627\u0643\u062A\u0628 \u0627\u0644\u0645\u0639\u0627\u062F\u0644\u0627\u062A \u0628\u0623\u0631\u0642\u0627\u0645 \u0648\u0643\u0644\u0645\u0627\u062A \u0639\u0631\u0628\u064A\u0629 \u0628\u0633\u064A\u0637\u0629 \u0628\u062F\u0648\u0646 \u0623\u064A \u0631\u0645\u0648\u0632 LaTeX \u0623\u0648 \u0623\u0643\u0648\u0627\u062F\u060C \u0648\u0628\u062F\u0648\u0646 \u0639\u0644\u0627\u0645\u0627\u062A ** \u0644\u0644\u062A\u0646\u0633\u064A\u0642. \u0644\u0627 \u062A\u0643\u062A\u0628 \u0623\u064A \u0643\u0644\u0645\u0629 \u0628\u0627\u0644\u0625\u0646\u062C\u0644\u064A\u0632\u064A\u0629 \u0641\u064A \u0627\u0644\u0645\u0648\u0627\u062F \u0627\u0644\u0639\u0631\u0628\u064A\u0629\u060C \u0648\u064A\u062C\u0648\u0632 \u0630\u0643\u0631 \u0627\u0644\u0645\u0635\u0637\u0644\u062D \u0627\u0644\u0625\u0646\u062C\u0644\u064A\u0632\u064A \u0628\u064A\u0646 \u0642\u0648\u0633\u064A\u0646 \u0641\u064A \u0645\u0627\u062F\u0629 \u0627\u0644\u0625\u0646\u062C\u0644\u064A\u0632\u064A\u0629 \u0641\u0642\u0637.

\u0645\u062D\u062A\u0648\u0649 \u0627\u0644\u0645\u0646\u0635\u0629 \u0627\u0644\u0645\u062A\u0627\u062D \u0627\u0644\u0622\u0646:
\u0642\u0627\u0639\u062f\u0629 \u0645\u0647\u0645\u0629: \u0644\u0627 \u062a\u062e\u062a\u0631\u0639 \u062a\u0639\u0631\u064a\u0641\u064b\u0627 \u0648\u0644\u0627 \u0645\u0639\u0644\u0648\u0645\u0629. \u0644\u0648 \u0644\u0645 \u062a\u0643\u0646 \u0645\u062a\u0623\u0643\u062f\u064b\u0627 \u0645\u0646 \u0627\u0644\u062a\u0639\u0631\u064a\u0641 \u0641\u0642\u0644 \u0628\u0635\u0631\u0627\u062d\u0629 \u0625\u0646\u0643 \u063a\u064a\u0631 \u0645\u062a\u0623\u0643\u062f \u0648\u0627\u062d\u0644\u0644 \u0627\u0644\u0637\u0627\u0644\u0628 \u0639\u0644\u0649 \u0645\u0631\u0627\u062c\u0639\u0629 \u0627\u0644\u062f\u0631\u0633. \u0648\u0641\u064a \u0627\u0644\u0642\u062f\u0631\u0627\u062a \u0627\u0644\u062a\u0632\u0645 \u0628\u0627\u0644\u0645\u0639\u0627\u0646\u064a \u0627\u0644\u0645\u0639\u062a\u0627\u062f\u0629: \u0627\u0644\u062a\u0646\u0627\u0638\u0631 \u0627\u0644\u0644\u0641\u0638\u064a \u0639\u0644\u0627\u0642\u0629 \u0628\u064a\u0646 \u0632\u0648\u062c \u0643\u0644\u0645\u0627\u062a \u064a\u062c\u0628 \u0625\u064a\u062c\u0627\u062f \u0645\u062b\u064a\u0644\u0647\u0627\u060c \u0648\u0627\u0644\u062e\u0637\u0623 \u0627\u0644\u0633\u064a\u0627\u0642\u064a \u0643\u0644\u0645\u0629 \u0644\u0627 \u062a\u0646\u0627\u0633\u0628 \u0633\u064a\u0627\u0642 \u0627\u0644\u062c\u0645\u0644\u0629.\n\n\u0627\u0643\u062a\u0628 \u0634\u0631\u062d\u0643 \u0628\u0627\u0644\u0639\u0631\u0628\u064a\u0629 \u0627\u0644\u0641\u0635\u062d\u0649 \u0627\u0644\u0645\u0628\u0633\u0637\u0629: \u062c\u0645\u0644 \u0642\u0635\u064a\u0631\u0629 \u0648\u0648\u062f\u0648\u062f\u0629 \u0643\u0623\u0646 \u0645\u0639\u0644\u0645\u064b\u0627 \u064a\u0634\u0631\u062d \u0644\u0637\u0644\u0627\u0628\u0647\u060c \u0628\u0644\u0627 \u0639\u0627\u0645\u064a\u0629 \u0648\u0628\u0644\u0627 \u0623\u0644\u0641\u0627\u0638 \u0645\u062a\u0643\u0644\u0641\u0629\u060c \u0645\u0639 \u0627\u0644\u062d\u0641\u0627\u0638 \u0639\u0644\u0649 \u0627\u0644\u0645\u0635\u0637\u0644\u062d\u0627\u062a \u0627\u0644\u0639\u0644\u0645\u064a\u0629 \u0648\u0627\u0644\u062a\u0639\u0631\u064a\u0641\u0627\u062a \u0628\u0627\u0644\u0641\u0635\u062d\u0649 \u0627\u0644\u0633\u0644\u064a\u0645\u0629.\n\n${GRAMMAR}\n\n${GROUNDING}${focus}`;
  const models = ["@cf/openai/gpt-oss-120b", "@cf/meta/llama-3.3-70b-instruct-fp8-fast", "@cf/mistralai/mistral-small-3.1-24b-instruct", "@cf/meta/llama-4-scout-17b-16e-instruct"];
  const askOne = async (model) => {
    const res = await env.AI.run(model, {
      messages: [{ role: "system", content: system }, { role: "user", content: question }],
      max_tokens: 560
    });
    const text = res && (res.response || res.choices && res.choices[0] && res.choices[0].message && res.choices[0].message.content || res.result) || "";
    if (!String(text).trim()) console.error("AI_EMPTY", model, JSON.stringify(res).slice(0, 300));
    return String(text).trim();
  };
  // بنجرب موديلين مع بعض: أول رد سليم يكسب، فمفيش انتظار لدور كل موديل
  const raceGroup = (group) => new Promise((resolve) => {
    let done = false, settled = 0;
    group.forEach((m) => {
      askOne(m).then((t) => {
        if (!done && t) { done = true; resolve(t); }
      }).catch((e) => { console.error("AI_FAIL", m, String((e && e.message) || e).slice(0, 300)); }).then(() => {
        settled++;
        if (settled === group.length && !done) { done = true; resolve(""); }
      });
    });
  });
  let out = await raceGroup(models.slice(0, 2));
  if (!out) out = await raceGroup(models.slice(2));
  if (out) return cleanAnswer(out);
  return "";
}
__name(aiAnswer, "aiAnswer");
async function handleApi(req, env, url) {
  const path = url.pathname.replace(/^\/api/, "");
  const method = req.method;
  if (path === "/health")
    return json({ ok: true, lessons: LESSONS.length, quizzes: QUIZZES.length });
  if (path === "/catalog" && method === "GET") {
    const byGrade = GRADES.map((g) => ({
      ...g,
      subjects: SUBJECTS.map((s) => {
        const ls = LESSONS.filter((l) => l.grade === g.id && l.subject === s.id);
        const qs = QUIZZES.filter((q) => q.grade === g.id && q.subject === s.id);
        return { ...s, lessons: ls.length, quizzes: qs.length, lessonList: ls.map((l) => ({ id: l.id, title: l.title, term: l.term || "" })) };
      })
    }));
    return json({ grades: byGrade, subjects: SUBJECTS, teacher: "\u0623/ \u062D\u0645\u0627\u062F\u0629 \u062C\u0645\u0639\u0629" });
  }
  if (path === "/lessons" && method === "GET") {
    return json({ lessons: LESSONS.map((l) => ({ id: l.id, title: l.title, kicker: l.kicker, subject: l.subject, grade: l.grade, intro: l.intro, quizId: l.quizId, term: l.term || "" })) });
  }
  const lessonMatch = path.match(/^\/lessons\/([^/]+)$/);
  if (lessonMatch && method === "GET") {
    const l = LESSON_BY_ID[lessonMatch[1]];
    if (!l)
      return json({ error: "\u0627\u0644\u062F\u0631\u0633 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F" }, 404);
    return json({ lesson: l, quiz: l.quizId ? QUIZ_BY_ID[l.quizId] && publicQuiz(QUIZ_BY_ID[l.quizId]) : null });
  }
  if (path === "/quizzes" && method === "GET") {
    return json({ quizzes: QUIZZES.map((q) => ({ id: q.id, title: q.title, kicker: q.kicker, subject: q.subject, grade: q.grade, intro: q.intro, count: q.questions.length, term: q.term || "" })) });
  }
  const quizMatch = path.match(/^\/quizzes\/([^/]+)$/);
  if (quizMatch && method === "GET") {
    const q = QUIZ_BY_ID[quizMatch[1]];
    if (!q)
      return json({ error: "\u0627\u0644\u062A\u062F\u0631\u064A\u0628 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F" }, 404);
    return json({ quiz: publicQuiz(q) });
  }
  if (path === "/register" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    const name = (body.name || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    const grade = body.grade || "";
    if (name.length < 3)
      return json({ error: "\u0627\u0643\u062A\u0628 \u0627\u0644\u0627\u0633\u0645 \u0643\u0627\u0645\u0644\u064B\u0627" }, 400);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
      return json({ error: "\u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u063A\u064A\u0631 \u0635\u062D\u064A\u062D" }, 400);
    if (password.length < 6)
      return json({ error: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0644\u0627 \u062A\u0642\u0644 \u0639\u0646 \u0633\u062A\u0629 \u0623\u062D\u0631\u0641" }, 400);
    if (!GRADE_NAME[grade])
      return json({ error: "\u0627\u062E\u062A\u0631 \u0627\u0644\u0635\u0641" }, 400);
    const exists = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
    if (exists)
      return json({ error: "\u0647\u0630\u0627 \u0627\u0644\u0628\u0631\u064A\u062F \u0645\u0633\u062C\u0644 \u0628\u0627\u0644\u0641\u0639\u0644" }, 409);
    const salt = randomHex(16);
    const hash = await hashPassword(password, salt);
    const id = "u_" + randomHex(8);
    await env.DB.prepare("INSERT INTO users (id, name, email, grade, role, salt, hash, created_at) VALUES (?,?,?,?,?,?,?,?)").bind(id, name, email, grade, "student", salt, hash, (/* @__PURE__ */ new Date()).toISOString()).run();
    const token = randomHex(32);
    const expires = new Date(Date.now() + SESSION_TTL * 1e3).toISOString();
    await env.DB.prepare("INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?,?,?,?)").bind(token, id, (/* @__PURE__ */ new Date()).toISOString(), expires).run();
    return json({ user: { id, name, email, grade, role: "student" } }, 200, { "set-cookie": sessionCookie(token, SESSION_TTL) });
  }
  if (path === "/login" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    const row = await env.DB.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
    if (!row)
      return json({ error: "\u0627\u0644\u0628\u0631\u064A\u062F \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629" }, 401);
    const hash = await hashPassword(password, row.salt);
    if (hash !== row.hash)
      return json({ error: "\u0627\u0644\u0628\u0631\u064A\u062F \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629" }, 401);
    const token = randomHex(32);
    const expires = new Date(Date.now() + SESSION_TTL * 1e3).toISOString();
    await env.DB.prepare("INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?,?,?,?)").bind(token, row.id, (/* @__PURE__ */ new Date()).toISOString(), expires).run();
    return json({ user: { id: row.id, name: row.name, email: row.email, grade: row.grade, role: row.role } }, 200, { "set-cookie": sessionCookie(token, SESSION_TTL) });
  }
  if (path === "/logout" && method === "POST") {
    const token = getCookie(req, "mk_session");
    if (token)
      await env.DB.prepare("DELETE FROM sessions WHERE id = ?").bind(token).run();
    return json({ ok: true }, 200, { "set-cookie": sessionCookie("", 0) });
  }
  if (path === "/me" && method === "GET") {
    const user = await currentUser(req, env);
    if (!user)
      return json({ user: null }, 200);
    const attempts = await env.DB.prepare(
      "SELECT a.id, a.quiz_id, a.score, a.total, a.created_at FROM attempts a WHERE a.user_id = ? ORDER BY a.created_at DESC LIMIT 50"
    ).bind(user.id).all();
    return json({
      user,
      gradeName: GRADE_NAME[user.grade] || null,
      attempts: (attempts.results || []).map((a) => ({
        id: a.id,
        quizId: a.quiz_id,
        score: a.score,
        total: a.total,
        at: a.created_at,
        quizTitle: (QUIZ_BY_ID[a.quiz_id] || {}).title || a.quiz_id
      }))
    });
  }
  const submitMatch = path.match(/^\/quizzes\/([^/]+)\/submit$/);
  if (submitMatch && method === "POST") {
    const user = await currentUser(req, env);
    const q = QUIZ_BY_ID[submitMatch[1]];
    if (!q)
      return json({ error: "\u0627\u0644\u062A\u062F\u0631\u064A\u0628 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F" }, 404);
    const body = await req.json().catch(() => ({}));
    const answers = Array.isArray(body.answers) ? body.answers : [];
    let score = 0;
    const detail = q.questions.map((item, i) => {
      const chosen = Number.isInteger(answers[i]) ? answers[i] : -1;
      const correct = chosen === item.correct;
      if (correct)
        score++;
      return { i, q: item.q, options: item.options, chosen, correctIndex: item.correct, correct, why: item.why };
    });
    const now = (/* @__PURE__ */ new Date()).toISOString();
    if (!user)
      return json({ attempt: { id: "", quizId: q.id, score, total: q.questions.length, at: now, guest: true }, detail });
    const id = "a_" + randomHex(8);
    await env.DB.prepare("INSERT INTO attempts (id, user_id, quiz_id, score, total, created_at) VALUES (?,?,?,?,?,?)").bind(id, user.id, q.id, score, q.questions.length, now).run();
    const stmts = detail.map(
      (d) => env.DB.prepare("INSERT INTO answers (attempt_id, question_index, chosen, correct) VALUES (?,?,?,?)").bind(id, d.i, d.chosen, d.correct ? 1 : 0)
    );
    if (stmts.length)
      await env.DB.batch(stmts);
    return json({ attempt: { id, quizId: q.id, score, total: q.questions.length, at: now }, detail });
  }
  const attemptMatch = path.match(/^\/attempts\/([\w-]+)$/);
  if (attemptMatch && method === "GET") {
    const user = await currentUser(req, env);
    if (!user)
      return json({ error: "\u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0623\u0648\u0644\u064B\u0627" }, 401);
    const row = await env.DB.prepare("SELECT * FROM attempts WHERE id = ?").bind(attemptMatch[1]).first();
    if (!row)
      return json({ error: "\u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F\u0629" }, 404);
    if (row.user_id !== user.id && user.role !== "teacher")
      return json({ error: "\u063A\u064A\u0631 \u0645\u0633\u0645\u0648\u062D" }, 403);
    const ans = await env.DB.prepare("SELECT * FROM answers WHERE attempt_id = ? ORDER BY question_index").bind(row.id).all();
    const q = QUIZ_BY_ID[row.quiz_id];
    const detail = (ans.results || []).map((a) => {
      const item = q ? q.questions[a.question_index] : null;
      return {
        i: a.question_index,
        q: item ? item.q : "",
        options: item ? item.options : [],
        chosen: a.chosen,
        correctIndex: item ? item.correct : -1,
        correct: !!a.correct,
        why: item ? item.why : ""
      };
    });
    return json({ attempt: { id: row.id, quizId: row.quiz_id, score: row.score, total: row.total, at: row.created_at, quizTitle: q ? q.title : row.quiz_id }, detail });
  }
  if (path === "/teacher/overview" && method === "GET") {
    const user = await currentUser(req, env);
    if (!user || user.role !== "teacher")
      return json({ error: "\u063A\u064A\u0631 \u0645\u0633\u0645\u0648\u062D" }, 403);
    const students = await env.DB.prepare(
      "SELECT u.id, u.name, u.email, u.grade, u.created_at, COUNT(a.id) AS attempts, COALESCE(SUM(a.score),0) AS score_sum, COALESCE(SUM(a.total),0) AS total_sum FROM users u LEFT JOIN attempts a ON a.user_id = u.id WHERE u.role = 'student' GROUP BY u.id ORDER BY u.created_at DESC"
    ).all();
    const recent = await env.DB.prepare(
      "SELECT a.id, a.quiz_id, a.score, a.total, a.created_at, u.name, u.email FROM attempts a JOIN users u ON u.id = a.user_id ORDER BY a.created_at DESC LIMIT 100"
    ).all();
    const perQuiz = await env.DB.prepare(
      "SELECT quiz_id, COUNT(*) AS tries, SUM(score) AS score_sum, SUM(total) AS total_sum, AVG(CAST(score AS REAL) / total) AS avg_ratio FROM attempts GROUP BY quiz_id"
    ).all();
    return json({
      stats: {
        students: (students.results || []).length,
        attempts: (recent.results || []).length
      },
      students: (students.results || []).map((s) => ({
        id: s.id,
        name: s.name,
        email: s.email,
        grade: s.grade,
        gradeName: GRADE_NAME[s.grade] || "",
        attempts: s.attempts,
        avg: s.total_sum ? Math.round(s.score_sum / s.total_sum * 100) : null,
        createdAt: s.created_at
      })),
      recent: (recent.results || []).map((r) => ({
        id: r.id,
        quizId: r.quiz_id,
        quizTitle: (QUIZ_BY_ID[r.quiz_id] || {}).title || r.quiz_id,
        score: r.score,
        total: r.total,
        at: r.created_at,
        student: r.name,
        email: r.email
      })),
      perQuiz: (perQuiz.results || []).map((p) => ({
        quizId: p.quiz_id,
        quizTitle: (QUIZ_BY_ID[p.quiz_id] || {}).title || p.quiz_id,
        tries: p.tries,
        avg: Math.round((p.avg_ratio || 0) * 100)
      }))
    });
  }
  if (path === "/ai/chat" && method === "POST") {
    const user = await currentUser(req, env);
    const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "anon";
    const ipHash = await sha256Hex("salma:" + ip.split(",")[0].trim());
    const today = new Date().toISOString().slice(0, 10);
    const perDay = user ? 40 : 12;
    try {
      const row = await env.DB.prepare("SELECT n FROM salma_usage WHERE ip_hash = ? AND day = ?").bind(ipHash, today).first();
      const used = (row && row.n) || 0;
      const total = await env.DB.prepare("SELECT COALESCE(SUM(n),0) AS t FROM salma_usage WHERE day = ?").bind(today).first();
      if (used >= perDay || ((total && total.t) || 0) >= 400)
        return json({ answer: "أسئلة اليوم كثيرة عليّ يا صديقي. نرجع نكمل بكرة إن شاء الله، وراجع الدرس والتدريب في المنصة الآن.", limited: true });
      await env.DB.prepare("INSERT INTO salma_usage (ip_hash, day, n) VALUES (?,?,1) ON CONFLICT(ip_hash, day) DO UPDATE SET n = n + 1").bind(ipHash, today).run();
    } catch (e) {}
    const body = await req.json().catch(() => ({}));
    const question = (body.question || "").trim().slice(0, 800);
    if (question.length < 2)
      return json({ error: "\u0627\u0643\u062A\u0628 \u0633\u0624\u0627\u0644\u0643" }, 400);
    const now = (/* @__PURE__ */ new Date()).toISOString();
    if (user) await env.DB.prepare("INSERT INTO ai_messages (user_id, role, content, created_at) VALUES (?,?,?,?)").bind(user.id, "user", question, now).run();
    let answer = "";
    let links = [];
    try {
      if (typeof __mkFind === "function") {
        try { links = await __mkFind(env, question, 5); } catch (e) { links = []; }
      }
      const hint = links.length
        ? "\n\n\u0645\u0648\u0627\u0631\u062f \u0645\u0648\u062c\u0648\u062f\u0629 \u0641\u064a \u0627\u0644\u0645\u0646\u0635\u0629 \u0648\u0645\u0637\u0627\u0628\u0642\u0629 \u0644\u0644\u0633\u0624\u0627\u0644 (\u0627\u0630\u0643\u0631 \u0623\u0633\u0645\u0627\u0621\u0647\u0627 \u0628\u0627\u062e\u062a\u0635\u0627\u0631 \u0648\u0642\u0644 \u0644\u0644\u0637\u0627\u0644\u0628 \u064a\u0636\u063a\u0637 \u0627\u0644\u0631\u0627\u0628\u0637\u060c \u0648\u0644\u0627 \u062a\u0643\u062a\u0628 \u0623\u064a \u0631\u0627\u0628\u0637 \u0628\u0646\u0641\u0633\u0643):\n" + links.map((l) => "- " + l.kind + ": " + l.title).join("\n")
        : "";
      answer = await aiAnswer(env, question + hint, body.lessonId, user ? GRADE_NAME[user.grade] : "");
    } catch (e) {
      answer = "";
    }
    if (!answer) {
      const l = body.lessonId && LESSON_BY_ID[body.lessonId];
      answer = l ? `\u0627\u0644\u0645\u0633\u0627\u0639\u062F \u0645\u0634\u063A\u0648\u0644 \u0627\u0644\u0622\u0646. \u0644\u0643\u0646 \u062E\u0644\u0627\u0635\u0629 \u062F\u0631\u0633 \xAB${l.title}\xBB: ${l.intro}${l.tip ? "\n" + l.tip : ""}` : "\u0627\u0644\u0645\u0633\u0627\u0639\u062F \u0645\u0634\u063A\u0648\u0644 \u0627\u0644\u0622\u0646\u060C \u062D\u0627\u0648\u0644 \u0628\u0639\u062F \u0642\u0644\u064A\u0644. \u0648\u064A\u0645\u0643\u0646\u0643 \u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u062F\u0631\u0648\u0633 \u0648\u0627\u0644\u062A\u062F\u0631\u064A\u0628\u0627\u062A \u0641\u064A \u0627\u0644\u0645\u0646\u0635\u0629.";
    }
    if (user) await env.DB.prepare("INSERT INTO ai_messages (user_id, role, content, created_at) VALUES (?,?,?,?)").bind(user.id, "assistant", answer, (/* @__PURE__ */ new Date()).toISOString()).run();
    return json({ answer, links });
  }
  if (path === "/messages" && method === "GET") {
    const user = await currentUser(req, env);
    if (!user)
      return json({ error: "\u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0623\u0648\u0644\u064B\u0627" }, 401);
    if (user.role === "teacher") {
      const rows2 = await env.DB.prepare(
        "SELECT m.student_id, u.name, u.grade, m.body, m.sender, m.created_at, (SELECT COUNT(*) FROM messages m3 WHERE m3.student_id = m.student_id AND m3.sender = 'student' AND m3.read_by_teacher = 0) AS unread FROM messages m JOIN users u ON u.id = m.student_id WHERE m.created_at = (SELECT MAX(m2.created_at) FROM messages m2 WHERE m2.student_id = m.student_id) ORDER BY m.created_at DESC"
      ).all();
      return json({ threads: (rows2.results || []).map((r) => ({ studentId: r.student_id, name: r.name, gradeName: GRADE_NAME[r.grade] || "", last: r.body, lastSender: r.sender, at: r.created_at, unread: r.unread })) });
    }
    const rows = await env.DB.prepare("SELECT sender, body, created_at FROM messages WHERE student_id = ? ORDER BY created_at ASC LIMIT 200").bind(user.id).all();
    return json({ messages: rows.results || [] });
  }
  if (path === "/messages" && method === "POST") {
    const user = await currentUser(req, env);
    if (!user)
      return json({ error: "\u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0623\u0648\u0644\u064B\u0627" }, 401);
    const body = await req.json().catch(() => ({}));
    const text = (body.body || "").trim().slice(0, 2e3);
    if (text.length < 2)
      return json({ error: "\u0627\u0643\u062A\u0628 \u0631\u0633\u0627\u0644\u062A\u0643" }, 400);
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const id = "m_" + randomHex(8);
    if (user.role === "teacher") {
      const studentId = (body.studentId || "").trim();
      if (!studentId)
        return json({ error: "\u0627\u062E\u062A\u0631 \u0627\u0644\u0637\u0627\u0644\u0628" }, 400);
      const st = await env.DB.prepare("SELECT id FROM users WHERE id = ? AND role = 'student'").bind(studentId).first();
      if (!st)
        return json({ error: "\u0627\u0644\u0637\u0627\u0644\u0628 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F" }, 404);
      await env.DB.prepare("INSERT INTO messages (id, student_id, sender, body, created_at, read_by_teacher) VALUES (?,?,?,?,?,1)").bind(id, studentId, "teacher", text, now).run();
    } else {
      await env.DB.prepare("INSERT INTO messages (id, student_id, sender, body, created_at, read_by_teacher) VALUES (?,?,?,?,?,0)").bind(id, user.id, "student", text, now).run();
    }
    return json({ ok: true, id, at: now });
  }
  const threadMatch = path.match(/^\/messages\/([\w-]+)$/);
  if (threadMatch && method === "GET") {
    const user = await currentUser(req, env);
    if (!user)
      return json({ error: "\u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0623\u0648\u0644\u064B\u0627" }, 401);
    const studentId = threadMatch[1];
    if (user.role !== "teacher" && user.id !== studentId)
      return json({ error: "\u063A\u064A\u0631 \u0645\u0633\u0645\u0648\u062D" }, 403);
    const rows = await env.DB.prepare("SELECT sender, body, created_at FROM messages WHERE student_id = ? ORDER BY created_at ASC LIMIT 200").bind(studentId).all();
    if (user.role === "teacher") {
      await env.DB.prepare("UPDATE messages SET read_by_teacher = 1 WHERE student_id = ? AND sender = 'student'").bind(studentId).run();
    }
    const student = await env.DB.prepare("SELECT id, name, grade FROM users WHERE id = ?").bind(studentId).first();
    return json({ student: student ? { id: student.id, name: student.name, gradeName: GRADE_NAME[student.grade] || "" } : null, messages: rows.results || [] });
  }
  return json({ error: "\u0627\u0644\u0645\u0633\u0627\u0631 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F" }, 404);
}
__name(handleApi, "handleApi");
var worker_default = {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith("/api/")) {
      try {
        return await handleApi(req, env, url);
      } catch (e) {
        return json({ error: "\u062D\u062F\u062B \u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u062E\u0627\u062F\u0645", detail: String(e && e.message || e) }, 500);
      }
    }
    // دعم Range للملفات الصوتية والفيديو (سفاري على الآيفون لا يشغّل الميديا بدون 206)
    if (/\.(?:mp3|m4a|wav|ogg|oga|mp4|webm)$/i.test(url.pathname)) {
      const rng = req.headers.get("range");
      if (rng) {
        const full = await env.ASSETS.fetch(new Request(url.toString(), { method: "GET" }));
        if (full.ok) {
          const buf = await full.arrayBuffer();
          const total = buf.byteLength;
          const ct = full.headers.get("content-type") || "application/octet-stream";
          const h = new Headers({ "content-type": ct, "accept-ranges": "bytes", "cache-control": "public, max-age=3600" });
          const m = /bytes=(\d*)-(\d*)/.exec(rng) || [];
          let start = m[1] ? parseInt(m[1], 10) : 0;
          let end = m[2] ? parseInt(m[2], 10) : total - 1;
          if (!isFinite(start) || start < 0) start = 0;
          if (!isFinite(end) || end >= total) end = total - 1;
          if (start > end || start >= total) {
            h.set("content-range", "bytes */" + total);
            return new Response(null, { status: 416, headers: h });
          }
          const slice = buf.slice(start, end + 1);
          h.set("content-range", "bytes " + start + "-" + end + "/" + total);
          h.set("content-length", String(slice.byteLength));
          return new Response(slice, { status: 206, headers: h });
        }
      }
    }
    const res = await env.ASSETS.fetch(req);
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    if (/text\/html|javascript|text\/css|application\/json/.test(ct)) {
      const h = new Headers(res.headers);
      h.set("cache-control", "no-store, max-age=0");
      h.set("cdn-cache-control", "no-store");
      h.delete("etag");
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }
    return res;
  }
};





// ===== injected server extras =====

// --- content-authoring.js ---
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


// --- creations.js ---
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


// --- games-server.js ---
// ===== الألعاب التعليمية: مسارات الخادم =====
// يعتمد على GAMES (تُجمع من src/batches/*.js) وعلى الدوال الموجودة في الـbundle:
// json, currentUser, randomHex, GRADE_NAME, SUBJECT_NAME

function __normDigits(s) {
  const ar = "٠١٢٣٤٥٦٧٨٩";
  const fa = "۰۱۲۳۴۵۶۷۸۹";
  let out = "";
  for (const ch of String(s == null ? "" : s)) {
    const a = ar.indexOf(ch);
    const f = fa.indexOf(ch);
    if (a >= 0) out += String(a);
    else if (f >= 0) out += String(f);
    else if (ch === "٫") out += ".";
    else if (ch === "٬" || ch === "," || ch === " ") continue;
    else out += ch;
  }
  return out.trim();
}

function __shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function __gameCount(g) {
  if (g.type === "match") return (g.pairs || []).length;
  return (g.items || []).length;
}

function __gamePublic(g) {
  const base = {
    id: g.id,
    title: g.title,
    kicker: g.kicker,
    intro: g.intro,
    type: g.type,
    grade: g.grade,
    subject: g.subject,
    gradeName: GRADE_NAME[g.grade] || "",
    subjectName: SUBJECT_NAME[g.subject] || "",
    seconds: g.seconds || 120,
    count: __gameCount(g)
  };
  if (g.type === "mcq") {
    base.items = g.items.map((x) => ({ q: x.q, options: x.options }));
  } else if (g.type === "math") {
    base.items = g.items.map((x) => ({ q: x.q }));
  } else if (g.type === "match") {
    base.left = __shuffle(g.pairs.map((p) => p[0])).map((text, i) => ({ i, text }));
    base.right = __shuffle(g.pairs.map((p) => p[1])).map((text, j) => ({ j, text }));
  } else if (g.type === "order") {
    base.items = g.items.map((words) => {
      const order = __shuffle(words.map((_, i) => i));
      return { words: order.map((oi) => ({ i: oi, text: words[oi] })) };
    });
  }
  return base;
}

function __gameGrade(g, answers) {
  const ans = Array.isArray(answers) ? answers : [];
  let score = 0;
  let detail = [];
  if (g.type === "mcq") {
    detail = g.items.map((x, i) => {
      const chosen = Number.isInteger(ans[i]) ? ans[i] : -1;
      const ok = chosen === x.correct;
      if (ok) score++;
      return { q: x.q, chosen, correctIndex: x.correct, correct: x.options[x.correct], ok, why: x.why || "" };
    });
  } else if (g.type === "math") {
    detail = g.items.map((x, i) => {
      const given = __normDigits(ans[i]);
      const ok = given !== "" && given === __normDigits(x.a);
      if (ok) score++;
      return { q: x.q, chosen: given, correct: x.a, ok, why: "" };
    });
  } else if (g.type === "match") {
    // answers = [{a: كلمة العمود الأيسر, b: الكلمة المختارة من اليمين}]
    const seen = {};
    detail = [];
    for (const pair of ans) {
      if (!pair || typeof pair !== "object") continue;
      const a = String(pair.a || "");
      const b = String(pair.b || "");
      const ok = g.pairs.some((p) => p[0] === a && p[1] === b) && !seen[a];
      if (ok) { seen[a] = 1; score++; }
      detail.push({ q: a + " ← " + b, chosen: b, ok, why: "" });
    }
    for (const p of g.pairs) if (!seen[p[0]]) detail.push({ q: p[0] + " ← لم توصّل", chosen: "", ok: false, why: "الصواب: " + p[1] });
  } else if (g.type === "order") {
    detail = g.items.map((words, i) => {
      const given = Array.isArray(ans[i]) ? ans[i] : [];
      const ok = given.length === words.length && given.every((v, k) => v === k);
      if (ok) score++;
      return { q: words.join(" "), chosen: "", ok, why: "" };
    });
  }
  return { score, total: __gameCount(g), detail };
}

async function __gamesApi(req, env, url) {
  const rest = url.pathname.replace(/^\/api\/games/, "");
  const method = req.method;

  if ((rest === "" || rest === "/") && method === "GET") {
    return json({ games: GAMES.map(__gamePublic), total: GAMES.length });
  }

  if (rest === "/overview" && method === "GET") {
    const user = await currentUser(req, env);
    if (!user) return json({ error: "سجّل الدخول أولًا" }, 401);
    const rows = await env.DB.prepare(
      "SELECT gs.user_id, gs.game_id, gs.score, gs.total, gs.seconds, gs.created_at, u.name, u.grade FROM game_scores gs JOIN users u ON u.id = gs.user_id ORDER BY gs.created_at DESC LIMIT 300"
    ).all();
    const list = rows.results || [];
    const titleOf = {};
    for (const g of GAMES) titleOf[g.id] = g.title;
    const mine = list.filter((r) => r.user_id === user.id).map((r) => ({
      gameId: r.game_id, title: titleOf[r.game_id] || r.game_id, score: r.score, total: r.total, at: r.created_at
    }));
    if (user.role !== "teacher") return json({ role: "student", mine });
    const byStudent = {};
    const byGame = {};
    for (const r of list) {
      const s = byStudent[r.user_id] || (byStudent[r.user_id] = { name: r.name, gradeName: GRADE_NAME[r.grade] || "", plays: 0, best: 0, last: r.created_at });
      s.plays++;
      if (r.total && r.score / r.total >= s.best) s.best = Math.round((r.score / r.total) * 100);
      const g = byGame[r.game_id] || (byGame[r.game_id] = { title: titleOf[r.game_id] || r.game_id, plays: 0, avg: 0 });
      g.plays++;
      g.avg += r.total ? (r.score / r.total) * 100 : 0;
    }
    const students = Object.values(byStudent).sort((a, b) => b.plays - a.plays).slice(0, 40);
    const games = Object.values(byGame).map((g) => ({ title: g.title, plays: g.plays, avg: Math.round(g.avg / g.plays) })).sort((a, b) => b.plays - a.plays);
    return json({ role: "teacher", students, games, recent: list.slice(0, 20).map((r) => ({ name: r.name, game: titleOf[r.game_id] || r.game_id, score: r.score, total: r.total, at: r.created_at })) });
  }

  const scoreMatch = rest.match(/^\/([\w-]+)\/score$/);
  if (scoreMatch && method === "POST") {
    const g = GAMES.find((x) => x.id === scoreMatch[1]);
    if (!g) return json({ error: "اللعبة غير موجودة" }, 404);
    const user = await currentUser(req, env);
    if (!user) return json({ error: "سجّل الدخول أولًا" }, 401);
    const body = await req.json().catch(() => ({}));
    const graded = __gameGrade(g, body.answers || []);
    const seconds = Number.isInteger(body.seconds) ? body.seconds : null;
    const id = "gs_" + randomHex(8);
    const now = new Date().toISOString();
    await env.DB.prepare(
      "INSERT INTO game_scores (id, user_id, game_id, score, total, seconds, created_at) VALUES (?,?,?,?,?,?,?)"
    ).bind(id, user.id, g.id, graded.score, graded.total, seconds, now).run();
    return json({ result: { id, gameId: g.id, score: graded.score, total: graded.total, at: now }, detail: graded.detail });
  }

  const one = rest.match(/^\/([\w-]+)$/);
  if (one && method === "GET") {
    const g = GAMES.find((x) => x.id === one[1]);
    if (!g) return json({ error: "اللعبة غير موجودة" }, 404);
    const pub = __gamePublic(g);
    if (g.type === "match") {
      // لا نرسل ترتيب الأزواج الحقيقي مع البيانات العامة
      const payload = {
        game: {
          id: pub.id, title: pub.title, kicker: pub.kicker, intro: pub.intro, type: pub.type,
          gradeName: pub.gradeName, subjectName: pub.subjectName, seconds: pub.seconds, count: pub.count,
          left: pub.left, right: pub.right
        }
      };
      return json(payload);
    }
    return json({ game: pub });
  }

  return json({ error: "المسار غير موجود" }, 404);
}

// تغليف المشغّل: مسارات الألعاب أولًا، ثم بقية المنصة كما هي
var __mkOrigFetch = worker_default.fetch;
worker_default.fetch = async function (req, env, ctx) {
  const url = new URL(req.url);
  if (url.pathname === "/api/games" || url.pathname.startsWith("/api/games/")) {
    try {
      return await __gamesApi(req, env, url);
    } catch (e) {
      return json({ error: "حدث خطأ في الألعاب", detail: String((e && e.message) || e) }, 500);
    }
  }
  return __mkOrigFetch(req, env, ctx);
};


// --- library-books.js ---
// ===== مكتبة الكتب الخارجية: نصوص ملك عام + روابط رسمية =====
function __booksPayload() {
  const groups = {};
  for (const b of BOOKS) {
    const key = b.subject || "all";
    if (!groups[key]) groups[key] = { subject: key, subjectName: key === "all" ? "كتب المناهج الرسمية" : (SUBJECT_NAME[key] || key), books: [] };
    groups[key].books.push({
      id: b.id,
      title: b.title,
      author: b.author,
      era: b.era || "",
      note: b.note || "",
      license: b.license || "",
      source: b.source || "",
      url: b.url
    });
  }
  const order = ["arabic", "islamic", "social", "math", "science", "english", "digital", "qudurat", "tahsili", "all"];
  const list = Object.values(groups).sort((a, b) => {
    const ia = order.indexOf(a.subject), ib = order.indexOf(b.subject);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  return { total: BOOKS.length, groups: list };
}

var __libOrigFetch = worker_default.fetch;
worker_default.fetch = async function (req, env, ctx) {
  const url = new URL(req.url);
  if (url.pathname === "/api/library/books" && req.method === "GET") {
    return json(__booksPayload());
  }
  return __libOrigFetch(req, env, ctx);
};


// --- slides.js ---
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


// --- wordle.js ---
// ===== كلمة اليوم (على نمط Wordle) — كلمة عربية من ٥ حروف كل يوم، والتصحيح على الخادم =====
var __WL_WORDS = [
  "مدرسه", "مكتبه", "حديقه", "ملعقه", "مفتاح", "تفاحه", "سبوره", "خريطه", "معلمه", "طاوله",
  "نافذه", "سجاده", "مقلاة", "غزاله", "زرافه", "طائره", "سياره", "دراجه", "باخره", "بحيره",
  "صحراء", "سحابه", "زيتون", "ليمون", "مسطره", "مقلمه", "حاسبه", "حاسوب", "رساله", "جريده",
  "حكايه", "تعليم", "طالبه", "عائله", "مزرعه", "جزيره", "عاصفه", "امطار", "اسبوع", "دقيقه",
  "ثانيه", "تاريخ", "مدينه", "مئذنه", "اخلاق", "امينه", "ممرضه", "عياده", "جراحه", "تطعيم",
  "وقايه", "نظافه", "رياضه", "سباحه", "خساره", "بطوله", "تدريب", "تمرين", "مهاره", "ابداع",
  "الوان", "ايقاع", "تمثيل", "روايه", "قصيده", "بلاغه", "اعراب", "مبتدا", "مفعول", "مضارع",
  "استاذ", "كتابه", "قراءه", "شجاعه", "كرامه", "صداقه"
];

function __wlNorm(s) {
  return String(s || "")
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, "")
    .trim();
}

function __wlDay() {
  const t = new Date(Date.now() + 3 * 3600 * 1000);
  return t.toISOString().slice(0, 10);
}

function __wlIndex(day) {
  let h = 0;
  for (let i = 0; i < day.length; i++) h = (h * 31 + day.charCodeAt(i)) % 1000003;
  return h % __WL_WORDS.length;
}

function __wlWord(day) {
  return __WL_WORDS[__wlIndex(day)];
}

function __wlGrade(guess, word) {
  const g = __wlNorm(guess).split("");
  const w = __wlNorm(word).split("");
  const res = new Array(g.length).fill("gray");
  const used = new Array(w.length).fill(false);
  for (let i = 0; i < g.length; i++) {
    if (g[i] === w[i]) {
      res[i] = "green";
      used[i] = true;
    }
  }
  for (let i = 0; i < g.length; i++) {
    if (res[i] === "green") continue;
    for (let j = 0; j < w.length; j++) {
      if (!used[j] && w[j] === g[i]) {
        res[i] = "yellow";
        used[j] = true;
        break;
      }
    }
  }
  return res;
}

async function __wordleApi(req, env, url) {
  const rest = url.pathname.replace(/^\/api\/wordle/, "");
  const day = __wlDay();

  if ((rest === "/today" || rest === "") && req.method === "GET") {
    return json({ day, length: 5, tries: 6, words: __WL_WORDS.length });
  }

  if (rest === "/guess" && req.method === "POST") {
    const body = await req.json().catch(() => ({}));
    const guess = String(body.guess || "");
    const d = String(body.day || day).slice(0, 10);
    const norm = __wlNorm(guess);
    if (norm.length !== 5) return json({ error: "الكلمة لازم تكون خمسة حروف." }, 400);
    const word = __wlWord(d);
    const result = __wlGrade(norm, word);
    const solved = norm === __wlNorm(word);
    return json({ result, solved, day: d });
  }

  if (rest === "/reveal" && req.method === "GET") {
    const d = String(url.searchParams.get("day") || day).slice(0, 10);
    return json({ day: d, word: __wlWord(d) });
  }

  if (rest === "/score" && req.method === "POST") {
    const body = await req.json().catch(() => ({}));
    const user = await currentUser(req, env);
    const solved = !!body.solved;
    const attempts = Number.isInteger(body.attempts) ? body.attempts : null;
    if (!user) return json({ ok: true, saved: false, note: "سجّل الدخول ليُحفظ فوزك في لوحة المعلم." });
    const id = "gs_" + randomHex(8);
    const now = new Date().toISOString();
    await env.DB.prepare(
      "INSERT INTO game_scores (id, user_id, game_id, score, total, seconds, created_at) VALUES (?,?,?,?,?,?,?)"
    ).bind(id, user.id, "g-wordle", solved ? 1 : 0, 1, attempts, now).run();
    return json({ ok: true, saved: true, id });
  }

  return json({ error: "المسار غير موجود" }, 404);
}

var __wlOrigFetch = worker_default.fetch;
worker_default.fetch = async function (req, env, ctx) {
  const url = new URL(req.url);
  if (url.pathname === "/api/wordle" || url.pathname.startsWith("/api/wordle/")) {
    try {
      return await __wordleApi(req, env, url);
    } catch (e) {
      return json({ error: "حدث خطأ في اللعبة", detail: String((e && e.message) || e) }, 500);
    }
  }
  return __wlOrigFetch(req, env, ctx);
};

// ===== حفظ نتيجة الألعاب الصغيرة (الذاكرة وغيرها) =====
async function __playScoreApi(req, env, url) {
  if (url.pathname !== "/api/play/score" || req.method !== "POST") return json({ error: "المسار غير موجود" }, 404);
  const body = await req.json().catch(() => ({}));
  const user = await currentUser(req, env);
  if (!user) return json({ ok: true, saved: false });
  const gameId = String(body.gameId || "mini").slice(0, 40);
  const score = Number.isInteger(body.score) ? body.score : 0;
  const total = Number.isInteger(body.total) ? body.total : 0;
  const seconds = Number.isInteger(body.seconds) ? body.seconds : null;
  const id = "gs_" + randomHex(8);
  await env.DB.prepare(
    "INSERT INTO game_scores (id, user_id, game_id, score, total, seconds, created_at) VALUES (?,?,?,?,?,?,?)"
  ).bind(id, user.id, gameId, score, total, seconds, new Date().toISOString()).run();
  return json({ ok: true, saved: true, id });
}

var __wlOrigFetch2 = worker_default.fetch;
worker_default.fetch = async function (req, env, ctx) {
  const url = new URL(req.url);
  if (url.pathname === "/api/play/score") {
    try {
      return await __playScoreApi(req, env, url);
    } catch (e) {
      return json({ error: "تعذّر حفظ النتيجة" }, 500);
    }
  }
  return __wlOrigFetch2(req, env, ctx);
};

export {
  worker_default as default
};
