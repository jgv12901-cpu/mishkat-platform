import pymupdf, json, os, collections
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
idx=json.load(open(os.path.join(ROOT,'public','notes','index.json'),encoding='utf-8'))
WM='/tmp/wmicon.png'; STAMP='/tmp/stamp.png'
TERMS=("حمادة","إعداد المعلم","إعداد","المعلم")
def sample(page,x,y):
    clip=pymupdf.Rect(max(page.rect.x0,x-8), max(page.rect.y0,y-2), max(page.rect.x0,x-8)+16, max(page.rect.y0,y-2)+4)
    try:
        pm=page.get_pixmap(clip=clip, colorspace=pymupdf.csRGB)
        s=pm.samples; n=len(s)//3; cnt=collections.Counter()
        for i in range(0,n*3,3): cnt[(s[i],s[i+1],s[i+2])]+=1
        r,g,b=cnt.most_common(1)[0][0]; return (r/255.0,g/255.0,b/255.0)
    except Exception: return (1,1,1)
def redact_band(page, band, slices=14):
    h=band.height/slices
    for i in range(slices):
        y0=band.y0+i*h
        rect=pymupdf.Rect(band.x0, y0, band.x1, y0+h+0.6)
        page.add_redact_annot(rect, fill=sample(page, max(page.rect.x0+6,band.x0-30), y0+h/2))
    try: page.apply_redactions()
    except Exception: pass
bad=[]
for e in idx:
    rel=e['file'].split('?')[0].lstrip('/'); path=os.path.join(ROOT,'public',rel)
    if not os.path.exists(path): bad.append((rel,'missing')); continue
    doc=pymupdf.open(path)
    for pno in range(doc.page_count):
        page=doc[pno]; W=page.rect
        hits=[]
        for t in TERMS: hits+=page.search_for(t)
        if hits:
            if pno==0:
                r=min(hits,key=lambda x:x.y0)
                band=pymupdf.Rect(W.x0+W.width*0.12, max(W.y0+4,r.y0-20), W.x1-W.width*0.12, min(W.y1-4,r.y1+24))
                redact_band(page, band)
                box=pymupdf.Rect(W.x0+W.width*0.30, band.y0+(band.height-42)/2, W.x1-W.width*0.30, band.y0+(band.height-42)/2+42)
                try: page.insert_image(box, filename=STAMP, overlay=True, keep_proportion=True)
                except Exception: pass
            else:
                for h in hits:
                    redact_band(page, pymupdf.Rect(max(W.x0,h.x0-210), h.y0-8, min(W.x1,h.x1+45), h.y1+8), 6)
        if pno>0:
            try: page.insert_image(pymupdf.Rect(W.x0+W.width*0.18, W.y0+W.height*0.33, W.x1-W.width*0.18, W.y0+W.height*0.67), filename=WM, overlay=True, keep_proportion=True)
            except Exception: pass
    md=doc.metadata or {}; md['title']=e['title']+" — مشكاة"
    for k in ('author','keywords','creator','producer'):
        if k in md: md[k]=''
    try: doc.set_metadata(md)
    except Exception: pass
    tmp=path+'.g.pdf'; doc.save(tmp, garbage=4, deflate=True); doc.close(); os.replace(tmp,path)
    t=os.popen(f"pdftotext '{path}' -").read()
    if any(x in t for x in ("حمادة","إعداد","المعلم")): bad.append((rel,'leftover'))
print("done",len(idx),"bad",bad[:5])
