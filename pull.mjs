// pull.mjs — يسحب النسخة المنشورة حاليًا من الـWorker ويحدّث base/worker_bundle.js
// شغّله قبل كل دفعة عشان تحافظ على أي تعديل نزّله غيرك.
import fs from "node:fs";
import path from "node:path";

const root = path.dirname(new URL(import.meta.url).pathname);
const token = fs.readFileSync(path.join(root, ".cf_token"), "utf8").trim();
const ACCOUNT = "a4d5b576c143f433c7adb707b88fa642";

const res = await fetch(
  `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/workers/scripts/mishkat/content/v2`,
  { headers: { Authorization: `Bearer ${token}` } }
);
if (!res.ok) throw new Error("fetch failed: " + res.status + " " + (await res.text()).slice(0, 300));
const raw = Buffer.from(await res.arrayBuffer());

// multipart: نفصل على أول boundary ونأخذ جسم الجزء الأول
const text = raw.toString("latin1");
const boundary = text.split("\r\n")[0].replace(/^--/, "");
const part = text.split("--" + boundary)[1];
const body = part.slice(part.indexOf("\r\n\r\n") + 4).replace(/\r\n$/, "");
let js = Buffer.from(body, "latin1").toString("utf8");
js = js.replace(/\/\/# sourceMappingURL=.*$/m, "").trimEnd() + "\n";

if (!js.includes("var LESSON_BY_ID")) throw new Error("unexpected bundle shape");

const out = path.join(root, "base", "worker_bundle.js");
const prev = fs.existsSync(out) ? fs.readFileSync(out, "utf8") : "";
fs.writeFileSync(out, js);
console.log("pulled deployed bundle:", js.length, "bytes", prev === js ? "(unchanged)" : "(updated)");

// أحدث ملفات الواجهة من الموقع الحيّ (لتحفظ أي تعديل نزّله غيرك)
const SITE = "https://mishkat.mishkat-edu.workers.dev";
for (const f of ["index.html", "app.js", "style.css"]) {
  const r = await fetch(`${SITE}/${f}?pull=${Date.now()}`);
  if (!r.ok) {
    console.log("assets: skip", f, r.status);
    continue;
  }
  const buf = Buffer.from(await r.arrayBuffer());
  const dest = path.join(root, "public", f);
  const old = fs.existsSync(dest) ? fs.readFileSync(dest) : null;
  const same = old && old.equals(buf);
  fs.writeFileSync(dest, buf);
  console.log("assets:", f, same ? "(unchanged)" : "(updated)", buf.length, "bytes");
}
