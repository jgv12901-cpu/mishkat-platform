# -*- coding: utf-8 -*-
"""Orb: emerald glossy sphere (spin + pinned kept)."""
p = 'public/assistant-orb.js'
o = open(p, encoding='utf-8').read()
pairs = [
    ('stop-color="#fff6da"', 'stop-color="#e6fff4"'),
    ('stop-color="#e8cf8a"', 'stop-color="#a8f0cd"'),
    ('stop-color="#c9a227"', 'stop-color="#2fb37a"'),
    ('stop-color="#6a5320"', 'stop-color="#126b4a"'),
    ('stop-color="#1d1810"', 'stop-color="#052e20"'),
    ('stop-color="#f2dda0" stop-opacity=".9"', 'stop-color="#c9ffe6" stop-opacity=".9"'),
    ('stop-color="#c9a227" stop-opacity=".35"', 'stop-color="#3ddc9a" stop-opacity=".35"'),
    ('stop-color="#f7ecc4" stop-opacity=".85"', 'stop-color="#d9ffee" stop-opacity=".85"'),
    ('fill="#8a6d1f"', 'fill="#0e6b48"'),
    ('stroke="#f6e7b6"', 'stroke="#d8ffef"'),
    ('drop-shadow(0 10px 18px rgba(24,20,10,.42))', 'drop-shadow(0 10px 18px rgba(6,50,34,.45))'),
]
for a, b in pairs:
    o = o.replace(a, b)
open(p, 'w', encoding='utf-8').write(o)

p = 'public/style.css'
c = open(p, encoding='utf-8').read()
c = c.replace('background:radial-gradient(circle,rgba(201,162,39,.42) 0%,rgba(201,162,39,.14) 55%,transparent 72%)',
              'background:radial-gradient(circle,rgba(46,190,132,.40) 0%,rgba(46,190,132,.13) 55%,transparent 72%)')
open(p, 'w', encoding='utf-8').write(c)

p = 'public/index.html'
h = open(p, encoding='utf-8').read().replace('assistant-orb.js?v=8', 'assistant-orb.js?v=9').replace('style.css?v=109', 'style.css?v=110')
open(p, 'w', encoding='utf-8').write(h)
print('emerald applied')
