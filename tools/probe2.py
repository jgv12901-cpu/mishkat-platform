import json,sys,time,base64
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc,wsurl=start_chrome(9371,'/tmp/cdp-poems3')
ws=WS(wsurl); t=ws.call('Target.createTarget',{'url':'about:blank'})['result']['targetId']
sess=ws.call('Target.attachToTarget',{'targetId':t,'flatten':True})['result']['sessionId']
events=[]
def cmd(m,p=None,timeout=90):
    ws.id+=1; mid=ws.id
    ws.send({'id':mid,'method':m,'params':p or {},'sessionId':sess})
    t0=time.time()
    while True:
        r=ws.recv()
        if r.get('id')==mid: return r
        if 'method' in r: events.append(r)
        if time.time()-t0>timeout: raise TimeoutError(m)
def js(e):
    r=cmd('Runtime.evaluate',{'expression':e,'returnByValue':True,'awaitPromise':True})
    if r['result'].get('exceptionDetails'): return 'EXC: '+json.dumps(r['result']['exceptionDetails'])[:400]
    return r['result'].get('result',{}).get('value')
cmd('Page.enable'); cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/#/k/295'})
time.sleep(9)
print('handler test:', js("(()=>{try{const r=document.querySelector('.poem-row'); const ev=new MouseEvent('click',{bubbles:true,cancelable:true}); r.dispatchEvent(ev); return 'dispatched';}catch(e){return 'throw '+e.message;}})()"))
time.sleep(4)
print('bubble:', js("document.querySelector('.audio-bubble') ? document.querySelector('.audio-bubble').className : 'none'"))
print('mp3 reqs:', js("performance.getEntriesByType('resource').filter(e=>e.name.indexOf('/audio/poems/')>=0).map(e=>e.name.split('/').pop()).join(' | ')||'none'"))
errs=[e for e in events if e.get('method') in ('Runtime.exceptionThrown','Log.entryAdded','Runtime.consoleAPICalled')]
for e in errs[:6]:
    print('EV', e['method'], json.dumps(e['params'])[:400])
proc.terminate()
