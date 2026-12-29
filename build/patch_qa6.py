# -*- coding: utf-8 -*-
import io, re
def rd(p): return io.open(p, encoding='utf-8').read()
def wr(p, s): io.open(p, 'w', encoding='utf-8').write(s)

A='public/app.js'; S='public/students.js'; C='public/style.css'; B='base/worker_bundle.js'; I='public/index.html'; W='public/sw.js'

a=rd(A)

# ---------- 1) بحث الحديث: تطبيع الطرفين بـ mkNorm ----------
old='''  const draw = (term) => {
    const t = String(term || "").trim();
    const list = t ? items.filter((x) => x.t.indexOf(t) >= 0) : items;'''
new='''  items.forEach((x) => { x.nt = mkNorm(x.t); });
  const draw = (term) => {
    const t = String(term || "").trim();
    const nt = mkNorm(t);
    // البحث بالكلمات العادية: نطبّع التشكيل والهمزات من الطرفين زي بحث القرآن
    const list = nt ? items.filter((x) => x.nt.indexOf(nt) >= 0) : items;'''
assert old in a, 'hadith draw anchor'
a=a.replace(old,new,1)

old='''      document.querySelectorAll(".hx-ch").forEach((el) => {
        el.hidden = !!t && el.textContent.indexOf(t) < 0;
      });'''
new='''      const nt = mkNorm(t);
      document.querySelectorAll(".hx-ch").forEach((el) => {
        el.hidden = !!nt && mkNorm(el.textContent).indexOf(nt) < 0;
      });'''
assert old in a, 'hadith chapters anchor'
a=a.replace(old,new,1)

# ---------- 3+4) صفحة المادة: سطر التوزيع + صياغة الأعداد ----------
old='''      <div class="card" style="margin-top:14px">
        <div class="meta">ترتيب الدروس يتبع توزيع مقررات وزارة التعليم، وما لم يثبت فصله يظهر في «الفصل غير محدد بعد» بدلًا من نسبه إلى فصل بالتخمين.</div>
      </div>`;'''
new='''      <div class="card" style="margin-top:14px">
        <div class="meta">${/^az-/.test(String(gradeId)) ? "ترتيب الدروس هنا يتبع تسلسل المقرر الأزهري، وما لم يثبت فصله يظهر في «الفصل غير محدد بعد» بدلًا من نسبه إلى فصل بالتخمين." : "ترتيب الدروس يتبع توزيع مقررات وزارة التعليم، وما لم يثبت فصله يظهر في «الفصل غير محدد بعد» بدلًا من نسبه إلى فصل بالتخمين."}</div>
      </div>`;'''
assert old in a, 'subject meta anchor'
a=a.replace(old,new,1)

old='''            <small>${arDigits(count(t))} درسًا</small>'''
new='''            <small>${arCount(count(t), { one: "درس", two: "درسان", few: "دروس", many: "درسًا" })}</small>'''
assert old in a
a=a.replace(old,new,1)

old='''esc(g.name) + " · " + arDigits(list.length) + " درسًا بالترتيب."'''
new='''esc(g.name) + " · " + arCount(list.length, { one: "درس", two: "درسان", few: "دروس", many: "درسًا" }) + " بالترتيب."'''
assert old in a
a=a.replace(old,new,1)

# ---------- 4) صفحة الأزهر: أعداد بصياغة عربية سليمة ----------
old='''            ${subs.length ? `<span class="small">${subs.length} مادة</span>` : `<span class="pill">قريبًا</span>`}</div>'''
new='''            ${subs.length ? `<span class="small">${arCount(subs.length, { one: "مادة", two: "مادتان", few: "مواد", many: "مادة" })}</span>` : `<span class="pill">قريبًا</span>`}</div>'''
assert old in a, 'azhar subs anchor'
a=a.replace(old,new,1)

old='''      <div class="section-title"><h2>${esc(sname)}</h2><span class="small">${gs.length} صفوف</span></div>'''
new='''      <div class="section-title"><h2>${esc(sname)}</h2><span class="small">${arCount(gs.length, { one: "صف", two: "صفان", few: "صفوف", many: "صفًا" })}</span></div>'''
assert old in a, 'azhar grades count anchor'
a=a.replace(old,new,1)

