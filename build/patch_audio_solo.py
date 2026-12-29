# -*- coding: utf-8 -*-
"""صوت واحد في المنصة + شيل صوت الجهاز + الفقاعة تفضل + مفيش إعادة تحميل والصوت شغال."""
import re, io

A = 'public/app.js'
S = 'public/students.js'
I = 'public/index.html'
W = 'public/sw.js'

def rd(p): return io.open(p, encoding='utf-8').read()
def wr(p, s): io.open(p, 'w', encoding='utf-8').write(s)

# ---------- app.js ----------
a = rd(A)

if 'mkRegisterAudio' not in a:
    anchor = 'window.__QP = QP;\n'
    assert anchor in a
    block = anchor + '''
// ===== صوت واحد بس في نفس الوقت: أي تشغيل بيوقف اللي قبله =====
const MK_AUDIOS = new Set();
function mkRegisterAudio(el) {
  if (!el || el.__mkSolo) return el;
  el.__mkSolo = true;
  MK_AUDIOS.add(el);
  el.addEventListener("play", () => { try { mkStopOthers(el); } catch (e) {} });
  return el;
}
function mkStopOthers(keep) {
  MK_AUDIOS.forEach((a) => {
    if (a === keep) return;
    try { if (!a.paused) a.pause(); } catch (e) {}
  });
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
}
function mkAnyAudioPlaying() {
  let on = false;
  MK_AUDIOS.forEach((a) => { try { if (!a.paused && !a.ended) on = true; } catch (e) {} });
  try { if (window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) on = true; } catch (e) {}
  return on;
}
window.mkRegisterAudio = mkRegisterAudio;
window.mkStopOthers = mkStopOthers;
window.mkAnyAudioPlaying = mkAnyAudioPlaying;
mkRegisterAudio(QP.el);
'''
    a = a.replace(anchor, block, 1)
    print('app: solo registry added')

# الفقاعة: تفضل ظاهرة طول ما فيه مقطع محمّل (واقف أو خلص) لحد ما يقفلها
old_sync = '''    const show = playing && !same;
    if (!show) { if (box) box.classList.remove("on"); return; }'''
new_sync = '''    // الفقاعة تفضل طول ما فيه مقطع محمّل — واقف أو خلّص — لحد ما المستخدم يقفلها
    const show = has && !same;
    try { document.body.classList.toggle("mk-bubble-on", show); } catch (e) {}
    if (!show) { if (box) box.classList.remove("on"); return; }'''
assert old_sync in a, 'bubble sync anchor missing'
a = a.replace(old_sync, new_sync, 1)
print('app: bubble stays on pause/end')

# مفيش مشغل مصغّر تاني مع الفقاعة
old_mini = '''  const show = !!key && !ownerVisible;'''
new_mini = '''  // المشغل المصغّر اتشال: فقاعة الصوت هي التحكم الوحيد — مفيش اتنين مع بعض
  const show = false;'''
assert old_mini in a, 'mini anchor missing'
a = a.replace(old_mini, new_mini, 1)
print('app: mini player retired')

# مفيش إعادة تحميل قسرية والصوت شغال
old_cb = '''    if (m && BUILD_TAG && m[1] !== BUILD_TAG) {
      try { if (typeof Sound !== "undefined" && Sound.whoosh) Sound.whoosh(); } catch (e) {}
      setTimeout(() => location.reload(), 220);
    }'''
new_cb = '''    if (m && BUILD_TAG && m[1] !== BUILD_TAG) {
      // مفيش إعادة تحميل والصوت شغال — بنستنى لحد ما يقف
      if (typeof mkAnyAudioPlaying === "function" && mkAnyAudioPlaying()) { setTimeout(checkBuild, 60000); return; }
      try { if (typeof Sound !== "undefined" && Sound.whoosh) Sound.whoosh(); } catch (e) {}
      setTimeout(() => {
        if (typeof mkAnyAudioPlaying === "function" && mkAnyAudioPlaying()) { setTimeout(checkBuild, 60000); return; }
        location.reload();
      }, 220);
    }'''
assert old_cb in a, 'checkBuild anchor missing'
a = a.replace(old_cb, new_cb, 1)
print('app: no forced reload while audio plays')

# صوت الجهاز: مرفوض تمامًا
old_speak = '''function speakText(text, btn) {
  const synth = window.speechSynthesis;'''
