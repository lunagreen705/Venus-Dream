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

## 原生 G2 三欄獨立存讀（deterministic replay v1）

G2 host 不讀 JS 或 G1 存檔，更不把舊執行期 state 直接轉成原生 state。三個獨立儲存欄只接受當前 source-validated 的序章、登記、免費訪地、支援的 deterministic 章首事件與 hub 商店行囊操作。介面為 `runtime/chapter1/save_replay.gd`：

- 儲存檔身份：`format=venus-godot-g2-save`、`schemaVersion=1`、`replayVersion=g2-deterministic-v1`、精確 `snapshotSha256`、原始 `projectId`、完整 `gameVersion`、`phase`、合法 `prologueChoices`、已接受的 `commands`、`stateSha256`。只含命令／ID 與完整執行期狀態的 canonical SHA-256，不含直接反序列化的 state 或私密全文；digest 是損壞檢查，不是反作弊簽章。
- 各欄固定於 `user://g2-deterministic/<snapshot sha256>/slot-{1,2,3}.json`，同一 Godot project user 資料下獨立 namespace，不共用 G1 或 JS 路徑。開發原始資料與未來經審核的玩家資料投影各自有自己的 SHA 和存檔 namespace；尚不做跨版本／跨資料投影或 JS/G1 匯入。
- 讀取從已驗證 reader 新局重新執行合法 G1 選項、真實 guild handoff、逐個當前確實 available/supported 的 native selector。拒絕未知／過量命令、額外欄位、無效版本，並同時核對實際 RNG callable 消耗與 reducer 的 `rngCalls=0`、原 input state 不被修改、終點 phase/view 及完整 state digest。若某個已接受操作尚未支援重播或含亂數，整條當前 run 不可安全儲存，不能只漏記該步；目前未接入戰鬥 RNG durable log。
- UI 新增三欄選擇、儲存／讀取與不覆寫任何檔的重新開始。確認未完成時不能存讀。只記真正 accepted commands，取消與不合法命令不入紀錄；存檔前同樣重新完整重播並比對當前 state。讀取失敗不安裝部分重播結果、不更新當前遊戲進度。
- 每欄寫到同目錄的獨立暫存檔、flush、讀回解析/重播並核對位元 hash，再檢查舊檔未變後 rename；舊檔損壞或不相容則原 bytes 留原位，不覆寫，也不妨礙其他欄的有效存讀。失敗清自己建立的暫存檔，不刪舊檔。這是當前原生 Linux 驗收，未驗 Windows 磁碟/實際硬體或同時跨程序競爭；不宣稱完全宕機交易或版本遷移。最大 4,096 accepted commands、1MiB record，全部拒絕截斷；後續長程與有亂數存檔另需 durable contract。

原生 UI 驗收用 P2a 實際 economy／temple oracle，各原始完整 state 群組 hash 同既有測試。必須使用新建立的測試資料目錄，測試會拒絕普通或已有欄位的目錄：

```sh
node Source/exportEconomyHostParity.cjs "$PWD" /tmp/venus-economy-host.json
node Ports/Godot/tests/chapter1/generate_temple_reference.cjs "$PWD" /tmp/venus-temple-parity.json
TESTDIR="$(mktemp -d)"
mkdir -p "$TESTDIR/data" "$TESTDIR/config" "$TESTDIR/cache"
XDG_DATA_HOME="$TESTDIR/data" XDG_CONFIG_HOME="$TESTDIR/config" XDG_CACHE_HOME="$TESTDIR/cache" \
  godot --headless --path Ports/Godot --script res://tests/check_g2_save.gd -- "$PWD/App/venus.json" /tmp/venus-economy-host.json /tmp/venus-temple-parity.json
```

驗收 PASS：3 個獨立欄位、5 次完整寫入（含有效原欄覆寫）、7 次精確 reload、14 個損壞／不相容原始檔保留、2 個故障配接器注入的 RNG 拒絕，G1 sentinel bytes 不變。真實按鈕從序章中途 reload 繼續登記、buy/sell／拒絕操作、先 Philo 後 temple 場景中途 reload、完成閱讀返 hub 後 reload。測試不操作或搬移任何真實玩家存檔。

## G2c：原隊規律訓練及祈禱文重訪

本切片只在獨立 G2 host 掛載兩個已驗域：

- `combat.gd` 以 `Combat.new(book,true,true)` 顯式啟用 **普通** 鐵血訓練完整原生流程：真實 warrior `guild.01`、第一動機 `guild2.01`、未耗時／未交易／無武裝和隊伍的 yard 入口，原作實際動態正常進行／取消，六個交鋒命令，原本的勝／負／撤退結算與 report 回 hub。保留 source ID、血量、SP、能量、架勢、turn/log/XP/flags/ledger。原生 UI 顯示當前 HP/SP、對手 HP、能量、招架、回合和實際戰鬥 log／結算摘要，未宣稱原 JS 圖形演出 parity。原作 spare/進階/裝備/其他職業/隊友、更多戰鬥及難度選單不在此切片。獨立模型原生與 JS 驗證 3 條序章×2 個受控難度，12 勝／6 負／12 撤、102 flow/108 turn/162 views/234 refusals、0 RNG；實際 native UI 不種入 difficulty，只走目前預設 iron 模式。
- `events_temple_revisit.gd` 由同一真實 hub 選項、能力檢查進入已驗 pause、Elin 初遇、祈禱文重訪及 deterministic orders。原祈禱閱讀後（或先 Philo 再閱讀）已驗時段和 custody 才可動作。保留原作 low-trust 留文與額頭證言、實際移交後喪失祈禱物證和金錢帳冊，不能冒充較高信任來源歷史。已驗的 Elin/祈禱/命令和解與自由取消照原規則，現行 `orders.05` 隨機交涉仍顯示但禁用，高信任、送件、隊伍等未驗 hook 保持閉合。獨立 native 69 contexts/501 traces/4701 full state transitions/1987 views/0 RNG。
- 以上原生模組的 host 部署只增加原作現時提供的 selector + entry_status 的已驗部分。跨域未驗之已交易→照原祈禱/訓練與完成祈禱、Elin、交鋒後再交易組合明確封閉，並非改變遊戲正式規則；UI 顯示未驗原因。真正合法免費移動仍維持。同一地點的原 JS visit 是精確 no-op，native UI 已標為目前地點、不生成假操作。

