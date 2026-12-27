# 遊戲與編輯器原始碼

從根目錄執行 `node build.cjs --test`。建置會重寫 `App/`，修改請落在原始碼及專案資料。檔名中的數字是模組最初加入的版本，建置仍引用這些檔案。

## v3.6.0 內容讀取順序

1. [content360.cjs](content360.cjs) 依 [manifest.json](../Content/manifest.json) 讀取 JSON、檢查參照並產生編輯器目錄。從 [build.cjs](build.cjs) 組裝遊戲與編輯器，兩者均可離線執行。
2. [runtime360.js](runtime360.js) 只讀取白名單表達式。每次取用都產生新選項，避免角色支援、攻防或編輯器補丁修改到下一輪的資料。
3. 角色、商店、敵人與地方事件採用已開啟的專案。場景會依序套用遊戲機制、演出變化、章節條件和作者改寫。舊 `source` 文字仍可讀取，有 `choiceId` 時優先使用編號。
4. [portable360.js](portable360.js) 供命令列與編輯器產生移植快照。[test360.cjs](test360.cjs) 測試格式、無效參照、未儲存改動及舊分支相容性。[移植指南](../Ports/README.md) 列出引擎邊界。

## 跨平台資料對照

| 要搬移的內容 | 來源與注意事項 |
| --- | --- |
| 場景 | [scenes.json](../Content/story/scenes.json) 收錄 100 個內建節點，含 90 幕可改寫原作及 249 個標籤。[core.js](core.js) 的 getScene、plainScene、routine 另含動態文本、條件與旅伴日程。 |
| 地區和自訂劇情 | [project.json](../Project/project.json) 中的 events 有 vow、knock、slipway 三組事件，另含職業、商店、敵人與演出。tideStudio 是原有專案 ID。 |
| 回憶與分歧 | [edition.json](../Content/story/edition.json)、[story335.js](story335.js)、[canon336.js](canon336.js) 處理身世、報告、證物轉手、承諾和結局。 |
| 排程與交鋒 | [ledger337.js](ledger337.js)、[combat337.js](combat337.js) 管理主行動、街巷短時、手記、檢定、破勢及戰利品。 |
| 人物與圖像 | [portraits.json](../Content/characters/portraits.json)、[portraits343.js](portraits343.js)、[Assets](../Assets/) 記錄造型與情境。玩家版僅載入 001–056。後續造型、../Content/author/art.json 及三冊核對頁只供作者使用。 |
| 編輯與輸出 | [baseEditor.txt](baseEditor.txt)、[author335.js](author335.js)、[studio338.js](studio338.js)、[save.js](save.js) 負責編輯、檢查、保存及發布。遊戲與編輯器試玩共用引擎。 |

## 正式設定與執行規則

- [chapter.json](../Content/rules/chapter.json) 保存王都排程、職業台詞、交易上限及難度設定。[chapter350.js](chapter350.js) 在遊戲、試玩與發布包共用。現行 JavaScript 仍負責分歧效果和部分條件。
- [compileCanon350.py](compileCanon350.py) 由四份 Word 正本抽取[作者表](../Content/author/canon.json)。正本未變時不必執行。換冊後先按篇名校正欄位定位，再由專案根目錄執行 python Source/compileCanon350.py，最後重建。建置會比對原稿雜湊並提醒資料異動。
- [author350.js](author350.js) 包含作者核對、終局規則與試算。第二部到第四部的數值表和模擬條件尚未成為完整章節。未結算的第二大章資格是 null，〈三人份的天明〉在此結束時為 false。
- [test350.cjs](test350.cjs) 驗證職業與身世交叉、談判及武解、正常路徑三筆同意紀錄、額度、難度、舊檔與十線條件。使用 node build.cjs --test 執行全套。
- 一般建置只需要 Node.js。若修改 [host.c](host.c)，可在 Source 以 Zig 0.13.0 重建 Windows x64 遊戲與編輯器啟動器。以下命令另存測試檔，驗收後再用正式檔名發布。

```powershell
zig cc -target x86_64-windows-gnu -Os -DGAME -DVENUS_CRT '-Wl,--subsystem,windows' -s host.c -lkernel32 -luser32 -lws2_32 -lbcrypt -o ../GameHost350.exe
zig cc -target x86_64-windows-gnu -Os -DEDITOR -DVENUS_CRT '-Wl,--subsystem,windows' -s host.c -lkernel32 -luser32 -lws2_32 -lbcrypt -o ../EditorHost350.exe
```

## Ren’Py 移植驗證建議

目前仍採用 JavaScript 引擎。可先用〈兩枚銅子的委託〉驗證新平台的對話、旗標與造型切換。保存原始節點鍵、角色鍵及存檔欄位，L、E、A 和人物製作編號僅供索引。分別追蹤事情是否發生、主角是否知情、物證由誰持有、證人是否願意出面。

- 一般報告後才提供委託，不扣 G、不推進六格行動。
- pennyReply 依立案、清帳或其他處理切換持單、鉗子或等待造型。
- 只有哥哥本人簽回才到 pennyBridge。承諾還鐘且仍持鐘才到 pennyBell。
- 對照 [test335.cjs](test335.cjs) 的路徑測試與 [test343.cjs](test343.cjs) 的造型測試。保留既有拼法 `Loin_PrepaidDeath` 和角色鍵 `lorin`。

## 片頭工程

[cinema](cinema/) 保留原始素材與渲染程式。重製需支援 OpenMP 的 C++ 編譯器與含 libx264 的 FFmpeg。〈半杯酒〉可在編輯器的「幻象劇場」中試演。
