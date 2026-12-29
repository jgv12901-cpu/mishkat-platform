# -*- coding: utf-8 -*-
import io

p = "public/app.js"
s = io.open(p, encoding="utf-8").read()

old = '    if (parts[0] === "library") return libraryPage();'
new = '''    if (parts[0] === "library") return libraryPage();
    if (parts[0] === "index") return indexPage();
    if (parts[0] === "k") return libBookPage(parts[1]);'''
assert old in s
s = s.replace(old, new, 1)

old2 = '''      <a class="sec-tile" href="#/ebooks"><span class="sec-icon">${ico("cap")}</span><strong>كتب خارجية</strong><small>نصوص كلاسيكية في الملك العام وروابط رسمية لكتب المناهج</small></a>'''
new2 = '''      <a class="sec-tile" href="#/index"><span class="sec-icon">${ico("shelf")}</span><strong>فهرس الكتب</strong><small>كتب كاملة بصيغة PDF داخل المنصة، لكل كتاب رقم ثابت تبحث به</small></a>
      <a class="sec-tile" href="#/ebooks"><span class="sec-icon">${ico("cap")}</span><strong>كتب خارجية</strong><small>نصوص كلاسيكية في الملك العام وروابط رسمية لكتب المناهج</small></a>'''
assert old2 in s
s = s.replace(old2, new2, 1)

pages = '''async function indexPage() {
  let data = { books: [], total: 0 };
  try { data = await api("/library/catalog"); } catch (e) {}
  const books = data.books || [];
  const cats = {};
  books.forEach((b) => { const k = b.category || "عام"; (cats[k] = cats[k] || []).push(b); });
  const catKeys = Object.keys(cats);
  app.innerHTML = `
    <a class="small" href="#/library">← المكتبة</a>
    ${pgHero("فهرس الكتب", "كل كتاب له رقم ثابت. اكتب الرقم في الخانة، أو اختر من الفهرس، والكتاب يفتح داخل المنصة.", "shelf")}
    <div class="card" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <b>اكتب رقم الكتاب</b>
      <input id="bkNum" type="number" inputmode="numeric" min="1" placeholder="الرقم" style="max-width:120px" />
      <button class="btn" id="bkGo" type="button">افتح الكتاب</button>
      <span class="small" id="bkMsg"></span>
    </div>
    <div class="section-title"><h2>الفهرس</h2><span class="small">${books.length} كتابًا</span></div>
    ${books.length ? catKeys.map((k) => `
      <div class="card">
        <div class="card-head">${ico("shelf")}<span class="pill">${esc(k)}</span><span class="small">${cats[k].length}</span></div>
        <div class="bk-list">
          ${cats[k].map((b) => `<a class="bk-row" href="#/k/${b.n}">
            <b class="bk-n">${b.n}</b>
            <span class="bk-t"><strong>${esc(b.title)}</strong><small>${esc(b.author || "")}${b.era ? " · " + esc(b.era) : ""}</small></span>
          </a>`).join("")}
        </div>
      </div>`).join("") : `<div class="card"><p class="small">الفهرس قيد التجهيز، والكتب تُضاف تباعًا.</p></div>`}`;

  const go = () => {
    const el = document.getElementById("bkNum");
    const msg = document.getElementById("bkMsg");
    const v = Number(String((el && el.value) || "").replace(/[^0-9]/g, ""));
    const found = books.find((b) => Number(b.n) === v);
    if (!v) { if (msg) msg.textContent = "اكتب رقمًا أولًا."; return; }
    if (!found) { if (msg) msg.textContent = "لا يوجد كتاب بهذا الرقم. راجع الفهرس."; return; }
    location.hash = "#/k/" + found.n;
  };
  const btn = document.getElementById("bkGo");
  if (btn) btn.addEventListener("click", go);
  const inp = document.getElementById("bkNum");
  if (inp) inp.addEventListener("keydown", (ev) => { if (ev.key === "Enter") go(); });
}

async function libBookPage(n) {
  let data = null;
  try { data = await api("/library/book/" + Number(n)); } catch (e) {}
  if (!data || !data.book) {
    app.innerHTML = `<div class="card"><h2>لا يوجد كتاب بهذا الرقم</h2><p class="small">راجع الفهرس واختر رقمًا موجودًا.</p><a class="btn" href="#/index">فهرس الكتب</a></div>`;
    return;
  }
  const b = data.book;
  const mb = b.size ? (b.size / 1048576).toFixed(1) + " ميجا" : "";
  app.innerHTML = `
    <a class="small" href="#/index">← فهرس الكتب</a>
    ${pgHero(b.title, (b.author || "مؤلف غير معروف") + (b.era ? " · " + b.era : ""), "cap")}
    <div class="card">
      <div class="meta">رقم الكتاب في الفهرس: <b>${b.n}</b> · ${esc(b.category)}${mb ? " · " + mb : ""}</div>
      ${b.note ? `<p class="small">${esc(b.note)}</p>` : ""}
      <p style="display:flex;gap:10px;flex-wrap:wrap;margin:12px 0 0">
        <a class="btn" href="${esc(b.url)}" target="_blank" rel="noopener">اقرأ الكتاب</a>
        <a class="btn ghost" href="${esc(b.dl)}" download>حمّل PDF ⤓</a>
      </p>
    </div>
    <div class="card" style="padding:8px"><iframe src="${esc(b.url)}" style="width:100%;height:72vh;border:0;border-radius:12px" title="${esc(b.title)}"></iframe></div>`;
}

'''
anchor = "async function booksPage() {"
assert anchor in s
s = s.replace(anchor, pages + anchor, 1)
io.open(p, "w", encoding="utf-8").write(s)

p = "public/style.css"
s = io.open(p, encoding="utf-8").read()
s += """
/* فهرس الكتب المرقّمة */
.bk-list{display:flex;flex-direction:column;gap:8px;margin-top:10px}
.bk-row{display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid #E6DCC6;border-radius:14px;background:#fffdf6;text-decoration:none;color:inherit}
.bk-row:active{background:#FBF3DF}
.bk-n{flex:0 0 auto;min-width:38px;height:38px;display:grid;place-items:center;border-radius:12px;background:linear-gradient(180deg,#FCF4DE,#F1E1B8);border:1px solid #D9C187;color:#7A5A16;font-size:15px;font-weight:800}
.bk-t{display:flex;flex-direction:column;min-width:0}
.bk-t strong{font-size:15px}
.bk-t small{color:#8b8070;font-size:12.5px}
"""
io.open(p, "w", encoding="utf-8").write(s)

p = "public/index.html"
s = io.open(p, encoding="utf-8").read().replace('/app.js?v=134', '/app.js?v=135').replace('/style.css?v=94', '/style.css?v=95')
io.open(p, "w", encoding="utf-8").write(s)

p = "public/sw.js"
s = io.open(p, encoding="utf-8").read().replace('mishkat-v65', 'mishkat-v66')
io.open(p, "w", encoding="utf-8").write(s)
print("patched")
