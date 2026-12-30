# -*- coding: utf-8 -*-
"""Clean rewrite of the hero marquee rules: scrolling, clipped inside the card."""
import io, re
p = '/workspace/mishkat/public/style.css'
c = io.open(p, encoding='utf-8').read()

marker = '/* hero-marquee inside the hero card'
i = c.find(marker)
assert i != -1, 'marker not found'
c = c[:i]

c += '''/* hero marquee: scrolls continuously, clipped inside the hero card on every width */
.hero{overflow:hidden}
.hero .hero-marquee,.hero h1.hero-marquee{display:block;width:100%;max-width:100%;min-width:0;box-sizing:border-box;overflow:hidden;white-space:nowrap;line-height:1.7;padding:6px 0;margin:0 0 10px}
.hero .hero-marquee-track{display:flex;width:max-content;animation:mishkat-marquee 16s linear infinite}
.hero .hero-marquee-track>span{flex:0 0 auto;white-space:nowrap;padding-inline:1.25rem}
@media(max-width:520px){
  .hero .hero-marquee,.hero h1.hero-marquee{font-size:14px;line-height:1.75;padding:6px 0}
  .hero .hero-marquee-track>span{padding-inline:1rem}
}
@media(prefers-reduced-motion:reduce){
  .hero .hero-marquee-track{animation:none;transform:none}
}
'''
io.open(p, 'w', encoding='utf-8').write(c)
print('marquee css rewritten; file ends with:', c[-120:].replace('\n', ' '))

p = '/workspace/mishkat/public/index.html'
t = io.open(p, encoding='utf-8').read()
t = re.sub(r'style\.css\?v=\d+', 'style.css?v=118', t, count=1)
io.open(p, 'w', encoding='utf-8').write(t)
p = '/workspace/mishkat/public/sw.js'
t = io.open(p, encoding='utf-8').read()
t = re.sub(r'mishkat-v\d+', 'mishkat-v115', t, count=1)
io.open(p, 'w', encoding='utf-8').write(t)
print('style v118 / sw v115')
