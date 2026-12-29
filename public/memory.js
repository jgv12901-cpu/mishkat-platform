// لعبة الذاكرة المرئية — ٦ أزواج من الرموز التعليمية، عدّاد محاولات ووقت، وحفظ النتيجة
(function () {
  const app = () => document.getElementById("app");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const PAIRS = [
    { icon: "🔬", label: "علوم" },
    { icon: "📐", label: "رياضيات" },
    { icon: "📖", label: "قراءة" },
    { icon: "🕌", label: "دين" },
    { icon: "🌍", label: "جغرافيا" },
    { icon: "💻", label: "حاسوب" },
  ];

  const STYLE_ID = "mk-mem-style";
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const css = `
    .mem-wrap{max-width:560px;margin:6px auto 28px;padding:18px 14px 20px;border-radius:22px;
      background:linear-gradient(168deg,#17140f,#0d0b09 70%);border:1px solid rgba(212,175,55,.3);
      box-shadow:0 18px 44px rgba(20,17,12,.28),inset 0 1px 0 rgba(212,175,55,.18)}
    .mem-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}
    .mem-title{margin:0;font-size:21px;font-weight:800;color:#f2d08a}
    .mem-chips{display:flex;gap:8px;font-size:12px;color:#e8cf9a}
    .mem-chip{border:1px solid rgba(212,175,55,.4);border-radius:999px;padding:4px 10px;background:rgba(212,175,55,.08)}
    .mem-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:9px}
    .mem-card{aspect-ratio:1/1;border-radius:14px;border:1px solid rgba(212,175,55,.28);
      background:linear-gradient(160deg,#211d16,#15120e);cursor:pointer;display:grid;place-items:center;
      font-size:32px;transition:transform .15s ease,background .2s ease,border-color .2s ease;user-select:none}
    .mem-card.open{background:linear-gradient(160deg,#2a2417,#1b1710);border-color:rgba(212,175,55,.85);transform:scale(1.02)}
    .mem-card.done{background:linear-gradient(160deg,#1f6b3f,#14512e);border-color:#2f9c5d;cursor:default}
    .mem-card.back{color:rgba(212,175,55,.55);font-size:22px}
    .mem-card:active{transform:scale(.98)}
    .mem-msg{text-align:center;margin-top:14px;font-size:14px;color:#e8cf9a;min-height:22px}
    .mem-win{text-align:center;border:1px solid rgba(212,175,55,.45);border-radius:16px;padding:14px;margin-top:12px;
      background:linear-gradient(160deg,rgba(212,175,55,.12),rgba(20,18,16,.6))}
    .mem-win b{color:#f2d08a;font-size:18px}
    .mem-win p{margin:6px 0 10px;color:#cfc7b8;font-size:14px}
    .mem-btn{border-radius:10px;padding:9px 16px;font-size:14px;font-weight:700;cursor:pointer;border:1px solid rgba(212,175,55,.55);
      background:#1d1a14;color:#f2d08a;margin:0 4px}
    .mem-btn.gold{background:linear-gradient(160deg,#e8cf9a,#c9a44c);color:#1a1712;border-color:#e8cf9a}
    @media(max-width:430px){.mem-card{font-size:26px;border-radius:12px}.mem-grid{gap:7px}}
    `;
    const st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = css;
    document.head.appendChild(st);
  }

  function beep(ok) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx || localStorage.getItem("mk_muted") === "1") return;
      const ctx = new Ctx();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.frequency.value = ok ? 820 : 300;
      o.type = "sine";
      g.gain.setValueAtTime(0.06, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      o.start(); o.stop(ctx.currentTime + 0.17);
    } catch (e) {}
  }

  function page() {
    injectStyle();
    const el = app();
    let deck = [];
    let open = [];
    let moves = 0;
    let matched = 0;
    let lock = false;
    let t0 = 0;

    el.innerHTML = `
      <div class="mem-wrap">
        <div class="mem-top">
          <div>
            <h2 class="mem-title">لعبة الذاكرة</h2>
            <p class="small" style="margin:2px 0 0;color:#9d9a92">اقلب بطاقتين متشابهتين — ٦ أزواج من رموز المواد.</p>
          </div>
          <div class="mem-chips"><span class="mem-chip" id="mem-moves">محاولات: ٠</span><span class="mem-chip" id="mem-time">الوقت: ٠ث</span></div>
        </div>
        <div class="mem-grid" id="mem-grid"></div>
        <div class="mem-msg" id="mem-msg">ابدأ بقلب أي بطاقة.</div>
      </div>`;

    const grid = document.getElementById("mem-grid");
    const msg = document.getElementById("mem-msg");
    const movesEl = document.getElementById("mem-moves");
    const timeEl = document.getElementById("mem-time");

    function newDeck() {
      deck = PAIRS.concat(PAIRS)
        .map((p, i) => ({ ...p, key: i }))
        .sort(() => Math.random() - 0.5);
      open = [];
      moves = 0;
      matched = 0;
      lock = false;
      t0 = Date.now();
      render();
      msg.textContent = "ابدأ بقلب أي بطاقة.";
    }

    function render() {
      grid.innerHTML = deck
        .map((c, i) => {
          const isOpen = open.includes(i) || c.done;
          return `<button class="mem-card ${isOpen ? "open" : "back"} ${c.done ? "done" : ""}" data-i="${i}" aria-label="${isOpen ? esc(c.label) : "بطاقة مغلقة"}">${isOpen ? c.icon : "✦"}</button>`;
        })
        .join("");
    }

    function upd() {
      movesEl.textContent = "محاولات: " + moves;
      timeEl.textContent = "الوقت: " + Math.max(0, Math.round((Date.now() - t0) / 1000)) + "ث";
    }

    async function save(seconds) {
      try {
        await fetch("/api/play/score", {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ gameId: "g-memory", score: matched, total: PAIRS.length, seconds }),
        });
      } catch (e) {}
    }

    function win() {
      const seconds = Math.round((Date.now() - t0) / 1000);
      save(seconds);
      const box = document.createElement("div");
      box.className = "mem-win";
      box.innerHTML = `<b>خلصت اللعبة! 🎉</b><p>${moves} محاولة في ${seconds} ثانية.</p>`;
      const again = document.createElement("button");
      again.className = "mem-btn gold";
      again.textContent = "العب تاني";
      again.onclick = newDeck;
      const back = document.createElement("a");
      back.className = "mem-btn";
      back.href = "#/games";
      back.textContent = "ألعاب تانية";
      box.appendChild(again);
      box.appendChild(back);
      msg.innerHTML = "";
      msg.appendChild(box);
      beep(true);
    }

    grid.addEventListener("click", (e) => {
      const b = e.target.closest(".mem-card");
      if (!b || lock) return;
      const i = Number(b.dataset.i);
      if (deck[i].done || open.includes(i)) return;
      open.push(i);
      render();
      beep(false);
      if (open.length === 2) {
        moves++;
        upd();
        const [a, c] = open;
        if (deck[a].icon === deck[c].icon) {
          deck[a].done = true;
          deck[c].done = true;
          matched++;
          open = [];
          render();
          beep(true);
          msg.textContent = `تمام! ${matched} من ${PAIRS.length}`;
          if (matched === PAIRS.length) win();
        } else {
          lock = true;
          msg.textContent = "غير متشابهين — حاول مرة أخرى.";
          setTimeout(() => {
            open = [];
            lock = false;
            render();
          }, 750);
        }
      }
    });

    newDeck();
    const timer = setInterval(() => {
      if (!document.body.contains(grid)) {
        clearInterval(timer);
        return;
      }
      if (matched < PAIRS.length) upd();
    }, 1000);
  }

  window.Memory = { page };
})();
