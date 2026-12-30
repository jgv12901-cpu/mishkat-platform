# -*- coding: utf-8 -*-
"""Keep the hero marquee clipped inside the card but scrolling again on phones."""
import io, re
p = '/workspace/mishkat/public/style.css'
c = io.open(p, encoding='utf-8').read()

# drop the wrap rules added earlier
start = c.find('/* phone: hero marquee wraps into a normal caption instead of scrolling off the card */')
if start != -1:
    end = c.find('}\n', c.find('@media(max-width:520px){', start))
    # find the end of the media block (balanced braces)
    i = c.find('@media(max-width:520px){', start)
    depth = 0
    j = i
    while j < len(c):
        if c[j] == '{':
            depth += 1
        elif c[j] == '}':
            depth -= 1
            if depth == 0:
                j += 1
                break
        j += 1
    c = c[:start] + c[j:]

c += '''
/* phone: hero marquee keeps scrolling but stays clipped inside the card */
@media(max-width:520px){
  .hero .hero-marquee,.hero h1.hero-marquee{white-space:nowrap;overflow:hidden;width:100%;max-width:100%;min-width:0;box-sizing:border-box;-webkit-mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent);mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent)}
  .hero .hero-marquee-track{display:flex;width:max-content;max-width:none;animation:mishkat-marquee 16s linear infinite;transform:none}
  .hero .hero-marquee-track>span{display:block;white-space:nowrap;padding-inline:1rem;font-size:13px}
}
@media(max-width:520px) and (prefers-reduced-motion:reduce){
  .hero .hero-marquee-track{animation:none;transform:none}
}
'''
io.open(p, 'w', encoding='utf-8').write(c)
print('marquee motion restored on phones')

p = '/workspace/mishkat/public/index.html'
t = io.open(p, encoding='utf-8').read()
t = re.sub(r'style\.css\?v=\d+', 'style.css?v=117', t, count=1)
io.open(p, 'w', encoding='utf-8').write(t)
p = '/workspace/mishkat/public/sw.js'
t = io.open(p, encoding='utf-8').read()
t = re.sub(r'mishkat-v\d+', 'mishkat-v114', t, count=1)
io.open(p, 'w', encoding='utf-8').write(t)
print('style v117 / sw v114')
