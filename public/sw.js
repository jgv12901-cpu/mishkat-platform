// عامل الخدمة — يخزّن للعمل دون اتصال، لكن الشبكة أولًا حتى لا تظهر نسخة قديمة بعد كل تحديث
const CACHE = "mishkat-v4";
const SHELL = ["/", "/index.html", "/manifest.json", "/logo.jpg", "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png"];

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

  // التنقّل: الشبكة أولًا، والنسخة المخزّنة للعمل دون اتصال فقط
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req, { cache: "no-store" }).catch(() =>
        caches.match("/index.html").then((r) => r || caches.match("/"))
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
