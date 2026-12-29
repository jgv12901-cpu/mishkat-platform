#!/usr/bin/env python3
"""Register classical (public-domain) Arabic heritage books from archive.org.

Safety rule: a book is accepted only when its archive.org creator field names one
of the classical authors below, each of whom died more than 400 years ago, so the
work itself is unquestionably in the public domain whatever the print date says.

The PDFs are not stored: the worker proxies them at read time
(/api/library/bookfile/<n>). Each candidate is tested (HTTP reachable + real PDF
header + page count and size sane) before it is written to the SQL batch.

Usage:
  python3 build/collect_safe.py --count 12 --start 21 --out build/safe-batch.sql
"""
import argparse
import json
import re
import time
import urllib.parse
import urllib.request

UA = {"User-Agent": "MishkatLibrary/1.0 (educational; contact hamada@mishkat.sa)"}
ARABIC = re.compile(r"[\u0600-\u06FF]")

# Classical authors: death year in CE (all >400 years ago -> public domain).
AUTHORS = [
    ("النووي", 1277), ("ابن حجر", 1449), ("ابن كثير", 1373), ("السيوطي", 1505),
    ("الغزالي", 1111), ("ابن القيم", 1350), ("ابن تيمية", 1328), ("ابن عبد البر", 1071),
    ("ابن قدامة", 1223), ("البخاري", 870), ("مسلم", 875), ("أبو داود", 889),
    ("الترمذي", 892), ("النسائي", 915), ("ابن ماجه", 887), ("الطبري", 923),
    ("ابن الأثير", 1233), ("ياقوت الحموي", 1229), ("ابن خلدون", 1406), ("الجاحظ", 869),
    ("المتنبي", 965), ("أبو نواس", 813), ("ابن المقفع", 759), ("ابن حزم", 1064),
    ("الشافعي", 820), ("مالك بن أنس", 795), ("أحمد بن حنبل", 855), ("ابن رشد", 1198),
    ("ابن سينا", 1037), ("الفارابي", 950), ("سيبويه", 796), ("ابن جني", 1002),
    ("الزمخشري", 1144), ("الثعالبي", 1038), ("ابن قتيبة", 889), ("الأصفهاني", 967),
    ("ابن عساكر", 1176), ("الذهبي", 1348), ("ابن حبان", 965), ("الحاكم النيسابوري", 1014),
    ("ابن مالك", 1274), ("ابن هشام", 1360), ("القاضي عياض", 1149), ("النويري", 1333),
    ("المقريزي", 1442), ("ابن بطوطة", 1377), ("المسعودي", 957), ("البلاذري", 892),
    ("الواقدي", 823), ("ابن سعد", 845), ("ابن أبي شيبة", 849), ("الطحاوي", 933),
    ("ابن عبد ربه", 940), ("التوحيدي", 1023), ("الخطيب البغدادي", 1071),
    ("ابن حزم الأندلسي", 1064), ("الماوردي", 1058), ("الغزالي أبو حامد", 1111),
    ("ابن عربي", 1240), ("العز بن عبد السلام", 1262), ("ابن دقيق العيد", 1302),
    ("ابن رجب", 1393), ("ابن الجزري", 1429), ("السخاوي", 1497),
]

# للتحقق من صحة نسبة الكتاب: لازم يظهر في اسم المؤلف ما يميز العالم التراثي
QUALIFIER = {
    "السيوطي": ["جلال الدين", "عبد الرحمن"],
    "ابن حجر": ["أحمد بن علي", "العسقلاني"],
    "الغزالي": ["أبو حامد", "أبي حامد", "محمد بن محمد"],
    "الغزالي أبو حامد": ["أبو حامد", "أبي حامد"],
    "ابن القيم": ["محمد بن أبي بكر", "أبي بكر", "الجوزية"],
    "ابن كثير": ["إسماعيل", "عماد الدين"],
    "النووي": ["يحيى", "شرف"],
    "ابن تيمية": ["أحمد", "عبد الحليم"],
    "الذهبي": ["محمد بن أحمد", "شمس الدين"],
    "ابن حزم": ["علي بن أحمد", "الأندلسي"],
}

CATEGORY = {
    "البخاري": "حديث", "مسلم": "حديث", "أبو داود": "حديث", "الترمذي": "حديث",
    "النسائي": "حديث", "ابن ماجه": "حديث", "ابن حجر": "حديث", "النووي": "حديث",
    "الطبري": "تفسير وتاريخ", "ابن كثير": "تفسير", "الزمخشري": "لغة وتفسير",
    "السيوطي": "علوم إسلامية", "ابن خلدون": "تاريخ", "ابن بطوطة": "رحلات",
    "ياقوت الحموي": "جغرافيا", "الجاحظ": "أدب", "المتنبي": "شعر", "أبو نواس": "شعر",
    "ابن المقفع": "أدب", "سيبويه": "لغة", "ابن جني": "لغة", "ابن مالك": "لغة",
    "ابن هشام": "سيرة ولغة", "الشافعي": "فقه", "مالك بن أنس": "فقه",
    "أحمد بن حنبل": "فقه", "ابن قدامة": "فقه", "ابن رشد": "فقه وفلسفة",
    "ابن سينا": "طب وفلسفة", "الفارابي": "فلسفة", "الغزالي": "تزكية وعلوم",
    "الغزالي أبو حامد": "تزكية وعلوم", "ابن حزم": "فقه وأدب",
    "ابن حزم الأندلسي": "فقه وأدب", "ابن عبد البر": "حديث", "الذهبي": "تراجم",
}

