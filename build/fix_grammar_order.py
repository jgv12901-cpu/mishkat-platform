# -*- coding: utf-8 -*-
"""Move the GRAMMAR const above its use (TDZ bug made the assistant fail instantly)."""
import io, re
p = '/workspace/mishkat/base/worker_bundle.js'
s = io.open(p, encoding='utf-8').read()

m = re.search(r'  const GRAMMAR = "[^"]*";\n', s)
assert m, 'GRAMMAR decl not found'
decl = m.group(0)
s = s[:m.start()] + s[m.end():]

anchor = '  const system = `'
i = s.index(anchor)
s = s[:i] + decl + s[i:]
io.open(p, 'w', encoding='utf-8').write(s)
print('GRAMMAR moved above system prompt')
