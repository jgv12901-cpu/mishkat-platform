# -*- coding: utf-8 -*-
"""دفعة ثانية: كتب تراثية عربية ملك عام بصيغة PDF."""
import json, os, urllib.parse, urllib.request

OUT = "/workspace/mishkat/content/library-pdf"
os.makedirs(OUT, exist_ok=True)

TITLES = [
    ("bayan", "البيان والتبيين", "الجاحظ", "أدب"),
    ("kamil", "الكامل في اللغة والأدب", "المبرد", "أدب"),
    ("iqd", "العقد الفريد", "ابن عبد ربه", "أدب"),
    ("amali", "الأمالي", "أبو علي القالي", "أدب"),
    ("ihya", "إحياء علوم الدين", "أبو حامد الغزالي", "أخلاق"),
    ("bidaya", "بداية المجتهد ونهاية المقتصد", "ابن رشد", "فقه"),
    ("arbain", "الأربعون النووية", "يحيى بن شرف النووي", "حديث"),
    ("jalalayn", "تفسير الجلالين", "المحلي والسيوطي", "تفسير"),
    ("nawas", "ديوان أبو نواس", "أبو نواس", "شعر"),
    ("hafiz", "ديوان حافظ إبراهيم", "حافظ إبراهيم", "شعر"),
    ("mawaiz", "المواعظ والاعتبار", "تقي الدين المقريزي", "تاريخ"),
    ("wasaya", "وصايا وأمثال", "ابن قتيبة", "أدب"),
]

UA = {"User-Agent": "Mozilla/5.0 (compatible; mishkat-library)"}


def get(url, timeout=180):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def search(title, rows=6):
    q = "title:(%s) AND mediatype:texts AND format:pdf" % title
    url = "https://archive.org/advancedsearch.php?" + urllib.parse.urlencode(
        {"q": q, "fl[]": "identifier", "rows": rows, "output": "json"}, doseq=True)
    try:
        d = json.loads(get(url, 60).decode("utf-8"))
        return [x["identifier"] for x in d["response"]["docs"]]
    except Exception as e:
        print("  search error", title, e)
        return []


def pdf_for(identifier):
    try:
        d = json.loads(get("https://archive.org/metadata/" + identifier, 60).decode("utf-8"))
    except Exception:
        return None
    best = None
    for f in d.get("files") or []:
        name = f.get("name") or ""
        if not name.lower().endswith(".pdf"):
            continue
        size = int(f.get("size") or 0)
        if size > 30 * 1024 * 1024 or size < 40000:
            continue
        if best is None or size > best[1]:
            best = (name, size)
    if not best:
        return None
    return "https://archive.org/download/%s/%s" % (identifier, urllib.parse.quote(best[0])), best[1]


out = []
for slug, title, author, cat in TITLES:
    path = os.path.join(OUT, slug + ".pdf")
    if os.path.exists(path) and os.path.getsize(path) > 50000:
        print("have", slug)
        out.append([slug, title, author, cat, "exists", os.path.getsize(path)])
        continue
    ok = False
    for ident in search(title):
        r = pdf_for(ident)
        if not r:
            continue
        u, size = r
        try:
            data = get(u)
        except Exception as e:
            print("  dl error", ident, e)
            continue
        if not data[:5] == b"%PDF-":
            continue
        open(path, "wb").write(data)
        print("OK", slug, len(data))
        out.append([slug, title, author, cat, ident, len(data)])
        ok = True
        break
    if not ok:
        print("MISS", slug)
        out.append([slug, title, author, cat, "miss", 0])

json.dump(out, open("/workspace/mishkat/build/library-batch2.json", "w"), ensure_ascii=False, indent=1)
