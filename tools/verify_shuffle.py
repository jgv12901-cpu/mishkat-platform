#!/usr/bin/env python3
"""التحقق من سلامة خلط اختيارات بنوك التدريب.

الخلط بيغيّر ترتيب الاختيارات، ولازم مؤشر الإجابة الصحيحة (correct) يتحرك مع نصه.
التحقق على ٣ محاور:
 1) قبل/بعد: بنوك أعيد توليدها من سكربتات build/ (نسخة ما قبل الخلط) ونطابقها سؤالًا بسؤال بنص السؤال.
 2) اتساق التعليل: نص الإجابة المفتاحية يُذكر في التعليل بنسبة أعلى بكتير من باقي الاختيارات.
 3) توزيع موضع الإجابة الصحيحة: لازم يكون موزّعًا بعد الخلط.
"""
import json, glob, os, re, datetime, zoneinfo
from collections import Counter

CUR = "/workspace/mishkat/content/quizzes"
ORIG = "/tmp/origcontent/quizzes"
TASHKEEL = re.compile(r"[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]")

def norm(s):
    s = str(s or "")
    s = TASHKEEL.sub("", s)
    s = s.replace("أ", "ا").replace("إ", "ا").replace("آ", "ا").replace("ٱ", "ا")
    s = s.replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي")
    return re.sub(r"[^\w\u0621-\u064A0-9]", "", s)


REGEN = ["g1_arabic_terms", "g23_arabic_terms", "g3_batch", "g4_arabic_terms",
         "g5_arabic_terms", "g5_batch", "g6_arabic_terms", "make_grade_tests"]

def regenerate():
    """يعيد توليد نسخة ما قبل الخلط من سكربتات build/ داخل /tmp/origcontent (بعيد عن content/ الحقيقي)."""
    import shutil, subprocess
    if glob.glob(ORIG + "/*.json"):
        return len(glob.glob(ORIG + "/*.json"))
    os.makedirs(ORIG, exist_ok=True)
    os.makedirs("/tmp/origcontent/lessons", exist_ok=True)
    os.makedirs("/tmp/gen", exist_ok=True)
    for name in REGEN:
        src = "/workspace/mishkat/build/%s.py" % name
        if not os.path.exists(src):
            continue
        dst = "/tmp/gen/%s.py" % name
        with open(src, encoding="utf-8") as f:
            code = f.read()
        code = code.replace("content/", "/tmp/origcontent/")
        with open(dst, "w", encoding="utf-8") as f:
            f.write(code)
        try:
            subprocess.run(["python3", dst], cwd="/tmp/gen", capture_output=True, timeout=120)
        except Exception:
            pass
    return len(glob.glob(ORIG + "/*.json"))

def load(p):
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return None

# ---------- 1) قبل/بعد بمطابقة نص السؤال ----------
regen_count = regenerate()
if regen_count == 0:
    print("⚠️ تعذّر توليد نسخة ما قبل الخلط من build/ — القسم 1 (قبل/بعد) اتخطّى، والاعتماد على القسمين 2 و3.")
ba = {"banks": 0, "matched": 0, "key_text_ok": 0, "key_text_bad": 0,
      "multiset_bad": 0, "len_bad": 0, "unmatched_q": 0, "examples": []}
for p in sorted(glob.glob(ORIG + "/*.json")):
    bid = os.path.basename(p)[:-5]
    o, c = load(p), load(os.path.join(CUR, bid + ".json"))
    if not o or not c:
        continue
    ba["banks"] += 1
    omap = {}
    for it in o.get("questions") or []:
        omap.setdefault(norm(it.get("q")), it)
    for it in c.get("questions") or []:
        src = omap.get(norm(it.get("q")))
        if not src:
            ba["unmatched_q"] += 1
            continue
        ba["matched"] += 1
        oa, ba_ = src.get("options") or [], it.get("options") or []
        oi, bi = src.get("correct"), it.get("correct")
        if len(oa) != len(ba_):
            ba["len_bad"] += 1
        if Counter(oa) != Counter(ba_):
            ba["multiset_bad"] += 1
            if len(ba["examples"]) < 8:
                ba["examples"].append({"bank": bid, "q": it.get("q"), "old": oa, "new": ba_})
            continue
        if not (isinstance(oi, int) and isinstance(bi, int) and 0 <= oi < len(oa) and 0 <= bi < len(ba_)):
            ba["key_text_bad"] += 1
            continue
        if norm(oa[oi]) == norm(ba_[bi]):
            ba["key_text_ok"] += 1
        else:
            ba["key_text_bad"] += 1
            if len(ba["examples"]) < 8:
                ba["examples"].append({"bank": bid, "q": it.get("q"), "old_key": oa[oi], "new_key": ba_[bi]})