old='''      <div class="stat home-stat">${ico("book")}<b>${totalLessons}</b><span>درسًا منشورًا</span></div>
      <div class="stat home-stat">${ico("user")}<b>${azGrades.length}</b><span>صفًا أزهريًا</span></div>
      <div class="stat home-stat">${ico("quiz")}<b>${azGrades.reduce((n, g) => n + subjectsOf(g).reduce((m, x) => m + x.quizzes, 0), 0)}</b><span>تدريبًا</span></div>'''
new='''      <div class="stat home-stat">${ico("book")}<b>${totalLessons}</b><span>${arCount(totalLessons, { one: "درس منشور", two: "درسان منشوران", few: "دروس منشورة", many: "درسًا منشورًا" })}</span></div>
      <div class="stat home-stat">${ico("user")}<b>${azGrades.length}</b><span>${arCount(azGrades.length, { one: "صف أزهري", two: "صفان أزهريان", few: "صفوف أزهرية", many: "صفًا أزهريًا" })}</span></div>
      <div class="stat home-stat">${ico("quiz")}<b>${azGrades.reduce((n, g) => n + subjectsOf(g).reduce((m, x) => m + x.quizzes, 0), 0)}</b><span>${arCount(azGrades.reduce((n, g) => n + subjectsOf(g).reduce((m, x) => m + x.quizzes, 0), 0), { one: "تدريب", two: "تدريبان", few: "تدريبات", many: "تدريبًا" })}</span></div>'''
assert old in a, 'azhar stats anchor'
a=a.replace(old,new,1)

# ---------- 6) كاش لطلبات القراءة الثقيلة + هيكل تحميل ----------
old='''async function api(path, opts = {}) {
  const res = await fetch("/api" + path, {'''
new='''const API_CACHE = new Map();
const API_CACHEABLE = /^\\/(catalog|quizzes)$/;
const API_TTL = 10 * 60 * 1000;
function apiCacheGet(key) {
  const mem = API_CACHE.get(key);
  if (mem && Date.now() - mem.t < API_TTL) return mem.v;
  try {
    const raw = sessionStorage.getItem("mkapi" + key);
    if (raw) {
      const o = JSON.parse(raw);
      if (o && Date.now() - o.t < API_TTL) { API_CACHE.set(key, o); return o.v; }
    }
  } catch (e) {}
  return null;
}
function apiCacheSet(key, v) {
  const o = { t: Date.now(), v: v };
  API_CACHE.set(key, o);
  try { sessionStorage.setItem("mkapi" + key, JSON.stringify(o)); } catch (e) {}
}
async function api(path, opts = {}) {
  const isGet = !opts.method || opts.method === "GET";
  if (isGet && API_CACHEABLE.test(path)) {
    const hit = apiCacheGet(path);
    if (hit) return hit;
  }
  const res = await fetch("/api" + path, {'''
assert old in a, 'api anchor'
a=a.replace(old,new,1)

old='''  if (!res.ok) throw new Error(data.error || "تعذّر تنفيذ الطلب");
  return data;
}'''
new='''  if (!res.ok) throw new Error(data.error || "تعذّر تنفيذ الطلب");
  if (isGet && API_CACHEABLE.test(path)) apiCacheSet(path, data);
  return data;
}'''
assert old in a, 'api return anchor'
a=a.replace(old,new,1)

old='''  app.innerHTML = `<p class="small">جارٍ التحميل…</p>`;'''
new='''  app.innerHTML = `<div class="mk-skel" aria-hidden="true"><div class="mk-skel-h"></div><div class="mk-skel-c"></div><div class="mk-skel-c"></div><div class="mk-skel-c"></div></div>`;'''
assert old in a, 'loading anchor'
a=a.replace(old,new,1)
wr(A,a)

# ---------- 5) الإعدادات: ما ينفعش تكسر الصفحة ----------
s=rd(S)
old='''  function settingsPage() {
    const app = document.getElementById("app");'''
new='''  function settingsPage() {
    const app = document.getElementById("app") || document.body;'''
assert old in s, 'settings anchor'
s=s.replace(old,new,1)
wr(S,s)

