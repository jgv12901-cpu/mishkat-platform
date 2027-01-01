// ===== السيو: صفحات بمسارات حقيقية + خريطة موقع + وسوم للمشاركة =====
// السبب: التطبيق كله على مسار واحد (#/…) وده بيصعّب على جوجل إنه يفهم الصفحات،
// فبنخلي لكل قسم مسار حقيقي (‎/quran‎، ‎/lesson/<id>‎ …) بعنوان ووصف خاص بيه،
// والمسار بيحوّل نفسه للراوت الداخلي قبل ما التطبيق يشتغل، فالمستخدم بيوصل لنفس الصفحة.
const __SEO_ORIGIN = "https://mishkat.mishkat-edu.workers.dev";
const __SEO_SITE = "منصة مشكاة";
const __SEO_HOME_TITLE = "منصة مشكاة — دروس وتمارين وقدرات وقرآن ومذكرات مجانًا";
const __SEO_HOME_DESC = "منصة مشكاة التعليمية: شرح كل المواد لكل الصفوف، تدريبات تُصحَّح فورًا مع التعليل، مسار كامل للقدرات، القرآن الكريم قراءة وتفسيرًا، ومذكرات مجانية. إعداد أ/ حمادة جمعة.";

const __SEO_STATIC = {
  "/": ["", __SEO_HOME_TITLE, __SEO_HOME_DESC],
  "/grades": ["#/grades", "المواد والصفوف — منصة مشكاة", "كل الصفوف من الأول الابتدائي للثالث الثانوي، وكل مادة فيها دروس مشروحة وتدريبات تُصحَّح فورًا مع بيان سبب الإجابة."],
  "/qudurat": ["#/qudurat", "القدرات — منصة مشكاة", "مسار قدرات كامل: لفظي وكمي، دروس في التناظر وإكمال الجمل والاستيعاب والخطأ السياقي والمفردة الشاذة والكمي، مع تدريبات بشرح لكل سؤال ومذكرات مجانية."],
  "/quizzes": ["#/quizzes", "التدريبات — منصة مشكاة", "تدريبات على كل درس تُصحَّح لحظة الإرسال، وكل سؤال معاه تفسير ليه الإجابة دي صح، ونتيجتك بتتحفظ."],
  "/quran": ["#/quran", "القرآن الكريم — منصة مشكاة", "المصحف كامل داخل المنصة: قراءة، استماع بأصوات أكثر من ١٥٠ قارئًا، تفسير السعدي ميسّرًا، وأحاديث مختارة."],
  "/hadith": ["#/hadith", "الحديث الشريف — منصة مشكاة", "أحاديث مختارة مبسّطة للطلاب مع معاني الكلمات والفوائد، مرتبة بالأبواب."],
  "/tafsir": ["#/tafsir", "التفسير — منصة مشكاة", "تفسير ميسّر لكل سورة، بلغة سهلة للطلاب، مع المعاني والفوائد."],
  "/tawhid": ["#/tawhid", "التوحيد — منصة مشكاة", "دروس التوحيد للطلاب: أصول الإيمان والأسماء والصفات بأسلوب مبسّط."],
  "/library": ["#/library", "المكتبة — منصة مشكاة", "كتب وقصص وملفات للقراءة والتحميل مجانًا، مرتبة حسب الصف والمادة."],
  "/assistant": ["#/assistant", "المساعد الدراسي — منصة مشكاة", "اسأل عن أي درس في المنصة وهيرد عليك من المحتوى نفسه، مع الإحالة للدرس."],
  "/creations": ["#/creations", "إبداعاتي — منصة مشكاة", "كتابات الطلاب المنشورة بعد موافقة المعلم."],
  "/research": ["#/research", "البحث العلمي — منصة مشكاة", "خطوات البحث العلمي واختيار الموضوع وصياغة الفروض والمراجع."],
  "/slides": ["#/slides", "العروض — منصة مشكاة", "عروض تعليمية جاهزة للمراجعة السريعة قبل الامتحان."],
  "/games": ["#/games", "الألعاب التعليمية — منصة مشكاة", "ألعاب تعليمية خفيفة للمراجعة: كلمة اليوم، ترتيب الحروف، تخمين الأيقونة."]
};

