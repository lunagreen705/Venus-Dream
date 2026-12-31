# 《維納斯之夢》v3.7.5 移植指南

固定 v3.7.5 可執行基準仍使用原有 Windows 啟動器及 JavaScript 引擎。此次批准的[私人候選版](../Guide/RELEASE_CANDIDATE.md)以桌面 JS、手機網頁和獨立 Godot Windows 驗收作為方向；實際功能覆蓋與可執行成果須按各自測試證據記錄，既有 Python 範例不能證明 Godot 已完整。這一版先分離可移植的內容，附上獨立 Python 範例。正式創作依據為上冊 v9、中冊 v6、下冊 v6 及四層敘事架構。表層體制、中層血肉、底層密史與核心微光須分開核對。作者規劃與可玩章節也分開存放。

## 先取得一份快照

| 情境 | 作法 |
| --- | --- |
| 使用已儲存的專案 | 在專案根目錄執行 `node build.cjs`，取出 `App/venus.json`。 |
| 使用正在編輯的草稿 | 在編輯器按「匯出移植資料」。通過專案檢查後，會下載 `venus.json`，不會覆蓋目前的專案。 |
| 需要圖片、音效或影片 | 同時保存 `Assets/`。匯出檔僅包含素材索引與演出參數。新匯入素材請用「存專案」或作者備份另存原檔。 |
| 繼續使用桌面編輯器 | 仍然開啟 `Project/project.json`。請勿用移植快照覆蓋它。調整 `Content/` 後重新建置並重啟程式。 |

移植快照包含後續造型索引，只供開發使用。本輪玩家包應以經批准的運行資料投影及素材白名單生成，穩定 ID 共用、各引擎存檔獨立；不能把整份移植快照當成可公開網頁或原生玩家包。遊戲的存檔、備份、跨輪解鎖及時點快照都不會寫進移植檔。玩家版仍由編輯器「發布 EXE 包」產生。

## JSON 契約

根物件使用 UTF-8。先確認 `format` 為 `venus-dream`、`schemaVersion` 為 `1`。`version` 表示遊戲版本。既有存檔使用的 `rulesVersion` 是相容欄位，與發行版本分開。

| 鍵 | 來源與作用 |
| --- | --- |
| `content.scenes` | `Content/story/scenes.json` 的 100 個內建節點。90 幕原作可在編輯器改寫。其餘為地圖、戰鬥入口、證人席、兩處調查與五個勢力委任。 |
| `content.variants`、`content.dialogue` | 依條件變更標題、演員、文字及選項，另收錄事件回應、旅伴台詞、物證提示和手記片段。 |
| `content.edition` | 身世回憶、原作旗標、可改道目標、卡片及規則預設值。 |
| `content.actors`、`content.world` | 本章人物與旅伴、人格獨白、勢力、街坊、再訪、地點、時段、物價單位與地圖事件。 |
| `content.systems`、`content.chapter` | 起點與初始值、能力上限、人格、證物、檢定、裝備、職業、戰鬥參數、難度、交易和排程。 |
| `content.effects` | 按進入順序分階段處理行動後果、證詞、關係、同意來源與改道。 |
| `content.defaults` | 編輯器建立和補齊專案時使用的初始資料與欄位字典。 |
| `project` | 原有專案。地方事件用 `ink:` 加節點 ID。角色、職業、商店、商品、敵人、區域與 `rules337` 以專案覆寫值為準。素材與幻象劇場仍用原格式。 |
| `presentation` | 立繪索引、圖鑑、選項音效參數及演出預設。001–011 保持原像素風格，場景沿用銅版畫。 |
| `content.journey` | 四季事件、三輪證物、九名頭目、十線及十三張專屬背景。餘下的對話、戰鬥、旅程存檔和選項條件需一併移植 Source/campaign.js、encounters.js、routes.js。 |
| `content.relics` | v3.7.2 新增八禁品、七學派奇物、五色封蠟與暗巷台詞。使用穩定 ID，銅幣的價格為 `null`，不接受買賣。實際判定見 [relics372.js](../Source/relics372.js) 與 [encounters.js](../Source/encounters.js)。 |
| 作者專用資料 | 建置會選取後三部執行需要的數值、去向與繼承標籤。完整的三冊作者索引、美術規劃和試算介面只在編輯器內提供。 |

移植後三部時，將 `arc.cargo`、`arc.fight`、旅伴關係和生命值放進同一份存檔與回溯快照。舊檔沒有行囊時，依銅幣、七曜透鏡、陶窖鐘擺和紅單實績初始化一次。不要把試玩配給 `fieldKit` 寫入正式新局。緋鱗口信與收執聯各自判定，和平救世沿用 `salvation` 並以 `peacefulReturn` 分開演出。

場景選擇依 [backdrops.js](../Source/backdrops.js) 及 [campaign.js](../Source/campaign.js) 的地點和時段判定。保留作者指定底圖與封館後的閣樓分歧。另附 `Assets/Audio/` 中六種環境音及六個短音效，播放與靜音邏輯見 [ambience.js](../Source/ambience.js)。

