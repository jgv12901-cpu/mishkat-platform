import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9541,'/tmp/cdp-edges')
ws=WS(wsurl); t=ws.call('Target.createTarget',{'url':'about:blank'})['result']['targetId']
sess=ws.call('Target.attachToTarget',{'targetId':t,'flatten':True})['result']['sessionId']
def cmd(m,p=None,timeout=120):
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
def shot(n):
    s=cmd('Page.captureScreenshot',{'format':'png'})
    open('/downloads/'+n,'wb').write(base64.b64decode(s['result']['data']))
def tap(x,y):
    for ev in ('mousePressed','mouseReleased'):
        cmd('Input.dispatchMouseEvent',{'type':ev,'x':x,'y':y,'button':'left','clickCount':1})
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/poem/295-01'})
time.sleep(8)
r=js("(()=>{const b=document.getElementById('poemPlay').getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};})()")
tap(r['x'],r['y']); time.sleep(4)
js("location.hash='#/'"); time.sleep(3)
for name,pos in (('topright',(378-29,8)),('bottomleft',(8,752-58)),('top',(180,8)),('right',(378-29,400))):
    js("localStorage.setItem('mk_bubble_pos', JSON.stringify({x:%d,y:%d})); location.reload();"%pos)
    time.sleep(6)
    # استنى الصوت يكمل (بيقف بعد reload) — نعيد التشغيل لو لازم
    b=js("(()=>{const b=document.getElementById('audioBubble'); if(!b) return null; const r=b.getBoundingClientRect(); return {x:Math.round(r.x+29),y:Math.round(r.y+29),cls:b.className};})()")
    if not b: print(name,'no bubble'); continue
    tap(b['x'],b['y']); time.sleep(1.2)
    info=js("(()=>{const b=document.getElementById('audioBubble'); const r=b.getBoundingClientRect(); return {cls:b.className,x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),inside:(r.left>=0&&r.top>=0&&r.right<=innerWidth+0.5&&r.bottom<=innerHeight+0.5)};})()")
    print(name,'circle',(b['x']-29,b['y']-29),'card',info)
    if name=='topright': shot('m390-bubble-open-edge.png')
proc.terminate()
