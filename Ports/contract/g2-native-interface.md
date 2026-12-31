# Godot G2／G3 共用執行契約（G2a 登記子切片）

正式內容與規則仍由已核准的 JS 候選版（同一 commit／snapshot 指紋）提供；此為逐部分原生等價工程，不是整個原生遊戲已完成。

## 模組及責任

`Ports/Godot/runtime/prologue.gd` 與 G1 UI/存檔保持獨立，不修改已驗證 G1 協議。G2a 增加 `runtime/chapter1/`：

- `state.gd`：讀整份同版 private development snapshot，從 G1 reader 的合法 choice IDs 回放初始 state，保留原 JS 欄位、歷史、bond log、派生章首資料，不接受任意 fixture state。現在只核准了公會到首次抵達 hub 的 early projector；絕不能在更晚的 state 呼叫 `_derive_early` 來清空派生資料。未來應將後續 verified hooks 分層擴充而非以這個初值替代。
- `registration.gd`：公會 career 的原始六項及 project.careers 延伸一項（實際 `guild.variant7`），以及 guild2 三動機。沿用 source title/body/label/actor ID，精確重現已存在的 `decorate335` courierPast 回憶、`tell336.guild2` 與看見旗標，不增寫。
- `engine.gd`：各域 dispatch 與能力閘門，未註冊的 domain 不能執行；G2a registration 可產生首個 hub 完整 state；載入時顯式建構已驗 city 與 events 模組，`connect_city(module)` 供同源 capability 測試替換。另有獨立 `ui/chapter1.tscn`／`chapter1.gd` host 真實執行序章、登記、免費訪地及已驗的 Philo/Folio 限定事件鏈；原 G1 UI 保持原狀。
- 其他獨立模組各自實作與單獨驗收：`city_schedule.gd`（district 選項/正常訪地/日程），`events.gd`（有限已核准地方/人物事件），`economy.gd`（商店/庫存/裝備），`combat.gd`（檢定/戰鬥/訓練），`runtime/journey/`（後三部事件、物證公審、遠征、首章繼承、結局）。不允許多個域同時寫同一共用規則。超出當前能力清單清楚拒絕或標示未支援。

## API 與 state

constructor 持有同一 `book:Dictionary`（整份 snapshot，包括 `content/project/presentation`），只讀。原生 host 的 `load_snapshot(path,expected_sha256)` 核對 source；`enter_from_g1(path_ids)` 以 G1 reader 逐步回放，不能以 fixture 節點／棋盤作為 state 或執行圖。實際打包將另以經審核的玩家資料投影供應 runtime；這些原生開發測試不是公開玩家包。

`view(state) -> {ok,scene,error}`，scene 形如 `{node,title,speaker,text,actorIds,options:[{selector,label,available,supported,reason,to}]}`。selector 必須對應此時 JS 真的提供的命令；`available` 為可見原命令，`supported` 僅在 native 具備完整驗證行為。若未移植，仍可如實標示而不允許執行。

`apply(state,selector,rng:Callable) -> {ok,state,error,rngCalls}`。每個域先驗當前 state、實際 option、資料、時段、權限與條件，再於深度複製上執行，失敗不返回半修改 state、不改 input。資料與 state 分離，無全域隨機；若實際 JS 有亂數消耗，只透過注入 RNG callable 並記消耗次數。未支援欄位、查詢或條件拒絕，不丟掉它們假裝成功。域產出已執行 effects 的完整新 state，orchestrator 不再重複套用。

- 固定或實際 generated JS ID：`{kind:"choice",choiceId:"guild.01"}`。動態無 ID：`{kind:"dynamic",key:<實際 key 或 null>,to:<實際去向>,occurrence:<若需要消歧>}`，不創造假永久 ID。保留原可見順序；同名/同去向不能當成同一命令。
- 自由移動：`{kind:"visit",placeId:<實際地點 ID>}`（JS 僅 hub 時、actions < gate、地點存在；不消耗時段）。商店 `{kind:"transact",op:<buy/sell/equip/use>,itemId:<stable ID>}`。交鋒 `{kind:"battle",commandId:<實際命令鍵>}`。後三部以既有 `journeyKey`／local choice key（不以顯示文字）及 `beginArc`。
- 保留原 JS state top-level 欄位。特別是 `node/actions/day/slot/place`、`flags/trait/hidden/attr/relation`、`job/skills/gold/hp/maxhp/sp/maxsp`、`history/news/discovered`、`web{bonds,renown,locals,posts,cases,visits,log}`、`life{team,left,diary,work,used,outbound,pair}`、`pack{bag,worn,sold,bought,book,opening}`、`path{xp,track,record,fights}`，以及 `WorldState/Knowledge/ItemLedger/VenusState/Arc1_Meta/PartyAndCast/Arc2_WorldSeed/quill/canon336`。G2a 已證明完整章首 state group 雜湊相等，不能因此說後續衍生邏輯已完成。 `state.gd.normalized()` 將 JSON 精確安全整數轉為原生 int；`persona(s)` 由來源 trait 及 gates 計算。

