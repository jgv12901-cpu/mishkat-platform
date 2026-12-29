// ===== بث تلاوة القرآن عبر العامل =====
// السبب: مشغّل الصوت في سفاري على الآيفون كان بيتعامل مع إعادة التوجيه والـRange من CDN خارجي بشكل غير موثوق،
// فبنمرر الصوت من نفس أصل المنصة (https://mishkat-…workers.dev) مع دعم Range كامل — من غير ما نستضيف الملفات.
const __QURAN_AUDIO_BASE = "https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/";
const __QURAN_DEFAULT_RECITER = "muhammad-minshawi";

var __quranOrigFetch = worker_default.fetch;
worker_default.fetch = async function (req, env, ctx) {
  const url = new URL(req.url);
  const ma = url.pathname.match(/^\/api\/quran-ayah\/(\d{1,3})\/(\d{1,3})$/);
  if (ma) {
    const sn = Number(ma[1]), an = Number(ma[2]);
    if (!(sn >= 1 && sn <= 114) || !(an >= 1 && an <= 286)) return new Response("bad ayah", { status: 400 });
    const file = String(sn).padStart(3, "0") + String(an).padStart(3, "0") + ".mp3";
    let up2;
    try {
      up2 = await fetch("https://everyayah.com/data/Minshawy_Murattal_128kbps/" + file, { headers: { "user-agent": "Mozilla/5.0 (compatible; mishkat)" }, cf: { cacheEverything: true, cacheTtl: 86400 } });
    } catch (e) { return new Response("upstream error", { status: 502 }); }
    if (!up2.ok) return new Response("upstream status " + up2.status, { status: 502 });
    const h2 = new Headers();
    h2.set("content-type", "audio/mpeg");
    h2.set("accept-ranges", "bytes");
    h2.set("cache-control", "no-store");
    const cl2 = up2.headers.get("content-length");
    if (cl2) h2.set("content-length", cl2);
    return new Response(up2.body, { status: 200, headers: h2 });
  }
  const m = url.pathname.match(/^\/api\/quran-audio\/(\d{1,3})$/);
  if (!m) return __quranOrigFetch(req, env, ctx);
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("method not allowed", { status: 405 });

  const n = Number(m[1]);
  if (!(n >= 1 && n <= 114)) return new Response("bad surah", { status: 400 });
  const padded = String(n).padStart(3, "0");
  const rid = url.searchParams.get("r") || __QURAN_DEFAULT_RECITER;
  const map = typeof __QURAN_SERVERS !== "undefined" ? __QURAN_SERVERS : {};
  const base = map[rid] || __QURAN_AUDIO_BASE;

  const upstreamHeaders = { accept: "*/*", "user-agent": "Mozilla/5.0 (compatible; mishkat)" };
  const range = req.headers.get("range");
  if (range) upstreamHeaders.range = range;

  let up;
  try {
    up = await fetch(base + padded + ".mp3", {
      headers: upstreamHeaders,
      redirect: "follow",
      cf: { cacheEverything: true, cacheTtl: 86400 },
    });
  } catch (e) {
    return new Response("upstream error", { status: 502 });
  }
  if (!up.ok && up.status !== 206) return new Response("upstream status " + up.status, { status: 502 });

  const out = new Headers();
  out.set("content-type", "audio/mpeg");
  out.set("accept-ranges", "bytes");
  out.set("cache-control", "no-store");
  out.set("vary", "range");
  for (const h of ["content-length", "content-range", "etag", "last-modified"]) {
    const v = up.headers.get(h);
    if (v) out.set(h, v);
  }
  const body = req.method === "HEAD" ? null : up.body;
  return new Response(body, { status: up.status, headers: out });
};
