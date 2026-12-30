// ===== صفحات الطالب والمعلم: تسجيل بكود، تقدّمي، طالبي =====
(function () {
  // أي مشغل صوت بيتسجل عندنا: صوت واحد بس في نفس الوقت
  function mkReg(a) {
    try { if (window.mkRegisterAudio) window.mkRegisterAudio(a); } catch (e) {}
    return a;
  }
  function h(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function fmtDate(iso) {
    if (!iso) return "";
    try {
      const d = new Date(iso);
      return d.toLocaleDateString("ar-EG", { day: "numeric", month: "short" });
    } catch (e) { return ""; }
  }
  const SUBJ_AR = { arabic: "اللغة العربية", math: "الرياضيات", science: "العلوم", islamic: "التربية الإسلامية", social: "الاجتماعيات", english: "الإنجليزية", computer: "الحاسب", art: "الفنون", qudurat: "القدرات" };

  // ---------- الدخول بحساب جوجل ----------
  async function googleReady() {
    try { const r = await fetch("/api/st/google/status", { credentials: "include" }); const d = await r.json(); return !!d.enabled; } catch (e) { return false; }
  }
  function googleBtnHtml() {
    return `<a class="btn st-google" href="/api/st/google/start" style="width:100%;margin-top:10px;display:flex;align-items:center;justify-content:center;gap:10px;background:#fff;color:#3c4043;border:1px solid #dadce0">
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.4 5.4 2.5 13.2l7.8 6.1C12.2 13.2 17.6 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-2.8-.4-4.1H24v8.4h12.5c-.3 2.1-1.6 5.2-4.6 7.3l7.1 5.5c4.2-3.9 7.1-9.6 7.1-17.1z"/><path fill="#FBBC05" d="M10.3 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.3.8-4.7l-7.8-6.1C.9 16.3 0 20 0 24s.9 7.7 2.5 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.2 0 11.4-2 15.2-5.5l-7.1-5.5c-2 1.4-4.7 2.4-8.1 2.4-6.4 0-11.8-3.7-13.7-9.1l-7.8 6.1C6.4 42.6 14.6 48 24 48z"/></svg>
      <span>الدخول بحساب Google</span></a>`;
  }
  async function googleFinishPage() {
    const app = document.getElementById("app");
    let grades = [];
    try { const cat = await getCatalog(); grades = cat.grades || []; } catch (e) {}
    app.innerHTML = `<h1>خطوة أخيرة</h1>
      <p class="small">دخلت بحساب Google. اختار صفّك وسنّك عشان نعرض لك المحتوى المناسب.</p>
      <form class="box st-form" id="gfin">
        <label>الصف</label>
        <select name="grade" required><option value="">اختر الصف</option>
          ${grades.map((g) => `<option value="${h(g.id)}">${h(g.name)}</option>`).join("")}</select>
        <label>السن</label>
        <input name="age" type="number" inputmode="numeric" required min="4" max="99" placeholder="مثال: ١٢" />
        <div id="gferr"></div>
        <p><button class="btn lime" type="submit" style="width:100%">حفظ ومتابعة</button></p>
      </form>`;
    document.getElementById("gfin").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const f = ev.target; const err = document.getElementById("gferr"); err.innerHTML = "";
      try {
        const r = await fetch("/api/st/google/finish", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ grade: f.grade.value, age: f.age.value }) });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "خطأ");
        ME = await (await fetch("/api/st/me", { credentials: "include" })).json().then((x) => x.user || ME);
        await boot();
        location.hash = "#/progress";
      } catch (e) { err.innerHTML = `<div class="err">${h(e.message)}</div>`; }
    });
  }

  // ---------- تسجيل جديد ----------
  async function signupPage() {
    const app = document.getElementById("app");
    let grades = [];
    try {
      const cat = await getCatalog();
      grades = cat.grades || [];
    } catch (e) {}
    app.innerHTML = `
      <div class="st-switch" role="tablist" aria-label="دخول أو حساب جديد">
        <a href="#/login" role="tab" aria-selected="false">تسجيل الدخول</a>
        <a class="on" href="#/register" role="tab" aria-selected="true">حساب جديد</a>
      </div>
      <h1>حساب طالب جديد</h1>
      <p class="small">اسمك وصفّك وكلمة سر. تدخل بعدها باسمك وكلمة السر من أي جهاز — دون بريد ولا تفعيل.</p>
      <form class="box st-form" id="stsignup">
        <label>الاسم</label>
        <input name="name" required minlength="3" placeholder="مثال: أحمد محمد" />
        <label>الصف</label>
        <select name="grade" required>
          <option value="">اختر الصف</option>
          ${grades.map((g) => `<option value="${h(g.id)}">${h(g.name)}</option>`).join("")}
        </select>
        <label>السن</label>
        <input name="age" type="number" inputmode="numeric" required min="4" max="99" placeholder="مثال: ١٢" />
        <label>كلمة السر</label>
        <input name="password" type="password" required minlength="4" autocomplete="new-password" placeholder="٤ حروف أو أرقام على الأقل" />
        <div id="sterr"></div>
        <p><button class="btn lime" type="submit" style="width:100%">إنشاء الحساب</button></p>
        <div id="gwrap"></div>
        <p class="small">هل لديك حساب؟ <a href="#/login">تسجيل الدخول</a></p>
      </form>`;
    googleReady().then((ok) => { const w = document.getElementById("gwrap"); if (w && ok) w.innerHTML = `<p class="small" style="text-align:center;margin:6px 0">أو</p>` + googleBtnHtml(); });
    document.getElementById("stsignup").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const f = ev.target;
      const err = document.getElementById("sterr");
      err.innerHTML = "";
      try {
        const res = await api("/st/signup", {
          method: "POST",
          body: JSON.stringify({ name: f.name.value, grade: f.grade.value, age: f.age.value, password: f.password.value })
        });
        ME = res.user;
        await boot();
        showCodeCard(res.code, res.user.name);
      } catch (e) {
        err.innerHTML = `<div class="err">${h(e.message)}</div>`;
      }
    });
  }

  function showCodeCard(code, name) {
    const app = document.getElementById("app");
    app.innerHTML = `
      <div class="card st-code-card">
        <h1>أهلًا ${h(name)}</h1>
        <p class="small">تم إنشاء حسابك. اسم الدخول الخاص بك هو: <b>${h(name)}</b> — تذكّره مع كلمة السر.</p>
        <div class="st-code" id="stcode">${h(name)}</div>
        <p class="small">تسجيل الدخول: الاسم السابق مع كلمة السر التي اخترتها.</p>
        <div class="st-actions">
          <a class="btn lime" href="#/progress">ابدأ وتابع تقدّمك</a>
          <a class="btn ghost" href="#/">الرئيسية</a>
        </div>
      </div>`;
  }

  // ---------- دخول ----------
  async function loginPageV2() {
    const app = document.getElementById("app");
    app.innerHTML = `
      <div class="st-switch" role="tablist" aria-label="دخول أو حساب جديد">
        <a class="on" href="#/login" role="tab" aria-selected="true">تسجيل الدخول</a>
        <a href="#/register" role="tab" aria-selected="false">حساب جديد</a>
      </div>
      <h1>تسجيل الدخول</h1>
      <form class="box st-form" id="stlogin">
        <label>الاسم</label>
        <input name="who" required autocomplete="username" placeholder="اسمك كما سجّلت" />
        <label>كلمة السر</label>
        <input name="password" type="password" required autocomplete="current-password" />
        <div id="lerr"></div>
        <p><button class="btn" type="submit" style="width:100%">دخول</button></p>
        <p class="small" style="margin:14px 0 6px">ليس لديك حساب بعد؟ لا حاجة إلى بريد إلكتروني ولا تفعيل — سجّل باسمك في أقل من دقيقة.</p>
      </form>
      <a class="btn lime st-big-new" href="#/register">إنشاء حساب جديد</a><div id="gwrap2"></div>`;
    googleReady().then((ok) => { const w = document.getElementById("gwrap2"); if (w && ok) w.innerHTML = `<p class="small" style="text-align:center;margin:10px 0 4px">أو</p>` + googleBtnHtml(); });
    document.getElementById("stlogin").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const f = ev.target;
      const err = document.getElementById("lerr");
      err.innerHTML = "";
      try {
        const res = await api("/st/signin", {
          method: "POST",
          body: JSON.stringify({ who: f.who.value, password: f.password.value })
        });
        ME = res.user;
        await boot();
        location.hash = ME.role === "teacher" ? "#/students" : "#/progress";
      } catch (e) {
        err.innerHTML = `<div class="err">${h(e.message)}</div>`;
      }
    });
  }

  // ---------- تقدّمي ----------
  async function progressPage() {
    const app = document.getElementById("app");
    if (!ME) {
      app.innerHTML = `<div class="card"><h2>يجب تسجيل الدخول أولًا</h2><p class="small">تقدّمك ودرجاتك بتتحفظ على حسابك.</p><a class="btn" href="#/login">تسجيل الدخول</a> <a class="btn ghost" href="#/register">حساب جديد</a></div>`;
      return;
    }
    app.innerHTML = `<p class="small">جارٍ تحميل تقدّمك…</p>`;
    let d;
    try { d = await api("/st/me"); } catch (e) {
      app.innerHTML = `<div class="err">${h(e.message)}</div>`;
      return;
    }
    const s = d.stats || {};
    const subjectRows = Object.keys(d.bySubject || {}).map((k) => `<li><span>${h(SUBJ_AR[k] || k)}</span><b>${d.bySubject[k]}</b></li>`).join("");
    app.innerHTML = `
      <h1>تقدّمي</h1>
      <div class="st-hero">
        <div class="st-hero-name">
          <b>${h(d.user.name)}</b>
          <span class="small">كود الطالب: <b class="st-code-inline">${h(d.code || "—")}</b></span>
        </div>
        <div class="st-points"><b>${d.points}</b><span>نقطة</span></div>
      </div>
      <div class="st-stats">
        <div class="st-stat"><b>${s.lessons || 0}</b><span>درس خلصته</span></div>
        <div class="st-stat"><b>${s.attempts || 0}</b><span>تدريب</span></div>
        <div class="st-stat"><b>${s.avg == null ? "—" : s.avg + "%"}</b><span>متوسط درجاتك</span></div>
      </div>
      ${subjectRows ? `<div class="card"><h2>دروسك حسب المادة</h2><ul class="st-list">${subjectRows}</ul></div>` : ""}
      <div class="card">
        <div class="section-title"><h2>آخر دروسك</h2><a class="small" href="#/grades">ذاكر درس جديد ←</a></div>
        ${d.lessons.length ? `<ul class="st-list">${d.lessons.slice(0, 12).map((l) => `<li><a href="#/lesson/${h(l.id)}">${h(l.title)}</a><span class="small">${h(fmtDate(l.at))}</span></li>`).join("")}</ul>` : `<p class="small">لم تحدد أي درس أكملته بعد. افتح درسًا من «المواد والصفوف» واضغط «خلصت الدرس» في آخره.</p>`}
      </div>
      <div class="card">
        <div class="section-title"><h2>آخر تدريباتك</h2><a class="small" href="#/quizzes">تدريب جديد ←</a></div>
        ${d.attempts.length ? `<ul class="st-list">${d.attempts.slice(0, 12).map((a) => `<li><a href="#/attempt/${h(a.id)}">${h(a.quizTitle)}</a><b class="st-score">${a.score}/${a.total}</b></li>`).join("")}</ul>` : `<p class="small">لم تؤدِّ أي تدريب بعد. ابدأ تدريبًا قصيرًا وستجد نتيجتك هنا.</p>`}
      </div>
      <div class="st-actions">
        <a class="btn ghost" href="#/leaderboard">لوحة المتصدرين</a>
        <a class="btn ghost" href="#/hifz">تحفيظ القرآن</a>
      </div>
      <p class="st-logout"><a class="btn ghost" href="#/logout">تسجيل الخروج</a></p>`;
  }

  // ---------- المعلم: طالبي ----------
  async function teacherStudentsPage() {
    const app = document.getElementById("app");
    if (!ME || ME.role !== "teacher") {
      app.innerHTML = `<div class="card"><h2>هذه الصفحة للمعلم</h2><a class="btn" href="#/login">تسجيل الدخول</a></div>`;
      return;
    }
    app.innerHTML = `<p class="small">جارٍ تحميل الطالب…</p>`;
    let d;
    try { d = await api("/st/teacher/students"); } catch (e) {
      app.innerHTML = `<div class="err">${h(e.message)}</div>`;
      return;
    }
    const rows = d.students || [];
    app.innerHTML = `
      <h1>طالبي</h1>
      <p class="small">${d.count} طالبًا — الدرجات والتقدّم بيتحدّثوا لوحدهم مع كل تدريب وكل درس بيخلصه.</p>
      <p class="st-logout"><a class="btn ghost" href="#/logout">تسجيل الخروج</a></p>
      ${rows.length ? `<div class="st-table">
        <div class="st-tr st-th"><span>الطالب</span><span>الصف</span><span>دروس</span><span>تدريبات</span><span>متوسط</span><span>نقاط</span></div>
        ${rows.map((s) => `<a class="st-tr" href="#/student/${h(s.id)}">
          <span class="st-name">${h(s.name)}${s.code ? `<i class="st-mini-code">${h(s.code)}</i>` : ""}</span>
          <span>${h(s.gradeName || "")}</span>
          <span>${s.lessons}</span>
          <span>${s.attempts}</span>
          <span>${s.avg == null ? "—" : s.avg + "%"}</span>
          <span class="st-score">${s.points}</span>
        </a>`).join("")}
      </div>` : `<div class="card"><p class="small">لا يوجد طلاب مسجلون بعد. أرسل لهم رابط المنصة ليسجلوا حساباتهم.</p></div>`}`;
  }

  // ---------- المعلم: طالب واحد ----------
  async function studentDetailPage(id) {
    const app = document.getElementById("app");
    if (!ME || ME.role !== "teacher") {
      app.innerHTML = `<div class="card"><h2>هذه الصفحة للمعلم</h2><a class="btn" href="#/login">تسجيل الدخول</a></div>`;
      return;
    }
    app.innerHTML = `<p class="small">جارٍ التحميل…</p>`;
    let d;
    try { d = await api("/st/teacher/student/" + encodeURIComponent(id)); } catch (e) {
      app.innerHTML = `<div class="err">${h(e.message)}</div>`;
      return;
    }
    const st = d.student, s = d.stats;
    app.innerHTML = `
      <a class="small" href="#/students">← كل الطالب</a>
      <h1>${h(st.name)}</h1>
      <p class="small">${h(st.gradeName || "")} · كود الطالب: <b>${h(st.code || "—")}</b></p>
      <div class="st-stats">
        <div class="st-stat"><b>${s.lessons}</b><span>درس</span></div>
        <div class="st-stat"><b>${s.attempts}</b><span>تدريب</span></div>
        <div class="st-stat"><b>${s.avg == null ? "—" : s.avg + "%"}</b><span>المتوسط</span></div>
        <div class="st-stat"><b>${s.points}</b><span>نقطة</span></div>
      </div>
      <div class="card"><h2>الدروس التي أكملها</h2>
        ${d.lessons.length ? `<ul class="st-list">${d.lessons.map((l) => `<li><a href="#/lesson/${h(l.id)}">${h(l.title)}</a><span class="small">${h(fmtDate(l.at))}</span></li>`).join("")}</ul>` : `<p class="small">لم يحدد أي درس بعد.</p>`}
      </div>
      <div class="card"><h2>التدريبات ودرجاتها</h2>
        ${d.attempts.length ? `<ul class="st-list">${d.attempts.map((a) => `<li><span>${h(a.quizTitle)}</span><b class="st-score">${a.score}/${a.total}</b></li>`).join("")}</ul>` : `<p class="small">لم يؤدِّ أي تدريب بعد.</p>`}
      </div>`;
  }

  // ---------- زر «خلصت الدرس» داخل صفحة الدرس ----------
  function injectLessonDone() {
    const hash = location.hash || "";
    const m = hash.match(/^#\/lesson\/([\w-]+)/);
    if (!m || !ME || ME.role === "teacher") return;
    const app = document.getElementById("app");
    if (!app || document.getElementById("stLessonDone")) return;
    const id = m[1];
    const box = document.createElement("div");
    box.id = "stLessonDone";
    box.className = "st-lesson-done";
    box.innerHTML = `<button class="btn lime" type="button" id="stDoneBtn">علّم الدرس كمكتمل ✓</button><span class="small">بيتحفظ في تقدّمك على حسابك.</span>`;
    const target = app.querySelector(".lesson-body, .lesson, .card") || app;
    target.insertAdjacentElement("afterbegin", box);
    const btn = box.querySelector("#stDoneBtn");
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      btn.textContent = "بيتحفظ…";
      try {
        await api("/st/lesson-done", { method: "POST", body: JSON.stringify({ lessonId: id }) });
        btn.textContent = "الدرس محفوظ في تقدّمك ✓";
        btn.classList.remove("lime");
        btn.classList.add("ghost");
      } catch (e) {
        btn.disabled = false;
        btn.textContent = "حاول مرة أخرى";
      }
    });
  }

  // ---------- تقرير ولي الأمر ----------
  async function reportPage(parts) {
    const app = document.getElementById("app");
    const code = parts[1] || "";
    app.innerHTML = `<p class="small">جارٍ تحضير التقرير…</p>`;
    let d;
    try { d = await api("/st/report/" + encodeURIComponent(code)); } catch (e) {
      app.innerHTML = `<div class="card"><h2>التقرير غير متاح</h2><p class="small">${h(e.message)}</p><a class="btn" href="#/">الرئيسية</a></div>`;
      return;
    }
    const w = d.week || {}, t = d.totals || {};
    const msg = [
      "تقرير أسبوعي — منصة مشكاة",
      "الطالب: " + d.student.name + " (" + d.student.grade + ")",
      "دروس خلّصها هذا الأسبوع: " + w.lessons,
      "تدريبات عملها: " + w.attempts + (w.avg == null ? "" : " — متوسط الدرجات " + w.avg + "%"),
      "نقاط الأسبوع: " + w.points,
      "إجمالي الدروس على المنصة: " + t.lessons + " · سور محفوظة: " + t.hifz + " من ١١٤",
      "https://mishkat.mishkat-edu.workers.dev/#/report/" + code
    ].join("\n");
    app.innerHTML = `
      <h1>تقرير ولي الأمر</h1>
      <p class="small">آخر ٧ أيام — ${h(d.student.name)} · ${h(d.student.grade)}</p>
      <div class="st-stats">
        <div class="st-stat"><b>${w.lessons}</b><span>درسًا</span></div>
        <div class="st-stat"><b>${w.attempts}</b><span>تدريبًا</span></div>
        <div class="st-stat"><b>${w.avg == null ? "—" : w.avg + "%"}</b><span>المتوسط</span></div>
      </div>
      <div class="card">
        <h2>ملخّص الأسبوع</h2>
        <ul class="st-list">
          <li><span>نقاط الأسبوع</span><b class="st-score">${w.points}</b></li>
          <li><span>إجمالي الدروس المكتملة</span><b>${t.lessons}</b></li>
          <li><span>سور محفوظة</span><b>${t.hifz} / ١١٤</b></li>
        </ul>
      </div>
      ${d.recentQuizzes.length ? `<div class="card"><h2>آخر التدريبات</h2><ul class="st-list">${d.recentQuizzes.map((q) => `<li><span>${h(q.title)}</span><b class="st-score">${q.score}/${q.total}</b></li>`).join("")}</ul></div>` : ""}
      ${d.recentLessons.length ? `<div class="card"><h2>آخر الدروس</h2><ul class="st-list">${d.recentLessons.map((l) => `<li><span>${h(l.title)}</span><span class="small">${h(fmtDate(l.at))}</span></li>`).join("")}</ul></div>` : ""}
      <div class="st-actions">
        <button class="btn lime" type="button" id="copyRep">انسخ التقرير لواتساب</button>
        <a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">إرسال في واتساب</a>
      </div>
      <p class="small" id="copyOk"></p>`;
    const b = document.getElementById("copyRep");
    if (b) b.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(msg);
        document.getElementById("copyOk").textContent = "اتنسخ ✓ الصقه في واتساب";
      } catch (e) {
        document.getElementById("copyOk").textContent = "تعذّر النسخ — استخدم زرار واتساب.";
      }
    });
  }

  // ---------- تحفيظ القرآن ----------
  async function hifzPage() {
    const app = document.getElementById("app");
    if (!ME) {
      app.innerHTML = `<div class="card"><h2>يجب تسجيل الدخول أولًا</h2><p class="small">تحفيظك بيتحفظ على حسابك.</p><a class="btn" href="#/login">تسجيل الدخول</a> <a class="btn ghost" href="#/register">حساب جديد</a></div>`;
      return;
    }
    app.innerHTML = `<p class="small">جارٍ تحميل سور القرآن…</p>`;
    let q, hz;
    try { q = await getQuran(); } catch (e) { app.innerHTML = `<div class="err">${h(e.message)}</div>`; return; }
    try { hz = await api("/st/hifz"); } catch (e) { hz = { surahs: [], count: 0 }; }
    const done = new Set(hz.surahs || []);
    const surahs = q.surahs || [];
    const pct = Math.round((done.size / 114) * 100);
    app.innerHTML = `
      <h1>تحفيظ القرآن</h1>
      <p class="small">حدد السور التي حفظتها، وسيُحفظ تقدمك في حسابك.</p>
      <div class="st-hifz-bar"><div class="st-hifz-fill" style="width:${pct}%"></div></div>
      <p class="small"><b id="hzCount">${done.size}</b> من ١١٤ سورة — <span id="hzPct">${pct}</span>%</p>
      <div class="st-hifz-grid">
        ${surahs.map((s) => `<button type="button" class="st-hifz-item${done.has(s.n) ? " on" : ""}" data-n="${s.n}"><span class="st-hifz-n">${s.n}</span><span class="st-hifz-t">${h(s.name || "")}</span></button>`).join("")}
      </div>
      <p class="st-logout"><a class="btn ghost" href="#/logout">تسجيل الخروج</a></p>`;
    app.querySelectorAll(".st-hifz-item").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const n = Number(btn.dataset.n);
        const turnOn = !btn.classList.contains("on");
        btn.classList.toggle("on", turnOn);
        try {
          const res = await api("/st/hifz", { method: "POST", body: JSON.stringify({ surah: n, done: turnOn }) });
          const c = document.getElementById("hzCount");
          if (c) c.textContent = res.count;
          const fill = app.querySelector(".st-hifz-fill");
          const pct2 = Math.round((res.count / 114) * 100);
          if (fill) fill.style.width = pct2 + "%";
          const pe = document.getElementById("hzPct");
          if (pe) pe.textContent = pct2;
        } catch (e) {
          btn.classList.toggle("on", !turnOn);
        }
      });
    });
  }

  // ---------- المتصدرين والتحديات ----------
  async function leaderboardPage() {
    const app = document.getElementById("app");
    app.innerHTML = `<p class="small">جارٍ تحميل المتصدرين…</p>`;
    let d, ch, qs;
    try { d = await api("/st/leaderboard"); } catch (e) { app.innerHTML = `<div class="err">${h(e.message)}</div>`; return; }
    try { ch = ME ? await api("/st/challenges") : { incoming: [], outgoing: [] }; } catch (e) { ch = { incoming: [], outgoing: [] }; }
    try { qs = (await api("/quizzes")).quizzes || []; } catch (e) { qs = []; }
    const top = d.top || [];
    const medal = (r) => (r === 1 ? "\u{1F947}" : r === 2 ? "\u{1F948}" : r === 3 ? "\u{1F949}" : r);
    const podium = top.slice(0, 3);
    const rest = top.slice(3, 10);
    const maxPts = top.length ? Math.max.apply(null, top.map((x) => x.points)) : 1;
    const myPts = (top.find((x) => ME && x.id === ME.id) || {}).points || 0;
    const myPct = maxPts ? Math.round((myPts / maxPts) * 100) : 0;
    const order = [1, 0, 2]; // الثاني - الأول - الثالث
    app.innerHTML = `
      <h1>لوحة المتصدرين</h1>
      <p class="small">النقاط: ١٠ لكل إجابة صحيحة و٥ لكل درس يُنجز. تُحدَّث تلقائيًا.</p>
      ${top.length ? `
      <section class="lb-hero">
        <div class="lb-glow"></div>
        <div class="lb-podium">
          ${order.filter((i) => podium[i]).map((i) => {
            const s = podium[i];
            const place = s.rank;
            return `<div class="lb-pod lb-pod-${place}">
              <div class="lb-pod-av">${avatarHTML(s.avatar, place === 1 ? 74 : 60, s.name)}${place === 1 ? '<span class="lb-crown">◆</span>' : ""}</div>
              <b class="lb-pod-n">${h(s.name)}</b>
              <span class="lb-pod-p">${s.points} نقطة</span>
              <div class="lb-pod-base"><span>${place}</span></div>
            </div>`;
          }).join("")}
        </div>
        ${ME && ME.role !== "teacher" ? `<div class="lb-me">
          <div class="lb-me-ring" style="--p:${myPct}"><b>${d.myRank ? d.myRank : "—"}</b><span>ترتيبي</span></div>
          <div class="lb-me-t"><b>${myPts} نقطة</b><span>${d.myRank ? "أنت في المركز " + d.myRank + " من " + top.length : "لم تُسجَّل نقاطك بعد — ابدأ تدريبًا"}</span></div>
        </div>` : ""}
      </section>

      ${rest.length ? `<section class="lb-chart">
        <div class="lb-chart-h"><b>أفضل عشرة</b><span>بالنقاط</span></div>
        ${rest.map((s) => `<div class="lb-bar-row">
          <span class="lb-bar-rank">${s.rank}</span>
          <div class="lb-bar-t"><b>${h(s.name)}</b><div class="lb-bar"><i style="width:${Math.max(6, Math.round((s.points / maxPts) * 100))}%"></i></div></div>
          <span class="lb-bar-p">${s.points}</span>
        </div>`).join("")}
      </section>` : ""}
      ` : `<div class="card"><p class="small">لم تُسجَّل نقاط بعد. تظهر لوحة المتصدرين بعد أول تدريب وأول درس يُنجز.</p></div>`}
      ${ME && ME.role !== "teacher" ? `
      <div class="card">
        <h2>تحدَّ صاحبك</h2>
        <p class="small">اختر تدريبًا أنجزته، واكتب اسم صديقك، وسيصله التحدي بنتيجتك.</p>
        <form class="st-form" id="chform">
          <label>اسم صاحبك</label>
          <input name="code" placeholder="اسم صديقك كما يظهر في المنصة" required />
          <label>التدريب</label>
          <select name="quizId" required>
            <option value="">اختر تدريبًا</option>
            ${qs.slice(0, 60).map((q) => `<option value="${h(q.id)}">${h(q.title)}</option>`).join("")}
          </select>
          <div id="cherr"></div>
          <p><button class="btn lime" type="submit" style="width:100%">أرسل التحدي</button></p>
        </form>
      </div>
      ${(ch.incoming.length || ch.outgoing.length) ? `<div class="card"><h2>التحديات</h2>
        <ul class="st-list">
          ${ch.incoming.map((c) => `<li><span>${h(c.other)} تحدّاك في «${h(c.quizTitle)}» — نتيجته ${c.fromScore}/${c.fromTotal}${c.myScore == null ? "" : ` · نتيجتك ${c.myScore}/${c.myTotal}`}</span><a class="btn ghost" href="#/quiz/${h(c.quizId)}">${c.myScore == null ? "خُد التحدي" : "أعد"}</a></li>`).join("")}
          ${ch.outgoing.map((c) => `<li><span>تحدّيت ${h(c.other)} في «${h(c.quizTitle)}» — نتيجتك ${c.fromScore}/${c.fromTotal}${c.myScore == null ? "" : ` · نتيجته ${c.myScore}/${c.myTotal}`}</span><span class="small">${h(fmtDate(c.at))}</span></li>`).join("")}
        </ul></div>` : ""}` : ""}
      <p class="st-logout"><a class="btn ghost" href="#/logout">تسجيل الخروج</a></p>`;
    const form = document.getElementById("chform");
    if (form) form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const f = ev.target;
      try {
        const res = await api("/st/challenge", { method: "POST", body: JSON.stringify({ code: f.code.value, quizId: f.quizId.value }) });
        (document.getElementById("cherr") || {}).innerHTML = `<div class="ok-msg">تم إرسال التحدي إلى ${h(res.to)} ✓</div>`;
      } catch (e) {
        (document.getElementById("cherr") || {}).innerHTML = `<div class="err">${h(e.message)}</div>`;
      }
    });
  }

  // ---------- تغيير كلمة السر ----------
  async function passwordPage() {
    const app = document.getElementById("app");
    if (!ME) {
      app.innerHTML = `<div class="card"><h2>يجب تسجيل الدخول أولًا</h2><a class="btn" href="#/login">تسجيل الدخول</a></div>`;
      return;
    }
    app.innerHTML = `
      <h1>تغيير كلمة السر</h1>
      <p class="small">كلمة المرور الخاصة بك على المنصة.</p>
      <form class="box st-form" id="stpwd">
        <label>كلمة السر الجديدة</label>
        <input name="password" type="password" required minlength="6" autocomplete="new-password" />
        <div id="pwderr"></div>
        <p><button class="btn lime" type="submit" style="width:100%">حفظ</button></p>
      </form>
      <p class="st-logout"><a class="btn ghost" href="#/logout">تسجيل الخروج</a></p>`;
    document.getElementById("stpwd").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const f = ev.target;
      try {
        await api("/st/password", { method: "POST", body: JSON.stringify({ password: f.password.value }) });
        (document.getElementById("pwderr") || {}).innerHTML = `<div class="ok-msg">تم تغيير كلمة السر ✓</div>`;
      } catch (e) {
        (document.getElementById("pwderr") || {}).innerHTML = `<div class="err">${h(e.message)}</div>`;
      }
    });
  }

  // ---------- تسجيل الخروج ----------
  async function logoutPage() {
    try { await api("/logout", { method: "POST" }); } catch (e) {}
    ME = null;
    try { await boot(); } catch (e) {}
    location.hash = "#/";
  }

  // ---------- الإعدادات: كل حاجة في مكان واحد ----------
  function stMuted() { return localStorage.getItem("mk_muted") === "1"; }
  function stAdhanOff() { return localStorage.getItem("mk_adhan_off") === "1"; }
  function stAutoNextOn() { return localStorage.getItem("mk_auto_next") !== "0"; }
  function settingsPage() {
    const app = document.getElementById("app") || document.body;
    const muted = stMuted();
    const adhanOff = stAdhanOff();
    const me = typeof ME !== "undefined" ? ME : null;
    app.innerHTML = `
      <h1>الإعدادات</h1>
      <p class="small">جميع إعدادات المنصة على جهازك: الصوت، والأذان، والتثبيت، والحساب.</p>

      <div class="st-set">
        <div class="st-set-row">
          <div class="st-set-txt"><b>أصوات المنصة</b><span>أصوات الأزرار والتنبيهات داخل المنصة</span></div>
          <button class="st-set-btn ${muted ? "" : "on"}" id="setSound" type="button">${muted ? "متوقفة" : "مفعّلة"}</button>
        </div>
        <div class="st-set-row">
          <div class="st-set-txt"><b>أصوات المنصة</b><span>تجربة الأصوات: دوسة، تنبيه، سحب</span></div>
          <button class="st-set-btn" id="setDemo" type="button">تجربة</button>
        </div>
        <div class="st-set-row">
          <div class="st-set-txt"><b>الأذان</b><span>يُؤذَّن في وقته وفق توقيت جهازك، وتظهر فقاعة صغيرة باسم الصلاة مع زر إسكات</span></div>
          <button class="st-set-btn ${adhanOff ? "" : "on"}" id="setAdhan" type="button">${adhanOff ? "متوقف" : "مفعّل"}</button>
        </div>
        <div class="st-set-row">
          <div class="st-set-txt"><b>التشغيل التلقائي للمسارات</b><span>عند انتهاء السورة يبدأ التي بعدها تلقائيًا، وعند انتهاء جزء من القصة يبدأ الجزء التالي، ويستمر بلا توقف</span></div>
          <button class="st-set-btn ${stAutoNextOn() ? "on" : ""}" id="setAutoNext" type="button">${stAutoNextOn() ? "مفعّل" : "متوقف"}</button>
        </div>
        <div class="st-set-row">
          <div class="st-set-txt"><b>تثبيت المنصة على الجهاز</b><span>تُفتح من الشاشة الرئيسية كتطبيق</span></div>
          <button class="st-set-btn" id="setInstall" type="button">تثبيت</button>
        </div>
      </div>

      <h2 style="margin-top:22px">الحساب</h2>
      <div class="st-set">
        ${me ? `
        <div class="st-set-row">
          <div class="st-set-txt"><b>${h(me.name)}</b><span>${me.role === "teacher" ? "معلم" : "طالب"}${me.code ? " · رقمك " + h(me.code) : ""}</span></div>
          <a class="st-set-btn" href="#/password">كلمة السر</a>
        </div>
        <div class="st-set-row">
          <div class="st-set-txt"><b>تسجيل الخروج</b><span>تبقى مسجلًا للدخول على هذا الجهاز حتى تسجل الخروج بنفسك</span></div>
          <a class="st-set-btn" href="#/logout">خروج</a>
        </div>` : `
        <div class="st-set-row">
          <div class="st-set-txt"><b>تسجيل الدخول أو إنشاء حساب</b><span>حساب الطالب برقم الطالب، ويُحفظ تقدمك</span></div>
          <a class="st-set-btn on" href="#/login">دخول</a>
        </div>`}
      </div>

      <h2 style="margin-top:22px">عن المنصة</h2>
      <div class="st-set">
        <div class="st-set-row">
          <div class="st-set-txt"><b>مشكاة</b><span>منصة تعليمية — إدارة أ/ حمادة جمعة</span></div>
          <a class="st-set-btn" href="#/">الرئيسية</a>
        </div>
      </div>`;

    const sb = document.getElementById("setSound");
    if (sb) sb.addEventListener("click", function () {
      const isMuted = stMuted();
      localStorage.setItem("mk_muted", isMuted ? "0" : "1");
      const now = !isMuted;
      sb.textContent = now ? "متوقفة" : "مفعّلة";
      sb.classList.toggle("on", !now);
      if (typeof Sound !== "undefined" && Sound.tap) Sound.tap();
    });
    const db = document.getElementById("setDemo");
    if (db) db.addEventListener("click", function () {
      if (typeof Sound === "undefined") return;
      Sound.tap();
      setTimeout(function () { Sound.send(); }, 420);
      setTimeout(function () { Sound.whoosh(); }, 1000);
    });
    const ab = document.getElementById("setAdhan");
    if (ab) ab.addEventListener("click", function () {
      const off = stAdhanOff();
      if (off) localStorage.removeItem("mk_adhan_off"); else localStorage.setItem("mk_adhan_off", "1");
      ab.textContent = off ? "مفعّل" : "متوقف";
      ab.classList.toggle("on", off);
      if (off) prUnlock();
    });
    const an = document.getElementById("setAutoNext");
    if (an) an.addEventListener("click", function () {
      const on = stAutoNextOn();
      if (on) localStorage.setItem("mk_auto_next", "0"); else localStorage.removeItem("mk_auto_next");
      an.textContent = on ? "متوقف" : "مفعّل";
      an.classList.toggle("on", !on);
      if (typeof Sound !== "undefined") Sound.tap();
    });
    const ib = document.getElementById("setInstall");
    if (ib) ib.addEventListener("click", function () {
      const real = document.getElementById("installBtn");
      if (real && !real.hidden) { real.click(); return; }
      ib.textContent = "افتحها من قائمة المتصفح";
      const tip = document.createElement("p");
      tip.className = "small";
      tip.textContent = "على الآيفون: زر المشاركة في سفاري ← «إضافة إلى الشاشة الرئيسية». وعلى أندرويد: قائمة كروم ← «تثبيت التطبيق».";
      ib.parentNode.parentNode.appendChild(tip);
    });
  }



  // ---------- صوت التفسير والتوحيد (ملفات سلمى) ----------
  var tfAudio = null, tfBtn = null, tfQueue = [], tfIdx = 0;
  function tfStop() {
    if (tfAudio) { try { tfAudio.pause(); } catch (e) {} }
    tfAudio = null; tfQueue = []; tfIdx = 0;
    if (tfBtn) { tfBtn.classList.remove("playing"); tfBtn.querySelector("span").textContent = "اسمع بصوت المنصة"; }
  }
  function tfParts(prefix) {
    return (voiceKeys || []).filter(function (k) { return k.indexOf(prefix) === 0; }).sort();
  }
  function tfPlayNext() {
    if (tfIdx >= tfQueue.length) { tfStop(); return; }
    tfAudio = mkReg(new Audio("/audio/voice/" + tfQueue[tfIdx] + ".mp3"));
    tfIdx++;
    tfAudio.addEventListener("ended", tfPlayNext);
    tfAudio.play().catch(function () { tfStop(); });
  }
  async function injectTafsirVoice() {
    var hash = location.hash || "";
    var mt = hash.match(/^#\/tafsir\/(\d+)/);
    var mw = hash.match(/^#\/tawhid\/(\d+)/);
    if (!mt && !mw) return;
    await loadVoiceKeys();
    var host = null, parts = [];
    if (mt) {
      var n = parseInt(mt[1], 10);
      var pad = ("000" + n).slice(-3);
      parts = tfParts("tafsir-" + pad + "-");
      host = document.getElementById("tfList");
      if (!parts.length && n === 1) parts = tfParts("tafsir-001-");
    } else {
      var c = parseInt(mw[1], 10);
      var pad2 = ("000" + c).slice(-3);
      parts = tfParts("tawhid-" + pad2);
      host = document.querySelector("#app article.hx-h");
      if (host) host = host.parentNode;
    }
    if (!host || !parts.length || document.getElementById("tfVoice")) return;
    var bar = document.createElement("div");
    bar.id = "tfVoice";
    bar.className = "tf-voice";
    bar.innerHTML = '<button class="btn lime tf-voice-btn" type="button"><span>اسمع بصوت المنصة</span></button><span class="small">' + (parts.length > 1 ? parts.length + " أجزاء" : "") + "</span>";
    host.insertBefore(bar, host.firstChild);
    var btn = bar.querySelector(".tf-voice-btn");
    btn.addEventListener("click", function () {
      if (tfBtn === btn && tfAudio) { tfStop(); return; }
      tfStop();
      tfBtn = btn;
      tfQueue = parts.slice();
      tfIdx = 0;
      btn.classList.add("playing");
      btn.querySelector("span").textContent = "إيقاف";
      tfPlayNext();
    });
  }

  // ---------- المحادثات: طلب وقبول/رفض ----------
  function dmTime(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString("ar-EG", { hour: "numeric", minute: "2-digit", day: "numeric", month: "short" });
    } catch (e) { return ""; }
  }
  function dmAvatar(name) { return h((name || "؟").trim().slice(0, 1)); }

  async function messagesPage(parts) {
    const app = document.getElementById("app");
    if (!ME) {
      app.innerHTML = `<div class="card"><h2>يجب تسجيل الدخول أولًا</h2><p class="small">المحادثات بين الأعضاء تتطلب حسابًا.</p><a class="btn" href="#/login">تسجيل الدخول</a> <a class="btn ghost" href="#/register">حساب جديد</a></div>`;
      return;
    }
    if (parts && parts[1]) return dmThreadPage(parts[1]);

    app.innerHTML = `<div class="ig-wrap">
      <aside class="ig-side">
        <div class="ig-side-head"><b>الرسائل</b>
          <div class="ig-search"><input id="dmSearch" type="search" placeholder="ابحث عن زميل بالاسم" autocomplete="off" /></div>
          <div class="ig-stories" id="dmStories"></div>
        </div>
        <div class="ig-list"><p class="small" id="dmLoad" style="padding:14px">جارٍ التحميل…</p><div id="dmBody"></div></div>
      </aside>
      <section class="ig-main"><div class="ig-empty">اختار محادثة من القائمة، أو ابدأ محادثة جديدة من البحث.<br><span style="font-size:12px">لا تصل أي رسالة إلا بعد موافقة صاحبها.</span></div></section>
    </div>`;
    let data;
    try {
      const r = await fetch("/api/st/dm", { credentials: "include" });
      data = await r.json();
      if (!r.ok) throw new Error(data.error || "خطأ");
    } catch (e) {
      (document.getElementById("dmBody") || {}).innerHTML = `<div class="err">${h(e.message)}</div>`;
      return;
    }
    const ld = document.getElementById("dmLoad"); if (ld) ld.remove();
    const body = document.getElementById("dmBody");
    const reqs = data.requests || [];
    const contacts = data.contacts || [];
    const sent = data.sent || [];
    const un = contacts.reduce((a, c) => a + (c.unread || 0), 0);
    const setN = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setN("dmUnread", un); setN("dmReqN", reqs.length); setN("dmFriends", contacts.length);
    body.innerHTML = `
      ${reqs.length ? `<h2>طلبات تنتظر موافقتك</h2><div class="dm-reqs">${reqs.map((r) => `
        <div class="dm-req">
          <div class="dm-av">${dmAvatar(r.peer.name)}</div>
          <div class="dm-req-t"><b>${h(r.peer.name)}</b><span>يرغب في التواصل معك</span></div>
          <div class="dm-req-a">
            <button class="st-set-btn on" data-accept="${h(r.contactId)}" type="button">قبول</button>
            <button class="st-set-btn" data-decline="${h(r.contactId)}" type="button">رفض</button>
          </div>
        </div>`).join("")}</div>` : ""}

      <h2 style="margin-top:18px">محادثاتي</h2>
      ${contacts.length ? `<div class="st-set">${contacts.map((c) => `
        <a class="dm-row" href="#/messages/${h(c.peer.id)}">
          <div class="dm-av">${dmAvatar(c.peer.name)}</div>
          <div class="dm-row-t"><b>${h(c.peer.name)}${c.peer.role === "teacher" ? " · معلم" : ""}</b><span>${h((c.last && c.last.body) || "ابدأ المحادثة")}</span></div>
          ${c.unread ? `<span class="dm-badge">${c.unread}</span>` : ""}
        </a>`).join("")}</div>` : `<p class="small">لا توجد محادثات مقبولة بعد.</p>`}

      ${sent.length ? `<h2 style="margin-top:18px">طلبات أرسلتها</h2><div class="st-set">${sent.map((c) => `
        <div class="dm-row"><div class="dm-av">${dmAvatar(c.peer.name)}</div>
          <div class="dm-row-t"><b>${h(c.peer.name)}</b><span>بانتظار موافقته</span></div></div>`).join("")}</div>` : ""}

      <div id="dmResults" class="dm-results"></div>`;

    body.querySelectorAll("[data-accept]").forEach((b) => b.addEventListener("click", () => dmRespond(b.getAttribute("data-accept"), "accept")));
    body.querySelectorAll("[data-decline]").forEach((b) => b.addEventListener("click", () => dmRespond(b.getAttribute("data-decline"), "decline")));
    const q = document.getElementById("dmSearch");
    let tmr = null;
    q.addEventListener("input", () => {
      clearTimeout(tmr);
      const v = q.value.trim();
      if (v.length < 2) { (document.getElementById("dmResults") || {}).innerHTML = ""; return; }
      tmr = setTimeout(async () => {
        try {
          const r = await fetch("/api/st/dm/search?q=" + encodeURIComponent(v), { credentials: "include" });
          const d = await r.json();
          const box = document.getElementById("dmResults");
          if (box) box.classList.toggle("on", (d.results || []).length > 0);
          box.innerHTML = (d.results || []).length
            ? d.results.map((u) => `<div class="dm-res"><div class="dm-av">${dmAvatar(u.name)}</div>
                <div class="dm-row-t"><b>${h(u.name)}</b><span>${u.role === "teacher" ? "معلم" : "طالب"}</span></div>
                <button class="st-set-btn" data-ask="${h(u.id)}" type="button">طلب محادثة</button></div>`).join("")
            : `<p class="small">لا توجد نتائج.</p>`;
          box.querySelectorAll("[data-ask]").forEach((b) => b.addEventListener("click", () => dmRequest(b.getAttribute("data-ask"), b)));
        } catch (e) {}
      }, 350);
    });
  }

  async function dmRespond(contactId, action) {
    try {
      const r = await fetch("/api/st/dm/respond", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ contactId, action }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "خطأ");
      messagesPage();
    } catch (e) { alert(e.message); }
  }
  async function dmRequest(peerId, btn) {
    try {
      if (btn) { btn.disabled = true; btn.textContent = "…"; }
      const r = await fetch("/api/st/dm/request", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ peerId }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "خطأ");
      if (btn) btn.textContent = d.status === "accepted" ? "المحادثة مفتوحة ✓" : "الطلب اتبعت ✓";
      if (d.status === "accepted") setTimeout(() => { location.hash = "#/messages/" + peerId; }, 700);
    } catch (e) { alert(e.message); if (btn) { btn.disabled = false; btn.textContent = "طلب محادثة"; } }
  }

  async function frRequest(peerId, btn) {
    try {
      if (btn) { btn.disabled = true; btn.textContent = "…"; }
      const r = await fetch("/api/st/friends/request", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ peerId }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "تعذر إرسال الطلب");
      if (btn) btn.textContent = d.status === "accepted" ? "صديق ✓" : "تم الإرسال ✓";
    } catch (e) { alert(e.message); if (btn) { btn.disabled = false; btn.textContent = "صداقة +"; } }
  }

  async function dmThreadPage(peerId) {
    const app = document.getElementById("app");
    app.innerHTML = `<a class="small" href="#/messages">← كل المحادثات</a><h1 id="dmPeer">…</h1><div id="dmMsgs" class="dm-thread"></div>
      <form class="dm-send" id="dmForm"><input id="dmInput" type="text" placeholder="اكتب رسالتك" maxlength="1000" autocomplete="off" /><button class="btn lime" type="submit">إرسال</button></form>`;
    let lastCount = 0;
    async function load() {
      try {
        const r = await fetch("/api/st/dm/thread/" + encodeURIComponent(peerId), { credentials: "include" });
        const d = await r.json();
        if (!r.ok) {
          (document.getElementById("dmMsgs") || {}).innerHTML = `<div class="card"><p class="small">${h(d.error || "المحادثة غير مفتوحة")}</p><a class="btn" href="#/messages">العودة إلى المحادثات</a></div>`;
          const f = document.getElementById("dmForm"); if (f) f.remove();
          return;
        }
        const peerEl = document.getElementById("dmPeer");
        if (peerEl && d.peer) peerEl.textContent = d.peer.name;
        const msgs = d.messages || [];
        if (msgs.length !== lastCount) {
          lastCount = msgs.length;
          const box = document.getElementById("dmMsgs");
          box.innerHTML = msgs.length ? msgs.map((m) => `<div class="dm-b ${m.mine ? "mine" : ""}">${m.mine ? "" : `<button class="dm-rep" type="button" data-rep="${h(m.id)}" aria-label="إبلاغ">\u2691</button>`}${h(m.body)}<span>${dmTime(m.at)}</span></div>`).join("") : `<p class="small">ابدأ المحادثة — أول رسالة بتفتح المحادثة.</p>`;
          box.scrollTop = box.scrollHeight;
          box.querySelectorAll("[data-rep]").forEach((b) => b.addEventListener("click", async function () {
            if (!confirm("تبلّغ المعلم عن الرسالة دي؟")) return;
            try {
              const rr = await fetch("/api/st/dm/report", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ messageId: b.getAttribute("data-rep"), reason: "إبلاغ من الطالب" }) });
              const dd = await rr.json();
              alert(dd.message || dd.error || "تم");
            } catch (e) { alert("تعذر الإبلاغ"); }
          }));
        }
      } catch (e) {}
    }
    await load();
    const form = document.getElementById("dmForm");
    if (form) form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const inp = document.getElementById("dmInput");
      const body = inp.value.trim();
      if (!body) return;
      inp.value = "";
      try {
        const r = await fetch("/api/st/dm/send", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ peerId, body }) });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "خطأ");
        lastCount = 0;
        await load();
      } catch (e) { alert(e.message); }
    });
    const iv = setInterval(load, 6000);
    window.addEventListener("hashchange", function once() { clearInterval(iv); window.removeEventListener("hashchange", once); });
  }


  // ---------- صور الأعضاء (أفاتار مشكاة) ----------
  // كل الصور من هوية المنصة: زخارف وماسكوت وإشارات دراسية، وبإطار ذهبي ودائرة.
  var AVATARS = [
    { id: "lamp", ic: "quran", bg: "#8A6D1F", t: "المشكاة" },
    { id: "book", ic: "book", bg: "#1f4d3a", t: "الكتاب" },
    { id: "star", ic: "star", bg: "#7a4b12", t: "النجمة" },
    { id: "cap", ic: "cap", bg: "#2b3d6b", t: "التخرج" },
    { id: "medal", ic: "check", bg: "#5c3a1e", t: "الإتقان" },
    { id: "chart", ic: "chart", bg: "#14524a", t: "التقدّم" },
    { id: "flask", ic: "flask", bg: "#3d2f6b", t: "العلوم" },
    { id: "calc", ic: "calc", bg: "#6b2f2f", t: "الرياضيات" },
    { id: "globe", ic: "globe", bg: "#1d4a6b", t: "الجغرافيا" },
    { id: "pen", ic: "pen", bg: "#5a4a17", t: "القلم" },
    { id: "mosque", ic: "mosque", bg: "#1f5148", t: "المسجد" },
    { id: "palette", ic: "palette", bg: "#6b2f52", t: "الفنون" },
    { id: "pad", ic: "pad", bg: "#33406b", t: "اللعب" },
    { id: "present", ic: "present", bg: "#4a3a1f", t: "العروض" },
    { id: "code", ic: "code", bg: "#22333f", t: "البرمجة" },
    { id: "note", ic: "note", bg: "#4d3a2b", t: "المذكرات" },
    { id: "shelf", ic: "shelf", bg: "#3f2f22", t: "المكتبة" },
    { id: "bot", ic: "bot", bg: "#2d3a52", t: "مشكاة" },
    { id: "kids", ic: "kids", bg: "#6b4520", t: "الصغار" },
    { id: "send", ic: "send", bg: "#1f4a5c", t: "الرسائل" },
    { id: "logo-gold", logo: 1, bg: "#141210", t: "شعار مشكاة" },
    { id: "logo-green", logo: 1, bg: "#12463a", t: "مشكاة الأخضر" },
    { id: "logo-navy", logo: 1, bg: "#1b2a4a", t: "مشكاة الكحلي" },
    { id: "logo-brown", logo: 1, bg: "#3b2a18", t: "مشكاة البني" }
  ];
  function avatarById(id) {
    for (var i = 0; i < AVATARS.length; i++) if (AVATARS[i].id === id) return AVATARS[i];
    return null;
  }
  function avatarHTML(id, size, name) {
    var a = avatarById(id);
    var px = size || 44;
    if (!a) {
      var ch = (name || "؟").trim().slice(0, 1);
      return '<span class="mk-av mk-av-empty" style="width:' + px + "px;height:" + px + 'px;font-size:' + Math.round(px * 0.42) + 'px">' + h(ch) + "</span>";
    }
    var inner = a.logo
      ? '<img src="/logo.jpg" alt="" />'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ((typeof ICONS !== "undefined" && ICONS[a.ic]) ? ICONS[a.ic].replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "") : "") + "</svg>";
    return '<span class="mk-av" style="width:' + px + "px;height:" + px + "px;background:" + a.bg + '">' + inner + "</span>";
  }

  async function frRespond(id, action) {
    try {
      const r = await fetch("/api/st/friends/respond", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, action }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "تعذر التنفيذ");
      profilePage();
    } catch (e) { alert(e.message); }
  }

  // ---------- حسابي ----------
  async function profilePage() {
    const app = document.getElementById("app");
    if (!ME) {
      app.innerHTML = `<div class="card"><h2>يجب تسجيل الدخول أولًا</h2><p class="small">يعرض حسابك صورتك وإنجازاتك ورسائلك.</p><a class="btn" href="#/login">تسجيل الدخول</a> <a class="btn ghost" href="#/register">حساب جديد</a></div>`;
      return;
    }
    app.innerHTML = `<p class="small">جارٍ تحميل الحساب…</p>`;
    let d;
    try {
      const r = await fetch("/api/st/profile", { credentials: "include" });
      d = await r.json();
      if (!r.ok) throw new Error(d.error || "خطأ");
    } catch (e) {
      app.innerHTML = `<div class="err">${h(e.message)}</div>`;
      return;
    }
    const u = d.user || {};
    const ac = d.achievements || {};
    const friends = d.friends || [];
    app.innerHTML = `
      <section class="pf-cover">
        <div class="pf-cover-glow"></div>
        <div class="pf-head">
        <button class="pf-av-btn" id="pfAv" type="button" aria-label="تغيير الصورة">${avatarHTML(u.avatar, 96, u.name)}<span class="pf-av-edit">تغيير</span></button>
        <h1 class="pf-name">${h(u.name)}</h1>
        <p class="small">${u.role === "teacher" ? "معلم المنصة" : "طالب"}${u.gradeName ? " · " + h(u.gradeName) : ""}</p>
        <div class="pf-points">${d.points || 0} نقطة</div>
        </div>
      </section>

      <div class="pf-stats">
        <div class="pf-stat"><b>${ac.lessons || 0}</b><span>درس</span></div>
        <div class="pf-stat"><b>${ac.quizzes || 0}</b><span>تدريب</span></div>
        <div class="pf-stat"><b>${ac.avg == null ? "—" : ac.avg + "%"}</b><span>متوسط الدرجات</span></div>
        <div class="pf-stat"><b>${ac.hifz || 0}</b><span>سورة محفوظة</span></div>
        <div class="pf-stat"><b>${ac.friends || 0}</b><span>صديق</span></div>
        <div class="pf-stat"><b>${ac.unread || 0}</b><span>رسالة جديدة</span></div>
      </div>

      ${(d.friendRequests || []).length ? `<h2 style="margin-top:20px">طلبات صداقة</h2>
      <div class="dm-reqs">${(d.friendRequests || []).map((f) => `
        <div class="dm-req">${avatarHTML(f.peer.avatar, 38, f.peer.name)}
          <div class="dm-req-t"><b>${h(f.peer.name)}</b><span>يرغب في صداقتك</span></div>
          <div class="dm-req-a">
            <button class="st-set-btn on" data-facc="${h(f.id)}" type="button">قبول</button>
            <button class="st-set-btn" data-fdec="${h(f.id)}" type="button">رفض</button>
          </div>
        </div>`).join("")}</div>` : ""}

      <h2 style="margin-top:20px">أصدقائي</h2>
      ${friends.length ? `<div class="st-set">${friends.map((f) => `
        <a class="dm-row" href="#/messages/${h(f.id)}">${avatarHTML(f.avatar, 38, f.name)}
          <div class="dm-row-t"><b>${h(f.name)}</b><span>${f.role === "teacher" ? "معلم" : "صديق"}</span></div>
        </a>`).join("")}</div>` : `<p class="small">لا يوجد أصدقاء بعد. أرسل طلب محادثة من صفحة «المحادثات».</p>`}

      <div class="pf-links">
        <a class="btn" href="#/messages">الرسائل${ac.pendingRequests ? " (" + ac.pendingRequests + " طلب)" : ""}</a>
        <a class="btn ghost" href="#/progress">تقدّمي</a>
        <a class="btn ghost" href="#/hifz">تحفيظي</a>
        <a class="btn ghost" href="#/settings">الإعدادات</a>
        <button class="btn ghost" id="pfReport" type="button">رابط تقرير ولي الأمر</button>
      </div>
      <div id="pfReportBox"></div>

      <div id="pfPicker" class="pf-picker" hidden>
        <h2>اختر صورتك</h2>
        <p class="small">جميع الصور من هوية مشكاة، دائرية بإطار ذهبي.</p>
        <div class="pf-grid">${AVATARS.map((a) => `<button class="pf-pick" type="button" data-av="${a.id}" title="${h(a.t)}">${avatarHTML(a.id, 64, u.name)}</button>`).join("")}</div>
      </div>`;

    app.querySelectorAll("[data-facc]").forEach((b) => b.addEventListener("click", () => frRespond(b.getAttribute("data-facc"), "accept")));
    app.querySelectorAll("[data-fdec]").forEach((b) => b.addEventListener("click", () => frRespond(b.getAttribute("data-fdec"), "decline")));
    const rp = document.getElementById("pfReport");
    if (rp) rp.addEventListener("click", async function () {
      const box = document.getElementById("pfReportBox");
      box.innerHTML = `<p class="small">جارٍ إنشاء الرابط…</p>`;
      try {
        const r = await fetch("/api/st/report-link", { credentials: "include" });
        const res = await r.json();
        if (!r.ok) throw new Error(res.error || "تعذر إنشاء الرابط");
        const full = location.origin + "/" + res.path;
        box.innerHTML = `<div class="st-set" style="padding:12px"><p class="small">رابط خاص لولي الأمر — من يملكه يرى التقرير الأسبوعي فقط.</p>
          <input class="dm-search" id="pfReportUrl" readonly value="${h(full)}" />
          <p><button class="btn" id="pfCopy" type="button">نسخ الرابط</button></p></div>`;
        const cp = document.getElementById("pfCopy");
        if (cp) cp.addEventListener("click", function () {
          const inp = document.getElementById("pfReportUrl");
          inp.select();
          try { document.execCommand("copy"); cp.textContent = "تم النسخ"; } catch (e) {}
          if (navigator.clipboard) navigator.clipboard.writeText(inp.value).catch(function () {});
        });
      } catch (e) { box.innerHTML = `<div class="err">${h(e.message)}</div>`; }
    });
    const btn = document.getElementById("pfAv");
    const picker = document.getElementById("pfPicker");
    if (btn) btn.addEventListener("click", () => { picker.hidden = !picker.hidden; if (!picker.hidden) picker.scrollIntoView({ behavior: "smooth", block: "start" }); });
    picker.querySelectorAll("[data-av]").forEach((b) => b.addEventListener("click", async () => {
      const id = b.getAttribute("data-av");
      try {
        const r = await fetch("/api/st/avatar", { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ avatar: id }) });
        const res = await r.json();
        if (!r.ok) throw new Error(res.error || "خطأ");
        if (ME) ME.avatar = id;
        picker.hidden = true;
        profilePage();
      } catch (e) { alert(e.message); }
    }));
  }


  // ---------- دليل الأعضاء ----------
  async function membersPage() {
    const app = document.getElementById("app");
    if (!ME) {
      app.innerHTML = `<div class="card"><h2>يجب تسجيل الدخول أولًا</h2><p class="small">دليل الأعضاء متاح لأعضاء المنصة المسجلين.</p><a class="btn" href="#/login">تسجيل الدخول</a></div>`;
      return;
    }
    app.innerHTML = `<section class="pf-hero"><h1>الأعضاء</h1><p>جميع أعضاء المنصة — اضغط على أي عضو لبدء محادثة.</p>
      <div class="pf-hero-stats"><span><b id="mbCount">…</b> عضو</span></div></section>
      <input class="dm-search" id="mbQ" type="search" placeholder="ابحث باسم العضو" style="margin-top:12px" />
      <div class="mb-grid" id="mbGrid"></div>`;
    async function load(q) {
      try {
        const r = await fetch("/api/st/members" + (q ? "?q=" + encodeURIComponent(q) : ""), { credentials: "include" });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "تعذر تحميل الأعضاء");
        const list = d.members || [];
        const cnt = document.getElementById("mbCount");
        if (cnt) cnt.textContent = d.count || 0;
        const grid = document.getElementById("mbGrid");
        grid.innerHTML = list.length ? list.map((m) => `<div class="mb-card">
            <button class="mb-main" type="button" data-id="${h(m.id)}" title="طلب محادثة">
              ${avatarHTML(m.avatar, 56, m.name)}
              <b>${h(m.name)}</b>
              <span>${m.role === "teacher" ? "معلم" : "طالب"}</span>
            </button>
            <button class="mb-fr" type="button" data-fr="${h(m.id)}">صداقة +</button>
          </div>`).join("") : `<p class="small">لا توجد نتائج.</p>`;
        grid.querySelectorAll("[data-id]").forEach((b) => b.addEventListener("click", () => dmRequest(b.getAttribute("data-id"), b)));
        grid.querySelectorAll("[data-fr]").forEach((b) => b.addEventListener("click", () => frRequest(b.getAttribute("data-fr"), b)));
      } catch (e) {
        (document.getElementById("mbGrid") || {}).innerHTML = `<div class="err">${h(e.message)}</div>`;
      }
    }
    await load("");
    const q = document.getElementById("mbQ");
    let t = null;
    q.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => load(q.value.trim()), 350); });
  }


  // ---------- سجل التسجيلات (للمعلم) ----------
  async function registrationsPage() {
    const app = document.getElementById("app");
    if (!ME || ME.role !== "teacher") {
      app.innerHTML = `<div class="card"><h2>هذه الصفحة للمعلم</h2><a class="btn" href="#/login">تسجيل الدخول</a></div>`;
      return;
    }
    app.innerHTML = `<h1>التسجيلات الجديدة</h1><p class="small">كل من سجّل في المنصة، الأحدث أولًا.</p><p class="small" id="rgMsg">جارٍ التحميل…</p><div id="rgBody"></div>`;
    let d;
    try {
      const r = await fetch("/api/st/teacher/registrations", { credentials: "include" });
      d = await r.json();
      if (!r.ok) throw new Error(d.error || "تعذر التحميل");
    } catch (e) {
      (document.getElementById("rgMsg") || {}).innerHTML = `<span class="err">${h(e.message)}</span>`;
      return;
    }
    const list = d.list || [];
    const lastSeen = (() => { try { return localStorage.getItem("mk_reg_seen") || ""; } catch (e) { return ""; } })();
    const fresh = lastSeen ? list.filter((u) => u.at > lastSeen) : [];
    const msg = document.getElementById("rgMsg");
    msg.textContent = fresh.length ? "أعضاء جدد منذ آخر زيارة: " + fresh.length : "لا يوجد أعضاء جدد منذ آخر زيارة.";
    (document.getElementById("rgBody") || {}).innerHTML = list.length ? `<div class="st-set">${list.map((u) => `
      <div class="dm-row">
        <div class="dm-av">${h((u.name || "؟").trim().slice(0, 1))}</div>
        <div class="dm-row-t"><b>${h(u.name)}${fresh.some((f) => f.id === u.id) ? ' <span class="dm-badge">جديد</span>' : ""}</b>
          <span>${u.role === "teacher" ? "معلم" : "طالب"}${u.gradeName ? " · " + h(u.gradeName) : ""} · ${h(dmTime(u.at))}</span></div>
      </div>`).join("")}</div>` : `<p class="small">لا توجد تسجيلات بعد.</p>`;
    try { localStorage.setItem("mk_reg_seen", new Date().toISOString()); } catch (e) {}
  }


  // ---------- قصص من القرآن ----------
  function qisasList() { return (window.QISAS || []); }
  function qisasPage(parts) {
    const app = document.getElementById("app");
    const list = qisasList();
    if (!list.length) {
      app.innerHTML = `<div class="card"><p class="small">جارٍ تحميل القصص…</p></div>`;
      return;
    }
    if (parts && parts[1]) {
      const st = list.find((x) => x.id === parts[1]);
      if (!st) {
        app.innerHTML = `<div class="card"><h2>القصة غير موجودة</h2><a class="btn" href="#/qisas">كل القصص</a></div>`;
        return;
      }
      const idx = list.indexOf(st);
      const qsParts = ((window.QISAS_AUDIO || {})[st.id] || []).slice();
      const audioBox = qsParts.length ? `
        <div class="qs-audio">
          <button class="qs-listen" id="qsListen" type="button">${ico("sound")}<span>اسمع بصوت المنصة</span></button>
          <span class="qs-audio-hint" id="qsHint">القصة كاملة بصوت المنصة</span>
        </div>` : "";
      app.innerHTML = `
        <a class="small" href="#/qisas">← قصص من القرآن</a>
        <section class="pg-hero" style="margin-top:10px">
          <div class="pg-hero-mark">${ico("quran")}</div>
          <div class="pg-hero-t"><h1>${h(st.t)}</h1><p>${h(st.refs)}</p></div>
        </section>
        ${audioBox}
        <article class="qs-body">${st.p.map((x) => `<p>${h(x)}</p>`).join("")}</article>
        <div class="qs-lesson"><b>الدرس المستفاد</b><span>${h(st.l)}</span></div>
        <div class="qnav" style="margin-top:16px">
          ${idx > 0 ? `<a class="btn ghost" href="#/qisas/${h(list[idx - 1].id)}">← ${h(list[idx - 1].t)}</a>` : `<span></span>`}
          ${idx < list.length - 1 ? `<a class="btn ghost" href="#/qisas/${h(list[idx + 1].id)}">${h(list[idx + 1].t)} ←</a>` : `<span></span>`}
        </div>`;
      const lb = document.getElementById("qsListen");
      const QPX = window.__QP;
      if (lb && qsParts.length && QPX) {
        window.__QSA = { id: st.id, i: 0, parts: qsParts };
        const hint = document.getElementById("qsHint");
        const paint = () => {
          const on = !QPX.el.paused && (QPX.key || "") === "qisas:" + st.id;
          lb.innerHTML = ico(on ? "pause" : "play") + "<span>" + (on ? "إيقاف مؤقت" : "اسمع بصوت المنصة") + "</span>";
          lb.classList.toggle("on", on);
        };
        lb.addEventListener("click", () => {
          const key = "qisas:" + st.id;
          if ((QPX.key || "") === key && !QPX.el.paused) { QPX.el.pause(); paint(); return; }
          if ((QPX.key || "") !== key) {
            window.__QSA.i = 0;
            QPX.openTrack(key, qsParts[0], "قصة " + st.t, "منصة مشكاة", "#/qisas/" + st.id);
          }
          const pr = QPX.el.play();
          if (pr && pr.catch) pr.catch(() => {});
          paint();
        });
        QPX.sub(paint);
        if (window.__QSA_AUTOSTART === st.id) {
          window.__QSA_AUTOSTART = null;
          QPX.openTrack("qisas:" + st.id, qsParts[0], "قصة " + st.t, "منصة مشكاة", "#/qisas/" + st.id);
          const pr0 = QPX.el.play();
          if (pr0 && pr0.catch) pr0.catch(() => {});
          paint();
        }
        if (!window.__QSABOUND) {
          window.__QSABOUND = true;
          QPX.el.addEventListener("ended", () => {
            const q = window.__QSA;
            if (!q || !q.parts || (QPX.key || "") !== "qisas:" + q.id) return;
            if (q.i + 1 < q.parts.length) {
              q.i += 1;
              QPX.el.src = q.parts[q.i];
              QPX.el.load();
              const pr = QPX.el.play();
              if (pr && pr.catch) pr.catch(() => {});
            } else if (typeof window.__AUTO_NEXT === "function" && window.__AUTO_NEXT()) {
              const list = qisasList();
              const at = list.findIndex((x) => x.id === q.id);
              const nx = at >= 0 ? list[at + 1] : null;
              if (nx && ((window.QISAS_AUDIO || {})[nx.id] || []).length) {
                window.__QSA_AUTOSTART = nx.id;
                location.hash = "#/qisas/" + nx.id;
              }
            }
          });
        }
      }
      return;
    }
    app.innerHTML = `
      ${pgHero("قصص من القرآن", "قصص الأنبياء والصالحين كما جاءت في القرآن الكريم، مصاغة بأسلوب ميسر مع بيان الدرس المستفاد.", "quran")}
      <div class="qs-grid">${list.map((st) => `
        <a class="sec-tile note-tile qs-tile${(((window.QISAS_AUDIO || {})[st.id] || []).length) ? " has-audio" : ""}" href="#/qisas/${h(st.id)}">
          <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
          <strong>${h(st.t)}</strong>
          <small>${(((window.QISAS_AUDIO || {})[st.id] || []).length) ? "صوت · قصة" : "قصة"}</small>
        </a>`).join("")}</div>
      <p class="small">هذه القصص صياغة تعليمية مستندة إلى آيات القرآن الكريم، ولا تُغني عن الرجوع إلى كتب التفسير المعتمدة.</p>`;
  }


  // ---------- مسار القدرات: تأسيس ← تدريب ← مراجعة ← اختبار ----------
  async function pathPage() {
    const app = document.getElementById("app");
    let lessons = [], banks = [], me = null;
    try {
      const d = await api("/lessons");
      lessons = (d.lessons || []).filter((l) => l.subject === "qudurat");
    } catch (e) {}
    try {
      const q = await api("/quizzes");
      banks = (q.quizzes || []).filter((x) => x.subject === "qudurat");
    } catch (e) {}
    if (typeof ME !== "undefined" && ME) { try { me = await api("/st/me"); } catch (e) {} }
    const done = new Set(((me && me.lessons) || []).map((l) => l.id));
    const doneQ = lessons.filter((l) => done.has(l.id)).length;
    const pct = lessons.length ? Math.round((doneQ / lessons.length) * 100) : 0;
    const totalQ = banks.reduce((n, b) => n + (b.count || 0), 0);
    const stages = [
      { n: "١", t: "التأسيس", d: "دروس الشرح من الصفر: المفاهيم والقواعد والأمثلة المحلولة.", href: "#/qudurat", cta: "ابدأ التأسيس", ok: pct >= 60 },
      { n: "٢", t: "التدريب", d: "بنوك أسئلة على كل نوع، بتصحيح فوري وتعليل لكل إجابة.", href: "#/qudurat", cta: "ادخل التدريبات", ok: false },
      { n: "٣", t: "المراجعة", d: "ملخصات ومذكرات مركزة قبل الاختبار.", href: "#/library", cta: "راجع", ok: false },
      { n: "٤", t: "الاختبار", d: "محاكاة كاملة بنمط الاختبار الحقيقي لتقيس جاهزيتك.", href: "#/qudurat", cta: "اختبر نفسك", ok: false }
    ];
    app.innerHTML = `
      ${pgHero("مسار القدرات", "خطة من أربع مراحل: تأسيس، ثم تدريب، ثم مراجعة، ثم اختبار — مع متابعة تقدّمك في كل مرحلة.", "star")}
      <div class="st-set" style="padding:14px">
        <div class="pf-stat" style="border:0;background:none;text-align:start;padding:0">
          <b style="font-size:22px">${doneQ} / ${lessons.length}</b><span>درس تأسيس أنجزته${lessons.length ? " · " + pct + "%" : ""}</span>
        </div>
        <div class="lb-bar" style="margin-top:8px"><i style="width:${pct}%"></i></div>
        <p class="small" style="margin:10px 0 0">${banks.length} بنك تدريب و${totalQ} سؤالًا في القدرات.</p>
      </div>
      <div class="path-list">
        ${stages.map((s) => `<a class="path-card ${s.ok ? "ok" : ""}" href="${s.href}">
          <span class="path-n">${s.n}</span>
          <span class="path-t"><b>${h(s.t)}</b><small>${h(s.d)}</small></span>
          <span class="path-go">${h(s.cta)}</span>
        </a>`).join("")}
      </div>`;
  }


  window.MK_ROUTES = window.MK_ROUTES || {};
  window.MK_ROUTES.logout = logoutPage;
  window.MK_ROUTES.password = passwordPage;
  window.MK_ROUTES.leaderboard = leaderboardPage;
  window.MK_ROUTES.challenges = leaderboardPage;
  window.MK_ROUTES.hifz = hifzPage;
  window.MK_ROUTES.report = reportPage;
  window.MK_ROUTES.register = signupPage;
  window.MK_ROUTES.login = loginPageV2;
  window.MK_ROUTES["google-finish"] = googleFinishPage;
  window.MK_ROUTES.progress = progressPage;
  window.MK_ROUTES.settings = settingsPage;
  window.MK_ROUTES.messages = messagesPage;
  window.MK_ROUTES.profile = profilePage;
  window.MK_ROUTES.members = membersPage;
  window.MK_ROUTES.qisas = qisasPage;
  window.MK_ROUTES.path = pathPage;
  window.MK_ROUTES.registrations = registrationsPage;
  window.MK_ROUTES.students = teacherStudentsPage;
  window.MK_ROUTES.student = (parts) => studentDetailPage(parts[1]);
  // ---------- مواقيت الصلاة والأذان ----------
  var PR_NAMES = { Fajr: "الفجر", Sunrise: "الشروق", Dhuhr: "الظهر", Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" };
  var PR_ORDER = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  var prState = { data: null, timer: null, audio: null };
  function prCoords() {
    try {
      const v = JSON.parse(localStorage.getItem("mk_geo") || "null");
      if (v && isFinite(v.lat) && isFinite(v.lng)) return v;
    } catch (e) {}
    return { lat: 24.7136, lng: 46.6753, city: "الرياض" };
  }
  function prMinutes(hhmm) {
    const p = String(hhmm || "").split(":");
    return (Number(p[0]) || 0) * 60 + (Number(p[1]) || 0);
  }
  function prAr(n) { return String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]); }
  function prNext(nowMin) {
    const t = prState.data.timings;
    for (const k of PR_ORDER) if (prMinutes(t[k]) > nowMin) return { key: k, at: prMinutes(t[k]) };
    return { key: "Fajr", at: prMinutes(t.Fajr) + 1440 };
  }
  function prRender() {
    const box = document.getElementById("prBar");
    if (!box || !prState.data) return;
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const nx = prNext(nowMin);
    const diff = Math.max(0, nx.at - nowMin);
    const h = Math.floor(diff / 60), m = diff % 60;
    const label = document.getElementById("prNext");
    if (label) label.innerHTML = "الصلاة القادمة <b>" + PR_NAMES[nx.key] + "</b> بعد " + (h ? prAr(h) + " س " : "") + prAr(m) + " د";
    const armed = localStorage.getItem("mk_adhan") === "1";
    const tb = document.getElementById("prToggle");
    if (tb) tb.textContent = armed ? "الأذان مفعّل ✓" : "فعّل الأذان";
    if (tb) tb.classList.toggle("on", armed);
  }
  function prBubble(key) {
    try { window.__MK_ADHAN_DONE = window.__MK_ADHAN_DONE || null; } catch (e) {}
    const old = document.getElementById("adhanBubble");
    if (old) old.remove();
    const b = document.createElement("div");
    b.id = "adhanBubble";
    b.className = "adhan-bubble";
    b.innerHTML = '<span class="adhan-logo-wrap"><img src="/logo.jpg" alt="شعار مشكاة" class="adhan-logo" />' +
      '<span class="adhan-logo-word">الأذان</span></span>' +
      '<span class="adhan-txt"><b>أذان ' + (PR_NAMES[key] || "") + '</b><span class="small">حان الآن وقت الصلاة</span></span>' +
      '<button type="button" class="adhan-btn" id="adhanMute" aria-label="إسكات الأذان">\u{1F50A}</button>' +
      '<button type="button" class="adhan-btn" id="adhanClose" aria-label="إغلاق">\u2715</button>' +
      (window.__MK_PREEMPTED ? '<button type="button" class="adhan-resume" id="adhanResume">\u25B6 رجّع اللي كنت بتسمعه</button>' : '');
    document.body.appendChild(b);
    const au = prState.audio;
    const resumeBtn = document.getElementById("adhanResume");
    if (resumeBtn) resumeBtn.addEventListener("click", function () {
      const pre = window.__MK_PREEMPTED;
      window.__MK_PREEMPTED = null;
      try { if (au) { au.pause(); au.currentTime = 0; } } catch (e) {}
      try { if (window.__MK_ADHAN_DONE) window.__MK_ADHAN_DONE(); } catch (e) {}
      try {
        if (pre && pre.el) {
          const el = pre.el;
          const cur = String(el.currentSrc || el.src || "");
          if (pre.src && cur !== pre.src) {
            el.src = pre.src;
            el.addEventListener("loadedmetadata", function () { try { el.currentTime = pre.t || 0; } catch (e) {} }, { once: true });
          } else { try { el.currentTime = pre.t || 0; } catch (e) {} }
          const pr = el.play();
          if (pr && pr.catch) pr.catch(function () {});
        }
      } catch (e) {}
      b.remove();
    });
    document.getElementById("adhanMute").addEventListener("click", function () {
      if (!au) return;
      au.muted = !au.muted;
      this.textContent = au.muted ? "\u{1F507}" : "\u{1F50A}";
      this.setAttribute("aria-label", au.muted ? "تشغيل صوت الأذان" : "إسكات الأذان");
    });
    b.addEventListener("click", function (ev) {
      if (ev.target.closest(".adhan-btn")) return;
      b.classList.toggle("open");
    });
    document.getElementById("adhanClose").addEventListener("click", () => {
      window.__MK_PREEMPTED = null;
      try { if (au) { au.pause(); au.currentTime = 0; } } catch (e) {}
      try { if (window.__MK_ADHAN_DONE) window.__MK_ADHAN_DONE(); } catch (e) {}
      b.remove();
    });
    if (au) au.addEventListener("ended", () => b.remove(), { once: true });
  }
  function prPlayAdhan(key) {
    const dayKey = "mk_adhan_day_" + new Date().toDateString() + "_" + key;
    if (localStorage.getItem(dayKey) === "1") return;
    const markDone = () => { try { localStorage.setItem(dayKey, "1"); } catch (e) {} };
    try { window.__MK_ADHAN_DONE = markDone; } catch (e) {}
    // نفتكر اللي كان شغّال قبل الأذان، وبعدين نعرض الفقاعة بزر الرجوع
    try { if (window.mkPlayingSnapshot) window.mkPlayingSnapshot(); } catch (e) {}
    // الفقاعة تظهر دائمًا في وقت الأذان، حتى لو المتصفح منع تشغيل الصوت تلقائيًا
    try { prBubble(key); } catch (e) {}
    try {
      if (!prState.audio) { prState.audio = mkReg(new Audio("/audio/adhan.mp3")); try { prState.audio.setAttribute("data-noadopt", "1"); } catch (e) {} }
      prState.audio.muted = false;
      prState.audio.currentTime = 0;
      const pr = prState.audio.play();
      if (pr && pr.then) pr.then(markDone).catch(() => {});
      else markDone();
    } catch (e) {}
  }
  var PR_TZ_CITY = {
    "Asia/Riyadh": [24.7136, 46.6753], "Africa/Cairo": [30.0444, 31.2357],
    "Asia/Dubai": [25.2048, 55.2708], "Asia/Kuwait": [29.3759, 47.9774],
    "Asia/Qatar": [25.2854, 51.531], "Asia/Amman": [31.9539, 35.9106],
    "Asia/Beirut": [33.8938, 35.5018], "Africa/Casablanca": [33.5731, -7.5898],
    "Africa/Algiers": [36.7538, 3.0588], "Africa/Tunis": [36.8065, 10.1815],
    "Asia/Baghdad": [33.3152, 44.3661], "Europe/London": [51.5074, -0.1278],
    "America/New_York": [40.7128, -74.006]
  };
  function prTzCoords() {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (PR_TZ_CITY[tz]) return { lat: PR_TZ_CITY[tz][0], lng: PR_TZ_CITY[tz][1] };
    } catch (e) {}
    return { lat: 24.7136, lng: 46.6753 };
  }
  function prUnlock() {
    try {
      if (!prState.audio) { prState.audio = mkReg(new Audio("/audio/adhan.mp3")); try { prState.audio.setAttribute("data-noadopt", "1"); } catch (e) {} }
      prState.audio.muted = true;
      const p = prState.audio.play();
      if (p && p.then) p.then(() => { prState.audio.pause(); prState.audio.currentTime = 0; prState.audio.muted = false; }).catch(() => { prState.audio.muted = false; });
    } catch (e) {}
  }
  // مفيش أي شريط أو مواقيت ظاهرة — بس الأذان بيشتغل في وقته مع فقاعته
  async function injectPrayerBar() {
    if (prState.started) return;
    prState.started = true;
    const c = prCoords() || prTzCoords();
    if (!prState.data) {
      try { prState.data = await api("/st/prayer?lat=" + c.lat + "&lng=" + c.lng); } catch (e) {
        prState.started = false;
        setTimeout(() => { try { injectPrayerBar(); } catch (err) {} }, 60000);
        return;
      }
    }
    const unlock = () => { if (localStorage.getItem("mk_adhan_off") !== "1") prUnlock(); };
    document.addEventListener("pointerdown", unlock, { once: true });
    document.addEventListener("touchstart", unlock, { once: true });
    const tick = () => {
      if (localStorage.getItem("mk_adhan_off") === "1") return;
      try {
        const d = prState.data && prState.data.date;
        const today = new Date();
        const key = String(today.getDate()).padStart(2, "0") + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + today.getFullYear();
        if (d && d !== key) {
          prState.data = null;
          api("/st/prayer?lat=" + c.lat + "&lng=" + c.lng).then((r) => { prState.data = r; }).catch(() => {});
          return;
        }
      } catch (e) {}
      const now = new Date();
      const nowMin = now.getHours() * 60 + now.getMinutes();
      const t = prState.data && prState.data.timings;
      if (!t) return;
      // نافذة سماح 20 دقيقة: تغطي التبويب النائم أو فتح الصفحة بعد الأذان بوقت قصير
      for (const k of PR_ORDER) {
        const at = prMinutes(t[k]);
        if (nowMin >= at && nowMin - at <= 20) prPlayAdhan(k);
      }
    };
    tick();
    prState.timer = setInterval(tick, 20000);
    try {
      if (/[?&]adhan=(test|1)\b/.test(location.search)) {
        const nowMin0 = new Date().getHours() * 60 + new Date().getMinutes();
        prBubble(prNext(nowMin0 - 1).key);
      }
    } catch (e) {}
  }
  // مفتاح صغير في القائمة الجانبية لإيقاف/تشغيل الأذان (مش ظاهر على الشاشة)
  function injectAdhanToggle() {
    const d = document.getElementById("drawer");
    if (!d || d.querySelector("#adhanDrawerToggle")) return;
    const off = localStorage.getItem("mk_adhan_off") === "1";
    const b = document.createElement("button");
    b.type = "button";
    b.id = "adhanDrawerToggle";
    b.className = "adhan-toggle-link";
    b.textContent = off ? "الأذان: متوقف — شغّله" : "الأذان: مفعّل — وقفه";
    b.addEventListener("click", () => {
      const wasOff = localStorage.getItem("mk_adhan_off") === "1";
      if (wasOff) localStorage.removeItem("mk_adhan_off"); else localStorage.setItem("mk_adhan_off", "1");
      b.textContent = wasOff ? "الأذان: مفعّل — وقفه" : "الأذان: متوقف — شغّله";
      if (wasOff) prUnlock();
    });
    d.appendChild(b);
  }

  // ---------- صوت سلمى لكل حديث (لو الملف موجود) ----------
  var voiceKeys = null, voiceAudio = null, voiceBtn = null;
  async function loadVoiceKeys() {
    if (voiceKeys) return voiceKeys;
    try {
      const r = await fetch("/audio/voice/index.json", { cache: "no-store" });
      const d = await r.json();
      voiceKeys = Array.isArray(d.keys) ? d.keys : [];
    } catch (e) { voiceKeys = []; }
    return voiceKeys;
  }
  // ملفات صوت الحديث: بندعم الرقم بأشكاله (8 / 08 / 008) والأجزاء (a و b) بالترتيب
  function voiceFilesFor(book, n) {
    const keys = voiceKeys || [];
    const forms = [String(n), ("0" + n).slice(-2), ("000" + n).slice(-3)];
    const bases = [];
    for (const f of forms) {
      const base = "hadith-" + book + "-" + f;
      if (bases.indexOf(base) < 0) bases.push(base);
    }
    const out = [];
    for (const base of bases) {
      if (keys.indexOf(base) >= 0) { out.push(base); break; }
      const a = base + "-a";
      if (keys.indexOf(a) >= 0) {
        out.push(a);
        if (keys.indexOf(base + "-b") >= 0) out.push(base + "-b");
        break;
      }
    }
    return out.map(function (k) { return "/audio/voice/" + k + ".mp3"; });
  }
  function voiceFileFor(book, n) {
    const list = voiceFilesFor(book, n);
    return list.length ? list[0] : null;
  }
  function stopVoice() {
    if (voiceAudio) { voiceAudio.pause(); voiceAudio.currentTime = 0; }
    if (voiceBtn) { voiceBtn.classList.remove("playing"); voiceBtn.textContent = "🔊"; }
    voiceBtn = null;
  }
  async function injectHadithVoices() {
    const m = (location.hash || "").match(/^#\/hadith\/([a-z]+)\/(\d+)/);
    if (!m) return;
    const book = m[1];
    const list = document.querySelectorAll("#hxList article.hx-h");
    if (!list.length) return;
    await loadVoiceKeys();
    list.forEach((art) => {
      if (art.querySelector(".st-voice-btn")) return;
      const numEl = art.querySelector(".hx-n");
      if (!numEl) return;
      const n = parseInt(numEl.textContent.trim(), 10);
      if (!n) return;
      const file0 = voiceFileFor(book, n);
      if (!file0) return; // صوت الجهاز مرفوض — بنستنى ملف سلمى
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "st-voice-btn";
      btn.textContent = "🔊";
      btn.title = "اسمع بصوت المنصة";
      btn.addEventListener("click", () => {
        if (voiceBtn === btn) { stopVoice(); return; }
        stopVoice();
        voiceBtn = btn;
        const files = voiceFilesFor(book, n);
        if (files.length) {
          let vi = 0;
          const playNext = () => {
            if (vi >= files.length) { stopVoice(); return; }
            voiceAudio = mkReg(new Audio(files[vi]));
            try { voiceAudio.setAttribute("data-title", "شرح الحديث " + n); voiceAudio.__mkBtn = btn; } catch (e) {}
            vi++;
            voiceAudio.addEventListener("ended", playNext);
            voiceAudio.play().catch(() => stopVoice());
          };
          btn.classList.add("playing");
          playNext();
        } else {
          // مفيش ملف مسجّل = مفيش صوت هنا خالص
          stopVoice();
        }
      });
      art.appendChild(btn);
    });
  }

  // ---------- اسمع الصفحة: الحديث والتفسير والتوحيد ----------
  var raState = { on: false };
  function raText() {
    const app = document.getElementById("app");
    if (!app) return "";
    const clone = app.cloneNode(true);
    clone.querySelectorAll("button,a,nav,svg,script").forEach((el) => el.remove());
    return (clone.innerText || "").replace(/\n{3,}/g, "\n\n").trim().slice(0, 6000);
  }
  function raStop() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    raState.on = false;
    const b = document.getElementById("stRead");
    if (b) {
      b.classList.remove("playing");
      b.querySelector(".st-read-t").textContent = "اسمع الصفحة";
    }
  }
  function injectReadAloud() {
    // "اسمع الصفحة" بصوت الجهاز اتشال بالكامل
    return;
    const hash = location.hash || "";
    if (!/^#\/(hadith|tafsir|tawhid)/.test(hash)) { if (raState.on) raStop(); return; }
    const app = document.getElementById("app");
    if (!app || document.getElementById("stRead")) return;
    if (!("speechSynthesis" in window)) return;
    const btn = document.createElement("button");
    btn.id = "stRead";
    btn.type = "button";
    btn.className = "st-read-btn";
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M18.8 6.2a8 8 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span class="st-read-t">اسمع الصفحة</span>';
    document.body.appendChild(btn);
    btn.addEventListener("click", function () {
      if (raState.on) { raStop(); return; }
      const txt = raText();
      if (!txt) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const chunks = txt.match(/[\s\S]{1,180}(?=\s|$)/g) || [txt];
      let i = 0;
      const speakChunk = function () {
        if (i >= chunks.length) { raStop(); return; }
        const u = new SpeechSynthesisUtterance(chunks[i++]);
        u.lang = "ar-SA";
        u.rate = 0.95;
        const voices = synth.getVoices().filter((v) => /ar/i.test(v.lang));
        if (voices.length) u.voice = voices[0];
        u.onend = speakChunk;
        u.onerror = function () { raStop(); };
        synth.speak(u);
      };
      raState.on = true;
      btn.classList.add("playing");
      btn.querySelector(".st-read-t").textContent = "إيقاف القراءة";
      speakChunk();
    });
  }

  // ---------- شريط آية النور في الرئيسية ----------
  var noorAudio = null;
  function injectNoorBar() {
    if (location.hash && location.hash !== "#/" && location.hash !== "#") return;
    const app = document.getElementById("app");
    if (!app || document.getElementById("noorBar")) return;
    const hero = app.querySelector(".hero");
    if (!hero) return;
    const bar = document.createElement("div");
    bar.id = "noorBar";
    bar.className = "noor-bar";
    bar.innerHTML = '<button class="noor-play" id="noorPlay" type="button" aria-label="شغّل آية النور"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></button>' +
      '<span class="noor-txt"><b>آية النور</b><span>﴿اللَّهُ نُورُ السَّمَاوَاتِ وَالْأَرْضِ ۚ مَثَلُ نُورِهِ كَمِشْكَاةٍ﴾</span></span>' +
      '<span class="noor-time" id="noorTime"></span>';
    hero.insertBefore(bar, hero.firstChild);
    const btn = bar.querySelector("#noorPlay");
    const time = bar.querySelector("#noorTime");
    btn.addEventListener("click", function () {
      if (!noorAudio) {
        noorAudio = mkReg(new Audio("/api/quran-ayah/24/35"));
        window.__NOOR_BAR = noorAudio;
        noorAudio.preload = "none";
        const mmss = function (v) {
          const m = Math.floor(v / 60), ss = Math.floor(v % 60);
          return m + ":" + String(ss).padStart(2, "0");
        };
        noorAudio.addEventListener("timeupdate", function () {
          if (time && noorAudio.duration) time.textContent = mmss(noorAudio.currentTime) + " / " + mmss(noorAudio.duration);
        });
        noorAudio.addEventListener("ended", function () {
          bar.classList.remove("playing");
          btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
          if (time) time.textContent = "";
        });
      }
      if (noorAudio.paused) {
        noorAudio.play().then(function () {
          bar.classList.add("playing");
          btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
        }).catch(function () {});
      } else {
        noorAudio.pause();
        bar.classList.remove("playing");
        btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
      }
    });
  }

  // بعض صفحات الدرس بتعيد الرسم بعد جلب بيانات إضافية، فبنعيد الحقن بعد الرسم
  // الرسم بيتم بعد جلب الكتالوج (بياخد ثواني على شبكة بطيئة)، فبنpoll بدل توقيت ثابت
  function syncAuthBtn() {
    const logged = !!(typeof ME !== "undefined" && ME);
    const a = document.getElementById("authBtn");
    if (a) a.hidden = logged;
    const b = document.getElementById("logoutBtn");
    if (b) b.hidden = true; // الخروج بقى من الإعدادات/حسابي
    const av = document.getElementById("avatarBtn");
    if (av) {
      av.hidden = !logged;
      if (logged && av.getAttribute("data-av") !== String(ME.avatar || "")) {
        av.setAttribute("data-av", String(ME.avatar || ""));
        av.innerHTML = avatarHTML(ME.avatar, 34, ME.name);
      }
    }
  }
  // آية النور تخصّ الرئيسية بس: أول ما تتحرك منها الصوت يقف
  function stopNoorBar() {
    var bar = document.getElementById("noorBar");
    var btn = bar ? bar.querySelector("#noorPlay") : null;
    var time = bar ? bar.querySelector("#noorTime") : null;
    if (noorAudio && !noorAudio.paused) { try { noorAudio.pause(); noorAudio.currentTime = 0; } catch (e) {} }
    if (bar) bar.classList.remove("playing");
    if (btn) btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
    if (time) time.textContent = "";
    if (window.__NOOR_CLIP && !window.__NOOR_CLIP.paused) { try { window.__NOOR_CLIP.pause(); } catch (e) {} }
  }
  window.addEventListener("hashchange", function () {
    if (location.hash && location.hash !== "#/" && location.hash !== "#") stopNoorBar();
  });

  function pollInject() {
    let n = 0;
    const t = setInterval(() => {
      n++;
      injectLessonDone();
      injectNoorBar();
      injectHadithVoices();
      injectTafsirVoice();
      injectPrayerBar();
      injectAdhanToggle();
      syncAuthBtn();
      if (n > 30) clearInterval(t);
    }, 700);
  }
  window.addEventListener("hashchange", pollInject);
  if (document.readyState === "complete") pollInject();
  else window.addEventListener("load", pollInject);
  window.MK_PR = { play: prPlayAdhan, bubble: prBubble };
  window.MK_STUDENTS = { injectLessonDone, injectNoorBar, showCodeCard, injectTafsirVoice };
})();