G2 deterministic replay v1 **加法相容擴充**：只增加已驗的普通訓練動態 selector（null key、實際 to hub/battle、occurrence 0/1）及六個實際 battle command ID；重播仍需當前 host 真的 offered 且 domain 通過完整 gate、actual RNG 0。JSON number 的合法整數 occurrence 正規化為 int；未知／不支援／有 RNG 路徑不持久化。舊 G2b 相同 snapshot 的 deterministic 日誌可照原規則讀取；舊 host 對未支援的新增命令正確拒絕。真實 native 普通交鋒本身不耗 RNG，但 host 已注入實際 RNG callable 並獨立計數；任何未驗實際抽取仍封鎖存檔。沒有任何戰鬥亂數 durable log 或跨版本資料遷移的聲稱。

```sh
node Ports/contract/export_drill_flow.cjs --repo "$PWD" --out /tmp/venus-drill-flow.json --ref VERIFIED_COMMIT
godot --headless --path Ports/Godot --script res://tests/check_drill_flow.gd -- --snapshot "$PWD/App/venus.json" --fixture /tmp/venus-drill-flow.json
node Ports/Godot/tests/chapter1/generate_temple_revisit_reference.cjs "$PWD" /tmp/venus-temple-revisit.json
godot --headless --path Ports/Godot --script res://tests/chapter1/check_temple_revisit_reference.gd -- "$PWD/App/venus.json" /tmp/venus-temple-revisit.json
# UI + save tests each use its own freshly provisioned XDG dirs:
for test in drill_host temple_revisit_host; do
  TESTDIR="$(mktemp -d)"
  mkdir -p "$TESTDIR/data" "$TESTDIR/config" "$TESTDIR/cache"
  fixture=/tmp/venus-drill-flow.json
  [ "$test" = temple_revisit_host ] && fixture=/tmp/venus-temple-revisit.json
  XDG_DATA_HOME="$TESTDIR/data" XDG_CONFIG_HOME="$TESTDIR/config" XDG_CACHE_HOME="$TESTDIR/cache" \
    godot --headless --path Ports/Godot --script "res://tests/check_${test}.gd" -- "$PWD/App/venus.json" "$fixture"
done
```

實際 native UI PASS（同 P2a pinned JS/snapshot）：

- Drill host 15 條真實鐵血路線（6 勝/3 負/6 撤），54 entry/cancel/return + 54 turn hash、87 live source views、68 atomic refusals、3 次**實際交鋒中及返 hub 後 replay reload**、0 RNG。
- Revisit host 42 真新局代表性路線，387 次實際 native state transitions + 12 次同地點 no-op 完整 state hash、167 visible scene hashes、18 留文／13 移交／9 和解、404 atomic refusals（5 個實際 source rolls）、1 次實際 custody/truce 後 reload、0 RNG。
- 上述是獨立確認的 deterministic 子集，不是任意組合 RPG 或第二部、原生 Windows 實機、原生完整 UI/藝術/聲音已驗收。後續若啟用實際離城、旅程、其他戰鬥和存檔遷移，須另外 exact source 對照及能力閘門。

## G2d：真正從第一部序章到原普通結局

`events_departure.gd` 只在 native host 實際抵達當前 source offered `hub.03`、action 4 並已有原私禱文保留與額頭證言、Elin、已簽署的和解、確切 custody／watch／XP／ledger 狀態時開放。已驗原 `depart/road/altar/symbol/bargain/resolve/return/pennyDesk/after/lastDream/end` 場景與完整規則從共享資料導出；保留原作取消離城、真正和平解決、謀定回報／明確跳過副請求、原有回憶與 4 種 ordinary endings，不改 canonical 內容、不由 fixture 製作新故事或跳關。源中其他路線、判定、隊伍、未驗支線劇情依實際顯示需求保留或禁用；轉交祈禱文的另一真實和解路徑也不能冒充已證明的保留路線。

`engine.eligible_for_arc(state)` 只在當前實際出現原普通終局並由 Departure 驗證 original flags、report/custody 與沒有剩餘選項時為真；`engine.snapshot_path` 及 `reader.snapshot_sha256` 為同一已核對 snapshot。此 G2d host 顯示原結局名稱及後續銜接資格，但沒有假裝第二部已可開啟。往後 G3 host 必須在實際終局接受 G2 的合法 `entry_path`／deterministic `accepted_commands` 再全路徑重播並核對 state digest，不能載入任何種子／任意終局 dictionary。G2 三欄獨立存檔可以保留完整已驗終局；第二部後的 save/replay 自己需驗收。

```sh
node Ports/Godot/tests/chapter1/generate_departure_reference.cjs "$PWD" /tmp/venus-departure-parity.json
godot --headless --path Ports/Godot --script res://tests/chapter1/check_departure_reference.gd -- "$PWD/App/venus.json" /tmp/venus-departure-parity.json
TESTDIR="$(mktemp -d)"
mkdir -p "$TESTDIR/data" "$TESTDIR/config" "$TESTDIR/cache"
XDG_DATA_HOME="$TESTDIR/data" XDG_CONFIG_HOME="$TESTDIR/config" XDG_CACHE_HOME="$TESTDIR/cache" \
  godot --headless --path Ports/Godot --script res://tests/check_departure_host.gd -- "$PWD/App/venus.json" /tmp/venus-departure-parity.json
```

獨立源規則 native 驗收 P2a：63 真實 contexts、408 個從原新局完全到終局的和平路徑、5,100 complete state-group transitions、4,284 intermediate view + 408 terminal view，原四類 ordinary ending 均到達 arcReady。真實 native host 代表性仿真按鈕驗收另包含 20 條完整第一部路徑／4 種結局（6 pilgrimage、6 awake、4 invite、4 reversed），280 個源 prelude 命令＋250 個完整 exit state hash、210 intermediate + 20 terminal source views、529 個拒絕操作保持原 state/log、所有 4 個結局各一次實際 native terminal save/reload，0 RNG。沒有以測試終局直接指定出場資料。此為已證明可完成第一部的有限和平路線，並不代表其餘戰鬥／不同派系／隊友／支線等完整 RPG 已等價。

