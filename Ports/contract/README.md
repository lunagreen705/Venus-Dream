# Venus-Dream 跨引擎契約 G0：可驗證內容與行為基準

本契約只準備獨立原生 Godot 移植的比較基準。現有正式行為仍由 JavaScript 引擎及 Windows 啟動器執行；通過此處檢查不代表 Godot 已完成、可以發布或完成 Windows 實機測試。

## 內容、識別與版本邊界

- 唯一內容來源仍為 `Content/`、`Project/project.json` 和審核後的資產。原始碼建置產生 `App/venus.json`（`format: venus-dream`、`schemaVersion: 1`、`version: 3.7.5`）。不要以匯出品覆寫原專案。資料契約細節見 [既有移植指南](../README.md)。
- `Source/exportParity.cjs` 讀取同一建置的 `App/game.html`、`App/venus.json`、`Project/project.json`；實際包的遊戲程式透過既有測試配接器運行。核對 snapshot 中 content/project 與實際載入的一致性，再產生三份來源檔的 SHA-256。來源標籤 `referenceLabel` 為人類指定的 commit SHA 或候選識別；不是簽章或對 Git 歷史的自行驗證，不能冒充正式核准。
- 保留 scene ID、`choiceId`、`journeyKey` 加地方選項鍵、人物／事件／物件／資產 ID；不以顯示文字、陣列位置、檔名臆測或翻譯後字串建立新身份。既有 `lorin`、`Loin_PrepaidDeath` 拼法是相容鍵，不自動更名。後三部文案先套通用版，再取第一個符合的條件版；改稿覆寫不改實際命令、去向、消耗、規則或結局。
- 依媒體工作線將文案識別與 `presentation.mediaManifest` 資產識別分開；manifest 包含 `id/path/kind/usage/privatePlayerEligible/formalApproval/rightsStatus/sha256` 等證據。只使用同一候選版明確可納入當前用途的資產 ID；未知、缺失、雜湊不符或未授權的媒體不能冒充正式玩家資產。候選預覽素材不同於正式批准。驗收時同時查 ID、實檔與使用狀態。
- G0 不改現有 snapshot schema 或存檔規格。fixture v1 與 v2 格式不相容，從同一已建置來源重新生成，不手改 schemaVersion。Godot 的未來原生存檔使用自己的 `user://` 空間及明確 schema、內容版本／指紋；不載入或覆寫 JavaScript 正式玩家檔、不自行把開發樣本試玩配給用於正式新局。跨輪永久解鎖與當前旅程另管。

## G0 序章 fixture 格式

[prologue-fixture.schema.json](prologue-fixture.schema.json) 定義獨立的 `venus-parity-prologue` v2 格式（不是遊戲內容、存檔或新引擎）。根節點從 `fire337` 開始，界線為初達 `guild`；不延伸到公會內選擇或後續戰鬥。最多 12 選，現有固定公版的測試實際覆蓋 4,374 條終路、6,567 個路徑前綴、12 個場景、26 個選項 ID、深度 9。

- `nodes[index].state` 僅包含必要的 scene ID、布林 flags、整數 hidden／trait／attr／relation，以及 version、rulesVersion、gold、hp、maxhp、sp、maxsp、actions、day、slot。不含原始正文、對話、資產、作者索引、私有備註、玩家實際存檔、歷史文字或時間戳。v2 新增 `nodes[index].view` 的精確 UTF-8 SHA-256（標題、說話者、正文）以及原 actor ID 陣列；不存放原始字串。
- `nodes[index].edges` 是當前狀態原本的可見選項 ID **順序**，每項 `to` 指向新前綴節點索引、`rngCalls` 為選擇期間消耗亂數呼叫數、`textSha256` 為精確 UTF-8 選項標籤雜湊。樹不以相同顯示位置／狀態合併不同路徑。索引只在 fixture 裡使用，不是遊戲節點 ID；根從索引 0 開始，除根以外每個節點恰有一個父節點。終點無 edges 是比較界線，不是聲稱公會無選項。
- `source` 是 artifact fingerprint；`coverage` 是由實際樹計算的覆蓋摘要，不能替代逐前綴核對。
- 所有分支始於乾淨新局，逐次複製前態、選實際有權選擇的固定 ID。注入固定 RNG 返回 0.65，原序章路線實測消耗為 **0**；此時不承諾未來戰鬥亂數完全相同。不讀寫作者資料夾的玩家存檔；測試配接器的九個容器強制為空，未認識的 Project 側檔讀取直接失敗。