function __seoEsc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}


const __SEO_STORIES = [["adam","قصة آدم عليه السلام"],["nuh","قصة نوح والسفينة"],["hud","قصة هود عليه السلام"],["salih","قصة صالح والناقة"],["ibrahim","قصة إبراهيم عليه السلام"],["lut","قصة لوط عليه السلام"],["shuayb","قصة شعيب عليه السلام"],["yusuf","قصة يوسف عليه السلام"],["ayyub","قصة أيوب عليه السلام"],["musa","قصة موسى وفرعون"],["khidr","قصة موسى والخضر"],["dawud","قصة داود عليه السلام"],["zakariya","قصة زكريا ويحيى"],["maryam","قصة مريم عليها السلام"],["luqman","قصة لقمان الحكيم"],["dhulqarnayn","قصة ذي القرنين"],["kahf","قصة أصحاب الكهف"],["fil","قصة أصحاب الفيل"],["talut","قصة طالوت وجالوت"],["yunus","قصة يونس في بطن الحوت"]];
const __SEO_STORY_BY_ID = {};
for (const st of __SEO_STORIES) __SEO_STORY_BY_ID[st[0]] = st[1];
function __seoLookup(pathname) {
  const p = pathname.replace(/\/+$/, "") || "/";
  if (__SEO_STATIC[p]) {
    const s = __SEO_STATIC[p];
    return { path: p, hash: s[0], title: s[1], desc: s[2], kind: p === "/" ? "home" : "page" };
  }
  const ml = p.match(/^\/lesson\/([\w-]+)$/);
  if (ml) {
    const l = LESSON_BY_ID[ml[1]];
    if (l) {
      const secs = (l.sections || []).map((x) => x.heading).filter(Boolean).slice(0, 4).join(" · ");
      const gname = GRADE_NAME[l.grade] || "";
      const sname = SUBJECT_NAME[l.subject] || "درس";
      const desc = ("شرح " + l.title + " — " + sname + " " + gname + ". " + (l.intro || "")).slice(0, 175);
      return {
        path: p, hash: "#/lesson/" + l.id,
        title: "شرح " + l.title + " — " + sname + " " + gname + " · " + __SEO_SITE,
        desc: secs ? desc + " " + secs : desc,
        kind: "lesson", lesson: l
      };
    }
  }
  const mqz = p.match(/^\/quiz\/([\w-]+)$/);
  if (mqz) {
    const q = QUIZ_BY_ID[mqz[1]];
    if (q) {
      const gname = GRADE_NAME[q.grade] || "";
      const sname = SUBJECT_NAME[q.subject] || "تدريب";
      const n = (q.questions || []).length;
      return {
        path: p, hash: "#/quiz/" + q.id,
        title: "تدريب " + q.title.replace(/^تدريب:\s*/, "") + " — " + sname + " " + gname + " · " + __SEO_SITE,
        desc: ("تدريب على " + q.title.replace(/^تدريب:\s*/, "") + " — " + sname + " " + gname + "، " + n + " أسئلة تُصحَّح فورًا مع تعليل كل إجابة.").slice(0, 175),
        kind: "quiz", quiz: q
      };
    }
  }
  const msub = p.match(/^\/subject\/([\w-]+)\/([\w-]+)$/);
  if (msub && GRADE_NAME[msub[1]] && SUBJECT_NAME[msub[2]]) {
    return {
      path: p, hash: "#/subject/" + msub[1] + "/" + msub[2],
      title: SUBJECT_NAME[msub[2]] + " " + GRADE_NAME[msub[1]] + " — شرح وتدريبات ومذكرة · " + __SEO_SITE,
      desc: ("كل دروس " + SUBJECT_NAME[msub[2]] + " " + GRADE_NAME[msub[1]] + " مشروحة بالترتيب، مع تدريبات تُصحَّح فورًا وتفسير لكل سؤال، ومذكرة PDF مجانية.").slice(0, 175),
      kind: "subject", grade: msub[1], subject: msub[2]
    };
  }
  const mg = p.match(/^\/grade\/([\w-]+)$/);
  if (mg && GRADE_NAME[mg[1]]) {
    return {
      path: p, hash: "#/grade/" + mg[1],
      title: GRADE_NAME[mg[1]] + " — كل المواد · " + __SEO_SITE,
      desc: "مواد وصف " + GRADE_NAME[mg[1]] + " على منصة مشكاة: دروس مشروحة وتدريبات لحظية بشرح لكل سؤال ومذكرات مجانية."
    };
  }
  const mq = p.match(/^\/quiz\/([\w-]+)$/);
  if (mq) {
    const q = QUIZ_BY_ID[mq[1]];
    if (q) {
      return {
        path: p, hash: "#/quiz/" + q.id,
        title: q.title + " — تدريب · " + __SEO_SITE,
        desc: (q.intro || ("تدريب من " + ((q.questions || []).length) + " أسئلة")).slice(0, 170)
      };
    }
  }
  const ms = p.match(/^\/quran\/(\d{1,3})$/);
  if (ms && Number(ms[1]) >= 1 && Number(ms[1]) <= 114) {
    return {
      path: p, hash: "#/quran/" + Number(ms[1]),
      title: "سورة رقم " + Number(ms[1]) + " — قرآن كريم · " + __SEO_SITE,
      desc: "اقرأ السورة واستمع لأكثر من ١٥٠ قارئًا واقرأ التفسير الميسّر داخل منصة مشكاة."
    };
  }
  const mst = p.match(/^\/qisas\/([\w-]+)$/);
  if (mst && __SEO_STORY_BY_ID[mst[1]]) {
    return {
      path: p, hash: "#/qisas/" + mst[1],
      title: __SEO_STORY_BY_ID[mst[1]] + " — قصص من القرآن · " + __SEO_SITE,
      desc: __SEO_STORY_BY_ID[mst[1]] + " بصوت المنصة: قصة كاملة تُقرأ وتُسمع داخل منصة مشكاة، مع الدروس والعبر."
    };
  }
  const mng = p.match(/^\/(notes|books|summaries)\/([\w-]+)$/);
  if (mng && GRADE_NAME[mng[2]]) {
    const kind = mng[1] === "notes" ? "مذكرات" : mng[1] === "books" ? "كتب المنصة" : "ملخصات";
    return {
      path: p, hash: "#/" + mng[1] + "/" + mng[2],
      title: kind + " " + GRADE_NAME[mng[2]] + " — " + __SEO_SITE,
      desc: kind + " " + GRADE_NAME[mng[2]] + " على منصة مشكاة: " + (mng[1] === "notes" ? "مذكرة PDF جاهزة للطباعة لكل مادة." : mng[1] === "books" ? "كتاب لكل مادة من محتوى المنصة بفهرس وفصول كاملة." : "خلاصة كل درس في نقاط سريعة للمراجعة.")
    };
  }
  const meg = p.match(/^\/eg(?:\/([\w-]+))?$/);
  if (meg && (!meg[1] || GRADE_NAME[meg[1]])) {
    const gn = meg[1] ? GRADE_NAME[meg[1]] : "";
    return {
      path: p, hash: meg[1] ? "#/eg/" + meg[1] : "#/eg",
      title: gn ? "مذكرات المنهج المصري " + gn + " — " + __SEO_SITE : "مذكرات المنهج المصري — ترم أول وتاني — " + __SEO_SITE,
      desc: gn ? "مذكرات المنهج المصري " + gn + " على منصة مشكاة: مذكرة لكل مادة، الترم الأول والثاني، PDF جاهز للطباعة والمراجعة."
              : "قسم مستقل لمذكرات المنهج المصري على منصة مشكاة: لكل صف مذكراته مفصولة بالترم الأول والثاني، PDF جاهز للطباعة."
    };
  }
  return null;
}


