p = 'public/students.js'
s = open(p, encoding='utf-8').read()

# 1) settings text: the adhan does show a bubble
old_txt = 'يُؤذَّن في وقته وفق توقيت جهازك، دون أي شريط على الشاشة'
new_txt = 'يُؤذَّن في وقته وفق توقيت جهازك، وتظهر فقاعة صغيرة باسم الصلاة مع زر إسكات'
assert old_txt in s
s = s.replace(old_txt, new_txt, 1)

# 2) don't burn the daily flag before playback succeeds
old_play = '''    const dayKey = "mk_adhan_day_" + new Date().toDateString() + "_" + key;
    if (localStorage.getItem(dayKey) === "1") return;
    localStorage.setItem(dayKey, "1");'''
new_play = '''    const dayKey = "mk_adhan_day_" + new Date().toDateString() + "_" + key;
    if (localStorage.getItem(dayKey) === "1") return;
    const markDone = () => { try { localStorage.setItem(dayKey, "1"); } catch (e) {} };'''
assert old_play in s
s = s.replace(old_play, new_play, 1)

old_play2 = '''      const pr = prState.audio.play();
      if (pr && pr.catch) pr.catch(() => {});'''
new_play2 = '''      const pr = prState.audio.play();
      if (pr && pr.then) pr.then(markDone).catch(() => {});
      else markDone();'''
assert old_play2 in s
s = s.replace(old_play2, new_play2, 1)

# 3) bubble close also marks done
old_close = '''    document.getElementById("adhanClose").addEventListener("click", () => {
      try { if (au) { au.pause(); au.currentTime = 0; } } catch (e) {}
      b.remove();
    });'''
new_close = '''    document.getElementById("adhanClose").addEventListener("click", () => {
      try { if (au) { au.pause(); au.currentTime = 0; } } catch (e) {}
      try { if (window.__MK_ADHAN_DONE) window.__MK_ADHAN_DONE(); } catch (e) {}
      b.remove();
    });'''
assert old_close in s
s = s.replace(old_close, new_close, 1)

old_bubble = '''  function prBubble(key) {
    const old = document.getElementById("adhanBubble");'''
new_bubble = '''  function prBubble(key) {
    try { window.__MK_ADHAN_DONE = window.__MK_ADHAN_DONE || null; } catch (e) {}
    const old = document.getElementById("adhanBubble");'''
s = s.replace(old_bubble, new_bubble, 1)

open(p, 'w', encoding='utf-8').write(s)
print('students patched')
