"""크롬을 화면 없이 띄워 조종한다. 파이썬 기본 기능만 쓴다(설치할 것 없음)."""
import base64, json, os, shutil, socket, struct, subprocess, tempfile, time, urllib.request

PATHS = [os.environ.get("MOSA_CHROME", ""),
         "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
         "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
         "/Applications/Chromium.app/Contents/MacOS/Chromium",
         "/usr/bin/google-chrome", "/usr/bin/chromium",
         r"C:\Program Files\Google\Chrome\Application\chrome.exe"]


class Chrome:
    def __enter__(self):
        exe = next((p for p in PATHS if p and os.path.exists(p)), None)
        if not exe:
            raise SystemExit("크롬을 찾지 못했습니다. MOSA_CHROME 에 크롬 경로를 적어 주세요.")
        # 쓰던 크롬의 로그인 정보가 섞이지 않게, 매번 빈 프로필을 새로 쓴다.
        self.dir = tempfile.mkdtemp(prefix="mosa-")
        self.proc = subprocess.Popen(
            [exe, "--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + self.dir,
             "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--mute-audio",
             "--force-color-profile=srgb", "--use-mock-keychain", "about:blank"],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            self._connect()
        except BaseException:
            self.__exit__()
            raise
        return self

    def _connect(self):
        pf = os.path.join(self.dir, "DevToolsActivePort")
        end = time.time() + 30
        port = None
        while time.time() < end and not port:
            try:
                port = int(open(pf).read().split()[0])
            except (OSError, ValueError, IndexError):
                time.sleep(0.1)
        if not port:
            raise RuntimeError("크롬이 30초 안에 켜지지 않았습니다.")
        tabs = []
        while time.time() < end and not tabs:
            raw = urllib.request.urlopen("http://127.0.0.1:%d/json" % port, timeout=5).read()
            tabs = [t for t in json.loads(raw) if t["type"] == "page"]
        path = tabs[0]["webSocketDebuggerUrl"].split("%d" % port, 1)[1]
        self.s = socket.create_connection(("127.0.0.1", port), timeout=90)
        key = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall(("GET %s HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
                        "Sec-WebSocket-Key: %s\r\nSec-WebSocket-Version: 13\r\n\r\n" % (path, port, key)).encode())
        self.buf = b""
        while b"\r\n\r\n" not in self.buf:
            self.buf += self.s.recv(4096)
        self.buf = self.buf.split(b"\r\n\r\n", 1)[1]
        self.n = 0
        self.seen = set()
        for d in ("Page", "Runtime"):
            self.cmd(d + ".enable")

    def __exit__(self, *a):
        try:
            self.cmd("Browser.close")
        except Exception:
            pass
        try:
            self.proc.wait(5)
        except subprocess.TimeoutExpired:
            self.proc.kill()
            self.proc.wait()
        shutil.rmtree(self.dir, ignore_errors=True)

    def _need(self, n):
        while len(self.buf) < n:
            d = self.s.recv(1 << 20)
            if not d:
                raise RuntimeError("크롬과 연결이 끊겼습니다.")
            self.buf += d
        out, self.buf = self.buf[:n], self.buf[n:]
        return out

    def _send(self, op, data):
        m = os.urandom(4)
        n = len(data)
        h = bytes([0x80 | op])
        h += bytes([0x80 | n]) if n < 126 else (b"\xfe" + struct.pack(">H", n) if n < 65536 else b"\xff" + struct.pack(">Q", n))
        big = int.from_bytes(data, "big") ^ int.from_bytes((m * (n // 4 + 1))[:n], "big") if n else 0
        self.s.sendall(h + m + big.to_bytes(n, "big"))

    def _recv(self):
        out = b""
        while True:
            a, b = self._need(2)
            n = b & 127
            if n == 126:
                n = struct.unpack(">H", self._need(2))[0]
            elif n == 127:
                n = struct.unpack(">Q", self._need(8))[0]
            d = self._need(n)
            op = a & 15
            if op == 9:
                self._send(10, d)
                continue
            if op == 8:
                raise RuntimeError("크롬이 연결을 닫았습니다.")
            if op == 10:
                continue
            out += d
            if a & 0x80:
                return json.loads(out)

    def cmd(self, method, **params):
        self.n += 1
        me = self.n
        self._send(1, json.dumps({"id": me, "method": method, "params": params}).encode())
        while True:
            r = self._recv()
            if r.get("id") == me:
                if "error" in r:
                    raise RuntimeError("%s: %s" % (method, r["error"].get("message")))
                return r["result"]
            if "method" in r:
                self.seen.add(r["method"])

    def js(self, code):
        r = self.cmd("Runtime.evaluate", expression=code, awaitPromise=True, returnByValue=True)
        if "exceptionDetails" in r:
            e = r["exceptionDetails"]
            raise RuntimeError("화면 안 오류: " + str(e.get("exception", {}).get("description", e.get("text")))[:400])
        return r["result"].get("value")

    def size(self, w, h):
        self.cmd("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=1, mobile=w < 600)

    def go(self, url, wait=30):
        self.seen.discard("Page.loadEventFired")
        r = self.cmd("Page.navigate", url=url)
        if r.get("errorText"):
            raise SystemExit("열지 못했습니다: %s (%s)" % (url, r["errorText"]))
        end = time.time() + wait
        while time.time() < end and "Page.loadEventFired" not in self.seen:
            self.js("new Promise(r=>setTimeout(r,200))")

    def shot(self, w, h, y=0, beyond=True):
        return base64.b64decode(self.cmd("Page.captureScreenshot", format="png", captureBeyondViewport=beyond,
                                         clip=dict(x=0, y=y, width=w, height=h, scale=1))["data"])
