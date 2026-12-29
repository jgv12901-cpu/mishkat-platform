# -*- coding: utf-8 -*-
"""Remove the «اسأل مشكاة» button/shortcuts; the floating bubble is the only entry."""
import re

p = 'public/app.js'
s = open(p, encoding='utf-8').read()

# 1) home hero CTA button
s = re.sub(r'\n\s*<a class="btn ghost" href="#/assistant">[^\n]*اسأل مشكاة[^\n]*</a>', '', s)

# 2) section chip on the home grid
s = re.sub(r'\n\s*\["#/assistant", "اسأل مشكاة"[^\]]*\],', '', s)

# 3) nav/drawer entry if present
s = re.sub(r'\n\s*items\.push\(\["#/assistant", "[^"]*", "bot"\]\);', '', s)

open(p, 'w', encoding='utf-8').write(s)
print('remaining mentions of اسأل مشكاة:', s.count('اسأل مشكاة'))
print('assistant links left:', s.count('#/assistant'))

p = 'public/index.html'
h = open(p, encoding='utf-8').read().replace('app.js?v=208', 'app.js?v=209')
open(p, 'w', encoding='utf-8').write(h)
print('bumped')
