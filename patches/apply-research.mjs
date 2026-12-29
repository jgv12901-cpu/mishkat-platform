// patches/apply-research.mjs — يضيف قسم «البحث العلمي» (idempotent)
import fs from "node:fs";
import path from "node:path";

const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const appPath = path.join(root, "public", "app.js");
const htmlPath = path.join(root, "public", "index.html");

let app = fs.readFileSync(appPath, "utf8");
let changed = false;

if (!app.includes('"#/research"')) {
  const anchor = app.match(/^.*items\.push\(\["#\/creations".*$/m);
  if (!anchor) throw new Error("nav creations anchor not found");
  app = app.replace(anchor[0], anchor[0] + '\n  items.push(["#/research", "البحث العلمي", "cap"]);');
  changed = true;
}

if (!app.includes('parts[0] === "research"')) {
  const anchor = '    if (parts[0] === "ebooks") return EBooks.page();\n';
  if (!app.includes(anchor)) throw new Error("route anchor (ebooks) not found");
  app = app.replace(anchor, anchor + '    if (parts[0] === "research") return Research.page();\n');
  changed = true;
}

if (changed) fs.writeFileSync(appPath, app);

let html = fs.readFileSync(htmlPath, "utf8");
if (!html.includes("/research.js")) {
  const m = html.match(/<script src="\/app\.js\?v=(\d+)"><\/script>/);
  if (!m) throw new Error("app.js script tag not found");
  const v = Number(m[1]) + 1;
  html = html.replace(m[0], `<script src="/research.js?v=1"></script>\n<script src="/app.js?v=${v}"></script>`);
  fs.writeFileSync(htmlPath, html);
  console.log("index.html: added research.js, app.js -> v" + v);
}

console.log(changed ? "app.js patched (research)" : "app.js already patched (research)");
