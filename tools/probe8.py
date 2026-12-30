import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9431,'/tmp/cdp-poems9')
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
    if r['result'].get('exceptionDetails'): return 'EXC: '+json.dumps(r['result']['exceptionDetails'])[:300]
    return r['result'].get('result',{}).get('value')
def click(idx):
    js("document.querySelectorAll('.poem-row')[%d].scrollIntoView({block:'center'})"%idx)
    time.sleep(0.8)
    r=js("(()=>{const b=document.querySelectorAll('.poem-row')[%d].getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};})()"%idx)
    for ev in ('mousePressed','mouseReleased'):
        cmd('Input.dispatchMouseEvent',{'type':ev,'x':r['x'],'y':r['y'],'button':'left','clickCount':1})
def shot(name):
    s=cmd('Page.captureScreenshot',{'format':'png'})
    open('/downloads/'+name,'wb').write(base64.b64decode(s['result']['data']))
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/k/295'})
time.sleep(9)
st="(()=>{const e=window.__QP.base; return {src:(e.currentSrc||'').split('/').pop(),t:+e.currentTime.toFixed(1),paused:e.paused,title:window.__QP.title,icons:[...document.querySelectorAll('.poem-row .poem-play')].map(x=>x.querySelector('svg path')?x.querySelector('svg path').getAttribute('d').slice(0,6):'-').slice(0,3)};})()"
click(0); time.sleep(4); print('row1 play', js(st))
shot('m390-poems-play.png')
click(0); time.sleep(2); print('row1 pause', js(st))
click(0); time.sleep(3); print('row1 resume', js(st))
click(2); time.sleep(3); print('row3', js(st))
shot('m390-poems-play3.png')
proc.terminate()
