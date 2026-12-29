import json, io, re
for n in ['114', '116', '121', '131']:
    s = io.open('/workspace/mishkat/public/texts/%s.json' % n, encoding='utf-8').read()
    try:
        d = json.loads(s)
    except Exception as e:
        print(n, 'bad json', e); continue
    print('==', n, d.get('title') or d.get('name'), '| grade', d.get('grade'), '| subject', d.get('subject'))
    for m in re.finditer('أزهري', s):
        print('   ...', s[max(0, m.start() - 100):m.start() + 70].replace('\n', ' '))
