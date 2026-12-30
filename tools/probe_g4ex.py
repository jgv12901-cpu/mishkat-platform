import json,sys,time
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9681,'/tmp/cdp-intq')
ws=WS(wsurl); t=ws.call('Target.createTarget',{'url':'about:blank'})['result']['targetId']
sess=ws.call('Target.attachToTarget',{'targetId':t,'flatten':True})['result']['sessionId']
def cmd(m,p=None,timeout=150):
    ws.id+=1; mid=ws.id
    ws.send({'id':mid,'method':m,'params':p or {},'sessionId':sess})
    t0=time.time()
    while True:
        r=ws.recv()
        if r.get('id')==mid: return r
        if time.time()-t0>timeout: raise TimeoutError(m)
def js(e):
    r=cmd('Runtime.evaluate',{'expression':e,'returnByValue':True,'awaitPromise':True})
    if r['result'].get('exceptionDetails'): return 'EXC: '+json.dumps(r['result']['exceptionDetails'])[:300]
    return r['result'].get('result',{}).get('value')
def touch(x,y):
    cmd('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    cmd('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':844,'deviceScaleFactor':2,'mobile':True})
cmd('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':1})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/quiz/g4-ar-khat-irtikaz-q'})
time.sleep(9)
print('imgs:', js("document.querySelectorAll('.opt.qimg').length"), 'pairs:', js("document.querySelectorAll('.pairs').length"))
print('svg loaded:', js("[...document.querySelectorAll('.opt.qimg img')].map(i=>i.naturalWidth).join(',')"))
p=js("(()=>{const b=document.querySelectorAll('.opt.qimg')[1].getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};})()")
touch(p['x'],p['y']); time.sleep(1.2)
print('after wrong tap:', js("[...document.querySelectorAll('.opt.qimg')].map(e=>e.className.replace('opt qimg','').trim()+':'+e.querySelector('.qmark').textContent).join(' | ')"))
p2=js("(()=>{const b=document.querySelectorAll('.opt.qimg')[0].getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};})()")
touch(p2['x'],p2['y']); time.sleep(1.2)
print('after right tap:', js("[...document.querySelectorAll('.opt.qimg')].map(e=>e.className.replace('opt qimg','').trim()+':'+e.querySelector('.qmark').textContent).join(' | ')"))
js("document.querySelector('.qfig,.q-imgs,.pairs')&&document.querySelector('.qfig,.q-imgs,.pairs').scrollIntoView({block:'center'})"); time.sleep(1)
# pairs: match first left with its right
n=js("document.querySelectorAll('.pairs').length")
js("window.scrollTo(0, document.querySelector('.pairs').getBoundingClientRect().top+window.scrollY-120)")
time.sleep(1)
pl=js("(()=>{const b=document.querySelector('.pairs .pcard[data-side=\"l\"]').getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};})()")
touch(pl['x'],pl['y']); time.sleep(.8)
pr=js("(()=>{const b=[...document.querySelectorAll('.pairs .pcard[data-side=\"r\"]')].find(e=>e.dataset.k==='0').getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};})()")
touch(pr['x'],pr['y']); time.sleep(1.2)
print('pair state:', js("[...document.querySelectorAll('.pairs .pcard')].map(e=>e.dataset.side+e.dataset.k+':'+e.className.replace('pcard','').trim()).join(' | ')"))
shot=cmd('Page.captureScreenshot',{'format':'png'})['result']['data']
open('/downloads/m390-g4-exercises.png','wb').write(__import__('base64').b64decode(shot))
print('saved')
proc.terminate()
