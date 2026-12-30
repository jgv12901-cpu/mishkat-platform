// ===== حسابات الطلاب والتقدّم (تسجيل بدون بريد + كود طالب + متابعة المعلم) =====
// القاعدة الحالية كانت بتسجّل بالبريد، والطلب إن التسجيل يبقى بسيط: اسم + صف + كلمة سر.
// فبقى لكل طالب «كود طالب» من ٦ أرقام هو اللي بيدخل بيه، والبريد القديم شغّال زي ما هو.

// جلسة طويلة: الطالب يفضل داخل على حسابه لحد ما يعمل «تسجيل خروج» بنفسه (١٠ سنين)
SESSION_TTL = 60 * 60 * 24 * 365 * 10;

const ST_CODE_TRY = 12;

function stEmail(code) { return code + "@mishkat.local"; }
function stCode() {
  let n = "";
  for (let i = 0; i < 6; i++) n += String(Math.floor(Math.random() * 10));
  return n;
}
async function stNewCode(env) {
  for (let i = 0; i < ST_CODE_TRY; i++) {
    const c = stCode();
    const row = await env.DB.prepare("SELECT id FROM users WHERE code = ?").bind(c).first();
    if (!row) return c;
  }
  return null;
}
function stUser(u) {
  return { id: u.id, name: u.name, grade: u.grade, role: u.role, code: u.code || null, avatar: u.avatar || null };
}
async function stSession(env, userId) {
  const token = randomHex(32);
  const expires = new Date(Date.now() + SESSION_TTL * 1000).toISOString();
  await env.DB.prepare("INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?,?,?,?)")
    .bind(token, userId, new Date().toISOString(), expires).run();
  return sessionCookie(token, SESSION_TTL);
}
async function stEnsureCode(env, u) {
  // ملاحظة: currentUser مش بيرجّع عمود code، فلازم نقرأه من الداتابيز قبل ما نولّد جديد
  const row0 = await env.DB.prepare("SELECT code FROM users WHERE id = ?").bind(u.id).first();
  if (row0 && row0.code) return row0.code;
  const c = await stNewCode(env);
  if (!c) return null;
  await env.DB.prepare("UPDATE users SET code = ? WHERE id = ?").bind(c, u.id).run();
  return c;
}
function stPoints(scoreSum, lessonCount) {
  return Number(scoreSum || 0) * 10 + Number(lessonCount || 0) * 5;
}

var __avReady = false;
async function stAvatarCol(env) {
  if (__avReady) return;
  try { await env.DB.prepare("ALTER TABLE users ADD COLUMN avatar TEXT").run(); } catch (e) {}
  __avReady = true;
}
async function stProfile(env, me) {
  await stAvatarCol(env);
  try {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS dm_contacts (id TEXT PRIMARY KEY, a TEXT, b TEXT, status TEXT, requested_by TEXT, created_at TEXT, accepted_at TEXT)").run();
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS dm_messages (id TEXT PRIMARY KEY, thread_id TEXT, from_id TEXT, to_id TEXT, body TEXT, created_at TEXT, read_at TEXT)").run();
  } catch (e) {}
  const u = await env.DB.prepare("SELECT id, name, grade, role, code, avatar, created_at FROM users WHERE id = ?").bind(me.id).first();
  const me2 = await stMe(env, u);
  try {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS friendships (id TEXT PRIMARY KEY, a TEXT, b TEXT, status TEXT, requested_by TEXT, created_at TEXT, accepted_at TEXT)").run();
  } catch (e) {}
  const contacts = await env.DB.prepare("SELECT * FROM friendships WHERE (a = ? OR b = ?) AND status = 'accepted'").bind(me.id, me.id).all();
  const friends = [];
  for (const c of (contacts.results || [])) {
    const otherId = c.a === me.id ? c.b : c.a;
    const f = await env.DB.prepare("SELECT id, name, role, grade, avatar FROM users WHERE id = ?").bind(otherId).first();
    if (f) friends.push({ id: f.id, name: f.name, role: f.role, grade: f.grade, avatar: f.avatar || null });
  }
  const frRows = await env.DB.prepare("SELECT * FROM friendships WHERE (a = ? OR b = ?) AND status = 'pending' AND requested_by <> ?").bind(me.id, me.id, me.id).all();
  const friendRequests = [];
  for (const f of (frRows.results || [])) {
    const otherId = f.a === me.id ? f.b : f.a;
    const u = await env.DB.prepare("SELECT id, name, role, avatar FROM users WHERE id = ?").bind(otherId).first();
    if (u) friendRequests.push({ id: f.id, peer: { id: u.id, name: u.name, role: u.role, avatar: u.avatar || null } });
  }
  const pending = await env.DB.prepare("SELECT count(*) AS n FROM dm_contacts WHERE (a = ? OR b = ?) AND status = 'pending' AND requested_by <> ?").bind(me.id, me.id, me.id).first();
  const unread = await env.DB.prepare("SELECT count(*) AS n FROM dm_messages WHERE to_id = ? AND read_at IS NULL").bind(me.id).first();
  const hifz = await env.DB.prepare("SELECT count(*) AS n FROM hifz WHERE user_id = ?").bind(me.id).first().catch(() => ({ n: 0 }));
  return {
    user: Object.assign({}, me2.user, { avatar: u.avatar || null, joinedAt: u.created_at }),
    points: me2.points, stats: me2.stats, bySubject: me2.bySubject,
    achievements: {
      lessons: me2.stats.lessons, quizzes: me2.stats.attempts, avg: me2.stats.avg,
      hifz: (hifz && hifz.n) || 0, friends: friends.length,
      pendingRequests: (pending && pending.n) || 0, unread: (unread && unread.n) || 0
    },
    friends,
    friendRequests
  };
}

var __tokReady = false;
async function stTokenCol(env) {
  if (__tokReady) return;
  try { await env.DB.prepare("ALTER TABLE users ADD COLUMN report_token TEXT").run(); } catch (e) {}
  __tokReady = true;
}
async function stReportToken(env, user) {
  await stTokenCol(env);
  const row = await env.DB.prepare("SELECT report_token FROM users WHERE id = ?").bind(user.id).first();
  if (row && row.report_token) return row.report_token;
  const token = randomHex(16);
  await env.DB.prepare("UPDATE users SET report_token = ? WHERE id = ?").bind(token, user.id).run();
  return token;
}
var __AR_DIGITS = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
function stArNum(n) {
  return String(n).split("").map(function (d) { return __AR_DIGITS[Number(d)] || d; }).join("");
}
// اسم الدخول = الاسم الظاهر، ولو مكرر نضيف رقمًا عربيًا في آخره (محمد أحمد ٢)
async function stUniqueName(env, name) {
  let candidate = name;
  let k = 1;
  while (k < 200) {
    const row = await env.DB.prepare("SELECT id FROM users WHERE name = ?").bind(candidate).first();
    if (!row) return candidate;
    k++;
    candidate = name + " " + stArNum(k);
  }
  return name + " " + randomHex(2);
}

