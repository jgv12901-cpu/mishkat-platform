// لعبة «خمّن من الرمز» — صورة/رمز تعبيري ويختار الطالب الكلمة الصحيحة من أربع
(function () {
  const app = () => document.getElementById("app");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ITEMS = [
    { icon: "🔬", answer: "مجهر", options: ["مجهر", "مقص", "مفتاح", "ساعة"], why: "المجهر أداة تكبير الأشياء الصغيرة في العلوم." },
    { icon: "📐", answer: "مسطرة", options: ["مسطرة", "فرشاة", "كوب", "قلم"], why: "المسطرة أداة قياس الأطوال والرسم الهندسي." },
    { icon: "🧪", answer: "أنبوب اختبار", options: ["أنبوب اختبار", "كأس ماء", "مصباح", "زجاجة عطر"], why: "أنبوب الاختبار يُستخدم في تجارب الكيمياء." },
    { icon: "🌍", answer: "كرة أرضية", options: ["كرة أرضية", "كرة قدم", "بوصلة", "خريطة"], why: "الكرة الأرضية نموذج للأرض في الجغرافيا." },
    { icon: "🕌", answer: "مسجد", options: ["مسجد", "مدرسة", "مستشفى", "مطار"], why: "المسجد مكان الصلاة." },
    { icon: "💻", answer: "حاسوب", options: ["حاسوب", "تلفاز", "هاتف", "ساعة"], why: "الحاسوب جهاز لمعالجة البيانات." },
    { icon: "📖", answer: "كتاب", options: ["كتاب", "دفتر", "حقيبة", "مرآة"], why: "الكتاب مصدر للقراءة والمعرفة." },
    { icon: "🔭", answer: "تلسكوب", options: ["تلسكوب", "مجهر", "كاميرا", "منظار"], why: "التلسكوب يرصد الأجرام البعيدة في الفلك." },
    { icon: "⚖️", answer: "ميزان", options: ["ميزان", "سكين", "ملعقة", "مقص"], why: "الميزان أداة قياس الكتلة." },
    { icon: "🌡️", answer: "ميزان حرارة", options: ["ميزان حرارة", "ساعة", "بوصلة", "مصباح"], why: "ميزان الحرارة يقيس درجة الحرارة." },
    { icon: "🧭", answer: "بوصلة", options: ["بوصلة", "ساعة", "ميزان", "عدسة"], why: "البوصلة تحدد الاتجاهات وتشير للشمال." },
    { icon: "🖨️", answer: "طابعة", options: ["طابعة", "ماسح", "شاشة", "سماعة"], why: "الطابعة تُخرج المستندات على ورق." },
  ];

  const STYLE_ID = "mk-guess-style";
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const css = `
    .gs-wrap{max-width:540px;margin:6px auto 28px;padding:18px 14px 20px;border-radius:22px;
      background:linear-gradient(168deg,#17140f,#0d0b09 70%);border:1px solid rgba(212,175,55,.3);
      box-shadow:0 18px 44px rgba(20,17,12,.28),inset 0 1px 0 rgba(212,175,55,.18)}
    .gs-top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap}
    .gs-title{margin:0;font-size:21px;font-weight:800;color:#f2d08a}
    .gs-chip{border:1px solid rgba(212,175,55,.4);border-radius:999px;padding:4px 11px;font-size:12px;color:#e8cf9a;background:rgba(212,175,55,.08)}
    .gs-icon{font-size:72px;text-align:center;line-height:1.2;margin:8px 0 14px;filter:drop-shadow(0 6px 16px rgba(212,175,55,.35))}
    .gs-opts{display:grid;gap:9px}
    .gs-opt{border:1px solid rgba(212,175,55,.32);border-radius:12px;padding:12px 14px;background:#191612;color:#efe7d6;
      font-size:16px;font-weight:700;cursor:pointer;text-align:right;transition:.15s}
    .gs-opt:hover{border-color:rgba(212,175,55,.7);background:#221d15}
    .gs-opt.ok{background:linear-gradient(160deg,#1f6b3f,#14512e);border-color:#2f9c5d;color:#fff}
    .gs-opt.no{background:#3a1a16;border-color:#c0392b;color:#ffd9d3}
    .gs-why{margin-top:10px;font-size:13px;color:#cfc7b8;min-height:20px;text-align:center}
    .gs-win{text-align:center;border:1px solid rgba(212,175,55,.45);border-radius:16px;padding:14px;margin-top:12px;
      background:linear-gradient(160deg,rgba(212,175,55,.12),rgba(20,18,16,.6))}
    .gs-win b{color:#f2d08a;font-size:18px}
    .gs-btn{border-radius:10px;padding:9px 16px;font-size:14px;font-weight:700;cursor:pointer;border:1px solid rgba(212,175,55,.55);
      background:#1d1a14;color:#f2d08a;margin:8px 4px 0}
    .gs-btn.gold{background:linear-gradient(160deg,#e8cf9a,#c9a44c);color:#1a1712;border-color:#e8cf9a}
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
    let locked = false;

    el.innerHTML = `
      <div class="gs-wrap">
        <div class="gs-top">
          <div><h2 class="gs-title">خمّن من الرمز</h2>
          <p class="small" style="margin:2px 0 0;color:#9d9a92">شوف الرمز واختار الكلمة الصح — ١٢ صورة من المواد.</p></div>
          <span class="gs-chip" id="gs-prog">السؤال ١ من ١٢</span>
        </div>
        <div id="gs-body"></div>
      </div>`;

    const body = document.getElementById("gs-body");
    const prog = document.getElementById("gs-prog");

    function start() {
      order = ITEMS.slice().sort(() => Math.random() - 0.5);
      idx = 0;
      score = 0;
      locked = false;
      show();
    }

    function show() {
      const it = order[idx];
      prog.textContent = `السؤال ${idx + 1} من ${order.length}`;
      const opts = it.options.slice().sort(() => Math.random() - 0.5);
      body.innerHTML = `
        <div class="gs-icon">${it.icon}</div>
        <div class="gs-opts">${opts.map((o) => `<button class="gs-opt" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>
        <div class="gs-why" id="gs-why"></div>`;
    }

    async function save() {
      try {
        await fetch("/api/play/score", {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ gameId: "g-guess-icon", score, total: ITEMS.length }),
        });
      } catch (e) {}
    }

    function finish() {
      save();
      const box = document.createElement("div");
      box.className = "gs-win";
      box.innerHTML = `<b>خلصت! نتيجتك ${score} من ${ITEMS.length}</b>`;
      const again = document.createElement("button");
      again.className = "gs-btn gold";
      again.textContent = "العب تاني";
      again.onclick = start;
      const back = document.createElement("a");
      back.className = "gs-btn";
      back.href = "#/games";
      back.textContent = "ألعاب تانية";
      box.appendChild(again);
      box.appendChild(back);
      body.innerHTML = "";
      body.appendChild(box);
      prog.textContent = `خلصت ${ITEMS.length} سؤالًا`;
    }

    body.addEventListener("click", (e) => {
      const b = e.target.closest(".gs-opt");
      if (!b || locked) return;
      locked = true;
      const it = order[idx];
      const picked = b.dataset.o;
      const why = document.getElementById("gs-why");
      body.querySelectorAll(".gs-opt").forEach((btn) => {
        if (btn.dataset.o === it.answer) btn.classList.add("ok");
        else if (btn === b) btn.classList.add("no");
      });
      if (picked === it.answer) score++;
      why.textContent = (picked === it.answer ? "صح! " : "الإجابة: " + it.answer + " — ") + it.why;
      setTimeout(() => {
        idx++;
        locked = false;
        if (idx >= order.length) finish();
        else show();
      }, 1500);
    });

    start();
  }

  window.GuessIcon = { page };
})();