## G3 逐步真原生銜接：到實際公審判決（完整第一條跨部路線的已驗子集）

原生 `ui/chapter1.tscn` 的實際 G2d ending 終局新增 source CTA「前往灰堰村　·　第二部」。只在當前 source 地方事件／和平終局真實可延續且完整 accepted replay 沒有失效時可按。新的 `ui/journey.tscn`／`journey.gd` controller 必須接收同一 validated chapter engine、實際 terminal state、G1 path 及 G2 accepted commands；在另建 engine 開始部二前先重新重播、比較完整 state digest 和本版 snapshot identity，再由 `runtime/journey/state.gd` 的實際 `begin_from_chapter1` 提交。失敗保留原 G2 場景與進度；成功才掛載同視窗 sibling controller 並關閉 G2 scene 的按鈕、鍵盤與存讀控制。隱藏的原 G2 終局和已獨立儲存的 G2 欄位原 bytes 不受影響，沒有 sample 或 JS 存檔匯入。當前旅程 host 明確未提供 G3 存檔／回溯，CTA 建議先存第一部終局。

`runtime/journey/{state,travel,middle,hearing,routes}.gd` 的已驗證 world/journal/ledger sync、實際四季路線後的特定中段城裡通往三部公審、真正來源物證的選擇與 3 輪公審，均需同一 source option/selector、全 state hash 和 RNG 契約。native UI 允許真正已驗前置、指定已驗 source options；條件／多義或未驗交鋒等保留禁用，不能把 fixture 當場景執行。原本公審 1–6 證據、7 略過、8 提交的固定數字鍵不因實際選項變動而重新編號；畫面渲染當前持有的證物與已發生庭審紀錄，不提早顯示未取得的證物或未作選擇關係。實際警告行為需玩家確認；取消不變更 state。最後提交的實際 +6 公信與判決 state 是已驗結果；此 hearing-stage host 顯示真正判決保留，沒有假交鋒或沿用舊庭審按鈕。

```sh
node Ports/Godot/tests/journey/generate_middle_reference.cjs "$PWD" > /tmp/venus-middle-parity.json
godot --headless --path Ports/Godot --script res://tests/journey/check_middle.gd -- "$PWD/App/venus.json" /tmp/venus-middle-parity.json
TESTDIR="$(mktemp -d)"
mkdir -p "$TESTDIR/data" "$TESTDIR/config" "$TESTDIR/cache"
XDG_DATA_HOME="$TESTDIR/data" XDG_CONFIG_HOME="$TESTDIR/config" XDG_CACHE_HOME="$TESTDIR/cache" \
  godot --headless --path Ports/Godot --script res://tests/check_live_journey_chain.gd -- "$PWD/App/venus.json" /tmp/venus-middle-parity.json
# Independent native UI proofs (same exact source snapshot, hash-only temp files):
node Ports/Godot/tests/journey/generate_ui_reference.cjs "$PWD" /tmp/venus-g3-ui.json
godot --headless --path Ports/Godot --script res://tests/journey/check_journey_ui.gd -- "$PWD/App/venus.json" /tmp/venus-g3-ui.json
node Ports/Godot/tests/journey/generate_middle_ui_reference.cjs "$PWD" /tmp/venus-g3-middle-ui.json
godot --headless --path Ports/Godot --script res://tests/journey/check_middle_journey_ui.gd -- "$PWD/App/venus.json" /tmp/venus-g3-middle-ui.json
```

P2a exact native model PASS：29 first-chapter + 42 journey commands（含 12 新中段），全 state-group/full state fingerprints、六個來源證據、+6 flipped hearing、69 rejects，未驗交鋒阻擋。**實際整個 native host**另 PASS：9 原序章按鈕，29 first-chapter + 42 journey 真選擇，42 source view hashes，76 atomic refusals，四次原警告取消/確認，真正 terminal CTA／beginArc、+6 原公審結果、交鋒閉合、既有 G2 save 原 bytes 不改。這是可實際操作的跨部流程到公審判決，不代表完整第四部／最終結局、完整所有路線、交鋒、原生 Windows 實機或正式媒體已驗收。所有 fixture 只在私人 QA 暫存及重新產生。

## G3 late host：一條真正可操作至 Salvation 終局的完整來源路徑

在上面的已驗公審路徑獨立 stage 基礎上，新的 `runtime/journey/{state,late,encounters}.gd` 從同一 actual state 只擴充原作已驗的正向公審破圍、護心鏡線索與秘密保留、原北境交接／mediation 官道、兩場完整源交鋒 encounter 4/8、及原最後抉擇。這些還是用實際 source selector、當前 offered/available/supported 和完整 source transaction hooks，不是自造捷徑。握有的公審證物、trust +6、consent 3、實際戰鬥與場景變更、最後的原 Salvation 路徑與當前人物 fate/延續標記具備逐步完整 state hash 證據。未驗判定／其他交鋒 command/替代分歧、任意 rollback／重寫自動存檔、下一部均禁用，無新增 canonical 劇情或規則。

實際 native journey host 交鋒顯示當前原 life/full、敵 hp/max、poise/cap、資源/奧義/包紮、盾/古誓柱、source 回合／預測／log，並依當前 verified encounterId/turn 的 source option 身份接受已驗命令；過期/偽造或未驗選項拒絕。真正最後畫面以 source view 顯示五位人物現行命運、inheritance outlook、實際 trust/consent、及下一部延續資格。沒有假啟用 rewind 或 sample。G2 已保存終局繼續保留原 bytes，G3 自己的 save/replay（含實際 RNG 耗用）另需獨立驗收。

```sh
node Ports/Godot/tests/journey/generate_late_reference.cjs "$PWD" > /tmp/venus-late-parity.json
godot --headless --path Ports/Godot --script res://tests/journey/check_late.gd -- "$PWD/App/venus.json" /tmp/venus-late-parity.json
node Ports/Godot/tests/journey/generate_late_ui_reference.cjs "$PWD" /tmp/venus-late-ui.json
godot --headless --path Ports/Godot --script res://tests/journey/check_late_journey_ui.gd -- "$PWD/App/venus.json" /tmp/venus-late-ui.json
TESTDIR="$(mktemp -d)"
mkdir -p "$TESTDIR/data" "$TESTDIR/config" "$TESTDIR/cache"
XDG_DATA_HOME="$TESTDIR/data" XDG_CONFIG_HOME="$TESTDIR/config" XDG_CACHE_HOME="$TESTDIR/cache" \
  godot --headless --path Ports/Godot --script res://tests/check_live_journey_chain.gd -- "$PWD/App/venus.json" /tmp/venus-late-parity.json
# 上一個 middle fixture 亦可用同一 live test 驗全部 42 步，終點
# 僅原 verified squad 破圍入口開放（此為有意新增能力，非舊規則改壞）。
```

