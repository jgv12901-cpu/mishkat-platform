# -*- coding: utf-8 -*-
"""يبحث في أرشيف الإنترنت عن كتب عربية ملك عام بصيغة PDF وينزّلها."""
import json, os, sys, urllib.parse, urllib.request

OUT = "/workspace/mishkat/content/library-pdf"
os.makedirs(OUT, exist_ok=True)

TITLES = [
    ("kalidah", "كليلة ودمنة", "عبد الله بن المقفع", "أدب وحكمة"),
    ("bukhalah", "البخلاء", "الجاحظ", "أدب"),
    ("muqaddimah", "مقدمة ابن خلدون", "عبد الرحمن بن خلدون", "تاريخ وفكر"),
    ("hayy", "حي بن يقظان", "ابن طفيل", "فلسفة"),
    ("tawq", "طوق الحمامة", "ابن حزم الأندلسي", "أدب"),
    ("ghufran", "رسالة الغفران", "أبو العلاء المعري", "أدب"),
    ("layla", "ألف ليلة وليلة", "مجهول", "حكايات"),
    ("sirah", "السيرة النبوية", "ابن هشام", "سيرة"),
    ("riyad", "رياض الصالحين", "يحيى بن شرف النووي", "حديث"),
    ("mutanabbi", "ديوان المتنبي", "أبو الطيب المتنبي", "شعر"),
    ("hayawan", "كتاب الحيوان", "الجاحظ", "علم وأدب"),
    ("akhlaq", "تهذيب الأخلاق", "ابن مسكويه", "أخلاق"),
]

UA = {"User-Agent": "Mozilla/5.0 (compatible; mishkat-library)"}


def get(url, timeout=60):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def search(title, rows=6):
    q = 'title:(%s) AND mediatype:texts AND format:pdf' % title
    url = "https://archive.org/advancedsearch.php?" + urllib.parse.urlencode({
        "q": q, "fl[]": "identifier", "rows": rows, "output": "json",
    }, doseq=True)
    try:
        d = json.loads(get(url).decode("utf-8"))
        return [x["identifier"] for x in d["response"]["docs"]]
    except Exception as e:
        print("  search error", title, e)
        return []


def pdf_for(identifier):
    try:
        d = json.loads(get("https://archive.org/metadata/" + identifier).decode("utf-8"))
    except Exception as e:
        return None
    files = d.get("files") or []
    best = None
    for f in files:
        name = f.get("name") or ""
        if not name.lower().endswith(".pdf"):
            continue
        size = int(f.get("size") or 0)
        if size > 39 * 1024 * 1024:
            continue
        if best is None or size > best[1]:
            best = (name, size)
    if not best:
        return None
    return "https://archive.org/download/%s/%s" % (identifier, urllib.parse.quote(best[0])), best[1]


def main():
    report = []
    for slug, title, author, cat in TITLES:
        path = os.path.join(OUT, slug + ".pdf")
        if os.path.exists(path) and os.path.getsize(path) > 50000:
            print("have", slug)
            report.append((slug, title, "exists", os.path.getsize(path)))
            continue
        got = False
        for ident in search(title):
            r = pdf_for(ident)
            if not r:
                continue
            url, size = r
            try:
                data = get(url, timeout=180)
            except Exception as e:
                print("  dl error", ident, e)
                continue
            if not data[:5] == b"%PDF-":
                print("  not pdf", ident)
                continue
            open(path, "wb").write(data)
            print("OK", slug, ident, len(data))
            report.append((slug, title, ident, len(data)))
            got = True
            break
        if not got:
            print("MISS", slug, title)
            report.append((slug, title, "miss", 0))
    json.dump(report, open("/workspace/mishkat/build/library-report.json", "w"), ensure_ascii=False, indent=1)


main()
