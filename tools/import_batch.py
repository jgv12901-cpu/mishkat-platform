# -*- coding: utf-8 -*-
"""استيراد دفعات المدرّسين: يحوّل lessons/quizzes إلى content/ وينقل exercises إلى أسئلة تفاعلية."""
import json, os, sys, glob, re

LED = 'content/lessons'; QZ = 'content/quizzes'
os.makedirs(LED, exist_ok=True); os.makedirs(QZ, exist_ok=True)

def map_ex(ex):
    """يحوّل تمرين درس إلى سؤال تدريب بأنواع الواجهة المدعومة."""
    t = (ex.get('type') or '').strip()
    q = ex.get('q') or ex.get('prompt') or ex.get('question') or ''
    why = ex.get('why') or ex.get('explain') or ''
    if t == 'match' and ex.get('pairs'):
        pr = ex['pairs']
        pairs = [[str(x.get('a')), str(x.get('b'))] if isinstance(x, dict) else [str(x[0]), str(x[1])] for x in pr]
        return {"q": q or ex.get('prompt', ''), "pairs": pairs,
                "options": ["مطابقة كاملة", "مطابقة خاطئة"], "correct": 0, "why": why}
    if t == 'order' and (ex.get('items') or ex.get('order')):
        items = ex.get('order') or ex.get('items')
        return {"q": q, "order": [str(x) for x in items],
                "options": ["ترتيب صحيح", "ترتيب خاطئ"], "correct": 0, "why": why}
    if t == 'tap' and (ex.get('cards') or ex.get('targets')):
        cs = ex.get('cards') or ex.get('targets')
        return {"q": q or ex.get('prompt', ''), "cards": [{"t": str(c.get('t') or c.get('label') or c.get('text') or c), "ok": bool(c.get('ok'))} for c in cs],
                "options": ["اختيار صحيح", "اختيار خاطئ"], "correct": 0, "why": why}
    if t == 'count' and ex.get('img') and ex.get('answer') is not None:
        try:
            a = int(float(str(ex['answer']).translate(str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789'))))
        except Exception:
            return None
        cand = [a, a + 1, a + 2, a - 1 if a > 1 else a + 3]
        seen = []
        for c in cand:
            if c not in seen: seen.append(c)
        while len(seen) < 3: seen.append(max(seen) + 1)
        import random as _r
        order = seen[:4]; _r.shuffle(order)
        ar = lambda n: str(n).translate(str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩'))
        return {"q": q or ex.get('prompt', ''), "img": ex['img'], "options": [ar(x) for x in order],
                "correct": order.index(a), "why": why}
    if t in ('image-choice', 'image') and ex.get('options'):
        raw = ex.get('options') or []
        if raw and isinstance(raw[0], dict):
            svgs = [o.get('svg', '') for o in raw]
            opts = [o.get('label', '') for o in raw]
        else:
            svgs = ex.get('svgs') or ex.get('options_svg') or []
            opts = raw
        if svgs and all(str(s).strip().startswith('<svg') for s in svgs):
            return {"q": q, "optionsSvg": svgs, "options": opts or [''] * len(svgs),
                    "correct": int(ex.get('correct') or 0), "why": why}
    if ex.get('options'):
        return {"q": q, "options": ex['options'], "correct": int(ex.get('correct') or 0), "why": why}
    return None

def load(p):
    d = json.load(open(p, encoding='utf-8'))
    return d.get('lessons') or [], d.get('quizzes') or []

def main(paths):
    nl = nq = ne = 0
    problems = []
    data = []
    for p in paths:
        ls, qs = load(p)
        data.append((p, ls, qs))
        for q in qs:
            qid = q.get('id')
            if not qid:
                problems.append((p, 'quiz without id')); continue
            q.setdefault('count', len(q.get('questions') or []))
            for i, it in enumerate(q.get('questions') or []):
                it['i'] = i
            open(f'{QZ}/{qid}.json', 'w', encoding='utf-8').write(json.dumps(q, ensure_ascii=False, indent=1))
            nq += 1
    for p, ls, qs in data:
        for l in ls:
            lid = l.get('id')
            if not lid:
                problems.append((p, 'lesson without id')); continue
            exercises = l.pop('exercises', None) or []
            open(f'{LED}/{lid}.json', 'w', encoding='utf-8').write(json.dumps(l, ensure_ascii=False, indent=1))
            nl += 1
            if exercises:
                qid = l.get('quizId') or f'{lid}-q'
                qpath = f'{QZ}/{qid}.json'
                if os.path.exists(qpath):
                    quiz = json.load(open(qpath, encoding='utf-8'))
                else:
                    quiz = {"id": qid, "order": l.get('order', 900), "grade": l.get('grade'), "subject": l.get('subject'),
                            "title": "تدريب: " + (l.get('title') or ''), "kicker": l.get('kicker', ''),
                            "intro": "تدريب تفاعلي على الدرس: صور ومطابقة وترتيب.", "term": l.get('term', '1'), "questions": []}
                for ex in exercises:
                    m = map_ex(ex)
                    if m:
                        m['i'] = len(quiz['questions']); quiz['questions'].append(m); ne += 1
                    else:
                        problems.append((lid, 'unmapped exercise type: ' + str(ex.get('type'))))
                quiz['count'] = len(quiz['questions'])
                open(qpath, 'w', encoding='utf-8').write(json.dumps(quiz, ensure_ascii=False, indent=1))
    print('lessons', nl, 'quizzes', nq, 'exercises', ne, 'problems', len(problems))
    for x in problems[:10]: print(' !', x)

if __name__ == '__main__':
    main(sys.argv[1:])
