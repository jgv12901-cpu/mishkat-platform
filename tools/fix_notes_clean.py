import pymupdf, json, os, collections
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
idx=json.load(open(os.path.join(ROOT,'public','notes','index.json'),encoding='utf-8'))
WM='/tmp/wmicon.png'; STAMP='/tmp/stamp.png'
TERMS=("حمادة","إعداد المعلم","إعداد","المعلم")
def bgcolor(page, rect):
    clip=pymupdf.Rect(max(page.rect.x0,rect.x0-40), max(page.rect.y0,rect.y0-3), min(page.rect.x1,rect.x1+6), min(page.rect.y1,rect.y1+3))
    if clip.is_empty or clip.width<2 or clip.height<2: return (1,1,1)
    try:
        pm=page.get_pixmap(clip=clip, colorspace=pymupdf.csRGB)
        cnt=collections.Counter()
        for y in range(0,pm.height,max(1,pm.height//12)):
            for x in range(0,pm.width,max(1,pm.width//12)):
                cnt[pm.pixel(x,y)]+=1
        r,g,b=cnt.most_common(1)[0][0]
        return (r/255.0,g/255.0,b/255.0)
    except Exception:
        return (1,1,1)
bad=[]
for e in idx:
    rel=e['file'].split('?')[0].lstrip('/'); path=os.path.join(ROOT,'public',rel)
    if not os.path.exists(path): bad.append((rel,'missing')); continue
    doc=pymupdf.open(path)
    first=True
    for pno in range(doc.page_count):
        page=doc[pno]; W=page.rect
        hits=[]
        for t in TERMS:
            hits += page.search_for(t)
        if hits:
            for r in hits:
                band=pymupdf.Rect(max(W.x0,r.x0-210), r.y0-8, min(W.x1,r.x1+45), r.y1+8)
                page.add_redact_annot(band, fill=bgcolor(page,r))
            try: page.apply_redactions()
            except Exception: pass
        # cover: put platform logo+name where the name was
        if pno==0:
            if hits:
                r=hits[0]
                box=pymupdf.Rect(W.x0+W.width*0.28, max(W.y0+10, r.y0-16), W.x1-W.width*0.28, max(W.y0+10,r.y0-16)+40)
                try: page.insert_image(box, filename=STAMP, overlay=True, keep_proportion=True)
                except Exception: pass
        # watermark on content pages
        if pno>0:
            try: page.insert_image(pymupdf.Rect(W.x0+W.width*0.18, W.y0+W.height*0.33, W.x1-W.width*0.18, W.y0+W.height*0.67), filename=WM, overlay=True, keep_proportion=True)
            except Exception: pass
    md=doc.metadata or {}
    md['title']=e['title']+" — مشكاة"
    for k in ('author','keywords','creator','producer'):
        if k in md: md[k]=''
    try: doc.set_metadata(md)
    except Exception: pass
    tmp=path+'.c.pdf'; doc.save(tmp, garbage=4, deflate=True); doc.close(); os.replace(tmp,path)
    t=os.popen(f"pdftotext '{path}' -").read()
    if any(x in t for x in ("حمادة","إعداد","المعلم")): bad.append((rel,'leftover'))
print("done",len(idx),"bad",bad[:6])
