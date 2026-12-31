# G1 原作爐火 SVG 靜態切片（私人來源驗證）

這是既有 [Source/hearth337.js](../../Source/hearth337.js) 的**原程序向量輸出**，
不是替代美術、重新繪製、素材採納或外發玩家包。只限五個 `content.systems.fires337` 場次。
原本 G1 靜態視覺介面不改；後續 UI 明示載入已核對 fixture 時才可掛載本模組，
若未載入仍保持程序爐火未移植的文字模式。正文、選項、flags、存檔及其他場次不變。

## 原作證據與精確向量

`Source/exportHearth337.cjs` 讀實際同版 `App/game.html`、`App/venus.json`、
`Project/project.json`、爐火 source 與 CSS；原 source SHA-256
`49ace02bb960a073a2d2e272d46f1bde84f2d94f0e4dd872bf80a76dbb170596` 必須相符。
確認 source 與 scene CSS 均實際嵌入該 built JS。以虛擬空白存檔的獨立程序走
6,567 前綴、4,374 終路，到公會停止。九個 hearth prefixes 的 `stage(getScene(state))`
須選中原 hearth section，抽出的唯一 SVG 與 `hearth337(scene,node)` 輸出逐字一致；
同一 node 在每個可達 state 的 SVG 相同，不把台詞或額外狀態混入圖像。
原函式沒有時間動畫、每幀運算或 flags 變色：只有 node 選擇 firelight/flame 的 glow。
原外部 `stageInfo` 標題與「那年冬天」並不在 SVG，請由 host 原有文字責任處理，不改正文。

| 穩定場次 ID | 出現前綴數 | 原 glow | 原 `<svg>…</svg>` SHA-256 |
|---|---:|---|---|
| fire337 | 1 | #965439 | 8b5390923d91a38e8e82dbfb7e85ac5aa5d22bb882d68e6e8e2d50e955423d46 |
| bowl337 | 2 | #eeae68 | 8d9089f1f993fce0205eb113b9c432efd8d97fe5fe34bcea84231cddc6baf922 |
| spoon337 | 2 | #be7848 | 753b4c7a84921788a3836429671103af06e93f9f48265d5459040a395282bb4d |
| cloth337 | 2 | #be7848 | 同 spoon337 |
| salt337 | 2 | #be7848 | 同 spoon337 |

原 runtime SVG 缺單獨 SVG 檔案所需的 namespace/顯示尺寸，唯一轉換為根標籤
`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" …>`，
保留既有 viewBox、preserveAspectRatio、中文 aria-label、每條 path、pattern、漸層與顏色。
standalone SVG 的 SHA-256 亦固定驗證：fire337
`7912fd35c7ddc687659e60626681936481668b02055bda4c3be8e586a609dbd0`、
bowl337 `1843239dfafc36445cd30ea55c10942e272d8d1c4ff2f93509ac4d1d206e4217`、
其餘三個 `cc5f4d361afd47bcc1e876fcb9f229097a24bd86fd2dc0a59eab911d7c5d18e1`。
fixture 保留 raw vector 而非新增 art ID 或輸出 PNG 素材；不進既有媒體清冊或一般玩家包。
任何向量、選色、場次、前綴覆蓋、來源或指紋變更都須另查核，不能改 hash 便當作者批准。

## Native 介面

`Ports/Godot/runtime/hearth_presentation.gd`：
`open_fixture(fixtureFile, pinnedFixtureSHA, snapshotFile, pinnedSnapshotSHA, pinnedGameSHA)`，
三個 SHA 來自獨立核對的同一次匯出/建置，不能從不受信任檔案自報 digest 推定。
`describe(state)` 先經真正 G1 engine 驗 state，僅回傳五個原 procedure ID/原始指紋/glow、
`frame(state)` 原生 `Image.load_svg_from_string` 建 800×420 ImageTexture、
`stage_control(state)` 原生 TextureRect cover。相同三個原向量共享核對後的解碼資源；
新 fixture 或失敗清除快取。未知 node、未 pin、變造 vector/跨版、decoder error 都拒絕。
若未能開啟原程序 fixture，host 必須清空舊舞台，不得自動用 atlas 或其他候選圖代替。

只實作源 SVG 靜態向量和原 `object-fit: cover` 的顯示尺寸；
[Source/scene.css](../../Source/scene.css#L242-L244) 的 `sepia(.13)`、內陰影、背景框及
DOM stageInfo 尚未等價移植，無額外視覺特效、動畫或聲音。原其他七場的 renderer 與
本模組獨立，不改 frozen G1 UI 或任何發布/素材核准模式。

## 生成與測試

已建置的同版私人 checkout（以下不額外複製 Assets、原稿或存檔）：

```sh
node Source/exportHearth337.cjs --repo /path/to/checkout --output /tmp/hearth-a.json
node Source/exportHearth337.cjs --repo /path/to/checkout --output /tmp/hearth-b.json
cmp /tmp/hearth-a.json /tmp/hearth-b.json
sha256sum /tmp/hearth-a.json /path/to/checkout/App/venus.json /path/to/checkout/App/game.html
godot --headless --path Ports/Godot --script res://tests/check_hearth_presentation.gd -- \
  /tmp/hearth-a.json FIXTURE_SHA /path/to/checkout/App/venus.json SNAPSHOT_SHA GAME_SHA \
  /tmp/disposable-hearth-negative-new.json
```

生成器只允許建立新的明示輸出，不覆寫舊檔。fixture 僅含已存在的程序 SVG 和指紋；
仍屬私人中間資料，不能自動外發。本次固定本地 G1 build：
fixture SHA-256 `bc774f93a4277380cd2b75e95680031c3faef1f8199afef17f669504fb2ba55c`，
snapshot `7ff549f9bb3eaba841068d8811297aac1e54017cf06040a40ab0449c28611ff9`，
game `ae97698633b095a71f7b195c028f2550dfc56664c031e5297bf415bf77d5e56b`。
若重新建置或 source 變更必須重新取得這次輸出，而非照抄舊 fixture pin。

Godot 4.8.stable 官方版 headless 已逐場載入 exact SVG、確認 800×420 resource、
三種不同 glow/三個重覆向量、TextureRect cover 綁定、全部 G1 穩定路徑，
拒絕錯 fixture digest、錯 game pin、非 hearth 場次與即使重新雜湊的變造 SVG。
保留原向量的 native 解碼已驗證，但不同 rasterizer 不等於像素完全相同：
同一未套 CSS 的 standalone SVG 以 Inkscape 1.4 比較，RGB 平均絕對差 1.19～1.21/255；
任一色頻差 >10 的像素約 0.24%，>30 少於 0.001%。
Chromium 執行檔不完整、WebKit 缺主機依賴，未取得真實 browser 截圖；
Inkscape 是第二本地 SVG rasterizer 參考，不是 browser、Windows 視窗或真人視覺驗收。
所有 raster/fixture 只在臨時測試目錄，不加入 repo 或當成新素材。

