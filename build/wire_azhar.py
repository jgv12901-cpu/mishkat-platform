# -*- coding: utf-8 -*-
"""Wire باب الأزهر: add Azhar grades + subjects to the catalog, import batch 01, render the section."""
import json, subprocess

B = '/workspace/mishkat'
d = json.load(open('/downloads/bab-azhar-batch01-d5e395af.json', encoding='utf-8'))

stage_names = {'az-p': 'ابتدائي أزهري', 'az-i': 'إعدادي أزهري', 'az-s': 'ثانوي أزهري'}
grade_rows = []
for st in d['section']['stages']:
    for g in st['grades']:
        grade_rows.append((g['id'], g['title'] + ' — ' + stage_names.get(st['id'], '')))

subject_names = {
    'quran': 'القرآن الكريم والتجويد',
    'tafsir': 'التفسير',
    'hadith': 'الحديث الشريف',
    'aqidah': 'التوحيد والعقيدة',
    'fiqh': 'الفقه',
    'sira': 'السيرة النبوية',
    'nahw': 'النحو',
    'sarf': 'الصرف',
    'balagha': 'البلاغة',
    'adab': 'الأدب والنصوص',
    'imla': 'الإملاء',
    'insha': 'الإنشاء',
    'khat': 'الخط العربي',
    'thaqafa': 'الثقافة الإسلامية',
}

p = B + '/base/worker_bundle.js'
s = open(p, encoding='utf-8').read()

# 1) grades
if '"az-p1"' not in s:
    add = ''.join('  ["%s", "%s"],\n' % (gid, name) for gid, name in grade_rows)
    old = '''  ["g12", "\\u0627\\u0644\\u0635\\u0641 \\u0627\\u0644\\u062b\\u0627\\u0644\\u062b \\u0627\\u0644\\u062b\\u0627\\u0646\\u0648\\u064a"]
].map(([id, name]) => ({ id, name }));'''
    new = '''  ["g12", "\\u0627\\u0644\\u0635\\u0641 \\u0627\\u0644\\u062b\\u0627\\u0644\\u062b \\u0627\\u0644\\u062b\\u0627\\u0646\\u0648\\u064a"],
''' + add.rstrip(',\n') + '''
].map(([id, name]) => ({ id, name }));'''
    assert old in s, 'grades anchor missing'
    s = s.replace(old, new, 1)
    print('grades added:', len(grade_rows))

# 2) subjects
if '"aqidah"' not in s:
    add = ''.join('  ["%s", "%s"],\n' % (k, v) for k, v in subject_names.items())
    old = '''  ["tahsili", "\\u0627\\u0644\\u062a\\u062d\\u0635\\u064a\\u0644\\u064a"]
].map(([id, name]) => ({ id, name }));'''
    new = '''  ["tahsili", "\\u0627\\u0644\\u062a\\u062d\\u0635\\u064a\\u0644\\u064a"],
''' + add.rstrip(',\n') + '''
].map(([id, name]) => ({ id, name }));'''
    assert old in s, 'subjects anchor missing'
    s = s.replace(old, new, 1)
    print('subjects added:', len(subject_names))

open(p, 'w', encoding='utf-8').write(s)

# 3) import lessons + quizzes
batch = {'lessons': d['lessons'], 'quizzes': d['quizzes']}
tmp = B + '/build/azhar_batch01.json'
json.dump(batch, open(tmp, 'w', encoding='utf-8'), ensure_ascii=False)
r = subprocess.run(['python3', 'build/import_helper_batch.py', 'build/azhar_batch01.json'],
                   capture_output=True, text=True, cwd=B)
print(r.stdout.strip()[-800:])
