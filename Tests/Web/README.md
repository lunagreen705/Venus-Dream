# Private player browser smoke

This separate candidate-only workflow builds and verifies its own complete static package and runs real Chrome. It never uploads that package or modifies the separate 30-suite regression/artifact gate.

```sh
python Tests/Web/smoke_private_player.py --package "$RUNNER_TEMP/venus-player-web"
```

The GitHub Actions Ubuntu 24.04 runner includes official Chrome and ChromeDriver. The test checks the actual executable versions and matching major version before running; it uses Python's standard library and W3C WebDriver commands, with ChromeDriver's documented mobile emulation and performance logs. There is no npm/Python dependency download, no change to repository dependencies, and no attempt to use the blocked local browser interface. If the runner lacks compatible browser binaries, this separate browser workflow fails explicitly and does not declare untested behavior passed. The existing candidate regression/artifact workflow and prior artifacts are unaffected.

- [Official runner image software inventory](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md)
- [W3C WebDriver](https://w3c.github.io/webdriver/)
- [ChromeDriver mobile emulation](https://developer.chrome.com/docs/chromedriver/mobile-emulation)
- [ChromeDriver performance log](https://developer.chrome.com/docs/chromedriver/logging/performance-log)

The test first independently checks the exact package file list and hashes. The HTTP server binds only `127.0.0.1` on an ephemeral port, serves only manifest-listed static files, refuses writes, and never exposes the development checkout. Separate disposable Chrome profiles exercise a desktop viewport and a 390px touch-emulated viewport. Both verify the visible start, actual prologue choice, 23px reading preference, persisted progress after reopening Chrome, no horizontal document overflow, no unexpected URL/HTTP method or CSP/JavaScript/resource error observed, and no change to packaged files.

Only sanitized pass/fail markers and executable versions appear in CI output; no screenshots, raw browser console/network logs, browser profiles, author records or sample saves are uploaded. This is real desktop Chrome with mobile emulation, **not a physical phone or Windows/Godot native test**, and it only covers the selected opening/reading/save path. The separate existing short-retention private player artifact remains internal-only (repository readers have access); it is not an external tester or formal release authorization.