async function stMe(env, user) {
  const code = user.role === "student" ? await stEnsureCode(env, user) : (user.code || null);
  const attempts = await env.DB.prepare(
    "SELECT id, quiz_id, score, total, created_at FROM attempts WHERE user_id = ? ORDER BY created_at DESC LIMIT 60"
  ).bind(user.id).all();
  const prog = await env.DB.prepare(
    "SELECT lesson_id, created_at FROM lesson_progress WHERE user_id = ? ORDER BY created_at DESC"
  ).bind(user.id).all();
  const rows = attempts.results || [];
  const lessons = prog.results || [];
  const scoreSum = rows.reduce((a, r) => a + (r.score || 0), 0);
  const totalSum = rows.reduce((a, r) => a + (r.total || 0), 0);
  const bySubject = {};
  for (const r of lessons) {
    const l = LESSON_BY_ID[r.lesson_id];
    const key = l ? (l.subject || "other") : "other";
    bySubject[key] = (bySubject[key] || 0) + 1;
  }
  let avatar = user.avatar || null;
  if (!avatar) {
    try {
      const ar = await env.DB.prepare("SELECT avatar FROM users WHERE id = ?").bind(user.id).first();
      if (ar && ar.avatar) avatar = ar.avatar;
    } catch (e) {}
  }
  return {
    user: stUser(Object.assign({}, user, { code, avatar })),
    code,
    points: stPoints(scoreSum, lessons.length),
    stats: {
      lessons: lessons.length,
      attempts: rows.length,
      scoreSum,
      totalSum,
      avg: totalSum ? Math.round((scoreSum / totalSum) * 100) : null
    },
    lessons: lessons.map((r) => {
      const l = LESSON_BY_ID[r.lesson_id] || {};
      return { id: r.lesson_id, title: l.title || r.lesson_id, grade: l.grade || "", subject: l.subject || "", at: r.created_at };
    }),
    bySubject,
    attempts: rows.map((a) => ({
      id: a.id, quizId: a.quiz_id, score: a.score, total: a.total, at: a.created_at,
      quizTitle: (QUIZ_BY_ID[a.quiz_id] || {}).title || a.quiz_id
    }))
  };
}

