# -*- coding: utf-8 -*-
"""Remove Al-Azhar from the live site, keeping the batch files in the project."""
import io, os, glob, shutil, re

def rd(p): return io.open(p, encoding='utf-8').read()
def wr(p, s): io.open(p, 'w', encoding='utf-8').write(s)

B = '/workspace/mishkat'
arch = B + '/build/azhar-archive'
os.makedirs(arch + '/lessons', exist_ok=True)
os.makedirs(arch + '/quizzes', exist_ok=True)
n_l = n_q = 0
for p in glob.glob(B + '/content/lessons/az-*.json'):
    shutil.move(p, arch + '/lessons/' + os.path.basename(p)); n_l += 1
for p in glob.glob(B + '/content/quizzes/az-*.json'):
    shutil.move(p, arch + '/quizzes/' + os.path.basename(p)); n_q += 1
print('archived lessons', n_l, 'quizzes', n_q)

p = B + '/base/worker_bundle.js'
s = rd(p)
lines = s.split('\n')
before = len(lines)
lines = [ln for ln in lines if not re.match(r'^\s*\["az-[psi]\d",', ln)]
print('grades removed:', before - len(lines))
wr(p, '\n'.join(lines))

p = B + '/public/app.js'
a = rd(p)
nav = '    ["#/azhar", "باب الأزهر", "book"],\n'
assert nav in a, 'nav line'
a = a.replace(nav, '', 1)
route = '    if (parts[0] === "azhar") return azharPage();\n'
assert route in a, 'route line'
a = a.replace(route, '', 1)
i = a.index('const AZHAR_STAGES = [')
j = a.index('async function assistant() {')
print('azhar code removed chars:', j - i)
a = a[:i] + a[j:]
wr(p, a)

p = B + '/public/style.css'
c = rd(p)
if 'body.mk-bubble-on .mk-orb' not in c:
    c += '''
/* orb and audio bubble share the bottom corner: orb hides while the bubble shows, bubble sits above it */
body.mk-bubble-on .mk-orb{opacity:0;pointer-events:none;transition:opacity .2s ease}
@media(max-width:520px){.audio-bubble{bottom:calc(84px + env(safe-area-inset-bottom))}}
'''
    wr(p, c)
    print('css orb/bubble separation added')
