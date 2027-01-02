#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""استيراد دفعات إثراء الشرح (lessons فقط): يستبدل intro/sections/tip في الدروس الموجودة.
لا ينشئ دروسًا جديدة، ويحافظ على كل الحقول الأخرى (order/term/unit/term_source/quizId)."""
import json, os, sys

LED = 'content/lessons'

def main(paths):
    changed = 0; skipped = []; bad = []
    for path in paths:
        d = json.load(open(path, encoding='utf-8'))
        lessons = d.get('lessons') if isinstance(d, dict) else d
        for l in lessons or []:
            lid = (l.get('id') or '').strip()
            if not lid:
                bad.append((path, 'درس بدون id')); continue
            fp = os.path.join(LED, lid + '.json')
            if not os.path.exists(fp):
                skipped.append(lid); continue
            intro = (l.get('intro') or '').strip()
            secs = l.get('sections') or []
            total = len(intro) + sum(len((s.get('body') or '')) for s in secs)
            errs = []
            if not intro: errs.append('مقدمة فاضية')
            if len(secs) < 3: errs.append('أقسام %d < ٣' % len(secs))
            for i, s in enumerate(secs, 1):
                if not (s.get('heading') or '').strip(): errs.append('قسم %d بلا عنوان' % i)
                if not (s.get('body') or '').strip(): errs.append('قسم %d بلا نص' % i)
            if total < 700: errs.append('شرح %d حرفًا < ٧٠٠' % total)
            if errs:
                bad.append((lid, '؛ '.join(errs))); continue
            rec = json.load(open(fp, encoding='utf-8'))
            rec['intro'] = intro
            rec['sections'] = secs
            tip = l.get('tip')
            if isinstance(tip, str) and tip.strip():
                rec['tip'] = tip.strip()
            json.dump(rec, open(fp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
            changed += 1
    print('changed', changed, 'skipped', len(skipped), 'bad', len(bad))
    for s in skipped: print('  - skip (لا ملف):', s)
    for b in bad: print('  ! ', b)
    return 0 if not bad else 1

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
