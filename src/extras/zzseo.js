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
      const desc = (l.intro || "").slice(0, 160) || ("درس " + l.title + " على منصة مشكاة");
      return {
        path: p, hash: "#/lesson/" + l.id,
        title: l.title + " — " + (SUBJECT_NAME[l.subject] || "درس") + " · " + __SEO_SITE,
        desc: secs ? desc + " — " + secs : desc,
        kind: "lesson", lesson: l
      };
    }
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
  return null;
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
    info.hash ? ('<script>try{if(!location.hash){history.replaceState(null,"",' + JSON.stringify("/" + info.hash) + ');}}catch(e){}</script>') : ""
  ].filter(Boolean).join("\n");
  return out.replace("</head>", tags + "\n</head>");
}

function __seoSitemap() {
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
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  for (const r of rows) {
    xml += "<url><loc>" + __seoEsc(r.loc) + "</loc><lastmod>" + r.mod + "</lastmod><changefreq>" + r.freq + "</changefreq><priority>" + r.pri + "</priority></url>\n";
  }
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
      return new Response(req.method === "HEAD" ? null : __seoSitemap(), {
        status: 200,
        headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=1800" }
      });
    }
    const info = __seoLookup(url.pathname);
    if (info) {
      try {
        const shell = await __seoShell(env, url);
        if (shell) {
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