var __seoNotesCache = null;
async function __seoNotes(env, url) {
  if (__seoNotesCache) return __seoNotesCache;
  try {
    const r = await env.ASSETS.fetch(new Request(new URL("/notes/index.json", url).toString(), { method: "GET" }));
    if (!r.ok) return null;
    const j = await r.json();
    __seoNotesCache = Array.isArray(j) ? j : null;
    return __seoNotesCache;
  } catch (e) { return null; }
}
const __SEO_TERM = { "1": "الترم الأول", "2": "الترم الثاني" };
const __SEO_CUR = { sa: "المنهج السعودي", eg: "المنهج المصري" };
function __seoNoteItems(list) {
  return "<ul>" + list.map((b) =>
    '<li><a href="' + __seoEsc(b.file) + '">' + __seoEsc(b.title) + " — " + __seoEsc(__SEO_CUR[b.curriculum] || "مذكرة عامة") +
    (b.term ? " · " + __seoEsc(__SEO_TERM[String(b.term)] || "") : "") +
    (b.pages ? " · " + b.pages + " صفحة" : "") + " (PDF)</a></li>"
  ).join("") + "</ul>";
}
function __seoNotesBlock(info) {
  const all = info.notes;
  if (!all || !all.length) return "";
  const p = info.path || "";
  const mg = p.match(/^\/notes\/([\w-]+)$/);
  const eg = p.match(/^\/eg(?:\/([\w-]+))?$/);
  if (mg) {
    const g = mg[1];
    const list = all.filter((b) => b.grade === g);
    const out = [];
    const sa = list.filter((b) => b.curriculum === "sa");
    const gen = list.filter((b) => !b.curriculum);
    const egs = list.filter((b) => b.curriculum === "eg");
    if (sa.length) out.push("<h2>مذكرات المنهج السعودي — " + __seoEsc(GRADE_NAME[g] || "") + "</h2>" + __seoNoteItems(sa));
    if (gen.length) out.push("<h2>مذكرات عامة — " + __seoEsc(GRADE_NAME[g] || "") + "</h2>" + __seoNoteItems(gen));
    if (egs.length) out.push("<h2>مذكرات المنهج المصري</h2><p>لكل صف مصري صفحة مستقلة: <a href=\"/eg/" + __seoEsc(g) + "\">مذكرات المنهج المصري " + __seoEsc(GRADE_NAME[g] || "") + " (" + egs.length + " مذكرات)</a></p>");
    return out.join("");
  }
  if (eg) {
    if (eg[1]) {
      const list = all.filter((b) => b.curriculum === "eg" && b.grade === eg[1]);
      return list.length ? "<h2>مذكرات المنهج المصري — " + __seoEsc(GRADE_NAME[eg[1]] || "") + "</h2>" + __seoNoteItems(list) : "";
    }
    const grades = [...new Set(all.filter((b) => b.curriculum === "eg").map((b) => b.grade))];
    return grades.map((g) => {
      const list = all.filter((b) => b.curriculum === "eg" && b.grade === g);
      return '<h2><a href="/eg/' + __seoEsc(g) + '">' + __seoEsc(GRADE_NAME[g] || g) + "</a></h2>" + __seoNoteItems(list);
    }).join("");
  }
  return "";
}

