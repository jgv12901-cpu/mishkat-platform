# -*- coding: utf-8 -*-
"""Clean remaining visible «المساعد» wording + orb fixed-bottom behaviour."""
p = 'public/app.js'
s = open(p, encoding='utf-8').read()
reps = [
    ('مراجعة أسئلة المساعد', 'مراجعة الأسئلة المولّدة'),
    ('أسئلة إضافية ولّدها المساعد من نفس الدرس', 'أسئلة إضافية ولّدتها مشكاة من نفس الدرس'),
    ('المساعد يكتب أسئلة جديدة من محتوى الدرس', 'مشكاة تكتب أسئلة جديدة من محتوى الدرس'),
    ('المساعد بيكتب الأسئلة…', 'مشكاة بتكتب الأسئلة…'),
    ('مساعد يكتب', 'مشكاة تكتب'),
    ('ليكتب المساعد أسئلة جديدة منه', 'لتكتب مشكاة أسئلة جديدة منه'),
    ('اكتب سؤالك والمساعد هيجاوب.', 'اكتب سؤالك وهيتم الرد عليه.'),
]
for a, b in reps:
    s = s.replace(a, b)
open(p, 'w', encoding='utf-8').write(s)
print('app.js cleaned')

# orb: fixed bottom, only moves when dragged
p = 'public/assistant-orb.js'
o = open(p, encoding='utf-8').read()
o = o.replace('/* مشكاة — كرة المساعد الدراسي العائمة (شكل زجاجي أزرق ثلاثي الأبعاد) */',
              '/* مشكاة — الكرة العائمة (شكل زجاجي أزرق ثلاثي الأبعاد) */')
# add auto-lift logic at the end of mount()
marker = '    document.documentElement.classList.add("has-orb");'
if marker in o and 'function lift()' not in o:
    o = o.replace(marker, marker + '''

    // الكرة ثابتة تحت، وبترتفع لوحدهلما يكون فيه زر ثابت أو مشغل صوت في الأسفل
    function lift() {
      var extra = 0;
      try {
        if (document.body.classList.contains("has-cta")) extra += 78;
        var ab = document.querySelector(".audio-bubble.on");
        if (ab) extra += 66;
        var mw = document.querySelector(".mini-watch.on, .mini-watch[style*='flex']");
        if (mw && mw.offsetParent !== null) extra += 66;
      } catch (e) {}
      a.style.setProperty("--orb-lift", extra + "px");
    }
    lift();
    setInterval(lift, 900);
    window.addEventListener("scroll", lift, { passive: true });''', 1)
open(p, 'w', encoding='utf-8').write(o)
print('orb lift added')

# CSS: fixed bottom default
p = 'public/style.css'
c = open(p, encoding='utf-8').read()
c = c.replace('.mk-orb{position:fixed;left:10px;bottom:calc(176px + env(safe-area-inset-bottom));width:74px;height:74px;',
              '.mk-orb{position:fixed;left:10px;bottom:calc(14px + var(--orb-lift,0px) + env(safe-area-inset-bottom));width:74px;height:74px;')
c = c.replace('@media(min-width:760px){.mk-orb{width:80px;height:80px;left:22px;bottom:calc(120px + env(safe-area-inset-bottom))}}',
              '@media(min-width:760px){.mk-orb{width:80px;height:80px;left:22px;bottom:calc(18px + var(--orb-lift,0px) + env(safe-area-inset-bottom))}}')
open(p, 'w', encoding='utf-8').write(c)
print('css updated')

p = 'public/index.html'
h = open(p, encoding='utf-8').read().replace('style.css?v=106', 'style.css?v=107').replace('app.js?v=207', 'app.js?v=208').replace('assistant-orb.js?v=4', 'assistant-orb.js?v=5')
open(p, 'w', encoding='utf-8').write(h)
print('versions bumped')
