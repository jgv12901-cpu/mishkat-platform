import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9631,'/tmp/cdp-tests')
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
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/quizzes/g1'})
time.sleep(9)
print('has tests block:', js("document.body.innerText.indexOf('الاختبارات')>=0"))
print('term tiles:', js("[...document.querySelectorAll('a.sec-tile')].filter(a=>/اختبار/.test(a.textContent)).map(a=>a.textContent.replace(/\\s+/g,' ').trim()).join(' || ')"))
shot('m390-tests-grade.png')
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/quizzes/g1/tests/1'})
time.sleep(8)
print('tests listed:', js("document.querySelectorAll('a.sec-tile').length"), '|', js("[...document.querySelectorAll('a.sec-tile strong')].slice(0,4).map(x=>x.textContent).join(' · ')"))
shot('m390-tests-term.png')
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/quiz/gtest-g1-1-1'})
time.sleep(8)
print('questions:', js("document.querySelectorAll('.question').length"), '| title:', js("(document.querySelector('main h1')||{}).textContent"))
shot('m390-tests-quiz.png')
proc.terminate()
