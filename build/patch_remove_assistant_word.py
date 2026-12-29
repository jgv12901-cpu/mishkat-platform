# -*- coding: utf-8 -*-
"""Remove the word «المساعد» from visible UI strings."""
import glob, re

pairs = [
    ('>المساعد الدراسي<', '>اسأل مشكاة<'),
    ('"المساعد الدراسي"', '"اسأل مشكاة"'),
    ('اسأل المساعد', 'اسأل مشكاة'),
    ('مشكاة — المساعد الدراسي', 'مشكاة'),
    ('>المساعد<', '>مشكاة<'),
    ('"المساعد"', '"مشكاة"'),
    ('أنا مشكاة، مساعدك في كل المواد', 'أنا مشكاة، معك في كل المواد'),
    ('المساعد يجيبك', 'مشكاة يجيبك'),
    ('المساعد يرد عليك', 'مشكاة يرد عليك'),
]

for p in ['public/app.js', 'public/assistant-orb.js', 'public/index.html', 'public/students.js']:
    try:
        s = open(p, encoding='utf-8').read()
    except FileNotFoundError:
        continue
    before = s
    for a, b in pairs:
        s = s.replace(a, b)
    if s != before:
        open(p, 'w', encoding='utf-8').write(s)
        print('updated', p)

# report remaining occurrences for manual review
for p in glob.glob('public/*.js') + ['public/index.html']:
    s = open(p, encoding='utf-8').read()
    for m in re.finditer('المساعد', s):
        line = s[:m.start()].count('\n') + 1
        print('LEFT', p, line, s[max(0, m.start() - 40):m.start() + 40].replace('\n', ' '))
