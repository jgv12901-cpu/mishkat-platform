# -*- coding: utf-8 -*-
"""Render باب الأزهر from the catalog: stages → grades → subjects, plus general-subject links."""
p = '/workspace/mishkat/public/app.js'
s = open(p, encoding='utf-8').read()

start = s.index('const AZHAR_SUBJECTS = [')
end = s.index('async function assistant() {')

new = r'''const AZHAR_STAGES = [
  ["az-p", "المرحلة الابتدائية الأزهرية"],
  ["az-i", "المرحلة الإعدادية الأزهرية"],
  ["az-s", "المرحلة الثانوية الأزهرية"],
];
const AZHAR_GENERAL = {
  "az-p1": "g1", "az-p2": "g2", "az-p3": "g3", "az-p4": "g4", "az-p5": "g5", "az-p6": "g6",
  "az-i1": "g7", "az-i2": "g8", "az-i3": "g9",
  "az-s1": "g10", "az-s2": "g11", "az-s3": "g12",
};

async function azharPage() {
  const cat = await getCatalog();
  const azGrades = (cat.grades || []).filter((g) => g.id.indexOf("az-") === 0);
  const subjectsOf = (g) => (g.subjects || []).filter((x) => x.lessons > 0);
  const totalLessons = azGrades.reduce((n, g) => n + subjectsOf(g).reduce((m, x) => m + x.lessons, 0), 0);

  const stageBlock = AZHAR_STAGES.map(([sid, sname]) => {
    const gs = azGrades.filter((g) => g.id.indexOf(sid) === 0);
    if (!gs.length) return "";
    return `
      <div class="section-title"><h2>${esc(sname)}</h2><span class="small">${gs.length} صفوف</span></div>
      ${gs.map((g) => {
        const subs = subjectsOf(g);
        const gen = AZHAR_GENERAL[g.id];
        const genGrade = gen ? (cat.grades || []).find((x) => x.id === gen) : null;
        return `<div class="card">
          <div class="card-head">${ico("book")}<span class="pill">${esc(g.name)}</span>
            ${subs.length ? `<span class="small">${subs.length} مادة</span>` : `<span class="pill">قريبًا</span>`}</div>
          ${subs.length ? `<div class="grid" style="margin-top:10px">
            ${subs.map((x) => `<a class="sec-tile" href="#/subject/${esc(g.id)}/${esc(x.id)}">
              <span class="sec-icon">${ico("book")}</span>
              <strong>${esc(x.name)}</strong>
              <small>${x.lessons} درسًا · ${x.quizzes} تدريبًا</small>
            </a>`).join("")}
          </div>` : `<p class="small">دروس هذه المرحلة تُضاف تباعًا.</p>`}
          ${genGrade ? `<p class="small" style="margin:10px 0 0">المواد الثقافية (الرياضيات والعلوم والدراسات واللغات) تُدرَّس في المعاهد الأزهرية بمنهج المرحلة العامة: <a href="#/grade/${esc(gen)}">${esc(genGrade.name)}</a></p>` : ""}
        </div>`;
      }).join("")}`;
  }).join("");

  app.innerHTML = `
    ${pgHero("باب الأزهر", "مواد المعاهد الأزهرية كما تُدرَّس في مصر: المواد الشرعية والعربية والثقافية، في المراحل الابتدائية والإعدادية والثانوية.", "book")}
    <div class="stats home-stats">
      <div class="stat home-stat">${ico("book")}<b>${totalLessons}</b><span>درسًا منشورًا</span></div>
      <div class="stat home-stat">${ico("user")}<b>${azGrades.length}</b><span>صفًا أزهريًا</span></div>
      <div class="stat home-stat">${ico("quiz")}<b>${azGrades.reduce((n, g) => n + subjectsOf(g).reduce((m, x) => m + x.quizzes, 0), 0)}</b><span>تدريبًا</span></div>
    </div>
    <div class="card"><p class="small" style="margin:0">المحتوى يُعرض بلا نسبة إلى مذهب أو إمام: الحكم يُذكر كما هو، والخلاف إن وُجد يُذكر أنه خلاف بين أهل العلم دون تسمية أتباع.</p></div>
    ${stageBlock}`;
}

'''
s = s[:start] + new + s[end:]
open(p, 'w', encoding='utf-8').write(s)
print('azhar page rewritten')

h = open('/workspace/mishkat/public/index.html', encoding='utf-8').read().replace('app.js?v=215', 'app.js?v=216')
open('/workspace/mishkat/public/index.html', 'w', encoding='utf-8').write(h)
print('bumped')
