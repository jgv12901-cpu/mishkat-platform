from PIL import Image
im = Image.open('/downloads/m390-home-fixed2.png').convert('RGB')
w, h = im.size
print('size', w, h)
for y in range(495, 600, 5):
    row = [im.getpixel((x, y)) for x in (0, 2, 6, 10, 14, 18, 24, 40)]
    print(y, row)
