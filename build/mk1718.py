import io
s = io.open('/workspace/mishkat/build/lib34_batch.py', encoding='utf-8').read()
old = "SRCS = ['/downloads/batch16-eea5ac5f.json']"
new = ("SRCS = ['/downloads/batch17-90942bb7.json', '/downloads/batch18-08ecdf74.json', "
       "'/downloads/batch19-86bc2f0f.json', '/downloads/batch20-51c3abc4.json']")
assert old in s
s = s.replace(old, new, 1)
s = s.replace("open('build/lib-helper16.sql'", "open('build/lib-helper17.sql'")
io.open('/workspace/mishkat/build/lib1718.py', 'w', encoding='utf-8').write(s)
print('wrote build/lib1718.py')
