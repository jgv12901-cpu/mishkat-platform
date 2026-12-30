/* مشكاة — البحث الشامل: درس، تدريب، كتاب، سورة، حديث، مذكرة */
(function () {
  var IDX = null, LOADING = null;
  var AR = /[\u0600-\u06FF]/;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function norm(s) {
    s = String(s == null ? "" : s);
    s = s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "");
    s = s.replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627");
    s = s.replace(/\u0649/g, "\u064A");
    s = s.replace(/\u0629/g, "\u0647");
    s = s.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
    s = s.replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
    s = s.replace(/[^\w\u0600-\u06FF\s]/g, " ");
    return s.replace(/\s+/g, " ").trim().toLowerCase();
  }

  function toAr(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }

  function getJSON(u, fb) {
    return fetch(u, { cache: "force-cache" })
      .then(function (r) { return r.ok ? r.json() : fb; })
      .catch(function () { return fb; });
  }

  function load() {
    if (IDX) return Promise.resolve(IDX);
    if (LOADING) return LOADING;
    LOADING = Promise.all([
      getJSON("/api/lessons", { lessons: [] }),
      getJSON("/api/quizzes", { quizzes: [] }),
      getJSON("/api/library/catalog", { books: [] }),
      getJSON("/quran/index.json", { surahs: [] }),
      getJSON("/hadith/index.json", { collections: [] }),
      getJSON("/api/notes", { notes: [] }),
      getJSON("/notes/index.json?v=11", [])
    ]).then(function (r) {
      var items = [];
      (r[0].lessons || []).forEach(function (l) {
        items.push({ g: "درس", title: l.title, sub: l.kicker || "", href: "#/lesson/" + l.id,
          extra: (l.intro || "") + " " + (l.unit || ""), n: l.id });
      });
      (r[0].lessons || []).forEach(function (l) {
        items.push({ g: "ملخص", title: "ملخص " + l.title, sub: l.kicker || "", href: "#/summary/" + l.id, extra: l.intro || "", n: "s-" + l.id });
      });
      (r[1].quizzes || []).forEach(function (q) {
        items.push({ g: "تدريب", title: q.title, sub: (q.kicker || "") + (q.count ? " · " + q.count + " سؤالًا" : ""),
          href: "#/quiz/" + q.id, extra: q.intro || "", n: q.id });
      });
      (r[2].books || []).forEach(function (b) {
        items.push({ g: "كتاب", title: b.title, sub: (b.author || "") + (b.category ? " · " + b.category : ""),
          href: "#/k/" + b.n, extra: (b.note || "") + " " + (b.era || ""), n: String(b.n) });
      });
      (r[3].surahs || []).forEach(function (s) {
        var nm = String(s.name || "").replace(/سُورَةُ\s*/, "").replace(/[\u064B-\u0652]/g, "");
        items.push({ g: "سورة", title: "سورة " + nm, sub: "رقم " + s.n + " في المصحف",
          href: "#/quran/" + s.n, extra: "", n: String(s.n) });
      });
      (r[4].collections || []).forEach(function (c) {
        items.push({ g: "حديث", title: c.title, sub: (c.author || "") + (c.n ? " · " + c.n + " حديثًا" : ""),
          href: "#/hadith/" + c.id, extra: "", n: c.id });
        (c.chapters || []).forEach(function (ch) {
          items.push({ g: "حديث", title: ch.name, sub: c.title + (ch.n ? " · " + ch.n + " حديثًا" : ""),
            href: "#/hadith/" + c.id + "/" + ch.id, extra: "", n: c.id + "-" + ch.id });
        });
      });
      try {
        if (typeof ULUM !== "undefined" && ULUM) {
          Object.keys(ULUM).forEach(function (k) {
            var sec = ULUM[k] || {};
            (sec.topics || []).forEach(function (tp, i) {
              items.push({ g: "علوم", title: tp.t, sub: (sec.name || "") + " · موضوع " + (i + 1),
                href: "#/ulum/" + k + "/" + i,
                extra: (tp.b || "").slice(0, 200) + " " + (tp.ex || []).map(function (e) { return e.t + " " + (e.n || ""); }).join(" "),
                n: k + "-" + i });
            });
          });
        }
      } catch (e) {}
      var GR = { g1: "الصف الأول الابتدائي", g2: "الصف الثاني الابتدائي", g3: "الصف الثالث الابتدائي", g4: "الصف الرابع الابتدائي", g5: "الصف الخامس الابتدائي", g6: "الصف السادس الابتدائي", g7: "الصف الأول المتوسط", g8: "الصف الثاني المتوسط", g9: "الصف الثالث المتوسط", g10: "الصف الأول الثانوي", g11: "الصف الثاني الثانوي", g12: "الصف الثالث الثانوي" };
      (Array.isArray(r[6]) ? r[6] : []).forEach(function (b) {
        var cur = b.curriculum === "eg" ? "المنهج المصري" : b.curriculum === "sa" ? "المنهج السعودي" : "";
        var trm = String(b.term || "") === "1" ? "الترم الأول" : String(b.term || "") === "2" ? "الترم الثاني" : "";
        var sub = [GR[b.grade] || "", cur, trm].filter(Boolean).join(" · ") + " · ملف PDF جاهز للطباعة" + (b.pages ? " · " + ((typeof arCount === "function") ? arCount(b.pages, { one: "صفحة", two: "صفحتان", few: "صفحات", many: "صفحة" }) : toAr(b.pages) + " صفحة") : "");
        items.push({ g: "مذكرة PDF", title: b.title, sub: sub, href: b.file, extra: (GR[b.grade] || "") + " " + cur + " " + trm, n: b.file });
      });
      var STORIES = [["adam","قصة آدم عليه السلام"],["nuh","قصة نوح والسفينة"],["hud","قصة هود عليه السلام"],["salih","قصة صالح والناقة"],["ibrahim","قصة إبراهيم عليه السلام"],["lut","قصة لوط عليه السلام"],["shuayb","قصة شعيب عليه السلام"],["yusuf","قصة يوسف عليه السلام"],["ayyub","قصة أيوب عليه السلام"],["musa","قصة موسى وفرعون"],["khidr","قصة موسى والخضر"],["dawud","قصة داود عليه السلام"],["zakariya","قصة زكريا ويحيى"],["maryam","قصة مريم عليها السلام"],["luqman","قصة لقمان الحكيم"],["dhulqarnayn","قصة ذي القرنين"],["kahf","قصة أصحاب الكهف"],["fil","قصة أصحاب الفيل"],["talut","قصة طالوت وجالوت"],["yunus","قصة يونس في بطن الحوت"]];
      STORIES.forEach(function (st) {
        items.push({ g: "قصة", title: st[1], sub: "قصص من القرآن · تُقرأ وتُسمع", href: "#/qisas/" + st[0], extra: "قصة قرآنية بصوت المنصة", n: st[0] });
      });
      (r[5].notes || []).forEach(function (n) {
        items.push({ g: "مذكرة", title: n.title, sub: "ملف PDF للقراءة والتحميل",
          href: "#/booklet/" + n.id, extra: n.filename || "", n: n.id });
      });
      items.forEach(function (it) {
        it.nt = norm(it.title);
        it.ns = norm(it.sub + " " + it.extra);
      });
      IDX = items;
      return IDX;
    }).catch(function () { LOADING = null; IDX = []; return IDX; });
    return LOADING;
  }

  function words(s) { return (" " + s + " ").split(/\s+/).filter(Boolean); }

  function score(it, nq, toks) {
    var sc = 0;
    var tw = words(it.nt), sw = words(it.ns);
    if (it.nt === nq) sc += 40;
    else if (it.nt.indexOf(nq) === 0) sc += 24;
    else if (tw.indexOf(nq) >= 0) sc += 20;
    else if (it.nt.indexOf(nq) >= 0) sc += 14;
    toks.forEach(function (t) {
      if (tw.indexOf(t) >= 0) sc += 8;
      else if (it.nt.indexOf(t) === 0) sc += 6;
      else if (it.nt.indexOf(t) >= 0) sc += 4;
      if (sw.indexOf(t) >= 0) sc += 3;
      else if (it.ns.indexOf(t) >= 0) sc += 1;
    });
    if (toks.length > 1 && it.nt.indexOf(nq) >= 0) sc += 4;
    return sc;
  }

  function search(q, cap) {
    cap = cap || 12;
    var nq = norm(q);
    if (!nq || !IDX) return { all: [], groups: [] };
    var toks = nq.split(" ").filter(Boolean);
    var hits = [];
    IDX.forEach(function (it) {
      var hay = it.nt + " " + it.ns;
      for (var i = 0; i < toks.length; i++) { if (hay.indexOf(toks[i]) < 0) return; }
      var sc = score(it, nq, toks);
      hits.push({ it: it, sc: sc });
    });
    hits.sort(function (a, b) { return b.sc - a.sc || a.it.title.length - b.it.title.length; });
    // نتايج ضعيفة أوي (الكلمة ظهرت في نص الدرس بس) مش بنعرضها إلا لو مفيش غيرها
    var strong = hits.filter(function (h) { return h.sc >= 6; });
    var use = strong.length ? strong : hits.slice(0, 6);
    var groups = [], seen = {};
    use.forEach(function (h) {
      var g = h.it.g;
      if (!seen[g]) { seen[g] = { g: g, items: [], best: h.sc }; groups.push(seen[g]); }
      if (h.sc > seen[g].best) seen[g].best = h.sc;
      if (seen[g].items.length < cap) seen[g].items.push(h.it);
    });
    groups.sort(function (a, b) { return b.best - a.best; });
    return { all: use, groups: groups };
  }

  function resultRow(it) {
    return '<a class="sr-row" href="' + it.href + '">' +
      '<span class="sr-ico">' + esc(it.g.slice(0, 1)) + "</span>" +
      '<span class="sr-t"><strong>' + esc(it.title) + "</strong>" +
      (it.sub ? "<small>" + esc(it.sub) + "</small>" : "") + "</span>" +
      '<span class="sr-go">‹</span></a>';
  }

  function resultsHTML(q) {
    if (!IDX) return '<div class="card"><p class="small">جارٍ تحضير الفهرس…</p></div>';
    if (!norm(q)) return "";
    var r = search(q);
    if (!r.all.length) {
      return '<div class="card sr-empty"><b>لا نتائج لكلمة «' + esc(q) + '»</b>' +
        '<p class="small">جرّب كلمة أقصر، أو اكتب اسم المادة أو الصف (مثال: رياضيات رابع، سورة الكهف، كتاب الطهارة).</p></div>';
    }
    var total = r.all.length;
    var totalTxt = (typeof arCount === "function") ? arCount(total, { one: "نتيجة", two: "نتيجتان", few: "نتائج", many: "نتيجة" }) : toAr(total) + " نتيجة";
    return '<div class="sr-count small">' + totalTxt + "</div>" + r.groups.map(function (grp) {
      var LABEL = { "درس": "الدروس", "تدريب": "التدريبات", "كتاب": "الكتب", "سورة": "السور", "حديث": "الحديث الشريف", "مذكرة": "المذكرات", "مذكرة PDF": "مذكرات PDF", "علوم": "العلوم العربية" };
      return '<section class="sr-group"><div class="section-title"><h2>' + esc(LABEL[grp.g] || grp.g) + '</h2>' +
        '<span class="small">' + grp.items.length + " من " +
        r.all.filter(function (h) { return h.it.g === grp.g; }).length + "</span></div>" +
        '<div class="sr-list">' + grp.items.map(function (it) { return resultRow(it); }).join("") + "</div></section>";
    }).join("");
  }

  function chips() {
    var links = [
      ["#/grades", "المواد والصفوف"], ["#/quizzes", "التدريبات"], ["#/library", "المكتبة"],
      ["#/quran", "القرآن الكريم"], ["#/hadith", "الحديث الشريف"], ["#/index", "فهرس الكتب"]
    ];
    return '<div class="sr-chips">' + links.map(function (l) {
      return '<a class="pill" href="' + l[0] + '">' + esc(l[1]) + "</a>";
    }).join("") + "</div>";
  }

  function page(q) {
    q = q || "";
    var app = document.getElementById("app");
    app.innerHTML =
      '<section class="sr-head">' +
        '<h1 class="sr-title">ابحث في مشكاة</h1>' +
        '<p class="small sr-sub">اكتب أي كلمة: اسم درس، مادة، صف، كتاب، سورة، أو باب حديث. النتائج تظهر وأنت تكتب.</p>' +
        '<form class="mk-search" id="srForm" role="search">' +
          '<input id="srInput" type="search" autocomplete="off" placeholder="مثال: الكسور، سورة الكهف، الوضوء، كتاب التوحيد" aria-label="كلمة البحث" value="' + esc(q) + '" />' +
          '<button class="btn lime" type="submit">ابحث</button>' +
        "</form>" +
      "</section>" +
      '<div id="srResults"></div>' +
      chips();
    var input = document.getElementById("srInput");
    var box = document.getElementById("srResults");
    var form = document.getElementById("srForm");
    var t = null;
    function paint() {
      var v = (input.value || "").trim();
      if (!v) { box.innerHTML = ""; return; }
      box.innerHTML = resultsHTML(v);
    }
    function run() { clearTimeout(t); t = setTimeout(paint, 140); }
    load().then(function () { paint(); });
    input.addEventListener("input", run);
    input.addEventListener("search", run);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = (input.value || "").trim();
      if (v) { try { history.replaceState(null, "", "#/search/" + encodeURIComponent(v)); } catch (er) {} }
      paint();
      input.blur();
    });
    setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }

  window.MK_SEARCH = { page: page, load: load, search: search, norm: norm };
})();
