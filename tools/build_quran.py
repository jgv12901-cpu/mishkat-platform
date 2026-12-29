import json, io, os

rec = json.load(io.open('/tmp/reciters.json', encoding='utf-8'))
minsh = None
for r in rec['reciters']:
    for m in r.get('moshaf', []):
        if m['id'] == 112 and 'منشاوي' in r['name']:
            minsh = (r['name'], m['name'], m['server'])
print('reciter:', minsh)

meta = json.load(io.open('/tmp/surahs.json', encoding='utf-8'))['data']
surahs = [{
    'n': s['number'],
    'name': s['name'],
    'count': s['numberOfAyahs'],
    'place': 'مكية' if s['revelationType'] == 'Meccan' else 'مدنية',
} for s in meta]

# نصوص السور القصيرة (١٦ سورة) من الخط العثماني
texts = {}
for n in [1, 99, 100, 101, 102, 103, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114]:
    d = json.load(io.open('/tmp/s%d.json' % n, encoding='utf-8'))['data']
    ayahs = []
    for a in d['ayahs']:
        ayahs.append(a['text'].replace('\ufeff', '').strip())
    if n != 1 and ayahs and ayahs[0].startswith('بِسْمِ'):
        # البسملة ٤ كلمات مدمجة في أول آية عند هذا المصدر
        words = ayahs[0].split()
        if len(words) > 4:
            ayahs[0] = ' '.join(words[4:])
        else:
            ayahs.pop(0)
    texts[str(n)] = ayahs

out = {
    'source': 'التلاوة: محمد صديق المنشاوي (مرتل، حفص عن عاصم) عبر mp3quran.net — النص: الخط العثماني عبر AlQuran Cloud',
    'reciter': {
        'name': minsh[0],
        'style': 'مرتل — حفص عن عاصم',
        'server': minsh[2],
    },
    'surahs': surahs,
    'texts': texts,
}
os.makedirs('public/quran', exist_ok=True)
io.open('public/quran/index.json', 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, indent=1))
print('surahs', len(surahs), 'texts', len(texts), 'bytes', os.path.getsize('public/quran/index.json'))
print('s114 first ayah:', texts['114'][0])
print('s1 count:', len(texts['1']), texts['1'][0][:40])
