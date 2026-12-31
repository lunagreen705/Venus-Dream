# G2b Windows 私人文字預覽（不是正式發行）

這個目錄是獨立 staging 模板，**不是可直接匯出的原始 Godot 專案**。原本的 G1/G2 開發專案與作者資料仍保留原狀；不應從整個私人倉庫或 `Ports/Godot/` 原地匯出玩家版。

## 範圍

- 使用已驗收 G2b 序章、公會登記、免費地點移動、有限事件、經濟等原生文字 UI。遊玩深度仍受原本主機的已驗證操作、拒絕條件限制。
- 無圖像、聲音、影片、存檔、戰鬥主機、旅途、作者編輯工具或完整原生遊戲。117 個原始執行期素材逐一核對 SHA，但不複製任何媒體 bytes。
- 自成 `user://` 命名空間 `Venus-Dream-G2b-Text-Preview-<投影指紋前16位>`，不讀取舊 G1、G2 或 JS 存檔；預覽不寫入遊戲存檔。
- 只有 `res://data/venus-player.json` 及兩個清理後資料 manifest，明確以投影 SHA 驗證，拒絕 `--snapshot` 外部資料載入。作者版原始 `App/venus.json`、原稿、測試 fixture、來源文件、媒體、Git 及秘密一律不在 stage。原生投影與完整原始 snapshot 維持不同指紋。
- 目前白名單鎖定已實際證明的 G2b runtime/UI 原始程式 bytes。G2c/存檔/新素材或視覺 stage 不假設已支援，需另經驗證及審核。

## 先驗收再 staging

在完整、來源固定、私人 checkout，先執行原有 JS 測試與 G1/G2 native tests，生成清理後三個檔案：

```bash
node Source/exportGodotPlayer.cjs --out "$PROJECTION" --mode internal-candidate
```

以原有實際 JS oracle 執行 `Ports/Godot/tests/check_player_projection.gd`，生成不在 checkout 的 `CORE_PROOF`；再以相同原始資料及投影指紋驗證現有 G2b actual native host：

```bash
node Source/checkGodotPlayerHosts.cjs "$REPO" "$REPO/Ports/Godot" "$PROJECTION" "$CORE_PROOF" "$CORE_SHA" "$HOST_PROOF" "$GODOT"
```

使用兩個各自獨立的實際驗證證據 SHA（`CORE_SHA`, `HOST_SHA`）執行。所有輸出位置必須是新目錄／新檔案，且在原 checkout 外。請勿以未驗證 hash 或改寫的 JS fixture 掩蓋差異。

```bash
node Source/stageGodotPreview.cjs \
  --repo "$REPO" --runtime-root "$REPO/Ports/Godot" \
  --projection "$PROJECTION" --core-proof "$CORE_PROOF" --core-proof-sha "$CORE_SHA" \
  --host-proof "$HOST_PROOF" --host-proof-sha "$HOST_SHA" \
  --out "$STAGED_PROJECT" --evidence "$STAGE_PROOF" --godot "$GODOT" \
  --mode internal-candidate-prototype
```

staging 自動重建投影 bytes、重驗 117 項原始素材、證據 SHA、13 個 G2b 程式檔、測試及 oracle generator hashes，並白名單複製**僅 18 個檔案**至新的 project。獨立入口 `preview/preview_entry.tscn` 內掛原有 `ui/chapter1.tscn`。自動執行真實 Godot headless smoke，以實際 UI 選項走序章 9 步、公會 7 職業；拒絕外部資料參數及被更改的資料 bytes。結果與 stage 內容 hashes 記錄於 checkout 和 stage 外的證據檔。此過程不下載模板、不產生 Windows 執行檔。

## Windows 預覽 export gate（另需批准及驗證）

只有明確授權的獨立候選驗收程序可以使用正式 Godot 4.8 匹配版本、SHA-256 固定的官方 Windows x86_64 export templates 匯出 **已通過上述驗收**的新 project。禁止對原始倉庫執行 export。下列只是該獨立程序的接口：

```bash
godot --headless --path "$STAGED_PROJECT" \
  --export-release "Windows Desktop (Internal G2b Preview)" "$NEW_EXPORT_DIR/VenusDream-Preview.exe"
```

預計 Windows output 只有內嵌 PCK 的 `VenusDream-Preview.exe` 與官方 console wrapper `VenusDream-Preview.console.exe`；如果官方模板含 Godot AccessKit，另可能生成 `accesskit.x86_64.dll`（必須核對模板原始 bytes）。其他內容拒絕；未簽章、不建立安裝程式、不連線部署、不分享。使用官方 [Godot 4.8 Windows export 實作](https://github.com/godotengine/godot/blob/4.8-stable/platform/windows/export/export_plugin.cpp) 與 [PC export console wrapper 選項](https://github.com/godotengine/godot/blob/4.8-stable/editor/export/editor_export_platform_pc.cpp) 定義本 preset。

在 Windows 隔離 runner，從**實際產生的 binary 資料夾**而非 source project 透過 console wrapper 啟動：

```powershell
.\VenusDream-Preview.console.exe --headless -- --smoke
```

需確認實際 child binary 以成功狀態結束，且輸出**完全相同**的 marker：

```text
PASS VENUS_NATIVE_G2B_TEXT_PREVIEW_SMOKE: 9 real UI choices; guild 7 career options; bundled projected SHA verified; no save or media execution
```

此 marker 不證明真實 Windows 視窗、GPU／字型、完整功能或正式發行。headless source-project smoke 成功不可冒充 Windows binary smoke 成功。另需單獨記錄實際 Windows 檔案 SHA、輸出白名單、binary smoke 結果；所有私人素材及外部分享／正式發行核准仍未記錄。
