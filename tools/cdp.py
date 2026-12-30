# -*- coding: utf-8 -*-
"""عميل CDP صغير (stdlib فقط) لقياس سرعة فتح كتاب على مقاس موبايل مع شبكة بطيئة."""
import base64, hashlib, json, os, socket, struct, subprocess, time, urllib.request


class WS:
    def __init__(self, url):
        assert url.startswith('ws://')
        rest = url[5:]
        host_port, path = rest.split('/', 1)
        path = '/' + path
        host, port = host_port.split(':')
        self.s = socket.create_connection((host, int(port)), timeout=60)
        key = base64.b64encode(os.urandom(16)).decode()
        req = ("GET %s HTTP/1.1\r\nHost: %s\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
               "Sec-WebSocket-Key: %s\r\nSec-WebSocket-Version: 13\r\n\r\n" % (path, host_port, key))
        self.s.sendall(req.encode())
        buf = b''
        while b'\r\n\r\n' not in buf:
            buf += self.s.recv(4096)
        assert b'101' in buf.split(b'\r\n')[0], buf[:200]
        self.buf = buf.split(b'\r\n\r\n', 1)[1]
        self.id = 0

    def _read(self, n):
        while len(self.buf) < n:
            chunk = self.s.recv(65536)
            if not chunk:
                raise IOError('closed')
            self.buf += chunk
        out, self.buf = self.buf[:n], self.buf[n:]
        return out

    def recv(self):
        while True:
            b1, b2 = self._read(2)
            ln = b2 & 0x7F
            if ln == 126:
                ln = struct.unpack('>H', self._read(2))[0]
            elif ln == 127:
                ln = struct.unpack('>Q', self._read(8))[0]
            data = self._read(ln)
            op = b1 & 0x0F
            if op == 1:
                return json.loads(data.decode())
            if op == 8:
                raise IOError('ws closed')

    def send(self, obj):
        payload = json.dumps(obj).encode()
        hdr = bytearray([0x81])
        ln = len(payload)
        if ln < 126:
            hdr.append(0x80 | ln)
        elif ln < 65536:
            hdr.append(0x80 | 126); hdr += struct.pack('>H', ln)
        else:
            hdr.append(0x80 | 127); hdr += struct.pack('>Q', ln)
        mask = os.urandom(4)
        hdr += mask
        masked = bytes(c ^ mask[i % 4] for i, c in enumerate(payload))
        self.s.sendall(bytes(hdr) + masked)

    def call(self, method, params=None, timeout=60):
        self.id += 1
        mid = self.id
        self.send({'id': mid, 'method': method, 'params': params or {}})
        t0 = time.time()
        while True:
            msg = self.recv()
            if msg.get('id') == mid:
                return msg
            if time.time() - t0 > timeout:
                raise TimeoutError(method)


def start_chrome(port, profile):
    subprocess.run(['rm', '-rf', profile])
    p = subprocess.Popen(['google-chrome', '--headless=new', '--disable-gpu', '--no-sandbox',
                          '--hide-scrollbars', '--user-data-dir=' + profile,
                          '--remote-debugging-port=%d' % port, '--window-size=390,760', 'about:blank'],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:
            v = json.load(urllib.request.urlopen('http://127.0.0.1:%d/json/version' % port, timeout=2))
            return p, v['webSocketDebuggerUrl']
        except Exception:
            time.sleep(0.5)
    raise RuntimeError('chrome did not start')
