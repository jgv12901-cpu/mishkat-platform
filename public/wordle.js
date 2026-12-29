// كلمة اليوم — لعبة على نمط Wordle بالعربية (٥ حروف، ٦ محاولات) — واجهة فقط، التصحيح على الخادم
(function () {
  const app = () => document.getElementById("app");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const KEYS = [
    ["ا", "ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر"],
    ["ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف"],
    ["ق", "ك", "ل", "م", "ن", "ه", "و", "ي", "ء", "ة"],
  ];
  const ROWS = 6;
  const LEN = 5;

  const STYLE_ID = "mk-wordle-style";
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const css = `
    .wl-wrap{max-width:540px;margin:6px auto 28px;padding:20px 16px 22px;border-radius:22px;
      background:linear-gradient(168deg,#17140f,#0d0b09 70%);border:1px solid rgba(212,175,55,.3);
      box-shadow:0 18px 44px rgba(20,17,12,.28), inset 0 1px 0 rgba(212,175,55,.18)}
    .wl-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:14px}
    .wl-title{font-size:22px;font-weight:800;color:#f2d08a;letter-spacing:.4px;margin:0}
    .wl-sub{margin:2px 0 0;font-size:13px;color:#9d9a92}
    .wl-badge{border:1px solid rgba(212,175,55,.45);border-radius:999px;padding:5px 12px;font-size:12px;color:#e8cf9a;background:rgba(212,175,55,.08)}
    .wl-grid{display:grid;grid-template-rows:repeat(6,1fr);gap:8px;justify-items:center;margin:6px 0 18px}
    .wl-row{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
    .wl-tile{width:54px;height:54px;display:grid;place-items:center;border-radius:12px;font-size:26px;font-weight:800;
      color:#f6f1e4;background:#141210;border:1px solid rgba(212,175,55,.28);transition:transform .12s ease,background .2s ease,border-color .2s ease}
    .wl-tile.filled{border-color:rgba(212,175,55,.7);background:#1b1815}
    .wl-tile.green{background:linear-gradient(160deg,#1f6b3f,#14512e);border-color:#2f9c5d;color:#fff}
    .wl-tile.yellow{background:linear-gradient(160deg,#8a6b1c,#6b5213);border-color:#d4af37;color:#fff8e1}
    .wl-tile.gray{background:#242220;border-color:#3a3733;color:#9c978d}
    .wl-tile.pop{animation:wlpop .16s ease}
    @keyframes wlpop{0%{transform:scale(.86)}100%{transform:scale(1)}}
    .wl-tile.shake{animation:wlshake .3s ease}
    @keyframes wlshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
    .wl-kb{display:grid;gap:7px;justify-items:center}
    .wl-krow{display:flex;gap:6px;justify-content:center;flex-wrap:nowrap}
    .wl-key{min-width:32px;height:44px;padding:0 6px;border-radius:10px;border:1px solid rgba(212,175,55,.3);
      background:#17150f;color:#efe7d6;font-size:17px;font-weight:700;cursor:pointer;transition:.15s}
    .wl-key:active{transform:translateY(1px)}
    .wl-key.green{background:#1f6b3f;border-color:#2f9c5d;color:#fff}
    .wl-key.yellow{background:#8a6b1c;border-color:#d4af37;color:#fff8e1}
    .wl-key.gray{background:#26231f;border-color:#3a3733;color:#8f8a80}
    .wl-key.wide{min-width:58px;font-size:14px;background:#241f14;border-color:rgba(212,175,55,.55);color:#f2d08a}
    .wl-msg{min-height:24px;text-align:center;font-size:14px;color:#e8cf9a;margin:10px 0 2px}
    .wl-msg.bad{color:#ff9a8a}
    .wl-win{text-align:center;border:1px solid rgba(212,175,55,.45);border-radius:16px;padding:14px;margin:12px 0;
      background:linear-gradient(160deg,rgba(212,175,55,.12),rgba(20,18,16,.6))}
    .wl-win b{color:#f2d08a;font-size:18px}
    .wl-win p{margin:6px 0 10px;font-size:14px;color:#cfc7b8}
    .wl-btns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
    .wl-btn{border-radius:10px;padding:9px 16px;font-size:14px;font-weight:700;cursor:pointer;border:1px solid rgba(212,175,55,.55);
      background:#1d1a14;color:#f2d08a}
    .wl-btn.gold{background:linear-gradient(160deg,#e8cf9a,#c9a44c);color:#1a1712;border-color:#e8cf9a}
    .wl-note{font-size:12px;color:#8f8a80;text-align:center;margin-top:12px}
    @media (max-width:430px){
      .wl-tile{width:48px;height:48px;font-size:22px;border-radius:10px}
      .wl-key{min-width:28px;height:42px;font-size:15px;padding:0 3px}
      .wl-key.wide{min-width:50px;font-size:12px}
      .wl-krow{gap:4px}
    }`;
    const st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = css;
    document.head.appendChild(st);
  }

  function todayKey() {
    const t = new Date(Date.now() + 3 * 3600 * 1000);
    return t.toISOString().slice(0, 10);
  }

  function loadState(day) {
    try {
      const raw = localStorage.getItem("mk_wordle_" + day);
      return raw ? JSON.parse(raw) : { guesses: [], results: [], done: false, solved: false };
    } catch (e) {
      return { guesses: [], results: [], done: false, solved: false };
    }
  }
  function saveState(day, st) {
    try { localStorage.setItem("mk_wordle_" + day, JSON.stringify(st)); } catch (e) {}
  }

  function beep(ok) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (localStorage.getItem("mk_muted") === "1") return;
      const ctx = new Ctx();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.frequency.value = ok ? 760 : 300;
      o.type = "sine";
      g.gain.setValueAtTime(0.07, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      o.start(); o.stop(ctx.currentTime + 0.18);
    } catch (e) {}
  }

  async function page() {
    injectStyle();
    const el = app();
    const day = todayKey();
    const st = loadState(day);
    let cur = "";
    let busy = false;

    el.innerHTML = `
      <div class="wl-wrap">
        <div class="wl-head">
          <div>
            <h2 class="wl-title">كلمة اليوم</h2>
            <p class="wl-sub">كلمة عربية من ٥ حروف — ٦ محاولات. الأخضر في مكانه، الأصفر موجود في الكلمة، الرمادي مش موجود.</p>
          </div>
          <span class="wl-badge" id="wl-day">${esc(day)}</span>
        </div>
        <div class="wl-grid" id="wl-grid"></div>
        <div class="wl-msg" id="wl-msg"></div>
        <div class="wl-kb" id="wl-kb"></div>
        <p class="wl-note">كل يوم كلمة جديدة الساعة ١٢ بالليل. سجّل الدخول ليُحفظ فوزك في لوحة المعلم.</p>
      </div>`;

    const grid = document.getElementById("wl-grid");
    const msg = document.getElementById("wl-msg");
    const kb = document.getElementById("wl-kb");

    function drawGrid() {
      grid.innerHTML = "";
      for (let r = 0; r < ROWS; r++) {
        const row = document.createElement("div");
        row.className = "wl-row";
        const guess = st.guesses[r] || "";
        const res = st.results[r] || null;
        for (let c = 0; c < LEN; c++) {
          const t = document.createElement("div");
          t.className = "wl-tile";
          const ch = guess[c] || (r === st.guesses.length ? cur[c] : "") || "";
          if (ch) t.classList.add("filled");
          if (res && res[c]) t.classList.add(res[c]);
          t.textContent = ch;
          row.appendChild(t);
        }
        grid.appendChild(row);
      }
    }

    const keyState = {};
    st.guesses.forEach((g, i) => {
      const res = st.results[i] || [];
      [...g].forEach((ch, j) => {
        const s = res[j];
        if (!s) return;
        const prev = keyState[ch];
        if (prev === "green") return;
        if (prev === "yellow" && s === "gray") return;
        keyState[ch] = s;
      });
    });

    function drawKb() {
      kb.innerHTML = "";
      KEYS.forEach((row, ri) => {
        const d = document.createElement("div");
        d.className = "wl-krow";
        if (ri === 2) {
          const b = document.createElement("button");
          b.className = "wl-key wide";
          b.dataset.act = "enter";
          b.textContent = "تحقق";
          d.appendChild(b);
        }
        row.forEach((k) => {
          const b = document.createElement("button");
          b.className = "wl-key" + (keyState[k] ? " " + keyState[k] : "");
          b.dataset.k = k;
          b.textContent = k;
          d.appendChild(b);
        });
        if (ri === 2) {
          const b = document.createElement("button");
          b.className = "wl-key wide";
          b.dataset.act = "back";
          b.textContent = "مسح";
          d.appendChild(b);
        }
        kb.appendChild(d);
      });
    }

    function say(text, bad) {
      msg.textContent = text || "";
      msg.className = "wl-msg" + (bad ? " bad" : "");
    }

    function setCur(v) {
      cur = v;
      drawGrid();
    }

    async function submit() {
      if (busy || st.done) return;
      if (cur.length !== LEN) {
        say("الكلمة ناقصة — لازم ٥ حروف.", true);
        shakeRow();
        beep(false);
        return;
      }
      busy = true;
      try {
        const res = await fetch("/api/wordle/guess", {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ guess: cur, day }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "تعذّر التحقق من الكلمة");
        st.guesses.push(cur);
        st.results.push(data.result);
        const won = !!data.solved;
        if (won) { st.done = true; st.solved = true; }
        if (st.guesses.length >= ROWS && !won) st.done = true;
        saveState(day, st);
        setCur("");
        drawKb();
        beep(won);
        if (won) {
          finish(true, st.guesses.length);
          saveScore(st.guesses.length, true);
        } else if (st.done) {
          finish(false, st.guesses.length);
          saveScore(st.guesses.length, false);
        } else {
          const left = ROWS - st.guesses.length;
          say(left === 1 ? "محاولة واحدة فاضلة!" : `فاضل ${left} محاولات.`);
        }
      } catch (e) {
        say(e.message, true);
      } finally {
        busy = false;
      }
    }

    async function saveScore(attempts, solved) {
      try {
        await fetch("/api/wordle/score", {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ attempts, solved, day }),
        });
      } catch (e) {}
    }

    async function finish(solved, attempts) {
      let word = "";
      try {
        const r = await fetch("/api/wordle/reveal?day=" + encodeURIComponent(day), { credentials: "same-origin" });
        const d = await r.json();
        word = d.word || "";
      } catch (e) {}
      const box = document.createElement("div");
      box.className = "wl-win";
      box.innerHTML = solved
        ? `<b>مبروك! عرفت الكلمة 👏</b><p>حلّيتها في ${attempts} ${attempts === 1 ? "محاولة" : "محاولات"}.</p>`
        : `<b>انتهت محاولات النهارده</b><p>الكلمة كانت: <strong style="color:#f2d08a;font-size:20px">${esc(word)}</strong></p>`;
      const btns = document.createElement("div");
      btns.className = "wl-btns";
      const share = document.createElement("button");
      share.className = "wl-btn gold";
      share.textContent = "شارك نتيجتك";
      share.onclick = () => {
        const map = { green: "🟩", yellow: "🟨", gray: "⬛" };
        const txt = `مشكاة — كلمة اليوم ${day}\n` + st.results.map((r) => r.map((c) => map[c] || "⬛").join("")).join("\n");
        if (navigator.share) navigator.share({ text: txt }).catch(() => {});
        else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => say("اتنسخت النتيجة — ابعتاها لصحابك."));
      };
      const again = document.createElement("a");
      again.className = "wl-btn";
      again.href = "#/games";
      again.textContent = "ألعاب تانية";
      btns.appendChild(share);
      btns.appendChild(again);
      box.appendChild(btns);
      msg.innerHTML = "";
      msg.appendChild(box);
    }

    function shakeRow() {
      const rows = grid.querySelectorAll(".wl-row");
      const r = rows[st.guesses.length];
      if (!r) return;
      r.querySelectorAll(".wl-tile").forEach((t) => {
        t.classList.remove("shake");
        void t.offsetWidth;
        t.classList.add("shake");
      });
    }

    function type(ch) {
      if (st.done || busy) return;
      if (cur.length >= LEN) return;
      cur += ch;
      drawGrid();
      const rows = grid.querySelectorAll(".wl-row");
      const r = rows[st.guesses.length];
      const tile = r && r.children[cur.length - 1];
      if (tile) { tile.classList.add("pop"); setTimeout(() => tile.classList.remove("pop"), 180); }
    }
    function back() {
      if (st.done || busy) return;
      cur = cur.slice(0, -1);
      drawGrid();
    }

    kb.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.act === "enter") return submit();
      if (b.dataset.act === "back") return back();
      if (b.dataset.k) type(b.dataset.k);
    });

    document.addEventListener("keydown", function onKey(e) {
      if (!document.body.contains(grid)) {
        document.removeEventListener("keydown", onKey);
        return;
      }
      if (e.key === "Enter") { submit(); return; }
      if (e.key === "Backspace") { back(); return; }
      if (e.key.length === 1 && /[\u0621-\u064A]/.test(e.key)) type(e.key.replace(/[أإآٱ]/, "ا").replace(/ى/, "ي").replace(/ة/, "ه"));
    });

    drawGrid();
    drawKb();
    if (st.done) finish(!!st.solved, st.guesses.length);
    else if (st.guesses.length) say(`فاضل ${ROWS - st.guesses.length} محاولات.`);
  }

  window.Wordle = { page };
})();
