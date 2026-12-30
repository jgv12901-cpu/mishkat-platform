#!/usr/bin/env python3
"""اختبارات الصف: لكل صف ولكل فصل ١٠ اختبارات من ٤٠ درجة، كلها من محتوى المنصة."""
import json, glob, os, re, hashlib, random

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "content/quizzes")
TESTS_PER_TERM = 10
QS_PER_TEST = 40

def h(seed):
    return int(hashlib.md5(seed.encode("utf-8")).hexdigest()[:8], 16)

def clean(s):
    if not isinstance(s, str):
        return ""
    return re.sub(r"\s+", " ", s).strip()

def sentences(text, minlen=35, maxlen=150):
    out = []
    for part in re.split(r"(?<=[.؟!])\s+", clean(text)):
        p = part.strip(" .")
        if minlen <= len(p) <= maxlen:
            out.append(p)
    return out

def load_lessons():
    return [json.load(open(f, encoding="utf-8")) for f in glob.glob(os.path.join(ROOT, "content/lessons/*.json"))]

def pool_for(lessons):
    items = []
    for l in lessons:
        if clean(l.get("tip")):
            items.append(("tip", l["title"], clean(l["tip"])))
        if clean(l.get("intro")):
            items.append(("intro", l["title"], clean(l["intro"])))
        for s in l.get("sections") or []:
            for st in sentences(s.get("body", "")):
                items.append(("body", l["title"], st))
            for ex in (s.get("examples") or []):
                if ex.get("text") and ex.get("note"):
                    items.append(("example", l["title"], clean(ex["text"]) + " — " + clean(ex["note"])))
    return [x for x in items if len(x[2]) >= 25]

def distractors(pool, correct, key, rnd, n=3):
    cands = [x for x in pool if x[2] != correct and x[1] != key]
    rnd.shuffle(cands)
    out, seen = [], {correct}
    for c in cands:
        if c[2] in seen:
            continue
        seen.add(c[2]); out.append(c)
        if len(out) == n:
            break
    return out

def make_questions(lessons, grade, tag):
    pool = pool_for(lessons)
    if len(pool) < 60 or len(lessons) < 4:
        return None
    titles = sorted({l["title"] for l in lessons})
    rnd = random.Random(h(grade + "-" + tag))
    qs, used = [], set()
    cyc = lessons[:]
    rnd.shuffle(cyc)
    i = 0
    guard = 0
    while len(qs) < QS_PER_TEST and guard < 6000:
        guard += 1
        l = cyc[i % len(cyc)]; i += 1
        kind = ["tip", "body", "example", "which_lesson"][(len(qs) + h(l["id"])) % 4]
        stem = correct = None
        opts = []
        if kind == "tip" and clean(l.get("tip")):
            stem = "ما الخلاصة التي يقرّرها درس «" + l["title"] + "»؟"
            correct = clean(l["tip"])
            ds = distractors(pool, correct, l["title"], rnd)
            opts = [(correct, True, "من خلاصة درس «" + l["title"] + "».")] + [(d[2], False, "هذه خلاصة درس «" + d[1] + "».") for d in ds]
        elif kind == "which_lesson":
            cand = [x for x in pool if x[0] in ("body", "example")]
            if not cand:
                continue
            pick = cand[(len(qs) * 7 + h(l["id"])) % len(cand)]
            stem = "إلى أي درس تنتمي هذه العبارة: «" + pick[2] + "»؟"
            correct = pick[1]
            others = [t for t in titles if t != correct]
            rnd.shuffle(others)
            opts = [(correct, True, "العبارة من درس «" + correct + "».")] + [(t, False, "العبارة من درس «" + correct + "» لا من «" + t + "».") for t in others[:3]]
        elif kind == "example":
            exs = [(s.get("heading", ""), ex) for s in (l.get("sections") or []) for ex in (s.get("examples") or []) if ex.get("text") and ex.get("note")]
            if not exs:
                continue
            head, ex = exs[(len(qs) + h(l["id"])) % len(exs)]
            correct = clean(ex["text"]) + " — " + clean(ex["note"])
            ds = distractors(pool, correct, l["title"], rnd)
            stem = "أي الأمثلة الآتية يخصّ ما ورد في درس «" + l["title"] + "»؟"
            opts = [(correct, True, "هذا مثال من درس «" + l["title"] + "» (" + clean(head) + ").")] + [(d[2], False, "هذا مثال من درس «" + d[1] + "».") for d in ds]
        else:
            cand = [x for x in pool if x[0] == "body" and x[1] == l["title"]]
            if not cand:
                continue
            pick = cand[(len(qs) * 3 + h(l["id"])) % len(cand)]
            toks = pick[2].split()
            if len(toks) < 6:
                continue
            words = [w for w in re.findall(r"[\u0621-\u064A]{4,}", pick[2]) if w not in (toks[-1].strip(".»«"), toks[0].strip(".»«:"))]
            if not words:
                continue
            key = max(words, key=len)
            blanked = pick[2].replace(key, "ـــ", 1)
            if blanked == pick[2]:
                continue
            stem = "أكمل: «" + blanked + "»"
            correct = key
            ds = distractors(pool, correct, l["title"], rnd)
            dw = []
            for d in ds:
                ws = [w for w in re.findall(r"[\u0621-\u064A]{4,}", d[2]) if w != key]
                if ws:
                    dw.append((max(ws, key=len), d[1]))
            if len(dw) < 3:
                continue
            opts = [(correct, True, "العبارة من درس «" + l["title"] + "»: «" + pick[2] + "».")] + [(w, False, "«" + w + "» وردت في درس «" + src + "» لا هنا.") for w, src in dw[:3]]
        if not stem or len(opts) != 4 or stem in used:
            continue
        used.add(stem)
        rnd.shuffle(opts)
        ci = [k for k, o in enumerate(opts) if o[1]][0]
        qs.append({"q": stem, "options": [o[0] for o in opts], "correct": ci, "why": opts[ci][2]})
    return qs if len(qs) == QS_PER_TEST else None

