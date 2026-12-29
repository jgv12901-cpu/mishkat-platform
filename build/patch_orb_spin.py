# -*- coding: utf-8 -*-
"""Orb: sphere spins around itself; the lamp mark stays still."""
p = 'public/assistant-orb.js'
o = open(p, encoding='utf-8').read()

# wrap sphere visuals in a spinning group, keep the lamp mark outside it
o = o.replace("      '<circle cx=\"50\" cy=\"50\" r=\"46\" fill=\"url(#orbBody)\"/>'",
              "      '<g class=\"mk-orb-spin\">' +\n      '<circle cx=\"50\" cy=\"50\" r=\"46\" fill=\"url(#orbBody)\"/>'")
o = o.replace("      '<path d=\"M74 68a34 34 0 0 1-33 22 34 34 0 0 1-25-11\" fill=\"none\" stroke=\"#ffffff\" stroke-opacity=\".35\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>' +",
              "      '<path d=\"M74 68a34 34 0 0 1-33 22 34 34 0 0 1-25-11\" fill=\"none\" stroke=\"#ffffff\" stroke-opacity=\".35\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>' +\n      '<ellipse cx=\"50\" cy=\"50\" rx=\"40\" ry=\"40\" fill=\"none\" stroke=\"#ffffff\" stroke-opacity=\".22\" stroke-width=\"1.6\" stroke-dasharray=\"10 18\"/>' +\n      '<ellipse cx=\"50\" cy=\"50\" rx=\"30\" ry=\"38\" fill=\"none\" stroke=\"#eaf7ff\" stroke-opacity=\".28\" stroke-width=\"1.3\" stroke-dasharray=\"6 14\"/>' +\n      '</g>' +")
open(p, 'w', encoding='utf-8').write(o)
print('svg layered')

# CSS: spin animation on the sphere group only
p = 'public/style.css'
c = open(p, encoding='utf-8').read()
if 'mkOrbSpin' not in c:
    c += '''
.mk-orb-spin{transform-origin:50px 50px;animation:mkOrbSpin 9s linear infinite}
@keyframes mkOrbSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.mk-orb-spin{animation:none}}
'''
    open(p, 'w', encoding='utf-8').write(c)
print('css spin added')

p = 'public/index.html'
h = open(p, encoding='utf-8').read().replace('assistant-orb.js?v=6', 'assistant-orb.js?v=7').replace('style.css?v=107', 'style.css?v=108')
open(p, 'w', encoding='utf-8').write(h)
print('bumped')
