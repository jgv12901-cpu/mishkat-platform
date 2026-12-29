// إبداعاتي — كتابات الطلاب ومعرض الإبداعات (مع موافقة المعلم)
(function () {
  const app = () => document.getElementById("app");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rowStyle = "display:block;width:100%;padding:10px 12px;border-radius:10px;border:1px solid #ddd;font-size:16px;font-family:inherit;margin:4px 0 10px";

  async function api(path, opts = {}) {
    const res = await fetch("/api" + path, {
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      ...opts,
    });
    let data = {};
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) {
      const err = new Error(data.error || "تعذّر تنفيذ الطلب");
      err.status = res.status;
      throw err;
    }
    return data;
  }

  const KINDS = ["شعر", "قصة", "خاطرة", "رسالة", "نص حر"];
  const STATUS = { pending: "في انتظار موافقة المعلم", approved: "منشور في المعرض", rejected: "لم يُنشر" };
  let TAB = "showcase";
  let ME = null;

  async function page() {
    const el = app();
    ME = await api("/me").then((d) => d.user || null).catch(() => null);
    if (!ME) {
      el.innerHTML = `<div class="card"><h2>إبداعاتي</h2><p class="small">اكتب شعرك أو قصتك، والمعلم يراجعها قبل ما تنشر في المعرض.</p>
        <a class="btn" href="#/login">تسجيل الدخول</a> <a class="btn ghost" href="#/register">حساب جديد</a></div>`;
      return;
    }
    if (TAB === "mine" && ME.role === "teacher") TAB = "review";

    el.innerHTML = `
      <div class="hero" style="margin-bottom:14px">
        <h1 style="margin:0">إبداعاتي</h1>
        <p style="margin:6px 0 0">اكتب شعرك أو قصتك أو خاطرتك، والمعلم يراجع العمل قبل نشره في معرض الإبداعات.</p>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap">
        <button class="btn ${TAB === "showcase" ? "lime" : "ghost"}" id="tShow" type="button">معرض الإبداعات</button>
        ${ME.role === "teacher"
          ? `<button class="btn ${TAB === "review" ? "lime" : "ghost"}" id="tReview" type="button">مراجعة إبداعات الطلاب</button>`
          : `<button class="btn ${TAB === "mine" ? "lime" : "ghost"}" id="tMine" type="button">إبداعاتي وأنا أكتب</button>`}
      </div>
      <div id="msg"></div>
      <div id="pane"><p class="small">جارٍ التحميل…</p></div>`;

    document.getElementById("tShow").addEventListener("click", () => { TAB = "showcase"; page(); });
    if (document.getElementById("tMine")) document.getElementById("tMine").addEventListener("click", () => { TAB = "mine"; page(); });
    if (document.getElementById("tReview")) document.getElementById("tReview").addEventListener("click", () => { TAB = "review"; page(); });

    if (TAB === "showcase") return renderShowcase();
    if (TAB === "mine") return renderMine();
    return renderReview();
  }

  async function renderShowcase() {
    const pane = document.getElementById("pane");
    let d;
    try { d = await api("/creations/showcase"); } catch (e) { pane.innerHTML = `<div class="err">${esc(e.message)}</div>`; return; }
    if (!d.creations.length) {
      pane.innerHTML = `<div class="card"><b>المعرض فاضي لسه.</b><p class="small">أول ما يوافق المعلم على إبداع يظهر هنا.</p></div>`;
      return;
    }
    pane.innerHTML = `<div class="grid">${d.creations.map((c) => `
      <article class="card">
        <div class="card-head"><span class="pill">${esc(c.kind || "نص")}</span></div>
        <h3 style="margin:8px 0 4px">${esc(c.title)}</h3>
        <div class="small" style="margin-bottom:8px">بقلم: ${esc(c.author)}</div>
        <p style="white-space:pre-wrap;margin:0">${esc(c.body)}</p>
      </article>`).join("")}</div>`;
  }

  async function renderMine() {
    const pane = document.getElementById("pane");
    pane.innerHTML = `
      <div class="card">
        <h2 style="margin-top:0">اكتب إبداعك</h2>
        <label class="small">نوع العمل</label>
        <select id="crKind" style="${rowStyle}">${KINDS.map((k) => `<option value="${esc(k)}">${esc(k)}</option>`).join("")}</select>
        <label class="small">العنوان</label>
        <input id="crTitle" style="${rowStyle}" placeholder="عنوان العمل" />
        <label class="small">العمل</label>
        <textarea id="crBody" style="${rowStyle}" rows="10" placeholder="اكتب هنا…"></textarea>
        <button class="btn lime" id="crSend" type="button">أرسل للمعلم للمراجعة</button>
      </div>
      <div id="mineList" class="card" style="margin-top:12px"><b>جارٍ تحميل إبداعاتك…</b></div>`;

    document.getElementById("crSend").addEventListener("click", async () => {
      const msg = document.getElementById("msg");
      msg.innerHTML = `<p class="small">جارٍ الإرسال…</p>`;
      try {
        const r = await api("/creations", {
          method: "POST",
          body: JSON.stringify({
            title: document.getElementById("crTitle").value,
            body: document.getElementById("crBody").value,
            kind: document.getElementById("crKind").value,
          }),
        });
        msg.innerHTML = `<div class="tip">تم إرسال «${esc(r.creation.title)}» للمعلم، وحالته: ${STATUS.pending}.</div>`;
        document.getElementById("crTitle").value = "";
        document.getElementById("crBody").value = "";
        await loadMine();
      } catch (e) {
        msg.innerHTML = `<div class="err">${esc(e.message)}</div>`;
      }
    });

    async function loadMine() {
      const box = document.getElementById("mineList");
      if (!box) return;
      let d;
      try { d = await api("/creations/mine"); } catch (e) { box.innerHTML = `<div class="err">${esc(e.message)}</div>`; return; }
      box.innerHTML = `<b>إبداعاتك (${d.creations.length})</b>
        ${d.creations.length ? d.creations.map((c) => `
          <div style="border-bottom:1px solid #eee;padding:10px 0">
            <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">
              <div><span class="pill">${esc(c.kind || "نص")}</span> <b>${esc(c.title)}</b></div>
              <div class="small">${STATUS[c.status] || c.status}</div>
            </div>
            ${c.note ? `<div class="small" style="margin-top:6px">ملاحظة المعلم: ${esc(c.note)}</div>` : ""}
            <p style="white-space:pre-wrap;margin:8px 0 0" class="small">${esc(c.body)}</p>
          </div>`).join("") : `<p class="small">لسه ما أرسلتش حاجة.</p>`}`;
    }
    await loadMine();
  }

  async function renderReview() {
    const pane = document.getElementById("pane");
    let d;
    try { d = await api("/creations/pending"); } catch (e) { pane.innerHTML = `<div class="err">${esc(e.message)}</div>`; return; }
    const card = (c, actions) => `
      <div class="card" style="margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">
          <div><span class="pill">${esc(c.kind || "نص")}</span> <b>${esc(c.title)}</b> <span class="small">بقلم: ${esc(c.author)}</span></div>
          <div class="small">${new Date(c.at).toLocaleDateString("ar-SA")}</div>
        </div>
        <p style="white-space:pre-wrap;margin:10px 0">${esc(c.body)}</p>
        ${actions || ""}
      </div>`;
    pane.innerHTML = `
      <div class="section-title"><h2>في انتظار الموافقة</h2><span class="small">${d.pending.length}</span></div>
      ${d.pending.length ? d.pending.map((c) => card(c, `
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <input id="note-${esc(c.id)}" style="${rowStyle};margin:0;flex:1;min-width:180px" placeholder="ملاحظة للطالب (اختياري)" />
          <button class="btn lime" data-approve="${esc(c.id)}" type="button">انشر في المعرض</button>
          <button class="btn ghost" data-reject="${esc(c.id)}" type="button">لا يُنشر</button>
        </div>`)).join("") : `<div class="card"><b>مفيش إبداعات جديدة.</b></div>`}
      <div class="section-title" style="margin-top:18px"><h2>المنشور في المعرض</h2><span class="small">${d.approved.length}</span></div>
      ${d.approved.slice(0, 20).map((c) => card(c, `<button class="btn ghost" data-reject="${esc(c.id)}" type="button">إلغاء النشر</button>`)).join("") || `<p class="small">لسه ما نشرتش حاجة.</p>`}`;

    const act = async (id, action, note) => {
      const msg = document.getElementById("msg");
      try {
        await api(`/creations/${id}/${action}`, { method: "POST", body: JSON.stringify({ note: note || "" }) });
        msg.innerHTML = `<div class="tip">${action === "approve" ? "تم النشر في المعرض." : "تم التحديث — العمل مش منشور."}</div>`;
        await renderReview();
      } catch (e) {
        msg.innerHTML = `<div class="err">${esc(e.message)}</div>`;
      }
    };
    pane.querySelectorAll("[data-approve]").forEach((b) => b.addEventListener("click", () => {
      const n = document.getElementById("note-" + b.dataset.approve);
      act(b.dataset.approve, "approve", n ? n.value : "");
    }));
    pane.querySelectorAll("[data-reject]").forEach((b) => b.addEventListener("click", () => {
      const n = document.getElementById("note-" + b.dataset.reject);
      act(b.dataset.reject, "reject", n ? n.value : "");
    }));
  }

  window.Creations = { page };
})();