def main():
    lessons = load_lessons()
    grades = sorted({l["grade"] for l in lessons}, key=lambda g: int(g[1:]) if g[1:].isdigit() else 99)
    catp = os.path.join(ROOT, "public/catalog.json")
    GN = {"g1": "الصف الأول", "g2": "الصف الثاني", "g3": "الصف الثالث", "g4": "الصف الرابع",
          "g5": "الصف الخامس", "g6": "الصف السادس", "g7": "الصف الأول المتوسط",
          "g8": "الصف الثاني المتوسط", "g9": "الصف الثالث المتوسط", "g10": "الصف الأول الثانوي",
          "g11": "الصف الثاني الثانوي", "g12": "الصف الثالث الثانوي"}
    gname = dict(GN)
    if os.path.exists(catp):
        for g in json.load(open(catp, encoding="utf-8")).get("grades", []):
            gname[g["id"]] = g["name"]
    made = 0
    for g in grades:
        gl = [l for l in lessons if l["grade"] == g]
        for term in ("1", "2"):
            tl = [l for l in gl if str(l.get("term")) == term]
            if len(tl) < 6:
                tl = gl
            for n in range(1, TESTS_PER_TERM + 1):
                rnd = random.Random(h(g + term + str(n)))
                ls = tl[:]
                rnd.shuffle(ls)
                qs = make_questions(ls, g, term + str(n))
                if not qs:
                    # فصل قليل الدروس: نوسّع المصدر لكل دروس الصف بدل ما الاختبار ينقص
                    ls2 = gl[:]
                    rnd2 = random.Random(h(g + term + str(n) + "all"))
                    rnd2.shuffle(ls2)
                    qs = make_questions(ls2, g, term + str(n) + "all")
                if not qs:
                    print("skip", g, term, n)
                    continue
                obj = {
                    "id": "gtest-" + g + "-" + term + "-" + str(n),
                    "order": 3000 + (int(g[1:]) * 100 if g[1:].isdigit() else 0) + int(term) * 10 + n,
                    "grade": g,
                    "subject": "tests",
                    "term": term,
                    "title": "اختبار الفصل " + ("الأول" if term == "1" else "الثاني") + " — " + str(n),
                    "kicker": "اختبار شامل · ٤٠ درجة · " + gname.get(g, g),
                    "intro": "أربعون سؤالًا من محتوى المنصة لهذا الصف، درجة واحدة لكل سؤال. يُصحَّح لحظيًا مع بيان الإجابة وتعليلها.",
                    "questions": qs,
                }
                json.dump(obj, open(os.path.join(OUT, obj["id"] + ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
                made += 1
    print("tests written:", made)

if __name__ == "__main__":
    main()
