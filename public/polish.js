// طبقة التصميم: ظهور تدريجي للكروت + هيكل تحميل بدل النص الجاف
(function () {
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const app = () => document.getElementById("app");

  const io = !reduce && "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("mk-in");
            io.unobserve(e.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 })
    : null;


  // عدّاد تصاعدي لأرقام الإحصاءات
  function countUp(el) {
    const raw = (el.textContent || "").trim();
    const m = raw.match(/^([^\d]*)(\d+)([^\d]*)$/);
    if (!m || reduce) return;
    const target = Number(m[2]);
    if (!isFinite(target) || target === 0) return;
    const start = performance.now();
    const dur = 900;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = m[1] + Math.round(target * eased) + m[3];
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function stats(root) {
    if (!root) return;
    root.querySelectorAll(".stat strong, .stat b, .stat .num").forEach((el) => {
      if (el.dataset.mkCount) return;
      el.dataset.mkCount = "1";
      countUp(el);
    });
  }

  function decorate(root) {
    if (!root) return;
    const nodes = root.querySelectorAll(".card, .sec-tile, .qd-tile, .stat, .section-title, .hero-marquee, .question");
    nodes.forEach((el, i) => {
      if (el.dataset.mkDone) return;
      el.dataset.mkDone = "1";
      if (reduce || !io) return;
      el.classList.add("mk-reveal");
      el.style.transitionDelay = Math.min(i, 8) * 45 + "ms";
      io.observe(el);
    });
  }

  function skeletons(root) {
    if (!root) return;
    root.querySelectorAll("p.small").forEach((p) => {
      if (p.dataset.mkSkel) return;
      const t = (p.textContent || "").trim();
      if (t.indexOf("جارٍ التحميل") === 0 || t.indexOf("جارٍ تحضير") === 0 || t.indexOf("جارٍ تحميل") === 0) {
        p.dataset.mkSkel = "1";
        p.innerHTML = '<span class="mk-skel"><i></i><i></i><i></i><i></i></span>';
        p.style.opacity = "1";
      }
    });
  }

  const mo = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === "childList") {
        skeletons(app());
        decorate(app());
        stats(app());
      }
    }
  });

  function start() {
    const el = app();
    if (!el) return;
    skeletons(el);
    decorate(el);
    stats(el);
    mo.observe(el, { childList: true, subtree: true });
    document.addEventListener("hashchange", () => {
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
