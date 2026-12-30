#!/usr/bin/env python3
# مولد مذكرات مشكاة PDF: HTML ثم طباعة Chrome
import json,glob,os,sys,subprocess,html,re,collections
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GRADE_NAME={}
SUB_NAME={}
def load():
    cat=json.load(open(os.path.join(ROOT,'public','catalog.json'))) if os.path.exists(os.path.join(ROOT,'public','catalog.json')) else None
    return cat
def esc(s): return html.escape(str(s or ""))
def ar(n):
    return str(n).translate(str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩'))
def collect(g,s):
    les=[]
    for p in glob.glob(os.path.join(ROOT,'content','lessons','*.json')):
        d=json.load(open(p))
        if d.get('grade')==g and d.get('subject')==s: les.append(d)
    les.sort(key=lambda x:(x.get('order') or 999, x.get('title','')))
    qz={}
    for p in glob.glob(os.path.join(ROOT,'content','quizzes','*.json')):
        d=json.load(open(p))
        if d.get('grade')==g and d.get('subject')==s: qz.setdefault(d.get('id'),d)
    return les,qz
CSS_RAW="""
@page{size:A4;margin:16mm 14mm 18mm 14mm}
*{box-sizing:border-box}
body{font-family:'Noto Naskh Arabic','Noto Kufi Arabic',serif;direction:rtl;color:#241f12;margin:0;font-size:11.5pt;line-height:1.9}
h1,h2,h3{font-family:'Noto Kufi Arabic',sans-serif;margin:0}
.page{page-break-after:always;position:relative;overflow:hidden;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page:not(.cover)::after{content:'منصة مشكاة';position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:'Noto Kufi Arabic',sans-serif;font-size:44pt;color:rgba(201,162,39,.09);transform:rotate(-24deg);pointer-events:none;z-index:0;white-space:nowrap}
.cover{height:250mm;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:#12100b;color:#f3e6bf;border-radius:6mm;padding:20mm}
.cover .logo{width:34mm;height:34mm;object-fit:contain;border-radius:6mm;margin-bottom:6mm;background:#fff}
.cover .brand{font-size:12pt;letter-spacing:2px;color:#c9a227}
.cover h1{font-size:30pt;margin:8mm 0 4mm;color:#fff}
.cover .sub{font-size:15pt;color:#e7d9b0}
.cover .rule{width:40mm;height:1.2mm;background:#c9a227;margin:8mm 0}
.cover .teacher{font-size:13pt}
.cover .ed{font-size:10pt;color:#b7a880;margin-top:4mm}
.h{font-size:17pt;color:#8a6d1f;border-bottom:1mm solid #c9a227;padding-bottom:2mm;margin:0 0 5mm}
.card{border:0.4mm solid #e0d3a8;border-radius:3mm;padding:4mm 5mm;margin:0 0 4mm;background:#fffdf6}
.lesson h2{font-size:15pt;color:#241f12;margin:0 0 3mm}
.lesson .kick{font-size:9.5pt;color:#8a6d1f;margin-bottom:3mm}
.sect{margin:0 0 3.5mm}
.sect h3{font-size:12pt;color:#8a6d1f;margin:0 0 1.5mm}
.ex{background:#fbf4de;border-right:1mm solid #c9a227;border-radius:2mm;padding:2.5mm 3mm;margin:1.5mm 0;font-size:10.5pt}
.ex b{color:#241f12}
.ex span{color:#6e5f3a}
.toc li{margin:1mm 0}
.q{margin:0 0 4mm}
.q .qq{font-weight:700}
.opt{margin:1mm 0 0 0;padding-right:5mm;color:#3a3220}
.key{border-top:0.4mm dashed #c9a227;margin-top:3mm;padding-top:2mm;font-size:10pt;color:#3a3220}
.tag{display:inline-block;background:#c9a227;color:#12100b;border-radius:2mm;padding:0.5mm 2mm;font-size:9pt}
"""
CSS = CSS_RAW.replace("__LOGO__", os.path.join(ROOT, "public", "logo.jpg"))
def build(g,s,gname,sname,out):
    les,qz=collect(g,s)
    extra=os.path.join(ROOT,'content','notes-extra',f'{g}-{s}.json')
    if os.path.exists(extra):
        les=json.load(open(extra,encoding='utf-8')); qz={}
    if not les: return 0
    parts=[]
    parts.append(f"""<div class="page cover"><img class="logo" src="file://{ROOT}/public/logo.jpg" alt="شعار منصة مشكاة" /><div class="brand">منصة مشكاة</div>
      <h1>{esc(sname)}</h1><div class="sub">{esc(gname)}</div>
      <div class="rule"></div><div class="sub">مذكرة شاملة — محتوى المنهج كاملًا</div>
      <div class="rule"></div><div class="ed">الطبعة الأولى — ١٤٤٨هـ / ٢٠٢٦م</div></div>""")
    parts.append(f"""<div class="page"><h2 class="h">كيف تستخدم هذه المذكرة</h2>
      <div class="card">هذه مذكرة {esc(sname)} لل{esc(gname)}، وتغطي محتوى المادة في {ar(len(les))} درسًا. لكل درس صفحة شرح وأمثلة، ثم تدريب، ثم مفتاح إجابة مفصّل.</div>
      <div class="card"><b>زمن الدرس:</b> عشر دقائق: أربع للشرح والأمثلة، وست للتدريب، ثم صحّح وأعد ما أخطأت فيه في اليوم التالي.</div>
      <div class="card"><b>الطريقة:</b> اقرأ الدرس، ثم حلّ تدريبه بلا نظر في المفتاح، ثم صحّح.</div>
      <h2 class="h" style="margin-top:6mm">المحتويات</h2><ol class="toc">{''.join(f'<li>{esc(l.get("title",""))}</li>' for l in les)}</ol></div>""")
    keys=[]
    for i,l in enumerate(les,1):
        secs=''
        for sc in (l.get('sections') or []):
            exs=''.join(f'<div class="ex"><b>{esc(e.get("text",""))}</b><br><span>{esc(e.get("note",""))}</span></div>' for e in (sc.get('examples') or []))
            secs+=f'<div class="sect"><h3>{esc(sc.get("heading",""))}</h3><div>{esc(sc.get("body",""))}</div>{exs}</div>'
        parts.append(f"""<div class="page lesson"><div class="kick"><span class="tag">الدرس {ar(i)}</span> {esc(l.get("kicker",""))}</div>
          <h2 class="h">{esc(l.get('title',''))}</h2>
          <div class="card">{esc(l.get('intro',''))}</div>{secs}</div>""")
        q=qz.get(l.get('id')) or ({'questions': l['questions']} if l.get('questions') else None)
        if q and q.get('questions'):
            qs=''.join(f'<div class="q"><div class="qq">{ar(k)}. {esc(x.get("q",""))}</div>'+
                ''.join(f'<div class="opt">{esc(o)}</div>' for o in (x.get('options') or []))+'</div>'
                for k,x in enumerate(q['questions'],1))
            ans=' · '.join(f'{ar(k)}- {esc((x.get("options") or [""])[x.get("correct",0)])}' for k,x in enumerate(q['questions'],1))
            keys.append(f'<div class="q"><b>{ar(i)}. {esc(l.get("title",""))}</b><div class="key">{ans}</div></div>')
            qi=q.get('intro','')
            parts.append(f"""<div class="page"><h2 class="h">تدريب: {esc(l.get('title',''))}</h2>
              {f'<div class="card">{esc(qi)}</div>' if qi else ''}{qs}
              <div class="card" style="font-size:9.5pt;color:#6e5f3a">لا تنظر في مفتاح الإجابة قبل أن تُكمل التدريب كله.</div></div>""")
    if keys:
        parts.append(f'<div class="page"><h2 class="h">مفتاح الإجابة</h2><div class="card">{"".join(keys)}</div></div>')
    doc=f"<!doctype html><html lang='ar' dir='rtl'><head><meta charset='utf-8'><title>{sname} — {gname} — مشكاة</title><style>{CSS}</style></head><body>{''.join(parts)}</body></html>"
    os.makedirs(os.path.dirname(out),exist_ok=True)
    open(out,'w',encoding='utf-8').write(doc)
    return len(les)
def to_pdf(htmlfile,pdffile):
    subprocess.run(['google-chrome','--headless=new','--disable-gpu','--no-sandbox','--no-pdf-header-footer',
        '--virtual-time-budget=8000','--print-to-pdf='+pdffile,'file://'+htmlfile],
        stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=180)
    return os.path.exists(pdffile) and os.path.getsize(pdffile)>5000
if __name__=='__main__':
    pairs=json.loads(sys.argv[1])
    outdir='/tmp/notes-html'
    res=[]
    for g,s,gname,sname in pairs:
        hf=os.path.join(outdir,f'{g}-{s}.html')
        n=build(g,s,gname,sname,hf)
        if not n: print('skip',g,s); continue
        pdf=os.path.join(ROOT,'public','notes',f'{g}-{s}.pdf')
        ok=to_pdf(hf,pdf)
        res.append((g,s,sname,n,ok,os.path.getsize(pdf) if ok else 0))
        print(res[-1],flush=True)
    json.dump(res,open('/tmp/genres.json','w'))
