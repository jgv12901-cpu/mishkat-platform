# -*- coding: utf-8 -*-
import json, os, shutil

SRC = [
    ('/downloads/مذكرة-الرياضيات-2-الصف-الثاني-الثانوي-f5a7081b.pdf', 'g11-math.pdf', 'مذكرة الرياضيات ٢', 'g11', 'math'),
    ('/downloads/مذكرة-الفيزياء-2-الصف-الثاني-الثانوي-2935d58c.pdf', 'g11-physics.pdf', 'مذكرة الفيزياء ٢', 'g11', 'physics'),
    ('/downloads/مذكرة-الكيمياء-2-الصف-الثاني-الثانوي-098f88d1.pdf', 'g11-chemistry.pdf', 'مذكرة الكيمياء ٢', 'g11', 'chemistry'),
    ('/downloads/مذكرة-الأحياء-2-الصف-الثاني-الثانوي-e5da0e44.pdf', 'g11-biology.pdf', 'مذكرة الأحياء ٢', 'g11', 'biology'),
    ('/downloads/مذكرة-الكفايات-اللغوية-2-الصف-الثاني-الثانوي-fffbd26c.pdf', 'g11-arabic.pdf', 'مذكرة الكفايات اللغوية ٢', 'g11', 'arabic'),
    ('/downloads/مذكرة-اللغة-الإنجليزية-2-الصف-الثاني-الثانوي-a301c0f4.pdf', 'g11-english.pdf', 'مذكرة اللغة الإنجليزية ٢', 'g11', 'english'),
    ('/downloads/مذكرة-الدراسات-الإسلامية-2-الصف-الثاني-الثانوي-152c7de9.pdf', 'g11-islamic.pdf', 'مذكرة الدراسات الإسلامية ٢', 'g11', 'islamic'),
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
