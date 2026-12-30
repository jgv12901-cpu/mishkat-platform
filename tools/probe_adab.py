import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9691,'/tmp/cdp-adab')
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
def shot(n):
    s=cmd('Page.captureScreenshot',{'format':'png'})
    open('/downloads/'+n,'wb').write(base64.b64decode(s['result']['data']))
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/index/أدب'})
time.sleep(9)
print('adab lessons:', js("document.body.innerText.indexOf('دروس الأدب')>=0"), '|', js("[...document.querySelectorAll('a.sec-tile strong')].slice(0,5).map(x=>x.textContent).join(' · ')"))
shot('m390-adab-lessons.png')
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/lesson/g10-adab-muallaqat'})
time.sleep(8)
print('lesson text len:', js("document.querySelector('main').innerText.length"), '| title:', js("(document.querySelector('main h1')||{}).textContent"))
shot('m390-adab-lesson-page.png')
proc.terminate()