async function stApi(req, env, url) {
  const path = url.pathname.replace(/^\/api\/st/, "") || "/";
  const method = req.method;
  // سجل التسجيلات الجديدة (للمعلم)
  if (path === "/teacher/registrations" && method === "GET") {
    const me = await currentUser(req, env);
    if (!me || me.role !== "teacher") return json({ error: "غير مسموح" }, 403);
    const rows = await env.DB.prepare(
      "SELECT id, name, grade, role, created_at FROM users ORDER BY created_at DESC LIMIT 200"
    ).all();
    const list = (rows.results || []).map((u) => ({ id: u.id, name: u.name, role: u.role, grade: u.grade, gradeName: GRADE_NAME[u.grade] || "", at: u.created_at }));
    return json({ count: list.length, list });
  }

  // دليل الأعضاء: كل الأعضاء ظاهرين لبعضهم (اسم + صورة)
  if (path === "/members" && method === "GET") {
    const me = await currentUser(req, env);
    if (!me) return json({ error: "يجب تسجيل الدخول أولًا" }, 401);
    await stAvatarCol(env);
    const q = String(url.searchParams.get("q") || "").trim();
    let rows;
    if (q.length >= 2) {
      rows = await env.DB.prepare(
        "SELECT id, name, grade, role, avatar FROM users WHERE id <> ? AND name LIKE ? ORDER BY role DESC, name LIMIT 60"
      ).bind(me.id, "%" + q + "%").all();
    } else {
      rows = await env.DB.prepare(
        "SELECT id, name, grade, role, avatar FROM users WHERE id <> ? ORDER BY role DESC, name LIMIT 120"
      ).bind(me.id).all();
    }
    return json({ count: (rows.results || []).length, members: (rows.results || []).map((u) => ({ id: u.id, name: u.name, role: u.role, grade: u.grade, avatar: u.avatar || null })) });
  }

  // الملف الشخصي: بياناتي + أصدقائي + إنجازاتي + الصورة
  if (path === "/profile" && method === "GET") {
    const me = await currentUser(req, env);
    if (!me) return json({ error: "سجّل الدخول الأول" }, 401);
    return json(await stProfile(env, me));
  }
  if (path === "/avatar" && method === "POST") {
    const me = await currentUser(req, env);
    if (!me) return json({ error: "سجّل الدخول الأول" }, 401);
    await stAvatarCol(env);
    const body = await req.json().catch(() => ({}));
    const av = String(body.avatar || "").slice(0, 24);
    if (!/^[a-z0-9-]{1,24}$/.test(av)) return json({ error: "صورة غير معروفة" }, 400);
    await env.DB.prepare("UPDATE users SET avatar = ? WHERE id = ?").bind(av, me.id).run();
    return json({ ok: true, avatar: av });
  }

  // رابط تقرير ولي الأمر (رمز سري طويل بدل الكود)
  if (path === "/report-link" && method === "GET") {
    const me = await currentUser(req, env);
    if (!me) return json({ error: "يجب تسجيل الدخول أولًا" }, 401);
    const token = await stReportToken(env, me);
    return json({ token, path: "/#/report/" + token });
  }

  // الصداقة
  if (path.indexOf("/friends") === 0) {
    const me = await currentUser(req, env);
    if (!me) return json({ error: "يجب تسجيل الدخول أولًا" }, 401);
    const r = await frApi(req, env, url, path, method, me);
    return r || json({ error: "المسار غير موجود" }, 404);
  }

  // مسارات التواصل بين الأعضاء (شات بطلب وقبول) — تحتاج تسجيل دخول
  if (path.indexOf("/dm") === 0) {
    const me = await currentUser(req, env);
    if (!me) return json({ error: "سجّل الدخول الأول" }, 401);
    const r = await dmApi(req, env, url, path, method, me);
    return r || json({ error: "المسار غير موجود" }, 404);
  }

  // ===== الدخول بحساب جوجل =====
  if (path === "/google/start" && method === "GET") {
    const cid = env.GOOGLE_CLIENT_ID;
    if (!cid) return json({ error: "الدخول بجوجل غير مفعّل بعد" }, 503);
    const state = randomHex(16);
    const redirectUri = "https://mishkat.mishkat-edu.workers.dev/api/st/google/callback";
    const u = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    u.searchParams.set("client_id", cid);
    u.searchParams.set("redirect_uri", redirectUri);
    u.searchParams.set("response_type", "code");
    u.searchParams.set("scope", "openid email profile");
    u.searchParams.set("state", state);
    u.searchParams.set("prompt", "select_account");
    return new Response(null, {
      status: 302,
      headers: { location: u.toString(), "set-cookie": "st_gs=" + state + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=900" }
    });
  }

  if (path === "/google/callback" && method === "GET") {
    const code = url.searchParams.get("code") || "";
    const state = url.searchParams.get("state") || "";
    const ck = req.headers.get("cookie") || "";
    const m = ck.match(/st_gs=([a-f0-9]+)/);
    const back = (q) => new Response(null, { status: 302, headers: { location: "/#/login?" + q } });
    if (!code || !state || !m || m[1] !== state) return back("gerr=state");
    const cid = env.GOOGLE_CLIENT_ID, csec = env.GOOGLE_CLIENT_SECRET;
    if (!cid || !csec) return back("gerr=config");
    const redirectUri = "https://mishkat.mishkat-edu.workers.dev/api/st/google/callback";
    let tok;
    try {
      const tr = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ code, client_id: cid, client_secret: csec, redirect_uri: redirectUri, grant_type: "authorization_code" }).toString()
      });
      tok = await tr.json();
    } catch (e) { return back("gerr=token"); }
    if (!tok || !tok.access_token) return back("gerr=token");
    let info;
    try {
      const ur = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", { headers: { authorization: "Bearer " + tok.access_token } });
      info = await ur.json();
    } catch (e) { return back("gerr=info"); }
    const email = String((info && info.email) || "").toLowerCase();
    if (!email) return back("gerr=email");
    await stAvatarCol(env);
    try { await env.DB.prepare("ALTER TABLE users ADD COLUMN google_sub TEXT").run(); } catch (e) {}
    let u = await env.DB.prepare("SELECT * FROM users WHERE lower(email) = ?").bind(email).first();
    if (!u) {
      const id = "u_" + randomHex(8);
      const nm = String(info.name || info.given_name || email.split("@")[0]).trim().slice(0, 60);
      const displayName = await stUniqueName(env, nm || "طالب");
      const code2 = await stNewCode(env);
      if (!code2) return back("gerr=server");
      await env.DB.prepare(
        "INSERT INTO users (id, name, email, grade, role, salt, hash, created_at, code, google_sub) VALUES (?,?,?,?,?,?,?,?,?,?)"
      ).bind(id, displayName, email, null, "student", randomHex(16), randomHex(16), new Date().toISOString(), code2, String(info.sub || "")).run();
      u = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
    }
    const cookie = await stSession(env, u.id);
    const done = u.grade ? "/#/account" : "/#/google-finish";
    return new Response(null, { status: 302, headers: { location: done, "set-cookie": cookie } });
  }

  // استكمال بيانات حساب جوجل: الصف والسن
  if (path === "/google/finish" && method === "POST") {
    const me = await currentUser(req, env);
    if (!me) return json({ error: "سجّل الدخول الأول" }, 401);
    const body = await req.json().catch(() => ({}));
    const grade = String(body.grade || "");
    const age = parseInt(String(body.age || ""), 10);
    if (!GRADE_NAME[grade]) return json({ error: "اختر الصف" }, 400);
    if (!(age >= 4 && age <= 99)) return json({ error: "اكتب السن (بين ٤ و٩٩)" }, 400);
    try { await env.DB.prepare("ALTER TABLE users ADD COLUMN age INTEGER").run(); } catch (e) {}
    await env.DB.prepare("UPDATE users SET grade = ?, age = ? WHERE id = ?").bind(grade, age, me.id).run();
    return json({ ok: true, grade, age });
  }

  // هل الدخول بجوجل جاهز؟ (للزرار في الواجهة)
  if (path === "/google/status" && method === "GET") {
    return json({ enabled: !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) });
  }

  // تسجيل طالب جديد: اسم + صف + كلمة سر (من غير بريد)
  if (path === "/signup" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    const name = String(body.name || "").trim().slice(0, 60);
    const password = String(body.password || "");
    const grade = String(body.grade || "");
    if (name.length < 3) return json({ error: "اكتب الاسم كاملًا (٣ حروف على الأقل)" }, 400);
    if (password.length < 4) return json({ error: "كلمة السر ٤ حروف أو أرقام على الأقل" }, 400);
    if (!GRADE_NAME[grade]) return json({ error: "اختر الصف" }, 400);
    const ageRaw = String(body.age == null ? "" : body.age).trim();
    const age = parseInt(ageRaw, 10);
    if (!ageRaw || !(age >= 4 && age <= 99)) return json({ error: "اكتب السن (بين ٤ و٩٩)" }, 400);
    const displayName = await stUniqueName(env, name);
    const code = await stNewCode(env);
    if (!code) return json({ error: "تعذّر توليد كود، جرّب تاني" }, 500);
    const salt = randomHex(16);
    const hash = await hashPassword(password, salt);
    const id = "u_" + randomHex(8);
    try { await env.DB.prepare("ALTER TABLE users ADD COLUMN age INTEGER").run(); } catch (e) {}
    await env.DB.prepare(
      "INSERT INTO users (id, name, email, grade, role, salt, hash, created_at, code, age) VALUES (?,?,?,?,?,?,?,?,?,?)"
    ).bind(id, displayName, stEmail(code), grade, "student", salt, hash, new Date().toISOString(), code, age).run();
    const cookie = await stSession(env, id);
    return json({ user: { id, name: displayName, grade, role: "student", code }, code, loginName: displayName }, 200, { "set-cookie": cookie });
  }

  // دخول بكود الطالب أو البريد
  if (path === "/signin" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    const who = String(body.who || "").trim();
    const password = String(body.password || "");
    if (!who || !password) return json({ error: "اكتب الاسم وكلمة السر" }, 401);
    let row = null;
    if (/^\d{6}$/.test(who)) row = await env.DB.prepare("SELECT * FROM users WHERE code = ?").bind(who).first();
    if (!row) row = await env.DB.prepare("SELECT * FROM users WHERE name = ?").bind(who).first();
    if (!row) row = await env.DB.prepare("SELECT * FROM users WHERE email = ?").bind(who.toLowerCase()).first();
    if (!row) return json({ error: "الكود أو كلمة السر غير صحيحة" }, 401);
    const hash = await hashPassword(password, row.salt);
    if (hash !== row.hash) return json({ error: "الكود أو كلمة السر غير صحيحة" }, 401);
    const cookie = await stSession(env, row.id);
    const code = row.role === "student" ? await stEnsureCode(env, row) : (row.code || null);
    return json({ user: stUser(Object.assign({}, row, { code })) }, 200, { "set-cookie": cookie });
  }

  if (path === "/me" && method === "GET") {
    const user = await currentUser(req, env);
    if (!user) return json({ error: "سجّل الدخول أولًا" }, 401);
    return json(await stMe(env, user));
  }

  // الطالب بيعلّم درسًا إنه خلصه
  if (path === "/lesson-done" && method === "POST") {
    const user = await currentUser(req, env);
    if (!user) return json({ error: "سجّل الدخول أولًا" }, 401);
    const body = await req.json().catch(() => ({}));
    const lessonId = String(body.lessonId || "").trim();
    if (!LESSON_BY_ID[lessonId]) return json({ error: "الدرس غير موجود" }, 404);
    await env.DB.prepare(
      "INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id, created_at) VALUES (?,?,?)"
    ).bind(user.id, lessonId, new Date().toISOString()).run();
    return json({ ok: true, lessonId });
  }

  // تغيير كلمة السر للحساب المسجّل (بعد الدخول)
  if (path === "/password" && method === "POST") {
    const user = await currentUser(req, env);
    if (!user) return json({ error: "سجّل الدخول أولًا" }, 401);
    const body = await req.json().catch(() => ({}));
    const password = String(body.password || "");
    if (password.length < 6) return json({ error: "كلمة السر ٦ حروف أو أرقام على الأقل" }, 400);
    const salt = randomHex(16);
    const hash = await hashPassword(password, salt);
    await env.DB.prepare("UPDATE users SET salt = ?, hash = ? WHERE id = ?").bind(salt, hash, user.id).run();
    return json({ ok: true });
  }

  // مواقيت الصلاة حسب موقع الزائر (بروكسي لـaladhan لأن المتصفح ميقدرش يناديها مباشرة)
  if (path === "/prayer" && method === "GET") {
    const lat = Number(url.searchParams.get("lat") || 24.7136);
    const lng = Number(url.searchParams.get("lng") || 46.6753);
    if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      return json({ error: "إحداثيات غير صحيحة" }, 400);
    }
    const now = new Date(Date.now() + 3 * 3600000);
    const dstr = String(now.getUTCDate()).padStart(2, "0") + "-" + String(now.getUTCMonth() + 1).padStart(2, "0") + "-" + now.getUTCFullYear();
    const up = "https://api.aladhan.com/v1/timings/" + dstr + "?latitude=" + lat + "&longitude=" + lng + "&method=4";
    let r;
    try {
      r = await fetch(up, { headers: { "user-agent": "Mozilla/5.0 (compatible; mishkat)" }, cf: { cacheEverything: true, cacheTtl: 3600 } });
    } catch (e) { return json({ error: "تعذّر جلب المواقيت" }, 502); }
    if (!r.ok) return json({ error: "تعذّر جلب المواقيت" }, 502);
    const d = await r.json().catch(() => null);
    const t = d && d.data && d.data.timings;
    if (!t) return json({ error: "تعذّر قراءة المواقيت" }, 502);
    const keep = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
    const out = {};
    for (const k of keep) out[k] = String(t[k] || "").slice(0, 5);
    return json({ date: dstr, timings: out }, 200, { "cache-control": "public, max-age=1800" });
  }

  // تقرير أسبوعي لولي الأمر — بيتفتح بكود الطالب (من غير كلمة سر)
  const mr = path.match(/^\/report\/([A-Za-z0-9_-]{12,64})$/);
  if (mr && method === "GET") {
    await stTokenCol(env);
    const st = await env.DB.prepare("SELECT id, name, grade FROM users WHERE report_token = ? AND role = 'student'").bind(mr[1]).first();
    if (!st) return json({ error: "رابط التقرير غير صحيح" }, 404);
    const since = new Date(Date.now() - 7 * 86400000).toISOString();
    const attempts = await env.DB.prepare(
      "SELECT quiz_id, score, total, created_at FROM attempts WHERE user_id = ? AND created_at >= ? ORDER BY created_at DESC LIMIT 100"
    ).bind(st.id, since).all();
    const lessons = await env.DB.prepare(
      "SELECT lesson_id, created_at FROM lesson_progress WHERE user_id = ? AND created_at >= ? ORDER BY created_at DESC LIMIT 100"
    ).bind(st.id, since).all();
    const hz = await env.DB.prepare("SELECT COUNT(*) AS n FROM hifz WHERE user_id = ?").bind(st.id).first();
    const allLessons = await env.DB.prepare("SELECT COUNT(*) AS n FROM lesson_progress WHERE user_id = ?").bind(st.id).first();
    const rows = attempts.results || [];
    const les = lessons.results || [];
    const scoreSum = rows.reduce((a, r) => a + (r.score || 0), 0);
    const totalSum = rows.reduce((a, r) => a + (r.total || 0), 0);
    return json({
      student: { name: st.name, grade: GRADE_NAME[st.grade] || "" },
      week: {
        attempts: rows.length,
        lessons: les.length,
        avg: totalSum ? Math.round((scoreSum / totalSum) * 100) : null,
        points: stPoints(scoreSum, les.length)
      },
      totals: { lessons: allLessons ? allLessons.n : 0, hifz: hz ? hz.n : 0 },
      recentQuizzes: rows.slice(0, 8).map((r) => ({
        title: (QUIZ_BY_ID[r.quiz_id] || {}).title || r.quiz_id, score: r.score, total: r.total, at: r.created_at
      })),
      recentLessons: les.slice(0, 8).map((r) => ({
        title: (LESSON_BY_ID[r.lesson_id] || {}).title || r.lesson_id, at: r.created_at
      }))
    });
  }

  // تحفيظ القرآن: الطالب بيعلّم السور اللي حفظها
  if (path === "/hifz" && method === "GET") {
    const user = await currentUser(req, env);
    if (!user) return json({ error: "سجّل الدخول أولًا" }, 401);
    const rows = await env.DB.prepare("SELECT surah, created_at FROM hifz WHERE user_id = ? ORDER BY surah").bind(user.id).all();
    const list = rows.results || [];
    return json({ surahs: list.map((r) => r.surah), count: list.length, last: list.length ? list[list.length - 1].created_at : null });
  }
  if (path === "/hifz" && method === "POST") {
    const user = await currentUser(req, env);
    if (!user) return json({ error: "سجّل الدخول أولًا" }, 401);
    const body = await req.json().catch(() => ({}));
    const surah = Number(body.surah);
    const done = body.done !== false;
    if (!(surah >= 1 && surah <= 114)) return json({ error: "رقم السورة غير صحيح" }, 400);
    if (done) {
      await env.DB.prepare("INSERT OR IGNORE INTO hifz (user_id, surah, created_at) VALUES (?,?,?)").bind(user.id, surah, new Date().toISOString()).run();
    } else {
      await env.DB.prepare("DELETE FROM hifz WHERE user_id = ? AND surah = ?").bind(user.id, surah).run();
    }
    const c = await env.DB.prepare("SELECT COUNT(*) AS n FROM hifz WHERE user_id = ?").bind(user.id).first();
    return json({ ok: true, surah, done, count: c ? c.n : 0 });
  }

  // لوحة المتصدرين: النقاط = ١٠ لكل إجابة صحيحة + ٥ لكل درس مكتمل
  if (path === "/leaderboard" && method === "GET") {
    const rows = await env.DB.prepare(
      "SELECT u.id, u.name, u.grade, u.avatar, " +
      "(SELECT COALESCE(SUM(a.score),0) FROM attempts a WHERE a.user_id = u.id) AS score_sum, " +
      "(SELECT COUNT(*) FROM lesson_progress p WHERE p.user_id = u.id) AS lessons " +
      "FROM users u WHERE u.role = 'student'"
    ).all();
    const list = (rows.results || []).map((r) => ({
      id: r.id, name: r.name, avatar: r.avatar || null, gradeName: GRADE_NAME[r.grade] || "",
      lessons: r.lessons, points: stPoints(r.score_sum, r.lessons)
    })).filter((x) => x.points > 0).sort((a, b) => b.points - a.points).slice(0, 50)
      .map((x, i) => Object.assign(x, { rank: i + 1 }));
    const me = await currentUser(req, env);
    let myRank = null;
    if (me) {
      const idx = list.findIndex((x) => x.id === me.id);
      myRank = idx >= 0 ? list[idx].rank : null;
    }
    return json({ top: list, myRank });
  }

  // التحديات: طالب بيتحدى طالب آخر في تدريب معيّن بنتيجته
  if (path === "/challenge" && method === "POST") {
    const user = await currentUser(req, env);
    if (!user) return json({ error: "سجّل الدخول أولًا" }, 401);
    const body = await req.json().catch(() => ({}));
    const who = String(body.name || body.code || "").trim();
    const quizId = String(body.quizId || "").trim();
    if (!who) return json({ error: "اكتب اسم صاحبك" }, 400);
    if (!QUIZ_BY_ID[quizId]) return json({ error: "التدريب غير موجود" }, 404);
    let other = await env.DB.prepare("SELECT id, name FROM users WHERE name = ? AND role = 'student'").bind(who).first();
    if (!other && /^\d{6}$/.test(who)) other = await env.DB.prepare("SELECT id, name FROM users WHERE code = ? AND role = 'student'").bind(who).first();
    if (!other) return json({ error: "لا يوجد طالب بهذا الاسم" }, 404);
    if (other.id === user.id) return json({ error: "لا يمكن أن تتحدى نفسك" }, 400);
    const mine = await env.DB.prepare("SELECT score, total FROM attempts WHERE user_id = ? AND quiz_id = ? ORDER BY score DESC LIMIT 1").bind(user.id, quizId).first();
    if (!mine) return json({ error: "لازم تعمل التدريب ده الأول، وبعدها تتحدى بنتيجتك" }, 400);
    const id = "ch_" + randomHex(8);
    await env.DB.prepare(
      "INSERT INTO challenges (id, from_user, to_user, quiz_id, from_score, from_total, created_at) VALUES (?,?,?,?,?,?,?)"
    ).bind(id, user.id, other.id, quizId, mine.score, mine.total, new Date().toISOString()).run();
    return json({ ok: true, id, to: other.name });
  }

  if (path === "/challenges" && method === "GET") {
    const user = await currentUser(req, env);
    if (!user) return json({ error: "سجّل الدخول أولًا" }, 401);
    const inRows = await env.DB.prepare(
      "SELECT c.*, u.name AS from_name FROM challenges c JOIN users u ON u.id = c.from_user WHERE c.to_user = ? ORDER BY c.created_at DESC LIMIT 50"
    ).bind(user.id).all();
    const outRows = await env.DB.prepare(
      "SELECT c.*, u.name AS to_name FROM challenges c JOIN users u ON u.id = c.to_user WHERE c.from_user = ? ORDER BY c.created_at DESC LIMIT 50"
    ).bind(user.id).all();
    const decorate = async (r, nameKey) => {
      const best = await env.DB.prepare("SELECT score, total FROM attempts WHERE user_id = ? AND quiz_id = ? AND created_at >= ? ORDER BY score DESC LIMIT 1").bind(user.id, r.quiz_id, r.created_at).first();
      return {
        id: r.id, quizId: r.quiz_id, quizTitle: (QUIZ_BY_ID[r.quiz_id] || {}).title || r.quiz_id,
        other: r[nameKey], fromScore: r.from_score, fromTotal: r.from_total, at: r.created_at,
        myScore: best ? best.score : null, myTotal: best ? best.total : null
      };
    };
    const incoming = [];
    for (const r of (inRows.results || [])) incoming.push(await decorate(r, "from_name"));
    const outgoing = [];
    for (const r of (outRows.results || [])) outgoing.push(await decorate(r, "to_name"));
    return json({ incoming, outgoing });
  }

  // لوحة المعلم: كل الطلاب بدرجاتهم وتقدّمهم
  if (path === "/teacher/students" && method === "GET") {
    const user = await currentUser(req, env);
    if (!user || user.role !== "teacher") return json({ error: "غير مسموح" }, 403);
    const rows = await env.DB.prepare(
      "SELECT u.id, u.name, u.grade, u.code, u.created_at, " +
      "(SELECT COUNT(*) FROM attempts a WHERE a.user_id = u.id) AS tries, " +
      "(SELECT COALESCE(SUM(a.score),0) FROM attempts a WHERE a.user_id = u.id) AS score_sum, " +
      "(SELECT COALESCE(SUM(a.total),0) FROM attempts a WHERE a.user_id = u.id) AS total_sum, " +
      "(SELECT COUNT(*) FROM lesson_progress p WHERE p.user_id = u.id) AS lessons, " +
      "(SELECT MAX(a.created_at) FROM attempts a WHERE a.user_id = u.id) AS last_at " +
      "FROM users u WHERE u.role = 'student' ORDER BY last_at DESC, u.created_at DESC LIMIT 300"
    ).all();
    const list = (rows.results || []).map((s) => ({
      id: s.id, name: s.name, grade: s.grade, gradeName: GRADE_NAME[s.grade] || "",
      code: s.code || null, attempts: s.tries, lessons: s.lessons,
      avg: s.total_sum ? Math.round((s.score_sum / s.total_sum) * 100) : null,
      points: stPoints(s.score_sum, s.lessons),
      lastAt: s.last_at || null, createdAt: s.created_at
    }));
    return json({ count: list.length, students: list });
  }

  const md = path.match(/^\/teacher\/student\/([\w-]+)$/);
  if (md && method === "GET") {
    const user = await currentUser(req, env);
    if (!user || user.role !== "teacher") return json({ error: "غير مسموح" }, 403);
    const st = await env.DB.prepare("SELECT id, name, grade, code, created_at FROM users WHERE id = ? AND role = 'student'").bind(md[1]).first();
    if (!st) return json({ error: "الطالب غير موجود" }, 404);
    const attempts = await env.DB.prepare(
      "SELECT id, quiz_id, score, total, created_at FROM attempts WHERE user_id = ? ORDER BY created_at DESC LIMIT 100"
    ).bind(st.id).all();
    const prog = await env.DB.prepare(
      "SELECT lesson_id, created_at FROM lesson_progress WHERE user_id = ? ORDER BY created_at DESC LIMIT 200"
    ).bind(st.id).all();
    const rows = attempts.results || [];
    const scoreSum = rows.reduce((a, r) => a + (r.score || 0), 0);
    const totalSum = rows.reduce((a, r) => a + (r.total || 0), 0);
    return json({
      student: { id: st.id, name: st.name, grade: st.grade, gradeName: GRADE_NAME[st.grade] || "", code: st.code, createdAt: st.created_at },
      stats: {
        attempts: rows.length,
        avg: totalSum ? Math.round((scoreSum / totalSum) * 100) : null,
        lessons: (prog.results || []).length,
        points: stPoints(scoreSum, (prog.results || []).length)
      },
      attempts: rows.map((a) => ({
        id: a.id, quizId: a.quiz_id, score: a.score, total: a.total, at: a.created_at,
        quizTitle: (QUIZ_BY_ID[a.quiz_id] || {}).title || a.quiz_id
      })),
      lessons: (prog.results || []).map((r) => {
        const l = LESSON_BY_ID[r.lesson_id] || {};
        return { id: r.lesson_id, title: l.title || r.lesson_id, grade: l.grade || "", subject: l.subject || "", at: r.created_at };
      })
    });
  }


