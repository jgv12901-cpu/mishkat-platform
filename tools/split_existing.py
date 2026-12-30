import json, os, sys
sys.path.insert(0, 'build')
from splittext import write_text
LIVE_KEEP = set()
# احذف ملفات الأرقام القديمة اللي مش مربوطة بأي كتاب حيّ
orphans = [100,101,103,104,105,106,107,108,109,110,111]
removed = 0
for n in orphans:
    p = 'public/texts/%d.json' % n
    if os.path.exists(p):
        j = json.load(open(p, encoding='utf-8'))
        if 'parts' in j:
            os.remove(p); removed += 1
print('orphans removed', removed)
tot_chunks = 0; books = 0; total_chars = 0
for f in sorted(os.listdir('public/texts')):
    if not (f.endswith('.json') and f[:-5].isdigit()):
        continue
    p = 'public/texts/' + f
    j = json.load(open(p, encoding='utf-8'))
    if 'parts' not in j:
        continue
    body = '\n\n'.join(j['parts'])
    total_chars += len(body)
    tot_chunks += write_text(int(f[:-5]), j['title'], j.get('author', ''), body)
    books += 1
print('books', books, 'chars', total_chars, 'chunks', tot_chunks)