## v3.7.5 後三部改寫與手記

[操作與正式依據](../Guide/B4Review.md)　[場景鍵表](../Content/story/journeyWriting.json)　[條件規格](../Source/writing375.js)　[連線結算](../Source/board375.js)

`content.journeyWriting` 收錄 103 個場景鍵和 181 個可改選項鍵。完整原作仍由 `content.journey`、[campaign.js](../Source/campaign.js) 與當下狀態組合。目標引擎要先找出本幕允許的實際命令，再用 `journeyKey` 與本地選項鍵查文案。不得以顯示文字、陣列位置或去向作為命令識別。

以下只示範 `project.journeyPatches` 的值，沒有改動出廠專案。

```json
{
  "schema": 1,
  "rows": [
    {
      "id": "base.p2.out",
      "scene": "p2.out",
      "when": [],
      "fields": { "text": "{原文}\n\n【測試句】" },
      "choices": { "cart": { "label": "搭車", "hint": "【作者提示】" } }
    },
    {
      "id": "edit.out.invited",
      "scene": "p2.out",
      "when": [
        { "kind": "start", "key": "invite", "op": "yes" },
        { "kind": "number", "key": "gold", "op": "≥", "value": 15 }
      ],
      "fields": { "title": "【前情標題】" },
      "choices": {}
    }
  ]
}
```

1. 舊專案缺欄位時原樣執行。每幕允許一個無條件通用版，然後依序取第一個條件全數符合的版本，逐欄繼承。內文可插入一次 `{原文}`，取本幕依狀態計算出的原始文字。補充提示加在費用後，地方故事的 `reply` 寫入旅程回應。
2. `conditions` 列出允許的類別和鍵。布林值用 `yes/no`，地方故事用 `early/late/missed`，數值用 `≥/≤/=` 加整數。條件只讀當下狀態。禁止執行任意表達式。直接試幕 `scene375` 只在編輯器樣本生效。
3. `Knowledge.linked_proofs` 是第一章連線。終審沿用存檔的 `arc.pair`、`arc.exhibits`、`arc.trialRecord`，讀取後重建 `Knowledge.trial_draft`（暫選證物鍵）和 `Knowledge.trial_links`（已採信的 `id / proofs / delta`）。這兩個衍生欄位不能回寫分數。舊檔缺來源或紀錄時不推測。
4. 一輪可撤回重選，最多兩件已持有且不同的證物。提交時重查當輪與所選清單，逐輪只記一次分數。正文和手記共用選擇。回溯時跟著當時的旅程重新計算連線，圖鑑與手動存檔另管。

## v3.7.4 跨部狀態與終局

從 `content.journey.continuity` 讀晚到演出、清冊結算與各標籤的續行資料。程式對照 [continuity374.js](../Source/continuity374.js)、[routes.js](../Source/routes.js) 與 [B3 雙端回歸](../Source/test3743.cjs)。這些欄位供後續移植，Python 讀取器的可玩範圍仍到公會。

| 來源 | 移植要點 |
| --- | --- |
| `arc.quests`、`arc.work`、`arc.tax` | 事件鍵 0–7，值為 first、second、late-first、late-second 或 missed。稅務方法為 ledger、cache、barter、night、coinPass 或 collector。舊檔沒有來源時保留 null |
| `WorldState.journey` | 由 arc 重算 season_results、livelihoods、route、days、crisis、tags_removed、snow_guide、milo、tax。官道 35 日與雪線 12 日各用自己的計量條。舊檔若已脫離危機，以全程日數結算 |
| `PartyAndCast.companions` | 保留 tier、in_party、left，另寫 journey。夜集替代引路用 night_market_guide，缺席但採用抄本用 transcript_only。勿替代原旗標或由去向推定在隊 |
| `Knowledge.penny_reply`、`ItemLedger.levy_paid` | 只在結案後轉記回信。18 代表雙繳，0 代表已知的其他解法，null 代表未結算或不詳 |
| `VenusState.consent_breakdown` | credits 依序為立約、邀約、分食、重逢、身分與雨巷、灶火與留白。penalty 為 0 或 2，closed 為歸零條件。每次由事實重算 |
| `Arc2_WorldSeed` | 未結算 eligible 為 null。三個主線完結與米洛為 false。其餘七線為 true，四個 tag 下的 crises 轉為 active_crises。純愛另有五處 companion_fronts。非純愛的危機代碼為本版對應設定語意的實作鍵 |

回溯以當時的 arc 快照為準，重新生成上述欄位。保留舊檔的 `lorin` 與 `Loin_PrepaidDeath` 拼法。未採信的口供、未取得的道具或未親歷的場景不得由圖鑑補發。

## v3.7.3 終審與 734 密信

移植時保留 `content.journey.hearing`、`trials`、`exhibits` 和 `letter734`。對照[新局測試](../Source/test372.cjs)與[分支表](../Guide/StoryReview.md)。