P2a exact independent native model PASS：29 first chapter + 42 pre-verdict + 31 later，含實際 13 encounter turns，所有完整 state fingerprint、168 原子拒絕、實際 final & inheritance。native late UI 自身 proof 73 journey 操作、13 真交鋒、過期 turn / source label / 390/1000 版面 / 5 人 fate 與 inheritance source 對照。**實際 single native host** PASS：9 真序章選擇、29 first-chapter + 73 journey 真選擇（13 encounter turns），42 pre-verdict + 18 later + 1 final source views，13 實際 combat resource panels、176 atomic refusals、4 次 source warning 確認，+6 trust / 3 consent / 原 Salvation end & inheritance，G2 save 原 bytes 未變。從真正新局開始到真正原終局，不以 prepared trace 當可玩 state；這是 **一條** 明確已證完整來源路線，並不聲稱已等價其他原結局、所有分歧、所有戰鬥、原生 Windows/正式媒體或後續部。

### G3 第二個完整已驗終局：Sacrifice（不冒充延續資格）

同一實際 host 和來源資料另開已驗的 source path：只持有真正祈禱文，原四季 ledger 路線，庭審三輪實際空白提交、−4 trust 判決後的同源護送／交鋒／北境保留線索，原最後 replace 選擇。僅新增已驗的實際原 option gate 與 source 世界/人物/證物投影；並不允許任意正負公審路線混搭、其他戰鬥選項或其他結局。終局畫面根據 source 顯示真正 5 位 fate、−4 score／3 consent 與 **不符合延續資格**（無 tag、沒有杜撰 outlook/續作）。正向原 Salvation 全部 source hash 同先前通過。

```sh
node Ports/Godot/tests/journey/generate_sacrifice_reference.cjs "$PWD" > /tmp/venus-sacrifice.json
godot --headless --path Ports/Godot --script res://tests/journey/check_sacrifice.gd -- "$PWD/App/venus.json" /tmp/venus-sacrifice.json
TESTDIR="$(mktemp -d)"
mkdir -p "$TESTDIR/data" "$TESTDIR/config" "$TESTDIR/cache"
XDG_DATA_HOME="$TESTDIR/data" XDG_CONFIG_HOME="$TESTDIR/config" XDG_CACHE_HOME="$TESTDIR/cache" \
  godot --headless --path Ports/Godot --script res://tests/check_live_journey_chain.gd -- "$PWD/App/venus.json" /tmp/venus-sacrifice.json
```

同 P2a native source proof 29+32+31 轉移/13 原交鋒/154 rejects、每個完整 state hash 及原 final view 比對。真正統一 native UI host PASS：9 原 prologue、29 first-chapter + 63 journey 實際玩家按鈕（13 交鋒回合）、32 pre-verdict + 18 later + 1 final source views、13 實際戰鬥資源畫面、162 原子拒絕、8 原警告取消/確認，−4 trust、3 consent、真 Sacrifice fates/不可延續，原 G2 slot bytes 未變。同版正向 actual host 9+29+73，175 atomic refusals，其他 source/戰鬥/final view/hash 驗收同前。這是兩條完整可操作已核對來源的路線，不是全部原結局或所有分歧均已完成。

### G3 四條明確完整來源終局（實際 native host）

在已驗 Salvation / Sacrifice 兩條 source path 基礎上，獨立增加原作現有選項上的兩個終局：灰堰村實際 farewell 至 `mortal`（在第二部終局、公審未開始、初始 trust −4、consent 1、無延續資格／無虛構 outlook），及原正向公審與已驗北境／交鋒後的 control / rule 至 `power`（trust +6、consent 3、原 `dominion_backlash` 延續標記）。兩者皆由同一實際 G1/G2 path 接入 native journey；source final rows、fates、截至終局的全部 accepted state effects 和 source view hash 均對照。不開放未驗最終分歧／rewind/下一部，不混搭四路以外的未驗效果。

```sh
node Ports/Godot/tests/journey/generate_mortal_reference.cjs "$PWD" > /tmp/venus-mortal.json
node Ports/Godot/tests/journey/generate_power_reference.cjs "$PWD" > /tmp/venus-power.json
godot --headless --path Ports/Godot --script res://tests/journey/check_mortal.gd -- "$PWD/App/venus.json" /tmp/venus-mortal.json
godot --headless --path Ports/Godot --script res://tests/journey/check_power.gd -- "$PWD/App/venus.json" /tmp/venus-power.json
# Each final source fixture (mortal/power/late/sacrifice) runs the live host
# acceptance in its own freshly generated XDG data/config/cache directory:
TESTDIR="$(mktemp -d)"
mkdir -p "$TESTDIR/data" "$TESTDIR/config" "$TESTDIR/cache"
XDG_DATA_HOME="$TESTDIR/data" XDG_CONFIG_HOME="$TESTDIR/config" XDG_CACHE_HOME="$TESTDIR/cache" \
  godot --headless --path Ports/Godot --script res://tests/check_live_journey_chain.gd -- "$PWD/App/venus.json" /tmp/venus-mortal.json
```

同 P2a pinned source 真正整個 native host 四條 source routes 全部 PASS（各自 9 原序章＋29 第一部 real commands／實際 CTA 重播銜接、G2 獨立存檔保持原 bytes）：

| 原 ending ID | Journey commands | 真 encounter turns | 前段／後段／終局 source views | 原子拒絕 | source 警告確認 |
| --- | ---: | ---: | --- | ---: | ---: |
| salvation | 73 | 13 | 42+18+1 | 174 | 4 |
| sacrifice | 63 | 13 | 32+18+1 | 161 | 8 |
| mortal | 24 | 0 | 24+0+1 | 47 | 4 |
| power | 74 | 13 | 42+19+1 | 177 | 4 |

