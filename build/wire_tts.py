p = 'public/app.js'
s = open(p, encoding='utf-8').read()
blk = open('build/tts_block.js', encoding='utf-8').read()
anchor = 'async function route() {'
assert anchor in s and 'const TTS =' not in s
s = s.replace(anchor, blk + "\n" + anchor, 1)

# mount after each render
old = '    try { MINIWATCH.sync(); } catch (e) {}'
new = '    try { MINIWATCH.sync(); } catch (e) {}\n    try { TTS.mount(); } catch (e) {}'
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('tts wired')
