// عامل الخدمة — يخزّن للعمل دون اتصال، لكن الشبكة أولًا حتى لا تظهر نسخة قديمة بعد كل تحديث
const CACHE = "mishkat-v188";
const SHELL = ["/manifest.json", "/logo.jpg", "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

const isCode = (url) =>
  /\.(?:css|js|mjs)$/.test(url.pathname) || url.pathname === "/" || url.pathname.endsWith("/index.html");

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.startsWith("/api/")) return; // دائمًا مباشر
  // الصوت والفيديو: من الشبكة مباشرة — ممنوع يتخزن، عشان استبدال تسجيل بنفس الاسم يبان فورًا
  if (/\/(?:audio|quran|poems)\//.test(url.pathname) || /\.(?:mp3|m4a|wav|ogg|oga|opus|mp4|webm)$/.test(url.pathname)) return;
  // بيانات القصائد (JSON) لازم تيجي من الشبكة عشان تحديث التوقيت والصوت يبان فورًا
  if (/\.json$/.test(url.pathname)) return;

  // التنقّل: الشبكة أولًا، والنسخة المخزّنة للعمل دون اتصال فقط
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req, { cache: "reload" }).catch(() =>
        new Response(
          '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>مشكاة</title><body style="font-family:Tahoma,Arial,sans-serif;background:#14110c;color:#F0E2B8;text-align:center;padding:40px 20px"><h2>مفيش اتصال بالإنترنت</h2><p style="color:#cbbf9e">افتح المنصة تاني لما الشبكة ترجع.</p><button onclick="location.reload()" style="margin-top:16px;padding:12px 22px;border-radius:12px;border:1px solid #C9A227;background:#221d12;color:#F0E2B8;font-family:inherit;font-size:16px">جرّب تاني</button></body></html>',
          { headers: { "content-type": "text/html; charset=utf-8" } }
        )
      )
    );
    return;
  }

  // الأكواد (CSS/JS): الشبكة أولًا مع تخطي الكاش، ثم المخزّن
  if (isCode(url)) {
    e.respondWith(
      fetch(req, { cache: "no-store" })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // الصور والأيقونات: المخزّن أولًا مع تحديث في الخلفية
  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) {
        fetch(req).then((res) => { if (res && res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone())); }).catch(() => {});
        return hit;
      }
      return fetch(req).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => caches.match("/index.html"));
    })
  );
});