評估 JS 規則需逐段保留 `getScene` 裝飾與條件、`chooseCore337` 真正效果順序、record／chronicle／liveWatch／settlePack、completed335／336／complete337 及 journal/derived 欄位。已知 city actions 以 `0..windows.gate=6` 計量；day=min(3,1+floor(actions/2))，slot=2 at 6 otherwise actions mod 2。更晚的 `eventChanges`／headline／liveWatch／earn 和 witness/consent 刷新各須由同一已驗 shared hook 或域內限定切片負責，不可重複計時、獎勵或寫旗標。不同語言須明確區別缺欄位、null、false，JS 真值、短路、限幅及整數，未知語意拒絕。

## G2a exact 證據與限制

`Source/exportRegistrationParity.cjs` 用真實 JS `vStart()`，三條代表序章（全 first／middle／last）各自走完 7 個 career、全部 3 個 registration motive。每步以原有測試配接器隔離空存檔容器；輸出 title/speaker/body/label SHA、actor IDs、完整 state 每一 top-level group 的 canonical JSON hash，不輸出原始敘事文字或玩家存檔。運行：

```sh
node Source/exportRegistrationParity.cjs "$PWD" /tmp/venus-registration-parity.json
godot --headless --path Ports/Godot --script res://tests/check_registration.gd -- "$PWD/App/venus.json" /tmp/venus-registration-parity.json
```

原生驗收 P2a 本機的已驗證 game `ae976986…`／snapshot `7ff549f9…`：3 條序章、21 career 選擇、63 動機選擇、每個 guild/guild2/首次 hub state group hash，guild/guild2 完整 view hash 與 choice order PASS。此證據為代表性真實新局測試，不聲稱全部 4,374 序章×21 登記組合皆跑過；G1 全序章等價另有既有驗收。

首次 hub 的 `city_schedule.gd` 已獨立對照 117 個可達 hub state、817 district views、4,212 個實際選項、1,053 次免費／封閉／無效移動、485 eventChanges。G2a engine 僅允許有效免費移動與經 `events.entry_status()` 核對的 library Philo/Folio 初始事件（`events.gd` 62 個實際 JS 新局轉移，完整 state group/view hash PASS）。後期 inn／其他事件、戰鬥終局、遠征等仍拒絕執行，即使已有獨立 combat 子模組測試；G2b 另驗證 hub 經濟 UI，未驗證的跨域組合仍停用。跨域整合及演出、實機 Windows、更多原生 UI、存讀、回溯待驗收。若有資料相容性或指紋改變，需重新建置與產生新 fixture。原始快照及產物資料不入玩家包或公開。

### G2a 真原生 host（與 G1 分開）

```sh
node Ports/Godot/tests/chapter1/generate_events_reference.cjs "$PWD" > /tmp/venus-events-proof.json
godot --headless --path Ports/Godot --script res://tests/check_chapter1_ui.gd -- "$PWD/App/venus.json" /tmp/venus-registration-parity.json /tmp/venus-events-proof.json
godot --path Ports/Godot res://ui/chapter1.tscn -- --snapshot "$PWD/App/venus.json" --sha256 VERIFIED_SNAPSHOT_SHA
```

host 驗收真實按鈕從火爐→七職登記→動機→首次 hub，完整 state/group 與 hub view hash，以及 7 個非目前地點實際免費訪地（全部 8 處有效位置之一為目前），並由另一條完整真實序章路線按圖書館→菲洛→研讀→Folio 5 步，逐步完整 state hash 相符。其他可見原命令仍顯示但停用、偽造命令拒絕；時間表與告示是唯讀實際來源資料。獨立 G2 host 暫無 G2 原生存讀/回溯（不使用 G1 save 當 G2），未驗實際圖形畫面或 Windows。

## G2b：原生商店、跑商與行囊

獨立 `ui/chapter1.tscn` host 在真實 hub 新增商店／行囊按鈕（返回原場景不耗時段、不改 state）。目前地點的商品、持有數量、現有裝備/附加能力、售價、現有庫存、回收價或跑商買家/剩餘收購額度、今日利潤額度、最新帳冊均來自同一個資料及當前有效 state；不接受自填價格或數量。畫面顯示不可交易的原命令理由，不偽造可用操作。出售裝備及最後一份麵包／墨／薑糖茶（當操作符合原作規則）有明確確認，取消保持狀態。只啟用 hub 中已驗證的 buy/sell/equip/remove/use；battle 中的藥水、尚未整合的戰鬥／物品任務不因獨立模組存在而開放。原 HTML 商店 UI 的完整排版、實際螢幕及媒體並未宣稱等價。

