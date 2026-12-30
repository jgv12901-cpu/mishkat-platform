import json,sys,time
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9343,'/tmp/cdp-wk2')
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
time.sleep(7)
print('style href:', js("[...document.styleSheets].map(s=>s.href).join(',')"))
print('grid display:', js("(()=>{const g=document.querySelector('.wk-grid'); return g? getComputedStyle(g).display+' | cols='+getComputedStyle(g).gridTemplateColumns : 'none';})()"))
print('has rule:', js("(()=>{for(const s of document.styleSheets){try{for(const r of s.cssRules){if(r.cssText&&r.cssText.includes('.wk-grid')) return r.cssText.slice(0,80);}}catch(e){}} return 'no rule';})()"))
proc.terminate()
