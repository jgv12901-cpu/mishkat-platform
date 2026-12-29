// قسم البحث العلمي — خطوات، قالب خطة بحث قابل للطباعة، قوالب جاهزة، والتوثيق
(function () {
  const app = () => document.getElementById("app");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const STEPS = [
    { n: "١", t: "اختر الموضوع", d: "اختر موضوعًا تحبّه وتجد له مصادر، ويكون محدودًا بما يكفي للبحث فيه في وقت قصير. «أثر القراءة اليومية على التحصيل» أفضل من «القراءة»." },
    { n: "٢", t: "صُغ سؤال البحث", d: "حوّل الموضوع إلى سؤال واحد واضح تجيب عنه في نهاية البحث. مثال: ما أثر عشر دقائق قراءة يومية على فهم الطلاب في مادة لغتي؟" },
    { n: "٣", t: "اجمع المصادر", d: "ثلاثة أنواع: كتب ومراجع، مقالات أو مواقع موثوقة، وشواهد من مدرستك (استبانة، مقابلة، ملاحظة). سجّل لكل مصدر: المؤلف، العنوان، السنة، والرابط." },
    { n: "٤", t: "نظّم المعلومات", d: "اكتب كل معلومة على بطاقة مع مصدرها، ثم رتّب البطاقات على محاور البحث. هذا يمنع النسخ ويجعل الكتابة أسهل." },
    { n: "٥", t: "اكتب البحث", d: "اتبع الهيكل: مقدمة، مشكلة وأسئلة، منهج وأدوات، نتائج، خاتمة وتوصيات، ثم قائمة المصادر." },
    { n: "٦", t: "راجع ووثّق", d: "اقرأ بحثك بصوت عالٍ، تحقق من صحة الأرقام والأسماء، وتأكد أن كل معلومة منقولة موثّقة، ولا تنسَ صفحة المصادر." }
  ];

  const TEMPLATE = [
    { k: "عنوان البحث", v: "قصير وواضح، يبيّن الموضوع والهدف." },
    { k: "المقدمة", v: "لماذا اخترت الموضوع؟ وما أهميته في ثلاثة أسطر؟" },
    { k: "مشكلة البحث", v: "ما المشكلة التي تدرسها؟ وما الذي تريد أن تعرفه بالضبط؟" },
    { k: "أسئلة البحث", v: "سؤال رئيسي، وتحته سؤالان أو ثلاثة فرعية." },
    { k: "الأهداف", v: "ماذا ستقدم في نهاية البحث؟ (وصف، تفسير، حل مقترح…)" },
    { k: "المنهج والأدوات", v: "وصفي؟ تجريبي؟ استبانة، مقابلة، ملاحظة، تحليل نصوص." },
    { k: "خطة زمنية", v: "أسبوع للجمع، أسبوع للتنظيم، أسبوع للكتابة، أيام للمراجعة." },
    { k: "المصادر", v: "ثلاثة مصادر على الأقل، مكتوبة بطريقة التوثيق الموحّدة." }
  ];

  const SAMPLES = [
    {
      title: "أثر القراءة اليومية على التحصيل في لغتي",
      q: "ما أثر عشر دقائق قراءة يومية على فهم المقروء عند طلاب الصف الرابع؟",
      method: "شبه تجريبي: مجموعة تقرأ يوميًا وأخرى لا تقرأ، ثم اختبار فهم مقروء قبلي وبعدي.",
      tools: "اختبار فهم مقروء، سجل قراءة يومي، ملاحظة المعلم.",
      out: "يتوقع أن ترتفع درجات الفهم عند المجموعة التي تقرأ يوميًا."
    },
    {
      title: "ترشيد استهلاك المياه في المدرسة",
      q: "كم يستهلك صنبور المدرسة في اليوم، وكيف يمكن تقليل الهدر إلى النصف؟",
      method: "وصفي مع تجربة: قياس الاستهلاك قبل وبعد تركيب قطع الترشيد وحملة توعية.",
      tools: "عداد ماء، جدول قياس يومي، استبانة لسلوك الطلاب.",
      out: "خطة عملية قابلة للتطبيق مع أرقام قبل وبعد."
    },
    {
      title: "أثر النوم المبكر على تركيز الطلاب",
      q: "هل يرتبط النوم المبكر بارتفاع التركيز في الحصص الأولى؟",
      method: "وصفي ارتباطي: استبانة عن ساعات النوم + تقييم تركيز من المعلم لخمسة أيام.",
      tools: "استبانة، سجل متابعة صفي.",
      out: "علاقة واضحة مع توصيات لأولياء الأمور."
    },
    {
      title: "إعادة تدوير الورق في المدرسة",
      q: "كم كيلوجرامًا من الورق يمكن جمعه أسبوعيًا، وما أفضل طريقة لاستخدامه؟",
      method: "تجريبي بسيط: جمع ووزن الورق أسبوعيًا وتحويله إلى منتجات صفية.",
      tools: "ميزان، سجل جمع، ورشة إعادة تدوير.",
      out: "تقدير الكمية وتصميم منتجات من الورق المستعمل."
    }
  ];

  const CITE = [
    { t: "كتاب", v: "اسم المؤلف. (سنة النشر). عنوان الكتاب. دار النشر." },
    { t: "مقال أو صفحة ويب", v: "اسم المؤلف أو الجهة. (سنة). عنوان المقال. اسم الموقع. الرابط وتاريخ الاطلاع." },
    { t: "مقابلة", v: "اسم من قابلته، وظيفته. (تاريخ المقابلة). مقابلة شخصية." },
    { t: "استبانة", v: "عنوان الاستبانة. (التاريخ). عدد المشاركين، مكان التطبيق." }
  ];

  function page() {
    app().innerHTML = `
      <div class="hero" style="margin-bottom:14px">
        <h1 style="margin:0">البحث العلمي</h1>
        <p style="margin:6px 0 0">خطوات البحث، قالب خطة جاهز للطباعة، نماذج مدرسية، وطريقة التوثيق — بأسلوب مبسط يناسب طلاب المدارس.</p>
      </div>

      <div class="section-title"><h2>خطوات البحث</h2><span class="small">٦ خطوات</span></div>
      <div class="grid">
        ${STEPS.map((s) => `<article class="card"><div class="card-head"><span class="pill">الخطوة ${s.n}</span></div>
          <h3 style="margin:8px 0 6px">${esc(s.t)}</h3><p class="small" style="margin:0">${esc(s.d)}</p></article>`).join("")}
      </div>

      <div class="section-title"><h2>قالب خطة بحث</h2><span class="small">جاهز للطباعة</span></div>
      <div class="card" id="plan">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div><b>خطة بحث</b><div class="small">إعداد: أ/ حمادة جمعة</div></div>
          <button class="btn lime" id="printPlan" type="button">اطبع الخطة</button>
        </div>
        <div style="margin-top:12px">
          ${TEMPLATE.map((x) => `<div style="border-bottom:1px dashed #e6dcc6;padding:8px 0">
            <b>${esc(x.k)}</b>
            <div class="small">${esc(x.v)}</div>
            <div style="height:34px"></div>
          </div>`).join("")}
        </div>
      </div>

      <div class="section-title"><h2>نماذج جاهزة</h2><span class="small">${SAMPLES.length} نماذج</span></div>
      <div class="grid">
        ${SAMPLES.map((s) => `<article class="card">
          <h3 style="margin:0 0 8px">${esc(s.title)}</h3>
          <div class="small"><b>سؤال البحث:</b> ${esc(s.q)}</div>
          <div class="small" style="margin-top:6px"><b>المنهج:</b> ${esc(s.method)}</div>
          <div class="small" style="margin-top:6px"><b>الأدوات:</b> ${esc(s.tools)}</div>
          <div class="small" style="margin-top:6px"><b>الناتج المتوقع:</b> ${esc(s.out)}</div>
        </article>`).join("")}
      </div>

      <div class="section-title"><h2>التوثيق</h2><span class="small">صيغة موحّدة</span></div>
      <div class="card">
        ${CITE.map((c) => `<div style="border-bottom:1px dashed #e6dcc6;padding:8px 0"><b>${esc(c.t)}</b><div class="small">${esc(c.v)}</div></div>`).join("")}
        <p class="small" style="margin:10px 0 0">قاعدة ذهبية: كل معلومة ليست من رأسك تحتاج مصدرًا. والنسخ بلا توثيق سرقة علمية.</p>
      </div>`;

    document.getElementById("printPlan").addEventListener("click", () => {
      const el = document.getElementById("plan");
      const w = window.open("", "_blank");
      if (!w) {
        window.print();
        return;
      }
      w.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>خطة بحث</title>
        <style>body{font-family:Tahoma,sans-serif;line-height:1.9;padding:28px;color:#14110C}
        h1{font-size:22px} b{color:#111} .small{color:#555;font-size:13px}
        .row{border-bottom:1px dashed #bbb;padding:10px 0}.line{height:36px}</style></head><body>
        <h1>خطة بحث</h1><div class="small">إعداد: أ/ حمادة جمعة</div>
        ${TEMPLATE.map((x) => `<div class="row"><b>${esc(x.k)}</b><div class="small">${esc(x.v)}</div><div class="line"></div></div>`).join("")}
        </body></html>`);
      w.document.close();
      w.focus();
      w.print();
    });
  }

  window.Research = { page };
})();
