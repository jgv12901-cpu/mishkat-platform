import io

# 1) app.js: pill «القرآن الكريم» بجانب pill «منصة مشكاة التعليمية» داخل الـhero
p = 'public/app.js'
s = io.open(p, encoding='utf-8').read()
old = '        <span class="pill gold">منصة مشكاة التعليمية</span>'
new = ('        <div class="hero-pills">\n'
       '          <span class="pill gold">منصة مشكاة التعليمية</span>\n'
       '          <a class="pill gold quran-pill" href="#/quran">'
       '<svg class="quran-pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
       '<path d="M12 6.4C10.2 5.1 7.8 4.5 5 4.5v12.4c2.8 0 5.2.6 7 1.9 1.8-1.3 4.2-1.9 7-1.9V4.5c-2.8 0-5.2.6-7 1.9Z"/>'
       '<path d="M12 6.4v12.4"/>'
       '<path d="M7.4 8.1h2.3M7.4 10.5h2.3M14.3 8.1h2.3M14.3 10.5h2.3"/></svg>'
       '<span>القرآن الكريم</span></a>\n'
       '        </div>')
assert old in s, 'hero pill not found'
s = s.replace(old, new, 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('app.js hero pill added')

# 2) index.html: إزالة الزر من الهيدر (نرجع الشعار زي ما كان)
h = 'public/index.html'
t = io.open(h, encoding='utf-8').read()
start = t.find('    <a id="quranFab"')
end = t.find('</a>', t.find('quran-fab-label')) + len('</a>\n')
if start >= 0 and end > start:
    t = t[:start] + t[end:]
t = t.replace('<div class="wrap bar">\n    <div class="brand-cluster">\n    <a class="brand" href="#/">',
              '<div class="wrap bar">\n    <a class="brand" href="#/">')
t = t.replace('    </a>\n    </div>\n    <div class="bar-actions">', '    </a>\n    <div class="bar-actions">')
t = t.replace('  <link rel="stylesheet" href="/quran-fab.css?v=4" />\n', '')
io.open(h, 'w', encoding='utf-8').write(t)
print('index.html cleaned:', 'quranFab' in t, 'brand-cluster' in t)
