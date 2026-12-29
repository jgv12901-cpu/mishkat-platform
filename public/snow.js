// ثلج الشتاء — يناير وفبراير فقط، في الصفحة الرئيسية فقط
(function () {
  var KEY = "mk_snow_off";
  var cv = null, ctx = null, flakes = [], raf = null, w = 0, h = 0, dpr = 1, last = 0;

  function seasonal() {
    try {
      var q = new URLSearchParams(location.search);
      if (q.get("snow") === "1") return true;
      if (q.get("snow") === "0") return false;
    } catch (e) {}
    var m = new Date().getMonth();
    return m === 0 || m === 1; // يناير أو فبراير
  }

  function homeRoute() {
    var hash = location.hash || "";
    return hash === "" || hash === "#" || hash === "#/";
  }

  function make(n) {
    flakes = [];
    for (var i = 0; i < n; i++) {
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.1 + Math.random() * 2.8,
        vy: 18 + Math.random() * 34,
        vx: -8 + Math.random() * 16,
        a: 0.4 + Math.random() * 0.5,
        ph: Math.random() * Math.PI * 2
      });
    }
  }

  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = window.innerWidth;
    h = window.innerHeight;
    if (!cv) return;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    cv.style.width = w + "px";
    cv.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function frame(t) {
    if (!ctx) return;
    var dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.ph += dt * 1.6;
      f.y += f.vy * dt;
      f.x += (f.vx + Math.sin(f.ph) * 9) * dt;
      if (f.y - f.r > h) { f.y = -f.r * 2; f.x = Math.random() * w; }
      if (f.x < -6) f.x = w + 4;
      if (f.x > w + 6) f.x = -4;
      ctx.globalAlpha = f.a;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    raf = window.requestAnimationFrame(frame);
  }

  function start() {
    if (raf || cv) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try { if (localStorage.getItem(KEY) === "1") return; } catch (e) {}
    cv = document.createElement("canvas");
    cv.id = "mkSnow";
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:6;opacity:.9";
    document.body.appendChild(cv);
    ctx = cv.getContext("2d");
    size();
    make(Math.max(70, Math.min(170, Math.round((w * h) / 6200))));
    last = performance.now();
    raf = window.requestAnimationFrame(frame);
    window.addEventListener("resize", size);
  }

  function stop() {
    if (raf) { window.cancelAnimationFrame(raf); raf = null; }
    if (cv && cv.parentNode) cv.parentNode.removeChild(cv);
    cv = null; ctx = null; flakes = [];
    window.removeEventListener("resize", size);
  }

  function sync() {
    if (seasonal() && homeRoute()) start();
    else stop();
  }

  window.MK_SNOW = { sync: sync, stop: stop, active: function () { return !!cv; } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", sync);
  else sync();
  window.addEventListener("hashchange", sync);
})();
