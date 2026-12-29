# -*- coding: utf-8 -*-
"""Assistant replies in text only: drop device speech from the assistant page."""
p = 'public/app.js'
s = open(p, encoding='utf-8').read()

# 1) remove the voice toggle block from the assistant markup
i = s.find('<div class="ai-voice">')
j = s.find('</div>', i)
if i >= 0 and j > i:
    s = s[:i] + '<p class="small">الرد بيظهر مكتوب. تقدر تسأل بصوتك، والمساعد يرد عليك كتابة.</p>' + s[j + 6:]

# 2) remove the toggle handler block
i = s.find('  const vt = document.getElementById("voiceToggle");')
if i >= 0:
    k = s.find('if (on) unlockSpeech();', i)
    j = s.find('  });', k)
    if j > i:
        s = s[:i] + s[j + len('  });\n'):]

# 3) no speech on submit
s = s.replace("    if (aiVoiceOn()) unlockSpeech();\n", "", 1)
s = s.replace('      addSpeak(pending);\n      if (aiVoiceOn()) speakText(res.answer, pending.querySelector(".speak"));\n', "", 1)

# 4) no speak buttons on the greeting
s = s.replace('  document.querySelectorAll("#chat .msg.bot").forEach((el) => addSpeak(el));\n', '', 1)

open(p, 'w', encoding='utf-8').write(s)
print('assistant now text-only replies')
