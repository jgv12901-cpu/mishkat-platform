import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9641,'/tmp/cdp-qd')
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
for route,label in (('#/','الرئيسية'),('#/quizzes','التدريبات'),('#/grade/g1','صف أول'),('#/grade/g10','أول ثانوي')):
    cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/'+route})
    time.sleep(7)
    has=js("document.body.innerText.indexOf('القدرات')>=0")
    print(label,'| فيه القدرات:',has,'| نص:',js("(document.querySelector('main')||{}).innerText.slice(0,60).replace(/\\n/g,' ')") if route=='#/grade/g10' else '')
    if route=='#/grade/g10': shot('m390-qudurat-secondary.png')
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/'})
time.sleep(6)
print('nav drawer items:', js("[...document.querySelectorAll('#drawer a, nav a')].map(a=>a.textContent.trim()).filter(Boolean).slice(0,14).join(' · ')"))
shot('m390-qudurat-home.png')
proc.terminate()
