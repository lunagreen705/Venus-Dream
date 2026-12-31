# G1 共用媒體檢查介面（僅私人開發）

G1 只重播 `fire337 → guild` 的文字、選項與狀態；在原生介面中 **沒有**
顯示背景或播放聲音，不以媒體驗證冒充視聽、原生封裝或完整劇情驗收。
不強迫既有 G1 文字 fixture 具備新 manifest；後續採用已選定 P2 built snapshot 時，
UI 才可明示啟用下述驗證。此檔不改正式原稿或素材。

## G1 原始來源對照

以下是 [Content/story/scenes.json](../../Content/story/scenes.json) 的 12 場可達來源列
（止於初達公會），非另作一份劇情/演出配置。原 [CSS](../../Source/baseGame.txt) 的
atlas 是 2×2 位置，原 [spriteIndex](../../Source/core.js#L1727) 是 4×2 立繪索引。
使用同一 `atlas`、`sprites`、`lily` ID 及實檔；不先裁切產生新素材、不藉檔名創造新 ID。

| 來源場次 | 背景（原 art key → media ID / atlas 位置） | 原 cast key → media ID |
|---|---|---|
| fire337、bowl337、spoon337、cloth337、salt337（[起點](../../Content/story/scenes.json#L6461)） | inn → atlas 左上 | 無 |
| dream1（[場次](../../Content/story/scenes.json#L3)） | dream → atlas 右下；專案另有 CG cue | 無 |
| dream2（[場次](../../Content/story/scenes.json#L52)） | dream → atlas 右下 | lily → lily 單張 PNG |
| past1、past2、past3（[場次](../../Content/story/scenes.json#L119)） | inn → atlas 左上 | hero → sprites 索引 0 |
| wake（[場次](../../Content/story/scenes.json#L298)） | inn → atlas 左上 | hero → sprites 索引 0 |
| guild（[場次](../../Content/story/scenes.json#L355)） | guild → atlas 右上 | hero/clerk → sprites 索引 0/5 |

`atlas` 原圖 1774×887 RGB；`sprites` 1774×887 RGBA；`lily` 1254×1254 RGBA。
atlas 非整數切格時，未來 Godot UV／縮放／鏡頭與原 CSS 對照須另做實測。
場景可能含既有程式化演出，以上不是完整光效、遮罩或音畫時間表。

[Project/project.json](../../Project/project.json#L1524) 原有 cue：
`orig:dream1` 指向 CG `a_dream19`、循環 BGM `a_horizon` 與 `a_dreamfilm`
（galleryOnly，不把影片當主線強制播放）；`orig:dream2` 同 BGM；
`orig:wake` 指定 dawn / transition。完整語義仍須跟 JS 與來源設定交叉驗證。
`fx_room` 等既有環境音屬較廣遊戲配接器的延伸核對，不臆測在每個序章節點啟動。
以上 ID 的來源是原私人開發素材，並非新批准或公開授權。A1 兩圖兩聲不屬 G1 的場次，
測它們只是驗證跨工作區候選隔離，沒有加進序章。

## API 與權限邊界

`runtime/media_manifest.gd` 為原生 RefCounted verifier，不會載入成圖、播放、複製、修改或發行媒體。

1. 呼叫 `open_contract(file, expectedSha256, assetRoot, mode, envelope)`。
   `file` 是以獨立來源 pin 的 built `App/venus.json`（`envelope="snapshot"`，
   讀取 `presentation.mediaManifest`）或同一版 manifest（`envelope="manifest"`）。
   確認指紋在解析前正確，禁止採用未驗證檔案自報的 SHA 作批准依據。
   `assetRoot` 是明示的授權外部 checkout 根；清冊路徑從該根開始，拒絕子目錄 symlink、
   非規定資料夾類型、未知 ID、重覆 ID 或路徑、缺檔與未註冊參照。
2. 不提供靜默預設 mode：`internal-existing` 只驗既有私人 runtime；
   `internal-candidate` 另限明列的四 A1 原始 blob（`bg_mine`、`bg_canal`、
   `fx_mine`、`fx_canal`）。拒絕 `author-reference`；此 G1 不支援一般、正式、公開或外部封包模式。
   `privatePlayerEligible=true` 是技術白名單，不是權利批准。作者裁定、素材來源與發行批准另管。
3. `verify_id(id)` 只在明示模式下回傳驗證結果：穩定 ID、相對路徑、byte size、
   Git blob SHA-1、SHA-256 及 usage。實際讀 bytes 並核對已測 hash/既有宣告 hash，
   舊影片 declared-only 也必須逐位元實測才可回傳成功；缺檔一律拒絕。
   其回傳值不是可分享的媒體檔。未來渲染器須從同樣 pinned 根及同一已驗 bytes 開啟，
   來源更動須重驗；不能見缺檔便以其他圖片代用。

## 原生資料核對（不含播放）

與 Godot 4.8 G1 專案一起合併後，可執行：
```sh
godot --headless --path Ports/Godot --script res://tests/check_media_manifest.gd -- \
  /absolute/path/Content/presentation/media-manifest.json EXPECTED_SHA256 \
  /absolute/source-checkout /absolute/isolated-corrupt-fixture
```
測試使用實際的 P2 manifest 與現有 Assets，不需把媒體複製到 Godot 工程。
`corrupt-fixture/Assets/Audio/fx_tap.wav` 只需 12524 bytes 錯誤資料（刻意等長、例如全零），
證明實際雜湊拒絕。同時檢查正常 6 個既有媒體、4 個 A1 在兩種模式的不同結果、
作者限定、重覆 ID、非法路徑、候選升級、未 pin 及正式 mode 拒絕。
本機舊影片未取得時，唯一的明示 `--allow-missing-film` 讓整體報 PARTIAL，
不是允許驗證函數接受缺檔。完整版移植與 Windows native／真人視聽驗收仍另行。