# ---------- 6) هيكل تحميل في CSS ----------
c=rd(C)
if '.mk-skel{' not in c:
    c += '''
/* هيكل تحميل خفيف بدل الشاشة الفاضية */
.mk-skel{display:flex;flex-direction:column;gap:12px;margin-top:14px}
.mk-skel-h{height:96px;border-radius:18px;background:linear-gradient(90deg,#efe7d2 25%,#f8f2e2 37%,#efe7d2 63%);background-size:400% 100%;animation:mkSkel 1.2s ease-in-out infinite}
.mk-skel-c{height:88px;border-radius:16px;background:linear-gradient(90deg,#efe7d2 25%,#f8f2e2 37%,#efe7d2 63%);background-size:400% 100%;animation:mkSkel 1.2s ease-in-out infinite}
@keyframes mkSkel{0%{background-position:100% 0}100%{background-position:0 0}}
@media(prefers-reduced-motion:reduce){.mk-skel-h,.mk-skel-c{animation:none}}
'''
    wr(C,c)
    print('css skeleton added')

# ---------- 2) المساعد: قواعد النحو + تسريع الرد ----------
b=rd(B)
if 'GRAMMAR' not in b:
    old='\\n\\n${GROUNDING}${focus}`;'
    new='\\n\\n${GRAMMAR}\\n\\n${GROUNDING}${focus}`;'
    assert old in b, 'grounding anchor'
    b=b.replace(old,new,1)

    old_models = b[b.index('  const models = ["@cf/openai/gpt-oss-120b"'):b.index('__name(aiAnswer, "aiAnswer");')]
    new_models = '''  const GRAMMAR = "\u0642\u0648\u0627\u0639\u062f \u0625\u0644\u0632\u0627\u0645\u064a\u0629 \u0641\u064a \u0623\u0633\u0626\u0644\u0629 \u0627\u0644\u0646\u062d\u0648 \u0648\u0627\u0644\u0635\u0631\u0641: \u0627\u0630\u0643\u0631 \u0627\u0644\u0645\u0635\u0637\u0644\u062d\u060c \u062b\u0645 \u0648\u0638\u064a\u0641\u062a\u0647\u060c \u062b\u0645 \u0639\u0644\u0627\u0645\u0629 \u0625\u0639\u0631\u0627\u0628\u0647 \u0648\u0633\u0628\u0628\u0647\u0627\u060c \u062b\u0645 \u0645\u062b\u0627\u0644\u064b\u0627 \u0648\u0627\u062d\u062f\u064b\u0627 \u0642\u0635\u064a\u0631\u064b\u0627 \u0645\u0636\u0628\u0648\u0637\u064b\u0627 \u0628\u0627\u0644\u0634\u0643\u0644. \u0631\u0627\u062c\u0639 \u0643\u0644 \u0643\u0644\u0645\u0629 \u0641\u064a \u0627\u0644\u0645\u062b\u0627\u0644 \u0642\u0628\u0644 \u0643\u062a\u0627\u0628\u062a\u0647: \u0627\u0644\u0641\u0627\u0639\u0644 \u0645\u0631\u0641\u0648\u0639\u060c \u0648\u0627\u0644\u0645\u0641\u0639\u0648\u0644 \u0628\u0647 \u0645\u0646\u0635\u0648\u0628\u060c \u0648\u0627\u0644\u0645\u0636\u0627\u0641 \u0625\u0644\u064a\u0647 \u0645\u062c\u0631\u0648\u0631\u060c \u0648\u0644\u0627 \u062a\u0633\u0645\u0650\u0651 \u0627\u0644\u0641\u0627\u0639\u0644 \u0645\u0641\u0639\u0648\u0644\u064b\u0627 \u0648\u0644\u0627 \u0627\u0644\u0639\u0643\u0633. \u0627\u0644\u0636\u0645\u0627\u0626\u0631 \u0648\u0627\u0644\u0623\u0633\u0645\u0627\u0621 \u0627\u0644\u0645\u0628\u0646\u064a\u0629 \u0644\u0627 \u062a\u064f\u0646\u0648\u0651\u0646 (\u0645\u062b\u0644 \u00ab\u0628\u0647\u00bb \u0648\u00ab\u0647\u0630\u0627\u00bb \u0648\u00ab\u0627\u0644\u0630\u064a\u00bb)\u060c \u0648\u0627\u0644\u0636\u0645\u064a\u0631 \u0627\u0644\u0645\u062a\u0635\u0644 \u0645\u0628\u0646\u064a \u0641\u064a \u0645\u062d\u0644 \u0631\u0641\u0639 \u0623\u0648 \u0646\u0635\u0628 \u0623\u0648 \u062c\u0631 \u062d\u0633\u0628 \u0645\u0648\u0642\u0639\u0647. \u062c\u0645\u0639 \u0627\u0644\u062a\u0643\u0633\u064a\u0631 \u0627\u0644\u0645\u0646\u0635\u0631\u0641 \u064a\u064f\u0631\u0641\u0639 \u0628\u0627\u0644\u0636\u0645\u0629 \u0648\u064a\u064f\u0646\u0635\u0628 \u0628\u0627\u0644\u0641\u062a\u062d\u0629 \u0648\u064a\u064f\u062c\u0631 \u0628\u0627\u0644\u0643\u0633\u0631\u0629\u060c \u0648\u062c\u0645\u0639 \u0627\u0644\u0645\u0624\u0646\u062b \u0627\u0644\u0633\u0627\u0644\u0645 \u064a\u064f\u0646\u0635\u0628 \u0628\u0627\u0644\u0643\u0633\u0631\u0629\u060c \u0648\u0627\u0644\u0645\u0645\u0646\u0648\u0639 \u0645\u0646 \u0627\u0644\u0635\u0631\u0641 \u064a\u064f\u062c\u0631 \u0628\u0627\u0644\u0641\u062a\u062d\u0629 \u0625\u0630\u0627 \u0644\u0645 \u064a\u064f\u0636\u0641 \u0648\u0644\u0645 \u062a\u062f\u062e\u0644 \u0639\u0644\u064a\u0647 \u00ab\u0623\u0644\u00bb. \u0625\u0646 \u0644\u0645 \u062a\u062a\u064a\u0642\u0646 \u0645\u0646 \u0625\u0639\u0631\u0627\u0628 \u0643\u0644\u0645\u0629 \u0641\u0644\u0627 \u062a\u062e\u062a\u0631\u0639 \u0645\u062b\u0627\u0644\u064b\u0627\u060c \u0648\u0627\u0630\u0643\u0631 \u0627\u0644\u0623\u0642\u0631\u0628 \u0628\u0627\u062e\u062a\u0635\u0627\u0631 \u0648\u0623\u062d\u0644 \u0627\u0644\u0637\u0627\u0644\u0628 \u0639\u0644\u0649 \u0627\u0644\u062f\u0631\u0633.";
  const models = ["@cf/openai/gpt-oss-120b", "@cf/meta/llama-3.3-70b-instruct-fp8-fast", "@cf/mistralai/mistral-small-3.1-24b-instruct", "@cf/meta/llama-4-scout-17b-16e-instruct"];
  const askOne = async (model) => {
    const res = await env.AI.run(model, {
      messages: [{ role: "system", content: system }, { role: "user", content: question }],
      max_tokens: 560
    });
    const text = res && (res.response || res.choices && res.choices[0] && res.choices[0].message && res.choices[0].message.content || res.result) || "";
    return String(text).trim();
  };
  // بنجرب موديلين مع بعض: أول رد سليم يكسب، فمفيش انتظار لدور كل موديل
  const raceGroup = (group) => new Promise((resolve) => {
    let done = false, settled = 0;
    group.forEach((m) => {
      askOne(m).then((t) => {
        if (!done && t) { done = true; resolve(t); }
      }).catch(() => {}).then(() => {
        settled++;
        if (settled === group.length && !done) { done = true; resolve(""); }
      });
    });
  });
  let out = await raceGroup(models.slice(0, 2));
  if (!out) out = await raceGroup(models.slice(2));
  if (out) return cleanAnswer(out);
  return "";
}
'''
    b=b.replace(old_models, new_models, 1)
    wr(B,b)
    print('worker aiAnswer patched')

# ---------- نسخ الأصول ----------
i=rd(I)
i2=re.sub(r'app\.js\?v=\d+','app.js?v=218',i,count=1)
i2=re.sub(r'students\.js\?v=\d+','students.js?v=203',i2,count=1)
i2=re.sub(r'style\.css\?v=\d+','style.css?v=113',i2,count=1)
assert i2!=i
wr(I,i2)
w=rd(W); w2=re.sub(r'mishkat-v\d+','mishkat-v108',w,count=1); wr(W,w2)
print('versions bumped')
