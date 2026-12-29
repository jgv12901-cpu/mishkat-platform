// build.mjs — يجمع القاعدة (base/worker_bundle.js) + دفعات المحتوى (src/batches/*.js) + إضافات الخادم (src/extras/*.js)
// الدفعات تعرّف متغيرات مثل <PREFIX>_LESSONS / <PREFIX>_QUIZZES / <PREFIX>_GAMES (بدون import/export)
import fs from "node:fs";
import path from "node:path";

const root = path.dirname(new URL(import.meta.url).pathname);
const basePath = path.join(root, "base", "worker_bundle.js");
const batchDir = path.join(root, "src", "batches");
const extrasDir = path.join(root, "src", "extras");
const outDir = path.join(root, "dist");

let base = fs.readFileSync(basePath, "utf8");
const marker = "var LESSON_BY_ID = Object.fromEntries";

// القاعدة قد تكون منسوخة من نشر سابق يحتوي حقناتنا: نشيلها أولًا حتى لا تتكرر
const CM = "// ===== injected content batches =====";
const EM = "// ===== injected server extras =====";
const EXPORT_MARKER = "export {\n  worker_default as default\n};";
if (base.includes(CM)) {
  const ci = base.indexOf(CM);
  const mi = base.indexOf(marker);
  if (ci < 0 || mi < 0 || mi < ci) throw new Error("cannot strip old content injection");
  base = base.slice(0, ci) + base.slice(mi);
}
if (base.includes(EM)) {
  const ei = base.indexOf(EM);
  const xi = base.indexOf(EXPORT_MARKER);
  if (ei < 0 || xi < 0 || xi < ei) throw new Error("cannot strip old extras injection");
  base = base.slice(0, ei) + base.slice(xi);
}


// حذف بنوك قديمة تُستبدل: أي دفعة تعرّف var X_REMOVE = ["id", ...]
function removeObjects(src, ids) {
  let out = src, removed = 0;
  for (const id of ids) {
    const needle = `id: "${id}"`;
    for (let guard = 0; guard < 20; guard++) {
      const i = out.indexOf(needle);
      if (i < 0) break;
      let s = i;
      while (s > 0 && out[s] !== "{") s--;
      const before = out.slice(0, s).replace(/\s+$/, "");
      const prev = before[before.length - 1];
      if (!["{", ",", "["].includes(prev)) break;
      let depth = 0, j = s, inStr = false, q = "";
      for (; j < out.length; j++) {
        const c = out[j];
        if (inStr) { if (c === "\\") j++; else if (c === q) inStr = false; continue; }
        if (c === '"' || c === "'" || c === "`") { inStr = true; q = c; continue; }
        if (c === "{") depth++;
        else if (c === "}") { depth--; if (depth === 0) break; }
      }
      const span = j + 1 - s;
      if (span > 8000) { console.warn("skip oversized removal", id, span); break; }
      let k = j + 1;
      while (k < out.length && /\s/.test(out[k])) k++;
      if (out[k] === ",") k++;
      out = out.slice(0, s) + out.slice(k);
      removed++;
    }
  }
  return { out, removed };
}
const removeIds = [];
{
  const bl = fs.existsSync(batchDir) ? fs.readdirSync(batchDir).filter((f) => f.endsWith(".js")) : [];
  for (const f of bl) {
    const src = fs.readFileSync(path.join(batchDir, f), "utf8");
    for (const m of src.matchAll(/var\s+[A-Za-z0-9_]+_REMOVE\s*=\s*\[([\s\S]*?)\]/g)) {
      for (const t of m[1].matchAll(/"([^"]+)"/g)) removeIds.push(t[1]);
    }
  }
}
if (removeIds.length) {
  const r = removeObjects(base, removeIds);
  base = r.out;
  console.log("removed old banks:", r.removed, "of", removeIds.length, "ids");
}

const idx = base.indexOf(marker);
if (idx < 0) throw new Error("marker not found in base bundle");

const list = (d) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(".js")).sort() : []);
const batchFiles = list(batchDir);

// ===== المحتوى: ملفات JSON منفصلة (درس لكل ملف، بنك أسئلة لكل ملف) =====
// content/ = محتوى المنصة الكامل (خاص)، samples/content/ = نماذج صغيرة ترفع مع الكود في المستودع المشترك
const contentDir = path.join(root, "content");
const sampleDir = path.join(root, "samples", "content");

function readJsonDir(dir, sub) {
  const d = path.join(dir, sub);
  if (!fs.existsSync(d)) return [];
  const out = [];
  for (const f of fs.readdirSync(d).filter((x) => x.endsWith(".json")).sort()) {
    try {
      out.push(JSON.parse(fs.readFileSync(path.join(d, f), "utf8")));
    } catch (e) {
      throw new Error("bad content json " + path.join(d, f) + ": " + e.message);
    }
  }
  return out;
}

