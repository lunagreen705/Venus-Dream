# Venus-Dream G2/G3：新局路線 trace（P2a 私人驗收候選）

獨立於 G0 的序章全樹契約；相同 `source` 指紋欄位、固定輸入和隔離 save adapter，不改 G0／遊戲內容、存檔或 Godot。這是 **JavaScript oracle**、窄版的行為投影，不是原生實作或正式發行驗證。

## 生成與重播

在同一候選 revision 的開發 checkout 建置後：

```sh
node Tests/Parity/exportJourneyParity.cjs --repo . --ref dbd318521eda8f0247fc14cfa5332a0138e49683 --output /tmp/venus-p2a-journey.json
node Tests/Parity/exportJourneyParity.cjs --repo . --verify /tmp/venus-p2a-journey.json
```

`--output` 必須是新檔；無此參數則輸出 stdout。原工具比較 runtime 實際載入的 content/project 與同次建置 `App/venus.json`，使用 `test335` 的 in-memory 配接器及 G0 空白容器白名單，阻擋未識別的 Project 側檔。每條從 `g.vStart()` 無參數的真正新局開始，不用 `vStart({mode:journey...})`、假定玩家檔、旗標注入或直接跳到後段。戰鬥採與 `test372` 同類已驗優先順序，按實際可用命令選擇，固定 RNG 0.93；每步記錄呼叫次數。兩條路線之外不得將單次固定 RNG 當成隨機平衡的證明。

格式為 `venus-parity-journey-traces` v1（另附 [schema](journey-trace.schema.json)；不是正式存檔 schema）。每條 `initial` 含完整指定投影；`steps[i].action` 是從上一 frame 真正執行的 `choose`（實際 selector）、`visitPlace`（原本 place ID）或 `beginArc`；`after` 含完整新 scene、可見 menu 順序／enabled、觀察結果、`stateChanges`。以頂層 group **替換**、不是遞迴 merge：

```js
let frame = trace.initial, state = structuredClone(frame.state)
for (const {action,rngCalls,after} of trace.steps) {
  // 原生引擎自己执行 action，并核對 RNG 次数；勿載入下方期望狀態當遊戲資料
  state = {...state,...after.stateChanges}
  // compare native scene/menu/observations and independently calculated state
  frame = after
}
```

追蹤 clock／角色數值與旗標、已知／物品／同意、六證與配對、處理過的終局、兩項戰鬥與旅程局部狀態；限定字段，未知／缺欄位與 null 不混用。所有輸出內容是 ID／枚舉／整數／布林／雜湊，**不包含原稿、角色台詞、正文、歷史文字或正式存檔**。 `observations.lastGrainEcho` 比對 P2a 新的精確原作回響是否顯示，但不輸出那句文字。終局五人去向以原本代碼及 `fateHash` 比對：按代碼排序（ASCII 字母）成 `[[code,原文],...]`、JSON 無格式化、UTF-8、SHA-256，原文仍從正式共用內容取得。這個 digest 不是畫面文字比較。

選項 selector 優先使用原 `choiceId`，包括後段 `journeyKey/choice`。未建立 choiceId 的實際 JS 命令只以原 `key` 或 `to` 記錄並標示型別（同一 scene menu 必須唯一），尤其戰鬥命令與王都 `redNotice337`；**不造新永久 ID**。後者在 fixture 的可見 menu 中但未走該支線。跨引擎仍需由獨立實作辨識相同選擇；`scene.node`、`journeyKey`、`arcNode`、`encounterId` 保留為不同欄位。

## P2a 已確認的 JS 證據

P2a 參考標籤由主代理確認為 `dbd318521eda8f0247fc14cfa5332a0138e49683`；相同本地實際產物 `App/game.html` SHA-256 **ae97698633b095a71f7b195c028f2550dfc56664c031e5297bf415bf77d5e56b**， `App/venus.json` SHA-256 **7ff549f9bb3eaba841068d8811297aac1e54017cf06040a40ab0449c28611ff9**，project SHA-256 **68490e09e72f087aac5585453d2c357fc7ea243be3c47cdcd7652b9d0fbea01f**。標籤不是工具自行驗證 Git 簽章；若建置產物更換，須以新指紋重新生成。

| 路線 | 真實新局動作數（包括移地及跨部） | 裁判／終局 |
| --- | ---: | --- |
| full_proof_salvation | 103 | 救末頁、鐘壁、秋季抄本及庭前補足三種證物，三輪拍證成功 +6；救世可繼承，最後一粒米回響僅在灶火一場 |
| missing_proof_sacrifice | 85 | 六證皆空、三次留白 −4，未翻盤仍續行；以己代石的自我犧牲完結，不繼承；無最後一粒米回響 |

共 188 動作、71 個不同場景／戰鬥上下文、246 種 selector、11 個動態 fallback 場景／命令組合、8 次亂數呼叫。實際輸出 `--verify` 二次重生相等。生成的單行 JSON 可存為短期私人 QA 附件，也可由上述指令在 CI 同次建置重新產生；不應把參考產物當成原生遊戲資料。

**未覆蓋／未驗收**：第一章完整三日探索、交易、全部職業、所有 27 身世組合與委託分流、第一章戰鬥、四季其他職／稅途及事件時機、文字覆寫、旅伴決裂、六證全部錯配與撤回、雪線及 734 密信其他取信法、其餘七頭目、另八終局／40 筆其他去向、跨引擎原生存讀及讀檔後回溯、支援的完整 RNG 範圍、畫面/聲音、獨立編輯器、Godot/Windows 實機都**不能由這兩條路線證明**。後續 G2/G3 可基於真正新局增加 trace、分開 seed 案例，保留已批准的原生 QA 門檻。