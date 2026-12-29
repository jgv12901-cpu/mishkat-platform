# -*- coding: utf-8 -*-
"""Orb: pinned to the bottom corner (no auto-lift) and recoloured to the logo palette."""
import re

# 1) JS: drop the auto-lift
p = 'public/assistant-orb.js'
o = open(p, encoding='utf-8').read()
i = o.find('    function lift() {')
if i >= 0:
    j = o.find('    window.addEventListener("resize", lift);', i)
    if j > i:
        o = o[:i] + '    a.style.setProperty("--orb-lift", "0px");\n' + o[j + len('    window.addEventListener("resize", lift);'):]

# 2) SVG colours: logo palette (dark + gold)
o = o.replace('stop-color="#dff3ff"', 'stop-color="#fff6da"')
o = o.replace('stop-color="#8fd2ff"', 'stop-color="#e8cf8a"')
o = o.replace('stop-color="#3f9fe8"', 'stop-color="#c9a227"')
o = o.replace('stop-color="#1f6ec4"', 'stop-color="#6a5320"')
o = o.replace('stop-color="#0f3f86"', 'stop-color="#1d1810"')
o = o.replace('stop-color="#bfe9ff" stop-opacity=".9"', 'stop-color="#f2dda0" stop-opacity=".9"')
o = o.replace('stop-color="#7ec8ff" stop-opacity=".25"', 'stop-color="#c9a227" stop-opacity=".35"')
o = o.replace('stop-color="#cfefff" stop-opacity=".85"', 'stop-color="#f7ecc4" stop-opacity=".85"')
o = o.replace('fill="#2a7fd0"', 'fill="#8a6d1f"')
o = o.replace('stroke="#eaf7ff"', 'stroke="#f6e7b6"')
o = o.replace('drop-shadow(0 10px 18px rgba(12,50,110,.38))', 'drop-shadow(0 10px 18px rgba(24,20,10,.42))')
open(p, 'w', encoding='utf-8').write(o)
print('orb js updated')

# 3) CSS: pinned bottom corner, smaller, no lift
p = 'public/style.css'
c = open(p, encoding='utf-8').read()
c = c.replace('.mk-orb{position:fixed;left:10px;bottom:calc(14px + var(--orb-lift,0px) + env(safe-area-inset-bottom));width:74px;height:74px;',
              '.mk-orb{position:fixed;left:6px;bottom:calc(6px + env(safe-area-inset-bottom));width:58px;height:58px;')
c = c.replace('@media(min-width:760px){.mk-orb{width:80px;height:80px;left:22px;bottom:calc(18px + var(--orb-lift,0px) + env(safe-area-inset-bottom))}}',
              '@media(min-width:760px){.mk-orb{width:64px;height:64px;left:14px;bottom:calc(10px + env(safe-area-inset-bottom))}}')
c = c.replace('background:radial-gradient(circle,rgba(122,196,255,.45) 0%,rgba(122,196,255,.12) 55%,transparent 72%)',
              'background:radial-gradient(circle,rgba(201,162,39,.42) 0%,rgba(201,162,39,.14) 55%,transparent 72%)')
c = c.replace('.mk-orb-tip{position:absolute;inset-inline-start:0;top:calc(100% + 6px);white-space:nowrap;font-size:10.5px;font-weight:700;color:#0f3f86;background:rgba(255,255,255,.92);border:1px solid rgba(63,159,232,.45)',
              '.mk-orb-tip{position:absolute;inset-inline-start:0;top:auto;bottom:calc(100% + 6px);white-space:nowrap;font-size:10.5px;font-weight:700;color:#3a2f12;background:rgba(255,253,246,.96);border:1px solid rgba(201,162,39,.55)')
open(p, 'w', encoding='utf-8').write(c)
print('css updated')

p = 'public/index.html'
h = open(p, encoding='utf-8').read().replace('assistant-orb.js?v=7', 'assistant-orb.js?v=8').replace('style.css?v=108', 'style.css?v=109')
open(p, 'w', encoding='utf-8').write(h)
print('bumped')
