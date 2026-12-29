from PIL import Image
im = Image.open('/downloads/m390-home-fixed2.png').convert('RGB')
w, h = im.size
for y in (505, 550, 585):
    row = [(x, im.getpixel((x, y))) for x in (352, 360, 366, 370, 374, 376, 380, 384, 388)]
    print(y, row)
