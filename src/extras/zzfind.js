// ===== بحث شامل في محتوى المنصة يرجّع روابط عميقة =====
function __mkNorm(s) {
  return String(s == null ? "" : s).toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ة/g, "ه")
    .replace(/[^\u0600-\u06FF0-9a-z ]/g, " ")
    .replace(/\s+/g, " ").trim();
}
var __MK_STORIES = [
  ["adam", "آدم عليه السلام"], ["nuh", "نوح والسفينة"], ["hud", "هود عليه السلام"],
  ["salih", "صالح والناقة"], ["ibrahim", "إبراهيم عليه السلام"], ["lut", "لوط عليه السلام"],
  ["shuayb", "شعيب عليه السلام"], ["yusuf", "يوسف عليه السلام"], ["ayyub", "أيوب عليه السلام"],
  ["musa", "موسى وفرعون"], ["khidr", "موسى والخضر"], ["dawud", "داود عليه السلام"],
  ["zakariya", "زكريا ويحيى"], ["maryam", "مريم عليها السلام"], ["luqman", "لقمان الحكيم"],
  ["dhulqarnayn", "ذو القرنين"], ["kahf", "أصحاب الكهف"], ["fil", "أصحاب الفيل"],
  ["talut", "طالوت وجالوت"], ["yunus", "يونس في بطن الحوت"]
];
function __mkScore(hay, words) {
  let s = 0;
  for (const w of words) if (hay.indexOf(w) >= 0) s += 1;
  return s;
}
async function __mkFind(env, q, limit) {
  limit = limit || 6;
  const nq = __mkNorm(q);
  const STOP = ["كتاب","كتب","مذكره","مذكرات","ملخص","ملخصات","درس","دروس","عايز","عاوز","اريد","ابي","الصف","صف","للصف","لصف","عن","في","من","على","ايه","ما","هو","هي","لي","ممكن","عندك","عندكم","فيه","هناك","ابحث","دور","اعطني","هات","كمان","المنصه","منصه","المرحله","للمرحله"];
  const words = nq.split(" ").filter((w) => w.length > 2 && STOP.indexOf(w) < 0);
  if (!words.length) return [];
  const wantNote = /مذكر|ملخص/.test(nq) ? 1 : 0;
  const out = [];
  // الدروس والمذكرات والملخصات
  try {
    for (const l of LESSONS) {
      const hay = __mkNorm(l.title + " " + (GRADE_NAME[l.grade] || "") + " " + (SUBJECT_NAME[l.subject] || "") + " " + (l.intro || ""));
      const sc = __mkScore(hay, words);
      if (sc > 0) {
        out.push({ kind: "درس", title: l.title, url: "/#/lesson/" + l.id, meta: (GRADE_NAME[l.grade] || "") + " · " + (SUBJECT_NAME[l.subject] || ""), sc: sc + 1 });
        out.push({ kind: "مذكرة", title: "مذكرة " + l.title, url: "/#/note/" + l.grade + "-" + l.subject, meta: (GRADE_NAME[l.grade] || ""), sc: sc + wantNote });
      }
    }
  } catch (e) {}
  // كتب المكتبة (PDF)
  try {
    const rows = await env.DB.prepare("SELECT n, title, author, category FROM library_books WHERE COALESCE(cleared,1)=1 ORDER BY n ASC LIMIT 500").all();
    for (const b of (rows.results || [])) {
      const hay = __mkNorm((b.title || "") + " " + (b.author || "") + " " + (b.category || ""));
      const sc = __mkScore(hay, words);
      const okBook = words.length === 1 ? sc > 0 : sc >= 2;
      if (okBook) out.push({ kind: "كتاب في المكتبة", title: b.title, url: "/#/k/" + b.n, meta: (b.author || "") + " · يُقرأ ويُسمع داخل المنصة", sc: sc + 2 });
    }
  } catch (e) {}
  // قصص القرآن
  for (const [id, title] of __MK_STORIES) {
    const sc = __mkScore(__mkNorm(title + " " + id), words);
    if (sc > 0) out.push({ kind: "قصة", title: title, url: "/#/qisas/" + id, meta: "قصة بصوت المنصة", sc: sc + 1 });
  }
  // صفحات عامة
  const pages = [
    ["/#/summaries", "الملخصات", "ملخص لكل درس في نقاط سريعة"],
    ["/#/notes", "المذكرات", "مذكرة لكل صف ومادة"],
    ["/#/library", "المكتبة", "كتب كاملة بصيغة PDF"],
    ["/#/books", "كتب المنصة", "كتاب كل صف ومادة من محتوى المنصة"],
    ["/#/quizzes", "التدريبات", "تدريبات واختبارات لكل درس"],
    ["/#/qisas", "قصص القرآن", "عشرون قصة بصوت المنصة"]
  ];
  for (const [url, title, note] of pages) {
    const sc = __mkScore(__mkNorm(title + " " + note), words);
    if (sc > 0) out.push({ kind: "صفحة", title: title, url: url, meta: note, sc: sc });
  }
  out.sort((a, b) => b.sc - a.sc);
  const seen = new Set(); const list = [];
  for (const x of out) {
    if (seen.has(x.url)) continue;
    seen.add(x.url); list.push({ kind: x.kind, title: x.title, url: x.url, meta: x.meta });
    if (list.length >= limit) break;
  }
  return list;
}
