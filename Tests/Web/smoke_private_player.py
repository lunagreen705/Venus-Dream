#!/usr/bin/env python3
"""Hosted candidate QA only: actual installed Chrome + ChromeDriver, loopback static player.

No Selenium dependency, network installation, externally listening server, screenshots,
raw browser log output, or persistent browser profile. Run from a GitHub Actions hosted
runner with the fully verified internal-candidate package in RUNNER_TEMP.
"""
from __future__ import annotations

import argparse
import hashlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import socket
import subprocess
import tempfile
import threading
import time
from urllib.parse import urlsplit
from urllib.request import Request, build_opener, ProxyHandler
from urllib.error import HTTPError, URLError

ELEMENT = "element-6066-11e4-a52e-4f735466cecf"
FILE_PATTERN = re.compile(r"^(?:index\.html|README\.txt|CREDITS\.txt|Assets/(?:Art|Audio|Images|Video)/[A-Za-z0-9_-]+\.[a-z0-9]+)$")
HTTP = build_opener(ProxyHandler({}))


class SmokeFailure(RuntimeError):
    pass


def require(ok, label):
    if not ok:
        raise SmokeFailure(label)


def verify_package(root: Path):
    require(root.is_dir() and root.name == "venus-player-web", "unexpected private package directory")
    manifest_path = root / "release-manifest.json"
    require(manifest_path.is_file() and not manifest_path.is_symlink(), "missing verified manifest")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    require(manifest.get("classification") == "internal-candidate-only"
            and manifest.get("externalShareAllowed") is False
            and manifest.get("formalReleaseApproved") is False,
            "not an authorized internal candidate")
    require(isinstance(manifest.get("assets"), list) and len(manifest["assets"]) == 117
            and all(a.get("usage") in ("runtime-existing", "runtime-candidate") for a in manifest["assets"]),
            "wrong approved runtime asset inventory")
    ns = manifest.get("saveNamespace")
    require(isinstance(ns, str) and ns.startswith("venus-private-web-v1:") and ns.endswith(":"),
            "missing independent web storage namespace")
    files = {}
    for row in manifest.get("files", []):
        rel = row.get("path")
        require(isinstance(rel, str) and FILE_PATTERN.fullmatch(rel)
                and rel not in files, "invalid or repeated player path")
        f = root.joinpath(*PurePosixPath(rel).parts)
        require(f.is_file() and not f.is_symlink(), "missing or symbolic player file")
        data = f.read_bytes()
        require(len(data) == row.get("bytes")
                and hashlib.sha256(data).hexdigest() == row.get("sha256"),
                "player file hash differs")
        files[rel] = f
    files["release-manifest.json"] = manifest_path
    actual = set()
    for f in root.rglob("*"):
        require(not f.is_symlink(), "symbolic file or directory in package")
        if f.is_file():
            actual.add(f.relative_to(root).as_posix())
    require(actual == set(files), "package inventory differs")
    require("index.html" in files, "player HTML missing")
    return manifest, files


