import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9451,'/tmp/cdp-poempage')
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
    if r['result'].get('exceptionDetails'): return 'EXC: '+json.dumps(r['result']['exceptionDetails'])[:250]
    return r['result'].get('result',{}).get('value')
def shot(name):
    s=cmd('Page.captureScreenshot',{'format':'png'})
    open('/downloads/'+name,'wb').write(base64.b64decode(s['result']['data']))
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/poem/295-01'})
time.sleep(8)
print('verses:', js("document.querySelectorAll('.bayt').length"), '| title:', js("(document.querySelector('main h1')||{}).textContent"))
r=js("(()=>{const b=document.getElementById('poemPlay').getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};})()")
for ev in ('mousePressed','mouseReleased'):
    cmd('Input.dispatchMouseEvent',{'type':ev,'x':r['x'],'y':r['y'],'button':'left','clickCount':1})
time.sleep(9)
print('state:', js("(()=>{const e=window.__QP.base;return{src:(e.currentSrc||'').split('/').pop(),t:+e.currentTime.toFixed(1),paused:e.paused};})()"))
print('active:', js("(()=>{const n=document.querySelector('.bayt.now'); return n? n.getAttribute('data-i')+' :: '+n.textContent.slice(0,45):'none';})()"))
print('pos:', js("(document.getElementById('poemPos')||{}).textContent"))
shot('m390-poem-page.png')
time.sleep(6)
print('active2:', js("(()=>{const n=document.querySelector('.bayt.now'); return n? n.getAttribute('data-i')+' :: '+n.textContent.slice(0,45):'none';})()"))
shot('m390-poem-page2.png')
proc.terminate()
