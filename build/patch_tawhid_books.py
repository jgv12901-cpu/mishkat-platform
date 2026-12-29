# -*- coding: utf-8 -*-
"""Inject the trusted-books block into the tawhid page and bump versions."""
p = 'public/app.js'
s = open(p, encoding='utf-8').read()
old = '''        ${bab.map((b, k) => `<a class="hx-ch" href="#/tawhid/${k + 1}"><span class="hx-chn">${k + 1}</span><span><b>${esc(b.t)}</b></span></a>`).join("")}
      </div>`;'''
new = '''        ${bab.map((b, k) => `<a class="hx-ch" href="#/tawhid/${k + 1}"><span class="hx-chn">${k + 1}</span><span><b>${esc(b.t)}</b></span></a>`).join("")}
      </div>
      ${booksBlock}`;'''
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('booksBlock injected')

p = 'public/index.html'
h = open(p, encoding='utf-8').read().replace('app.js?v=211', 'app.js?v=212')
open(p, 'w', encoding='utf-8').write(h)
print('bumped')
