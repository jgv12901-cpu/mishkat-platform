# -*- coding: utf-8 -*-
"""Rebuild svg() from the first shipped version verbatim, adding only the spin wrapper."""
import subprocess

first = subprocess.run(['git', 'log', '--format=%H', '--follow', '--', 'public/assistant-orb.js'],
                       capture_output=True, text=True, cwd='/workspace/mishkat').stdout.split()[-1]
src = subprocess.run(['git', 'show', first + ':public/assistant-orb.js'],
                     capture_output=True, text=True, cwd='/workspace/mishkat').stdout

s0 = src.index('  function svg() {')
s1 = src.index('  function clamp(v, lo, hi)')
v1 = src[s0:s1]

# wrap the sphere layer in the spin group so the sphere turns while the glyph stays still
body = "      '<circle cx=\"50\" cy=\"50\" r=\"46\" fill=\"url(#orbBody)\"/>' +"
arc = "      '<path d=\"M74 68a34 34 0 0 1-33 22 34 34 0 0 1-25-11\" fill=\"none\" stroke=\"#ffffff\" stroke-opacity=\".35\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>' +"
v1 = v1.replace(body, "      '<g class=\"mk-orb-spin\">' +\n" + body, 1)
v1 = v1.replace(arc, arc + "\n      '</g>' +", 1)

p = '/workspace/mishkat/public/assistant-orb.js'
cur = open(p, encoding='utf-8').read()
c0 = cur.index('  function svg() {')
c1 = cur.index('  function clamp(v, lo, hi)')
cur = cur[:c0] + v1 + cur[c1:]
open(p, 'w', encoding='utf-8').write(cur)
print('svg restored from', first[:8])
print('gold leftovers:', sum(cur.count(x) for x in ('bulbGold', 'bulbGlow', 'c9a227', 'd9b74a')))

h = open('/workspace/mishkat/public/index.html', encoding='utf-8').read().replace('assistant-orb.js?v=14', 'assistant-orb.js?v=15')
open('/workspace/mishkat/public/index.html', 'w', encoding='utf-8').write(h)
print('bumped')