// ===== تواصل بين الأعضاء: شات بطلب وقبول/رفض + إشراف المعلم =====
var __dmReady = false;
async function dmTables(env) {
  if (__dmReady) return;
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS dm_contacts (id TEXT PRIMARY KEY, a TEXT, b TEXT, status TEXT, requested_by TEXT, created_at TEXT, accepted_at TEXT)"
  ).run();
  await env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS dm_pair ON dm_contacts(a,b)").run();
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS dm_messages (id TEXT PRIMARY KEY, thread_id TEXT, from_id TEXT, to_id TEXT, body TEXT, created_at TEXT, read_at TEXT)"
  ).run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS dm_thread ON dm_messages(thread_id, created_at)").run();
  try { await env.DB.prepare("ALTER TABLE dm_messages ADD COLUMN deleted INTEGER DEFAULT 0").run(); } catch (e) {}
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS dm_reports (id TEXT PRIMARY KEY, message_id TEXT, thread_id TEXT, reporter_id TEXT, reason TEXT, created_at TEXT, handled INTEGER DEFAULT 0)"
  ).run();
  __dmReady = true;
}
function dmPair(x, y) { return x < y ? [x, y] : [y, x]; }
async function dmContact(env, meId, peerId) {
  const [a, b] = dmPair(meId, peerId);
  return env.DB.prepare("SELECT * FROM dm_contacts WHERE a = ? AND b = ?").bind(a, b).first();
}
async function dmMakeContact(env, meId, peerId, status) {
  const [a, b] = dmPair(meId, peerId);
  const id = "dm_" + randomHex(8);
  const now = new Date().toISOString();
  await env.DB.prepare(
    "INSERT OR IGNORE INTO dm_contacts (id, a, b, status, requested_by, created_at, accepted_at) VALUES (?,?,?,?,?,?,?)"
  ).bind(id, a, b, status, meId, now, status === "accepted" ? now : null).run();
  return dmContact(env, meId, peerId);
}
function dmThreadId(x, y) { const [a, b] = dmPair(x, y); return a + "|" + b; }
async function dmUnread(env, meId, threadId) {
  const r = await env.DB.prepare(
    "SELECT count(*) AS n FROM dm_messages WHERE thread_id = ? AND to_id = ? AND read_at IS NULL"
  ).bind(threadId, meId).first();
  return (r && r.n) || 0;
}