var __seoShellCache = null;
async function __seoShell(env, url) {
  if (__seoShellCache) return __seoShellCache;
  const r = await env.ASSETS.fetch(new Request(new URL("/", url).toString(), { method: "GET" }));
  if (!r.ok) return null;
  __seoShellCache = await r.text();
  return __seoShellCache;
}

function __seoJsonLd(info) {
  const org = { "@type": "EducationalOrganization", name: __SEO_SITE, url: __SEO_ORIGIN + "/", logo: __SEO_ORIGIN + "/icon-512.png", founder: { "@type": "Person", name: "أ/ حمادة جمعة" }, areaServed: "SA" };
  if (info.kind === "home") {
    return {
      "@context": "https://schema.org",
      "@graph": [
        Object.assign({ "@type": "WebSite", name: __SEO_SITE, alternateName: "مشكاة", url: __SEO_ORIGIN + "/", inLanguage: "ar" }, {}),
        org
      ]
    };
  }
  if (info.kind === "lesson") {
    const l = info.lesson;
    return {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: l.title,
      description: (l.intro || "").slice(0, 300),
      url: __SEO_ORIGIN + info.path,
      inLanguage: "ar",
      isAccessibleForFree: true,
      learningResourceType: "درس",
      educationalLevel: GRADE_NAME[l.grade] || "",
      about: SUBJECT_NAME[l.subject] || "",
      provider: org
    };
  }
  if (info.kind === "quiz" && info.quiz) {
    const q = info.quiz;
    return {
      "@context": "https://schema.org",
      "@type": "Quiz",
      name: q.title,
      url: __SEO_ORIGIN + info.path,
      inLanguage: "ar",
      educationalLevel: GRADE_NAME[q.grade] || "",
      about: SUBJECT_NAME[q.subject] || "",
      numberOfQuestions: (q.questions || []).length,
      provider: org
    };
  }
  return { "@context": "https://schema.org", "@type": "WebPage", name: info.title, description: info.desc, url: __SEO_ORIGIN + info.path, inLanguage: "ar", isPartOf: { "@type": "WebSite", name: __SEO_SITE, url: __SEO_ORIGIN + "/" } };
}