BAD_TITLE = re.compile(r"ترجم(ه|ة)\s*معاني|Dari|Brahui|Pashto|Urdu|اردو|مجلة|مجموعة\s*ملفات|دكتوراه|ماجستير|رسالة|دراسة|بحث|منهج|اختيارات|تحليل|نقد|معاصر|رحلة أسرار|مختارات من كلام|اشراف|إشراف|أطروحة|\bpdf\b|كتب الإمام|(^|\s)د[\s.]|تطهير الجنان", re.I)


def http(url, headers=None, timeout=60):
    req = urllib.request.Request(url, headers=dict(UA, **(headers or {})))
    return urllib.request.urlopen(req, timeout=timeout)


def http_json(url):
    with http(url) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def search(q, rows=40, page=1):
    params = {
        "q": q, "rows": str(rows), "page": str(page), "output": "json",
    }
    url = "https://archive.org/advancedsearch.php?" + urllib.parse.urlencode(params, doseq=True) \
        + "".join("&fl%5B%5D=" + f for f in ("identifier", "title", "creator", "year", "downloads"))
    return http_json(url).get("response", {}).get("docs", [])


def pick_pdf(files):
    """Smallest PDF that looks like a complete book file (not a text-sidecar)."""
    cands = []
    for f in files:
        name = f.get("name") or ""
        low = name.lower()
        if not low.endswith(".pdf"):
            continue
        if "_text" in low or low.endswith("_chocr.pdf") or low.endswith("_djvu.pdf"):
            continue
        try:
            size = int(f.get("size") or 0)
        except ValueError:
            continue
        if size < 500 * 1024 or size > 80 * 1024 * 1024:
            continue
        cands.append((size, name))
    if not cands:
        return None
    cands.sort()
    return cands[0]


def reachable(ident, name):
    """Confirm the exact download URL answers with a real PDF."""
    url = "https://archive.org/download/%s/%s" % (
        urllib.parse.quote(ident), urllib.parse.quote(name))
    try:
        with http(url, {"Range": "bytes=0-1023"}, timeout=45) as r:
            head = r.read(1024)
            return head[:4] == b"%PDF", url
    except Exception:
        return False, url


def norm_ar(text):
    t = str(text or "")
    t = re.sub(r"[\u064B-\u0652\u0670]", "", t)
    return t.replace("\u0649", "\u064A").replace("\u0623", "\u0627").replace("\u0625", "\u0627").replace("\u0622", "\u0627")


def clean(text):
    text = re.sub(r"\s+", " ", str(text or "").strip())
    return text[:150]


def clean_title(raw):
    t = str(raw or "").replace("_", " ")
    t = re.sub(r"\s+", " ", t).strip()
    t = re.sub(r"^\d{3,}\s*[-–]?\s*", "", t)
    t = re.sub(r"\s*\b\d{4,}\b\s*$", "", t)
    t = re.sub(r"\s*[-–]\s*$", "", t)
    t = re.sub(r"^Book\s+", "", t)
    t = re.sub(r"\s*\[\d+\]\s*-+\s*", " ", t)
    t = t.replace("(مؤلف)", " ")
    t = re.sub(r"\b\d{2,5}\b", " ", t)
    t = re.sub(r"\s*\.\s*", " ", t)
    t = re.sub(r"صلى الله عليه وسلم", "", t)
    return re.sub(r"\s+", " ", t).strip()[:120]


