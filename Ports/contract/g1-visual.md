# G1 原生靜態視覺切片（獨立模組）

本次不改 G1 遊戲畫面/文字、選項、存檔或工作區正式素材。模組是下一個 UI 可明示呼叫的
私人靜態畫面配接器，**不是**已發布或原生完整演出。使用現有 `media_manifest.gd` 的
`internal-existing`，不取 A1 候選或作者專用素材，不播放聲音/影片，不新增圖、音或素材 ID。

## 來源修正與可驗證範圍

原始場次 art 欄只是輸入。實際 [JS 場景](../../Source/core.js#L1518) 經
[localStage](../../Source/campaign.js#L75) 與 [siteArt](../../Source/backdrops.js#L10)
更新，因此對既有 G1 建置的 6,567 路徑前綴／4,374 終路逐一觀察
`getScene → stageArt343`，12 scene 各得到單一穩定視覺簽章，無 alias/extra/artwork。
這修正先前純來源映射。

| G1 來源場次 | 原 art / 實際 art | 此切片 |
|---|---|---|
| fire337、bowl337、spoon337、cloth337、salt337 | inn / inn | 原 JS `hearth337` 程序 SVG 未移植；**不渲染任何替代背景** |
| dream1、dream2 | dream / dream | `atlas` 右下 2×2 原 tile；dream2 原 `lily` 全張 |
| past1、past2、past3、wake | inn / home | 原 `bg_home` 全景（1440×720）；`hero`＝`sprites` 索引0 |
| guild | guild / guild | `atlas` 右上；`hero/clerk`＝`sprites` 索引0/5 |

原 [CSS](../../Source/baseGame.txt) atlas 200%×200%/sprites 400%×200%，
[spriteIndex](../../Source/core.js#L1727) 決定人物位置；以原 1774×887 等比正規化 tile，
不另產圖：dream `Rect2(887,443.5,887,443.5)`、guild `Rect2(887,0,887,443.5)`，
hero `Rect2(0,0,443.5,443.5)`、clerk `Rect2(443.5,443.5,443.5,443.5)`。
`lily` 1254×1254 單圖。使用原格精確的 UV 區域，不把奇數尺寸擅改成其他素材。
舞台工廠的靜態響應式排版不是原 CSS 像素級複製；特效、濾鏡、程序 SVG、鏡頭及真人視聽
仍需獨立驗收。

`orig:dream1` 的原 CG/film 為 galleryOnly：保留 `a_dream19`、
`a_dreamfilm`、`a_horizon` cue IDs/參數 metadata，不能主線自動展示或播放。
其他 cue 的時間、序幕音軌亦只讀元資料，沒有建立 AudioStreamPlayer/VideoStreamPlayer。
任何不支援的非 gallery CG/film、背景覆寫與立繪 slot 覆寫直接拒絕，不回用陌生圖。

## 供未來 UI 的介面

`runtime/g1_presentation.gd` 是獨立 RefCounted。先 `open_snapshot(path,pinnedSha256,assetRoot)`，
讀真實 built `App/venus.json`（包含驗證後的 P2 media manifest）；與 G1 engine 使用同一版。
`describe(state)` 以實際 native engine 驗 state、取原 actor IDs、地點映射與 cue metadata。
`frame(state)` 解碼只限 `atlas`、`sprites`、`bg_home`、`lily` 四原圖，先經 manifest
驗 stable ID、Git blob、SHA-256、大小，再核解碼所讀 bytes；回傳 Texture2D 與 metadata，
不改 state/文字。快取只持有已核原 bytes 的解碼資源，新 pin/reset 會清除。
`stage_control(state)` 可提供可掛載的原生 Control/TextureRect（只背景與立繪、mouse ignore），
不變更主 UI。畫面切換時 host 必須清除上一個 stage；procedural-hearth-unported 的合法 frame
特意沒有 texture，stage factory 回 null。錯誤亦回空/null 並給 `last_error`，不可拿舊畫面代替。

## Native headless 驗收

```sh
godot --headless --path Ports/Godot --script res://tests/check_g1_presentation.gd -- \
  /path/to/pinned/App/venus.json EXPECTED_SHA256 /path/to/source-checkout \
  /path/to/empty-existing-directory
```

使用既有實檔，無需複製整個 Assets。測 6,567 prefix/4,374 route/12 scene 的 metadata 對照、
7 場的 native Texture2D/resource region & TextureRect 綁定、5 場程序 hearth 不替代、
galleryOnly 不展示/播、未知場景、錯指紋、來源缺圖及快取清除。
headless 原生資源建立並不等於看過實際視窗或完整演出，Windows 實機、聲音、視覺排版、
真人閱讀與程序 hearth SVG 的等價性留待後續批准切片。

