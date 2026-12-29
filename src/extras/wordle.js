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
