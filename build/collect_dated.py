#!/usr/bin/env python3
"""Collect dated public-domain Arabic printings from archive.org.

Discovery uses archive.org's date range (fast) and keeps only items whose own
record carries an explicit print year. A candidate then has to clear two gates:
  1. publisher present in the record, and an explicit year <= 1929;
  2. either a classical author (died >400 years ago) or a print year <= 1900.
Every candidate is tested (real PDF reachable) and later dated again from its
own title pages by build/date_edition.py before it is opened to readers.

Usage:
  python3 build/collect_dated.py --count 10 --start 56 --seen build/known-items.txt \
      --out build/dated-batch.sql --report build/dated-report.json
"""
import argparse
import json
import re
import time
import urllib.parse
import urllib.request

UA = {"User-Agent": "MishkatLibrary/1.0 (educational; contact hamada@mishkat.sa)"}
ARABIC = re.compile(r"[\u0600-\u06FF]")
YEAR_OK = re.compile(r"^(1[89]\d{2}|19[0-2]\d)$")
BAD = re.compile(r"ترجم(ه|ة)\s*معاني|Dari|Brahui|Pashto|Urdu|اردو|مجلة|جرn|دكتوراه|ماجستير|"
                 r"رسالة|دراسة|بحث|منهج|اختيارات|تحليل|نقد|معاصر|\bpdf\b|كتب الإمام|(^|\s)د[\s.]", re.I)

CLASSICAL = ["النووي", "ابن حجر", "ابن كثير", "السيوطي", "الغزالي", "ابن القيم", "ابن تيمية",
             "ابن عبد البر", "ابن قدامة", "البخاري", "مسلم", "أبو داود", "الترمذي", "النسائي",
             "ابن ماجه", "الطبري", "ابن الأثير", "ياقوت الحموي", "ابن خلدون", "الجاحظ",
             "المتنبي", "أبو نواس", "ابن المقفع", "ابن حزم", "الشافعي", "ابن رشد", "ابن سينا",
             "الفارابي", "سيبويه", "ابن جني", "الزمخشري", "الثعالبي", "ابن قتيبة", "الأصفهاني",
             "ابن عساكر", "الذهبي", "ابن حبان", "ابن مالك", "ابن هشام", "القاضي عياض",
             "المقريزي", "ابن بطوطة", "المسعودي", "البلاذري", "ابن سعد", "الواقدي",
             "ابن عبد ربه", "الماوردي", "ابن رجب", "ابن الجزري", "السخاوي", "الطحاوي"]


def http(url, headers=None, timeout=60):
    req = urllib.request.Request(url, headers=dict(UA, **(headers or {})))
    return urllib.request.urlopen(req, timeout=timeout)


