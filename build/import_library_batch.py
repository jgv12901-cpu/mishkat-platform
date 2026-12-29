import json
import os

SRC = "/downloads/batch1-32393a88.json"
LIVE = {"البخلاء", "كليلة ودمنة", "رسالة الغفران", "طوق الحمامة", "حي بن يقظان", "البيان والتبيين",
        "العقد الفريد", "مقدمة ابن خلدون", "رياض الصالحين", "الأربعون النووية"}
LICENSE = "CC BY-SA 4.0 — نص كلاسيكي من ويكي مصدر، مع نسبة المصدر"
PART = 20000

d = json.load(open(SRC, encoding="utf-8"))
books = d["books"]

# find next free n
existing = sorted(int(f[:-5]) for f in os.listdir("public/texts") if f.endswith(".json") and f[:-5].isdigit())
n = (max(existing) + 1) if existing else 100

sql = []
added = []
for b in books:
    title = b.get("title", "").strip()
    if not title or title in LIVE:
        print("skip", title)
        continue
    chapters = b.get("chapters") or []
    body_parts = []
    for c in chapters:
        t = (c.get("title") or "").strip()
        txt = (c.get("text") or "").strip()
        if not txt:
            continue
        body_parts.append((t + "\n\n" if t else "") + txt)
    body = "\n\n".join(body_parts)
    if len(body) < 4000:
        print("skip short", title, len(body))
        continue
    parts = [body[i:i + PART] for i in range(0, len(body), PART)]
    json.dump({"n": n, "title": title, "author": b.get("author", ""), "parts": parts},
              open("public/texts/%d.json" % n, "w", encoding="utf-8"), ensure_ascii=False)
    slug = "ws:" + title
    def q(x):
        return "'" + str(x).replace("'", "''") + "'"
    sql.append("INSERT OR REPLACE INTO files (id,title,filename,mime,size,chunks,uploaded_by,created_at,kind) VALUES (%s,%s,%s,'text/plain',%d,%d,'wikisource','2026-12-29T19:00:00.000Z','library');"
               % (q(slug), q(title), q(title + ".txt"), len(body), len(parts)))
    sql.append("INSERT OR REPLACE INTO library_books (n,title,author,category,era,note,file_id,created_at,parts,cleared,src_item,edition,rights_basis) VALUES (%d,%s,%s,%s,'تراث عربي',%s,%s,'2026-12-29T19:00:00.000Z',1,1,%s,%s,%s);"
               % (n, q(title), q(b.get("author", "")), q(b.get("category", "أدب")),
                  q((b.get("note") or "نص كامل من ويكي مصدر، يُقرأ داخل المنصة مع نسبة المصدر والترخيص.")),
                  q(slug), q((b.get("source") or {}).get("page") if isinstance(b.get("source"), dict) else "ar.wikisource.org"),
                  q(b.get("pd_basis", "نسخة رقمية من ويكي مصدر")), q(LICENSE)))
    added.append((n, title, len(body), len(parts)))
    n += 1

open("build/lib-helper1.sql", "w", encoding="utf-8").write("\n".join(sql) + "\n")
print("added", len(added))
for a in added:
    print(a)
