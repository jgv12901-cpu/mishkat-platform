# -*- coding: utf-8 -*-
"""Rewrite the orb SVG: clean blue sphere + one gold lit bulb rising from the bottom (no text)."""
p = 'public/assistant-orb.js'
o = open(p, encoding='utf-8').read()

start = o.index('  function svg() {')
end = o.index('  function clamp(v, lo, hi)')
new = r'''  function svg() {
    return '' +
      '<svg viewBox="0 0 100 100" aria-hidden="true">' +
      '<defs>' +
      '<radialGradient id="orbBody" cx="34%" cy="26%" r="78%">' +
      '<stop offset="0%" stop-color="#dff3ff"/>' +
      '<stop offset="18%" stop-color="#8fd2ff"/>' +
      '<stop offset="45%" stop-color="#3f9fe8"/>' +
      '<stop offset="72%" stop-color="#1f6ec4"/>' +
      '<stop offset="100%" stop-color="#0f3f86"/>' +
      '</radialGradient>' +
      '<radialGradient id="orbGloss" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity=".9"/>' +
      '<stop offset="70%" stop-color="#ffffff" stop-opacity=".16"/>' +
      '<stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="orbRim" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#bfe9ff" stop-opacity=".9"/>' +
      '<stop offset="55%" stop-color="#3f9fe8" stop-opacity=".35"/>' +
      '<stop offset="100%" stop-color="#cfefff" stop-opacity=".85"/>' +
      '</linearGradient>' +
      '<radialGradient id="bulbGlow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#fff3c0" stop-opacity=".85"/>' +
      '<stop offset="58%" stop-color="#ffd964" stop-opacity=".38"/>' +
      '<stop offset="100%" stop-color="#ffd964" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="bulbGold" x1="0.2" y1="0" x2="0.8" y2="1">' +
      '<stop offset="0%" stop-color="#fdf0bb"/>' +
      '<stop offset="40%" stop-color="#e8c96a"/>' +
      '<stop offset="100%" stop-color="#c9a227"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<g class="mk-orb-spin">' +
      '<circle cx="50" cy="50" r="46" fill="url(#orbBody)"/>' +
      '<circle cx="50" cy="50" r="46" fill="none" stroke="url(#orbRim)" stroke-width="2.2"/>' +
      '<ellipse cx="36" cy="27" rx="17" ry="12" fill="url(#orbGloss)" transform="rotate(-22 36 27)"/>' +
      '<path d="M74 68a34 34 0 0 1-33 22 34 34 0 0 1-25-11" fill="none" stroke="#ffffff" stroke-opacity=".32" stroke-width="2.4" stroke-linecap="round"/>' +
      '<ellipse cx="50" cy="50" rx="40" ry="40" fill="none" stroke="#ffffff" stroke-opacity=".2" stroke-width="1.6" stroke-dasharray="10 18"/>' +
      '<ellipse cx="50" cy="50" rx="30" ry="38" fill="none" stroke="#cfefff" stroke-opacity=".26" stroke-width="1.3" stroke-dasharray="6 14"/>' +
      '</g>' +
      '<g>' +
      '<circle cx="50" cy="64" r="24" fill="url(#bulbGlow)"/>' +
      '<g stroke="#ffe6a2" stroke-width="2" stroke-linecap="round" stroke-opacity=".9">' +
      '<path d="M50 32v5"/><path d="M32 40l3.4 3.4"/><path d="M68 40l-3.4 3.4"/>' +
      '<path d="M26 60h5"/><path d="M69 60h5"/>' +
      '</g>' +
      '<circle cx="50" cy="62" r="13.5" fill="url(#bulbGold)" stroke="#f8e6ab" stroke-width="1.2"/>' +
      '<path d="M42 57.5a9 9 0 0 1 5.5-5.5" fill="none" stroke="#ffffff" stroke-opacity=".75" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M44.4 75.4h11.2l-1.1 4.2H45.5Z" fill="#d9b74a"/>' +
      '<path d="M45.2 79.8h9.6v2.9h-9.6Z" fill="#b8931f"/>' +
      '<path d="M45.6 82.9h8.8v2.9h-8.8Z" fill="#a2821a"/>' +
      '<path d="M46.1 86h7.8v3.4h-7.8Z" fill="#8a6d1f"/>' +
      '<path d="M46.6 89.6h6.8v5.4h-6.8Z" fill="#755d16"/>' +
      '</g>' +
      '</svg>';
  }

'''
o = o[:start] + new + o[end:]
open(p, 'w', encoding='utf-8').write(o)
print('svg rewritten; question marks left:', o.count('؟'))

p = 'public/index.html'
h = open(p, encoding='utf-8').read().replace('assistant-orb.js?v=12', 'assistant-orb.js?v=13')
open(p, 'w', encoding='utf-8').write(h)
print('bumped')
