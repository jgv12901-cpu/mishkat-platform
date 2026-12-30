import pymupdf, json, os, sys, re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
held=json.load(open('/tmp/notes-held.json',encoding='utf-8'))
cat=json.load(open('/tmp/cat.json',encoding='utf-8'))
gn={g['id']:g['name'] for g in cat['grades']}
LOGO=os.path.join(ROOT,'public','logo.jpg')
NAMES=["حمادة","إعداد المعلم","أ/ حمادة جمعة","حمادة جمعة"]
report=[]
for e in held:
    rel=e['file'].split('?')[0].lstrip('/')
    path=os.path.join(ROOT,'public',rel)
    if not os.path.exists(path):
        report.append((rel,'missing')); continue
    doc=pymupdf.open(path)
    hits=0
    # redact name everywhere
    for pno in range(doc.page_count):
        page=doc[pno]
        for term in NAMES:
            for rect in page.search_for(term):
                page.add_redact_annot(rect, fill=(1,1,1))
                hits+=1
        try: page.apply_redactions()
        except Exception: pass
    # metadata
    md=doc.metadata or {}
    md['title']=f"{e['title']} — {gn.get(e['grade'],e['grade'])} — مشكاة"
    for k in ('author','subject','keywords','creator','producer'):
        if k in md: md[k]=''
    try: doc.set_metadata(md)
    except Exception: pass
    # watermark on all pages
    for pno in range(doc.page_count):
        page=doc[pno]
        r=page.rect
        try:
            page.insert_textbox(pymupdf.Rect(r.x0, r.y0+r.height*0.45, r.x1, r.y0+r.height*0.6),
                "منصة مشكاة", fontsize=44, fontname="helv", color=(0.79,0.63,0.15),
                align=1, fill_opacity=0.07, overlay=True)
        except Exception: pass
    # new cover page
    cover=doc.new_page(0, width=595, height=842)
    cover.draw_rect(cover.rect, color=None, fill=(0.07,0.06,0.04), overlay=True)
    try:
        cover.insert_image(pymupdf.Rect(240,150,355,265), filename=LOGO, keep_proportion=True)
    except Exception: pass
    cover.insert_textbox(pymupdf.Rect(60,290,535,330), "منصة مشكاة", fontsize=16, fontname="helv", color=(0.79,0.63,0.15), align=1)
    cover.insert_textbox(pymupdf.Rect(50,350,545,420), e['title'].replace('مذكرة ',''), fontsize=30, fontname="helv", color=(1,1,1), align=1)
    cover.insert_textbox(pymupdf.Rect(60,430,535,470), gn.get(e['grade'],e['grade']), fontsize=18, fontname="helv", color=(0.91,0.85,0.69), align=1)
    cover.insert_textbox(pymupdf.Rect(60,500,535,540), "مذكرة شاملة — محتوى المنهج كاملًا", fontsize=13, fontname="helv", color=(0.91,0.85,0.69), align=1)
    cover.draw_line(pymupdf.Point(230,480), pymupdf.Point(365,480), color=(0.79,0.63,0.15), width=2)
    out=path+'.tmp.pdf'
    doc.save(out, garbage=4, deflate=True)
    doc.close()
    os.replace(out, path)
    txt=subprocess_txt=os.popen(f"pdftotext '{path}' -").read()
    left=[n for n in NAMES if n in txt]
    report.append((rel,'ok' if not left else 'STILL:'+','.join(left), hits))
print(json.dumps(report,ensure_ascii=False)[:2000])
print("counts:", len(report), "still:", [r for r in report if r[1]!='ok'][:10])
