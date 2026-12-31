# 已交付的私人 ZIP：直接開啟 file:// 與存檔驗證

此獨立檢查只重驗實際交付給總監的原始 GitHub Actions ZIP，不重建、不替換、不重新發布。舊的 HTTP loopback browser QA 與此 `file://` 測試是不同結果。

- Artifact: `18330347836`，run `52967187231`，來源 commit `f1252ef72468f82e7a06b28d107f4d0b04b460e0`
- 實際 archive SHA-256: `8054710671af29718448d0972d4510fa528930f7eeb0c5c8600a119c21eaeb12`
- 107 個安全白名單實際檔案，106 個 manifest file entries（另有 manifest 本身），117 個原始執行期素材 ID。
- GitHub 原始 artifact 有期限（metadata 顯示 2027-01-07 UTC 到期）。若已過期、ID、SHA 或存取不符，檢查失敗，不改用新 ZIP 或假裝已驗證。

`web-file-qa.yml` 在私人候選分支的 Windows-2025 hosted runner 以最小 `actions: read` / `contents: read` 取用指定 artifact。[GitHub 官方 REST artifact 下載](https://docs.github.com/en/rest/actions/artifacts?apiVersion=2022-11-28#download-an-artifact) 的 token 僅用於固定 API 的 Authorization header；短效下載位置不記錄且不轉送 token，下載 bytes 必須精確匹配。解壓拒絕路徑和檔名衝突、symlink、加密、超出已核准清單的任何檔案，逐檔核對 SHA。禁止產生或公開任何測試 artifact。

實際 Windows Chrome + ChromeDriver 使用同一個新 profile、同一個精確的直接 `file:///.../index.html`，沒有使用 HTTP 伺服器或額外放寬 file security 設定。操作真正的可見開始、序章、選項、23px 閱讀偏好；關閉、重新啟動 Chrome 後驗證 Continue 與 localStorage。以 CDP 阻擋 HTTP(S)/網路 transport，拒絕未核准的原始檔路徑、真實網路行為、CSP 違規或頁面錯誤。僅記錄驗證 marker，不記錄故事文字、瀏覽器 profile、網路網址或憑證。

**靜態 ZIP SHA 驗證通過不代表直接 file:// 存檔已通過。** 只有實際 Windows runner 的此 marker 才能作該次驗證結論：

```text
PASS exact ZIP FILE MODE actual Chrome: same file URL/profile reopened progress and 23px localStorage; no nonlocal requests or CSP errors
```

此測試不保證其他瀏覽器、瀏覽器 profile、檔案路徑或之後的版本都能使用 file-mode localStorage；不宣告正式發行。

## 如直接開啟不能保存進度，改用私人本機 loopback

不需重做 ZIP，也不要把整個倉庫公開。完整解壓玩家 ZIP 到獨立資料夾，開啟該資料夾的 PowerShell。若已安裝 Python 3，固定使用：

```powershell
py -3 -m http.server 8765 --bind 127.0.0.1 --directory .
```

如果環境使用 `python` 指令，可改為：

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory .
```

瀏覽器開啟 `http://127.0.0.1:8765/index.html`。請讓 PowerShell 保持執行，離開遊戲後可以按 Ctrl+C 停止。後續請固定同一個位址、port 和一般瀏覽器 profile；不用無痕視窗。loopback 只能由本機連入，且伺服器根目錄必須是**已解壓播放器資料夾**（裡面有 index.html / release-manifest.json / Assets），不可指向作者倉庫、使用者 Home 或整顆磁碟。請勿公網部署或外部分享。

這是既有 HTTP 靜態播放器模式的本機啟動方式，不是新 Windows 原生版。原有 file:// 與 HTTP localStorage 屬於不同 origin，切換時不會自動遷移既有 file-mode 進度；請不要刪除已有瀏覽器資料。
