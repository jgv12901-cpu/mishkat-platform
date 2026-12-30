import subprocess, time, os

time.sleep(45)
prof = '/tmp/mq1'
subprocess.run(['rm', '-rf', prof])
# two shots a few seconds apart: the marquee should have moved between them
for i, name in enumerate(['/downloads/m390-marquee-t1.png', '/downloads/m390-marquee-t2.png']):
    cmd = ['google-chrome', '--headless=new', '--disable-gpu', '--no-sandbox',
           '--user-data-dir=' + prof, '--window-size=390,760', '--hide-scrollbars',
           '--virtual-time-budget=6000', '--screenshot=' + name,
           'https://mishkat.mishkat-edu.workers.dev/']
    subprocess.run(cmd, capture_output=True)
    print('shot', name, os.path.getsize(name))
    time.sleep(3)
