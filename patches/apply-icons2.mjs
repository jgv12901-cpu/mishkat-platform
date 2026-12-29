// apply-icons2.mjs — الألعاب: ذراع تحكم، إبداعاتي: لوحة ألوان (والبحث العلمي يعود لقبعة التخرج)
import fs from "fs";
import path from "path";
const p = path.join(process.cwd(), "public", "app.js");
let s = fs.readFileSync(p, "utf8");

const PALETTE =
  '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-.9 2-1.9 0-1.6-1.6-1.7-1.6-3.2 0-1 .8-1.9 2-1.9H17a4 4 0 0 0 4-4c0-3.9-4-7-9-7Z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.6" r="1"/><circle cx="16" cy="10" r="1"/></svg>';

if (!s.includes("palette: '<svg")) {
  s = s.replace("  pad: '<svg", `  palette: '${PALETTE}',\n  pad: '<svg`);
  console.log("app.js: added palette icon");
}
if (s.includes('["#/research", "البحث العلمي", "flask"]')) {
  s = s.replace('["#/research", "البحث العلمي", "flask"]', '["#/research", "البحث العلمي", "cap"]');
  console.log("app.js: research back to cap");
}
if (s.includes('["#/creations", "إبداعاتي", "star"]')) {
  s = s.replace('["#/creations", "إبداعاتي", "star"]', '["#/creations", "إبداعاتي", "palette"]');
  console.log("app.js: creations -> palette");
}
fs.writeFileSync(p, s);
