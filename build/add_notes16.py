# -*- coding: utf-8 -*-
import json, os, shutil

SRC = [
    ('/downloads/مذكرة-التفسير-المسار-الشرعي-الصف-الثاني-الثانوي-5c8511cf.pdf', 'g11-tafsir.pdf', 'مذكرة التفسير (المسار الشرعي) ٢', 'g11', 'tafsir'),
    ('/downloads/مذكرة-التفسير-المسار-الشرعي-الصف-الثالث-الثانوي-7562fe7c.pdf', 'g12-tafsir.pdf', 'مذكرة التفسير (المسار الشرعي) ٣', 'g12', 'tafsir'),
    ('/downloads/مذكرة-النحو-المسار-الشرعي-الصف-الثاني-الثانوي-aba29ea7.pdf', 'g11-nahw.pdf', 'مذكرة النحو (المسار الشرعي) ٢', 'g11', 'nahw'),
    ('/downloads/مذكرة-النحو-المسار-الشرعي-الصف-الثالث-الثانوي-4b8054f6.pdf', 'g12-nahw.pdf', 'مذكرة النحو (المسار الشرعي) ٣', 'g12', 'nahw'),
    ('/downloads/مذكرة-المحاسبة-مسار-إدارة-الأعمال-الصف-الثاني-الثانوي-bdd9ac59.pdf', 'g11-acc.pdf', 'مذكرة المحاسبة (مسار إدارة الأعمال) ٢', 'g11', 'acc'),
    ('/downloads/مذكرة-المحاسبة-مسار-إدارة-الأعمال-الصف-الثالث-الثانوي-b618e992.pdf', 'g12-acc.pdf', 'مذكرة المحاسبة (مسار إدارة الأعمال) ٣', 'g12', 'acc'),
]
base = '/workspace/mishkat'
idx_path = base + '/public/notes/index.json'
items = json.load(open(idx_path, encoding='utf-8'))
have = {i['file'] for i in items}
for src, dest, title, grade, subject in SRC:
    if not os.path.exists(src):
        print('MISSING', src); continue
    shutil.copy(src, base + '/public/notes/' + dest)
    if '/notes/' + dest in have:
        print('already indexed', dest); continue
    items.append({'title': title, 'grade': grade, 'subject': subject, 'pages': 32, 'file': '/notes/' + dest})
    print('added', dest)
json.dump(items, open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
from collections import Counter
print('booklets', len(items), sorted(Counter(i['grade'] for i in items).items()))