`engine.inventory(state)` 呼叫原生 `economy.view` 與唯讀 `inventory_details`；`engine.apply(...,{kind:"transact",op,itemId},rng)` 必須選當前確實 offered/available/supported 的 selector，重新核對 live state 並使用原作公式、資料與帳冊；不重複套 journal337。economy reducer 保留已驗 state 群組並更新實際受影響的 pack、金錢、裝備、物品/技能與 ItemLedger 投影。兩條真 JS 新局實際全 state hash 比對證實本切片這些 hook 足夠：

- 從全新登記後 hub 跑商、售罄、持有上限、裝備與卸下、正規售出、醒夢露、每日利潤上限、最後一份確認／取消以及 HP 滿的拒絕。
- 從已驗 Philo/Folio 額外事件完成後的真實 hub 再買賣與裝備，既有 journal/派生歷史保全。反向（已交易再進尚未積合的 Philo 路線）仍由該域 capability 拒絕，未假裝跨域全相容。

執行（測試資料只含 ID／數字與完整 state group hash，不是 runtime gameplay 或玩家存檔）：

```sh
node Source/exportEconomyHostParity.cjs "$PWD" /tmp/venus-economy-host.json
godot --headless --path Ports/Godot --script res://tests/check_economy_host.gd -- "$PWD/App/venus.json" /tmp/venus-economy-host.json
```

指定 P2a game `ae976986…`、snapshot `7ff549f9…` 的驗收：G2b 33 個 actual-source 步驟，18 正常交易、6 拒絕、3 確認／取消驗證，完整 state group（包含 FIFO、profit、trade journals、持有／裝備）雜湊全部相符。fixture 指紋 `b684f4794f5b42c0cbcb88d78c68d4772f8c12f5d5f1feb53fa3544fb41360c1`（臨時 QA 文件，不發布）。原有獨立 economy 57 cases（30 成功／27 拒絕）及 G2a native host 測試再次通過。不開放未驗戰鬥、後續劇情、原生存檔、Windows 發行與完整媒體。

## G2b：路西恩首次祈禱閱讀（獨立 temple domain）

同一 native host 在王都寺院的實際 `hub.temple.lucien` 原命令及 `lucien/lucien2` 原場景增加 `events_temple.gd`，沿用已證明的地方事件 shared reducer/clock/XP/relationship frame；host 分派僅使用已掛載 domain 的實際 selector，並重新經過 available/supported 與 `entry_status()`，不接受自創入口或直接寫 state。取消免費、可再次合法進入；完整祈禱閱讀回到 hub、套原時間／關係／文稿證物的投影。一般祈禱文持有與閱讀不等於後來的額頭證言或私人祈禱保管，原旗標不可冒充。只啟用已獨立證明的首個寺院事件（slot 0）或先完成第一次 Philo 研究後的寺院事件（slot 1），不是所有寺院事件。後期橋上相遇、重訪/處理命令、已買賣裝備後的跨域事件及先寺院再進圖書館事件仍停用；不擴大其他事件/戰鬥 capability。既有原作文本、選項順序、actor IDs、場景 art ID 保持原樣；這個文字 UI 尚未接入完整媒體。

以實際 JS 同版資料產生 hash-only fixture（不入庫、不讀取玩家存檔）：

```sh
node Ports/Godot/tests/chapter1/generate_temple_reference.cjs "$PWD" /tmp/venus-temple-parity.json
godot --headless --path Ports/Godot --script res://tests/chapter1/check_temple_reference.gd -- "$PWD/App/venus.json" /tmp/venus-temple-parity.json
godot --headless --path Ports/Godot --script res://tests/check_temple_host.gd -- "$PWD/App/venus.json" /tmp/venus-temple-parity.json
```

獨立寺院測試涵蓋 69 個真正登記 context、690 寺院 traces、2,139 完整 state group 轉移及 1,381 view 比較（含 1 後期橋上 view-only 對照）。實際 G2b scene host 由序章真按鈕進行四個有代表性 context（含第七職業／不同序章動機與兩種 prior Philo），每個各十條寺院路徑（含取消及重新進入），逐步對照同一 fixture 的 state 及原生按鈕、文本 multihash；反向跨域和偽造 selector 必須原子拒絕。
