#!/usr/bin/env python3
"""Exact private delivered ZIP integrity + independent actual Chrome FILE-mode QA.

No rebuild, local CUA bypass, hosting, external page networking, uploads,
screenshots, raw logs, or replacement artifact. Browser execution only in the
authorized candidate GitHub Actions runner. Static ZIP inspection can run locally.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import stat
import subprocess
import tempfile
from urllib.error import HTTPError
from urllib.parse import unquote, urlsplit
from urllib.request import Request, HTTPRedirectHandler, build_opener
import zipfile

from smoke_private_player import (
    Chrome, SmokeFailure, require, verify_package, FILE_PATTERN, wait, version,
    state_info, layout, browser_paths, network_scope, _url,
)

REPO = "lunagreen705/Venus-Dream"
BRANCH = "candidate/venus-375-polish"
RUN = 52967187231
ARTIFACT = 18330347836
HEAD = "f1252ef72468f82e7a06b28d107f4d0b04b460e0"
ARTIFACT_NAME = "venus-375-web-internal-candidate-" + HEAD + "-attempt-1"
ZIP_SHA = "8054710671af29718448d0972d4510fa528930f7eeb0c5c8600a119c21eaeb12"
ZIP_BYTES = 42659027
UNPACKED_BYTES = 42644901
MANIFEST_SHA = "f527314e79f5c422c1dd98d0e3391d3d4e1f2cd26e3084d3447cb7c8ff587424"
HTML_SHA = "baa3ee604d39ffe083b9cc7c155706184ecb620ec3c527029feb11d9e18579ff"
NAMESPACE = "venus-private-web-v1:tideStudio:web375-02d8d9600c816b80be9a55af:"
FILE_COUNT = 107
API = "https://api.github.com/repos/" + REPO + "/actions/artifacts/" + str(ARTIFACT)

class NoRedirect(HTTPRedirectHandler):
    # Never forward a GitHub token to redirect targets; explicitly follow the
    # short-lived official storage URL without any Authorization header.
    def redirect_request(self, *args, **kwargs):
        return None


def runner_root():
    require(os.environ.get("GITHUB_ACTIONS") == "true"
            and os.environ.get("GITHUB_REPOSITORY") == REPO
            and os.environ.get("GITHUB_REF") == "refs/heads/" + BRANCH
            and os.environ.get("RUNNER_TEMP"),
            "authorized candidate hosted runner required; no local browser bypass")
    return Path(os.environ["RUNNER_TEMP"]).resolve(strict=True)


def sha_file(f: Path):
    h = hashlib.sha256()
    with f.open("rb") as stream:
        for b in iter(lambda: stream.read(1024*1024), b""):
            h.update(b)
    return h.hexdigest()


def verify_zip_identity(f: Path):
    require(f.is_file() and not f.is_symlink() and f.stat().st_size == ZIP_BYTES
            and sha_file(f) == ZIP_SHA, "exact delivered ZIP bytes or SHA-256 differs")


def verify_metadata(m):
    r = m.get("workflow_run", {})
    require(m.get("id") == ARTIFACT and m.get("name") == ARTIFACT_NAME
            and m.get("digest") == "sha256:" + ZIP_SHA
            and m.get("size_in_bytes") == ZIP_BYTES
            and m.get("expired") is False
            and r.get("id") == RUN and r.get("head_branch") == BRANCH
            and r.get("head_sha") == HEAD
            and r.get("repository_id") == 1513891088
            and r.get("head_repository_id") == 1513891088,
            "pinned private artifact metadata expired or differs")


def download_exact(out: Path):
    root = runner_root()
    require(out.parent.resolve(strict=True) == root and out.name == "venus-exact-player.zip"
            and not out.exists() and not out.is_symlink(), "unexpected new runner ZIP path")
    token = os.environ.get("GH_TOKEN")
    require(token, "missing read-only GitHub Actions artifact token")
    headers = {"Accept": "application/vnd.github+json",
               "Authorization": "Bearer " + token, "X-GitHub-Api-Version": "2022-11-28",
               "User-Agent": "Venus-private-artifact-file-QA"}
    opener = build_opener(NoRedirect())
    with opener.open(Request(API, headers=headers), timeout=30) as response:
        require(response.status == 200, "artifact metadata request failed")
        metadata = json.loads(response.read(1024*1024))
    verify_metadata(metadata)
    try:
        with opener.open(Request(API + "/zip", headers=headers), timeout=30):
            raise SmokeFailure("expected official artifact redirect not returned")
    except HTTPError as e:
        require(e.code == 302, "artifact ZIP endpoint did not provide approved redirect")
        location = e.headers.get("Location")
        e.close()
    # API-provided signed storage location is sensitive. Never print or write
    # it, pass the token, or permit non-HTTPS / unrecognized storage.
    target = urlsplit(location or "")
    host = target.hostname or ""
    require(target.scheme == "https" and not target.username and not target.password
            and target.port in (None, 443)
            and (host.endswith(".blob.core.windows.net")
                 or host.endswith(".actions.githubusercontent.com")),
            "unrecognized official artifact storage redirect")
    created = False
    try:
        with opener.open(Request(location, headers={"User-Agent": "Venus-private-artifact-file-QA"}), timeout=60) as response:
            require(response.status == 200, "signed artifact storage download failed")
            with out.open("xb") as f:
                created = True
                count = 0
                h = hashlib.sha256()
                while chunk := response.read(1024*1024):
                    count += len(chunk)
                    require(count <= ZIP_BYTES, "download exceeds pinned ZIP size")
                    h.update(chunk)
                    f.write(chunk)
                require(count == ZIP_BYTES and h.hexdigest() == ZIP_SHA,
                        "downloaded ZIP differs from user-delivered artifact")
    except Exception:
        if created:
            out.unlink(missing_ok=True)
        raise
    verify_zip_identity(out)
    print("PASS exact private GitHub artifact 18330347836 / run 52967187231: metadata and delivered ZIP SHA-256", flush=True)


def archive_manifest(z: zipfile.ZipFile):
    infos = z.infolist()
    require(len(infos) == FILE_COUNT and sum(i.file_size for i in infos) == UNPACKED_BYTES,
            "unexpected ZIP member count or unpacked byte total")
    entries = {}
    folded = set()
    for info in infos:
        rel = info.filename
        require((rel == "release-manifest.json" or FILE_PATTERN.fullmatch(rel))
                and rel not in entries and rel.casefold() not in folded,
                "invalid, unexpected, duplicate, or case-colliding ZIP path")
        require(not info.is_dir() and stat.S_ISREG(info.external_attr >> 16)
                and info.compress_type == zipfile.ZIP_STORED and not info.flag_bits & 1
                and info.file_size == info.compress_size,
                "ZIP member not a regular unencrypted expected file")
        entries[rel] = info
        folded.add(rel.casefold())
    require("release-manifest.json" in entries, "missing pinned release manifest")
    raw = z.read(entries["release-manifest.json"])
    require(hashlib.sha256(raw).hexdigest() == MANIFEST_SHA, "release manifest SHA-256 differs")
    m = json.loads(raw)
    require(m.get("classification") == "internal-candidate-only"
            and m.get("externalShareAllowed") is False and m.get("formalReleaseApproved") is False
            and m.get("saveNamespace") == NAMESPACE,
            "not the exact independently namespaced private player artifact")
    require(len(m["assets"]) == 117
            and all(a.get("usage") in ("runtime-existing", "runtime-candidate") for a in m["assets"]),
            "unexpected private runtime asset inventory")
    rows = {}
    for row in m["files"]:
        rel = row.get("path")
        require(isinstance(rel, str) and FILE_PATTERN.fullmatch(rel) and rel not in rows
                and rel in entries and row.get("bytes") == entries[rel].file_size
                and re.fullmatch(r"[0-9a-f]{64}", row.get("sha256", "")),
                "ZIP path/bytes differs from exact manifest")
        rows[rel] = row
    require(len(rows) == 106 and set(entries) == set(rows) | {"release-manifest.json"}
            and rows["index.html"]["sha256"] == HTML_SHA,
            "exact manifest/file inventory or index SHA differs")
    return m, entries, rows


def verify_and_extract(archive: Path, root: Path, extract=False):
    verify_zip_identity(archive)
    require(root.name == "venus-player-web", "unexpected extracted player root name")
    if extract:
        require(not root.exists() and not root.is_symlink()
                and root.parent.is_dir() and not root.parent.is_symlink(),
                "extracted player root must be a fresh directory")
        root.mkdir()
    try:
        with zipfile.ZipFile(archive, "r") as z:
            m, entries, rows = archive_manifest(z)
            for rel, info in entries.items():
                expected = MANIFEST_SHA if rel == "release-manifest.json" else rows[rel]["sha256"]
                h = hashlib.sha256()
                count = 0
                f = root.joinpath(*PurePosixPath(rel).parts)
                if extract:
                    f.parent.mkdir(parents=True, exist_ok=True)
                with z.open(info) as source:
                    # Bounded stream and ZIP CRC verification; never extractall.
                    with (f.open("xb") if extract else open(os.devnull, "wb")) as out:
                        while b := source.read(1024*1024):
                            count += len(b)
                            require(count <= info.file_size, "ZIP member exceeds pinned bytes")
                            h.update(b)
                            out.write(b)
                require(count == info.file_size and h.hexdigest() == expected,
                        "ZIP member digest differs")
        verify_zip_identity(archive)
        actual_manifest, files = verify_package(root)
        require(actual_manifest == m and len(files) == FILE_COUNT
                and sha_file(root / "release-manifest.json") == MANIFEST_SHA,
                "extracted player differs from exact ZIP")
        return actual_manifest, files
    except Exception:
        if extract:
            shutil.rmtree(root)
        raise


def installed_chrome():
    if os.name != "nt":
        return browser_paths()
    choices = [shutil.which("chrome.exe")]
    for key in ("ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA"):
        if os.environ.get(key):
            choices.append(str(Path(os.environ[key]) / "Google/Chrome/Application/chrome.exe"))
    chrome = next((p for p in choices if p and Path(p).is_file()), None)
    driver = shutil.which("chromedriver.exe")
    if not driver and os.environ.get("CHROMEWEBDRIVER"):
        p = Path(os.environ["CHROMEWEBDRIVER"])
        p = p / "chromedriver.exe" if p.is_dir() else p
        if p.is_file():
            driver = str(p)
    require(chrome and driver, "official Windows Chrome/ChromeDriver not present on hosted runner")
    # Windows Chrome is a GUI binary: use installed PE version resource
    # rather than invoking chrome.exe --version and risking a GUI session.
    env = dict(os.environ, VENUS_CHROME_BINARY=chrome)
    result = subprocess.run(["powershell.exe", "-NoProfile", "-NonInteractive", "-Command",
                             "(Get-Item -LiteralPath $env:VENUS_CHROME_BINARY).VersionInfo.ProductVersion"],
                            env=env, capture_output=True, text=True, timeout=15)
    match = re.search(r"\d+\.\d+\.\d+\.\d+", result.stdout)
    v1 = match[0] if result.returncode == 0 and match else ""
    v2 = version(driver)
    require(v1 and v2 and v1.split(".")[0] == v2.split(".")[0],
            "official hosted Windows Chrome/ChromeDriver versions do not match")
    print(f"Browser environment Windows Chrome {v1}, ChromeDriver {v2}", flush=True)
    return chrome, driver


def file_key(value):
    parsed = _url(value)
    require(parsed.scheme == "file" and not parsed.netloc and not parsed.query and not parsed.fragment,
            "noncanonical local file URL in browser evidence")
    decoded = unquote(parsed.path, errors="strict")
    return decoded.casefold() if os.name == "nt" else decoded


def confirm_file_page(browser, url):
    current = browser.script("return {protocol: location.protocol, href: location.href};")
    require(current["protocol"] == "file:" and file_key(current["href"]) == file_key(url),
            "direct file mode URL not observed")


def block_page_network(browser):
    # Authorized disposable GitHub Actions browser, not the local desktop
    # browser. Retain normal file security policy: no insecure flags.
    browser.cdp("Network.enable", {})
    browser.cdp("Network.setBlockedURLs", {"urls": ["http://*", "https://*", "ws://*", "wss://*", "ftp://*"]})


def verify_file_network(entries, approved, index, phase):
    require(isinstance(entries, list), "missing Chrome file-mode network evidence")
    file_count, document_count = 0, 0
    for entry in entries:
        try:
            event = json.loads(entry["message"])["message"]
        except (KeyError, TypeError, ValueError):
            raise SmokeFailure("malformed Chrome file-mode network evidence") from None
        method = event.get("method")
        params = event.get("params", {})
        if method == "Network.requestWillBeSent":
            request = params.get("request", {})
            target = _url(request.get("url"))
            if target.scheme == "file":
                require(file_key(request["url"]) in approved
                        and request.get("method") in ("GET", "HEAD"),
                        "browser attempted non-allowlisted file or file write")
                file_count += 1
                if file_key(request["url"]) == index and params.get("type") == "Document":
                    document_count += 1
            else:
                scope, _, detail = network_scope(params, "", phase)
                # Existing strict Chrome pseudo-resource classifier: data/about
                # or browser-generated chrome internals only. Opaque blobs,
                # extension schemes and ALL HTTP(S)/WS/unknown are rejected.
                require(scope in ("local-nonnetwork", "chrome-nonnetwork"),
                        "direct-file nonlocal request rejected (" + scope + "; " + detail + ")")
        elif method == "Network.responseReceived":
            response = params.get("response", {})
            target = _url(response.get("url"))
            if target.scheme == "file":
                require(file_key(response["url"]) in approved and response.get("status", 500) < 400,
                        "direct-file response outside approved path or failed")
            elif target.scheme in ("http", "https", "ws", "wss", "ftp"):
                raise SmokeFailure("nonlocal network response in direct-file mode")
        elif method == "Network.loadingFailed":
            require(not params.get("blockedReason")
                    and (params.get("canceled") or params.get("errorText") == "net::ERR_ABORTED"),
                    "direct-file resource loading failed or page attempted blocked network")
        elif isinstance(method, str) and (method.startswith("Network.webSocket")
                                         or method.startswith("Network.webTransport")
                                         or method.startswith("Network.directTCP")
                                         or method.startswith("Network.directUDP")):
            raise SmokeFailure("socket/transport opened by direct-file page")
    return file_count, document_count


def verify_file_logs(browser, approved, index):
    counters = browser.script("return window.__venusSmoke || null")
    require(counters and counters["csp"] == 0 and counters["errors"] == 0,
            "direct-file CSP, resource, or JavaScript error")
    bad = browser.startup_browser + browser.logs("browser")
    require(not any(x.get("level") == "SEVERE"
                    or "content security policy" in str(x.get("message", "")).lower() for x in bad),
            "direct-file Chrome diagnostic error or CSP warning")
    verify_file_network(browser.startup_performance, approved, index, "startup")
    count, documents = verify_file_network(browser.logs("performance"), approved, index, "player")
    require(count > 0 and documents > 0, "no actual approved file document request captured")


def storage_available(browser):
    available = browser.script("""
