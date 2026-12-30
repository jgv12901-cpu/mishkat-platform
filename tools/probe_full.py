import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9521,'/tmp/cdp-full')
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
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
for pid in ('295-01','295-03'):
    cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/poem/'+pid})
    time.sleep(8)
    print(pid,'verses', js("document.querySelectorAll('.bayt').length"), '| pos label', js("(document.getElementById('poemPos')||{}).textContent"))
    r=js("(()=>{const b=document.getElementById('poemPlay').getBoundingClientRect(); return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};})()")
    for ev in ('mousePressed','mouseReleased'):
        cmd('Input.dispatchMouseEvent',{'type':ev,'x':r['x'],'y':r['y'],'button':'left','clickCount':1})
    time.sleep(12)
    print('  playing:', js("(()=>{const e=window.__QP.base;return (e.currentSrc||'').split('/').pop()+' t='+e.currentTime.toFixed(1)+' paused='+e.paused;})()"))
    print('  active:', js("(()=>{const n=document.querySelector('.bayt.now');return n?n.getAttribute('data-i')+' '+n.textContent.slice(0,35):'none';})()"))
    print('  pos:', js("(document.getElementById('poemPos')||{}).textContent"))
    if pid=='295-01':
        s=cmd('Page.captureScreenshot',{'format':'png'})
        open('/downloads/m390-poem-full.png','wb').write(base64.b64decode(s['result']['data']))
proc.terminate()
