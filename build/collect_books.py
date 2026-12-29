#!/usr/bin/env python3
"""Collect public-domain Arabic books from archive.org into the Mishkat library.

Usage:
  python3 build/collect_books.py --count 12 --start 21 [--dry]

It queries archive.org for Arabic texts dated before 1930 (public domain),
downloads a PDF for each, validates it, compresses/splits anything over the
static-asset limit, writes files into public/books/, and appends an entry to
build/library-manifest.json. Registration into D1 is done separately.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import unicodedata
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, "content", "library-pdf")
BOOKS = os.path.join(ROOT, "public", "books")
MANIFEST = os.path.join(ROOT, "build", "library-manifest.json")
LIMIT = 25 * 1024 * 1024          # static asset ceiling per file
SAFE = int(23.5 * 1024 * 1024)    # aim comfortably under it
UA = {"User-Agent": "MishkatLibrary/1.0 (educational; contact hamada@mishkat.sa)"}

QUERY = (
    'language:(Arabic) AND mediatype:texts AND format:(PDF) '
    'AND date:[* TO 1930-12-31] AND -collection:(inlibrary) '
)


def http_json(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def search(rows, page=1):
    q = urllib.parse.quote(QUERY)
    url = ("https://archive.org/advancedsearch.php?q=%s"
           "&fl%%5B%%5D=identifier&fl%%5B%%5D=title&fl%%5B%%5D=creator"
           "&fl%%5B%%5D=year&fl%%5B%%5D=language&sort%%5B%%5D=downloads+desc"
           "&rows=%d&page=%d&output=json" % (q, rows, page))
    data = http_json(url)
    return data.get("response", {}).get("docs", [])


def pick_pdf(identifier):
    meta = http_json("https://archive.org/metadata/%s" % identifier)
    files = meta.get("files") or []
    best = None
    for f in files:
        name = f.get("name") or ""
        if not name.lower().endswith(".pdf"):
            continue
        size = int(f.get("size") or 0)
        if size == 0 or size > 400 * 1024 * 1024:
            continue
        if best is None or size < best[1]:
            best = (name, size)
    return best


def download(identifier, name, dest):
    url = "https://archive.org/download/%s/%s" % (identifier, urllib.parse.quote(name))
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=300) as r, open(dest, "wb") as out:
        while True:
            chunk = r.read(1 << 20)
            if not chunk:
                break
            out.write(chunk)
    return os.path.getsize(dest)


def pdf_pages(path):
    try:
        out = subprocess.run(["pdfinfo", path], capture_output=True, text=True, timeout=60).stdout
        m = re.search(r"Pages:\s+(\d+)", out)
        return int(m.group(1)) if m else 0
    except Exception:
        return 0


def shrink(src, dest):
    """Compress a PDF to fit the asset limit. Returns True on success."""
    cmd = ["gs", "-sDEVICE=pdfwrite", "-dCompatibilityLevel=1.5", "-dPDFSETTINGS=/screen",
           "-dNOPAUSE", "-dQUIET", "-dBATCH", "-dDetectDuplicateImages=true",
           "-dColorImageResolution=100", "-dGrayImageResolution=100",
           "-dMonoImageResolution=200", "-dAutoRotatePages=/None",
           "-sOutputFile=" + dest, src]
    subprocess.run(cmd, timeout=600)
    return os.path.exists(dest) and os.path.getsize(dest) <= SAFE


def split(src, base_out, parts):
    """Split a PDF into `parts` near-equal pieces. Returns list of written paths."""
    pages = pdf_pages(src)
    if pages < parts * 2:
        return []
    step = pages // parts
    written = []
    for i in range(parts):
        a = i * step + 1
        b = pages if i == parts - 1 else (i + 1) * step
        out = "%s-%d.pdf" % (base_out, i + 1)
        subprocess.run(["qpdf", "--empty", "--pages", src, "%d-%d" % (a, b), "--", out],
                       timeout=300)
        if os.path.exists(out):
            written.append(out)
    if written and all(os.path.getsize(p) <= SAFE for p in written):
        return written
    return []


ARABIC = re.compile(r"[\u0600-\u06FF]")


def is_arabic(text):
    letters = [c for c in (text or "") if c.isalpha()]
    if not letters:
        return False
    return sum(1 for c in letters if ARABIC.match(c)) / len(letters) > 0.6


def clean(text):
    text = unicodedata.normalize("NFC", (text or "").strip())
    text = re.sub(r"\s+", " ", text)
    return text[:120]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--count", type=int, default=10)
    ap.add_argument("--start", type=int, default=21, help="first catalog number to assign")
    ap.add_argument("--pages", type=int, default=4, help="archive.org result pages to scan")
    ap.add_argument("--dry", action="store_true")
    args = ap.parse_args()

    os.makedirs(CACHE, exist_ok=True)
    os.makedirs(BOOKS, exist_ok=True)
    manifest = []
    if os.path.exists(MANIFEST):
        manifest = json.load(open(MANIFEST, encoding="utf-8"))
    seen = {m["source"] for m in manifest}
    have_titles = {m["title"] for m in manifest}

    n = args.start
    added = 0
    rejected = []
    for page in range(1, args.pages + 1):
        if added >= args.count:
            break
        try:
            docs = search(50, page)
        except Exception as exc:
            rejected.append({"stage": "search", "error": str(exc)})
            break
        for d in docs:
            if added >= args.count:
                break
            ident = d.get("identifier")
            title = clean(d.get("title"))
            if not ident or not title or ident in seen or title in have_titles:
                continue
            if not is_arabic(title):
                continue
            if len(ARABIC.findall(title)) < 6:
                continue
            if re.search(r"ترجم(ه|ة)\s*معاني|Dari|Brahui|Pashto|Urdu|اردو", title, re.I):
                continue
            creator = d.get("creator")
            if isinstance(creator, list):
                creator = creator[0] if creator else ""
            creator = clean(creator) or "مؤلف غير معروف"
            try:
                pick = pick_pdf(ident)
            except Exception as exc:
                rejected.append({"id": ident, "why": "metadata: %s" % exc})
                continue
            if not pick:
                rejected.append({"id": ident, "why": "no pdf"})
                continue
            raw = os.path.join(CACHE, "%s.pdf" % ident.replace("/", "_"))
            try:
                size = download(ident, pick[0], raw)
            except Exception as exc:
                rejected.append({"id": ident, "why": "download: %s" % exc})
                continue
            pages = pdf_pages(raw)
            if pages < 20 or size < 200 * 1024:
                rejected.append({"id": ident, "why": "too small (%d pages)" % pages})
                os.remove(raw)
                continue
            if args.dry:
                print("DRY", ident, title, creator, size, pages)
                added += 1
                continue
            entry = {"n": n, "title": title, "author": creator, "pages": pages,
                     "source": ident, "parts": 1}
            if size <= SAFE:
                dest = os.path.join(BOOKS, "%d.pdf" % n)
                os.replace(raw, dest)
                entry["size"] = os.path.getsize(dest)
            else:
                tmp = os.path.join(CACHE, "%s-c.pdf" % ident.replace("/", "_"))
                if shrink(raw, tmp):
                    dest = os.path.join(BOOKS, "%d.pdf" % n)
                    os.replace(tmp, dest)
                    entry["size"] = os.path.getsize(dest)
                else:
                    base = os.path.join(BOOKS, str(n))
                    parts = split(raw, base, 2 if size < 60 * 1024 * 1024 else 3)
                    if not parts:
                        rejected.append({"id": ident, "why": "too big to compress or split"})
                        continue
                    entry["parts"] = len(parts)
                    entry["size"] = os.path.getsize(parts[0])
                if os.path.exists(raw):
                    os.remove(raw)
            manifest.append(entry)
            seen.add(ident)
            have_titles.add(title)
            added += 1
            n += 1
            print("OK", entry["n"], title, "|", creator, "|", entry["pages"], "p", entry["size"])

    json.dump(manifest, open(MANIFEST, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("added %d, rejected %d" % (added, len(rejected)))
    for r in rejected[:15]:
        print("REJ", r)


if __name__ == "__main__":
    main()
