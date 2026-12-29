# -*- coding: utf-8 -*-
"""Orb: glossy blue sphere with a still lamp that carries a question mark."""
p = 'public/assistant-orb.js'
o = open(p, encoding='utf-8').read()

# colours back to glossy blue
pairs = [
    ('stop-color="#e6fff4"', 'stop-color="#dff3ff"'),
    ('stop-color="#a8f0cd"', 'stop-color="#8fd2ff"'),
    ('stop-color="#2fb37a"', 'stop-color="#3f9fe8"'),
    ('stop-color="#126b4a"', 'stop-color="#1f6ec4"'),
    ('stop-color="#052e20"', 'stop-color="#0f3f86"'),
    ('stop-color="#c9ffe6" stop-opacity=".9"', 'stop-color="#bfe9ff" stop-opacity=".9"'),
    ('stop-color="#3ddc9a" stop-opacity=".35"', 'stop-color="#7ec8ff" stop-opacity=".25"'),
    ('stop-color="#d9ffee" stop-opacity=".85"', 'stop-color="#cfefff" stop-opacity=".85"'),
    ('stroke="#d8ffef"', 'stroke="#cfefff"'),
    ('drop-shadow(0 10px 18px rgba(6,50,34,.45))', 'drop-shadow(0 10px 18px rgba(12,50,110,.40))'),
]
for a, b in pairs:
    o = o.replace(a, b)

# replace the mark group (lamp with question mark)
i = o.find("      '<g>' +")
j = o.find("      '</g>' +", i)
if i >= 0 and j > i:
    new = (
        "      '<g>' +\n"
        "      '<path d=\"M45 27a5.2 5.2 0 0 1 10 0\" fill=\"none\" stroke=\"#ffffff\" stroke-opacity=\".95\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>' +\n"
        "      '<path d=\"M39.6 30.4h20.8a2.4 2.4 0 0 1 2.4 2.4v1.6H37.2v-1.6a2.4 2.4 0 0 1 2.4-2.4Z\" fill=\"#ffffff\" fill-opacity=\".97\"/>' +\n"
        "      '<path d=\"M37.8 35.4h24.4v4.4H37.8Z\" fill=\"#ffffff\" fill-opacity=\".82\"/>' +\n"
        "      '<path d=\"M37.6 40.6h24.8v17.6a12.4 12.4 0 0 1-12.4 12.4 12.4 12.4 0 0 1-12.4-12.4Z\" fill=\"#ffffff\" fill-opacity=\".95\"/>' +\n"
        "      '<path d=\"M41.8 73h16.4l1.4 3.4a2 2 0 0 1-1.9 2.7H42.3a2 2 0 0 1-1.9-2.7Z\" fill=\"#ffffff\" fill-opacity=\".88\"/>' +\n"
        "      '<text x=\"50\" y=\"59\" text-anchor=\"middle\" font-family=\"-apple-system,Segoe UI,Noto Sans Arabic,Arial,sans-serif\" font-size=\"19\" font-weight=\"700\" fill=\"#1b5fa8\">؟</text>' +\n"
        "      '</g>' +"
    )
    o = o[:i] + new + o[j + len("      '</g>' +"):]

open(p, 'w', encoding='utf-8').write(o)
print('lamp with question mark applied')

p = 'public/style.css'
c = open(p, encoding='utf-8').read()
c = c.replace('background:radial-gradient(circle,rgba(46,190,132,.40) 0%,rgba(46,190,132,.13) 55%,transparent 72%)',
              'background:radial-gradient(circle,rgba(122,196,255,.45) 0%,rgba(122,196,255,.12) 55%,transparent 72%)')
open(p, 'w', encoding='utf-8').write(c)

p = 'public/index.html'
h = open(p, encoding='utf-8').read().replace('assistant-orb.js?v=9', 'assistant-orb.js?v=10').replace('style.css?v=110', 'style.css?v=111')
open(p, 'w', encoding='utf-8').write(h)
print('bumped')