// ===== الصداقة: طلب وقبول/رفض =====
var __frReady = false;
async function frTables(env) {
  if (__frReady) return;
  try {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS friendships (id TEXT PRIMARY KEY, a TEXT, b TEXT, status TEXT, requested_by TEXT, created_at TEXT, accepted_at TEXT)").run();
    await env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS fr_pair ON friendships(a,b)").run();
  } catch (e) {}
  __frReady = true;
}
async function frGet(env, x, y) {
  const [a, b] = x < y ? [x, y] : [y, x];
  return env.DB.prepare("SELECT * FROM friendships WHERE a = ? AND b = ?").bind(a, b).first();
}
async function frApi(req, env, url, path, method, me) {
  await frTables(env);
  const meId = me.id;

  if (path === "/friends" && method === "GET") {
    const rows = await env.DB.prepare("SELECT * FROM friendships WHERE a = ? OR b = ? ORDER BY created_at DESC LIMIT 300").bind(meId, meId).all();
    const friends = [], incoming = [], outgoing = [];
    for (const f of (rows.results || [])) {
      const otherId = f.a === meId ? f.b : f.a;
      const u = await env.DB.prepare("SELECT id, name, role, grade, avatar FROM users WHERE id = ?").bind(otherId).first();
      if (!u) continue;
      const item = { id: f.id, peer: { id: u.id, name: u.name, role: u.role, grade: u.grade, avatar: u.avatar || null }, status: f.status, at: f.created_at };
      if (f.status === "accepted") friends.push(item);
      else if (f.status === "pending") (f.requested_by === meId ? outgoing : incoming).push(item);
    }
    return json({ friends, incoming, outgoing });
  }

  if (path === "/friends/request" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    const peerId = String(body.peerId || "");
    const peer = await env.DB.prepare("SELECT id, name FROM users WHERE id = ?").bind(peerId).first();
    if (!peer) return json({ error: "العضو غير موجود" }, 404);
    if (peer.id === meId) return json({ error: "لا يمكن إضافة نفسك" }, 400);
    const ex = await frGet(env, meId, peer.id);
    if (ex) {
      if (ex.status === "accepted") return json({ ok: true, status: "accepted", message: "أنتما صديقان بالفعل" });
      if (ex.status === "pending") {
        if (ex.requested_by === meId) return json({ ok: true, status: "pending", message: "الطلب مرسل بالفعل" });
        await env.DB.prepare("UPDATE friendships SET status = 'accepted', accepted_at = ? WHERE id = ?").bind(new Date().toISOString(), ex.id).run();
        return json({ ok: true, status: "accepted", message: "تمت الصداقة" });
      }
      await env.DB.prepare("UPDATE friendships SET status = 'pending', requested_by = ?, created_at = ? WHERE id = ?").bind(meId, new Date().toISOString(), ex.id).run();
      return json({ ok: true, status: "pending", message: "أُرسل طلب الصداقة" });
    }
    const [a, b] = meId < peer.id ? [meId, peer.id] : [peer.id, meId];
    await env.DB.prepare("INSERT INTO friendships (id, a, b, status, requested_by, created_at, accepted_at) VALUES (?,?,?,?,?,?,?)")
      .bind("fr_" + randomHex(8), a, b, "pending", meId, new Date().toISOString(), null).run();
    return json({ ok: true, status: "pending", message: "أُرسل طلب الصداقة — بانتظار الموافقة" });
  }

  if (path === "/friends/respond" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    const id = String(body.id || "");
    const action = String(body.action || "");
    const f = await env.DB.prepare("SELECT * FROM friendships WHERE id = ?").bind(id).first();
    if (!f) return json({ error: "الطلب غير موجود" }, 404);
    if (f.a !== meId && f.b !== meId) return json({ error: "غير مسموح" }, 403);
    if (f.requested_by === meId) return json({ error: "هذا طلب أرسلته أنت" }, 400);
    if (action === "accept") {
      await env.DB.prepare("UPDATE friendships SET status = 'accepted', accepted_at = ? WHERE id = ?").bind(new Date().toISOString(), id).run();
      return json({ ok: true, status: "accepted" });
    }
    if (action === "decline") {
      await env.DB.prepare("UPDATE friendships SET status = 'declined' WHERE id = ?").bind(id).run();
      return json({ ok: true, status: "declined" });
    }
    return json({ error: "إجراء غير معروف" }, 400);
  }

  return null;
}

