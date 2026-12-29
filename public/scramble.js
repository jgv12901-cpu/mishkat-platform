// لعبة «رتّب الحروف» — صورة/رمز + حروف مبعثرة، والطالب يبني الكلمة
(function () {
  const app = () => document.getElementById("app");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ITEMS = [
    { icon: "📕", word: "كتاب", hint: "نقرأ فيه" },
    { icon: "📏", word: "مسطرة", hint: "أداة قياس" },
    { icon: "🔬", word: "مجهر", hint: "يكبّر الصغير" },
    { icon: "🧭", word: "بوصلة", hint: "تحدد الاتجاه" },
    { icon: "🕌", word: "مسجد", hint: "مكان الصلاة" },
    { icon: "💻", word: "حاسوب", hint: "جهاز إلكتروني" },
    { icon: "🌞", word: "شمس", hint: "مصدر الضوء" },
    { icon: "🌳", word: "شجرة", hint: "لها جذور وأوراق" },
    { icon: "🐘", word: "فيل", hint: "حيوان كبير" },
    { icon: "🦒", word: "زرافة", hint: "رقبتها طويلة" },
    { icon: "📐", word: "مثلث", hint: "ثلاثة أضلاع" },
    { icon: "🖊️", word: "قلم", hint: "نكتب به" },
  ];

  const STYLE_ID = "mk-scr-style";
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const css = `
    .sc-wrap{max-width:540px;margin:6px auto 28px;padding:18px 14px 20px;border-radius:22px;
      background:linear-gradient(168deg,#17140f,#0d0b09 70%);border:1px solid rgba(212,175,55,.3);
      box-shadow:0 18px 44px rgba(20,17,12,.28),inset 0 1px 0 rgba(212,175,55,.18)}
    .sc-top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap}
    .sc-title{margin:0;font-size:21px;font-weight:800;color:#f2d08a}
    .sc-chip{border:1px solid rgba(212,175,55,.4);border-radius:999px;padding:4px 11px;font-size:12px;color:#e8cf9a;background:rgba(212,175,55,.08)}
    .sc-icon{font-size:64px;text-align:center;line-height:1.15;margin:6px 0 2px;filter:drop-shadow(0 6px 16px rgba(212,175,55,.35))}
    .sc-hint{text-align:center;font-size:13px;color:#9d9a92;margin-bottom:12px}
    .sc-slots{display:flex;gap:7px;justify-content:center;flex-wrap:wrap;margin-bottom:14px;min-height:52px}
    .sc-slot{width:44px;height:50px;border-radius:10px;border:1px dashed rgba(212,175,55,.45);display:grid;place-items:center;
      font-size:22px;font-weight:800;color:#f6f1e4;background:rgba(212,175,55,.05)}
    .sc-slot.filled{border-style:solid;border-color:rgba(212,175,55,.85);background:#221d15}
    .sc-slot.ok{border-color:#2f9c5d;background:#1b5330;color:#fff}
    .sc-slot.no{border-color:#c0392b;background:#3a1a16;color:#ffd9d3}
    .sc-letters{display:flex;gap:7px;justify-content:center;flex-wrap:wrap}
    .sc-lt{width:44px;height:46px;border-radius:10px;border:1px solid rgba(212,175,55,.35);background:#1a1712;color:#efe7d6;
      font-size:21px;font-weight:800;cursor:pointer;transition:.15s}
    .sc-lt:hover{border-color:rgba(212,175,55,.8);background:#241f16}
    .sc-lt.used{opacity:.25;pointer-events:none}
    .sc-msg{text-align:center;font-size:14px;color:#e8cf9a;min-height:22px;margin-top:12px}
    .sc-win{text-align:center;border:1px solid rgba(212,175,55,.45);border-radius:16px;padding:14px;margin-top:12px;
      background:linear-gradient(160deg,rgba(212,175,55,.12),rgba(20,18,16,.6))}
    .sc-win b{color:#f2d08a;font-size:18px}
    .sc-btn{border-radius:10px;padding:9px 16px;font-size:14px;font-weight:700;cursor:pointer;border:1px solid rgba(212,175,55,.55);
      background:#1d1a14;color:#f2d08a;margin:8px 4px 0}
    .sc-btn.gold{background:linear-gradient(160deg,#e8cf9a,#c9a44c);color:#1a1712;border-color:#e8cf9a}
    @media(max-width:430px){.sc-slot,.sc-lt{width:38px;height:42px;font-size:19px}.sc-letters,.sc-slots{gap:5px}}
    `;
    const st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = css;
    document.head.appendChild(st);
  }

  function page() {
    injectStyle();
    const el = app();
    let order = [];
    let idx = 0;
    let score = 0;
    let picked = [];
    let locked = false;

    el.innerHTML = `
      <div class="sc-wrap">
        <div class="sc-top">
          <div><h2 class="sc-title">رتّب الحروف</h2>
          <p class="small" style="margin:2px 0 0;color:#9d9a92">شوف الصورة ورتّب الحروف لتكوين الكلمة — ١٢ كلمة.</p></div>
          <span class="sc-chip" id="sc-prog">الكلمة ١ من ١٢</span>
        </div>
        <div id="sc-body"></div>
      </div>`;

    const body = document.getElementById("sc-body");
    const prog = document.getElementById("sc-prog");

    function start() {
      order = ITEMS.slice().sort(() => Math.random() - 0.5);
      idx = 0;
      score = 0;
      picked = [];
      locked = false;
      show();
    }

    function show() {
      const it = order[idx];
      const letters = it.word.split("");
      const shuffled = letters.map((c, i) => ({ c, i })).sort(() => Math.random() - 0.5);
      prog.textContent = `الكلمة ${idx + 1} من ${order.length}`;
      body.innerHTML = `
        <div class="sc-icon">${it.icon}</div>
        <div class="sc-hint">${esc(it.hint)}</div>
        <div class="sc-slots" id="sc-slots">${letters.map((_, i) => `<div class="sc-slot" data-s="${i}"></div>`).join("")}</div>
        <div class="sc-letters" id="sc-letters">${shuffled.map((l) => `<button class="sc-lt" data-c="${esc(l.c)}" data-k="${l.i}">${esc(l.c)}</button>`).join("")}</div>
        <div class="sc-msg" id="sc-msg">اختار الحروف بالترتيب.</div>`;
      picked = [];
    }

    function paint() {
      const slots = [...document.querySelectorAll(".sc-slot")];
      slots.forEach((s, i) => {
        s.textContent = picked[i] ? picked[i].c : "";
        s.className = "sc-slot" + (picked[i] ? " filled" : "");
      });
      document.querySelectorAll(".sc-lt").forEach((b) => {
        const k = Number(b.dataset.k);
        b.classList.toggle("used", picked.some((p) => p.k === k));
      });
    }

    async function save() {
      try {
        await fetch("/api/play/score", {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ gameId: "g-scramble", score, total: ITEMS.length }),
        });
      } catch (e) {}
    }

    function check() {
      const it = order[idx];
      const built = picked.map((p) => p.c).join("");
      const slots = [...document.querySelectorAll(".sc-slot")];
      const ok = built === it.word;
      slots.forEach((s, i) => {
        if (picked[i]) s.classList.add(ok ? "ok" : "no");
      });
      const msg = document.getElementById("sc-msg");
      msg.textContent = ok ? "صح! 👏" : `الكلمة الصحيحة: ${it.word}`;
      if (ok) score++;
      locked = true;
      setTimeout(() => {
        idx++;
        locked = false;
        if (idx >= order.length) finish();
        else show();
      }, 1400);
    }

    function finish() {
      save();
      const box = document.createElement("div");
      box.className = "sc-win";
      box.innerHTML = `<b>خلصت! نتيجتك ${score} من ${ITEMS.length}</b>`;
      const again = document.createElement("button");
      again.className = "sc-btn gold";
      again.textContent = "العب تاني";
      again.onclick = start;
      const back = document.createElement("a");
      back.className = "sc-btn";
      back.href = "#/games";
      back.textContent = "ألعاب تانية";
      box.appendChild(again);
      box.appendChild(back);
      body.innerHTML = "";
      body.appendChild(box);
      prog.textContent = "خلصت اللعبة";
    }

    body.addEventListener("click", (e) => {
      if (locked) return;
      const lt = e.target.closest(".sc-lt");
      if (lt) {
        if (lt.classList.contains("used")) return;
        picked.push({ c: lt.dataset.c, k: Number(lt.dataset.k) });
        paint();
        if (picked.length === order[idx].word.length) check();
        return;
      }
      const slot = e.target.closest(".sc-slot");
      if (slot) {
        const i = Number(slot.dataset.s);
        if (!picked[i]) return;
        picked.splice(i, 1);
        paint();
      }
    });

    start();
  }

  window.Scramble = { page };
})();
