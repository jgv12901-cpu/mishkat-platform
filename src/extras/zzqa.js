// ===== بث تلاوة القرآن عبر العامل =====
// السبب: مشغّل الصوت في سفاري على الآيفون كان بيتعامل مع إعادة التوجيه والـRange من CDN خارجي بشكل غير موثوق،
// فبنمرر الصوت من نفس أصل المنصة (https://mishkat-…workers.dev) مع دعم Range كامل — من غير ما نستضيف الملفات.
const __QURAN_AUDIO_BASE = "https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/";

var __quranOrigFetch = worker_default.fetch;
worker_default.fetch = async function (req, env, ctx) {
  const url = new URL(req.url);
  const m = url.pathname.match(/^\/api\/quran-audio\/(\d{1,3})$/);
  if (!m) return __quranOrigFetch(req, env, ctx);
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("method not allowed", { status: 405 });

  const n = Number(m[1]);
  if (!(n >= 1 && n <= 114)) return new Response("bad surah", { status: 400 });
  const padded = String(n).padStart(3, "0");

  const upstreamHeaders = { accept: "*/*", "user-agent": "Mozilla/5.0 (compatible; mishkat)" };
  const range = req.headers.get("range");
  if (range) upstreamHeaders.range = range;

  let up;
  try {
    up = await fetch(__QURAN_AUDIO_BASE + padded + ".mp3", {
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
