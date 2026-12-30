import pymupdf, json, os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
held=json.load(open('/tmp/notes-held.json',encoding='utf-8'))
bad=[]
for e in held:
    rel=e['file'].split('?')[0].lstrip('/'); path=os.path.join(ROOT,'public',rel)
    doc=pymupdf.open(path)
    for pno in range(doc.page_count):
        page=doc[pno]; W=page.rect
        for term in ("حمادة","إعداد المعلم","أ /"):
            for r in page.search_for(term):
                band=pymupdf.Rect(max(W.x0,r.x0-160), r.y0-6, min(W.x1,r.x1+12), r.y1+6)
                page.add_redact_annot(band, fill=(1,1,1))
        try: page.apply_redactions()
        except Exception: pass
    tmp=path+'.r.pdf'; doc.save(tmp, garbage=4, deflate=True); doc.close(); os.replace(tmp,path)
    t=os.popen(f"pdftotext '{path}' -").read()
    if 'حمادة' in t or 'إعداد المعلم' in t: bad.append(rel)
print("redacted", len(held), "bad", bad[:3])
