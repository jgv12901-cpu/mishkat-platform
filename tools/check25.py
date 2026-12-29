import json, subprocess, time

time.sleep(40)
out = subprocess.run(['curl', '-s', 'https://mishkat.mishkat-edu.workers.dev/api/library/catalog'],
                     capture_output=True, text=True).stdout
d = json.loads(out)
b = d.get('books') or []
print('live books', len(b))
print('new25:', [(x['n'], x['title']) for x in b if x.get('n') in (159, 160)])
