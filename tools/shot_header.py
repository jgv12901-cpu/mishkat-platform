import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9345,'/tmp/cdp-hd')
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
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/'})
time.sleep(2)
print('skeleton at 2s:', js("!!document.querySelector('.mk-skel')"))
time.sleep(6)
print('skeleton gone:', js("!document.querySelector('.mk-skel')"))
print('header rows:', js("(()=>{const h=document.querySelector('.topbar .bar'); const r=h.getBoundingClientRect(); return 'h='+Math.round(r.height);})()"))
print('nav visible:', js("(()=>{const n=document.getElementById('nav'); return n? getComputedStyle(n).display : 'none';})()"))
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/m390-header.png','wb').write(base64.b64decode(shot['result']['data']))
# عرض عريض: عنوان البطل مقصوص؟
cmd('Emulation.setDeviceMetricsOverride',{'width':1280,'height':900,'deviceScaleFactor':1,'mobile':False})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/'})
time.sleep(6)
print('wide hero overflow:', js("(()=>{const h=document.querySelector('.hero-marquee'); if(!h) return 'none'; return h.scrollWidth+'/'+h.clientWidth;})()"))
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/w1280-home.png','wb').write(base64.b64decode(shot['result']['data']))
proc.terminate()
