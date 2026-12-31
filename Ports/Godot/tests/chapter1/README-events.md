# Godot G2 本地事件薄切片：菲洛與古籍館末頁

候選驗收來源是 P2a `dbd318521eda8f0247fc14cfa5332a0138e49683` 的實際已建置 JS 遊戲（game SHA256 `ae97698633b095a71f7b195c028f2550dfc56664c031e5297bf415bf77d5e56b`、snapshot SHA256 `7ff549f9bb3eaba841068d8811297aac1e54017cf06040a40ab0449c28611ff9`）。不增加原作場次、台詞、選項或數值；不是完整第一章或 Godot Windows 版。

## 設計

`runtime/chapter1/events.gd` 依現有 portable snapshot 的 scenes、variants、district、dialogue、effects 讀取場景、角色、條件、原生 choiceId 與效果。宿主使用 `Events.new(book, state_core, city)`：

- `entry_status(hub,selector)`：純能力檢查，`{ok,reason}`；只判已支持且源資料允許的選項，不執行事務。
- `enter(hub,selector)`：重新驗證，按原 hub 選項記錄歷程並切入事件；既有 cost 提示不代表先耗時。
- `view(state)`：保留原 title/speaker/text/actorIds/options/order/art，明示可見但不支持的選項。
- `apply(state,selector,rng)`：只接受當前顯示的 `{kind:"choice",choiceId:"..." }`，複製 state 後套效果，返回 `{ok,state,error,rngCalls}`。當前確定性薄切片不消耗 RNG。資料缺失、陌生條件、未審作者覆寫、超出場次/時段/其他城內任務/交易/隊友/戰鬥/短時情境，不進行轉移。

第一個時段（actions=0）從古籍館選 `hub.library.philo`，三種答覆走 `philo2` 的兩種研讀或自由退出；研讀完成消耗一主要時段，下一時段可選 `hub.library.folio` 拓印或取消；第二個時段結束依原作封館。保留 archive／philoMet、copy、已知新詞 `Philo_Neologism` 間關係；不把僅研究古籍視為取得證物。

角色數字、關係、派系、文字、時間事件均用現有欄位。StateCore 提供 persona；City 提供 clock_projection／event_changes／schedule。只在這個已證薄切片中實作 liveWatch 1/2、XP、Philo 同步的 Knowledge cards/tier、PartyAndCast/canon336/witness 及時鐘投影；未聲稱其他人或時段已支援，未重寫 StateCore 早期狀態。後續共享 hook 應以本次 full state hash 回歸後提取，避免不同模組重覆更新資料。

古籍館封門後，酒館版可顯示依原 variant 的文字與角色，但這輪不執行其更晚時段的節點。原生 UI 宿主須依 entry_status 標支持狀態，不因為看得見便強行 apply。後續 `depart/road/altar/.../return/pennyDesk/after/lastDream/end` 與原生 journey G3 不由此模組承諾支援。

## 隔離重現

在建置好的完整 JS candidate checkout 執行：

```sh
node Ports/Godot/tests/chapter1/generate_events_reference.cjs . > /tmp/venus-events-reference.json
godot --headless --path Ports/Godot --script res://tests/chapter1/check_events.gd -- "$(pwd)/App/venus.json" /tmp/venus-events-reference.json
```

實際 JS oracle 透過 test335/G0 的空白 save 容器從 `g.vStart()`、註冊戰士與同一動機、前往古籍館開始；非玩家存檔／非重播生成資料當作原生 runtime。原生測試透過已驗的 G2a 新局/registration 路徑產生同樣 hub，再獨立執行事件。其輸出檔僅 source 指紋、輸入識別碼、view/state-group SHA256；不包含正式原稿正文或完整狀態存檔。晚段的另案 view 是對照真正 JS 路線的畫面雜湊，原生用隔離只讀構造狀態查 variant，並測不能執行。

**Godot 4.8 Linux headless 已實際通過：** 13 條新局局部流程（12 組 3答覆×2研讀×2拓印/取消 ＋ 1 初遇取消）合計 62 步；逐步完整 state group hash、title/speaker/body、演出 art、角色順序、選項 ID/文案/去向皆相符；驗證純 entry_status、不可見命令、封館、晚段不支持及缺社交資料拒絕。未跑瀏覽器、編輯器 UI、Windows 原生實機，未完成其他第一章節點和後三部原生。

後續旅程驗收依另存 `Tests/Parity` 的兩條真新局 JS traces：先完成共用體制與本地動態行為、角色、交易、第一章戰鬥和報告入庭門檻，再擴展第二至第四部的四季、六證、密信、遠征與已核原作十個結局；每次測正反狀態和存讀，不能將 trace 當成 runtime 自動製成假遊戲。
