import json,subprocess,sys,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
idx=json.load(open(os.path.join(ROOT,'public','notes','index.json'),encoding='utf-8'))
cat=json.load(open('/tmp/cat.json',encoding='utf-8'))
gn={g['id']:g['name'] for g in cat['grades']}
pairs=[]
for e in idx:
    sname=e['title'].replace('مذكرة ','').strip()
    pairs.append([e['grade'],e['subject'],gn.get(e['grade'],e['grade']),sname])
json.dump(pairs,open('/tmp/pairs.json','w'),ensure_ascii=False)
print(len(pairs))
