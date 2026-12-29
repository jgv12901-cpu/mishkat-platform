// apply-icons.mjs — أيقونات مميزة للألعاب (ذراع تحكم) والبحث العلمي (دورق مخبري)
import fs from "fs";
import path from "path";

const p = path.join(process.cwd(), "public", "app.js");
let s = fs.readFileSync(p, "utf8");

const PAD =
  '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 8.5h9a4.5 4.5 0 0 1 4.4 3.6l.6 3.3a2.6 2.6 0 0 1-4.6 2.2L15 16H9l-1.9 1.6a2.6 2.6 0 0 1-4.6-2.2l.6-3.3A4.5 4.5 0 0 1 7.5 8.5Z"/><path d="M8 11.2v2.4M6.8 12.4h2.4"/><circle cx="15.4" cy="11.9" r=".9"/><circle cx="17.6" cy="13.7" r=".9"/></svg>';
const FLASK =
  '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 3h5"/><path d="M10 3v5.2L5.6 17a3 3 0 0 0 2.7 4.3h7.4a3 3 0 0 0 2.7-4.3L14 8.2V3"/><path d="M7.2 14.5h9.6"/><circle cx="11" cy="17.6" r=".8"/><circle cx="13.8" cy="18.6" r=".7"/></svg>';

if (!s.includes("pad: '<svg")) {
  s = s.replace("  sound: '<svg", `  pad: '${PAD}',\n  flask: '${FLASK}',\n  sound: '<svg`);
  console.log("app.js: added pad + flask icons");
}

if (s.includes('["#/games", "الألعاب", "star"]')) {
  s = s.replace('["#/games", "الألعاب", "star"]', '["#/games", "الألعاب", "pad"]');
  console.log("app.js: games -> pad");
}
if (s.includes('["#/research", "البحث العلمي", "cap"]')) {
  s = s.replace('["#/research", "البحث العلمي", "cap"]', '["#/research", "البحث العلمي", "flask"]');
  console.log("app.js: research -> flask");
}

fs.writeFileSync(p, s);
