// كتب المكتبة — نصوص كلاسيكية في الملك العام وروابط رسمية، مرتبة بأقسام المواد
(function () {
  const app = () => document.getElementById("app");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  async function api(path) {
    const res = await fetch("/api" + path, { credentials: "same-origin" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "تعذّر تحميل الكتب");
    return data;
  }

  async function page() {
    const el = app();
    el.innerHTML = `<p class="small">جارٍ تحميل الكتب…</p>`;
    let d;
    try {
      d = await api("/library/books");
    } catch (e) {
      el.innerHTML = `<div class="err">${esc(e.message)}</div>`;
      return;
    }
    el.innerHTML = `
      <a class="small" href="#/library">← المكتبة</a>
      <div class="hero" style="margin:12px 0 6px">
        <h1 style="margin:0">كتب خارجية</h1>
        <p style="margin:6px 0 0">${d.total} كتابًا ونصوصًا مرتبة بأقسام المواد: نصوص كلاسيكية في الملك العام من ويكي مصدر، وروابط رسمية لكتب المناهج من منصة عين.</p>
      </div>
      <div class="tip" style="margin:12px 0">كل كتاب مذكور مع مؤلفه ومصدره وترخيصه، والنص يُقرأ من مصدره الرسمي.</div>
      ${d.groups.map((g) => `
        <div class="section-title"><h2>${esc(g.subjectName)}</h2><span class="small">${g.books.length}</span></div>
        <div class="grid">
          ${g.books.map((b) => `
            <article class="card">
              <div class="card-head"><span class="pill">${esc(g.subjectName)}</span></div>
              <h3 style="margin:8px 0 4px">${esc(b.title)}</h3>
              <div class="small" style="margin-bottom:6px">${esc(b.author)}${b.era ? " · " + esc(b.era) : ""}</div>
              <p class="small" style="margin:0 0 10px">${esc(b.note)}</p>
              <div class="small" style="margin-bottom:10px">${esc(b.license)}</div>
              <a class="btn lime" href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">اقرأ من ${esc(b.source)}</a>
            </article>`).join("")}
        </div>`).join("")}
      <div class="card" style="margin-top:16px">
        <b>ملاحظة حقوق</b>
        <p class="small" style="margin:6px 0 0">النصوص الكلاسيكية هنا مضى عليها أكثر من مئة عام وهي في الملك العام، ومنشورة على ويكي مصدر برخصة CC BY-SA مع ذكر المصدر. وكتب المناهج السعودية نربط بها من منصتها الرسمية (عين) ولا نستضيف نسخة منها.</p>
      </div>`;
  }

  window.EBooks = { page };
})();
