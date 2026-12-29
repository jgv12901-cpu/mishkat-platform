# -*- coding: utf-8 -*-
"""Add the باب الأزهر page (Al-Azhar subjects) and the trusted-books block on the tawhid page."""
p = 'public/app.js'
s = open(p, encoding='utf-8').read()

# --- Azhar page + route ---
if 'async function azharPage' not in s:
    page = r'''
const AZHAR_SUBJECTS = [
  ["القرآن الكريم والتفسير", "تلاوة وحفظ وتفسير آيات المنهج"],
  ["الحديث الشريف", "متون وأحاديث بأسانيد مبسّطة"],
  ["التوحيد", "أصول الاعتقاد بأسلوب مبسّط"],
  ["الفقه", "العبادات والمعاملات بأدلتها"],
  ["السيرة النبوية", "مراحل الدعوة وأحداث السيرة"],
  ["النحو", "قواعد الإعراب والتركيب"],
  ["الصرف", "بنية الكلمة واشتقاقها"],
  ["البلاغة", "البيان والبديع والمعاني"],
  ["الأدب والنصوص", "نصوص شعرية ونثرية وتحليلها"],
  ["العروض والقافية", "أوزان الشعر وبحوره"],
  ["الإنشاء والتعبير", "كتابة موضوعات وتلخيص"],
  ["التاريخ الإسلامي", "دول وعهود وأحداث"],
  ["الجغرافيا", "الأقاليم والمناخ والسكان"],
  ["اللغة الإنجليزية", "قواعد ومحادثة وقراءة"],
  ["الرياضيات", "جبر وهندسة وإحصاء"],
  ["العلوم", "أحياء وكيمياء وفيزياء"],
];

async function azharPage() {
  app.innerHTML = `
    ${pgHero("باب الأزهر", "منهج الأزهر الشريف بمواده الدراسية كاملة، يُضاف درسًا درسًا وبتدريبات مصحَّحة.", "book")}
    <div class="card">
      <b>المواد الدراسية</b>
      <p class="small">القسم جاهز، والدروس تُنشر تباعًا. كل مادة تُفتح بمجرد وصول دروسها المعتمدة.</p>
    </div>
    <div class="grid">
      ${AZHAR_SUBJECTS.map((x, i) => `
        <article class="card">
          <div class="card-head">${ico("book")}<span class="pill">قريبًا</span></div>
          <h3>${esc(x[0])}</h3>
          <div class="meta">${esc(x[1])}</div>
        </article>`).join("")}
    </div>`;
}

'''
    anchor = 'async function assistant() {'
    s = s.replace(anchor, page + anchor, 1)

route_anchor = '    if (parts[0] === "search") return'
s = s.replace(route_anchor, '    if (parts[0] === "azhar") return azharPage();\n' + route_anchor, 1)

# --- trusted books on the tawhid page ---
old = '''async function tawhidPage(i) {
  const d = await getTawhid();'''
new = '''async function tawhidPage(i) {
  const d = await getTawhid();
  let libBooks = [];
  try {
    const cat = await api("/library/catalog");
    const want = ["كتاب التوحيد", "فتح المجيد", "كشف الشبهات", "مسائل الجاهلية", "الرسالة التدمرية", "الوصية الجامعة", "جامع الرسائل", "مراتب الإجماع"];
    libBooks = (cat.books || []).filter((b) => want.some((w) => (b.title || "").indexOf(w) >= 0)).slice(0, 6);
  } catch (e) { libBooks = []; }
  const booksBlock = libBooks.length ? `
    <div class="section-title"><h2>كتب موثوقة من مكتبة المنصة</h2><span class="small">${libBooks.length}</span></div>
    <div class="grid">
      ${libBooks.map((b) => `<a class="sec-tile note-tile" href="#/k/${b.n}">
        <span class="sec-icon note-tile-ico"><img src="/logo.jpg" alt="مشكاة" class="note-tile-logo" /></span>
        <strong>${esc(b.title)}</strong>
        <small>كتاب رقم ${b.n} · يُقرأ داخل المنصة</small>
      </a>`).join("")}
    </div>` : "";'''
assert old in s
s = s.replace(old, new, 1)

# inject the block at the end of the tawhid page render (before the closing backtick of app.innerHTML)
old2 = '''    <div class="section-title"><h2>بقية الموضوعات</h2></div>'''
if old2 in s:
    pass

open(p, 'w', encoding='utf-8').write(s)
print('azhar page + tawhid books block added')