同 source 的實際交鋒 UI 資源 panel 覆蓋每一個已驗 active turn；原 final 5 fates/原延續資格/同意值等全 hash 精確。不宣稱全 10 原結局、任意支線或完整原 JS 媒體/美術等價。獨立 UI 390/1000 版面測試是關閉 viewport stretch 的 logical reflow 檢查，並非現行 project 在實際 390 physical px 下已驗閱讀性；Windows 實機/正式輸出與 physical 窄屏政策仍另驗。此 frozen 四路 host 仍明確沒有 G3 持久存檔，後續獨立 accepted command＋實際 draw replay 版本另驗。

## G3 持久重播存檔及新局入口直接繼續旅程

`runtime/journey/save_replay.gd` 增加 G3 獨立三個欄位，並在原先的 G2/JS/G1 独立身份之外存放於 `user://g3-journey-replay/<snapshot sha256>/slot-{1,2,3}.json`。新 native G2 入口可直接選「繼續已儲存的旅程」，不必人工再完成第一部；**仍** 從這個欄位原來的 accepted path 重建整個 G1/G2 真終局／資格、同源 `beginArc`，然後重建每一個 G3 accepted action。G3 active scene 也有獨立存讀控制；不修改任何第一部存檔或其他程式的存檔。

- `format=venus-godot-g3-save,schemaVersion=1,replayVersion=g3-recorded-rng-v1`、精確 snapshot SHA／原 projectId/gameVersion，包含 parent `g2ReplayVersion` （目前 `g2-deterministic-v1`）、G2 的 prologue 選擇和合法 accepted commands、G2 terminal hash、實際 `beginArc` entry hash、逐步 G3 accepted commands 及最後完整 fingerprint。無原 runtime state 字典作為可讀入進度，不存原敘事全文。每 G3 step 僅持久化 `{selector,rngCalls,draws,stateSha256}`。
- 每個實際被接受的 source selector（含 court stamp 或 encounterId/turn）先經過當前真實 view available/supported 和原 source reducer；每個真正發生的 RNG callback 收集實際 double 的精確 IEEE-754 8 bytes little-endian hex，非 PRNG seed、非四捨五入 decimal。原 JS `Math.random` 是 [0,1)；Godot randf 的上端值用精確數值運算限制為小於 1。拒絕非有限值、負值（含 sign-bit negative zero）、1/更大值、錯誤 hex、額外/缺少/未真正消耗的 draws、不同實際 RNG 計數、每一步 state SHA 差異、source 不一致、未知欄位或 selector/stale stamp/turn；不接受任何 arbitrary 路線或部分讀入。
- 正常新局實際 RNG draw 經 accepted source effects 後才記錄在 log；拒絕命令、取消警告不寫 log。讀取只以已記錄 draws 供給重播（不從實際玩家 RNG 再 roll）；讀入後未來的實際新動作仍使用 runtime RNG，未宣稱重播預定的未知未來 draw。任何超出已驗 log/容量的 run 不可安全儲存，不截斷/漏記。最大 4,096 G3 commands、每個 64 draws、2MiB record。
- 各欄安全寫法與 G2 獨立：讀取舊欄是否完整可重播、對當前完整 live state 重播比對、同目錄暫存與 flush／bytes SHA＋重新解析驗證，舊 hash 確認未變才 rename。不覆寫不相容/壞檔原始 bytes，其他好欄可繼續讀取；同時跨程序競爭、完全宕機交易和 Windows 實際磁碟另需驗證。開發資料/玩家投影資料的 exact SHA namespace 互相獨立，不做跨 release/資料匯入。
- 進入或載入新旅程失敗，原 G2/G3 當前進度與可見 scene 不變；成功須在同一 validated source 終點有合法可顯示 view，才切換 native 控制。modal 警告未完成前不能存讀。現在原作 rewind / 下一部仍未驗收，不因三欄存檔變成可執行。真正完全已驗終局（含不符合延續資格者）可獨立存讀。新增 G2 入口/存讀控制的垂直 page scroll 與 slot control wrap，解決此桌面驗收流程中的跨內容按鈕可達性；未改 frozen `project.godot` 全局 viewport/preset，因此不另宣稱實際窄手機可讀性。

```sh
node Ports/Godot/tests/journey/generate_save_reference.cjs "$PWD" > /tmp/venus-income-save.json
node Ports/Godot/tests/journey/generate_late_reference.cjs "$PWD" > /tmp/venus-late-parity.json
godot --headless --path Ports/Godot --script res://tests/check_g3_income_replay.gd -- "$PWD/App/venus.json" /tmp/venus-income-save.json
TESTDIR="$(mktemp -d)"
mkdir -p "$TESTDIR/data" "$TESTDIR/config" "$TESTDIR/cache"
XDG_DATA_HOME="$TESTDIR/data" XDG_CONFIG_HOME="$TESTDIR/config" XDG_CACHE_HOME="$TESTDIR/cache" \
  godot --headless --path Ports/Godot --script res://tests/check_g3_save.gd -- "$PWD/App/venus.json" /tmp/venus-income-save.json /tmp/venus-late-parity.json
```

同 P2a exact source **7 個原隨機收入可能結果／140 個 native 原 state transitions** 跑到第四季，完整源指紋與 exact binary RNG range/codec 重播 PASS。實際 native UI PASS：三個獨立欄、4 次完整寫入、3 次 active reload＋3 次從 fresh host 的 startup resume、19 個壞檔／不相容原始 bytes 保留、1 次真實 runtime RNG draw（測試固定 seed，原 7 buckets 中同一 source state SHA），之後實際四季18步逐步完整 hash、實際交鋒中與 Salvation 最終場景各重讀後仍相同、1000×700 原 native desktop 4 個存讀/重新開始/繼續旅程控制經 page scroll/focus 可達、8 次實際 source warnings。原 G2 slot SHA 不改。這些 fixture 只含源 stable selector、數字、SHA 及實際 RNG outcome hash，測試不讀寫任何原玩家檔案。

## G3 nine-route actual host + durable terminal replay（九個已核對的原終局分支）