# ---------- 2) و3) على كل البنوك ----------
CUT = int(datetime.datetime(2027, 1, 1, tzinfo=zoneinfo.ZoneInfo("Asia/Riyadh")).timestamp())
stats, struct = {}, Counter()
for p in glob.glob(CUR + "/*.json"):
    d = load(p)
    if not d:
        continue
    g = "shuffled" if os.path.getmtime(p) >= CUT else "untouched"
    s = stats.setdefault(g, {"banks": 0, "q": 0, "keyed_hit": 0, "keyed_only": 0, "hits": 0,
                             "c0": 0, "c0_hit": 0, "cn": 0, "cn_hit": 0, "dist": Counter(),
                             "one": 0, "one_ok": 0})
    s["banks"] += 1
    for it in d.get("questions") or []:
        opts, ci = it.get("options") or [], it.get("correct")
        if not opts or not isinstance(ci, int) or not (0 <= ci < len(opts)):
            struct["bad_correct"] += 1
            continue
        s["q"] += 1
        s["dist"][ci] += 1
        why = norm(it.get("why"))
        hits = [bool(norm(o)) and len(norm(o)) >= 2 and norm(o) in why for o in opts]
        khit = hits[ci]
        s["hits"] += sum(hits)
        if sum(hits) == 1:
            s["one"] += 1
            s["one_ok"] += 1 if khit else 0
        if khit:
            s["keyed_hit"] += 1
            if sum(hits) == 1:
                s["keyed_only"] += 1
        if ci == 0:
            s["c0"] += 1; s["c0_hit"] += 1 if khit else 0
        else:
            s["cn"] += 1; s["cn_hit"] += 1 if khit else 0

print("=" * 72)
print("1) قبل/بعد — بنوك أعيد توليدها من build/ (قبل الخلط) ومطابقة بنص السؤال")
print(json.dumps({k: v for k, v in ba.items() if k != "examples"}, ensure_ascii=False))
for e in ba["examples"]:
    print("   ✗", e)
print("=" * 72)
print("2) اتساق التعليل + 3) توزيع موضع الإجابة الصحيحة")
for g, s in sorted(stats.items()):
    q = max(1, s["q"])
    print(f"[{g}] بنوك {s['banks']} · أسئلة {s['q']}")
    print(f"   مفتاح مذكور في التعليل: {100*s['keyed_hit']/q:.1f}%   (وحده: {100*s['keyed_only']/q:.1f}%)"
          f"   متوسط اختيارات مذكورة/سؤال: {s['hits']/q:.2f}")
    print(f"   مفتاح عند 0: {100*s['c0_hit']/max(1,s['c0']):.1f}% من {s['c0']}"
          f" · عند غير 0: {100*s['cn_hit']/max(1,s['cn']):.1f}% من {s['cn']}")
    one_rate = 100 * s["one_ok"] / max(1, s["one"])
    verdict = "✅" if (one_rate >= 95 or g != "shuffled") else "⚠️"
    print(f"   {verdict} المفتاح هو الاختيار الوحيد المذكور في التعليل: {one_rate:.2f}% من {s['one']} سؤال (الحد ٩٥٪)")
    tot = sum(s["dist"].values()) or 1
    print("   توزيع الموضع: " + " ".join(f"{k}:{100*v/tot:.0f}%" for k, v in sorted(s["dist"].items())[:5]))
print("فحص بنيوي:", dict(struct))