function __seoRender(shell, info) {
  const url = __SEO_ORIGIN + info.path;
  const img = __SEO_ORIGIN + "/icon-512.png";
  const t = __seoEsc(info.title);
  const d = __seoEsc(info.desc);
  let out = shell;
  out = out.replace(/<title>[\s\S]*?<\/title>/, "<title>" + t + "</title>");
  out = out.replace(/<meta name="description" content="[^"]*"\s*\/?>/, '<meta name="description" content="' + d + '">');
  out = out.replace(/<link rel="canonical"[^>]*>\s*/g, "");
  out = out.replace(/<meta property="og:[^"]*"[^>]*>\s*/g, "");
  out = out.replace(/<meta name="twitter:[^"]*"[^>]*>\s*/g, "");
  out = out.replace(/<meta name="robots"[^>]*>\s*/g, "");
  out = out.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, "");
  const tags = [
    '<link rel="canonical" href="' + __seoEsc(url) + '" />',
    '<meta name="robots" content="index,follow,max-image-preview:large" />',
    '<meta property="og:type" content="' + (info.kind === "lesson" ? "article" : "website") + '" />',
    '<meta property="og:site_name" content="' + __seoEsc(__SEO_SITE) + '" />',
    '<meta property="og:title" content="' + t + '" />',
    '<meta property="og:description" content="' + d + '" />',
    '<meta property="og:url" content="' + __seoEsc(url) + '" />',
    '<meta property="og:image" content="' + img + '" />',
    '<meta property="og:locale" content="ar_SA" />',
    '<meta name="twitter:card" content="summary" />',
    '<meta name="twitter:title" content="' + t + '" />',
    '<meta name="twitter:description" content="' + d + '" />',
    '<meta name="twitter:image" content="' + img + '" />',
    '<script type="application/ld+json">' + JSON.stringify(__seoJsonLd(info)) + "</script>",
    __seoBody(info),
    info.hash ? ('<script>try{if(!location.hash){history.replaceState(null,"",' + JSON.stringify("/" + info.hash) + ');}}catch(e){}</script>') : ""
  ].filter(Boolean).join("\n");
  return out.replace("</head>", tags + "\n</head>");
}


