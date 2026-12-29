// ===== قاعدة مشكاة: لعبة استراتيجية عسكرية أصلية داخل المنصة =====
// حالة اللاعب تُخزَّن كـ JSON لكل مستخدم، والهجوم يُحسب على الخادم.
const __FORT_TABLE = `CREATE TABLE IF NOT EXISTS game_state (
  user_id TEXT PRIMARY KEY,
  json TEXT NOT NULL,
  updated_at TEXT NOT NULL
)`;

const __FORT_UNITS = {
  guard: { name: "جندي", hp: 120, dmg: 12, speed: 1.0, cost: { light: 40 }, space: 1 },
  archer: { name: "قناص", hp: 70, dmg: 18, speed: 1.1, cost: { light: 60, iron: 10 }, space: 1 },
  knight: { name: "مدرعة", hp: 260, dmg: 22, speed: 1.4, cost: { light: 140, iron: 40 }, space: 3 },
  giant: { name: "مروحية", hp: 620, dmg: 34, speed: 0.7, cost: { light: 260, iron: 90 }, space: 5 }
};

const __FORT_BUILDINGS = {
  keep: { name: "القيادة", maxLevel: 10, base: { light: 400, iron: 120 }, hp: 900 },
  light: { name: "محطة الوقود", maxLevel: 10, base: { light: 150 }, hp: 400 },
  iron: { name: "مصنع العتاد", maxLevel: 10, base: { light: 200, iron: 60 }, hp: 420 },
  barracks: { name: "المهبط", maxLevel: 8, base: { light: 260, iron: 80 }, hp: 500 },
  tower: { name: "الدفاع الجوي", maxLevel: 8, base: { light: 300, iron: 100 }, hp: 520 },
  wall: { name: "الحاجز", maxLevel: 8, base: { light: 120 }, hp: 700 }
};

function __fortCost(kind, level) {
  const b = __FORT_BUILDINGS[kind];
  const f = Math.pow(1.55, level - 1);
  return {
    light: Math.round((b.base.light || 0) * f),
    iron: Math.round((b.base.iron || 0) * f)
  };
}

function __fortDefault() {
  return {
    v: 1,
    light: 600,
    iron: 150,
    trophies: 0,
    wins: 0,
    losses: 0,
    buildings: { keep: 1, light: 1, iron: 1, barracks: 1, tower: 1, wall: 1 },
    army: { guard: 0, archer: 0, knight: 0, giant: 0 },
    lastSeen: Date.now()
  };
}

function __fortAccrue(st) {
  const now = Date.now();
  const mins = Math.max(0, Math.min(60 * 24 * 3, (now - (st.lastSeen || now)) / 60000));
  const lightRate = 0.9 * (st.buildings.light || 1);
  const ironRate = 0.35 * (st.buildings.iron || 1);
  const cap = 900 + 500 * (st.buildings.keep || 1);
  st.light = Math.min(cap, (st.light || 0) + Math.floor(lightRate * mins));
  st.iron = Math.min(cap, (st.iron || 0) + Math.floor(ironRate * mins));
  st.lastSeen = now;
  return st;
}

function __fortEnemy(seed) {
  // قاعدة عدو مولّدة من بذرة الرقم: نفس الخصم لنفس الرقم
  let x = (seed * 2654435761) % 4294967296;
  const rnd = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
  const lvl = 1 + Math.floor(rnd() * 5);
  const n = 3 + Math.floor(rnd() * 4);
  const b = [];
  for (let i = 0; i < n; i++) {
    const kind = ["tower", "wall", "light", "iron", "barracks"][Math.floor(rnd() * 5)];
    b.push({ kind, level: 1 + Math.floor(rnd() * lvl), hp: 300 + Math.floor(rnd() * 500) });
  }
  return { seed, name: "قاعدة " + seed, buildings: b, trophies: 20 + Math.floor(rnd() * 180) };
}

