import json, io

d = json.load(io.open('/tmp/reciters.json', encoding='utf-8'))
rs = d['reciters']
print('reciters', len(rs))
for r in rs:
    if 'منشاوي' in r['name']:
        print(r['id'], r['name'])
        for m in r.get('moshaf', []):
            print('   ', m['id'], m['name'], '|', m['server'], '| surahs', m['surah_total'])

s = json.load(io.open('/tmp/surahs.json', encoding='utf-8'))['data']
print('surahs', len(s))
print(s[0]['number'], s[0]['name'], s[0]['numberOfAyahs'], s[0]['revelationType'])
