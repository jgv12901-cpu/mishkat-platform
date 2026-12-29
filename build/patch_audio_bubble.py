# -*- coding: utf-8 -*-
"""Fix: audio bubble shows on every page while audio plays (not only non-lesson), sits above the orb."""
p = 'public/app.js'
s = open(p, encoding='utf-8').read()
old = '    const show = playing && !isLesson && !same;'
new = '    const show = playing && !same;'
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('bubble condition fixed')

p = 'public/style.css'
c = open(p, encoding='utf-8').read()
c = c.replace('.audio-bubble{\n  position:fixed; inset-inline:10px; bottom:calc(74px + env(safe-area-inset-bottom)); z-index:9000;',
              '.audio-bubble{\n  position:fixed; inset-inline:10px; bottom:calc(74px + env(safe-area-inset-bottom)); z-index:9400;')
if 'has-audio-bubble' not in c:
    c += '''
/* الكرة العائمة تختفي وقت ظهور فقاعة الصوت عشان ما تغطيهاش */
body:has(.audio-bubble.on) .mk-orb{opacity:0;pointer-events:none;transition:opacity .2s ease}
'''
open(p, 'w', encoding='utf-8').write(c)
print('css updated')

p = 'public/index.html'
h = open(p, encoding='utf-8').read().replace('style.css?v=111', 'style.css?v=112').replace('app.js?v=212', 'app.js?v=213')
open(p, 'w', encoding='utf-8').write(h)
print('bumped')