| 旅程存檔欄位 | 意義與舊檔處理 |
| --- | --- |
| `arc.exhibits`、`proofSources` | 索引 0–5 表示有無與最初取得途徑。舊檔已取得但缺來源時用 `legacy`。 |
| `arc.pair`、`trialRecord` | 保留尚未送件的選擇。每輪記錄 `round / pair / result / delta`。缺歷史時保留既有分數，勿反推配對。 |
| `arc.secret734` | `none / held / spent / released`。舊檔須已通過感知、離開判定場景且沒有單挑或持信紀錄才推回保密。 |
| `arc.letter`、`letterFrom`、`letterUse` | 是否取得、來源與去向三者分列。保留相容欄位 `ItemLedger.letter_734`，另見 `letter_734_source / letter_734_use`。私留不觸發公開名冊。 |

`trialKit` 和 `mailKit` 是第三、第四部獨立試玩選項，勿帶入正式新局。回溯時先還原旅程，再重新投影見聞、信件與反派狀態。

## 如何處理一幕

1. 以 `content.systems.initial` 建立獨立狀態。一般開局將 `node` 指向 `content.systems.entry`，從灶邊開始。隱藏值取自 `project.rules337.base`，缺少設定才使用 `content.edition.rules337.base`。
2. 以 `id` 取得節點。讀取當前狀態與條件，建立可修改的場景副本。`editor` 只提供目錄文字和編輯選項，請勿把預覽文字當作實際劇情。
3. 無 `stage` 的選項先處理。若 `when` 不成立就隱藏，舊欄位 `cond` 僅限明確的 false 才隱藏。`provide` 表示由地圖或證人選擇機制依狀態提供的名單。依現有流程再套用關係、旅伴、物品、地方事件、尾聲、插曲、戰鬥與章節變體。細節見 `Source/core.js` 的 `getScene` 和 `Source/runtime360.js`。
4. `project.patches` 最後套用。原作選項以 `choiceId` 對應，保留原編號，改文字時不要重新編號。舊補丁缺少編號時按原有 `source` 比對。新增分支只能繼承當下可見的選項。地方事件沿用節點與選項位置組成的 `useKey`，既有存檔依賴它。
5. 選擇後依 `to` 或 `roll` 決定轉移，按 `h`、`attr`、`rel`、`flags`、`trait`、`gold` 等欄位結算。效果條件可讀取行動前狀態、`selected` 選項及 `next` 結算中的狀態。順序對證詞、保留物件、同意紀錄與跨輪資料很重要。

### 表達式

| 表達式 | 語義 |
| --- | --- |
| `{"$get":"flags.writ"}` | 從狀態讀取欄位。缺少欄位視為未定義。 |
| `{"$if":[條件,成立值,否則值]}` | 只求值選中的分支。 |
| `{"$op":["&&",左,右]}` | 支援 !、&&、\|\|、===、<、>、<=、>=、+、-、% 和 includes。邏輯運算保留短路語義。 |
| `$index`、`$spread` | 依索引取值或將清單展開到目前陣列。 |
| `$context` | 由平台提供具名查詢，例如隊員、排程、物價、物證或人格語氣。支援清單見 `context360`。 |

讀取器只解析白名單資料。不可把劇情文字當成程式執行。

## 獨立測試

在完整開發版根目錄執行以下指令。Python 範例只需要標準函式庫。

```sh
node build.cjs --test
python Ports/venus_reader.py
python Ports/check_prologue.py
```

第二個指令讀取移植快照，每次選第一項，由灶邊走到公會。也可另傳 JSON 路徑。第三個指令把實際遊戲逐條走過的 4,374 條開場路徑與 Python 結果比對，檢查目的地、旗標、隱藏值與人格累計。這項比對採用出廠專案。

若保有可信任、已建置的 v3.5.0 完整開發版，可從根目錄執行 `node Source/compare360.cjs "舊版專案路徑"`。這會讀取兩版的測試介面，在記憶體內比較編輯器目錄、場景和選擇結果，忽略新版新增的選項編號。此次測試覆蓋 112 個節點、714 組場景條件與 611 次選擇。這些是抽樣狀態，並未窮舉整個第一章。

## 後續平台工作

- **Ren'Py** 可將 `venus_reader.py` 放入 Python 模組路徑，以 `load_book` 讀檔。用場景 ID 控制對話與選單，用立繪索引切換人物。讀取器示範到公會，尚未提供完整遊戲迴圈。
- **Godot** 可用 JSON 讀取器載入同一份快照，建立節點字典，以訊號連接地圖、選單、戰鬥與演出。先用同一組開場結果校驗狀態，再接三日行程與交鋒。
- **仍需實作的部分** 包括動態查詢、部分特殊事件與證據連動、地方事件效果、檢定與交鋒結算、編輯器補丁、媒體播放、存檔及跨輪回溯。現階段這些功能由原有 JavaScript 與桌面啟動器執行。Python 範例遇到不支援的效果會中止，以免默默漏掉條件。
