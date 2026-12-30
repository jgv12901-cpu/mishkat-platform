import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9344,'/tmp/cdp-sr')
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
time.sleep(8)
for term in ['القوى','نيوتن','كليلة','طوق الحمامة']:
    out = js("""(async()=>{const r=await fetch('/search.js');return 'skip';})()""")
    # استخدم واجهة البحث نفسها
    js("(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>/بحث/.test(x.getAttribute('aria-label')||x.textContent)); if(b) b.click();})()")
    time.sleep(1)
    js("(()=>{const i=document.querySelector('input[type=search],input[placeholder*=\"بحث\"],input[placeholder*=\"ابحث\"]'); if(i){i.value=%r; i.dispatchEvent(new Event('input',{bubbles:true})); i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));} })()" % term)
    time.sleep(2.5)
    res = js("(()=>{const el=document.querySelector('.sr-results,.search-results,#srResults')||document.querySelector('main'); const t=(el?el.innerText:'').split('\\n').filter(Boolean).slice(0,10).join(' / '); return t.slice(0,300);})()")
    print('==',term,'->',res)
proc.terminate()
