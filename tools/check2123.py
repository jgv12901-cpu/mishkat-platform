import json
man = json.load(open('/downloads/manifest-3aa48120.json', encoding='utf-8'))
for w in man['works']:
    if w.get('batch') in ('21', '23') or 'بيان العلم' in w['title'] or 'درء تعارض' in w['title']:
        print(w.get('batch'), '|', w['title'], '|', w.get('status'))