// نص يُقرأ للزاحف قبل تشغيل التطبيق (التطبيق يستبدل المحتوى عند الإقلاع)
function __seoBody(info) {
  const parts = [];
  parts.push("<h1>" + __seoEsc(String(info.title).replace(/\s*·\s*منصة مشكاة\s*$/, "")) + "</h1>");
  parts.push("<p>" + __seoEsc(info.desc) + "</p>");
  const __nb = __seoNotesBlock(info);
  if (__nb) parts.push(__nb);
  if (info.kind === "quiz" && info.quiz) {
    const q = info.quiz;
    if (q.intro) parts.push("<p>" + __seoEsc(q.intro) + "</p>");
    (q.questions || []).slice(0, 20).forEach((it, i) => {
      parts.push("<h2>" + __seoEsc("سؤال " + (i + 1) + ": " + (it.q || "")) + "</h2>");
      parts.push("<ul>" + (it.options || []).map((o) => "<li>" + __seoEsc(o) + "</li>").join("") + "</ul>");
    });
    const lessonOf = LESSONS.find((x) => x.quizId === q.id || (x.id + "-q") === q.id);
    if (lessonOf) parts.push('<p><a href="/lesson/' + __seoEsc(lessonOf.id) + '">شرح الدرس: ' + __seoEsc(lessonOf.title) + "</a></p>");
    const sib = QUIZZES.filter((x) => x.grade === q.grade && x.subject === q.subject && x.id !== q.id).slice(0, 8);
    if (sib.length) parts.push("<h2>تدريبات أخرى في نفس المادة</h2><ul>" + sib.map((x) => '<li><a href="/quiz/' + __seoEsc(x.id) + '">' + __seoEsc(x.title) + "</a></li>").join("") + "</ul>");
    parts.push('<p><a href="/quizzes">كل التدريبات</a> · <a href="/grade/' + __seoEsc(q.grade) + '">' + __seoEsc(GRADE_NAME[q.grade] || "") + '</a></p>');
    return '<div id="seo-text" style="max-width:820px;margin:0 auto;padding:18px;font-family:inherit;line-height:1.9">' + parts.join("") + "</div>";
  }
  const l = info.lesson;
  if (info.kind === "subject" && info.grade && info.subject) {
    const list = LESSONS.filter((x) => x.grade === info.grade && x.subject === info.subject);
    parts.push("<ul>" + list.map((x) => '<li><a href="/lesson/' + __seoEsc(x.id) + '">شرح ' + __seoEsc(x.title) + "</a></li>").join("") + "</ul>");
    parts.push('<p><a href="/grade/' + __seoEsc(info.grade) + '">' + __seoEsc(GRADE_NAME[info.grade]) + '</a> · <a href="/notes/' + __seoEsc(info.grade) + '">مذكرات ' + __seoEsc(GRADE_NAME[info.grade]) + '</a> · <a href="/summaries/' + __seoEsc(info.grade) + '">ملخصات ' + __seoEsc(GRADE_NAME[info.grade]) + '</a> · <a href="/books/' + __seoEsc(info.grade) + '">كتاب المنصة</a></p>');
  }
  if (l) {
    if (l.intro) parts.push("<p>" + __seoEsc(l.intro) + "</p>");
    for (const sc of (l.sections || []).slice(0, 12)) {
      if (sc && sc.heading) parts.push("<h2>" + __seoEsc(sc.heading) + "</h2>");
      if (sc && sc.body) parts.push("<p>" + __seoEsc(sc.body) + "</p>");
    }
    const gid = l.grade, sid = l.subject;
    const rel = LESSONS.filter((x) => x.grade === gid && x.subject === sid && x.id !== l.id).slice(0, 8);
    if (rel.length) parts.push("<h2>دروس أخرى في نفس المادة</h2><ul>" + rel.map((x) => '<li><a href="/lesson/' + __seoEsc(x.id) + '">شرح ' + __seoEsc(x.title) + "</a></li>").join("") + "</ul>");
    parts.push('<p><a href="/subject/' + __seoEsc(gid) + '/' + __seoEsc(sid) + '">كل دروس ' + __seoEsc(SUBJECT_NAME[sid] || "") + " " + __seoEsc(GRADE_NAME[gid] || "") + '</a> · <a href="/summary/' + __seoEsc(l.id) + '">ملخص الدرس</a> · <a href="/quiz/' + __seoEsc(l.id) + '">تدريب الدرس</a> · <a href="/notes/' + __seoEsc(gid) + '">مذكرة ' + __seoEsc(GRADE_NAME[gid] || "") + ' PDF</a> · <a href="/book/' + __seoEsc(gid) + '-' + __seoEsc(sid) + '">كتاب ' + __seoEsc(SUBJECT_NAME[sid] || "") + '</a></p>');
    parts.push("<p>شرح " + __seoEsc(l.title) + " " + __seoEsc(GRADE_NAME[gid] || "") + " · مذكرة " + __seoEsc(SUBJECT_NAME[sid] || "") + " " + __seoEsc(GRADE_NAME[gid] || "") + " PDF · تدريبات " + __seoEsc(SUBJECT_NAME[sid] || "") + " " + __seoEsc(GRADE_NAME[gid] || "") + " مع الشرح</p>");
    parts.push("<p><a href=\"/grades\">كل الصفوف</a> · <a href=\"/quizzes\">التدريبات</a> · <a href=\"/library\">المكتبة</a> · <a href=\"/sheer\">الشعر</a> · <a href=\"/qisas\">قصص القرآن</a></p>");
  }
  const html = '<div id="seo-text" style="max-width:820px;margin:0 auto;padding:18px;font-family:inherit;line-height:1.9">' + parts.join("") + "</div>";
  return '<script>document.addEventListener("DOMContentLoaded",function(){var e=document.getElementById("seo-text");if(e&&document.querySelector("#app [data-ready],#app .mk-skel")){e.remove();}});</script>' + html;
}