function loadContent(kind) {
  const main = readJsonDir(contentDir, kind);
  // النماذج تُستخدم فقط لو مفيش محتوى حقيقي (نسخة المساهمين بدون content/)
  const samples = main.length ? [] : readJsonDir(sampleDir, kind);
  const seen = new Set(main.map((x) => x.id));
  const all = main.concat(samples.filter((x) => !seen.has(x.id)));
  const byId = new Map();
  for (const x of all) byId.set(x.id, x);
  return [...byId.values()].sort((a, b) => (a.order || 0) - (b.order || 0));
}

const contentLessons = loadContent("lessons");
const contentQuizzes = loadContent("quizzes");

let inject = "\n// ===== injected content batches =====\n";
inject += "var LESSONS = " + JSON.stringify(contentLessons) + ";\n";
inject += "var QUIZZES = " + JSON.stringify(contentQuizzes) + ";\n";
inject += "var GAMES = [];\nvar BOOKS = [];\n";
for (const f of batchFiles) {
  const src = fs.readFileSync(path.join(batchDir, f), "utf8");
  inject += `\n// --- ${f} ---\n` + src + "\n";
  for (const m of src.matchAll(/var\s+([A-Za-z0-9_]+)_(LESSONS|QUIZZES|GAMES|BOOKS)\s*=/g)) {
    inject += `${m[2]}.push(...${m[1]}_${m[2]});\n`;
  }
}


// ===== استيراد مجموعات JSON (ملفات الكتاب الآخرين) =====
const SEC_AR = { tanadur: "التناظر اللفظي", ikmal: "إكمال الجمل", istiyab: "الاستيعاب المقروء", khata: "الخطأ السياقي", mufrada: "المفردة الشاذة", kami: "الكمي" };
const SEC_KIND = { tanadur: "لفظي", ikmal: "لفظي", istiyab: "لفظي", khata: "لفظي", mufrada: "لفظي", kami: "كمي" };
const quizDir = path.join(root, "src", "quizzes");
function buildJsonBatches() {
  if (!fs.existsSync(quizDir)) return "";
  const files = fs.readdirSync(quizDir).filter((f) => f.endsWith(".json")).sort();
  let out = "";
  for (const f of files) {
    let data;
    try { data = JSON.parse(fs.readFileSync(path.join(quizDir, f), "utf8")); }
    catch (e) { throw new Error("bad json " + f + ": " + e.message); }
    const groups = Array.isArray(data) ? data : [data];
    for (const g of groups) {
      const sec = g.section || g.sec;
      if (!SEC_AR[sec]) throw new Error("unknown section " + sec + " in " + f);
      const sets = g.sets || [g];
      for (const st of sets) {
        const no = Number(st.set || st.no || 0);
        if (!no) throw new Error("set number missing in " + f);
        const qs = (st.questions || []).map((x) => {
          const q = x.passage ? (x.passage + "\n\n" + x.q) : x.q;
          return { q, options: x.options, correct: x.correct, why: x.why || x.explanation || "" };
        });
        const intro = st.passage || ("مجموعة تدريب من " + qs.length + " أسئلة في " + SEC_AR[sec] + ". والتعليل بعد الإرسال يبيّن الصواب.");
        const obj = {
          id: "qd-" + sec + "-s" + no,
          order: 1200 + (Object.keys(SEC_AR).indexOf(sec) * 200) + no,
          grade: "g12", subject: "qudurat",
          title: SEC_AR[sec] + " — المجموعة " + no,
          kicker: "قدرات · " + SEC_KIND[sec],
          intro, questions: qs
        };
        out += "var IMP_" + sec + "_" + no + "_QUIZZES = [" + JSON.stringify(obj) + "];\n";
        out += "QUIZZES.push(...IMP_" + sec + "_" + no + "_QUIZZES);\n";
      }
    }
    console.log("imported:", f);
  }
  return out;
}

inject += "\n// ===== imported json sets =====\n" + buildJsonBatches();

let out = base.slice(0, idx) + inject + base.slice(idx);

// إضافات الخادم: تُحقن قبل تصدير المشغّل (worker_default معرّف قبلها)
const extrasFiles = list(extrasDir);
if (extrasFiles.length) {
  const exportMarker = EXPORT_MARKER;
  const ei = out.indexOf(exportMarker);
  if (ei < 0) throw new Error("export marker not found");
  let extras = "\n// ===== injected server extras =====\n";
  for (const f of extrasFiles) extras += `\n// --- ${f} ---\n` + fs.readFileSync(path.join(extrasDir, f), "utf8") + "\n";
  out = out.slice(0, ei) + extras + out.slice(ei);
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "worker.mjs"), out);

console.log("content:", contentLessons.length, "lessons,", contentQuizzes.length, "quizzes");
console.log("batches:", batchFiles.join(", ") || "(none)");
console.log("extras:", extrasFiles.join(", ") || "(none)");
console.log("base bytes:", base.length, "-> out bytes:", out.length);
console.log("wrote dist/worker.mjs");