new_speak = '''function speakText(text, btn) {
  // صوت الجهاز (speechSynthesis) مرفوض: مفيش قراءة بصوت المتصفح
  return;
  const synth = window.speechSynthesis;'''
assert old_speak in a
a = a.replace(old_speak, new_speak, 1)

old_add = '''function addSpeak(el, text) {
  if (!el || el.querySelector(".speak")) return;'''
new_add = '''function addSpeak(el, text) {
  // زرار "اسمع الرد بصوت الجهاز" اتشال
  return;
  if (!el || el.querySelector(".speak")) return;'''
assert old_add in a
a = a.replace(old_add, new_add, 1)

a = a.replace('''function aiVoiceOn() {
  try { return localStorage.getItem("mk_ai_voice") !== "0"; } catch (e) { return true; }
}''', '''function aiVoiceOn() {
  // الوضع التلقائي لصوت الجهاز اتشال
  return false;
}''', 1)
print('app: device voice disabled')
wr(A, a)

# ---------- students.js ----------
s = rd(S)
if 'function mkReg(' not in s:
    anchor = '(function () {\n'
    assert anchor in s
    s = s.replace(anchor, anchor + '''  // أي مشغل صوت بيتسجل عندنا: صوت واحد بس في نفس الوقت
  function mkReg(a) {
    try { if (window.mkRegisterAudio) window.mkRegisterAudio(a); } catch (e) {}
    return a;
  }
''', 1)
    print('students: mkReg added')

def wrap_new_audio(src):
    out = []
    i = 0
    n = 0
    while True:
        j = src.find('new Audio(', i)
        if j < 0:
            out.append(src[i:])
            break
        # ابحث عن القوس المقفول
        k = j + len('new Audio(')
        depth = 1
        while k < len(src) and depth:
            c = src[k]
            if c == '(':
                depth += 1
            elif c == ')':
                depth -= 1
            elif c == '"':
                k += 1
                while k < len(src) and src[k] != '"':
                    k += 1
            k += 1
        seg = src[j:k]
        if seg.startswith('mkReg('):
            out.append(src[i:k])
        else:
            out.append(src[i:j] + 'mkReg(' + seg + ')')
            n += 1
        i = k
    return ''.join(out), n

s, cnt = wrap_new_audio(s)
print('students: wrapped new Audio calls =', cnt)

# صوت الجهاز في زرار الحديث: مفيش بديل جهاز
old_fb = '''        } else {
          const txt = (art.querySelector("p") || {}).innerText || "";
          if (!txt || !window.speechSynthesis) return;
          const u = new SpeechSynthesisUtterance(txt.slice(0, 1200));
          u.lang = "ar-SA";
          u.rate = 0.95;
          const vs = window.speechSynthesis.getVoices().filter((v) => /ar/i.test(v.lang));
          if (vs.length) u.voice = vs[0];
          u.onend = () => stopVoice();
          btn.classList.add("playing");
          window.speechSynthesis.speak(u);
        }'''
new_fb = '''        } else {
          // مفيش ملف مسجّل = مفيش صوت هنا خالص
          stopVoice();
        }'''
assert old_fb in s, 'hadith fallback anchor missing'
s = s.replace(old_fb, new_fb, 1)

# "اسمع الصفحة" بصوت الجهاز: يتشال
old_ra = '''  function injectReadAloud() {
    const hash = location.hash || "";'''
new_ra = '''  function injectReadAloud() {
    // "اسمع الصفحة" بصوت الجهاز اتشال بالكامل
    return;
    const hash = location.hash || "";'''
assert old_ra in s, 'readAloud anchor missing'
s = s.replace(old_ra, new_ra, 1)
wr(S, s)

# ---------- versions ----------
i = rd(I)
i2 = re.sub(r'app\.js\?v=\d+', 'app.js?v=217', i, count=1)
i2 = re.sub(r'students\.js\?v=\d+', 'students.js?v=202', i2, count=1)
assert i2 != i
wr(I, i2)

w = rd(W)
w2 = re.sub(r'const CACHE = "mishkat-v\d+";', 'const CACHE = "mishkat-v107";', w, count=1)
assert w2 != w
wr(W, w2)
print('versions bumped: app.js v217, students.js v202, sw v107')
