# -*- coding: utf-8 -*-
"""Count only subjects that actually have lessons in grade cards."""
import io
p = '/workspace/mishkat/public/app.js'
s = io.open(p, encoding='utf-8').read()

old1 = '<span class="grade-meta">${arDigits(g.subjects.length)} مواد · ${arDigits(lessons)} درسًا · ${arDigits(quizzes)} تدريبًا</span>'
new1 = '<span class="grade-meta">${arCount(g.subjects.filter((x) => x.lessons > 0).length, { one: "مادة", two: "مادتان", few: "مواد", many: "مادة" })} · ${arCount(lessons, { one: "درس", two: "درسان", few: "دروس", many: "درسًا" })} · ${arCount(quizzes, { one: "تدريب", two: "تدريبان", few: "تدريبات", many: "تدريبًا" })}</span>'
assert old1 in s, 'grade card meta anchor'
s = s.replace(old1, new1, 1)

old2 = '<p class="small">${arDigits(g.subjects.length)} مواد — اختر المادة التي تريد دراستها.</p>'
new2 = '<p class="small">${arCount(g.subjects.filter((x) => x.lessons > 0).length, { one: "مادة", two: "مادتان", few: "مواد", many: "مادة" })} — اختر المادة التي تريد دراستها.</p>'
assert old2 in s, 'grade page meta anchor'
s = s.replace(old2, new2, 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('grade subject counts fixed')
