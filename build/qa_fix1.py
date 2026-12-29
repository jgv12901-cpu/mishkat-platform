p = 'public/app.js'
s = open(p, encoding='utf-8').read()

# 1) AUDIO_BUBBLE: only when real playback, and never for lesson tracks (mini player owns those)
old = '''  function sync() {
    const el = QP.el;
    const has = !!(el && el.getAttribute("src"));
    const here = (QP.href || "").replace(/\\?.*$/, "");
    const now = (location.hash || "#/").replace(/\\?.*$/, "");
    const watchHref = (QP.n || "").indexOf("lesson:") === 0 ? "#/watch/" + QP.n.slice(7) : "";
    const same = (here && now === here) || (watchHref && now === watchHref);
    const show = has && !el.paused && !same;'''
new = '''  function sync() {
    const el = QP.el;
    const has = !!(el && el.getAttribute("src"));
    const playing = has && !el.paused && (el.currentTime > 0 || (el.duration || 0) > 0);
    const isLesson = (QP.n || "").indexOf("lesson:") === 0;
    const here = (QP.href || "").replace(/\\?.*$/, "");
    const now = (location.hash || "#/").replace(/\\?.*$/, "");
    const watchHref = isLesson ? "#/watch/" + QP.n.slice(7) : "";
    const same = (here && now === here) || (watchHref && now === watchHref);
    const show = playing && !isLesson && !same;'''
assert old in s, 'audio bubble sync'
s = s.replace(old, new, 1)

# 2) MINIWATCH: same stricter playback test
old2 = '''    const show = !!(id && el && el.getAttribute("src") && !el.paused && !onWatch);'''
new2 = '''    const playing = !!(el && el.getAttribute("src") && !el.paused && (el.currentTime > 0 || (el.duration || 0) > 0));
    const show = !!(id && playing && !onWatch);'''
assert old2 in s, 'mini sync'
s = s.replace(old2, new2, 1)

# 3) scroll to top on route change
old3 = '''  app.innerHTML = `<p class="small">جارٍ التحميل…</p>`;'''
new3 = '''  app.innerHTML = `<p class="small">جارٍ التحميل…</p>`;
  try { window.scrollTo({ top: 0, behavior: "auto" }); } catch (e) { window.scrollTo(0, 0); }'''
assert old3 in s, 'scroll'
s = s.replace(old3, new3, 1)

# 4) Arabic count wording in subject page hero
old4 = 'lessons.length + " درسًا بالترتيب."'
new4 = 'arCount(lessons.length, {one:"درس", two:"درسان", few:"دروس", many:"درسًا"}) + " بالترتيب."'
if old4 in s:
    s = s.replace(old4, new4, 1)

# 5) المتصدرين -> المتصدرون
s = s.replace('المتصدرين', 'المتصدرون')

open(p, 'w', encoding='utf-8').write(s)
print('app.js patched')
