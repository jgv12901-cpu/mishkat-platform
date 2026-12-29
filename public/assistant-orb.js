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
      '<stop offset="0%" stop-color="#ffffff" stop-opacity=".92"/>' +
      '<stop offset="70%" stop-color="#ffffff" stop-opacity=".18"/>' +
      '<stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="orbRim" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#bfe9ff" stop-opacity=".9"/>' +
      '<stop offset="55%" stop-color="#3f9fe8" stop-opacity=".35"/>' +
      '<stop offset="100%" stop-color="#cfefff" stop-opacity=".85"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<g class="mk-orb-spin">' +
      '<circle cx="50" cy="50" r="46" fill="url(#orbBody)"/>' +
      '<circle cx="50" cy="50" r="46" fill="none" stroke="url(#orbRim)" stroke-width="2.2"/>' +
      '<ellipse cx="36" cy="27" rx="17" ry="12" fill="url(#orbGloss)" transform="rotate(-22 36 27)"/>' +
      '<path d="M74 68a34 34 0 0 1-33 22 34 34 0 0 1-25-11" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/>' +
      '<ellipse cx="50" cy="50" rx="40" ry="40" fill="none" stroke="#ffffff" stroke-opacity=".22" stroke-width="1.6" stroke-dasharray="10 18"/>' +
      '<ellipse cx="50" cy="50" rx="30" ry="38" fill="none" stroke="#cfefff" stroke-opacity=".28" stroke-width="1.3" stroke-dasharray="6 14"/>' +
      '</g>' +
      '<g>' +
      '<defs><radialGradient id="bulbGlow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#fff0b8" stop-opacity=".9"/>' +
      '<stop offset="60%" stop-color="#ffd964" stop-opacity=".45"/>' +
      '<stop offset="100%" stop-color="#ffd964" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="bulbGold" x1="0" y1="0" x2="0.4" y2="1">' +
      '<stop offset="0%" stop-color="#fbeaa8"/>' +
      '<stop offset="45%" stop-color="#e6c765"/>' +
      '<stop offset="100%" stop-color="#c9a227"/>' +
      '</linearGradient></defs>' +
      '<circle cx="50" cy="74" r="25" fill="url(#bulbGlow)"/>' +
      '<g stroke="#f0d98d" stroke-width="2.1" stroke-linecap="round" stroke-opacity=".95">' +
      '<path d="M50 38v5"/><path d="M33 45l3.4 3.4"/><path d="M67 45l-3.4 3.4"/>' +
      '<path d="M27 66h5"/><path d="M68 66h5"/>' +
      '</g>' +
      '<path d="M50 50a15 15 0 0 0-9 27.2v4.2h18v-4.2A15 15 0 0 0 50 50Z" fill="url(#bulbGold)" stroke="#f6e3a4" stroke-width="1.2"/>' +
      '<path d="M42.8 82.2h14.4v3.4H42.8Z" fill="#b8931f"/>' +
      '<path d="M43.4 86.6h13.2v3.2H43.4Z" fill="#a2821a"/>' +
      '<path d="M44.2 90.8h11.6v4.2H44.2Z" fill="#8a6d1f"/>' +
      '<text x="50" y="75" text-anchor="middle" font-family="-apple-system,Segoe UI,Noto Sans Arabic,Arial,sans-serif" font-size="15" font-weight="700" fill="#4a3a10">؟</text>' +
      '</g>' +
      '<path d="M50 27.5a13.6 13.6 0 0 0-8 24.6v4.4h16v-4.4a13.6 13.6 0 0 0-8-24.6Z" fill="#fffdf2" stroke="#ffe9a8" stroke-width="1.4"/>' +
      '<path d="M43.4 58.6h13.2v3.2H43.4Z" fill="#f3d98a"/>' +
      '<path d="M43.9 63h12.2v2.8H43.9Z" fill="#e3c46a"/>' +
      '<path d="M44.6 67.2h10.8v2.6H44.6Z" fill="#d0ae52"/>' +
      '<text x="50" y="52.5" text-anchor="middle" font-family="-apple-system,Segoe UI,Noto Sans Arabic,Arial,sans-serif" font-size="15" font-weight="700" fill="#a9761a">؟</text>' +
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
