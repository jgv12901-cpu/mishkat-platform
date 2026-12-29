import io, re

path = 'base/worker_bundle.js'
s = io.open(path, encoding='utf-8').read()

CONTENT_VARS = ['lessons', 'quizzes', 'lessons2', 'quizzes2', 'quizzes3', 'quizzes4', 'quizzes5',
                'quizzes6', 'quizzes7', 'lessons3', 'quizzes8', 'lessons4', 'quizzes9', 'lessons5', 'quizzes10']


def span_of(s, start):
    """start points at the first char of 'var NAME = '. Return end index of the literal."""
    j = s.index('=', start) + 1
    while s[j] in ' \n\t':
        j += 1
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
    e = k + 1
    if e < len(s) and s[e] == ';':
        e += 1
    return (start, e)


edits = []
for name in CONTENT_VARS + ['LESSONS', 'QUIZZES']:
    m = re.search(r'^var ' + name + r' = ', s, re.M)
    if not m:
        print('MISSING', name)
        continue
    a, b = span_of(s, m.start())
    edits.append((a, b, name))

edits.sort(reverse=True)
for a, b, name in edits:
    repl = '' if name not in ('LESSONS', 'QUIZZES') else ''
    s = s[:a] + repl + s[b:]
    print('removed', name, b - a, 'chars')

io.open(path, 'w', encoding='utf-8').write(s)
print('base chars now', len(s))
for probe in ['var lessons =', 'var LESSONS =', 'var QUIZZES =', 'var LESSON_BY_ID =', 'function subjectOf']:
    print(probe, '->', s.count(probe))
