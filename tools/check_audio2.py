import json, subprocess, time
time.sleep(45)
idx = subprocess.run(['curl', '-s', 'https://mishkat.mishkat-edu.workers.dev/audio/lessons/index.json'],
                     capture_output=True, text=True).stdout
ids = json.loads(idx)
print('audio index', len(ids))
f = 'g8-sci-tahara.mp3' if 'g8-sci-tahara.mp3' in ids else ids[-1] + '.mp3'
code = subprocess.run(['curl', '-s', '-o', '/dev/null', '-w', '%{http_code}',
                       'https://mishkat.mishkat-edu.workers.dev/audio/lessons/' + f],
                      capture_output=True, text=True).stdout
print('sample', f, code)
