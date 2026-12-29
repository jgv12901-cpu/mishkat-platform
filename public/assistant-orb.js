/* مشكاة — الكرة العائمة (شكل زجاجي أزرق ثلاثي الأبعاد) */
(function () {
  var KEY = "mk_orb_pos";
  var MOVED = 6;

  function svg() {
    return '' +
      '<svg viewBox="0 0 100 100" aria-hidden="true">' +
      '<defs>' +
      '<radialGradient id="orbBody" cx="34%" cy="26%" r="78%">' +
      '<stop offset="0%" stop-color="#dff3ff"/>' +
      '<stop offset="18%" stop-color="#8fd2ff"/>' +
      '<stop offset="45%" stop-color="#3f9fe8"/>' +
      '<stop offset="72%" stop-color="#1f6ec4"/>' +
      '<stop offset="100%" stop-color="#0f3f86"/>' +
      '</radialGradient>' +
      '<radialGradient id="orbGloss" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity=".9"/>' +
      '<stop offset="70%" stop-color="#ffffff" stop-opacity=".16"/>' +
      '<stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="orbRim" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#bfe9ff" stop-opacity=".9"/>' +
      '<stop offset="55%" stop-color="#3f9fe8" stop-opacity=".35"/>' +
      '<stop offset="100%" stop-color="#cfefff" stop-opacity=".85"/>' +
      '</linearGradient>' +
      '<radialGradient id="bulbGlow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#fff3c0" stop-opacity=".85"/>' +
      '<stop offset="58%" stop-color="#ffd964" stop-opacity=".38"/>' +
      '<stop offset="100%" stop-color="#ffd964" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="bulbGold" x1="0.2" y1="0" x2="0.8" y2="1">' +
      '<stop offset="0%" stop-color="#fdf0bb"/>' +
      '<stop offset="40%" stop-color="#e8c96a"/>' +
      '<stop offset="100%" stop-color="#c9a227"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<g class="mk-orb-spin">' +
      '<circle cx="50" cy="50" r="46" fill="url(#orbBody)"/>' +
      '<circle cx="50" cy="50" r="46" fill="none" stroke="url(#orbRim)" stroke-width="2.2"/>' +
      '<ellipse cx="36" cy="27" rx="17" ry="12" fill="url(#orbGloss)" transform="rotate(-22 36 27)"/>' +
      '<path d="M74 68a34 34 0 0 1-33 22 34 34 0 0 1-25-11" fill="none" stroke="#ffffff" stroke-opacity=".32" stroke-width="2.4" stroke-linecap="round"/>' +
      '<ellipse cx="50" cy="50" rx="40" ry="40" fill="none" stroke="#ffffff" stroke-opacity=".2" stroke-width="1.6" stroke-dasharray="10 18"/>' +
      '<ellipse cx="50" cy="50" rx="30" ry="38" fill="none" stroke="#cfefff" stroke-opacity=".26" stroke-width="1.3" stroke-dasharray="6 14"/>' +
      '</g>' +
      '<g>' +
      '<circle cx="50" cy="64" r="24" fill="url(#bulbGlow)"/>' +
      '<g stroke="#ffe6a2" stroke-width="2" stroke-linecap="round" stroke-opacity=".9">' +
      '<path d="M50 32v5"/><path d="M32 40l3.4 3.4"/><path d="M68 40l-3.4 3.4"/>' +
      '<path d="M26 60h5"/><path d="M69 60h5"/>' +
      '</g>' +
      '<circle cx="50" cy="62" r="13.5" fill="url(#bulbGold)" stroke="#f8e6ab" stroke-width="1.2"/>' +
      '<path d="M42 57.5a9 9 0 0 1 5.5-5.5" fill="none" stroke="#ffffff" stroke-opacity=".75" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M44.4 75.4h11.2l-1.1 4.2H45.5Z" fill="#d9b74a"/>' +
      '<path d="M45.2 79.8h9.6v2.9h-9.6Z" fill="#b8931f"/>' +
      '<path d="M45.6 82.9h8.8v2.9h-8.8Z" fill="#a2821a"/>' +
      '<path d="M46.1 86h7.8v3.4h-7.8Z" fill="#8a6d1f"/>' +
      '<path d="M46.6 89.6h6.8v5.4h-6.8Z" fill="#755d16"/>' +
      '</g>' +
      '</svg>';
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function mount() {
    if (document.getElementById("mkOrb")) return;
    var a = document.createElement("a");
    a.id = "mkOrb";
    a.className = "mk-orb";
    a.href = "#/assistant?listen=1";
    a.setAttribute("aria-label", "اسأل مشكاة");
    a.setAttribute("title", "اسأل مشكاة");
    a.innerHTML = '<span class="mk-orb-halo"></span>' + svg() +
      '<span class="mk-orb-tip">مشكاة</span>';
    document.body.appendChild(a);

    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { saved = null; }
    if (saved && isFinite(saved.x) && isFinite(saved.y)) {
      place(saved.x, saved.y);
    }

    function place(x, y) {
      var w = a.offsetWidth || 64, h = a.offsetHeight || 64;
      x = clamp(x, 6, window.innerWidth - w - 6);
      y = clamp(y, 6, window.innerHeight - h - 6);
      a.style.left = x + "px";
      a.style.top = y + "px";
      a.style.right = "auto";
      a.style.bottom = "auto";
      return { x: x, y: y };
    }

    var dragging = false, moved = 0, sx = 0, sy = 0, ox = 0, oy = 0, last = null;
    a.addEventListener("pointerdown", function (ev) {
      var r = a.getBoundingClientRect();
      dragging = true; moved = 0;
      sx = ev.clientX; sy = ev.clientY; ox = r.left; oy = r.top;
      a.classList.add("dragging");
      try { a.setPointerCapture(ev.pointerId); } catch (e) {}
    });
    a.addEventListener("pointermove", function (ev) {
      if (!dragging) return;
      var dx = ev.clientX - sx, dy = ev.clientY - sy;
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      if (moved > MOVED) {
        ev.preventDefault();
        last = place(ox + dx, oy + dy);
      }
    });
    function end(ev) {
      if (!dragging) return;
      dragging = false;
      a.classList.remove("dragging");
      if (moved > MOVED && last) {
        try { localStorage.setItem(KEY, JSON.stringify(last)); } catch (e) {}
        a.dataset.dragged = "1";
        setTimeout(function () { delete a.dataset.dragged; }, 400);
      }
    }
    a.addEventListener("pointerup", end);
    a.addEventListener("pointercancel", end);
    a.addEventListener("click", function (ev) {
      if (moved > MOVED || a.dataset.dragged) { ev.preventDefault(); ev.stopPropagation(); }
    });
    window.addEventListener("resize", function () {
      var r = a.getBoundingClientRect();
      var p = place(r.left, r.top);
      try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {}
    });
    document.documentElement.classList.add("has-orb");

    // الكرة ثابتة تحت، وبترتفع لوحدهلما يكون فيه زر ثابت أو مشغل صوت في الأسفل
    a.style.setProperty("--orb-lift", "0px");

    window.addEventListener("scroll", lift, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else { mount(); }
})();