function __seoSitemap(extraXml) {
  const today = new Date().toISOString().slice(0, 10);
  const rows = [];
  const add = (loc, pri, freq, mod) => rows.push({ loc: __SEO_ORIGIN + loc, pri, freq, mod: mod || today });
  add("/", "1.0", "daily");
  add("/grades", "0.9", "weekly");
  add("/qudurat", "0.9", "weekly");
  add("/quran", "0.9", "weekly");
  add("/quizzes", "0.8", "weekly");
  add("/library", "0.8", "weekly");
  add("/hadith", "0.7", "monthly");
  add("/tafsir", "0.7", "monthly");
  add("/tawhid", "0.6", "monthly");
  add("/assistant", "0.6", "monthly");
  add("/research", "0.5", "monthly");
  add("/creations", "0.5", "weekly");
  for (const l of LESSONS) add("/lesson/" + l.id, "0.8", "monthly");
  for (const q of QUIZZES) add("/quiz/" + q.id, "0.7", "monthly");
  for (const g of Object.keys(GRADE_NAME)) { add("/grade/" + g, "0.7", "monthly"); add("/notes/" + g, "0.6", "monthly"); add("/books/" + g, "0.6", "monthly"); add("/summaries/" + g, "0.6", "monthly"); }
  const __seenSub = {};
  for (const l of LESSONS) { const k = l.grade + "/" + l.subject; if (!__seenSub[k]) { __seenSub[k] = 1; add("/subject/" + k, "0.7", "monthly"); } }
  for (const st of __SEO_STORIES) add("/qisas/" + st[0], "0.6", "monthly");
  add("/notes", "0.6", "weekly");
  add("/eg", "0.6", "weekly");
  for (const g of Object.keys(GRADE_NAME)) add("/eg/" + g, "0.5", "monthly");
  add("/summaries", "0.6", "weekly");
  add("/books", "0.6", "weekly");
  add("/ulum/adab", "0.6", "monthly");
  add("/sheer", "0.7", "weekly");
  add("/index", "0.7", "weekly");
  add("/qisas", "0.7", "weekly");
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  for (const r of rows) {
    xml += "<url><loc>" + __seoEsc(r.loc) + "</loc><lastmod>" + r.mod + "</lastmod><changefreq>" + r.freq + "</changefreq><priority>" + r.pri + "</priority></url>\n";
  }
  xml += (extraXml || "");
  xml += "</urlset>\n";
  return xml;
}

