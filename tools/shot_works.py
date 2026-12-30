import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9342,'/tmp/cdp-wk')
ws=WS(wsurl); t=ws.call('Target.createTarget',{'url':'about:blank'})['result']['targetId']
sess=ws.call('Target.attachToTarget',{'targetId':t,'flatten':True})['result']['sessionId']
def cmd(m,p=None,timeout=60):
    ws.id+=1; mid=ws.id
    ws.send({'id':mid,'method':m,'params':p or {},'sessionId':sess})
    t0=time.time()
    while True:
        r=ws.recv()
        if r.get('id')==mid: return r
        if time.time()-t0>timeout: raise TimeoutError(m)
def js(e):
    r=cmd('Runtime.evaluate',{'expression':e,'returnByValue':True,'awaitPromise':True})
    return r['result']['result'].get('value')
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/works'})
time.sleep(8)
print('cards:', js("document.querySelectorAll('.wk-card').length"))
print('groups:', js("[...document.querySelectorAll('#wkList .section-title h2')].map(x=>x.textContent).join(' | ')"))
print('channel btn:', js("(()=>{const a=[...document.querySelectorAll('a')].find(x=>x.textContent.includes('قناة مشكاة')); return a? a.href : 'none';})()"))
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/m390-works.png','wb').write(base64.b64decode(shot['result']['data']))
js("document.querySelector('.wk-card').click()")
time.sleep(4)
print('player open:', js("(()=>{const p=document.getElementById('wkPlayer'); const f=document.getElementById('wkFrame'); return p.hidden+' | '+f.src.slice(0,70)+' | '+document.getElementById('wkTitle').textContent;})()"))
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/m390-works-player.png','wb').write(base64.b64decode(shot['result']['data']))
proc.terminate()
