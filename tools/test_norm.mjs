import fs from "node:fs";
const src = fs.readFileSync("/workspace/mishkat/public/app.js", "utf8");
const m = src.match(/function mkNorm\(t\)\s*\{[\s\S]*?\n\}/);
const mkNorm = new Function("t", "return (" + m[0].replace("function mkNorm(t)", "function (t)") + ")(t)");
const sample = "عَنْ عُمَرَ بْنِ الْخَطَّابِ قَالَ سَمِعْتُ رَسُولَ اللَّهِ ﷺ يَقُولُ إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ";
const qs = ["الأعمال", "الاعمال", "رسول الله", "النيات", "عمر بن الخطاب", "الصلاة"];
for (const q of qs) {
  console.log(q, "->", mkNorm(sample).indexOf(mkNorm(q)) >= 0);
}
console.log("norm sample:", mkNorm(sample).slice(0, 60));
