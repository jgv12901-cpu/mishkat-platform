# -*- coding: utf-8 -*-
import io
p = '/workspace/mishkat/base/worker_bundle.js'
s = io.open(p, encoding='utf-8').read()

old2 = '''    const text = res && (res.response || res.choices && res.choices[0] && res.choices[0].message && res.choices[0].message.content || res.result) || "";
    return String(text).trim();'''
new2 = '''    const text = res && (res.response || res.choices && res.choices[0] && res.choices[0].message && res.choices[0].message.content || res.result) || "";
    if (!String(text).trim()) console.error("AI_EMPTY", model, JSON.stringify(res).slice(0, 300));
    return String(text).trim();'''
assert old2 in s, 'askOne text anchor'
s = s.replace(old2, new2, 1)

old3 = '''      askOne(m).then((t) => {
        if (!done && t) { done = true; resolve(t); }
      }).catch(() => {}).then(() => {'''
new3 = '''      askOne(m).then((t) => {
        if (!done && t) { done = true; resolve(t); }
      }).catch((e) => { console.error("AI_FAIL", m, String((e && e.message) || e).slice(0, 300)); }).then(() => {'''
assert old3 in s, 'race catch anchor'
s = s.replace(old3, new3, 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('ai logging added')
