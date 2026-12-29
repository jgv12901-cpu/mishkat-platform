p = 'public/app.js'
s = open(p, encoding='utf-8').read()

old = 'try { TTS.init(); } catch (e) {}'
new = '// أ/ حمادة طلب إلغاء صوت المتصفح: كل شيء بصوت مسجّل. الكود باقٍ معطّلًا.\ntry { if (false) TTS.init(); } catch (e) {}'
assert old in s
s = s.replace(old, new, 1)

old2 = '    try { TTS.mount(); } catch (e) {}'
new2 = '    try { if (false) TTS.mount(); } catch (e) {}'
assert old2 in s
s = s.replace(old2, new2, 1)

open(p, 'w', encoding='utf-8').write(s)
print('tts disabled')
