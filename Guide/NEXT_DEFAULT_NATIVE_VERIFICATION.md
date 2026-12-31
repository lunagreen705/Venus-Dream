# 3.7.5 下一階段原生私人候選驗證紀錄

本紀錄是已完成的私人候選驗證，不是公開發行或全面完成原作的聲明。先前網頁及 Windows 候選檔案維持不變。

## 已驗證範圍

- 普通預設遊戲的 31 條原作完整路徑（10 種原有結局）：原始資料及精簡玩家投影的原生實際操作、選項、狀態、亂數、存檔與返回入口。
- 7 條實際蠟印失敗路徑保留原始失敗、不可重擲及原版後續信件。
- 原有戰士普通訓練保留；後續七職業／裝備／進階訓練及其他自然戰鬥擴充獨立驗證，不在本候選內。
- 38 個既有原始 PNG、1 個由原始 Canvas 程式忠實衍生的 raster、11 個原始 SVG 衍生檔、13 個既有原始音訊和 6 個內嵌原始 PCM。
- 6,567 個 G1 狀態、293 個 G2 及 1,153 個 G3 原始媒體狀態；原有基礎訓練、原版音效／靜音／重播及存檔隔離。
- 私人候選不含影片、技術驗證模式、作者／編輯器原始資料。

## 精確來源及驗證

候選來源提交：5e4277cfc1f7c6455d5a95a71752af188362840c  
來源 Git tree：6ba317ac9d0f5f0847689097b5f028d403b3888c  
已驗證本機 scope：a32072e5b4841e54821b6e0afe8abe0e4f99481c6ca5d82df44d21ca95ea7033  
整合實測證明：d064272bf4124b4cc64c8483e58538441abc8a2dcb697954c10f7346b0c5b389  
本機開發 PCK：74cf3ff2a631c583c46e367ef16dcd4ae71e61395b9eee256be7fedd336e0646（109 檔、110 個封裝項目）

- 實際 Windows 驗證：[proof-only canonical retry](https://github.com/lunagreen705/Venus-Dream/actions/runs/52998699090)，成功。
- 實際 Windows 重新封裝驗證：[private delivery reproof](https://github.com/lunagreen705/Venus-Dream/actions/runs/52999511753)。真正的 EXE 驗證和四檔清單皆通過；GitHub artifact 上傳因帳號儲存配額失敗，並非遊戲測試失敗。
- Windows 實測證明 SHA-256：d4c495b82f2032620583e6150623fa7d39b7d235e5b7d0301236ce86d33d6833。
- Windows 內嵌 PCK SHA-256：6ab695811e4b5c8632df5cbd52e60ad115b618e75680b2ec1daa6cb914ecabad。

## 私人交付復原

使用同一官方 SHA-256 核准的 Godot Windows 模板與同一精確來源 stage，在本機重建。先獨立比較先前實際 Windows PCK 與其原始本機 PCK，驗證原始 raw `.bin` 檔案的 Windows 字典序與本機檔案遍歷順序之差異。保持所有原始 payload 位元組、引擎 metadata 與目錄項目不變，重現 Windows 實際 PCK 的精確順序及偏移，核對完整 Windows PCK SHA-256。將完全相同的 PCK 置入同一官方 Windows-target EXE 封裝；離線結果與兩次實際 Windows 測試的完整 EXE SHA-256、檔案長度一致。再獨立驗證 PE64 與 PCK 全部 110 項。

因此私人 ZIP 內兩個 EXE 與實際 Windows 驗收檔案逐位元相同；不能將本機重建誤稱為額外的 Windows 執行測試。四檔交付 manifest SHA-256 和實際 Windows finalizer 也完全一致。ZIP 已直接保存給原有私人檔案擁有者，未由 GitHub artifact 或公開發行交付。

| 檔案 | Bytes | SHA-256 |
|---|---:|---|
| VenusDream-NextDefault-Proof.exe | 123,878,496 | c79b4ffffa90d7953d660d0c81ba0cc59e215895bd7fa1e7af8a3bdc7fbcc40c |
| VenusDream-NextDefault-Proof.console.exe | 193,225 | 807045fc41f3a28a2340e142399b9985c39de764fee3f07dcd682da0596e9abe |
| README-TC.txt | 1,447 | 3632a5a7a34b8426a862470557c99047438b12192c97d4a19f6fd5a488ab21f7 |
| package-manifest.json | 3,148 | cb3a12526aacfad3fcac77678279e24e6cb0947632e057a85c7a830cd53b15be |
| VenusDream-3.7.5-next-default31-owner-private-windows-x64.zip | 54,079,350 | 9dc45a51a2c33fe319a1afd8126ac57d6a3c7e871a03431d914a98e7721654d6 |

Windows 實際測試涵蓋直接 EXE／console wrapper 啟動序章至公會、經核准的內建原始靜態素材及音訊解碼、實際靜音控制不改變遊戲狀態。未驗證 Windows EXE 逐一完整遊玩 31 條路徑、Windows 實機存檔回放、實體電腦或實際聽感。EXE 未簽章；不建議略過安全警告或關閉防護。

完整的更廣原作玩法須經獨立來源、投影、實際 UI／存檔／素材與後續候選驗證，不得把這份候選視為正式發行。