class PlayerServer:
    """Serve exactly the verified package paths, never the checkout or any write API."""

    def __init__(self, files):
        self.files = files
        self.records = []
        owner = self

        class Handler(BaseHTTPRequestHandler):
            # Never disclose URLs, story text, headers, or browser data in CI logs.
            def log_message(self, *args):
                pass

            def do_GET(self):
                self._read(False)

            def do_HEAD(self):
                self._read(True)

            def do_POST(self):
                self._deny()

            do_PUT = do_PATCH = do_DELETE = do_OPTIONS = do_TRACE = do_POST

            def _deny(self):
                owner.records.append((self.command, False, 405))
                self.send_response(405)
                self.send_header("Content-Length", "0")
                self.end_headers()

            def _read(self, head):
                request = urlsplit(self.path)
                rel = request.path.lstrip("/")
                if self.path == "/":
                    rel = "index.html"
                if rel == "favicon.ico" and not request.query:
                    owner.records.append((self.command, True, 204))
                    self.send_response(204)
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    return
                if request.scheme or request.netloc or request.query or rel not in owner.files:
                    owner.records.append((self.command, False, 404))
                    self.send_response(404)
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    return
                f = owner.files[rel]
                if rel == "index.html":
                    mime = "text/html; charset=utf-8"
                else:
                    mime = mimetypes.guess_type(rel)[0] or "application/octet-stream"
                length = f.stat().st_size
                low, high = 0, length - 1
                status = 200
                header = self.headers.get("Range")
                if header:
                    match = re.fullmatch(r"bytes=(\d*)-(\d*)", header)
                    if not match or not (match[1] or match[2]):
                        owner.records.append((self.command, False, 416))
                        self.send_response(416)
                        self.send_header("Content-Length", "0")
                        self.end_headers()
                        return
                    if match[1]:
                        low = int(match[1])
                        high = min(high, int(match[2])) if match[2] else high
                    else:
                        low = max(0, length - int(match[2]))
                    if low > high or low >= length:
                        owner.records.append((self.command, False, 416))
                        self.send_response(416)
                        self.send_header("Content-Length", "0")
                        self.end_headers()
                        return
                    status = 206
                owner.records.append((self.command, True, status))
                self.send_response(status)
                self.send_header("Content-Type", mime)
                self.send_header("Content-Length", str(high - low + 1))
                self.send_header("Cache-Control", "no-store")
                self.send_header("X-Content-Type-Options", "nosniff")
                self.send_header("Referrer-Policy", "no-referrer")
                self.send_header("Accept-Ranges", "bytes")
                if status == 206:
                    self.send_header("Content-Range", f"bytes {low}-{high}/{length}")
                self.end_headers()
                if not head:
                    try:
                        with f.open("rb") as source:
                            source.seek(low)
                            remaining = high - low + 1
                            while remaining:
                                chunk = source.read(min(65536, remaining))
                                if not chunk:
                                    break
                                self.wfile.write(chunk)
                                remaining -= len(chunk)
                    except (BrokenPipeError, ConnectionResetError):
                        # Navigating away can cancel an otherwise valid local media read.
                        pass

        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.server.daemon_threads = True
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.base = f"http://127.0.0.1:{self.server.server_port}"

    def __enter__(self):
        self.thread.start()
        return self

    def __exit__(self, *args):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=3)


def wait(predicate, label, timeout=15):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        try:
            val = predicate()
            if val:
                return val
        except (SmokeFailure, URLError):
            pass
        time.sleep(.15)
    raise SmokeFailure("timed out: " + label)


def version(executable):
    try:
        out = subprocess.check_output([executable, "--version"], text=True,
                                      stderr=subprocess.DEVNULL, timeout=10)
        match = re.search(r"\d+\.\d+\.\d+\.\d+", out)
        return match[0] if match else ""
    except (subprocess.SubprocessError, OSError):
        return ""


def browser_paths():
    chrome = shutil.which("google-chrome") or shutil.which("google-chrome-stable")
    driver = shutil.which("chromedriver")
    if not driver and os.environ.get("CHROMEWEBDRIVER"):
        p = Path(os.environ["CHROMEWEBDRIVER"])
        p = p / "chromedriver" if p.is_dir() else p
        if p.is_file():
            driver = str(p)
    require(chrome and driver, "runner does not provide official Chrome and ChromeDriver; browser QA not run")
    v1, v2 = version(chrome), version(driver)
    require(v1 and v2 and v1.split(".")[0] == v2.split(".")[0],
            "installed Chrome/ChromeDriver major versions do not match; browser QA blocked")
    print(f"Browser environment Chrome {v1}, ChromeDriver {v2}", flush=True)
    return chrome, driver


