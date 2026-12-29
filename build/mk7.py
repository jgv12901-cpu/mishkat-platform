import io
s = io.open('/workspace/mishkat/build/lib34_batch.py', encoding='utf-8').read()
old = "SRCS = ['/downloads/batch16-eea5ac5f.json']"
new = "SRCS = ['/downloads/batch7-0fcabd7f.json']"
assert old in s
s = s.replace(old, new, 1)
s = s.replace("open('build/lib-helper16.sql'", "open('build/lib-helper18.sql'")
io.open('/workspace/mishkat/build/lib7.py', 'w', encoding='utf-8').write(s)
print('wrote build/lib7.py')
