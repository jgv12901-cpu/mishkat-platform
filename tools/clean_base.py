import io

path = 'base/worker_bundle.js'
s = io.open(path, encoding='utf-8').read()
CM = '// ===== injected content batches ====='
marker = 'var LESSON_BY_ID = Object.fromEntries'
ci = s.find(CM)
mi = s.find(marker)
if ci >= 0 and mi > ci:
    s = s[:ci] + s[mi:]
    io.open(path, 'w', encoding='utf-8').write(s)
    print('stripped injected block; chars now', len(s))
else:
    print('nothing to strip', ci, mi)
print('has content region:', CM in s)
