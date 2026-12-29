# -*- coding: utf-8 -*-
"""Tawhid page: drop the author attribution and use a neutral heading."""
p = 'public/app.js'
s = open(p, encoding='utf-8').read()
old = '''        <h1 style="font-size:22px">${esc(d.title)}</h1>
        <p>${esc(d.author || "")} · ${bab.length} بابًا</p>'''
new = '''        <h1 style="font-size:22px">أبواب التوحيد</h1>
        <p>${bab.length} بابًا · تُقرأ أبوابها كاملة داخل المنصة</p>'''
assert old in s
s = s.replace(old, new, 1)

# same for the chapter page subtitle
old2 = '''<section class="quran-head" style="margin-top:10px"><h1 style="font-size:21px">${esc(b.t)}</h1><p>${esc(d.title)}</p></section>'''
new2 = '''<section class="quran-head" style="margin-top:10px"><h1 style="font-size:21px">${esc(b.t)}</h1><p>أبواب التوحيد</p></section>'''
if old2 in s:
    s = s.replace(old2, new2, 1)

open(p, 'w', encoding='utf-8').write(s)
print('tawhid attribution removed')

h = open('public/index.html', encoding='utf-8').read().replace('app.js?v=213', 'app.js?v=214')
open('public/index.html', 'w', encoding='utf-8').write(h)
print('bumped')
