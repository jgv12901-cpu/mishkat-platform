# -*- coding: utf-8 -*-
"""One library surface: the numbered index. Old ebooks page redirects there."""
import io, re
p = '/workspace/mishkat/public/app.js'
s = io.open(p, encoding='utf-8').read()

old = '    if (parts[0] === "ebooks") return EBooks.page();'
new = '    if (parts[0] === "ebooks") { location.replace("#/index"); return; }'
assert old in s, 'ebooks route anchor'
s = s.replace(old, new, 1)

old2 = '''      <a class="sec-tile" href="#/ebooks"><span class="sec-icon">${ico("cap")}</span><strong>كتب خارجية</strong><small>نصوص كلاسيكية في الملك العام، تُقرأ داخل المنصة</small></a>\n'''
assert old2 in s, 'ebooks tile anchor'
s = s.replace(old2, '', 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('app.js: ebooks redirects to index, tile removed')

p = '/workspace/mishkat/public/index.html'
t = io.open(p, encoding='utf-8').read()
t = t.replace('<script src="/ebooks.js?v=1"></script>\n', '')
t = re.sub(r'app\.js\?v=\d+', 'app.js?v=222', t, count=1)
io.open(p, 'w', encoding='utf-8').write(t)
print('ebooks.js dropped from index.html, app v222')

p = '/workspace/mishkat/public/sw.js'
t = io.open(p, encoding='utf-8').read()
t = re.sub(r'mishkat-v\d+', 'mishkat-v116', t, count=1)
io.open(p, 'w', encoding='utf-8').write(t)
print('sw v116')
