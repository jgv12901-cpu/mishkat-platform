#!/usr/bin/env python3
"""Build readable classical texts for the Mishkat library from Arabic Wikisource.

Source: ar.wikisource.org (site license CC BY-SA 4.0; individual classical texts
are public domain, the digital transcription is the licensed part). Every entry
records the source page, the license, and the author, and the reader shows that
attribution next to the text.

The text is stored in D1 (book_text_parts), so no PDF storage is needed.

Usage:
  python3 build/fetch_wikisource.py --start 100 --count 20 --out build/ws-batch.sql
"""
import argparse
import json
import re
import time
import urllib.parse
import urllib.request

UA = {"User-Agent": "MishkatLibrary/1.0 (educational; contact hamada@mishkat.sa)"}
API = "https://ar.wikisource.org/w/api.php"
LICENSE = "CC BY-SA 4.0 — نص كلاسيكي من ويكي مصدر، مع نسبة المصدر"
PART_SIZE = 20000

# (عنوان الصفحة في ويكي مصدر، المؤلف، التصنيف)
WORKS = [
    ("البخلاء", "الجاحظ", "أدب"),
    ("كليلة ودمنة", "عبد الله بن المقفع", "أدب"),
    ("رسالة الغفران", "أبو العلاء المعري", "أدب"),
    ("طوق الحمامة", "ابن حزم الأندلسي", "أدب"),
    ("حي بن يقظان", "ابن طفيل", "فلسفة"),
    ("البيان والتبيين", "الجاحظ", "أدب"),
    ("الحيوان", "الجاحظ", "أدب"),
    ("الكامل في اللغة والأدب", "المبرد", "لغة وأدب"),
    ("العقد الفريد", "ابن عبد ربه", "أدب"),
    ("الأمالي", "أبو علي القالي", "أدب ولغة"),
    ("مقدمة ابن خلدون", "ابن خلدون", "تاريخ"),
    ("السيرة النبوية", "ابن هشام", "سيرة"),
    ("رياض الصالحين", "النووي", "حديث"),
    ("الأربعون النووية", "النووي", "حديث"),
    ("تهذيب الأخلاق", "ابن مسكويه", "أخلاق"),
    ("أدب الدنيا والدين", "الماوردي", "أخلاق"),
    ("صيد الخاطر", "ابن الجوزي", "تزكية"),
    ("تلبيس إبليس", "ابن الجوزي", "تزكية"),
    ("الفوائد", "ابن القيم", "تزكية"),
    ("الجواب الكافي", "ابن القيم", "تزكية"),
    ("الوابل الصيب", "ابن القيم", "تزكية"),
    ("كتاب الروح", "ابن القيم", "تزكية"),
    ("إغاثة اللهفان", "ابن القيم", "فقه"),
    ("العقيدة الواسطية", "ابن تيمية", "عقيدة"),
    ("السياسة الشرعية", "ابن تيمية", "فقه"),
    ("مجموع الفتاوى", "ابن تيمية", "فقه"),
    ("الموافقات", "الشاطبي", "أصول"),
    ("الرسالة", "الشافعي", "أصول"),
    ("الأم", "الشافعي", "فقه"),
    ("المغني", "ابن قدامة", "فقه"),
    ("بداية المجتهد", "ابن رشد", "فقه"),
    ("زاد المعاد", "ابن القيم", "سيرة"),
    ("البداية والنهاية", "ابن كثير", "تاريخ"),
    ("قصص الأنبياء", "ابن كثير", "قصص"),
    ("تفسير ابن كثير", "ابن كثير", "تفسير"),
    ("الجامع لأحكام القرآن", "القرطبي", "تفسير"),
    ("تفسير الطبري", "ابن جرير الطبري", "تفسير"),
    ("الدر المنثور", "السيوطي", "تفسير"),
    ("الإتقان في علوم القرآن", "السيوطي", "علوم القرآن"),
    ("المزهر في علوم اللغة", "السيوطي", "لغة"),
    ("تاريخ الخلفاء", "السيوطي", "تاريخ"),
    ("سير أعلام النبلاء", "الذهبي", "تراجم"),
    ("تاريخ الإسلام", "الذهبي", "تاريخ"),
    ("الاستيعاب", "ابن عبد البر", "تراجم"),
    ("أسد الغابة", "ابن الأثير", "تراجم"),
    ("الكامل في التاريخ", "ابن الأثير", "تاريخ"),
    ("معجم البلدان", "ياقوت الحموي", "جغرافيا"),
    ("رحلة ابن بطوطة", "ابن بطوطة", "رحلات"),
    ("المواعظ والاعتبار", "المقريزي", "تاريخ"),
    ("الأغاني", "أبو الفرج الأصفهاني", "أدب"),
    ("ديوان المتنبي", "المتنبي", "شعر"),
    ("ديوان أبو نواس", "أبو نواس", "شعر"),
    ("ديوان البحتري", "البحتري", "شعر"),
    ("ديوان أبو تمام", "أبو تمام", "شعر"),
    ("نهج البلاغة", "الشريف الرضي", "أدب"),
    ("ألف ليلة وليلة", "مجهول", "حكايات"),
    ("كشف الظنون", "حاجي خليفة", "فهارس"),
    ("الأعلام", "خير الدين الزركلي", "تراجم"),
]


