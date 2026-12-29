#!/usr/bin/env python3
"""Register public-domain Arabic books from archive.org without storing the PDFs.

Books are proxied at read time by the worker (/api/library/bookfile/<n>), so the
library can grow to thousands of titles with no storage cost.

Usage:
  python3 build/collect_remote.py --count 30 --start 21 --out build/remote-batch.sql
"""
import argparse
import json
import re
import sys
import unicodedata
import urllib.parse
import urllib.request

UA = {"User-Agent": "MishkatLibrary/1.0 (educational; contact hamada@mishkat.sa)"}
ARABIC = re.compile(r"[\u0600-\u06FF]")

QUERY = (
    'language:(Arabic) AND mediatype:texts AND format:(PDF) '
    'AND date:[* TO 1930-12-31] AND -collection:(inlibrary)'
)

BAD = re.compile(r"ترجم(ه|ة)\s*معاني|Dari|Brahui|Pashto|Urdu|اردو|dictionary|قاموس انجليزي", re.I)


def http_json(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def search(rows, page):
    q = urllib.parse.quote(QUERY)
    url = ("https://archive.org/advancedsearch.php?q=%s"
           "&fl%%5B%%5D=identifier&fl%%5B%%5D=title&fl%%5B%%5D=creator"
           "&fl%%5B%%5D=year&fl%%5B%%5D=downloads"
           "&sort%%5B%%5D=downloads+desc&rows=%d&page=%d&output=json" % (q, rows, page))
    return http_json(url).get("response", {}).get("docs", [])


def meta(identifier):
    return http_json("https://archive.org/metadata/%s" % identifier)


def pick_pdf(m):
    best = None
    for f in (m.get("files") or []):
        name = f.get("name") or ""
        if not name.lower().endswith(".pdf"):
            continue
        try:
            size = int(f.get("size") or 0)
        except ValueError:
            continue
        if size < 150 * 1024 or size > 400 * 1024 * 1024:
            continue
        if best is None or size < best[1]:
            best = (name, size)
    return best


def is_arabic(text):
    letters = [c for c in (text or "") if c.isalpha()]
    if not letters:
        return False
    return sum(1 for c in letters if ARABIC.match(c)) / len(letters) > 0.6


def clean(text):
    text = unicodedata.normalize("NFC", str(text or "").strip())
    text = re.sub(r"\s+", " ", text)
    return text[:150]


def sql_str(v):
    return "'" + str(v).replace("'", "''") + "'"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--count", type=int, default=30)
    ap.add_argument("--start", type=int, default=21)
    ap.add_argument("--pages", type=int, default=6)
    ap.add_argument("--out", default="build/remote-batch.sql")
    ap.add_argument("--seen", default="", help="file with one known archive identifier per line")
    args = ap.parse_args()

    seen = set()
    if args.seen:
        with open(args.seen, encoding="utf-8") as fh:
            seen = {line.strip() for line in fh if line.strip()}

    rows = []
    rejected = []
    n = args.start
    for page in range(1, args.pages + 1):
        if len(rows) >= args.count:
            break
        try:
            docs = search(50, page)
        except Exception as exc:
            rejected.append(("search", str(exc)))
            break
        for d in docs:
            if len(rows) >= args.count:
                break
            ident = d.get("identifier") or ""
            title = clean(d.get("title"))
            if not ident or ident in seen or not title:
                continue
            if not is_arabic(title) or len(ARABIC.findall(title)) < 6 or BAD.search(title):
                continue
            creator = d.get("creator")
            if isinstance(creator, list):
                creator = creator[0] if creator else ""
            creator = clean(creator) or "مؤلف غير معروف"
            try:
                m = meta(ident)
            except Exception as exc:
                rejected.append((ident, "metadata %s" % exc))
                continue
            pick = pick_pdf(m)
            if not pick:
                rejected.append((ident, "no pdf"))
                continue
            status = str(m.get("metadata", {}).get("possible-copyright-status") or "").upper()
            raw_date = str(m.get("metadata", {}).get("date") or m.get("metadata", {}).get("year") or d.get("year") or "")
            ym = re.search(r"(1[0-9]{3}|20[0-2][0-9])", raw_date)
            year_num = int(ym.group(1)) if ym else 0
            if status == "IN_COPYRIGHT":
                rejected.append((ident, "in copyright"))
                continue
            if not year_num or year_num > 1930:
                rejected.append((ident, "no pre-1930 date (%s)" % (raw_date or "none")))
                continue
            pages = 0
            try:
                pages = int(m.get("metadata", {}).get("imagecount") or 0)
            except ValueError:
                pages = 0
            if pages and pages < 20:
                rejected.append((ident, "too few pages"))
                continue
            year = clean(year_num)
            rows.append({
                "n": n, "title": title, "author": creator, "year": year,
                "id": ident, "file": pick[0], "size": pick[1], "pages": pages,
            })
            seen.add(ident)
            n += 1
            print("OK", n - 1, title[:60], "|", creator[:30], "|", pages, "p", pick[1] // 1024, "KB")

    lines = []
    for r in rows:
        fid = "remote:%s:%s" % (r["id"], r["file"])
        lines.append(
            "INSERT OR REPLACE INTO files (id,title,filename,mime,size,chunks,uploaded_by,created_at,kind) "
            "VALUES (%s,%s,%s,'application/pdf',%d,0,'archive.org','2026-12-29T15:00:00.000Z','library');"
            % (sql_str(fid), sql_str(r["title"]), sql_str(r["file"]), r["size"])
        )
        note = "من تراث العربية في الملك العام%s." % ((" · " + r["year"]) if r["year"] else "")
        lines.append(
            "INSERT OR REPLACE INTO library_books (n,title,author,category,era,note,file_id,created_at,parts) "
            "VALUES (%d,%s,%s,'تراث','تراث عربي',%s,%s,'2026-12-29T15:00:00.000Z',1);"
            % (r["n"], sql_str(r["title"]), sql_str(r["author"]), sql_str(note), sql_str(fid))
        )
    with open(args.out, "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines) + ("\n" if lines else ""))
    print("wrote %d books -> %s (rejected %d)" % (len(rows), args.out, len(rejected)))
    for rej in rejected[:10]:
        print("REJ", rej)


if __name__ == "__main__":
    main()
