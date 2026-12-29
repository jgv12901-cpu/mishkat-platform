import json
import glob

fixed = 0
for f in glob.glob('content/lessons/*.json'):
    d = json.load(open(f, encoding='utf-8'))
    secs = d.get('sections') or []
    keep = [s for s in secs if len((s.get('body') or '').strip()) >= 40]
    if len(keep) != len(secs) and keep:
        d['sections'] = keep
        json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        fixed += 1
        print('fixed', f, len(secs), '->', len(keep))
print('total', fixed)
