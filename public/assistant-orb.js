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
      '<path d="M45 27a5.2 5.2 0 0 1 10 0" fill="none" stroke="#ffffff" stroke-opacity=".95" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M39.6 30.4h20.8a2.4 2.4 0 0 1 2.4 2.4v1.6H37.2v-1.6a2.4 2.4 0 0 1 2.4-2.4Z" fill="#ffffff" fill-opacity=".97"/>' +
      '<path d="M37.8 35.4h24.4v4.4H37.8Z" fill="#ffffff" fill-opacity=".82"/>' +
      '<path d="M37.6 40.6h24.8v17.6a12.4 12.4 0 0 1-12.4 12.4 12.4 12.4 0 0 1-12.4-12.4Z" fill="#ffffff" fill-opacity=".95"/>' +
      '<path d="M41.8 73h16.4l1.4 3.4a2 2 0 0 1-1.9 2.7H42.3a2 2 0 0 1-1.9-2.7Z" fill="#ffffff" fill-opacity=".88"/>' +
      '<text x="50" y="59" text-anchor="middle" font-family="-apple-system,Segoe UI,Noto Sans Arabic,Arial,sans-serif" font-size="19" font-weight="700" fill="#1b5fa8">؟</text>' +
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
