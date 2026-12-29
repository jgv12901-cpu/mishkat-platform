# -*- coding: utf-8 -*-
"""Orb mark: lit light bulb with a question mark inside (blue sphere spins)."""
p = 'public/assistant-orb.js'
o = open(p, encoding='utf-8').read()

i = o.find("      '<g>' +")
j = o.find("      '</g>' +", i)
if i >= 0 and j > i:
    new = (
        "      '<g>' +\n"
        "      '<defs><radialGradient id=\"bulbGlow\" cx=\"50%\" cy=\"50%\" r=\"50%\">' +\n"
        "      '<stop offset=\"0%\" stop-color=\"#fff3c4\" stop-opacity=\".95\"/>' +\n"
        "      '<stop offset=\"55%\" stop-color=\"#ffd964\" stop-opacity=\".55\"/>' +\n"
        "      '<stop offset=\"100%\" stop-color=\"#ffd964\" stop-opacity=\"0\"/>' +\n"
        "      '</radialGradient></defs>' +\n"
        "      '<circle cx=\"50\" cy=\"49\" r=\"26\" fill=\"url(#bulbGlow)\"/>' +\n"
        "      '<g stroke=\"#ffe79a\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-opacity=\".95\">' +\n"
        "      '<path d=\"M50 15v5\"/><path d=\"M31 23l3.6 3.6\"/><path d=\"M69 23l-3.6 3.6\"/>' +\n"
        "      '<path d=\"M24 45h5\"/><path d=\"M71 45h5\"/><path d=\"M31 66l3.6-3.6\"/><path d=\"M69 66l-3.6-3.6\"/>' +\n"
        "      '</g>' +\n"
        "      '<path d=\"M50 27.5a13.6 13.6 0 0 0-8 24.6v4.4h16v-4.4a13.6 13.6 0 0 0-8-24.6Z\" fill=\"#fffdf2\" stroke=\"#ffe9a8\" stroke-width=\"1.4\"/>' +\n"
        "      '<path d=\"M43.4 58.6h13.2v3.2H43.4Z\" fill=\"#f3d98a\"/>' +\n"
        "      '<path d=\"M43.9 63h12.2v2.8H43.9Z\" fill=\"#e3c46a\"/>' +\n"
        "      '<path d=\"M44.6 67.2h10.8v2.6H44.6Z\" fill=\"#d0ae52\"/>' +\n"
        "      '<text x=\"50\" y=\"52.5\" text-anchor=\"middle\" font-family=\"-apple-system,Segoe UI,Noto Sans Arabic,Arial,sans-serif\" font-size=\"15\" font-weight=\"700\" fill=\"#a9761a\">؟</text>' +\n"
        "      '</g>' +"
    )
    o = o[:i] + new + o[j + len("      '</g>' +"):]

open(p, 'w', encoding='utf-8').write(o)
print('bulb applied')

p = 'public/index.html'
h = open(p, encoding='utf-8').read().replace('assistant-orb.js?v=10', 'assistant-orb.js?v=11')
open(p, 'w', encoding='utf-8').write(h)
print('bumped')
