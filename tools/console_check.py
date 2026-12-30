import json, sys, time
sys.path.insert(0,'tools')
from cdp import WS, start_chrome
proc, wsurl = start_chrome(9337, '/tmp/cdp-con')
ws=WS(wsurl)
t=ws.call('Target.createTarget',{'url':'about:blank'})['result']['targetId']
sess=ws.call('Target.attachToTarget',{'targetId':t,'flatten':True})['result']['sessionId']
msgs=[]
def cmd(m,p=None):
    ws.id+=1; mid=ws.id
    ws.send({'id':mid,'method':m,'params':p or {},'sessionId':sess})
    while True:
        r=ws.recv()
        if r.get('method') in ('Runtime.exceptionThrown','Runtime.consoleAPICalled','Log.entryAdded'):
            msgs.append(r)
        if r.get('id')==mid: return r
cmd('Runtime.enable'); cmd('Log.enable'); cmd('Page.enable')
cmd('Emulation.setDeviceMetricsOverride',{'width':390,'height':760,'deviceScaleFactor':2,'mobile':True})
cmd('Page.navigate',{'url':'https://mishkat.mishkat-edu.workers.dev/'})
time.sleep(8)
for m in msgs:
    mm=m['method']; p=m['params']
    if mm=='Runtime.exceptionThrown':
        d=p['exceptionDetails']
        print('EXC', d.get('text'), (d.get('exception') or {}).get('description','')[:300])
    elif mm=='Log.entryAdded':
        e=p['entry']
        if e.get('level') in ('error','warning'): print('LOG', e.get('level'), e.get('text')[:200])
    elif mm=='Runtime.consoleAPICalled' and p.get('type')=='error':
        print('CONSOLE', ' '.join(str(a.get('value','')) for a in p.get('args',[]))[:300])
print('--- QP state:', cmd('Runtime.evaluate',{'expression':"typeof QP!=='undefined' ? (QP.el? QP.el.tagName+' src='+(QP.el.getAttribute('src')||'none') : 'no el') : 'QP undefined'",'returnByValue':True})['result']['result'].get('value'))
print('--- bubble exists:', cmd('Runtime.evaluate',{'expression':"!!document.getElementById('audioBubble')",'returnByValue':True})['result']['result'].get('value'))
proc.terminate()
