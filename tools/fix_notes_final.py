import pymupdf, json, os, io, collections
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
idx=json.load(open(os.path.join(ROOT,'public','notes','index.json'),encoding='utf-8'))
WM='/tmp/wmicon.png'; STAMP='/tmp/stamp.png'
TERMS=("حمادة","إعداد المعلم","إعداد","المعلم")
def bgcolor(page, rect):
    clip=pymupdf.Rect(max(page.rect.x0,rect.x0-40), max(page.rect.y0,rect.y0-3), min(page.rect.x1,rect.x1+6), min(page.rect.y1,rect.y1+3))
    if clip.is_empty or clip.width<2: return (1,1,1)
    try:
        pm=page.get_pixmap(clip=clip, colorspace=pymupdf.csRGB)
        cnt=collections.Counter()
        for y in range(0,pm.height,max(1,pm.height//10)):
            for x in range(0,pm.width,max(1,pm.width//10)):
                cnt[pm.pixel(x,y)]+=1
        r,g,b=cnt.most_common(1)[0][0]; return (r/255.0,g/255.0,b/255.0)
    except Exception: return (1,1,1)
bad=[]
for e in idx:
    rel=e['file'].split('?')[0].lstrip('/'); path=os.path.join(ROOT,'public',rel)
    if not os.path.exists(path): bad.append((rel,'missing')); continue
    doc=pymupdf.open(path)
    for pno in range(doc.page_count):
        page=doc[pno]; W=page.rect
        hits=[]
        for t in TERMS: hits+=page.search_for(t)
        if not hits:
            if pno>0:
                try: page.insert_image(pymupdf.Rect(W.x0+W.width*0.18, W.y0+W.height*0.33, W.x1-W.width*0.18, W.y0+W.height*0.67), filename=WM, overlay=True, keep_proportion=True)
                except Exception: pass
            continue
        if pno==0:
            r=min(hits,key=lambda x:x.y0)
            band=pymupdf.Rect(W.x0+W.width*0.12, max(W.y0+4,r.y0-20), W.x1-W.width*0.12, min(W.y1-4,r.y1+24))
            # paste a clean gradient strip from just above the band
            top=max(W.y0+2, band.y0-band.height-8)
            src=pymupdf.Rect(band.x0, top, band.x1, top+band.height)
            pm=page.get_pixmap(clip=src, colorspace=pymupdf.csRGB)
            buf=io.BytesIO(); Image.frombytes("RGB",(pm.width,pm.height),pm.samples).save(buf,format='PNG')
            for h in hits:
                page.add_redact_annot(pymupdf.Rect(max(W.x0,h.x0-200), h.y0-8, min(W.x1,h.x1+45), h.y1+8), fill=(0.07,0.06,0.04))
            try: page.apply_redactions()
            except Exception: pass
            try: page.insert_image(band, stream=buf.getvalue(), overlay=True, keep_proportion=False)
            except Exception: pass
            box=pymupdf.Rect(W.x0+W.width*0.30, band.y0+(band.height-42)/2, W.x1-W.width*0.30, band.y0+(band.height-42)/2+42)
            try: page.insert_image(box, filename=STAMP, overlay=True, keep_proportion=True)
            except Exception: pass
        else:
            for h in hits:
                page.add_redact_annot(pymupdf.Rect(max(W.x0,h.x0-210), h.y0-8, min(W.x1,h.x1+45), h.y1+8), fill=bgcolor(page,h))
            try: page.apply_redactions()
            except Exception: pass
            try: page.insert_image(pymupdf.Rect(W.x0+W.width*0.18, W.y0+W.height*0.33, W.x1-W.width*0.18, W.y0+W.height*0.67), filename=WM, overlay=True, keep_proportion=True)
            except Exception: pass
    md=doc.metadata or {}; md['title']=e['title']+" — مشكاة"
    for k in ('author','keywords','creator','producer'):
        if k in md: md[k]=''
    try: doc.set_metadata(md)
    except Exception: pass
    tmp=path+'.f.pdf'; doc.save(tmp, garbage=4, deflate=True); doc.close(); os.replace(tmp,path)
    t=os.popen(f"pdftotext '{path}' -").read()
    if any(x in t for x in ("حمادة","إعداد","المعلم")): bad.append((rel,'leftover'))
print("done",len(idx),"bad",bad[:5])
