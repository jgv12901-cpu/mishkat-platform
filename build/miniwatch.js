// ===== المشغّل الصغير: يصغّر شرح الدرس المرئي لأسفل الشاشة ويكمل مع التنقل =====
const MINIWATCH = (() => {
  let box = null, ttl = null, sub = null, art = null, prog = null, btn = null, big = null, timer = null;
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
  function build() {
    if (box) return;
    box = document.createElement("div");
    box.id = "miniWatch";
    box.className = "mini-watch";
    box.setAttribute("dir", "rtl");
    box.innerHTML = `
      <span class="mw-art" id="mwArt"></span>
      <span class="mw-txt"><b id="mwTitle"></b><span id="mwSub"></span></span>
      <button class="mw-btn" id="mwPlay" type="button" aria-label="تشغيل أو إيقاف">${PLAY}</button>
      <a class="mw-open" id="mwOpen" href="#/">تكبير</a>
      <button class="mw-x" id="mwClose" type="button" aria-label="إغلاق المشغّل">إخفاء</button>
      <span class="mw-bar"><i id="mwProg"></i></span>`;
    document.body.appendChild(box);
    art = box.querySelector("#mwArt");
    ttl = box.querySelector("#mwTitle");
    sub = box.querySelector("#mwSub");
    prog = box.querySelector("#mwProg");
    btn = box.querySelector("#mwPlay");
    big = box.querySelector("#mwOpen");
    btn.addEventListener("click", () => {
      const el = QP.el;
      if (el.paused) { const p = el.play(); if (p && p.catch) p.catch(() => {}); }
      else el.pause();
      sync();
    });
    box.querySelector("#mwClose").addEventListener("click", () => { QP.close(); sync(); });
    timer = setInterval(() => { if (box && box.classList.contains("on")) paint(); }, 600);
  }
  const mmss = (v) => { v = Math.max(0, Math.floor(v || 0)); return Math.floor(v / 60) + ":" + String(v % 60).padStart(2, "0"); };
  function paint() {
    if (!box) return;
    const el = QP.el;
    const W = window.__WATCH;
    const dur = el.duration || 0;
    const id = (QP.n || "").indexOf("lesson:") === 0 ? QP.n.slice(7) : "";
    let sceneTitle = QP.title || "شرح الدرس";
    let sceneNo = "";
    if (W && W.id === id && typeof W.scene === "function") {
      const i = W.scene();
      const c = (W.cards || [])[i];
      if (c) { sceneTitle = c.h || sceneTitle; sceneNo = "المشهد " + (i + 1) + " من " + (W.cards || []).length; }
      art.innerHTML = (W.artAt ? W.artAt(i) : "");
    }
    ttl.textContent = sceneTitle;
    sub.textContent = (el.paused ? "متوقف" : "يعمل") + (sceneNo ? " · " + sceneNo : "") + (dur ? " · " + mmss(el.currentTime) + " / " + mmss(dur) : "");
    prog.style.width = dur ? Math.min(100, (el.currentTime / dur) * 100) + "%" : "0%";
    btn.innerHTML = el.paused ? PLAY : PAUSE;
    big.href = "#/watch/" + id;
  }
  function sync() {
    const el = QP.el;
    const id = (QP.n || "").indexOf("lesson:") === 0 ? QP.n.slice(7) : "";
    const now = (location.hash || "#/").replace(/\?.*$/, "");
    const onWatch = id && (now === "#/watch/" + id || now === "#/lesson/" + id);
    const show = !!(id && el && el.getAttribute("src") && !el.paused && !onWatch);
    if (!show) { if (box) box.classList.remove("on"); return; }
    build();
    paint();
    box.classList.add("on");
  }
  function init() {
    ["play", "pause", "playing", "ended", "loadedmetadata"].forEach((ev) => QP.el.addEventListener(ev, () => setTimeout(sync, 40)));
    QP.sub(() => setTimeout(sync, 40));
    window.addEventListener("hashchange", () => setTimeout(sync, 80));
  }
  return { init, sync, paint };
})();
MINIWATCH.init();
