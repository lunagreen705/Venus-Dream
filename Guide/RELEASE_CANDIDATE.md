# v3.7.5 私人候選版交接與驗收

> 本文件是候選製作紀錄，不是發行宣告。只有附固定 SHA、實際測試證據與總監簽核的項目才可列為已驗收。候選版本不等於正式設定變更，不得直接重設原分支或發布遊戲。

## 1. 本輪範圍與版本來源

| 角色／用途 | 凍結基準 |
| --- | --- |
| 原 `main`（v3.7.5） | `0c301b81fdd58398904c8e1857e68a4e25607de4`，Git tree `f6be4ed8ca3d2df0f04e3c50e9e56c8788ee2c54` |
| A 隊西郊場景交件 | `team-a/west-art`，`020141ae5117401919430566afcc0ce6aff83705` |
| B 隊歷史交件 | `team-b/continuity`，`de11e6f0e1995abb36cb73c9fdf01d24de119218` |
| 私人整合候選 | `candidate/venus-375-polish`，實際 HEAD 須在交件時填入驗收紀錄 |
| 舊歷史基準 | `handoff/teams-370`，只作比對 |

基準 main 已包含 B4。B 歷史分支與 main 的分支差異不等於功能缺漏；共同祖先後的 25 條 B 變動路徑，有 12 條在固定基準上的 Git blob 完全相同。A1 的 `bg_canal.png`、`bg_mine.png`、`ArtReview.md`、`test374.cjs` 則確認不在凍結 main 上。A1 報告的暫時試合基準早於 v3.7.5，不可視為本輪通過。完整實際狀態以本候選的變更與驗收紀錄為準，而非沿用文件內過期的兩隊標記；比較主線和各交件的內容、不得整枝重併歷史 B。

本輪以現有 JavaScript 桌面遊戲為行為基準，另外準備靜態手機／網頁玩家候選及獨立 Godot Windows 原生候選。三者共用已審查的內容、規則及穩定 ID；不宣稱兩個引擎存檔可互通、不覆寫原有進度。正式原稿、新劇情結果、重大數值、正式素材仍由作者逐項裁定。第二大章新增故事、發行上架、付費服務、公共網站部署及遠端設定變更不在本輪範圍。

## 2. 六代理協作與施工順序

1. P0：以獨立候選分支固定基準，核對 A/B 已經存在的內容，建立隔離工作目錄。
2. P1：A1 西郊廢礦、排水渠與後窗，在 v3.7.5 基礎逐欄整合，保留 B4 的資料契約與行為。
3. P2–P3：各領域以獨立分支交件，先驗證 JS 既有遊戲與資料契約，再由核准的玩家投影、素材和相同行為規格生成各候選。對共同檔案由指定整合者落筆，避免同一檔案同時整合。
4. P4：交叉複驗，從各自全新目錄與獨立存檔測試候選，記錄實際通過、阻斷及未實測項。只有作者明確批准，才可進行超出候選範圍的後續整合或發行。

每位代理只提交本職差異與可重現證據，兼做另一領域的獨立複驗。每次交件記下基準與變更 SHA、改動檔案、共享檔交付順序、正反向測試、未測環境。不可為了消除分支分歧而重寫 `main`、A/B 或歷史分支。

## 3. 開發資料、私人玩家包與引擎邊界

| 開發端所需 | 私人玩家包處理 |
| --- | --- |
| `Canon/` 完整 DOCX、`Content/author/` 作者索引 | 禁止整份打包；建置端只提取運行必要且核准的欄位 |
| `Project/project.json` 作者專案和臨時改稿 | 只允許核准的玩家所需資料投影；不複製完整作者專案至網頁 |
| `Source/` 編輯器、驗證器與試玩/製作工具 | 永不把作者工具或試玩專用入口放入私人網頁；不以完整開發倉庫作網站根 |
| `App/editor.html`、`App/venus.json` | 開發產物；禁止直接交給玩家 |
| `Assets/` | 僅打包實際引用且確認核准的素材，保留 ID / hash / 來源及權利；不含候選或私有原件 |
| 私人進度、作者備份、登入資料、工作目錄 | 一律排除；不包含個人資訊或遙測 |
| 網頁客戶端 | 僅靜態檔、平台獨立存檔；不得暴露本機 Windows 主機的作者/存檔 POST 端點 |
| Godot 原生 | 以同一玩家內容契約及素材表輸入；獨立引擎存檔與驗收，不將移植快照視為正式玩家包 |

