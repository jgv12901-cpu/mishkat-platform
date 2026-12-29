from PIL import Image
import glob, os

# 1) صورة المقارنة (قبل/بعد) — نقصّها على المحتوى
src = sorted(glob.glob('/downloads/cloud-browser-*.png'), key=os.path.getmtime)
print('latest files:', [os.path.basename(p) for p in src[-6:]])

compare = '/downloads/cloud-browser-20261229-071505.png'
if not os.path.exists(compare):
    # أحدث لقطة
    compare = src[-1]
im = Image.open(compare)
print('compare size', im.size)
im.crop((340, 5, 1160, 400)).save('/downloads/mishkat-compare-icons.png')
print('saved compare crop')

# 2) صف الأقراص في الهيرو (موبايل)
mob = '/downloads/cloud-browser-20261229-071406.png'
if os.path.exists(mob):
    im2 = Image.open(mob)
    print('mobile size', im2.size)
    crop = im2.crop((90, 220, 390, 275)).resize((900, 165), Image.LANCZOS)
    crop.save('/downloads/mishkat-quran-pill-mobile.png')
    print('saved pill crop')

# 3) المشغل أثناء التشغيل (سورة النور)
play = '/downloads/cloud-browser-20261229-071444.png'
if os.path.exists(play):
    im3 = Image.open(play)
    print('player size', im3.size)
    im3.crop((10, 255, 380, 500)).resize((740, 490), Image.LANCZOS).save('/downloads/mishkat-noor-playing.png')
    print('saved player crop')