此獨立候選將先前四路 native UI／來源規則與已驗 G3 replay-save 保留，加入 Story/QA 原 source 已驗的 possession、fanaticism、pure_love、mutual_fall、godslayer 五路。在同一 verified P2a snapshot 下，每次用**實際 G1 新局與真 native 第一部按鈕**完成第一部（對應 context0 或 context1），原 eligible terminal CTA 重播銜接、實際旅程選項／警告／交鋒，直到原有終局/fates/inheritance；不是 sample、fixture state 或故事跳關。Godslayer 實際涵蓋此路線新增已驗的第 9 交鋒，完整 21 回合。原有未驗其他選擇、弱/未知 context、交鋒替代按鈕、回溯、下一部仍 fail closed。某些同名選項在另一原 context 並不因此開啟。不改既有人物命運／正式故事規則、不宣稱所有組合均可。

`tests/check_live_journey_chain.gd` 以明確 allowlist 的九個 source fixture format 與固定對應 pre-verdict/later/encounter coverage gate，接受每個 source hash-only 原路線（另外保留以前的 middle-only 回歸）。每一次 UI source action 不只比對完整全狀態 SHA 及 source scene / combat panel，亦確認真正 accepted G3 replay command、state digest 和來源 RNG count；終局都實際寫入獨立 G3 slot 並 readback/reload，保留 G2 原 slot bytes；不存在任意起始/終局 state 安裝。這些 fixture 不落入 repository 或玩家包。

```sh
# Each generator reads the built native JS source and produces a private
# temporary state/view hash-only proof outside the repo.
node Ports/Godot/tests/journey/generate_late_reference.cjs "$PWD" > /tmp/venus-salvation.json
node Ports/Godot/tests/journey/generate_sacrifice_reference.cjs "$PWD" > /tmp/venus-sacrifice.json
node Ports/Godot/tests/journey/generate_mortal_reference.cjs "$PWD" > /tmp/venus-mortal.json
node Ports/Godot/tests/journey/generate_power_reference.cjs "$PWD" > /tmp/venus-power.json
node Ports/Godot/tests/journey/generate_possession_reference.cjs "$PWD" > /tmp/venus-possession.json
node Ports/Godot/tests/journey/generate_fanaticism_reference.cjs "$PWD" > /tmp/venus-fanaticism.json
node Ports/Godot/tests/journey/generate_pure_love_reference.cjs "$PWD" > /tmp/venus-pure_love.json
node Ports/Godot/tests/journey/generate_mutual_fall_reference.cjs "$PWD" > /tmp/venus-mutual_fall.json
node Ports/Godot/tests/journey/generate_godslayer_reference.cjs "$PWD" > /tmp/venus-godslayer.json
for route in salvation sacrifice mortal power possession fanaticism pure_love mutual_fall godslayer; do
  TESTDIR="$(mktemp -d)"
  mkdir -p "$TESTDIR/data" "$TESTDIR/config" "$TESTDIR/cache"
  XDG_DATA_HOME="$TESTDIR/data" XDG_CONFIG_HOME="$TESTDIR/config" XDG_CACHE_HOME="$TESTDIR/cache" \
    godot --headless --path Ports/Godot --script res://tests/check_live_journey_chain.gd -- "$PWD/App/venus.json" "/tmp/venus-${route}.json" || exit 1
done
```

同一 P2a pinned source exact nine **實際 single native host** 全部 PASS（每條均經 9 source prologue 選擇＋29 第一部實際命令，原 terminal CTA 及 G3 terminal save/reload 1 次）：

| 原終局 id | Journey commands | 實際 encounter turns | 前段／後段／終局 source views | 原子拒絕 | 原警告確認 | 原始 trust／consent |
| --- | ---: | ---: | --- | ---: | ---: | --- |
| salvation | 73 | 13 | 42+18+1 | 174 | 4 | +6 / 3 |
| sacrifice | 63 | 13 | 32+18+1 | 161 | 8 | −4 / 3 |
| mortal | 24 | 0 | 24+0+1 | 47 | 4 | 初始 −4（無公審）/ 1 |
| power | 74 | 13 | 42+19+1 | 176 | 4 | +6 / 3 |
| possession | 75 | 13 | 43+19+1 | 178 | 4 | +6 / 0 |
| fanaticism | 74 | 13 | 42+19+1 | 176 | 4 | +6 / 3 |
| pure_love | 73 | 13 | 42+18+1 | 174 | 4 | +6 / 4 |
| mutual_fall | 73 | 13 | 42+18+1 | 173 | 4 | +6 / 4 |
| godslayer | 82 | 21 | 42+19+1 | 209 | 4 | +6 / 4 |

真正 native 交鋒 panels 在每一個 active encounter turn 驗目前 life、敵血、energy/will、poise cap、原 forecast/log/rune/shield 等；原 5 fate 與 source inheritance yes/no/tag/echo 全一致，原不具延續資格者不出現偽假 outlook。G3 讀存全路徑用 source 封閉 gates 與實際 RNG log。Player 的原公審固定證據焦點修補已合併：同輪切換 proof 回復對應的新 stamped button，不復用已失效 selector；獨立 focus 實測保留 scroll。G2 同一原生 chapter host desktop scroll 修補另有 39 真實場景、10 hub 以前 overflow 情境、245 focused accessible controls、21 真 Tab、8 expanded schedule 讀存/重新開始可達檢查（原 state/terminal hash 不變，1000×700 scale1），未改 project stretch；邏輯窄屏檢查不代表目前實際 390 px 視窗 / Windows/mobile 全驗收。

此為九個原終局**各一條**完整實際 native 已驗路徑與各自 terminal 存讀，未宣稱尚未實際 UI 驗證的第十路線或所有原作分歧、全部交鋒、作者/編輯器完整移植、後續部、原 native Windows binary 或全媒體等價。

## G2 recorded RNG v2：原 Vera／merchant／時間裂縫兩證人至 Awake

