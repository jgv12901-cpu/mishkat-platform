import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9621,'/tmp/cdp-switch2')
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
    if r['result'].get('exceptionDetails'): return 'EXC: '+json.dumps(r['result']['exceptionDetails'])[:200]
    return r['result'].get('result',{}).get('value')
def tap(x,y):
    for ev in ('mousePressed','mouseReleased'):
        cmd('Input.dispatchMouseEvent',{'type':ev,'x':x,'y':y,'button':'left','clickCount':1})
def panel():
    return js("(()=>{const t=document.getElementById('abTitle'); const s=document.getElementById('abSub'); return t? t.textContent+' | '+(s?s.textContent:''):'no panel';})()")
def openpanel():
    b=js("(()=>{const b=document.getElementById('audioBubble'); if(!b) return null; const r=b.getBoundingClientRect(); return {x:Math.round(r.x+29),y:Math.round(r.y+29)};})()")
    if b: tap(b['x'],b['y']); time.sleep(0.8)
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/hadith/abudawud/1'})
time.sleep(10)
print('voice btns:', js("document.querySelectorAll('.st-voice-btn').length"), '| articles:', js("document.querySelectorAll('#hxList article').length"))
v=js("(()=>{const b=document.querySelector('.st-voice-btn'); if(!b) return null; const r=b.getBoundingClientRect(); return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};})()")
print('btn pos:', v)
if v:
    tap(v['x'],v['y']); time.sleep(4)
    js("location.hash='#/library'"); time.sleep(2); openpanel()
    print('hadith panel:', panel())
    s=cmd('Page.captureScreenshot',{'format':'png'})
    open('/downloads/m390-panel-switch.png','wb').write(base64.b64decode(s['result']['data']))
proc.terminate()
