import pymupdf, json, os, subprocess
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
held=json.load(open('/tmp/notes-held.json',encoding='utf-8'))
cat=json.load(open('/tmp/cat.json',encoding='utf-8'))
gn={g['id']:g['name'] for g in cat['grades']}
LOGO='file://'+os.path.join(ROOT,'public','logo.jpg'); WM='/tmp/wm.png'
COVER='''<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><style>
@page{size:A4;margin:0}
body{margin:0;font-family:'Noto Kufi Arabic',sans-serif;background:#12100b;color:#f3e6bf;width:210mm;height:297mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
img{width:34mm;height:34mm;object-fit:contain;border-radius:6mm;background:#fff;margin-bottom:10mm}
.brand{font-size:12pt;letter-spacing:2px;color:#c9a227}
h1{font-size:30pt;color:#fff;margin:8mm 0 4mm;font-weight:700}
.sub{font-size:15pt;color:#e7d9b0}
.rule{width:40mm;height:1.2mm;background:#c9a227;margin:8mm 0}
.ed{font-size:10pt;color:#b7a880;margin-top:4mm}
</style></head><body><img src="LOGO"><div class="brand">منصة مشكاة</div><h1>TITLE</h1><div class="sub">GRADE</div><div class="rule"></div><div class="sub">مذكرة شاملة — محتوى المنهج كاملًا</div><div class="ed">الطبعة الأولى — ١٤٤٨هـ / ٢٠٢٦م</div></body></html>'''
NAMES=["حمادة","إعداد المعلم"]
bad=[]
for e in held:
    rel=e['file'].split('?')[0].lstrip('/'); path=os.path.join(ROOT,'public',rel)
    doc=pymupdf.open(path)
    for pno in range(doc.page_count):
        page=doc[pno]
        for term in NAMES:
            for rect in page.search_for(term):
                page.add_redact_annot(rect, fill=(1,1,1))
        try: page.apply_redactions()
        except Exception: pass
    title=e['title'].replace('مذكرة ',''); grade=gn.get(e['grade'],e['grade'])
    open('/tmp/cov.html','w',encoding='utf-8').write(COVER.replace('LOGO',LOGO).replace('TITLE',title).replace('GRADE',grade))
    subprocess.run(['google-chrome','--headless=new','--disable-gpu','--no-sandbox','--no-pdf-header-footer','--virtual-time-budget=4000','--print-to-pdf=/tmp/cov.pdf','file:///tmp/cov.html'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=90)
    cov=pymupdf.open('/tmp/cov.pdf'); doc.insert_pdf(cov, start_at=0, from_page=0, to_page=0); cov.close()
    for pno in range(1,doc.page_count):
        try: doc[pno].insert_image(doc[pno].rect, filename=WM, overlay=True, keep_proportion=True)
        except Exception: pass
    md=doc.metadata or {}; md['title']=f"{e['title']} — {grade} — مشكاة"
    for k in ('author','subject','keywords','creator','producer'):
        if k in md: md[k]=''
    try: doc.set_metadata(md)
    except Exception: pass
    tmp=path+'.t.pdf'; doc.save(tmp, garbage=4, deflate=True); doc.close(); os.replace(tmp,path)
    t=os.popen(f"pdftotext '{path}' -").read()
    if 'حمادة' in t or 'إعداد المعلم' in t: bad.append(rel)
print("done", len(held), "bad", bad[:3])