獨立 `runtime/chapter1/events_blank_note.gd` 依實際已核對的 source route 加入原 Vera 與商人、真 portraitSketch 與 canvasSeal、既有 road/altar.09、實際 `time_rift` 兩頁證人連線、以及原 Awake／blank note 終局資格，既有已驗祈禱文和平離城域仍保留獨立 gate。原 native host 只在來源實際選項及實際已驗 sourceLinks 提供操作；兩頁原 witness text/identity 已具備才加入 time_rift actual source-link，已完成連線才允許原後續選擇，不容許自造旗標／跳步。原 merchant.02 用實際 2 個 runtime RNG draws（原 2d6 規則），實際 ordinary success/fail、near-miss 的 spend/pass pending 兩條 settlement（不重抽、0 額外 draws）完整支援；未驗其他分歧/roll/跨域任務仍封閉。原資料 projection 若需 road.variant3 label，必須由已授權 source exact label 產生最小 `presentation.playerRoadVariants` runtime table（不是原 editor metadata），後續玩家包另驗投影／資料身份；現行本階段 proof 使用原 private snapshot。

舊 `venus-godot-g2-save / schemaVersion=1 / g2-deterministic-v1`（bare deterministic selectors）保持原 file path 與來源 replay 相容，並非改寫所有舊存檔。首次接納原 RNG step 或 source-link/push recorded step 後選擇明確 `replayVersion=g2-recorded-rng-v2`；v2 可保留原 bare deterministic prefix，但之後須完整逐步 `{selector,rngCalls,draws,stateSha256}`（即使之後 step 的 RNG 數是 0），不允許漏記或混入未記錄 suffix。舊 v1 不接納偽裝成舊版的 recorded entry。相同 slot namespace 保留舊使用者資料身份；新版只在舊有效欄可完整 replay 和玩家明確儲存時覆寫，舊 app 對未知 v2 拒絕並保留原始檔。G3 recorded save 本身已有原 G2 replay 契約欄位，現在允許明確 v1/v2 且需與實際 G2 command path 一致；舊 G3 v1 parent path 仍可讀。

- 共用 `runtime/replay_rng.gd` 提供精確 IEEE-754 little-endian double 8 bytes hex 的編解碼、[0,1) finite/fixed range、拒絕錯誤 hex/NaN/負 sign-bit。G2 v2 實際 accepted selector、真正 sampled draw 個數、完整 state digest 必須重播一致；沒有用骰面或近似 decimal 代替原實際 draws。實際 native host 先在 detached input 執行，拒絕實際 draw 計數與 reducer 所報不一致或 input mutation 的故障配接器（不再接受一半 state），然後才提交完整 state。已拒絕 action 不進 log。
- 新 selector `{kind:"source-link",id:"time_rift"}` 與 `{kind:"push",action:"spend"|"pass"}` 只允許原 domain 在當前真正 offered/available/supported；v2 每個 step 存 exact selector & source-state fingerprint。任何偽造 link、非 pending 的 push、missing/extra/invalid RNG draw、改 roll 導致 hash 差異、错误 version/source 均拒絕；壞檔保持原始 bytes，其他 slots 仍可讀。
- pending merchant near-miss 目前可以實際儲存、restart & 讀回完整骰面、原 pending state、再選 spend/pass；不重新按 merchant.02／不重抽。真正 G2 terminal Awake 及 blank-note 顯示原 eligible-for-arc CTA，recorded source terminal 可完整 replay；第二部使用這個真終局才可實際 handoff（新 G3 Desecration 路線需另行整合及 proof）。

```sh
node Ports/Godot/tests/chapter1/generate_blank_note_reference.cjs "$PWD" /tmp/venus-blank-note.json
node Ports/Godot/tests/chapter1/generate_blank_note_merchant_reference.cjs "$PWD" /tmp/venus-blank-merchant.json
TESTDIR="$(mktemp -d)"
mkdir -p "$TESTDIR/data" "$TESTDIR/config" "$TESTDIR/cache"
XDG_DATA_HOME="$TESTDIR/data" XDG_CONFIG_HOME="$TESTDIR/config" XDG_CACHE_HOME="$TESTDIR/cache" \
  godot --headless --path Ports/Godot --script res://tests/chapter1/check_blank_note_controls.gd -- "$PWD/App/venus.json" /tmp/venus-blank-note.json /tmp/venus-blank-merchant.json
```

P2a actual native host v2 PASS：真實 Awake 和 merchant 的四類 source routes（ordinary success/fail、near-miss spend/pass）共 64 post-prologue actual controls / 5 routes、2 visible witness checks、2 pending push no-reroll、10 exact sampled runtime RNG draws（各 test seed 獨立得到同 source 骰面）、24 recorded v2 steps、6 次 v1/v2 寫入、7 次 exact reloads（含 v1 prefix、v2 pending/終局）、8 個壞原始檔保持不變，真正 Awake 原資格。舊 G2 v1 三欄/5 寫/7 讀/14 壞檔/2 RNG refusal regression 全 PASS；source 故障配接器在實際 live 命令中報錯 RNG count 時現在原子拒絕，不安裝錯誤 state 或記錄。沒有宣稱 arbitrary G2 roll / 開放所有原事件，也沒有跨版 JS/G1 player save 匯入。

## 真正第十原終局路徑 Desecration：G2 v2 + G3 recorded RNG v1 各自實際重播

同一 native host 在原九個完整終局路徑之外，加入已驗真實新局 Vera/merchant/portrait/兩證人連線到 original Awake+blank_note 的 G2 source context、實際 native eligible CTA 到 G3、原四季與空白公審、原護心鏡實際 2-dice check、同源 13 encounter turns、原 Desecration final。這是第十個既有 original source ending ID 的一條完整可操作 native route，不是遊戲所有其他支線／原 check 結果／戰鬥變體已移植。當前 host 只開 source 真正 offered + 已驗 gate，不因另一 variant 同名而濫開。原 blank-note domain 配已核對投影 road.variant3 exact runtime label，乾淨投影不能帶作者 editor 原表；本 source proof 使用 pinned P2a 原資料，投影需自己的 exact hash/source equivalence。

原 merchant.02 以實際 native RNG 結果得 2 draws，寫入 G2 recorded-RNG-v2 log，包含 exact binary double hex 與各步 state fingerprint；實際 source link/pending push 仍獨立 gate。第十路徑的已驗 G2 終局先實際 native v2 save/load 再按來源 CTA，G3 controller 重播相同 G2 v2 logs，再以實際 G3 wax/check 2 draws 進行同版世界/判決/繼承。真十終局的 G3 save 包含 parent replay v2 identity 及獨立兩個 G3 consumed draws，實際 fresh startup resume 重建原 G2/G3 路徑，G2 slot bytes 不動。舊 v1 G2/G3 同 snapshot records 仍 exact 可重播，不改成虛假 raw state。

