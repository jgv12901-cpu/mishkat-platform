// إضافة محتوى — صفحة المعلم لإضافة الدروس والتدريبات مباشرة على المنصة
(function () {
  const app = () => document.getElementById("app");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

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

  let CAT = null;
  let EDIT_LESSON = null;
  let EDIT_QUIZ = null;
  let TAB = "lesson";

  const rowStyle = "display:block;width:100%;padding:10px 12px;border-radius:10px;border:1px solid #ddd;font-size:16px;font-family:inherit;margin:4px 0 10px";

  function sectionBlock(s = { heading: "", body: "", examples: [] }) {
    const ex = (s.examples || []).map((e) => e.text + (e.note ? " — " + e.note : "")).join("\n");
    return `
      <div class="card sec-block" style="margin-bottom:10px;background:#fffdf6">
        <label class="small">عنوان القسم</label>
        <input class="sec-heading" style="${rowStyle}" value="${esc(s.heading)}" placeholder="مثال: أنواع الكلمة" />
        <label class="small">الشرح</label>
        <textarea class="sec-body" style="${rowStyle}" rows="4" placeholder="اكتب الشرح هنا…">${esc(s.body)}</textarea>
        <label class="small">أمثلة (كل مثال في سطر، ويمكن كتابة «المثال — الملاحظة»)</label>
        <textarea class="sec-examples" style="${rowStyle}" rows="3" placeholder="كتابٌ — اسم يدل على شيء">${esc(ex)}</textarea>
        <button type="button" class="btn ghost sec-del" style="font-size:14px">احذف هذا القسم</button>
      </div>`;
  }

  function questionBlock(q = { q: "", options: ["", "", "", ""], correct: 0, why: "" }) {
    const opts = (q.options && q.options.length === 4 ? q.options : ["", "", "", ""]);
    return `
      <div class="card q-block" style="margin-bottom:10px;background:#fffdf6">
        <label class="small">نص السؤال</label>
        <textarea class="q-text" style="${rowStyle}" rows="2" placeholder="اكتب السؤال…">${esc(q.q)}</textarea>
        ${opts.map((o, i) => `
          <label style="display:flex;align-items:center;gap:8px;margin:0 0 6px">
            <input type="radio" class="q-correct" name="correct-${Math.random().toString(36).slice(2)}" value="${i}" ${q.correct === i ? "checked" : ""} />
            <input class="q-opt" style="${rowStyle};margin:0" value="${esc(o)}" placeholder="الاختيار ${i + 1}" />
          </label>`).join("")}
        <label class="small">التعليل (يظهر للطالب بعد التصحيح)</label>
        <textarea class="q-why" style="${rowStyle}" rows="2" placeholder="ليش دي الإجابة الصحيحة؟">${esc(q.why)}</textarea>
        <button type="button" class="btn ghost q-del" style="font-size:14px">احذف هذا السؤال</button>
      </div>`;
  }

  function wireRemovers(scope) {
    scope.querySelectorAll(".sec-del").forEach((b) => b.addEventListener("click", () => b.closest(".sec-block").remove()));
    scope.querySelectorAll(".q-del").forEach((b) => b.addEventListener("click", () => b.closest(".q-block").remove()));
  }

  async function page() {
    if (!CAT) CAT = await api("/catalog");
    const me = await api("/me").catch(() => ({}));
    if (!me.user || me.user.role !== "teacher") {
      app().innerHTML = `<div class="card"><h2>الصفحة للمعلم فقط</h2><p class="small">سجّل الدخول بحساب المعلم لتضيف دروسًا وتدريبات.</p><a class="btn" href="#/login">تسجيل الدخول</a></div>`;
      return;
    }
    const grades = CAT.grades.map((g) => `<option value="${esc(g.id)}">${esc(g.name)}</option>`).join("");
    const subjects = CAT.subjects.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");

    app().innerHTML = `
      <div class="hero" style="margin-bottom:14px">
        <h1 style="margin:0">إضافة محتوى</h1>
        <p style="margin:6px 0 0">اكتب درسك أو تدريبك هنا، واضغط حفظ — يظهر على المنصة فورًا لكل الطلاب، وتدخل الدرجة في نتائجهم.</p>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap">
        <button class="btn ${TAB === "lesson" ? "lime" : "ghost"}" id="tabLesson" type="button">درس جديد</button>
        <button class="btn ${TAB === "quiz" ? "lime" : "ghost"}" id="tabQuiz" type="button">تدريب جديد</button>
        <a class="btn ghost" href="#/content#list">المحتوى اللي أضفته</a>
      </div>
      <div id="msg"></div>
      <div id="lessonPane" style="display:${TAB === "lesson" ? "block" : "none"}">
        <div class="card">
          <h2 style="margin-top:0" id="lessonTitleH">${EDIT_LESSON ? "تعديل درس" : "درس جديد"}</h2>
          <label class="small">عنوان الدرس</label>
          <input id="lTitle" style="${rowStyle}" placeholder="مثال: الجملة الاسمية" />
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <div style="flex:1;min-width:160px"><label class="small">الصف</label><select id="lGrade" style="${rowStyle}">${grades}</select></div>
            <div style="flex:1;min-width:160px"><label class="small">المادة</label><select id="lSubject" style="${rowStyle}">${subjects}</select></div>
          </div>
          <label class="small">مقدمة قصيرة (تظهر تحت العنوان)</label>
          <textarea id="lIntro" style="${rowStyle}" rows="2" placeholder="سطر أو سطرين يوضحان فكرة الدرس"></textarea>
          <div class="section-title"><h2 style="font-size:20px">أقسام الدرس</h2></div>
          <div id="sections">${sectionBlock()}</div>
          <button class="btn ghost" id="addSection" type="button">+ أضف قسمًا</button>
          <label class="small" style="margin-top:14px">خلاصة سريعة (اختياري)</label>
          <input id="lTip" style="${rowStyle}" placeholder="قاعدة تحفظها في سطر" />
          <label class="small">اربط تدريبًا بالدرس (اختياري)</label>
          <select id="lQuiz" style="${rowStyle}"><option value="">بدون تدريب</option></select>
          <div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap">
            <button class="btn lime" id="saveLesson" type="button">احفظ الدرس</button>
            <button class="btn ghost" id="resetLesson" type="button">درس جديد فارغ</button>
          </div>
        </div>
      </div>
      <div id="quizPane" style="display:${TAB === "quiz" ? "block" : "none"}">
        <div class="card">
          <h2 style="margin-top:0" id="quizTitleH">${EDIT_QUIZ ? "تعديل تدريب" : "تدريب جديد"}</h2>
          <label class="small">عنوان التدريب</label>
          <input id="qTitle" style="${rowStyle}" placeholder="مثال: تدريب الجملة الاسمية" />
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <div style="flex:1;min-width:160px"><label class="small">الصف</label><select id="qGrade" style="${rowStyle}">${grades}</select></div>
            <div style="flex:1;min-width:160px"><label class="small">المادة</label><select id="qSubject" style="${rowStyle}">${subjects}</select></div>
          </div>
          <label class="small">مقدمة قصيرة</label>
          <textarea id="qIntro" style="${rowStyle}" rows="2" placeholder="عن إيه التدريب؟"></textarea>
          <div class="section-title"><h2 style="font-size:20px">الأسئلة</h2></div>
          <div id="questions">${questionBlock()}</div>
          <button class="btn ghost" id="addQuestion" type="button">+ أضف سؤالًا</button>
          <div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap">
            <button class="btn lime" id="saveQuiz" type="button">احفظ التدريب</button>
            <button class="btn ghost" id="resetQuiz" type="button">تدريب جديد فارغ</button>
          </div>
        </div>
      </div>
      <div id="list" class="card" style="margin-top:14px"><b>جارٍ تحميل المحتوى…</b></div>`;

    // التبويبات
    document.getElementById("tabLesson").addEventListener("click", () => { TAB = "lesson"; page(); });
    document.getElementById("tabQuiz").addEventListener("click", () => { TAB = "quiz"; page(); });

    // الأقسام والأسئلة
    document.getElementById("addSection").addEventListener("click", () => {
      const box = document.getElementById("sections");
      box.insertAdjacentHTML("beforeend", sectionBlock());
      wireRemovers(box);
    });
    document.getElementById("addQuestion").addEventListener("click", () => {
      const box = document.getElementById("questions");
      box.insertAdjacentHTML("beforeend", questionBlock());
      wireRemovers(box);
      // اسم موحّد لمجموعة الراديو داخل كل سؤال
      box.querySelectorAll(".q-block").forEach((blk, bi) => {
        blk.querySelectorAll(".q-correct").forEach((r) => { r.name = "correct-" + bi; });
      });
    });
    wireRemovers(document.getElementById("sections"));
    wireRemovers(document.getElementById("questions"));
    document.querySelectorAll("#questions .q-block").forEach((blk, bi) => {
      blk.querySelectorAll(".q-correct").forEach((r) => { r.name = "correct-" + bi; });
    });

    // قائمة التدريبات للربط
    try {
      const qs = await api("/quizzes");
      const sel = document.getElementById("lQuiz");
      sel.innerHTML = `<option value="">بدون تدريب</option>` + qs.quizzes.map((q) => `<option value="${esc(q.id)}">${esc(q.title)} — ${esc(q.kicker)}</option>`).join("");
    } catch (e) {}

    // تعبئة النموذج عند التعديل
    if (EDIT_LESSON) {
      document.getElementById("lTitle").value = EDIT_LESSON.title || "";
      document.getElementById("lGrade").value = EDIT_LESSON.grade;
      document.getElementById("lSubject").value = EDIT_LESSON.subject;
      document.getElementById("lIntro").value = EDIT_LESSON.intro || "";
      document.getElementById("lTip").value = EDIT_LESSON.tip || "";
      const box = document.getElementById("sections");
      box.innerHTML = (EDIT_LESSON.sections && EDIT_LESSON.sections.length ? EDIT_LESSON.sections : [{}]).map((s) => sectionBlock(s)).join("");
      wireRemovers(box);
      setTimeout(() => { const sel = document.getElementById("lQuiz"); if (sel && EDIT_LESSON.quizId) sel.value = EDIT_LESSON.quizId; }, 50);
    }
    if (EDIT_QUIZ) {
      document.getElementById("qTitle").value = EDIT_QUIZ.title || "";
      document.getElementById("qGrade").value = EDIT_QUIZ.grade;
      document.getElementById("qSubject").value = EDIT_QUIZ.subject;
      document.getElementById("qIntro").value = EDIT_QUIZ.intro || "";
      const box = document.getElementById("questions");
      box.innerHTML = (EDIT_QUIZ.questions && EDIT_QUIZ.questions.length ? EDIT_QUIZ.questions : [{}]).map((q) => questionBlock(q)).join("");
      wireRemovers(box);
      box.querySelectorAll(".q-block").forEach((blk, bi) => {
        blk.querySelectorAll(".q-correct").forEach((r) => { r.name = "correct-" + bi; });
      });
    }

    document.getElementById("resetLesson").addEventListener("click", () => { EDIT_LESSON = null; page(); });
    document.getElementById("resetQuiz").addEventListener("click", () => { EDIT_QUIZ = null; page(); });

    // حفظ الدرس
    document.getElementById("saveLesson").addEventListener("click", async () => {
      const msg = document.getElementById("msg");
      const sections = [...document.querySelectorAll("#sections .sec-block")].map((b) => ({
        heading: b.querySelector(".sec-heading").value.trim(),
        body: b.querySelector(".sec-body").value.trim(),
        examples: b.querySelector(".sec-examples").value.split("\n").map((line) => {
          const t = line.trim();
          if (!t) return null;
          const parts = t.split(/\s+—\s+|\s+-\s+/);
          return { text: (parts[0] || "").trim(), note: (parts[1] || "").trim() };
        }).filter(Boolean)
      }));
      const payload = {
        title: document.getElementById("lTitle").value,
        grade: document.getElementById("lGrade").value,
        subject: document.getElementById("lSubject").value,
        intro: document.getElementById("lIntro").value,
        tip: document.getElementById("lTip").value,
        quizId: document.getElementById("lQuiz").value || null,
        sections
      };
      if (EDIT_LESSON) payload.id = EDIT_LESSON.id;
      msg.innerHTML = `<p class="small">جارٍ الحفظ…</p>`;
      try {
        const r = await api("/content/lesson", { method: "POST", body: JSON.stringify(payload) });
        EDIT_LESSON = null;
        msg.innerHTML = `<div class="tip">تم حفظ الدرس «${esc(r.lesson.title)}» ونزل على المنصة فورًا. <a href="#/lesson/${esc(r.lesson.id)}">افتح الدرس ←</a></div>`;
        await refreshList();
      } catch (e) {
        msg.innerHTML = `<div class="err">${esc(e.message)}</div>`;
      }
    });

    // حفظ التدريب
    document.getElementById("saveQuiz").addEventListener("click", async () => {
      const msg = document.getElementById("msg");
      const questions = [...document.querySelectorAll("#questions .q-block")].map((b) => {
        const opts = [...b.querySelectorAll(".q-opt")].map((i) => i.value.trim());
        const checked = b.querySelector(".q-correct:checked");
        return {
          q: b.querySelector(".q-text").value.trim(),
          options: opts,
          correct: checked ? Number(checked.value) : -1,
          why: b.querySelector(".q-why").value.trim()
        };
      });
      const payload = {
        title: document.getElementById("qTitle").value,
        grade: document.getElementById("qGrade").value,
        subject: document.getElementById("qSubject").value,
        intro: document.getElementById("qIntro").value,
        questions
      };
      if (EDIT_QUIZ) payload.id = EDIT_QUIZ.id;
      msg.innerHTML = `<p class="small">جارٍ الحفظ…</p>`;
      try {
        const r = await api("/content/quiz", { method: "POST", body: JSON.stringify(payload) });
        EDIT_QUIZ = null;
        msg.innerHTML = `<div class="tip">تم حفظ التدريب «${esc(r.quiz.title)}» بـ${r.quiz.questions.length} سؤالًا ونزل على المنصة فورًا. <a href="#/quiz/${esc(r.quiz.id)}">افتح التدريب ←</a></div>`;
        await refreshList();
      } catch (e) {
        msg.innerHTML = `<div class="err">${esc(e.message)}</div>`;
      }
    });

    async function refreshList() {
      const box = document.getElementById("list");
      if (!box) return;
      let d;
      try {
        d = await api("/content/list");
      } catch (e) {
        box.innerHTML = `<div class="err">${esc(e.message)}</div>`;
        return;
      }
      const gName = (id) => (CAT.grades.find((g) => g.id === id) || {}).name || id;
      const sName = (id) => (CAT.subjects.find((s) => s.id === id) || {}).name || id;
      box.innerHTML = `
        <b>المحتوى اللي أضفته</b>
        <div class="small" style="margin:6px 0 10px">${d.lessons.length} درسًا · ${d.quizzes.length} تدريبًا</div>
        ${d.lessons.map((l) => `
          <div style="display:flex;justify-content:space-between;gap:10px;align-items:center;border-bottom:1px solid #eee;padding:8px 0;flex-wrap:wrap">
            <div><span class="pill">درس</span> <b>${esc(l.title)}</b> <span class="small">${esc(sName(l.subject))} · ${esc(gName(l.grade))}</span></div>
            <div style="display:flex;gap:6px">
              <a class="btn ghost" style="font-size:14px" href="#/lesson/${esc(l.id)}">افتح</a>
              <button class="btn ghost" style="font-size:14px" data-edit-lesson="${esc(l.id)}">عدّل</button>
              <button class="btn ghost" style="font-size:14px" data-del-lesson="${esc(l.id)}">احذف</button>
            </div>
          </div>`).join("")}
        ${d.quizzes.map((q) => `
          <div style="display:flex;justify-content:space-between;gap:10px;align-items:center;border-bottom:1px solid #eee;padding:8px 0;flex-wrap:wrap">
            <div><span class="pill">تدريب</span> <b>${esc(q.title)}</b> <span class="small">${esc(sName(q.subject))} · ${esc(gName(q.grade))} · ${q.questions.length} سؤالًا</span></div>
            <div style="display:flex;gap:6px">
              <a class="btn ghost" style="font-size:14px" href="#/quiz/${esc(q.id)}">افتح</a>
              <button class="btn ghost" style="font-size:14px" data-edit-quiz="${esc(q.id)}">عدّل</button>
              <button class="btn ghost" style="font-size:14px" data-del-quiz="${esc(q.id)}">احذف</button>
            </div>
          </div>`).join("")}
        ${d.lessons.length + d.quizzes.length === 0 ? `<p class="small">لسه ما أضفتش حاجة. ابدأ بدرس جديد من فوق.</p>` : ""}`;

      box.querySelectorAll("[data-edit-lesson]").forEach((b) => b.addEventListener("click", () => {
        EDIT_LESSON = d.lessons.find((x) => x.id === b.dataset.editLesson);
        EDIT_QUIZ = null;
        TAB = "lesson";
        page();
        window.scrollTo(0, 0);
      }));
      box.querySelectorAll("[data-edit-quiz]").forEach((b) => b.addEventListener("click", () => {
        EDIT_QUIZ = d.quizzes.find((x) => x.id === b.dataset.editQuiz);
        EDIT_LESSON = null;
        TAB = "quiz";
        page();
        window.scrollTo(0, 0);
      }));
      box.querySelectorAll("[data-del-lesson]").forEach((b) => b.addEventListener("click", async () => {
        if (!confirm("تحذف هذا الدرس؟ سيختفي من المنصة.")) return;
        await api("/content/delete", { method: "POST", body: JSON.stringify({ type: "lesson", id: b.dataset.delLesson }) });
        await refreshList();
      }));
      box.querySelectorAll("[data-del-quiz]").forEach((b) => b.addEventListener("click", async () => {
        if (!confirm("تحذف هذا التدريب؟ سيختفي من المنصة.")) return;
        await api("/content/delete", { method: "POST", body: JSON.stringify({ type: "quiz", id: b.dataset.delQuiz }) });
        await refreshList();
      }));
    }
    await refreshList();
  }

  window.ContentEditor = { page };
})();
