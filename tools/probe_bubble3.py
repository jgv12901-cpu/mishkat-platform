import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9491,'/tmp/cdp-bubble3')
ws=WS(wsurl); t=ws.call('Target.createTarget',{'url':'about:blank'})['result']['targetId']
sess=ws.call('Target.attachToTarget',{'targetId':t,'flatten':True})['result']['sessionId']
def cmd(m,p=None,timeout=90):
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
def shot(n):
    s=cmd('Page.captureScreenshot',{'format':'png'})
    open('/downloads/'+n,'wb').write(base64.b64decode(s['result']['data']))
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/poem/295-01'})
time.sleep(8)
r=js("(()=>{const b=document.getElementById('poemPlay').getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};})()")
tap(r['x'],r['y']); time.sleep(4)
js("location.hash='#/'"); time.sleep(3)
c=js("(()=>{const b=document.getElementById('audioBubble').getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};})()")
print('circle at',c)
tap(c['x'],c['y']); time.sleep(1.5)
print('open state:', js("(()=>{const b=document.getElementById('audioBubble'); return b.className+' | '+b.innerText.replace(/\\s+/g,' ').slice(0,70);})()"))
shot('m390-bubble-open.png')
proc.terminate()
