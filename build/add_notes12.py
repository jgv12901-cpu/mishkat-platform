# -*- coding: utf-8 -*-
import json, os, shutil

SRC = [
    # grade 3 secondary (g12)
    ('/downloads/مذكرة-الرياضيات-3-الصف-الثالث-الثانوي-71a40805.pdf', 'g12-math.pdf', 'مذكرة الرياضيات ٣', 'g12', 'math'),
    ('/downloads/مذكرة-الفيزياء-3-الصف-الثالث-الثانوي-18fb2355.pdf', 'g12-physics.pdf', 'مذكرة الفيزياء ٣', 'g12', 'physics'),
    ('/downloads/مذكرة-الكيمياء-3-الصف-الثالث-الثانوي-80bc8cb4.pdf', 'g12-chemistry.pdf', 'مذكرة الكيمياء ٣', 'g12', 'chemistry'),
    ('/downloads/مذكرة-الأحياء-3-الصف-الثالث-الثانوي-3e983c08.pdf', 'g12-biology.pdf', 'مذكرة الأحياء ٣', 'g12', 'biology'),
    ('/downloads/مذكرة-الكفايات-اللغوية-3-الصف-الثالث-الثانوي-65533fd4.pdf', 'g12-arabic.pdf', 'مذكرة الكفايات اللغوية ٣', 'g12', 'arabic'),
    ('/downloads/مذكرة-اللغة-الإنجليزية-3-الصف-الثالث-الثانوي-a2b0b97e.pdf', 'g12-english.pdf', 'مذكرة اللغة الإنجليزية ٣', 'g12', 'english'),
    ('/downloads/مذكرة-الدراسات-الإسلامية-3-الصف-الثالث-الثانوي-0e127b7c.pdf', 'g12-islamic.pdf', 'مذكرة الدراسات الإسلامية ٣', 'g12', 'islamic'),
    # digital skills for grades 2 and 3 secondary
    ('/downloads/مذكرة-المهارات-الرقمية-2-الصف-الثاني-الثانوي-51b964a1.pdf', 'g11-digital.pdf', 'مذكرة المهارات الرقمية ٢', 'g11', 'digital'),
    ('/downloads/مذكرة-المهارات-الرقمية-3-الصف-الثالث-الثانوي-a04cc42c.pdf', 'g12-digital.pdf', 'مذكرة المهارات الرقمية ٣', 'g12', 'digital'),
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
