# 遊戲與編輯器原始碼

從根目錄執行 `node build.cjs --test`。建置會重寫 `App/`，修改請落在原始碼及專案資料。檔名中的數字是模組最初加入的版本，建置仍引用這些檔案。

## 跨平台資料對照

| 要搬移的內容 | 來源與注意事項 |
| --- | --- |
| 場景 | [catalog.json](catalog.json) 收錄 90 幕原作及選項標籤。[core.js](core.js) 的 getScene、plainScene、routine 另含動態文本、條件與旅伴日程。 |
| 地區和自訂劇情 | [project.json](../Project/project.json) 中的 events 有 vow、knock、slipway 三組事件，另含職業、商店、敵人與演出。tideStudio 是原有專案 ID。 |
| 回憶與分歧 | [edition.json](edition.json)、[story335.js](story335.js)、[canon336.js](canon336.js) 處理身世、報告、證物轉手、承諾和結局。 |
| 排程與交鋒 | [ledger337.js](ledger337.js)、[combat337.js](combat337.js) 管理主行動、街巷短時、手記、檢定、破勢及戰利品。 |
| 人物與圖像 | [cast343.json](cast343.json)、[portraits343.js](portraits343.js)、[Assets](../Assets/) 記錄造型與情境。玩家版僅載入 001–056。後續造型、planner342.json 及三冊核對頁只供作者使用。 |
| 編輯與輸出 | [baseEditor.txt](baseEditor.txt)、[author335.js](author335.js)、[studio338.js](studio338.js)、[save.js](save.js) 負責編輯、檢查、保存及發布。遊戲與編輯器試玩共用引擎。 |

## Ren’Py 移植驗證建議

目前仍採用 JavaScript 引擎。可先用〈兩枚銅子的委託〉驗證新平台的對話、旗標與造型切換。保存原始節點鍵、角色鍵及存檔欄位，L、E、A 和人物製作編號僅供索引。分別追蹤事情是否發生、主角是否知情、物證由誰持有、證人是否願意出面。

- 一般報告後才提供委託，不扣 G、不推進六格行動。
- pennyReply 依立案、清帳或其他處理切換持單、鉗子或等待造型。
- 只有哥哥本人簽回才到 pennyBridge。承諾還鐘且仍持鐘才到 pennyBell。
- 對照 [test335.cjs](test335.cjs) 的路徑測試與 [test343.cjs](test343.cjs) 的造型測試。保留既有拼法 `Loin_PrepaidDeath` 和角色鍵 `lorin`。

## 額外工具

在 Source 內執行 `node demo.cjs` 可重建〈半杯酒〉獨立範例。Windows 啟動器原碼為 host.c，原建置環境為 Debian x64、GCC 14、binutils i386pep、Python 3 及 libLLVM-19。只在副本內執行 `bash compile.sh`，以免取代現成啟動器。片頭工程位於 cinema，重製需支援 OpenMP 的 C++ 編譯器與含 libx264 的 FFmpeg。
