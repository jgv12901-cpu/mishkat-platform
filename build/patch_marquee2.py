# -*- coding: utf-8 -*-
"""On phones the hero marquee becomes a wrapped caption: no scroll, no clipped letters."""
import io, re
p = '/workspace/mishkat/public/style.css'
c = io.open(p, encoding='utf-8').read()
if 'phone: hero marquee wraps' not in c:
    c += '''
/* phone: hero marquee wraps into a normal caption instead of scrolling off the card */
@media(max-width:520px){
  .hero .hero-marquee,.hero h1.hero-marquee{white-space:normal;overflow:visible;height:auto;-webkit-mask-image:none;mask-image:none;padding:7px 10px}
  .hero .hero-marquee-track{animation:none;transform:none;width:auto;max-width:100%;display:block}
  .hero .hero-marquee-track>span{display:none}
  .hero .hero-marquee-track>span:first-child{display:block;white-space:normal;padding-inline:0;text-align:center;font-size:13px;line-height:1.75}
}
'''
    io.open(p, 'w', encoding='utf-8').write(c)
    print('phone marquee wrap added')

p = '/workspace/mishkat/public/index.html'
t = io.open(p, encoding='utf-8').read()
t = re.sub(r'style\.css\?v=\d+', 'style.css?v=116', t, count=1)
io.open(p, 'w', encoding='utf-8').write(t)
p = '/workspace/mishkat/public/sw.js'
t = io.open(p, encoding='utf-8').read()
t = re.sub(r'mishkat-v\d+', 'mishkat-v113', t, count=1)
io.open(p, 'w', encoding='utf-8').write(t)
print('style v116 / sw v113')