客戶端必須拿到執行遊戲必要的文字、分支與資料；懂技術的玩家能檢視其包內容，不能承諾客戶端資料絕對不可讀。正式原稿與不需要送入執行端的作者機密留在開發端。私人候選包交給指定作者／測試者前須核對權限，並禁止對外部署。

發行檔以固定候選 commit、輸出清單、各檔 SHA-256、對應平台與已核准素材清單記錄。網頁、Windows JS、Godot 分開檢查引用閉包，不能使用測試 stub 作成品。路徑穿越、缺檔、錯 hash、未核准素材、作者專用 sentinel 或私人存檔出現在候選包內皆須阻斷交付。

## 4. 驗收表（按實際證據填寫）

| 閘門 | 最少證據 | 狀態 |
| --- | --- | --- |
| 原始基準、候選 ref、A/B refs | commit/tree SHA、變更範圍及 main/A/B 無變更 | P0 已固定；main／A／B 保留 |
| A1 整合（E121/E029/E053） | 遊戲、圖鑑、作者試玩、離線玩家候選；線索揭露、格擋與環境音核對 | P1 [整合與原回歸 CI 通過](https://github.com/lunagreen705/Venus-Dream/actions/runs/52965515510)；正式 A1 採納另審 |
| JS 既有功能及 B4 | 自動測試、旅程、公審、手記、回溯、舊檔；玩家角色選擇不受作者試玩污染 | P2 [30 組回歸與 4,374 序章路徑 CI 通過](https://github.com/lunagreen705/Venus-Dream/actions/runs/52966784823) |
| 私人網頁 | 離線/手機實際瀏覽、各自存檔、觸控/畫面、資產白名單/封裝檢查 | 私人 ZIP [42,659,027 bytes](https://github.com/lunagreen705/Venus-Dream/actions/runs/52967187231/artifacts/18330347836)；[實際 Chrome 桌面／390px 模擬](https://github.com/lunagreen705/Venus-Dream/actions/runs/52969513193)及[Windows Chrome 直接檔案開啟、同檔案及設定檔重開持久存檔](https://github.com/lunagreen705/Venus-Dream/actions/runs/52974497180)通過。手機真機未驗 |
| Godot Windows 原生 | 真實版本、匯入/建置/原生可執行檔、實際操作與關閉重開；欠缺原生環境則明列未測 | P3/P4 初版： [十條真實原生終局、G2/G3 各自存檔及精確 RNG 回歸](https://github.com/lunagreen705/Venus-Dream/actions/runs/52979985053)、[獨立實際靜態素材與閱讀／返回操作重驗](https://github.com/lunagreen705/Venus-Dream/actions/runs/52984079663)、[Windows x64 實際 EXE/PCK 啟動及拒絕測試](https://github.com/lunagreen705/Venus-Dream/actions/runs/52982357540)通過；[私人試玩 ZIP 已交付](https://github.com/lunagreen705/Venus-Dream/actions/runs/52982810028/artifacts/18337620902)。仍非實體 Windows 全程、音影片、所有原作選項／組合或正式發行驗收 |
| 正式素材、重大劇情/數值、私人發行 | 作者逐項核准與驗收決定，沒有核可不宣稱正式發行 | 不在自動通過範圍 |

### 已交付網頁候選的精確身分

- 私人 ZIP artifact ID `18330347836`，建置 run `52967187231`，SHA-256 `8054710671af29718448d0972d4510fa528930f7eeb0c5c8600a119c21eaeb12`。
- 107 個允許檔案；解壓安全與內容完整性已實測。Windows Chrome/ChromeDriver 159.0.8154.59 同檔案 URL／同設定檔持久存檔通過，非全平台承諾。下載期限 2027-01-07 12:47:58 UTC。
- 網頁原版 ZIP 不會因原生程式碼的後續整合而變更。作者私人保存的副本已另行交付；本倉庫不含私人的下載權杖或原稿。
- 原生邏輯測試的窄尺寸 390/1000 是關閉 stretch 的邏輯 reflow，不等於當前實際物理窄屏可讀性或 Windows 無障礙驗收。詳細可重現界線見 `Ports/contract/g2-native-interface.md`。

### 已交付 Windows 私人原生試玩候選初版

| 欄位 | 固定身分 |
| --- | --- |
| 原生玩家素材／包裝基準 | `abfe269547cc966abfd21423c8f71234feb9e3e8` |
| Windows proof-only 驗收 | `f3013f3b933f9e979f71f7057491d39d329585e6`，run [52982357540](https://github.com/lunagreen705/Venus-Dream/actions/runs/52982357540)，實際 Windows proof SHA-256 `b5b16e37393ecacd19271338aa19fa144af0e794afaa7af70aa3783ffb7d8978` |
| 私人交付固定 commit | `2f8a0832c8d1e36fbb231cda6e58a4d9cdaecb5f`，run [52982810028](https://github.com/lunagreen705/Venus-Dream/actions/runs/52982810028)，全六個該提交 CI 成功 |
| 實際重新下載驗證的 ZIP | artifact [18337620902](https://github.com/lunagreen705/Venus-Dream/actions/runs/52982810028/artifacts/18337620902)，110,703,087 bytes，SHA-256 `58c5179fd7099c77d890e89bbd4141e2a402f2c9a8d68853aab6ad814a6783b8` |
| 實際包裝內容 | 4 檔：主 GUI EXE、console EXE、繁中 README、package-manifest；全部 ZIP CRC、SHA-256／大小再核對 |
| 主 EXE 與內嵌 PCK | `VenusDream-G3-Candidate.exe` 110,506,192 bytes，SHA-256 `c6add61ba4d02ddac6e2bd4c140efdc0a692fab91c0a7f493cee328f7804cc92`；實際嵌入 PCK 64 個允許/引擎清單檔，SHA-256 `f8c58f6bf6419c74da559f7a10fbd23f8620a0687984c99e94857d5eb5f5ab4b` |
| 獨立整體媒體重驗 | QA-only `4af4bbf74d5ded3953de9f119e7d9e9b0a692154`，[run 52984079663](https://github.com/lunagreen705/Venus-Dream/actions/runs/52984079663)，所有6項 CI 綠燈；未改實際程式或已交付 ZIP |

- 真正來源／玩家投影端十條原作終局皆至少一條完整原生實際路徑；精確 source flags、完整狀態、四次實際終局亂數路徑與失敗不可重擲、G2/G3 各自存／讀／啟動恢復驗證。原生玩家資料經驗證僅63允許檔案與引擎元資料，26 個原作靜態 PNG；G3 實際掛載685 frames/502來源狀態、69 portrait-only hearing/125 battle、實際 terminal/failed/startup remount、獨立 save120/return50 和桌面鍵盤/閱讀區控制。
- Windows runner 已實際建置並啟動 official Godot 4.8 stable x64 EXE/console、內嵌 PCK 逐檔稽核及原始 PNG 解碼、外部來源／竄改素材拒絕，但不是十條終局在該 EXE 裡逐條跑完，也不是作者實體 Windows/DPI/GPU/字型實機驗收，並未測試 Windows EXE 版全部 G3 存檔流程。原生程式未簽章；音效、影片及完整 G1/G2 視覺不在此封裝已驗收範圍。
- GitHub 私人 artifact 保存至 2027-01-07 14:36:04 UTC。作者私人保存的同一原檔已另行交付；不含他人存檔、原始測試資料、作者原稿或日誌。作者可在新資料夾解壓，先用空欄位進行實機驗收，勿覆蓋既有進度或外傳。正式簽章、正式素材採納、其他尚未完整驗證的職業／裝備／支線／事件組合與對外發行仍另行審核。
- 此頁只記錄已交付的**第一個私人原生試玩候選里程碑**，不宣告完整的原作全功能移植完成。持續增補原版既有功能時，必須保留此前各固定證據與下載版本，重新建立對應的 source/projection/runtime/media/save/Windows 證明。詳見 `Guide/QA-375.md`。

## 5. 交件格式

```text
工單／負責者／複驗者：
基準（commit/tree）／交付 SHA：
文件或共用檔責任、穩定 ID、批准項目：
驗收平台、版本、最短重現、預期／實際：
執行通過及失敗的指令／證據，未測項：
發行清單與 hash、包內容驗證：
待總監裁定、獨立存檔、回退方法：
```

回退以保留原分支及原始資料、改回已驗證候選 SHA 或產生修正提交為原則；不重設或強制推送歷史主線。讀取與建置有錯誤時先記錄阻斷，不假裝取得最新 refs 或驗收完成。