async function dmApi(req, env, url, path, method, user) {
  await dmTables(env);
  const meId = user.id;
  const isTeacher = user.role === "teacher";

  // قائمة المحادثات + الطلبات
  if (path === "/dm" && method === "GET") {
    const rows = await env.DB.prepare(
      "SELECT * FROM dm_contacts WHERE a = ? OR b = ? ORDER BY created_at DESC LIMIT 200"
    ).bind(meId, meId).all();
    const list = rows.results || [];
    const peers = [];
    const requests = [];
    const sent = [];
    for (const c of list) {
      const otherId = c.a === meId ? c.b : c.a;
      const u = await env.DB.prepare("SELECT id, name, grade, role FROM users WHERE id = ?").bind(otherId).first();
      if (!u) continue;
      const item = { contactId: c.id, peer: { id: u.id, name: u.name, grade: u.grade, role: u.role }, status: c.status, requestedBy: c.requested_by, at: c.created_at };
      if (c.status === "accepted") {
        const tid = dmThreadId(meId, otherId);
        const last = await env.DB.prepare(
          "SELECT body, from_id, created_at FROM dm_messages WHERE thread_id = ? ORDER BY created_at DESC LIMIT 1"
        ).bind(tid).first();
        item.last = last ? { body: last.body, mine: last.from_id === meId, at: last.created_at } : null;
        item.unread = await dmUnread(env, meId, tid);
        peers.push(item);
      } else if (c.status === "pending") {
        if (c.requested_by === meId) sent.push(item); else requests.push(item);
      }
    }
    return json({ requests, sent, contacts: peers });
  }

  // بحث عن عضو لطلب محادثة
  if (path === "/dm/search" && method === "GET") {
    const q = String(url.searchParams.get("q") || "").trim();
    if (q.length < 2) return json({ results: [] });
    const like = "%" + q + "%";
    const rows = await env.DB.prepare(
      "SELECT id, name, grade, role, code FROM users WHERE id <> ? AND (name LIKE ? OR code = ?) ORDER BY role DESC, name LIMIT 12"
    ).bind(meId, like, q).all();
    return json({ results: (rows.results || []).map((u) => ({ id: u.id, name: u.name, grade: u.grade, role: u.role, code: u.role === "teacher" ? null : u.code })) });
  }

  // طلب محادثة
  if (path === "/dm/request" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    const peerId = String(body.peerId || "");
    const peer = await env.DB.prepare("SELECT id, name, role, grade FROM users WHERE id = ?").bind(peerId).first();
    if (!peer) return json({ error: "العضو غير موجود" }, 404);
    if (peer.id === meId) return json({ error: "مش ممكن تبعت لنفسك" }, 400);
    const exists = await dmContact(env, meId, peer.id);
    if (exists) {
      if (exists.status === "accepted") return json({ ok: true, status: "accepted", message: "انتم متواصلين بالفعل" });
      if (exists.status === "pending") {
        if (exists.requested_by === meId) return json({ ok: true, status: "pending", message: "الطلب مبعوت بالفعل — مستني الرد" });
        return json({ ok: true, status: "pending", message: "عنده طلب منك بالفعل — اقبله من الطلبات الواردة" });
      }
      if (exists.status === "declined") {
        await env.DB.prepare("UPDATE dm_contacts SET status = 'pending', requested_by = ?, created_at = ?, accepted_at = NULL WHERE id = ?")
          .bind(meId, new Date().toISOString(), exists.id).run();
        return json({ ok: true, status: "pending", message: "بعتناه طلب تاني" });
      }
    }
    // المعلم يقدر يكلم أي طالب من غير موافقة، والطالب يقدر يكلم المعلم من غير موافقة
    const auto = isTeacher || peer.role === "teacher";
    await dmMakeContact(env, meId, peer.id, auto ? "accepted" : "pending");
    return json({ ok: true, status: auto ? "accepted" : "pending", message: auto ? "المحادثة مفتوحة" : "الطلب اتبعت — مستني موافقته" });
  }

  // قبول أو رفض
  if (path === "/dm/respond" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    const id = String(body.contactId || "");
    const action = String(body.action || "");
    const c = await env.DB.prepare("SELECT * FROM dm_contacts WHERE id = ?").bind(id).first();
    if (!c) return json({ error: "الطلب غير موجود" }, 404);
    if (c.a !== meId && c.b !== meId) return json({ error: "غير مسموح" }, 403);
    if (c.requested_by === meId) return json({ error: "ده طلب انت بعته" }, 400);
    if (action === "accept") {
      await env.DB.prepare("UPDATE dm_contacts SET status = 'accepted', accepted_at = ? WHERE id = ?").bind(new Date().toISOString(), id).run();
      return json({ ok: true, status: "accepted" });
    }
    if (action === "decline") {
      await env.DB.prepare("UPDATE dm_contacts SET status = 'declined' WHERE id = ?").bind(id).run();
      return json({ ok: true, status: "declined" });
    }
    return json({ error: "إجراء غير معروف" }, 400);
  }

  // رسائل محادثة
  const mt = path.match(/^\/dm\/thread\/([\w-]+)$/);
  if (mt && method === "GET") {
    const peerId = mt[1];
    const c = await dmContact(env, meId, peerId);
    if (!c || c.status !== "accepted") return json({ error: "مفيش محادثة مفتوحة", status: c ? c.status : "none" }, 403);
    const tid = dmThreadId(meId, peerId);
    const rows = await env.DB.prepare(
      "SELECT id, from_id, body, created_at FROM dm_messages WHERE thread_id = ? ORDER BY created_at ASC LIMIT 300"
    ).bind(tid).all();
    await env.DB.prepare("UPDATE dm_messages SET read_at = ? WHERE thread_id = ? AND to_id = ? AND read_at IS NULL")
      .bind(new Date().toISOString(), tid, meId).run();
    const peer = await env.DB.prepare("SELECT id, name, role FROM users WHERE id = ?").bind(peerId).first();
    return json({
      peer: peer ? { id: peer.id, name: peer.name, role: peer.role } : null,
      messages: (rows.results || []).map((m) => ({ id: m.id, mine: m.from_id === meId, body: m.body, at: m.created_at }))
    });
  }

  if (path === "/dm/send" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    const peerId = String(body.peerId || "");
    const text = String(body.body || "").trim().slice(0, 1000);
    if (!text) return json({ error: "اكتب رسالة" }, 400);
    const c = await dmContact(env, meId, peerId);
    if (c && c.status === "blocked") return json({ error: "المحادثة موقوفة من الإشراف" }, 403);
    if (!c || c.status !== "accepted") return json({ error: "لازم قبول الطلب الأول" }, 403);
    const tid = dmThreadId(meId, peerId);
    const id = "dmm_" + randomHex(8);
    await env.DB.prepare("INSERT INTO dm_messages (id, thread_id, from_id, to_id, body, created_at, read_at) VALUES (?,?,?,?,?,?,?)")
      .bind(id, tid, meId, peerId, text, new Date().toISOString(), null).run();
    return json({ ok: true, id });
  }

  // إبلاغ عن رسالة (طالب)
  if (path === "/dm/report" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    const messageId = String(body.messageId || "");
    const reason = String(body.reason || "").slice(0, 300);
    const m = await env.DB.prepare("SELECT * FROM dm_messages WHERE id = ?").bind(messageId).first();
    if (!m) return json({ error: "الرسالة غير موجودة" }, 404);
    if (m.from_id !== meId && m.to_id !== meId) return json({ error: "غير مسموح" }, 403);
    await env.DB.prepare("INSERT INTO dm_reports (id, message_id, thread_id, reporter_id, reason, created_at, handled) VALUES (?,?,?,?,?,?,0)")
      .bind("dmr_" + randomHex(8), messageId, m.thread_id, meId, reason, new Date().toISOString()).run();
    return json({ ok: true, message: "وصل الإبلاغ للمعلم" });
  }

  // حذف رسالة (معلم فقط)
  if (path === "/dm/delete" && method === "POST") {
    if (!isTeacher) return json({ error: "غير مسموح" }, 403);
    const body = await req.json().catch(() => ({}));
    const messageId = String(body.messageId || "");
    const m = await env.DB.prepare("SELECT id FROM dm_messages WHERE id = ?").bind(messageId).first();
    if (!m) return json({ error: "الرسالة غير موجودة" }, 404);
    await env.DB.prepare("UPDATE dm_messages SET deleted = 1, body = '— حُذفت بواسطة الإشراف —' WHERE id = ?").bind(messageId).run();
    return json({ ok: true });
  }

  // إيقاف/استئناف محادثة (معلم فقط)
  if (path === "/dm/block" && method === "POST") {
    if (!isTeacher) return json({ error: "غير مسموح" }, 403);
    const body = await req.json().catch(() => ({}));
    const contactId = String(body.contactId || "");
    const c = await env.DB.prepare("SELECT * FROM dm_contacts WHERE id = ?").bind(contactId).first();
    if (!c) return json({ error: "المحادثة غير موجودة" }, 404);
    const next = String(body.resume || "") === "1" ? "accepted" : "blocked";
    await env.DB.prepare("UPDATE dm_contacts SET status = ? WHERE id = ?").bind(next, contactId).run();
    return json({ ok: true, status: next });
  }

  // إشراف المعلم: كل المحادثات وآخر الرسائل
  if (path === "/dm/oversight" && method === "GET") {
    if (!isTeacher) return json({ error: "غير مسموح" }, 403);
    const rows = await env.DB.prepare(
      "SELECT m.id, m.thread_id, m.from_id, m.to_id, m.body, m.created_at FROM dm_messages m ORDER BY m.created_at DESC LIMIT 100"
    ).all();
    const list = rows.results || [];
    const out = [];
    for (const m of list) {
      const f = await env.DB.prepare("SELECT name FROM users WHERE id = ?").bind(m.from_id).first();
      const t = await env.DB.prepare("SELECT name FROM users WHERE id = ?").bind(m.to_id).first();
      out.push({ id: m.id, from: f ? f.name : "؟", to: t ? t.name : "؟", body: m.body, at: m.created_at });
    }
    const pend = await env.DB.prepare("SELECT count(*) AS n FROM dm_contacts WHERE status = 'pending'").first();
    return json({ messages: out, pending: (pend && pend.n) || 0 });
  }

  return null;
}

  return null;
}

var __stOrigFetch = worker_default.fetch;
worker_default.fetch = async function (req, env, ctx) {
  const url = new URL(req.url);
  if (url.pathname === "/api/st" || url.pathname.startsWith("/api/st/")) {
    try {
      const res = await stApi(req, env, url);
      if (res) return res;
      return json({ error: "المسار غير موجود" }, 404);
    } catch (e) {
      return json({ error: "حدث خطأ في الخادم", detail: String((e && e.message) || e) }, 500);
    }
  }
  return __stOrigFetch(req, env, ctx);
};