try {return typeof window.localStorage.length==='number';}catch(e) {return false;}
""")
    require(available, "actual file URL localStorage unavailable; use private loopback launch")


def play_file_and_reopen(files, manifest, chrome, driver, profile):
    url = files["index.html"].resolve(strict=True).as_uri()
    index = file_key(url)
    approved = {file_key(f.resolve(strict=True).as_uri()) for f in files.values()}
    namespace = manifest["saveNamespace"]
    with Chrome(driver, chrome, profile, False) as browser:
        block_page_network(browser)
        browser.go(url)
        confirm_file_page(browser, url)
        wait(lambda: browser.visible('button[data-action="new"]'), "direct-file visible title start")
        layout(browser, False)
        storage_available(browser)
        require(state_info(browser, namespace)["own"] == 0, "test profile not initially empty")
        browser.click('button[data-modal="settings"]', "direct-file reading settings")
        browser.click('button[data-size="23"]', "direct-file 23px preference")
        browser.click('.modal button[data-action="close"]', "close settings")
        browser.click('button[data-action="new"]', "start exact private ZIP")
        wait(lambda: browser.visible(".story .dialog .narrative"), "direct-file visible prologue")
        wait(lambda: state_info(browser, namespace)["node"] == "fire337", "direct-file initial persisted state")
        require(browser.script("""
