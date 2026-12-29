# -*- coding: utf-8 -*-
"""Insert Azhar grades/subjects into GRADES and SUBJECTS arrays by index (robust to escapes)."""
import json, subprocess

B = '/workspace/mishkat'
d = json.load(open('/downloads/bab-azhar-batch01-d5e395af.json', encoding='utf-8'))
stage_names = {'az-p': 'ابتدائي أزهري', 'az-i': 'إعدادي أزهري', 'az-s': 'ثانوي أزهري'}
grade_rows = []
for st in d['section']['stages']:
    for g in st['grades']:
        grade_rows.append((g['id'], g['title'] + ' — ' + stage_names.get(st['id'], '')))

subject_names = {
    'quran': 'القرآن الكريم والتجويد', 'tafsir': 'التفسير', 'hadith': 'الحديث الشريف',
    'aqidah': 'التوحيد والعقيدة', 'fiqh': 'الفقه', 'sira': 'السيرة النبوية',
    'nahw': 'النحو', 'sarf': 'الصرف', 'balagha': 'البلاغة', 'adab': 'الأدب والنصوص',
    'imla': 'الإملاء', 'insha': 'الإنشاء', 'khat': 'الخط العربي', 'thaqafa': 'الثقافة الإسلامية',
}

p = B + '/base/worker_bundle.js'
s = open(p, encoding='utf-8').read()


def insert_before_close(src, var_name, rows):
    i = src.find('var ' + var_name + ' = [')
    assert i >= 0, var_name + ' missing'
    j = src.find('].map(([id, name]) => ({ id, name }));', i)
    assert j > i, var_name + ' close missing'
    block = ''
    for k, v in rows:
        block += '  ["%s", "%s"],\n' % (k, v)
    return src[:j] + block + src[j:]


if '"az-p1"' not in s:
    s = insert_before_close(s, 'GRADES', grade_rows)
    print('grades added', len(grade_rows))
if '"aqidah"' not in s:
    s = insert_before_close(s, 'SUBJECTS', list(subject_names.items()))
    print('subjects added', len(subject_names))
open(p, 'w', encoding='utf-8').write(s)

batch = {'lessons': d['lessons'], 'quizzes': d['quizzes']}
json.dump(batch, open(B + '/build/azhar_batch01.json', 'w', encoding='utf-8'), ensure_ascii=False)
r = subprocess.run(['python3', 'build/import_helper_batch.py', 'build/azhar_batch01.json'],
                   capture_output=True, text=True, cwd=B)
print(r.stdout.strip()[-600:])
