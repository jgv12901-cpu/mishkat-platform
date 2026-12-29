import json, subprocess, time
time.sleep(45)
out = subprocess.run(['curl', '-s', 'https://mishkat.mishkat-edu.workers.dev/api/library/catalog'],
                     capture_output=True, text=True).stdout
b = (json.loads(out).get('books') or [])
print('live books', len(b))
print('new26:', [(x['n'], x['title']) for x in b if x.get('n') == 161])
