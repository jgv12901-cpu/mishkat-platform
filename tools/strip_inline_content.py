import io, re, sys

path = 'base/worker_bundle.js'
s = io.open(path, encoding='utf-8').read()


def find_array(s, decl):
    i = s.find(decl)
    if i < 0:
        return None
    j = s.index('[', i)
    depth = 0
    k = j
    instr = False
    q = ''
    while k < len(s):
        c = s[k]
        if instr:
            if c == '\\':
                k += 2
                continue
            if c == q:
                instr = False
            k += 1
            continue
        if c in '"\'':
            instr = True
            q = c
            k += 1
            continue
        if c in '[{':
            depth += 1
        elif c in ']}':
            depth -= 1
            if depth == 0:
                break
        k += 1
    e = k + 1
    if e < len(s) and s[e] == ';':
        e += 1
    return (i, e)


spans = []
for decl in ['var LESSONS = [', 'var QUIZZES = [']:
    r = find_array(s, decl)
    print(decl, r, 'len', (r[1] - r[0]) if r else None)
    spans.append((r, decl))

for r, decl in sorted(spans, reverse=True):
    name = decl.split()[1]
    s = s[:r[0]] + '// CONTENT_INJECT:' + name + '\n' + s[r[1]:]

io.open(path, 'w', encoding='utf-8').write(s)
print('base bytes now', len(s))
print('markers present:', 'CONTENT_INJECT:LESSONS' in s, 'CONTENT_INJECT:QUIZZES' in s)