為精確測試真實 native RNG 所回傳值，僅測試 seed6 (merchant) 和 seed116 (wax)，不在 production 強制種子／抽值。G3 source JS oracle 使用這兩個 native test seeds 的原實際 double 數字，並由 JS Buffer.writeDoubleLE 額外輸出每個 draw 的 exact bit hex：Godot JSON 對浮點 decimal 誤差可偏一 ULP，不能以解析 decimal 再 encode 冒充原 draw。此 test wrapper 和原 default hash-only source core fixture 相互獨立，後者完全不改。另從真實 pre-wax state 實際另存欄位、fresh startup replay 的隔離測試分支用 real RNG seed 出現原 failed check 骰面；實際失敗 state、無再次 check 選項、原 accepted draws logged、失敗狀態能 reload，不能偷偷重新抽骰。原主要已驗成功路徑 state/hash/log 沒被此隔離 test branch 改變。這不是給 production 任何免費重抽捷徑，也不宣稱已驗其他所有 failure 的後續玩法。

```sh
# Default core JS test fixture (not the actual native test draw oracle):
node Ports/Godot/tests/journey/generate_desecration_reference.cjs "$PWD" > /tmp/venus-desecration-core.json
godot --headless --path Ports/Godot --script res://tests/journey/check_desecration.gd -- "$PWD/App/venus.json" /tmp/venus-desecration-core.json
# Real native seed/test-source hex fixture, no raw state or production RNG override:
node Ports/Godot/tests/journey/generate_desecration_native_reference.cjs "$PWD" > /tmp/venus-desecration-native.json
TESTDIR="$(mktemp -d)"
mkdir -p "$TESTDIR/data" "$TESTDIR/config" "$TESTDIR/cache"
XDG_DATA_HOME="$TESTDIR/data" XDG_CONFIG_HOME="$TESTDIR/config" XDG_CACHE_HOME="$TESTDIR/cache" \
  godot --headless --path Ports/Godot --script res://tests/check_live_journey_chain.gd -- "$PWD/App/venus.json" /tmp/venus-desecration-native.json
```

獨立原樣 source-based native model 九個先前終局＋第十 Desecration 全通過：原 9 G1 choices、22 G2 source commands、32 pre-verdict + 32 later（13 true encounter turns），2+2 原 RNG draws 及原 failed-wax gate，原 state/view/fates/inheritance hashes，204 拒絕。實際整個真正 native live host 第十路徑另 PASS：9 原 G1 + 22 first-chapter + 64 journey（13 encounter turns），32 pre-verdict + 19 later + 1 final exact source views、13 實際 combat resource panels、165 atomic refusals、8 source warning cancellations/confirmations、原 −4 trust / 0 consent / actual Desecration fates & dominance inheritance，1 exact G3 terminal save/reload、G2 v2 prior slot 原 bytes 不變；2 G2 + 2 G3 確切實際 sampled draws，1 separate failed-wax no-reroll replay（2 test draws）、1 fresh startup actual final resume。該 rebase 使用相同原 native four/nine stage controls+durable save protocol 及已獨立核對的 source-link/roll 輸入，未改 canon。

完整原 10 個 ending ID 已各有至少一條 native 實際完成路徑之證據；個別尚未 port 的 source side quests／可選交鋒／branch combinations、回溯、後續部、正式音樂/配音/電影／完整作者工具，及 Windows 成品真的匯出/實機操作，不得從這些 10 終局 proof 推論全部完成。原私人 source/projection 禁止外洩和任意資料 identity cross-load。

### 已驗收終幕返回與閱讀介面（獨立 polishing stage）

原十條已驗證路徑及 G2/G3 source replay identity 不變。G3 終幕提供「回旅程入口」，不是偽造新的主選單：保留原掛載的第一部終局／由啟動時選擇存檔所保留的原始 G2 入口。僅由當前已掛載的旅程 controller 在實際支援的終局發送返回訊號；有任何未存 state/log 先由該 controller 顯示明確不保留未存進度的確認。確認後不自動儲存、不覆寫 G2/G3 槽、不重開原局；移除舊 sibling 控制與輸入，恢復原 G2 state、phase、entry path、accepted command log、replay flag、save/load/restart/entry 選項。重複掛載不累積舊 callback。重新選擇現存旅程欄仍走原 source+recorded-RNG replay。

閱讀介面：原 16/17/19/21/23 尺寸，不變更玩法、戰鬥按鍵、資料或選擇；日誌只讀地從當前已驗證 state 顯示真實隨身物、證據歸屬／連線、已經完成的聞見與終幕記錄，不揭示未持有證物，讀取中不能執行敘事指令。已驗證實際桌機 1000×700 閱讀介面，不宣稱物理 390px Windows/mobile 或所有未移植分支可用。

額外 native tests（使用各自新建 XDG_DATA_HOME/CONFIG_HOME/CACHE_HOME，私人原 App/venus.json 和先前原 JS 產生的 hash-only fixture，禁止實際玩家檔）：
- tests/check_journey_host_return.gd：實際 Mortal 24旅程 choices；未存返回取消／確認，返回原第一部終局、相同已存前綴重新執行、真終局再存、乾淨返回、新啟動載入後乾淨返回共三次原 host 完整恢復。兩類儲存槽 bytes 不變，已釋放舊 sibling 且無殘留 signal。
- tests/journey/check_ui_polish.gd：實際 Salvation source view、3 日誌／recap、15 原尺寸變更、未存取消／確認／乾淨返回、重讀相同已存終局，state/log/disk 未被閱覽或返回更動。沿用 tests/journey/generate_late_ui_reference.cjs REPO OUT salvation。
- VENUS_TEST_REQUIRE_PARENT_RETURN=1 tests/journey/check_desecration_polish.gd：沿用 tests/journey/generate_desecration_ui_reference.cjs REPO OUT 產生原 source bit-exact oracle；實際十號原路徑與所有原 22+64 選擇及 4 draws、3 原樣空欄筆記/已連線證物日誌、5 尺寸且閱讀 viewport ≥450px、1 未存返回取消、1 真 parent 乾淨返回及重新載入。保留原獨立 check_desecration_ui 的預設原驗證結果。
