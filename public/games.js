// ألعاب مشكاة التعليمية — واجهة الألعاب (تُحمّل مع app.js)
// تعتمد على العناصر العامة: #app، وكلاسات style.css، و/api/games على الخادم.
(function () {
  const app = () => document.getElementById("app");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

  async function api(path, opts = {}) {
    const res = await fetch("/api" + path, {
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      ...opts,
    });
    let data = {};
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) {
      const err = new Error(data.error || "تعذّر تنفيذ الطلب");
      err.status = res.status;
      throw err;
    }
    return data;
  }

  async function whoami() {
    try {
      const d = await api("/me");
      return d.user || null;
    } catch (e) {
      return null;
    }
  }

  function beep(ok) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (localStorage.getItem("mk_muted") === "1") return;
      const ctx = new Ctx();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g);
      g.connect(ctx.destination);
      o.frequency.value = ok ? 880 : 320;
      o.type = "sine";
      g.gain.setValueAtTime(0.08, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      o.start();
      o.stop(ctx.currentTime + 0.2);
    } catch (e) {}
  }

  async function list() {
    const el = app();
    el.innerHTML = `<p class="small">جارٍ تحميل الألعاب…</p>`;
    let data;
    try {
      data = await api("/games");
    } catch (e) {
      el.innerHTML = `<div class="err">${esc(e.message)}</div>`;
      return;
    }
    const user = await whoami();
    let ov = null;
    if (user) {
      try { ov = await api("/games/overview"); } catch (e) {}
    }
    const cards = data.games.map((g) => `
      <article class="card">
        <div class="card-head"><span class="pill">${esc(g.kicker)}</span></div>
        <h3 style="margin:8px 0">${esc(g.title)}</h3>
        <p class="small" style="margin:0 0 10px">${esc(g.intro)}</p>
        <div class="small" style="margin-bottom:10px">${fmt(g.count)} عنصر · ${fmt(g.seconds)} ثانية · ${esc(g.gradeName)}</div>
        <a class="btn lime" href="#/game/${esc(g.id)}">العب الآن</a>
      </article>`).join("");

    let teacher = "";
    if (ov && ov.role === "teacher") {
      teacher = `
        <div class="section-title"><h2>نتائج الألعاب</h2><span class="small">${ov.students.length} لاعبًا</span></div>
        <div class="card">
          <table style="width:100%;border-collapse:collapse;font-size:15px">
            <thead><tr><th align="right">الطالب</th><th align="right">الصف</th><th align="right">مرات اللعب</th><th align="right">أفضل نسبة</th></tr></thead>
            <tbody>
              ${ov.students.map((s) => `<tr><td>${esc(s.name)}</td><td class="small">${esc(s.gradeName)}</td><td>${fmt(s.plays)}</td><td><b>${fmt(s.best)}%</b></td></tr>`).join("") || `<tr><td colspan="4" class="small">لا توجد نتائج بعد.</td></tr>`}
            </tbody>
          </table>
        </div>
        ${ov.games.length ? `<div class="card" style="margin-top:12px"><b>أكثر الألعاب لعبًا</b>
          <ul style="margin:8px 0 0">${ov.games.map((g) => `<li>${esc(g.title)} — ${fmt(g.plays)} مرة · متوسط ${fmt(g.avg)}%</li>`).join("")}</ul></div>` : ""}`;
    } else if (ov && ov.mine && ov.mine.length) {
      teacher = `
        <div class="section-title"><h2>آخر نتائجي</h2></div>
        <div class="card"><ul style="margin:0">${ov.mine.slice(0, 8).map((r) => `<li>${esc(r.title)} — <b>${fmt(r.score)}/${fmt(r.total)}</b></li>`).join("")}</ul></div>`;
    }

    el.innerHTML = `
      <div class="hero" style="margin-bottom:14px"><h1 style="margin:0">ألعاب تعليمية</h1>
        <p style="margin:6px 0 0">${fmt(data.total + 4)} لعبة: سرعة القدرات، تحدي الحساب، التوصيل، ترتيب الجمل، وكلمة اليوم والذاكرة وخمّن من الرمز ورتّب الحروف. نتيجتك تُحفظ في حسابك ويشاهدها المعلم.</p></div>
      ${user ? "" : `<div class="tip">العب الآن، وسجّل الدخول إذا أردت أن تُحفظ نتيجتك للمعلم.</div>`}
      <div class="grid">
        <article class="card" style="border:1px solid rgba(201,162,39,.55)">
          <div class="card-head"><span class="pill">لعبة يومية · كلمة</span></div>
          <h3 style="margin:8px 0">كلمة اليوم</h3>
          <p class="small" style="margin:0 0 10px">كلمة عربية من ٥ حروف، ٦ محاولات، ولوحة مفاتيح عربية بالألوان — كلمة جديدة كل ليلة.</p>
          <div class="small" style="margin-bottom:10px">٥ حروف · ٦ محاولات · كل يوم</div>
          <a class="btn lime" href="#/wordle">العب الآن</a>
        </article>
        <article class="card" style="border:1px solid rgba(201,162,39,.45)"><div class="card-head"><span class="pill">لعبة ذاكرة · رموز</span></div><h3 style="margin:8px 0">لعبة الذاكرة</h3><p class="small" style="margin:0 0 10px">اقلب البطاقات ووصل كل رمز بمثيله — ٦ أزواج من رموز المواد، بمحاولات ووقت.</p><div class="small" style="margin-bottom:10px">٦ أزواج · ١٢ بطاقة · بدون وقت محدد</div><a class="btn lime" href="#/memory">العب الآن</a></article>
        <article class="card" style="border:1px solid rgba(201,162,39,.45)"><div class="card-head"><span class="pill">لعبة رموز · صور</span></div><h3 style="margin:8px 0">خمّن من الرمز</h3><p class="small" style="margin:0 0 10px">١٢ رمزًا وصورة من المواد، واختار الكلمة الصح من أربع — بتعليل بعد كل إجابة.</p><div class="small" style="margin-bottom:10px">١٢ سؤالًا · بدون وقت · نتيجة تُحفظ</div><a class="btn lime" href="#/guess">العب الآن</a></article>
        <article class="card" style="border:1px solid rgba(201,162,39,.45)"><div class="card-head"><span class="pill">لعبة حروف · صور</span></div><h3 style="margin:8px 0">رتّب الحروف</h3><p class="small" style="margin:0 0 10px">صورة وحروف مبعثرة — رتّبها لتكوين الكلمة الصح من ١٢ كلمة.</p><div class="small" style="margin-bottom:10px">١٢ كلمة · بدون وقت · نتيجة تُحفظ</div><a class="btn lime" href="#/scramble">العب الآن</a></article>
        ${cards}</div>
      ${teacher}`;
  }

  function shell(g, bodyHtml) {
    app().innerHTML = `
      <a class="small" href="#/games">← رجوع للألعاب</a>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin:10px 0 6px">
        <h1 style="margin:0;font-size:26px">${esc(g.title)}</h1>
        <div class="pill" id="timer">⏱ ${fmt(g.seconds)}</div>
      </div>
      <div class="small" id="progress" style="margin-bottom:10px"></div>
      <div id="gamebody">${bodyHtml}</div>`;
  }

  async function play(id) {
    const el = app();
    el.innerHTML = `<p class="small">جارٍ تحضير اللعبة…</p>`;
    let data;
    try {
      data = await api("/games/" + id);
    } catch (e) {
      el.innerHTML = `<div class="err">${esc(e.message)}</div>`;
      return;
    }
    const g = data.game;
    const answers = [];
    let index = 0;
    let finished = false;
    const startedAt = Date.now();
    let timerId = null;
    let left = g.seconds;

    const setTimer = () => {
      const t = document.getElementById("timer");
      if (t) t.textContent = "⏱ " + left;
    };
    const stopTimer = () => { if (timerId) clearInterval(timerId); timerId = null; };
    const startTimer = () => {
      setTimer();
      timerId = setInterval(() => {
        left--;
        setTimer();
        if (left <= 0) {
          stopTimer();
          finish();
        }
      }, 1000);
    };

    async function finish() {
      if (finished) return;
      finished = true;
      stopTimer();
      const seconds = Math.min(g.seconds, Math.round((Date.now() - startedAt) / 1000));
      let res = null;
      let notSaved = "";
      try {
        res = await api(`/games/${g.id}/score`, { method: "POST", body: JSON.stringify({ answers, seconds }) });
      } catch (e) {
        notSaved = e.status === 401 ? "سجّل الدخول ليُحفظ نتيجتك للمعلم." : e.message;
      }
      const score = res ? res.result.score : null;
      const total = res ? res.result.total : answers.length;
      const pct = res && total ? Math.round((score / total) * 100) : null;
      beep(pct == null ? false : pct >= 50);
      app().innerHTML = `
        <a class="small" href="#/games">← كل الألعاب</a>
        <div class="card" style="margin-top:12px;text-align:center">
          <h1 style="margin:6px 0">${pct == null ? "انتهى الوقت" : (pct >= 80 ? "ممتاز! 🏆" : pct >= 50 ? "جيد جدًا 👏" : "حاول مرة أخرى 💪")}</h1>
          ${res ? `<div class="score" style="font-size:34px" dir="ltr">${fmt(score)} / ${fmt(total)}</div><div class="small">نسبة الإجابة الصحيحة: ${fmt(pct)}% · الزمن ${fmt(seconds)} ثانية</div>` : `<div class="small">${esc(notSaved)}</div>`}
          <div style="display:flex;gap:10px;justify-content:center;margin-top:14px;flex-wrap:wrap">
            <a class="btn lime" href="#/game/${esc(g.id)}">العب مرة أخرى</a>
            <a class="btn ghost" href="#/games">ألعاب أخرى</a>
            ${res ? "" : `<a class="btn ghost" href="#/login">تسجيل الدخول</a>`}
          </div>
        </div>
        ${res && res.detail && res.detail.some((d) => !d.ok) ? `<div class="card" style="margin-top:12px"><b>مراجعة</b>
          ${res.detail.filter((d) => !d.ok).map((d) => `<div style="margin-top:10px"><div class="qtext">${esc(d.q)}</div>
            ${d.correct != null ? `<div class="small">الصواب: ${esc(d.correct)}</div>` : ""}
            ${d.why ? `<div class="why">${esc(d.why)}</div>` : ""}</div>`).join("")}
        </div>` : ""}`;
    }

    // ===== محرّك الاختيار من متعدد =====
    function renderMcq() {
      const it = g.items[index];
      shell(g, `
        <div class="question">
          <div class="qtext">${index + 1}. ${esc(it.q)}</div>
          <div id="opts">
            ${it.options.map((o, oi) => `<div class="opt" data-oi="${oi}">${esc(o)}</div>`).join("")}
          </div>
        </div>`);
      document.getElementById("progress").textContent = `سؤال ${index + 1} من ${g.items.length}`;
      document.querySelectorAll("#opts .opt").forEach((node) => {
        node.addEventListener("click", () => {
          answers[index] = Number(node.dataset.oi);
          const it2 = g.items[index];
          const ok = answers[index] === undefined ? false : true;
          node.classList.add("sel");
          beep(true);
          index++;
          setTimeout(() => {
            if (index >= g.items.length) finish();
            else renderMcq();
          }, 160);
        });
      });
    }

    // ===== محرّك الإجابة الرقمية =====
    function renderMath() {
      const it = g.items[index];
      shell(g, `
        <div class="question">
          <div class="qtext" style="font-size:26px">${esc(it.q)} = ؟</div>
          <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap">
            <input id="mathin" inputmode="numeric" autocomplete="off" placeholder="اكتب الجواب"
              style="flex:1;min-width:160px;padding:12px;border-radius:12px;border:1px solid #ddd;font-size:20px;text-align:center" />
            <button class="btn lime" id="mathgo" type="button">التالي</button>
          </div>
          <div class="small" style="margin-top:8px">اكتب بالأرقام (٤٢ أو 42 كلاهما مقبول).</div>
        </div>`);
      document.getElementById("progress").textContent = `سؤال ${index + 1} من ${g.items.length}`;
      const input = document.getElementById("mathin");
      input.focus();
      const go = () => {
        answers[index] = input.value;
        beep(true);
        index++;
        if (index >= g.items.length) finish();
        else renderMath();
      };
      document.getElementById("mathgo").addEventListener("click", go);
      input.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); go(); } });
    }

    // ===== محرّك التوصيل =====
    function renderMatch() {
      let pickedLeft = null;
      const pairs = [];
      const usedLeft = new Set();
      const usedRight = new Set();
      shell(g, `
        <div class="small" style="margin-bottom:10px">اضغط كلمة من اليمين ثم مقابلها من اليسار.</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <div>${g.left.map((x) => `<div class="opt" data-side="l" data-k="${x.i}" style="margin-bottom:8px">${esc(x.text)}</div>`).join("")}</div>
          <div>${g.right.map((x) => `<div class="opt" data-side="r" data-k="${x.j}" style="margin-bottom:8px">${esc(x.text)}</div>`).join("")}</div>
        </div>
        <div style="margin-top:14px"><button class="btn lime" id="matchdone" type="button">أنهيت التوصيل</button></div>`);
      document.getElementById("progress").textContent = `وصّل ${g.count} أزواج`;
      const leftText = {};
      g.left.forEach((x) => { leftText[x.i] = x.text; });
      const rightText = {};
      g.right.forEach((x) => { rightText[x.j] = x.text; });
      document.querySelectorAll('.opt[data-side="l"]').forEach((node) => {
        node.addEventListener("click", () => {
          if (usedLeft.has(node.dataset.k)) return;
          document.querySelectorAll('.opt[data-side="l"]').forEach((n) => n.classList.remove("sel"));
          node.classList.add("sel");
          pickedLeft = node;
        });
      });
      document.querySelectorAll('.opt[data-side="r"]').forEach((node) => {
        node.addEventListener("click", () => {
          if (usedRight.has(node.dataset.k) || !pickedLeft) return;
          usedLeft.add(pickedLeft.dataset.k);
          usedRight.add(node.dataset.k);
          pickedLeft.classList.remove("sel");
          pickedLeft.classList.add("ok");
          node.classList.add("ok");
          pairs.push({ a: leftText[pickedLeft.dataset.k], b: rightText[node.dataset.k] });
          beep(true);
          pickedLeft = null;
          document.getElementById("progress").textContent = `وصّلت ${pairs.length} من ${g.count}`;
        });
      });
      document.getElementById("matchdone").addEventListener("click", () => {
        answers.length = 0;
        pairs.forEach((p) => answers.push(p));
        finish();
      });
    }

    // ===== محرّك الترتيب =====
    function renderOrder() {
      const it = g.items[index];
      const chosen = [];
      const draw = () => {
        const rest = it.words.filter((w) => !chosen.includes(w.i));
        document.getElementById("line").innerHTML = chosen.length
          ? chosen.map((wi, pos) => `<span class="pill" data-pos="${pos}" style="cursor:pointer;margin:0 4px 6px 0">${esc(it.words.find((w) => w.i === wi).text)} ✕</span>`).join("")
          : `<span class="small">اضغط الكلمات بالترتيب…</span>`;
        document.getElementById("pool").innerHTML = rest.map((w) => `<span class="pill" data-wi="${w.i}" style="cursor:pointer;margin:0 4px 6px 0">${esc(w.text)}</span>`).join("");
        document.querySelectorAll("#pool [data-wi]").forEach((n) => n.addEventListener("click", () => {
          chosen.push(Number(n.dataset.wi));
          beep(true);
          draw();
        }));
        document.querySelectorAll("#line [data-pos]").forEach((n) => n.addEventListener("click", () => {
          chosen.splice(Number(n.dataset.pos), 1);
          draw();
        }));
      };
      shell(g, `
        <div class="question">
          <div class="qtext">رتّب الكلمات لتكوّن جملة صحيحة:</div>
          <div id="line" style="min-height:44px;padding:10px;border:1px dashed #cbb46a;border-radius:12px;margin:10px 0"></div>
          <div id="pool" style="margin-bottom:12px"></div>
          <button class="btn lime" id="ordernext" type="button">${index + 1 === g.items.length ? "أنهِ اللعبة" : "التالي"}</button>
        </div>`);
      document.getElementById("progress").textContent = `جملة ${index + 1} من ${g.items.length}`;
      draw();
      document.getElementById("ordernext").addEventListener("click", () => {
        answers[index] = chosen.slice();
        index++;
        if (index >= g.items.length) finish();
        else renderOrder();
      });
    }

    startTimer();
    if (g.type === "mcq") renderMcq();
    else if (g.type === "math") renderMath();
    else if (g.type === "match") renderMatch();
    else if (g.type === "order") renderOrder();
    else app().innerHTML = `<div class="err">نوع اللعبة غير معروف.</div>`;
  }

  window.Games = { list, play };
})();
