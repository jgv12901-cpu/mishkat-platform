# -*- coding: utf-8 -*-
"""Arabic count forms + hide empty subjects on the grade page."""
import io
p = '/workspace/mishkat/public/app.js'
s = io.open(p, encoding='utf-8').read()

old = '''function arCount(n, forms) {
  const c = Number(n) || 0;
  if (c === 1) return "1 " + forms.one;
  if (c === 2) return "2 " + forms.two;
  if (c >= 3 && c <= 10) return c + " " + forms.few;
  return c + " " + forms.many;
}'''
new = '''const AR_D = ["\\u0660","\\u0661","\\u0662","\\u0663","\\u0664","\\u0665","\\u0666","\\u0667","\\u0668","\\u0669"];
const arNum = (n) => String(n).split("").map((d) => AR_D[+d] || d).join("");
function arCount(n, forms) {
  const c = Number(n) || 0;
  if (c === 1) return arNum(c) + " " + forms.one;
  if (c === 2) return forms.two;
  if (c >= 3 && c <= 10) return arNum(c) + " " + forms.few;
  return arNum(c) + " " + forms.many;
}'''
assert old in s, 'arCount anchor'
s = s.replace(old, new, 1)

old2 = '''    <div class="section-title"><h2>مواد متاحة</h2><span class="small">${groups.length} مادة</span></div>'''
new2 = '''    <div class="section-title"><h2>مواد متاحة</h2><span class="small">${arCount(groups.length, { one: "مادة", two: "مادتان", few: "مواد", many: "مادة" })}</span></div>'''
assert old2 in s, 'library groups anchor'
s = s.replace(old2, new2, 1)

old3 = '''        <div class="meta">${g.lessons.length} درسًا</div>'''
new3 = '''        <div class="meta">${arCount(g.lessons.length, { one: "درس", two: "درسان", few: "دروس", many: "درسًا" })}</div>'''
assert old3 in s, 'library card count anchor'
s = s.replace(old3, new3, 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('arCount + library counts fixed')
