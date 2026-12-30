import pymupdf, json, os, collections
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
idx=json.load(open(os.path.join(ROOT,'public','notes','index.json'),encoding='utf-8'))
WM='/tmp/wmicon.png'; STAMP='/tmp/stamp2.png'
TERMS=("حمادة","إعداد المعلم","إعداد","المعلم")
def sample(page,x,y):
    clip=pymupdf.Rect(max(page.rect.x0,x-8), max(page.rect.y0,y-2), max(page.rect.x0,x-8)+16, max(page.rect.y0,y-2)+4)
    try:
        pm=page.get_pixmap(clip=clip, colorspace=pymupdf.csRGB)
        s=pm.samples; n=len(s)//3; cnt=collections.Counter()
        for i in range(0,n*3,3): cnt[(s[i],s[i+1],s[i+2])]+=1
        r,g,b=cnt.most_common(1)[0][0]; return (r/255.0,g/255.0,b/255.0)
    except Exception: return (1,1,1)
def redact_lines(page, rects):
    for r in rects:
        slices=max(2,int(r.height/4))
        h=r.height/slices
        for i in range(slices):
            y0=r.y0+i*h
            page.add_redact_annot(pymupdf.Rect(r.x0,y0,r.x1,y0+h+0.4), fill=sample(page, max(page.rect.x0+6,r.x0-30), y0+h/2))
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
                lines=[]
                for h in hits:
                    y0=h.y0-7; y1=h.y1+7
                    merged=False
                    for L in lines:
                        if not (y1<L[0]-2 or y0>L[1]+2):
                            L[0]=min(L[0],y0); L[1]=max(L[1],y1); merged=True; break
                    if not merged: lines.append([y0,y1])
                rects=[pymupdf.Rect(W.x0+W.width*0.14, l[0], W.x1-W.width*0.14, l[1]) for l in lines]
                redact_lines(page, rects)
                top=min(l[0] for l in lines); bot=max(l[1] for l in lines)
                cw=W.width*0.30; ch=cw*150/640.0
                cy=(top+bot)/2
                box=pymupdf.Rect((W.x0+W.x1)/2-cw/2, cy-ch/2, (W.x0+W.x1)/2+cw/2, cy+ch/2)
                try: page.insert_image(box, filename=STAMP, overlay=True, keep_proportion=True)
                except Exception: pass
            else:
                for h in hits:
                    redact_lines(page, [pymupdf.Rect(max(W.x0,h.x0-210), h.y0-8, min(W.x1,h.x1+45), h.y1+8)])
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
