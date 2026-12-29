import io, re

s = io.open('base/worker_bundle.js', encoding='utf-8').read()

# find all top-level declarations of the form "var NAME = [" or "var NAME = {" at column 0
for m in re.finditer(r'^var ([A-Za-z0-9_]+) = (\[|\{)', s, re.M):
    name = m.group(1)
    start = m.start()
    # measure span with bracket matching
    j = s.index(m.group(2), start)
    open_c = s[j]
    close_c = ']' if open_c == '[' else '}'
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
        if c == open_c:
            depth += 1
        elif c == close_c:
            depth -= 1
            if depth == 0:
                break
        k += 1
    print('%-28s chars=%-8d line=%d' % (name, k + 1 - start, s[:start].count('\n') + 1))