def http_json(url, timeout=60):
    with http(url, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def search(page, rows=50, from_year=1800, to_year=1929):
    q = ("language:(Arabic) AND mediatype:texts AND format:(PDF) "
         "AND date:[%d-01-01 TO %d-12-31]" % (from_year, to_year))
    params = [("q", q), ("rows", str(rows)), ("page", str(page)), ("output", "json"),
              ("fl[]", "identifier"), ("fl[]", "title"), ("fl[]", "creator"),
              ("fl[]", "year"), ("fl[]", "publisher")]
    url = "https://archive.org/advancedsearch.php?" + urllib.parse.urlencode(params)
    return http_json(url).get("response", {}).get("docs", [])


def pick_pdf(files):
    cands = []
    for f in files:
        name = f.get("name") or ""
        low = name.lower()
        if not low.endswith(".pdf") or "_text" in low or low.endswith("_chocr.pdf"):
            continue
        try:
            size = int(f.get("size") or 0)
        except ValueError:
            continue
        if 500 * 1024 <= size <= 90 * 1024 * 1024:
            cands.append((size, name))
    return sorted(cands)[0] if cands else None


def reachable(ident, name):
    url = "https://archive.org/download/%s/%s" % (urllib.parse.quote(ident), urllib.parse.quote(name))
    try:
        with http(url, {"Range": "bytes=0-511"}, timeout=45) as r:
            return r.read(4) == b"%PDF"
    except Exception:
        return False


def clean_title(raw):
    t = str(raw or "").replace("_", " ")
    t = re.sub(r"\s+", " ", t).strip()
    t = re.sub(r"^Book\s+", "", t)
    t = re.sub(r"^\d{3,}\s*[-–]?\s*", "", t)
    t = re.sub(r"\s*\[\d+\]\s*-+\s*", " ", t)
    t = t.replace("(مؤلف)", " ")
    t = re.sub(r"\b\d{2,5}\b", " ", t)
    return re.sub(r"\s+", " ", t).strip()[:120]


def s(v):
    return "'" + str(v).replace("'", "''") + "'"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--count", type=int, default=10)
    ap.add_argument("--start", type=int, default=56)
    ap.add_argument("--seen", default="build/known-items.txt")
    ap.add_argument("--out", default="build/dated-batch.sql")
    ap.add_argument("--report", default="build/dated-report.json")
    ap.add_argument("--pages", type=int, default=12)
    args = ap.parse_args()

    try:
        seen = {l.strip() for l in open(args.seen, encoding="utf-8") if l.strip()}
    except FileNotFoundError:
        seen = set()

    rows, rejected, titles = [], [], set()
    n = args.start
    for page in range(1, args.pages + 1):
        if len(rows) >= args.count:
            break
        try:
            docs = search(page)
        except Exception as exc:
            rejected.append(("search", str(exc)))
            break
        for d in docs:
            if len(rows) >= args.count:
                break
            ident = d.get("identifier") or ""
            year = str(d.get("year") or "").strip()
            if not ident or ident in seen or not YEAR_OK.match(year):
                continue
            title = clean_title(d.get("title"))
            if not title or len(ARABIC.findall(title)) < 6 or BAD.search(title):
                continue
            creator = d.get("creator")
            if isinstance(creator, list):
                creator = " / ".join(str(c) for c in creator)
            creator = re.sub(r"\s+", " ", str(creator or "")).strip()[:150]
            classical = any(a in title or a in creator for a in CLASSICAL)
            if not classical and int(year) > 1900:
                rejected.append((ident, "unknown author and modern-ish date"))
                continue
            key = re.sub(r"[^\u0600-\u06FF ]", "", title)
            if key in titles:
                continue
            try:
                meta = http_json("https://archive.org/metadata/%s" % ident)
            except Exception as exc:
                rejected.append((ident, "metadata: %s" % exc))
                continue
            md = meta.get("metadata", {}) or {}
            publisher = str(md.get("publisher") or "").strip()
            if not publisher:
                rejected.append((ident, "no publisher in record"))
                continue
            pick = pick_pdf(meta.get("files") or [])
            if not pick:
                rejected.append((ident, "no usable pdf"))
                continue
            if not reachable(ident, pick[1]):
                rejected.append((ident, "pdf not reachable"))
                continue
            rows.append({"n": n, "title": title, "author": creator or "مؤلف غير معروف",
                         "year": int(year), "publisher": publisher[:80], "item": ident,
                         "file": pick[1], "size": pick[0]})
            titles.add(key)
            seen.add(ident)
            print("OK", n, title[:48], "|", year, "|", publisher[:28], "|", pick[0] // 1024, "KB")
            n += 1
        time.sleep(0.2)

    lines = []
    for r in rows:
        fid = "remote:%s:%s" % (r["item"], r["file"])
        note = "طبعة قديمة سنة %dم — %s. نص تراثي في الملك العام." % (r["year"], r["publisher"])
        lines.append("INSERT OR REPLACE INTO files (id,title,filename,mime,size,chunks,uploaded_by,created_at,kind) "
                     "VALUES (%s,%s,%s,'application/pdf',%d,0,'archive.org','2026-12-29T17:00:00.000Z','library');"
                     % (s(fid), s(r["title"]), s(r["file"]), r["size"]))
        lines.append("INSERT OR REPLACE INTO library_books (n,title,author,category,era,note,file_id,created_at,parts,cleared,src_item,edition,rights_basis) "
                     "VALUES (%d,%s,%s,'تراث','تراث مطبوع',%s,%s,'2026-12-29T17:00:00.000Z',1,0,%s,%s,%s);"
                     % (r["n"], s(r["title"]), s(r["author"]), s(note), s(fid), s(r["item"]),
                        s("%dم · %s" % (r["year"], r["publisher"])),
                        s("سنة طبعة صريحة %dم في بيانات المصدر، وتُراجع صفحة العنوان قبل الإتاحة" % r["year"])))
    open(args.out, "w", encoding="utf-8").write("\n".join(lines) + ("\n" if lines else ""))
    json.dump(rows, open(args.report, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("== added %d, rejected %d" % (len(rows), len(rejected)))
    for r in rejected[:10]:
        print("REJ", r)


if __name__ == "__main__":
    main()