var __seoOrigFetch = worker_default.fetch;
worker_default.fetch = async function (req, env, ctx) {
  const url = new URL(req.url);
  if ((req.method === "GET" || req.method === "HEAD") && !url.pathname.startsWith("/api/")) {
    if (url.pathname === "/google80724cd1d5512e62.html") {
      // ملف إثبات ملكية Google Search Console — لازم يتقدّم بالاسم ده بالظبط
      return new Response("google-site-verification: google80724cd1d5512e62.html", {
        status: 200,
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" }
      });
    }
    if (url.pathname === "/sitemap.xml") {
      let extraXml = "";
      try {
        const rows = await env.DB.prepare("SELECT n, title, author, category FROM library_books WHERE COALESCE(cleared,1)=1 ORDER BY n ASC LIMIT 500").all();
        for (const b of (rows.results || [])) extraXml += "<url><loc>" + __seoEsc(__SEO_ORIGIN + "/k/" + b.n) + "</loc><changefreq>monthly</changefreq><priority>0.6</priority></url>\n";
      } catch (e) {}
      try {
        const nr = await env.ASSETS.fetch(new Request(new URL("/notes/index.json", url).toString(), { method: "GET" }));
        if (nr.ok) {
          const nj = await nr.json();
          for (const b of (Array.isArray(nj) ? nj : [])) {
            if (!b || !b.file) continue;
            extraXml += "<url><loc>" + __seoEsc(__SEO_ORIGIN + b.file) + "</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>\n";
          }
        }
      } catch (e) {}
      return new Response(req.method === "HEAD" ? null : __seoSitemap(extraXml), {
        status: 200,
        headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=1800" }
      });
    }
    let info = __seoLookup(url.pathname);
    const mk = url.pathname.match(/^\/k\/(\d{1,4})$/);
    if (!info && mk) {
      try {
        const b = await env.DB.prepare("SELECT n, title, author, category, era, note FROM library_books WHERE n = ? AND COALESCE(cleared,1)=1").bind(Number(mk[1])).first();
        if (b) info = { path: url.pathname, hash: "#/k/" + b.n, kind: "book", book: b,
          title: b.title + (b.author ? " — " + b.author : "") + " · " + __SEO_SITE,
          desc: ((b.note || "") + " كتاب " + b.title + " يُقرأ كاملًا داخل منصة مشكاة" + (b.category ? " · " + b.category : "")).slice(0, 175) };
      } catch (e) {}
    }
    if (info) {
      try {
        const shell = await __seoShell(env, url);
        if (shell) {
          if (!info.notes && /^\/(notes|eg)(\/|$)/.test(url.pathname)) info.notes = await __seoNotes(env, url);
          const html = __seoRender(shell, info);
          return new Response(req.method === "HEAD" ? null : html, {
            status: 200,
            headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, max-age=0", "cdn-cache-control": "no-store" }
          });
        }
      } catch (e) {
        // لو حصل أي خطأ نكمل للمسار العادي بدل ما نكسر الصفحة
      }
    }
  }
  return __seoOrigFetch(req, env, ctx);
};
