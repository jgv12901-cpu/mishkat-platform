import pymupdf, json, os
from PIL import Image
import io
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
idx=json.load(open(os.path.join(ROOT,'public','notes','index.json'),encoding='utf-8'))
STAMP='/tmp/stamp.png'
done=0
for e in idx:
    rel=e['file'].split('?')[0].lstrip('/'); path=os.path.join(ROOT,'public',rel)
    if not os.path.exists(path): continue
    doc=pymupdf.open(path); page=doc[0]; W=page.rect
    # find the name band: look for any of the terms, else use the known bottom-third band
    rects=[]
    for t in ("حمادة","إعداد المعلم","إعداد","المعلم","منصة مشكاة"):
        rects += page.search_for(t)
    if not rects:
        doc.close(); continue
    r=min(rects, key=lambda x: x.y0)
    band=pymupdf.Rect(W.x0+W.width*0.10, max(W.y0+4, r.y0-18), W.x1-W.width*0.10, min(W.y1-4, r.y1+22))
    # sample a clean strip just below the band (same width), preserving the gradient
    src=pymupdf.Rect(band.x0, min(W.y1-2, band.y1+6), band.x1, min(W.y1, band.y1+6+band.height))
    if src.height < band.height: src=pymupdf.Rect(band.x0, max(W.y0+2, band.y0-band.height-6), band.x1, max(W.y0+2, band.y0-band.height-6)+band.height)
    pm=page.get_pixmap(clip=src, colorspace=pymupdf.csRGB)
    buf=io.BytesIO(); Image.frombytes("RGB",(pm.width,pm.height),pm.samples).save(buf,format='PNG'); buf.seek(0)
    try: page.insert_image(band, stream=buf.getvalue(), overlay=True, keep_proportion=False)
    except Exception: pass
    box=pymupdf.Rect(W.x0+W.width*0.30, band.y0+(band.height-40)/2, W.x1-W.width*0.30, band.y0+(band.height-40)/2+40)
    try: page.insert_image(box, filename=STAMP, overlay=True, keep_proportion=True)
    except Exception: pass
    tmp=path+'.s.pdf'; doc.save(tmp, garbage=4, deflate=True); doc.close(); os.replace(tmp,path); done+=1
print("covers fixed", done)
