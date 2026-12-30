import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9361,'/tmp/cdp-poems2')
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
    res=r['result'].get('result',{})
    if r['result'].get('exceptionDetails'): return 'EXC: '+json.dumps(r['result']['exceptionDetails'])[:300]
    return res.get('value')
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/k/295'})
time.sleep(9)
js("document.querySelector('.poem-row').scrollIntoView({block:'center'})")
time.sleep(1)
rect=js("(()=>{const r=document.querySelector('.poem-row').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};})()")
print('rect',rect)
for ev in ('mousePressed','mouseReleased'):
    cmd('Input.dispatchMouseEvent',{'type':ev,'x':rect['x'],'y':rect['y'],'button':'left','clickCount':1})
time.sleep(6)
print('bubble:', js("(()=>{const b=document.querySelector('.audio-bubble'); return b? (b.className+' :: '+b.innerText.replace(/\\s+/g,' ').slice(0,80)) : 'none';})()"))
print('mp3 requests:', js("performance.getEntriesByType('resource').filter(e=>e.name.indexOf('/audio/poems/')>=0).map(e=>e.name.split('/').pop()+' '+Math.round(e.transferSize/1024)+'KB').join(' | ') || 'none'"))
print('any audio in dom:', js("document.querySelectorAll('audio').length"))
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/m390-poems-play.png','wb').write(base64.b64decode(shot['result']['data']))
proc.terminate()
