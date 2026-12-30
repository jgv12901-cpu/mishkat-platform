import pymupdf, json, os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
idx=json.load(open(os.path.join(ROOT,'public','notes','index.json'),encoding='utf-8'))
# index from cff29d3 has 141 entries (23+6+112)? ensure
bad=[]
for e in idx:
    rel=e['file'].split('?')[0].lstrip('/'); path=os.path.join(ROOT,'public',rel)
    if not os.path.exists(path): bad.append((rel,'missing')); continue
    doc=pymupdf.open(path)
    for pno in range(doc.page_count):
        page=doc[pno]; W=page.rect
        for term in ("حمادة","إعداد المعلم"):
            for r in page.search_for(term):
                band=pymupdf.Rect(max(W.x0,r.x0-170), r.y0-7, min(W.x1,r.x1+14), r.y1+7)
                page.add_redact_annot(band, fill=(1,1,1))
        try: page.apply_redactions()
        except Exception: pass
        try: page.insert_image(pymupdf.Rect(W.x0+W.width*0.18, W.y0+W.height*0.33, W.x1-W.width*0.18, W.y0+W.height*0.67), filename='/tmp/wmicon.png', overlay=True, keep_proportion=True)
        except Exception: pass
    md=doc.metadata or {}
    md['title']=e['title']+" — مشكاة"
    for k in ('author','keywords','creator','producer'):
        if k in md: md[k]=''
    try: doc.set_metadata(md)
    except Exception: pass
    tmp=path+'.f.pdf'; doc.save(tmp, garbage=4, deflate=True); doc.close(); os.replace(tmp,path)
    t=os.popen(f"pdftotext '{path}' -").read()
    if 'حمادة' in t or 'إعداد المعلم' in t: bad.append((rel,'name'))
print("done", len(idx), "bad", bad[:5])
