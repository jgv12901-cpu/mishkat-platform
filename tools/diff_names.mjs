import fs from "node:fs";
const mine = fs.readFileSync("/workspace/mishkat/dist/worker.mjs", "utf8");
const theirs = fs.readFileSync("/tmp/their_bundle.js", "utf8");
const names = (s) => new Set([...s.matchAll(/function ([A-Za-z_$][\w$]*)\s*\(/g)].map((m) => m[1]));
const A = names(mine), B = names(theirs);
console.log("only in theirs:", [...B].filter((x) => !A.has(x)).join(", ") || "(none)");
console.log("only in mine:", [...A].filter((x) => !B.has(x)).join(", ") || "(none)");
console.log("counts", A.size, B.size);
