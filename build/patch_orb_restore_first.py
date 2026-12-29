# -*- coding: utf-8 -*-
"""Restore the very first orb glyph verbatim (the one shipped from the reference photo)."""
p = 'public/assistant-orb.js'
o = open(p, encoding='utf-8').read()

i = o.find("      '<g>' +")
j = o.find("      '</g>' +", i)
assert i > 0 and j > i

original = (
    "      '<g>' +\n"
    "      '<path d=\"M50 21.5c1.1 2.2 3.4 3.4 3.4 6.1 0 2.1-1.5 3.7-3.4 3.7s-3.4-1.6-3.4-3.7c0-2.7 2.3-3.9 3.4-6.1Z\" fill=\"#ffffff\" fill-opacity=\".95\"/>' +\n"
    "      '<path d=\"M35.5 34.5h29a2 2 0 0 1 2 2v1.6a2 2 0 0 1-2 2h-29a2 2 0 0 1-2-2v-1.6a2 2 0 0 1 2-2Z\" fill=\"#ffffff\" fill-opacity=\".96\"/>' +\n"
    "      '<path d=\"M37.6 41.6h24.8l-2.2 8.6H39.8Z\" fill=\"#ffffff\" fill-opacity=\".9\"/>' +\n"
    "      '<path d=\"M39.8 51.8h20.4l2.6 13.6a6 6 0 0 1-5.9 7.1H43.1a6 6 0 0 1-5.9-7.1Z\" fill=\"#ffffff\" fill-opacity=\".86\"/>' +\n"
    "      '<circle cx=\"50\" cy=\"61.5\" r=\"3.6\" fill=\"#2a7fd0\"/>' +\n"
    "      '<path d=\"M40 74.5h20\" stroke=\"#ffffff\" stroke-opacity=\".7\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>' +\n"
    "      '</g>' +"
)

o = o[:i] + original + o[j + len("      '</g>' +"):]

# drop the now-unused bulb gradients from defs
for frag in [
    "      '<radialGradient id=\"bulbGlow\" cx=\"50%\" cy=\"50%\" r=\"50%\">' +\n"
    "      '<stop offset=\"0%\" stop-color=\"#fff3c0\" stop-opacity=\".85\"/>' +\n"
    "      '<stop offset=\"58%\" stop-color=\"#ffd964\" stop-opacity=\".38\"/>' +\n"
    "      '<stop offset=\"100%\" stop-color=\"#ffd964\" stop-opacity=\"0\"/>' +\n"
    "      '</radialGradient>' +\n",
    "      '<linearGradient id=\"bulbGold\" x1=\"0.2\" y1=\"0\" x2=\"0.8\" y2=\"1\">' +\n"
    "      '<stop offset=\"0%\" stop-color=\"#fdf0bb\"/>' +\n"
    "      '<stop offset=\"40%\" stop-color=\"#e8c96a\"/>' +\n"
    "      '<stop offset=\"100%\" stop-color=\"#c9a227\"/>' +\n"
    "      '</linearGradient>' +\n",
]:
    o = o.replace(frag, '')

open(p, 'w', encoding='utf-8').write(o)
print('original glyph restored; bulb gradients left:', o.count('bulbGold'))

p = 'public/index.html'
h = open(p, encoding='utf-8').read().replace('assistant-orb.js?v=13', 'assistant-orb.js?v=14')
open(p, 'w', encoding='utf-8').write(h)
print('bumped')
