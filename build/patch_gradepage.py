# -*- coding: utf-8 -*-
import io, re
p = '/workspace/mishkat/public/app.js'
s = io.open(p, encoding='utf-8').read()
old = '  const cards = g.subjects.map((s) => {'
new = '  const cards = g.subjects.filter((x) => x.lessons || x.quizzes).map((s) => {'
assert old in s, 'gradePage cards anchor'
s = s.replace(old, new, 1)
io.open(p, 'w', encoding='utf-8').write(s)

p = '/workspace/mishkat/public/index.html'
t = io.open(p, encoding='utf-8').read()
t = re.sub(r'app\.js\?v=\d+', 'app.js?v=221', t, count=1)
io.open(p, 'w', encoding='utf-8').write(t)

p = '/workspace/mishkat/public/sw.js'
t = io.open(p, encoding='utf-8').read()
t = re.sub(r'mishkat-v\d+', 'mishkat-v111', t, count=1)
io.open(p, 'w', encoding='utf-8').write(t)
print('grade cards filtered + versions bumped')
