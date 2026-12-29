# -*- coding: utf-8 -*-
"""Orb mark: gold lit bulb rising out of the bottom of the blue sphere."""
p = 'public/assistant-orb.js'
o = open(p, encoding='utf-8').read()

i = o.find("      '<g>' +")
j = o.find("      '</g>' +", i)
if i >= 0 and j > i:
    new = (
        "      '<g>' +\n"
        "      '<defs><radialGradient id=\"bulbGlow\" cx=\"50%\" cy=\"50%\" r=\"50%\">' +\n"
        "      '<stop offset=\"0%\" stop-color=\"#fff0b8\" stop-opacity=\".9\"/>' +\n"
        "      '<stop offset=\"60%\" stop-color=\"#ffd964\" stop-opacity=\".45\"/>' +\n"
        "      '<stop offset=\"100%\" stop-color=\"#ffd964\" stop-opacity=\"0\"/>' +\n"
        "      '</radialGradient>' +\n"
        "      '<linearGradient id=\"bulbGold\" x1=\"0\" y1=\"0\" x2=\"0.4\" y2=\"1\">' +\n"
        "      '<stop offset=\"0%\" stop-color=\"#fbeaa8\"/>' +\n"
        "      '<stop offset=\"45%\" stop-color=\"#e6c765\"/>' +\n"
        "      '<stop offset=\"100%\" stop-color=\"#c9a227\"/>' +\n"
        "      '</linearGradient></defs>' +\n"
        "      '<circle cx=\"50\" cy=\"74\" r=\"25\" fill=\"url(#bulbGlow)\"/>' +\n"
        "      '<g stroke=\"#f0d98d\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-opacity=\".95\">' +\n"
        "      '<path d=\"M50 38v5\"/><path d=\"M33 45l3.4 3.4\"/><path d=\"M67 45l-3.4 3.4\"/>' +\n"
        "      '<path d=\"M27 66h5\"/><path d=\"M68 66h5\"/>' +\n"
        "      '</g>' +\n"
        "      '<path d=\"M50 50a15 15 0 0 0-9 27.2v4.2h18v-4.2A15 15 0 0 0 50 50Z\" fill=\"url(#bulbGold)\" stroke=\"#f6e3a4\" stroke-width=\"1.2\"/>' +\n"
        "      '<path d=\"M42.8 82.2h14.4v3.4H42.8Z\" fill=\"#b8931f\"/>' +\n"
        "      '<path d=\"M43.4 86.6h13.2v3.2H43.4Z\" fill=\"#a2821a\"/>' +\n"
        "      '<path d=\"M44.2 90.8h11.6v4.2H44.2Z\" fill=\"#8a6d1f\"/>' +\n"
        "      '<text x=\"50\" y=\"75\" text-anchor=\"middle\" font-family=\"-apple-system,Segoe UI,Noto Sans Arabic,Arial,sans-serif\" font-size=\"15\" font-weight=\"700\" fill=\"#4a3a10\">؟</text>' +\n"
        "      '</g>' +"
    )
    o = o[:i] + new + o[j + len("      '</g>' +"):]

open(p, 'w', encoding='utf-8').write(o)
print('gold bulb from bottom applied')

p = 'public/index.html'
h = open(p, encoding='utf-8').read().replace('assistant-orb.js?v=11', 'assistant-orb.js?v=12')
open(p, 'w', encoding='utf-8').write(h)
print('bumped')
