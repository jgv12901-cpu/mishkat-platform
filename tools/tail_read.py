import json, io
p = '/tmp/tail3.log'
n = 0
for line in io.open(p, encoding='utf-8', errors='replace'):
    line = line.strip()
    if not line.startswith('{'):
        continue
    try:
        d = json.loads(line)
    except Exception:
        continue
    n += 1
    url = (d.get('event') or {}).get('request', {}).get('url')
    print('event', url, '| outcome', d.get('outcome'), '| wall', d.get('wallTime'), '| logs', len(d.get('logs') or []), '| exc', len(d.get('exceptions') or []))
    for lg in d.get('logs') or []:
        print('   LOG', lg.get('level'), str(lg.get('message'))[:300])
    for ex in d.get('exceptions') or []:
        print('   EXC', str(ex)[:400])
print('lines', n)
