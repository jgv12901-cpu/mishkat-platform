import json, io

d = json.load(io.open('/tmp/s114.json', encoding='utf-8'))['data']
t = d['ayahs'][0]['text']
print(repr(t[:90]))
print([hex(ord(c)) for c in t[:45]])
print('---')
print('has RAHEEM marker:', t.find('ٱلرَّحِيمِ'))
for probe in ['ٱلرَّحِيمِ', 'الرَّحِيمِ', 'ٱلرَّحِيم', 'الرحيم', 'ٱلرَّحِيمِ']:
    print(repr(probe), t.find(probe))
