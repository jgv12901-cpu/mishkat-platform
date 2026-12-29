import io, re

s = io.open('public/app.js', encoding='utf-8').read()
probes = ['M60 44v22M49 55h22', 'M60 90v10M48 100h24', 'M66 58h20M76 40v24', 'M46 96h28M60 84v12', 'M12 3v4M8.5 12.5h.01']
for p in probes:
    i = s.find(p)
    start = max(0, i - 420)
    print('=====', p)
    print(s[start:i + 120].replace('\n', ' ')[-560:])
