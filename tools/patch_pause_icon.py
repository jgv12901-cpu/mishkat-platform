import io

p = 'public/app.js'
s = io.open(p, encoding='utf-8').read()

# أيقونة إيقاف مؤقت (شريطان) بدل أيقونة كتم الصوت
old_icon = "  mute: '<svg class=\"ico\""
new_icon = ("  pause: '<svg class=\"ico\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M9 6v12M15 6v12\"/></svg>',\n"
            "  mute: '<svg class=\"ico\"")
assert old_icon in s
s = s.replace(old_icon, new_icon, 1)

old_play = 'audio.addEventListener("play", () => { playBtn.innerHTML = ico("mute");'
new_play = 'audio.addEventListener("play", () => { playBtn.innerHTML = ico("pause");'
assert old_play in s
s = s.replace(old_play, new_play)

io.open(p, 'w', encoding='utf-8').write(s)
print('pause icon patched')
