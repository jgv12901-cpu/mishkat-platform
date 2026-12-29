import json, glob
bad = 0
for f in glob.glob('content/lessons/*.json'):
    d = json.load(open(f))
    empt = [i for i, s in enumerate(d.get('sections', [])) if len((s.get('body') or '').strip()) < 40]
    if empt:
        bad += 1
        print(f, d.get('title'), 'empty', empt)
print('lessons with empty sections:', bad)