def api(params, timeout=60):
    params = dict(params)
    params["format"] = "json"
    params["formatversion"] = "2"
    url = API + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def page_size(title):
    d = api({"action": "query", "titles": title, "prop": "info"})
    p = (d.get("query", {}).get("pages") or [{}])[0]
    return 0 if p.get("missing") else int(p.get("length") or 0)


def subpages(title, limit=400):
    out = []
    cont = None
    while True:
        params = {"action": "query", "list": "allpages",
                  "apprefix": title + "/", "aplimit": str(min(500, limit)), "apnamespace": "0"}
        if cont:
            params["apcontinue"] = cont
        d = api(params)
        for p in d.get("query", {}).get("allpages", []):
            out.append(p["title"])
        cont = d.get("continue", {}).get("apcontinue")
        if not cont or len(out) >= limit:
            break
    return out


TAG = re.compile(r"<[^>]+>")


def page_text(title):
    d = api({"action": "parse", "page": title, "prop": "text", "disableeditsection": "1"})
    if "parse" not in d:
        return ""
    html = d["parse"].get("text") or ""
    html = re.sub(r"<style[^>]*>.*?</style>", " ", html, flags=re.S)
    html = re.sub(r"<script[^>]*>.*?</script>", " ", html, flags=re.S)
    paras = re.findall(r"<p\b[^>]*>(.*?)</p>", html, flags=re.S)
    if not paras:
        paras = [html]
    out = []
    for p in paras:
        t = TAG.sub(" ", p)
        t = re.sub(r"&#160;|&nbsp;", " ", t)
        t = re.sub(r"\s+", " ", t).strip()
        if len(t) > 40:
            out.append(t)
    return "\n".join(out)


def sql(v):
    return "'" + str(v).replace("'", "''") + "'"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--start", type=int, default=100)
    ap.add_argument("--count", type=int, default=20)
    ap.add_argument("--out", default="build/ws-batch.sql")
    ap.add_argument("--report", default="build/ws-report.json")
    ap.add_argument("--max-pages", type=int, default=120)
    ap.add_argument("--mode", choices=["sql", "files"], default="sql")
    ap.add_argument("--skip-works", type=int, default=0)
    args = ap.parse_args()

    lines = []
    report = []
    n = args.start
    for title, author, cat in WORKS[args.skip_works:]:
        if len(report) >= args.count:
            break
        try:
            size = page_size(title)
        except Exception as exc:
            print("SKIP", title, "api:", exc)
            continue
        if not size:
            print("SKIP", title, "not on wikisource")
            continue
        try:
            subs = subpages(title) if size < 6000 else []
        except Exception:
            subs = []
        pages = subs[:args.max_pages] if subs else [title]
        chunks = []
        for pg in pages:
            try:
                t = page_text(pg)
            except Exception:
                continue
            if t:
                chunks.append(t)
            time.sleep(0.1)
        body = "\n\n".join(chunks)
        if len(body) < 4000:
            print("SKIP", title, "text too short (%d chars)" % len(body))
            continue
        parts = [body[i:i + PART_SIZE] for i in range(0, len(body), PART_SIZE)]
        slug = "ws:" + title
        lines.append("INSERT OR REPLACE INTO files (id,title,filename,mime,size,chunks,uploaded_by,created_at,kind) "
                     "VALUES (%s,%s,%s,'text/plain',%d,%d,'wikisource','2026-12-29T18:00:00.000Z','library');"
                     % (sql(slug), sql(title), sql(title + ".txt"), len(body), len(parts)))
        lines.append("INSERT OR REPLACE INTO library_books (n,title,author,category,era,note,file_id,created_at,parts,cleared,src_item,edition,rights_basis) "
                     "VALUES (%d,%s,%s,%s,'تراث عربي',%s,%s,'2026-12-29T18:00:00.000Z',1,1,%s,%s,%s);"
                     % (n, sql(title), sql(author), sql(cat),
                        sql("نص كامل من ويكي مصدر، يُقرأ داخل المنصة مع نسبة المصدر والترخيص."),
                        sql(slug), sql("ar.wikisource.org/wiki/" + title.replace(" ", "_")),
                        sql("نسخة رقمية من ويكي مصدر"), sql(LICENSE)))
        if args.mode == "files":
            import os
            os.makedirs("public/texts", exist_ok=True)
            json.dump({"n": n, "title": title, "author": author, "parts": parts},
                      open("public/texts/%d.json" % n, "w", encoding="utf-8"), ensure_ascii=False)
        else:
            for i, part in enumerate(parts):
                lines.append("INSERT OR REPLACE INTO book_text_parts (n,idx,body) VALUES (%d,%d,%s);" % (n, i, sql(part)))
        report.append({"n": n, "title": title, "author": author, "chars": len(body),
                       "parts": len(parts), "pages": len(pages), "source": title})
        print("OK", n, title[:40], "|", author[:18], "|", len(body), "chars |", len(parts), "parts")
        n += 1

    open(args.out, "w", encoding="utf-8").write("\n".join(lines) + ("\n" if lines else ""))
    json.dump(report, open(args.report, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("== added %d" % len(report))


if __name__ == "__main__":
    main()
