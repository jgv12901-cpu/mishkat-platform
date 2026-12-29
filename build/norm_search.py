p = 'public/app.js'
s = open(p, encoding='utf-8').read()

# 1) Arabic search normalizer helper (insert before route definition)
helper = '''// تطبيع البحث العربي: إزالة التشكيل والتطويل وتوحيد الألف والهمزات
function mkNorm(t) {
  return String(t || "")
    .replace(/[\\u064B-\\u065F\\u0670\\u06D6-\\u06ED]/g, "")
    .replace(/\\u0640/g, "")
    .replace(/[\\u0622\\u0623\\u0625\\u0671\\u0627]/g, "ا")
    .replace(/\\u0649/g, "ي")
    .replace(/\\u0629/g, "ه")
    .replace(/[\\u0624]/g, "و")
    .replace(/[\\u0626]/g, "ي")
    .replace(/\\s+/g, " ")
    .trim();
}

'''
anchor = 'async function route() {'
assert anchor in s and 'function mkNorm' not in s
s = s.replace(anchor, helper + anchor, 1)

# 2) use it in quran search (line with data.surahs filter)
old = 'const list = (tab === "short" ? short : data.surahs).filter((s) => !q || s.name.indexOf(q) >= 0 || String(s.n) === q);'
new = 'const nq = mkNorm(q);\n    const list = (tab === "short" ? short : data.surahs).filter((s) => !q || mkNorm(s.name).indexOf(nq) >= 0 || String(s.n) === q);'
assert old in s
s = s.replace(old, new, 1)

# 3) hadith chapter search normalisation
old2 = 'const items = list.filter((x) => !term || x.name.indexOf(term) >= 0);'
new2 = 'const nterm = mkNorm(term);\n    const items = list.filter((x) => !term || mkNorm(x.name).indexOf(nterm) >= 0);'
assert old2 in s
s = s.replace(old2, new2, 1)

# 4) tafsir grid filter normalisation
old3 = 'document.querySelectorAll("#tfGrid .surah-card").forEach((el) => { el.hidden = !!t && el.textContent.indexOf(t) < 0; });'
new3 = 'const nt = mkNorm(t); document.querySelectorAll("#tfGrid .surah-card").forEach((el) => { el.hidden = !!t && mkNorm(el.textContent).indexOf(nt) < 0; });'
assert old3 in s
s = s.replace(old3, new3, 1)

open(p, 'w', encoding='utf-8').write(s)
print('search normalised')