class Chrome:
    """Minimal official W3C WebDriver transport + vendor logs/CDP hooks."""

    def __init__(self, driver, chrome, profile: Path, mobile=False):
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        self.address = f"http://127.0.0.1:{port}"
        self.proc = subprocess.Popen([driver, f"--port={port}", "--allowed-ips=127.0.0.1"],
                                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        self.sid = None
        try:
            wait(lambda: self.request("GET", "/status").get("ready"),
                 "ChromeDriver launch", timeout=20)
            options = {"binary": chrome, "args": [
                "--headless=new", "--disable-dev-shm-usage",
                "--no-first-run", "--no-default-browser-check",
                "--disable-background-networking", "--disable-component-update",
                "--disable-sync", "--disable-default-apps",
                "--window-size=1280,900", f"--user-data-dir={profile}",
            ]}
            if mobile:
                options["mobileEmulation"] = {
                    "deviceMetrics": {"width": 390, "height": 844, "pixelRatio": 3,
                                      "mobile": True, "touch": True},
                    "clientHints": {"platform": "Android", "mobile": True},
                }
            session = self.request("POST", "/session", {"capabilities": {"alwaysMatch": {
                "browserName": "chrome", "pageLoadStrategy": "normal",
                "goog:chromeOptions": options,
                "goog:loggingPrefs": {"browser": "ALL", "performance": "ALL"},
            }}})
            self.sid = session["sessionId"]
            self.cmd("POST", "/timeouts", {"pageLoad": 30000, "script": 10000, "implicit": 0})
            # Safari/real devices are not in scope. Distinguish ChromeDriver's initial
            # browser-generated events from navigation to the verified player; neither
            # phase may issue real HTTP(S) requests outside the exact local origin.
            self.startup_performance = self.logs("performance")
            self.startup_browser = self.logs("browser")
            self.cdp("Page.addScriptToEvaluateOnNewDocument", {
                "source": """
Object.defineProperty(window,'__venusSmoke', {value:{csp:0,errors:0},configurable:false});
window.addEventListener('securitypolicyviolation',()=>window.__venusSmoke.csp++);
window.addEventListener('error',()=>window.__venusSmoke.errors++,true);
window.addEventListener('unhandledrejection',()=>window.__venusSmoke.errors++);
""",
            })
        except Exception:
            self.close()
            raise

    def request(self, method, route, payload=None):
        require(self.proc.poll() is None, "ChromeDriver stopped")
        data = json.dumps(payload).encode() if payload is not None else None
        req = Request(self.address + route, method=method, data=data,
                      headers={"Content-Type": "application/json;charset=UTF-8"} if data is not None else {})
        try:
            with HTTP.open(req, timeout=35) as response:
                value = json.loads(response.read()).get("value")
            if isinstance(value, dict) and value.get("error"):
                raise SmokeFailure("WebDriver returned an error")
            return value
        except (HTTPError, URLError, TimeoutError, ValueError) as e:
            # Never print WebDriver bodies, which may contain page text or profile paths.
            raise SmokeFailure("WebDriver transport/command failed") from None

    def cmd(self, method, endpoint, payload=None):
        require(self.sid is not None, "WebDriver session missing")
        return self.request(method, "/session/" + self.sid + endpoint, payload)

    def cdp(self, name, data):
        return self.cmd("POST", "/goog/cdp/execute", {"cmd": name, "params": data})

    def go(self, url):
        self.cmd("POST", "/url", {"url": url})

    def script(self, script, *args):
        return self.cmd("POST", "/execute/sync", {"script": script, "args": list(args)})

    def visible(self, selector):
        return self.script("""
return Array.from(document.querySelectorAll(arguments[0])).find(e=>{
 const r=e.getBoundingClientRect(),x=getComputedStyle(e);
 return !e.disabled && e.getAttribute('aria-disabled')!=='true' &&
        r.width>0 && r.height>0 && x.visibility!=='hidden' && x.display!=='none';
}) || null;""", selector)

    def click(self, selector, label):
        element = wait(lambda: self.visible(selector), label)
        self.cmd("POST", "/element/" + element[ELEMENT] + "/click", {})

    def logs(self, kind):
        # The W3C Selenium-compatible ChromeDriver spelling, with older ChromeDriver fallback.
        try:
            return self.cmd("POST", "/se/log", {"type": kind})
        except SmokeFailure:
            return self.cmd("POST", "/log", {"type": kind})

    def close(self):
        if self.sid:
            try:
                self.cmd("DELETE", "")
            except SmokeFailure:
                pass
            self.sid = None
        if self.proc.poll() is None:
            self.proc.terminate()
            try:
                self.proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                self.proc.kill()
                self.proc.wait(timeout=5)

    def __enter__(self):
        return self

    def __exit__(self, *args):
        self.close()


def state_info(driver, namespace):
    # Inspect only this synthetic session's namespaced progress and settings. Return no manuscript.
    return driver.script("""
const prefix=arguments[0];
const keys=Object.keys(window.localStorage);
const own=keys.filter(k=>k.startsWith(prefix));
const main=own.find(k=>/venus-event-.+-web375-[a-f0-9]{24}$/.test(k.slice(prefix.length)));
const prefs=own.find(k=>k.endsWith('-ui'));
let node=null,size=null;
try {if(main)node=JSON.parse(localStorage.getItem(main)).node || null;}catch{}
try {if(prefs)size=JSON.parse(localStorage.getItem(prefs)).size || null;}catch{}
return {node,size,own:own.length,foreign:keys.length-own.length};""", namespace)


def layout(driver, mobile):
    dimensions = driver.script("""
return {w:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,
        touch:navigator.maxTouchPoints,dpr:window.devicePixelRatio};""")
    if mobile:
        require(dimensions["w"] == 390 and dimensions["touch"] > 0 and dimensions["dpr"] == 3,
                "390px touch emulation not active")
    else:
        require(dimensions["w"] >= 1000, "desktop viewport too narrow")
    require(dimensions["scroll"] <= dimensions["w"] + 2, "document-level horizontal overflow")


CHROME_INTERNAL_SCHEMES = {"chrome", "chrome-untrusted", "devtools"}
LOCAL_NONNETWORK_SCHEMES = {"about", "data", "blob"}
SAFE_SCHEMES = CHROME_INTERNAL_SCHEMES | LOCAL_NONNETWORK_SCHEMES | {"http", "https", "file", "chrome-extension", "ws", "wss"}
SAFE_RESOURCE_TYPES = {"Document","Stylesheet","Image","Media","Font","Script","TextTrack","XHR","Fetch",
                       "Prefetch","EventSource","WebSocket","Manifest","SignedExchange","Ping","CSPViolationReport","Preflight","Other"}
SAFE_INITIATOR_TYPES = {"parser", "script", "preload", "SignedExchange", "preflight", "other"}


def _url(value):
    # Browser diagnostic data is untrusted. Do not expose malformed strings.
    try:
        return urlsplit(value or "")
    except (TypeError, ValueError):
        raise SmokeFailure("malformed URL in Chrome network evidence") from None


def _safe(value, choices):
    return value if value in choices else ("unknown" if value else "empty")


def _initiator_urls(initiator):
    # Chrome can attach a script stack; any HTTP/unknown context prevents
    # considering a pseudo-resource browser-generated rather than page-initiated.
    urls = []
    if isinstance(initiator.get("url"), str):
        urls.append(initiator["url"])
    stack = initiator.get("stack")
    depth = 0
    while isinstance(stack, dict) and depth < 16:
        for frame in stack.get("callFrames", []):
            if isinstance(frame.get("url"), str):
                urls.append(frame["url"])
        stack = stack.get("parent")
        depth += 1
    return urls


def network_scope(params, server_origin, phase):
    """Classify actual request evidence without disclosing URLs or page content.

    A Chrome pseudo-URL is a non-network resource only if its document and
    initiator are demonstrably browser-internal (or initial browser startup).
    Any HTTP(S) other than exactly the package origin remains a failure, even
    pre-navigation. WebSocket/file/unknown schemes are never added exceptions.
    """
    req = params.get("request", {})
    target = _url(req.get("url"))
    document = _url(params.get("documentURL"))
    initiator = params.get("initiator", {})
    if not isinstance(initiator, dict):
        initiator = {}
    init_type = initiator.get("type")
    detail = ("phase="+phase+" scheme="+_safe(target.scheme, SAFE_SCHEMES)+
              " resource="+_safe(params.get("type"), SAFE_RESOURCE_TYPES)+
              " document="+_safe(document.scheme, SAFE_SCHEMES)+
              " initiator="+_safe(init_type, SAFE_INITIATOR_TYPES))
    if target.scheme == "data":
        # Data URLs carry bytes in the URL; no host or socket is contacted.
        return "local-nonnetwork", target, detail
    if target.scheme == "about":
        return ("local-nonnetwork" if target.path in ("blank","srcdoc") else "unsupported-about-resource"), target, detail
    if target.scheme == "blob":
        # A blob is local, but require the actual creator origin to be this package
        # rather than accepting an opaque/foreign blob as part of the player.
        creator = _url(target.path)
        if creator.scheme == "http" and f"{creator.scheme}://{creator.netloc}" == server_origin:
            return "local-nonnetwork", target, detail
        return "foreign-or-opaque-blob-origin", target, detail
    if target.scheme == "http" and f"{target.scheme}://{target.netloc}" == server_origin:
        return "verified-origin", target, detail
    if target.scheme in ("http", "https"):
        hostname = target.hostname or ""
        kind = "wrong-loopback-origin" if hostname in ("127.0.0.1", "localhost", "::1") else "external-http"
        return kind, target, detail
    if target.scheme in CHROME_INTERNAL_SCHEMES:
        contexts = [_url(x).scheme for x in _initiator_urls(initiator)]
        internal_document = document.scheme in CHROME_INTERNAL_SCHEMES
        blank_start = phase == "startup" and document.scheme in ("", "about") and init_type in (None,"other")
        internal_initiator = all(s in CHROME_INTERNAL_SCHEMES or s in ("", "about") for s in contexts)
        if (internal_document or blank_start) and internal_initiator and req.get("method") in ("GET","HEAD"):
            return "chrome-nonnetwork", target, detail
        return "page-associated-chrome-resource", target, detail
    return "unsupported-scheme", target, detail


def verify_network(entries, server_origin, allowed_paths, phase):
    require(isinstance(entries, list), "no network performance log")
    count, internal = 0, 0
    for entry in entries:
        try:
            event = json.loads(entry["message"])["message"]
        except (KeyError, TypeError, ValueError):
            raise SmokeFailure("malformed Chrome network evidence") from None
        method = event.get("method")
        params = event.get("params", {})
        if method == "Network.requestWillBeSent":
            scope, target, detail = network_scope(params, server_origin, phase)
            if scope == "local-nonnetwork":
                continue
            if scope == "chrome-nonnetwork":
                internal += 1
                continue
            require(scope == "verified-origin", "network scope rejected ("+scope+"; "+detail+")")
            req = params["request"]
            require(req.get("method") in ("GET", "HEAD"), "page attempted network write ("+detail+")")
            require(not target.query and target.path.lstrip("/") in allowed_paths,
                    "page requested path outside verified package ("+detail+")")
            count += 1
        elif method == "Network.responseReceived":
            response = params.get("response", {})
            target = _url(response.get("url"))
            if target.scheme in ("http", "https"):
                require(target.scheme=="http" and f"{target.scheme}://{target.netloc}"==server_origin,
                        "non-package HTTP response in "+phase)
                require(response.get("status", 500) < 400, "static player resource failed in "+phase)
        elif method == "Network.loadingFailed":
            require(not params.get("blockedReason"), "blocked network request in "+phase)
    return count, internal


def verify_logs(driver, server_origin, allowed_paths):
    counters = driver.script("return window.__venusSmoke || null")
    require(counters and counters["csp"] == 0 and counters["errors"] == 0,
            "page emitted a CSP violation/resource/JavaScript error")
    browser = driver.startup_browser + driver.logs("browser")
    require(isinstance(browser, list), "no browser diagnostic log")
    bad = [entry for entry in browser if entry.get("level") == "SEVERE"
           or "content security policy" in str(entry.get("message", "")).lower()]
    require(not bad, "browser diagnostic errors or CSP warnings")
    _, startup_internal = verify_network(driver.startup_performance, server_origin, allowed_paths, "startup")
    count, page_internal = verify_network(driver.logs("performance"), server_origin, allowed_paths, "player")
    require(count > 0, "no actual page requests captured")
    if startup_internal or page_internal:
        print("Classified Chrome browser-internal non-network events: "+
              f"startup={startup_internal}, player-phase={page_internal}", flush=True)

def play_and_reopen(driver_path, chrome, server, manifest, profile, mobile):
    url = server.base + "/index.html"
    namespace = manifest["saveNamespace"]
    paths = set(server.files) | {"favicon.ico"}
    with Chrome(driver_path, chrome, profile, mobile) as browser:
        browser.go(url)
        wait(lambda: browser.visible('button[data-action="new"]'), "visible title start")
        layout(browser, mobile)
        require(state_info(browser, namespace)["own"] == 0, "test profile unexpectedly contains progress")
        browser.click('button[data-modal="settings"]', "open reading settings")
        browser.click('button[data-size="23"]', "select 23px")
        wait(lambda: browser.script('''
const b=document.querySelector('button[data-size="23"]'),sample=document.querySelector('.modal .sample');
return !!(b&&sample&&b.getAttribute('aria-pressed')==='true'&&getComputedStyle(sample).fontSize==='23px');'''),
             "23px reading preference")
        browser.click('.modal button[data-action="close"]', "close settings")
        browser.click('button[data-action="new"]', "start private game")
        wait(lambda: browser.visible(".story .dialog .narrative"), "visible prologue narrative")
        wait(lambda: state_info(browser, namespace)["node"] == "fire337", "actual starting progress")
        require(browser.script("""
const el=document.querySelector('.story .dialog .narrative');
return !!(el&&el.innerText.trim().length>0&&getComputedStyle(el).fontSize==='23px');"""),
                "prologue text/23px reading not visible")
        layout(browser, mobile)
        browser.click("button[data-choice]", "first visible prologue choice")
        progress = wait(lambda: (lambda s: s if s["node"] == "bowl337" and s["size"] == 23 else None)
                        (state_info(browser, namespace)), "progress saved after actual choice")
        require(progress["own"] >= 2 and progress["foreign"] == 0,
                "browser save escaped the private namespace")
        verify_logs(browser, server.base, paths)

    # WebDriver closes this Chrome session, then a fresh session reopens the same
    # temporary profile and origin. This is real persistence, not an in-memory stub.
    with Chrome(driver_path, chrome, profile, mobile) as reopened:
        reopened.go(url)
        wait(lambda: reopened.visible('button[data-action="continue"]'), "continue visible after reopening browser")
        persisted = state_info(reopened, namespace)
        require(persisted["node"] == "bowl337" and persisted["size"] == 23 and persisted["foreign"] == 0,
                "progress or preference did not persist after reopening browser")
        reopened.click('button[data-action="continue"]', "continue saved prologue")
        wait(lambda: reopened.visible(".story .dialog .narrative"), "continued narrative is visible")
        require(reopened.script("""
const el=document.querySelector('.story .dialog .narrative');
return !!(el&&el.innerText.trim().length>0&&getComputedStyle(el).fontSize==='23px');"""),
                "23px narrative not preserved after reopen")
        layout(reopened, mobile)
        verify_logs(reopened, server.base, paths)
    print("PASS actual Chrome "+("390px mobile emulation" if mobile else "desktop")+
          ": visible start/prologue choice, 23px, reopened localStorage, static-only requests/CSP", flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--package", required=True, type=Path)
    args = parser.parse_args()
    require(os.environ.get("GITHUB_ACTIONS") == "true" and os.environ.get("RUNNER_TEMP"),
            "hosted-runner-only browser test; local browser policy is not bypassed")
    runner = Path(os.environ["RUNNER_TEMP"]).resolve(strict=True)
    root = args.package.resolve(strict=True)
    require(root.parent == runner and not args.package.is_symlink(),
            "private package must be the exact RUNNER_TEMP output")
    manifest, files = verify_package(root)
    chrome, driver = browser_paths()
    with tempfile.TemporaryDirectory(prefix="venus-webqa-", dir=runner) as temporary:
        with PlayerServer(files) as server:
            play_and_reopen(driver, chrome, server, manifest, Path(temporary) / "desktop", False)
            play_and_reopen(driver, chrome, server, manifest, Path(temporary) / "mobile", True)
            require(server.records and all(method in ("GET", "HEAD") and allowed and status in (200, 204, 206)
                                           for method, allowed, status in server.records),
                    "static server observed unknown path/write/resource failure")
    # All profile/server state is disposable. Verify package itself was not modified.
    verify_package(root)
    print("PASS verified private package unchanged; no real-phone or Windows native claim", flush=True)


if __name__ == "__main__":
    try:
        main()
    except SmokeFailure as e:
        print("FAIL browser smoke: " + str(e), flush=True)
        raise SystemExit(1)
    except Exception as e:
        # Never leak untrusted page text, request URLs or test profile path through exception bodies.
        print("FAIL browser smoke infrastructure: " + type(e).__name__, flush=True)
        raise SystemExit(1)