const el=document.querySelector('.story .dialog .narrative');
return !!(el&&el.innerText.trim().length>0&&getComputedStyle(el).fontSize==='23px');
"""), "direct-file narrative or 23px preference not visible")
        browser.click("button[data-choice]", "first actual direct-file prologue choice")
        progress = wait(lambda: (lambda s: s if s["node"] == "bowl337" and s["size"] == 23 else None)
                        (state_info(browser, namespace)), "direct-file progress persisted after real choice")
        require(progress["own"] >= 2 and progress["foreign"] == 0,
                "file-mode save escaped private namespace")
        confirm_file_page(browser, url)
        verify_file_logs(browser, approved, index)
        print("PASS exact ZIP direct-file Chrome visible start/prologue choice and localStorage write", flush=True)
    # Fresh Chrome process, same profile AND same exact extracted file URL.
    with Chrome(driver, chrome, profile, False) as browser:
        block_page_network(browser)
        browser.go(url)
        confirm_file_page(browser, url)
        wait(lambda: browser.visible('button[data-action="continue"]'), "continue after closing/reopening actual file")
        storage_available(browser)
        persisted = state_info(browser, namespace)
        require(persisted["node"] == "bowl337" and persisted["size"] == 23
                and persisted["foreign"] == 0,
                "file-mode progress/preferences not persistent after browser reopen; use loopback")
        browser.click('button[data-action="continue"]', "continue direct-file saved progress")
        wait(lambda: browser.visible(".story .dialog .narrative"), "continued direct-file narrative visible")
        require(browser.script("""
