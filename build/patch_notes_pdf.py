# -*- coding: utf-8 -*-
"""Show the ready-made PDF booklets at the top of the مذكرات page."""
import io, re
p = '/workspace/mishkat/public/app.js'
s = io.open(p, encoding='utf-8').read()

old = '''  app.innerHTML = `
    <h1>المذكرات</h1>
    <p class="small">مذكرة لكل صف ومادة: خلاصة الدروس والأمثلة والتنبيهات في صفحة واحدة، جاهزة للقراءة والطباعة أو الحفظ PDF.</p>
    <div class="grid">${cards || '<p class="small">لا توجد مذكرات بعد.</p>'}</div>`;'''
new = '''  let pdfs = [];
  try {
    const r = await fetch("/notes/index.json", { cache: "no-store" });
    pdfs = await r.json();
  } catch (e) { pdfs = []; }
  const pdfCards = (pdfs || []).map((b) => {
    const gradeName = (cat.grades.find((x) => x.id === b.grade) || {}).name || b.grade;
    const subjectName = (cat.subjects.find((x) => x.id === b.subject) || {}).name || b.subject;
    return `<a class="sec-tile note-tile" href="${esc(b.file)}" target="_blank" rel="noopener">
      <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="شعار مشكاة" class="note-tile-logo" /></span>
      <strong>${esc(b.title || subjectName)}</strong>
      <small>${esc(gradeName)} · ${arCount(b.pages || 0, { one: "صفحة", two: "صفحتان", few: "صفحات", many: "صفحة" })} · PDF</small>
    </a>`;
  }).join("");
  app.innerHTML = `
    <h1>المذكرات</h1>
    <p class="small">مذكرة لكل صف ومادة: خلاصة الدروس والأمثلة والتنبيهات في صفحة واحدة، جاهزة للقراءة والطباعة أو الحفظ PDF.</p>
    ${pdfCards ? `<div class="section-title"><h2>كتيبات جاهزة</h2><span class="small">${arCount(pdfs.length, { one: "كتيب", two: "كتيبان", few: "كتيبات", many: "كتيبًا" })}</span></div>
    <div class="grid">${pdfCards}</div>` : ""}
    <div class="section-title"><h2>مذكرات المنصة</h2><span class="small">من دروس المنصة</span></div>
    <div class="grid">${cards || '<p class="small">لا توجد مذكرات بعد.</p>'}</div>`;'''
assert old in s, 'notesPage anchor'
s = s.replace(old, new, 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('notesPage shows PDF booklets')

p = '/workspace/mishkat/public/index.html'
t = io.open(p, encoding='utf-8').read()
t = re.sub(r'app\.js\?v=\d+', 'app.js?v=223', t, count=1)
io.open(p, 'w', encoding='utf-8').write(t)
p = '/workspace/mishkat/public/sw.js'
t = io.open(p, encoding='utf-8').read()
t = re.sub(r'mishkat-v\d+', 'mishkat-v117', t, count=1)
io.open(p, 'w', encoding='utf-8').write(t)
print('app v223 / sw v117')