var __fortOrigFetch = worker_default.fetch;
worker_default.fetch = async function (req, env, ctx) {
  const url = new URL(req.url);
  const path = url.pathname;
  if (path.indexOf("/api/game/") !== 0) return __fortOrigFetch(req, env, ctx);

  try { await env.DB.prepare(__FORT_TABLE).run(); } catch (e) {}

  const user = await currentUser(req, env);
  if (!user) return json({ error: "سجّل الدخول أولًا" }, 401);

  const load = async () => {
    const row = await env.DB.prepare("SELECT json FROM game_state WHERE user_id = ?").bind(user.id).first();
    let st;
    try { st = row ? JSON.parse(row.json) : __fortDefault(); } catch (e) { st = __fortDefault(); }
    if (!st.buildings) st = __fortDefault();
    return __fortAccrue(st);
  };
  const save = async (st) => {
    st.lastSeen = Date.now();
    await env.DB.prepare(
      "INSERT INTO game_state (user_id, json, updated_at) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at"
    ).bind(user.id, JSON.stringify(st), new Date().toISOString()).run();
    return st;
  };

  if (path === "/api/game/state" && req.method === "GET") {
    const st = await save(await load());
    return json({ state: st, units: __FORT_UNITS, buildings: __FORT_BUILDINGS, name: user.name });
  }

  if (path === "/api/game/build" && req.method === "POST") {
    let body;
    try { body = await req.json(); } catch (e) { return json({ error: "طلب غير صالح" }, 400); }
    const kind = String(body.kind || "");
    if (!__FORT_BUILDINGS[kind]) return json({ error: "مبنى غير معروف" }, 400);
    const st = await load();
    const cur = Number(st.buildings[kind] || 0);
    const max = __FORT_BUILDINGS[kind].maxLevel;
    if (cur >= max) return json({ error: "وصل هذا المبنى إلى أقصى مستوى" }, 400);
    const cost = __fortCost(kind, cur + 1);
    if ((st.light || 0) < cost.light || (st.iron || 0) < cost.iron) return json({ error: "الموارد لا تكفي" }, 400);
    st.light -= cost.light;
    st.iron -= cost.iron;
    st.buildings[kind] = cur + 1;
    await save(st);
    return json({ state: st, cost });
  }

  if (path === "/api/game/train" && req.method === "POST") {
    let body;
    try { body = await req.json(); } catch (e) { return json({ error: "طلب غير صالح" }, 400); }
    const kind = String(body.kind || "");
    const u = __FORT_UNITS[kind];
    if (!u) return json({ error: "وحدة غير معروفة" }, 400);
    const count = Math.max(1, Math.min(20, Number(body.count || 1)));
    const st = await load();
    const space = 6 * (st.buildings.barracks || 1) + 4;
    let trained = 0;
    for (let i = 0; i < count; i++) {
      const used = Object.keys(st.army).reduce((n, k) => n + (st.army[k] || 0) * (__FORT_UNITS[k] ? __FORT_UNITS[k].space : 1), 0);
      if (used + u.space > space) break;
      if ((st.light || 0) < (u.cost.light || 0) || (st.iron || 0) < (u.cost.iron || 0)) break;
      st.light -= u.cost.light || 0;
      st.iron -= u.cost.iron || 0;
      st.army[kind] = (st.army[kind] || 0) + 1;
      trained++;
    }
    await save(st);
    if (!trained) return json({ error: "لا مساحة أو لا موارد كافية" }, 400);
    return json({ state: st, trained });
  }

  if (path === "/api/game/enemy" && req.method === "GET") {
    const seed = Math.max(1, Number(url.searchParams.get("seed") || 1));
    return json({ enemy: __fortEnemy(seed) });
  }

  if (path === "/api/game/battle" && req.method === "POST") {
    let body;
    try { body = await req.json(); } catch (e) { return json({ error: "طلب غير صالح" }, 400); }
    const st = await load();
    const seed = Math.max(1, Number(body.seed || 1));
    const enemy = __fortEnemy(seed);
    const army = {};
    for (const k of Object.keys(st.army || {})) army[k] = Math.max(0, Number(st.army[k] || 0));
    const sent = Math.max(0, Math.min(100, Number(body.destroyed || 0)));
    const won = sent >= 50;

    // استهلاك الجيش المرسل (الجيش كله يشارك في الهجوم)
    for (const k of Object.keys(army)) st.army[k] = 0;

    let loot = { light: 0, iron: 0 };
    let trophies = 0;
    if (won) {
      const base = 60 + Math.round(sent * 2.2);
      loot = { light: base, iron: Math.round(base / 3) };
      trophies = Math.max(4, Math.round((sent / 100) * (enemy.trophies / 10)));
      st.wins = (st.wins || 0) + 1;
    } else {
      loot = { light: Math.round(sent), iron: 0 };
      trophies = -Math.max(2, Math.round((100 - sent) / 8));
      st.losses = (st.losses || 0) + 1;
    }
    const cap = 900 + 500 * (st.buildings.keep || 1);
    st.light = Math.min(cap, (st.light || 0) + loot.light);
    st.iron = Math.min(cap, (st.iron || 0) + loot.iron);
    st.trophies = Math.max(0, (st.trophies || 0) + trophies);
    await save(st);
    return json({ state: st, won, stars: sent >= 90 ? 3 : sent >= 65 ? 2 : sent >= 50 ? 1 : 0, loot, trophies, enemy });
  }

  if (path === "/api/game/top" && req.method === "GET") {
    const rows = await env.DB.prepare(
      "SELECT g.user_id, g.json, u.name FROM game_state g JOIN users u ON u.id = g.user_id LIMIT 200"
    ).all();
    const list = (rows.results || []).map((r) => {
      let j = {};
      try { j = JSON.parse(r.json); } catch (e) {}
      return { name: r.name, trophies: j.trophies || 0, wins: j.wins || 0, keep: (j.buildings && j.buildings.keep) || 1 };
    }).sort((a, b) => b.trophies - a.trophies).slice(0, 20);
    return json({ top: list });
  }

  return json({ error: "مسار غير معروف" }, 404);
};
