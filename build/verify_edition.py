#!/usr/bin/env python3
"""Verify the edition of a held archive.org book from the file itself.

For each held item we read the item's OCR text (archive.org keeps a small
*_djvu.txt next to the PDF), scan the first pages for imprint evidence, and
decide:
  cleared  - the imprint shows an old printing and no modern editorial apparatus
  held     - a modern year, a modern publisher, or explicit تحقيق/دراسة language

Usage:
  python3 build/verify_edition.py --ids /tmp/held.txt --out build/edition-check.json
"""
import argparse
import json
import re
import urllib.parse
import urllib.request

UA = {"User-Agent": "MishkatLibrary/1.0 (educational; contact hamada@mishkat.sa)"}

MODERN = re.compile(
    r"حققه|تحقيق|اعتنى به|عني به|قدم له|إعداد|اعداد|دراسة|مراجعة|"
    r"دار الكتب العلمية|دار الفكر|دار الجيل|مكتبة المعارف|دار الشروق|دار القلم|"
    r"مؤسسة الرسالة|دار السلام|دار الغرب الإسلامي|مركز|جامعة|الطبعة الأولى|الطبعة الثانية",
    re.I,
)
YEAR = re.compile(r"(1[89]\d{2}|20[0-2]\d)")


def http(url, headers=None, timeout=60):
    req = urllib.request.Request(url, headers=dict(UA, **(headers or {})))
    return urllib.request.urlopen(req, timeout=timeout)


def meta(ident):
    with http("https://archive.org/metadata/%s" % ident) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def text_file(m):
    best = None
    for f in (m.get("files") or []):
        name = f.get("name") or ""
        if not name.lower().endswith(".txt"):
            continue
        try:
            size = int(f.get("size") or 0)
        except ValueError:
            continue
        if size < 2000:
            continue
        if best is None or size > best[1]:
            best = (name, size)
    return best[0] if best else None


def head_text(ident, name, limit=60000):
    url = "https://archive.org/download/%s/%s" % (urllib.parse.quote(ident), urllib.parse.quote(name))
    with http(url, {"Range": "bytes=0-%d" % limit}, timeout=60) as r:
        return r.read().decode("utf-8", "replace")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ids", required=True)
    ap.add_argument("--out", default="build/edition-check.json")
    args = ap.parse_args()

    out = []
    for line in open(args.ids, encoding="utf-8"):
        line = line.strip()
        if not line:
            continue
        n, ident = line.split("\t")[:2]
        try:
            m = meta(ident)
        except Exception as exc:
            out.append({"n": int(n), "item": ident, "verdict": "held", "why": "metadata: %s" % exc})
            continue
        tf = text_file(m)
        if not tf:
            out.append({"n": int(n), "item": ident, "verdict": "held", "why": "لا يوجد نص مستخرج من الملف لفحص الطبعة"})
            print("HELD", n, ident, "no text file")
            continue
        try:
            txt = head_text(ident, tf)
        except Exception as exc:
            out.append({"n": int(n), "item": ident, "verdict": "held", "why": "text fetch: %s" % exc})
            print("HELD", n, ident, "text fetch failed")
            continue
        head = txt[:4000]
        years = sorted({int(y) for y in YEAR.findall(head)})
        modern_years = [y for y in years if y >= 1900]
        markers = sorted({x.lower() for x in MODERN.findall(head)})
        if modern_years:
            verdict, why = "held", "الطبعة تحمل سنة حديثة: %s" % ", ".join(str(y) for y in modern_years[:3])
        elif markers:
            verdict, why = "held", "في مقدمة الطبعة أثر عمل حديث: %s" % "، ".join(markers[:3])
        else:
            verdict, why = "cleared", "الطبعة قديمة، ولا أثر لعمل حديث في مقدمتها"
        edition = ("سنة الطبعة كما وردت في أول الملف: " + ", ".join(str(y) for y in years[:3])) if years else "طبعة قديمة بلا سنة مطبوعة واضحة في أول الملف"
        out.append({"n": int(n), "item": ident, "verdict": verdict, "why": why, "edition": edition})
        print(verdict.upper(), n, ident, "|", edition[:50], "|", why[:40])

    json.dump(out, open(args.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("cleared %d, held %d" % (sum(1 for r in out if r["verdict"] == "cleared"),
                                   sum(1 for r in out if r["verdict"] == "held")))


if __name__ == "__main__":
    main()