def sql_str(v):
    return "'" + str(v).replace("'", "''") + "'"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--count", type=int, default=12)
    ap.add_argument("--start", type=int, default=21)
    ap.add_argument("--seen", default="", help="file of archive identifiers already in the library")
    ap.add_argument("--out", default="build/safe-batch.sql")
    args = ap.parse_args()

    seen = set()
    if args.seen:
        try:
            with open(args.seen, encoding="utf-8") as fh:
                seen = {l.strip() for l in fh if l.strip()}
        except FileNotFoundError:
            pass

    rows, rejected = [], []
    titles = set()
    n = args.start
    per_author = max(1, args.count // 6)
    for author, died in AUTHORS:
        if len(rows) >= args.count:
            break
        got = 0
        q = 'creator:(%s) AND language:(Arabic) AND mediatype:texts AND format:(PDF)' % author
        try:
            docs = search(q)
        except Exception as exc:
            rejected.append((author, "search: %s" % exc))
            continue
        for d in docs:
            if len(rows) >= args.count or got >= per_author:
                break
            ident = d.get("identifier") or ""
            title = clean_title(d.get("title"))
            creator = d.get("creator")
            if isinstance(creator, list):
                first_creator = clean(creator[0]) if creator else ""
                creator = " / ".join(str(c) for c in creator)
            else:
                first_creator = clean(creator)
                creator = first_creator
            creator = clean(creator)
            if author not in first_creator:
                continue
            if not ident or ident in seen or not title:
                continue
            if not ARABIC.search(title) or len(ARABIC.findall(title)) < 6 or BAD_TITLE.search(title):
                continue
            doc_year = str(d.get("year") or "").strip()
            if not re.match(r"^(1[89]\d{2}|19[0-2]\d)$", doc_year):
                continue
            if author not in creator and author not in title:
                continue
            quals = QUALIFIER.get(author)
            if quals and not any(q in norm_ar(creator) or q in norm_ar(title) for q in quals):
                rejected.append((ident, "author qualifier missing"))
                continue
            try:
                meta = http_json("https://archive.org/metadata/%s" % ident)
            except Exception as exc:
                rejected.append((ident, "metadata: %s" % exc))
                continue
            md = meta.get("metadata", {}) or {}
            publisher = str(md.get("publisher") or "").strip()
            imprint = str(md.get("date") or md.get("year") or "").strip()
            if not publisher or not imprint:
                rejected.append((ident, "no edition data"))
                continue
            year_field = str(md.get("year") or "").strip()
            if not re.match(r"^(1[89]\d{2}|19[0-2]\d)$", year_field):
                rejected.append((ident, "no explicit pre-1930 year"))
                continue
            raw_year = str(md.get("year") or md.get("date") or d.get("year") or "")
            ym = re.search(r"(1[3-9][0-9]{2}|20[0-2][0-9])", raw_year)
            if ym:
                yy = int(ym.group(1))
                if 1300 <= yy <= 1500 or 1900 <= yy <= 2030:
                    rejected.append((ident, "modern imprint (%d)" % yy))
                    continue
            pick = pick_pdf(meta.get("files") or [])
            if not pick:
                rejected.append((ident, "no usable pdf"))
                continue
            ok, url = reachable(ident, pick[1])
            if not ok:
                rejected.append((ident, "pdf not reachable"))
                continue
            pages = 0
            try:
                pages = int(meta.get("metadata", {}).get("imagecount") or 0)
            except ValueError:
                pages = 0
            if pages and (pages < 25 or pages > 1600):
                rejected.append((ident, "page count %d" % pages))
                continue
            key = re.sub(r"[^\u0600-\u06FF ]", "", title)
            if key in titles:
                rejected.append((ident, "duplicate title"))
                continue
            titles.add(key)
            shown_author, shown_died = author, died
            for known, d_year in AUTHORS:
                if norm_ar(known) in norm_ar(title):
                    shown_author, shown_died = known, d_year
                    break
            rows.append({"n": n, "title": title, "author": shown_author, "died": shown_died,
                         "id": ident, "file": pick[1], "size": pick[0], "pages": pages})
            seen.add(ident)
            got += 1
            print("OK", n, title[:55], "|", author, "|", pages, "p", pick[0] // 1024, "KB")
            n += 1
        time.sleep(0.3)

    lines = []
    for r in rows:
        fid = "remote:%s:%s" % (r["id"], r["file"])
        cat = CATEGORY.get(r["author"], "تراث")
        note = "من تراث العربية في الملك العام؛ توفي المؤلف سنة %dم، فالكتاب ملك عام." % r["died"]
        lines.append(
            "INSERT OR REPLACE INTO files (id,title,filename,mime,size,chunks,uploaded_by,created_at,kind) "
            "VALUES (%s,%s,%s,'application/pdf',%d,0,'archive.org','2026-12-29T16:00:00.000Z','library');"
            % (sql_str(fid), sql_str(r["title"]), sql_str(r["file"]), r["size"]))
        lines.append(
            "INSERT OR REPLACE INTO library_books (n,title,author,category,era,note,file_id,created_at,parts) "
            "VALUES (%d,%s,%s,%s,'تراث إسلامي',%s,%s,'2026-12-29T16:00:00.000Z',1);"
            % (r["n"], sql_str(r["title"]), sql_str(r["author"]), sql_str(cat), sql_str(note), sql_str(fid)))
    with open(args.out, "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines) + ("\n" if lines else ""))
    print("== added %d, rejected %d, sql -> %s" % (len(rows), len(rejected), args.out))
    for rej in rejected[:12]:
        print("REJ", rej)


if __name__ == "__main__":
    main()
