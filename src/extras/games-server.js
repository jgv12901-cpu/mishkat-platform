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