同一來源檔、相同標籤及同一個工具版本應產生相同 fixture bytes。以批准內容或程式變更重新生成，不把舊 fixture 誤當新版通過。生成品是臨時 QA 證據，原稿資料不放進 fixture；仍需私下保存，因為旗標 ID 與數值可能透露遊戲內部規則。

## 離線執行

先取得已建置且同一 revision 的完整開發版。在根目錄執行（更換參考標籤和輸出路徑）：

```sh
node build.cjs --test
python Ports/check_prologue.py
node Source/exportParity.cjs --ref validated-candidate --output /tmp/venus-prologue-parity.json
python Ports/contract/check_parity.py --fixture /tmp/venus-prologue-parity.json
```

兩個新工具亦支援 `--repo PATH` 指向另一個已建置的開發 checkout。匯出使用獨立 Node 程序的既有測試配接器；明示 `--output` 只可建立新檔，不能覆蓋。未指定 `--output` 時 JSON 輸出至 stdout。Python 檢查使用該 repo 的既有 `Ports/venus_reader.py`，不用第三方套件，重播所有前綴，逐一核對完整指定投影、可見 ID 順序、文字/標籤雜湊、角色 ID、到達／覆蓋統計、來源雜湊。它不取代原先的 4,374 終路測試。

`node Source/test3762.cjs` 由原有 `build.cjs --test` 的檔名掃描自動發現；重跑生成兩次並比較 hash，驗證路徑數／索引／前綴、ID、資料白名單、hash-only view 及來源指紋。JSON schema 可另以支援 Draft 2020-12 的驗證器核對。

## 原生移植行為規則與逐段驗收

1. **解析與轉移**：以原 `content.systems.initial` 和規則覆寫初始化，重用白名單表達式，不執行任意 JavaScript 或作者文字。區別缺欄位、null、false，遵循 JS truth（空陣列/物件為 true）及嚴格比較，短路不求值未取分支。整數界線、clamp、消耗、事件效果順序與歷史識別碼以實際 JS 程式和測試為準。未知動態查詢、規則、欄位或不支援的命令明確拒絕，不能靜默略過。G0 fixture 的投影沒有 null 值；並非宣稱全遊戲已解決所有 JS/Python/GDScript 邊角運算語義。
2. **G1 原生序章薄切片**：Godot 讀取同一 snapshot 並以獨立的原生 GDScript 走上面 6,567 前綴節點。按相同序局復算每個投影和可見 ID，而不是把 fixture 種成固定圖直接顯示。再以實際原生 UI 走正反開場、轉入公會。文字比較採既有 JS `tell336` 的兩處既有批准文案映射，不新增情節。上述 Python 比對不是這一項驗收；獨立 Godot/Windows 驗證另列。
3. **G2 第一章**：加入完整三日行程、地圖、交易、裝備、職業、交鋒、地方事件與〈兩枚銅子的委託〉。新增相同需求的 JS oracle 與可重現的 RNG sequence；先查玩家可見投影，拒絕未持有物件、不合前情的證詞。第一章後的選項與狀態不可由 G0 推測。
4. **G3 第二至第四部**：按原有 B1–B4 回歸覆蓋四季、旅伴、來源、六證、公審、734 密信、雙線遠征、頭目、十線及五十種去向。每輪原生狀態以不同查證路徑和不足條件對照，僅在讀檔與回溯符合一樣的行為才接受。
5. **G4 發行**：完整玩家可見投影排除作者專用資料、核準資產狀態及音畫比較；Windows x64 真實匯出、乾淨環境重啟、存檔恢復、回溯、設定、可讀性及真人遊玩。所有必要切片皆通過獨立驗收才能稱完整等價。只通過 headless、資料匯入或一段流程不可宣稱全遊戲完成。

`Universal-Game-Editor` 的 Venus 靜態規則元件移植資料、Godot adapter 和驗收方法可作參考；既有 UGE 受限的狀態圖與局部規則轉換不能代替此作自由探索、動態條件、戰鬥、作者補丁、素材演出及原生存讀的逐步驗證。本契約不修改其他倉庫。
