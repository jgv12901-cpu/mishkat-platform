import json, glob, collections
n = t = 0
c = collections.Counter()
for f in glob.glob('content/lessons/*.json'):
    d = json.load(open(f)); n += 1
    if d.get('term'):
        t += 1
        c[(d.get('grade'), d.get('subject'), d.get('term'))] += 1
print('lessons', n, 'with term', t)
for k in sorted(c): print(k, c[k])
