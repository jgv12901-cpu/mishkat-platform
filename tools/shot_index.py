import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9341,'/tmp/cdp-idx')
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
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/index'})
time.sleep(7)
print('count label:', js("(document.getElementById('bkCount')||{}).textContent"))
print('chips:', js("[...document.querySelectorAll('#bkChips button')].slice(0,6).map(b=>b.textContent.trim()).join(' | ')"))
js("(()=>{const s=document.getElementById('bkSearch'); s.value='حمامة'; s.dispatchEvent(new Event('input'));})()")
time.sleep(1.5)
print('after search:', js("(document.getElementById('bkCount')||{}).textContent"), '| rows:', js("document.querySelectorAll('#bkResults .bk-row').length"), '|', js("[...document.querySelectorAll('#bkResults .bk-row strong')].map(x=>x.textContent).join(' · ')"))
shot=cmd('Page.captureScreenshot',{'format':'png'})
open('/downloads/m390-index-search.png','wb').write(base64.b64decode(shot['result']['data']))
proc.terminate()