const el=document.querySelector('.story .dialog .narrative');
return !!(el&&el.innerText.trim().length>0&&getComputedStyle(el).fontSize==='23px');
"""), "reopened direct-file narrative or preference differs")
        confirm_file_page(browser, url)
        layout(browser, False)
        verify_file_logs(browser, approved, index)
    print("PASS exact ZIP FILE MODE actual Chrome: same file URL/profile reopened progress and 23px localStorage; no nonlocal requests or CSP errors", flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("phase", choices=("download", "extract", "browser"))
    parser.add_argument("--zip", required=True, type=Path)
    parser.add_argument("--package", type=Path)
    args = parser.parse_args()
    if args.phase == "download":
        require(args.package is None, "download phase does not use package folder")
        download_exact(args.zip)
        return
    require(args.package is not None, "exact package path required")
    if args.phase == "extract":
        verify_and_extract(args.zip, args.package, extract=True)
        print("PASS exact ZIP and manifest SHA-256: 107 allowlisted extracted files; no browser claim", flush=True)
        return
    runner = runner_root()
    require(not os.environ.get("GH_TOKEN") and not os.environ.get("GITHUB_TOKEN"),
            "artifact token must not enter browser test process")
    require(args.zip.parent.resolve(strict=True) == runner and args.zip.name == "venus-exact-player.zip"
            and args.package.parent.resolve(strict=True) == runner
            and args.package.name == "venus-player-web" and not args.package.is_symlink(),
            "browser test must use exact verified disposable runner package")
    manifest, files = verify_and_extract(args.zip, args.package)
    chrome, driver = installed_chrome()
    with tempfile.TemporaryDirectory(prefix="venus-exact-fileqa-", dir=runner) as temporary:
        play_file_and_reopen(files, manifest, chrome, driver, Path(temporary) / "profile")
    verify_and_extract(args.zip, args.package)
    print("PASS exact delivered private ZIP unchanged; direct file mode is distinct from HTTP QA, not a guarantee for other browsers/profiles/paths", flush=True)


if __name__ == "__main__":
    try:
        main()
    except SmokeFailure as e:
        print("FAIL exact ZIP direct-file QA: " + str(e), flush=True)
        raise SystemExit(1)
    except Exception as e:
        # Never reveal raw URL, signed storage redirect, token, file payload,
        # browser log, profile path, or exception body.
        print("FAIL exact ZIP direct-file QA infrastructure: " + type(e).__name__, flush=True)
        raise SystemExit(1)
