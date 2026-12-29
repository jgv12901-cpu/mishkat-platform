#!/usr/bin/env python3
"""Date an archive.org book's own edition from its title pages.

Rule (per main): a vague record date ("19--", "[19--]", "18--") is not evidence.
The file qualifies only when its title page (or OCR of it) shows an explicit
print year old enough, and nothing in the opening pages points to modern
editorial additions.

Usage:
  python3 build/date_edition.py --ids /tmp/visible.txt --out build/edition-dates.json
"""
import argparse
import json
import re
import urllib.parse
import urllib.request

UA = {"User-Agent": "MishkatLibrary/1.0 (educational; contact hamada@mishkat.sa)"}
MODERN = re.compile(r"حققه|تحقيق|اعتنى به|عني به|قدم له|دراسة|مراجعة|الطبعة الأولى|الطبعة الثانية|"
                    r"دار الكتب العلمية|دار الفكر|دار الجيل|مكتبة المعارف|دار الشروق|مؤسسة الرسالة", re.I)
GREG = re.compile(r"\b(1[5-9]\d{2})\b")
HIJRI = re.compile(r"\b(1[0-3]\d{2})\b")


def http(url, headers=None, timeout=60):
    req = urllib.request.Request(url, headers=dict(UA, **(headers or {})))
    return urllib.request.urlopen(req, timeout=timeout)


def meta(ident):
    with http("https://archive.org/metadata/%s" % ident) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def txt_file(m):
    best = None
    for f in (m.get("files") or []):
        n = f.get("name") or ""
        if not n.lower().endswith(".txt"):
            continue
        try:
            size = int(f.get("size") or 0)
        except ValueError:
            continue
        if size > 2000 and (best is None or size > best[1]):
            best = (n, size)
    return best[0] if best else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ids", required=True)
    ap.add_argument("--out", default="build/edition-dates.json")
    ap.add_argument("--window", type=int, default=20000)
    args = ap.parse_args()

    out = []
    for line in open(args.ids, encoding="utf-8"):
        line = line.strip()
        if not line:
            continue
        n, ident = line.split("\t")[:2]
        rec = {"n": int(n), "item": ident}
        try:
            m = meta(ident)
            tf = txt_file(m)
            if not tf:
                rec.update(verdict="pull", why="لا يوجد نص مستخرج من الملف لقراءة صفحة العنوان")
                out.append(rec); print("PULL", n, ident, rec["why"]); continue
            url = "https://archive.org/download/%s/%s" % (urllib.parse.quote(ident), urllib.parse.quote(tf))
            with http(url, {"Range": "bytes=0-%d" % args.window}) as r:
                head = r.read().decode("utf-8", "replace")
        except Exception as exc:
            rec.update(verdict="pull", why="تعذّر قراءة الملف: %s" % exc)
            out.append(rec); print("PULL", n, ident, rec["why"]); continue
        greg = sorted({int(y) for y in GREG.findall(head)})
        hij = sorted({int(y) for y in HIJRI.findall(head)})
        greg_old = [y for y in greg if 1500 <= y <= 1930]
        hij_old = [y for y in hij if 900 <= y <= 1350]
        modern = sorted({x.lower() for x in MODERN.findall(head)})
        if greg_old or hij_old:
            if modern:
                rec.update(verdict="pull", why="سنة قديمة مع أثر عمل حديث: %s" % "، ".join(modern[:2]))
            else:
                label = []
                if hij_old:
                    label.append("%dهـ" % hij_old[0])
                if greg_old:
                    label.append("%dم" % greg_old[0])
                rec.update(verdict="keep", year=" / ".join(label),
                           why="صفحة العنوان تحمل سنة طبعة صريحة")
        else:
            rec.update(verdict="pull", why="لم تظهر سنة طبعة صريحة قبل 1930 في صفحة العنوان")
        out.append(rec)
        print(rec["verdict"].upper(), n, ident, "|", rec.get("year", "-"), "|", rec["why"][:45])

    json.dump(out, open(args.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("keep %d, pull %d" % (sum(1 for r in out if r["verdict"] == "keep"),
                                sum(1 for r in out if r["verdict"] == "pull")))


if __name__ == "__main__":
    main()
