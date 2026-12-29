# -*- coding: utf-8 -*-
import io, re
p = '/workspace/mishkat/public/style.css'
c = io.open(p, encoding='utf-8').read()
if 'hero-marquee inside the hero card' not in c:
    c += '''
/* hero-marquee inside the hero card: clip on mobile so it never spills past the rounded border */
.hero{overflow:hidden}
.hero .hero-marquee,.hero h1.hero-marquee{display:block;width:100%;max-width:100%;min-width:0;box-sizing:border-box;overflow:hidden;contain:paint}
.hero .hero-marquee-track{min-width:0;max-width:100%}
@media(max-width:430px){.hero .hero-marquee-track>span{padding-inline:.85rem}}
'''
    io.open(p, 'w', encoding='utf-8').write(c)
    print('marquee clip css added')

p = '/workspace/mishkat/public/index.html'
t = io.open(p, encoding='utf-8').read()
t = re.sub(r'style\.css\?v=\d+', 'style.css?v=115', t, count=1)
io.open(p, 'w', encoding='utf-8').write(t)
p = '/workspace/mishkat/public/sw.js'
t = io.open(p, encoding='utf-8').read()
t = re.sub(r'mishkat-v\d+', 'mishkat-v112', t, count=1)
io.open(p, 'w', encoding='utf-8').write(t)
print('style v115 / sw v112')
