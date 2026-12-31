# 維納斯之夢 Godot G1：私人原生序章驗證

這是獨立 Godot **4.8.stable.official.6b1d9928d** 原生 GDScript 薄切片，不是現行 JS 遊戲的發行替代品。從 `fire337` 到抵達 `guild` 為明確界線；公會選擇、職業登記、行程、打鬥、交易、旅程、結局仍須逐段實作與驗證。此目錄不含作者原稿、開發 snapshot、劇情 fixture、圖像、聲音或玩家存檔。請勿把原始完整 snapshot 公開發布。

## 開啟與測試

先取得已由 JS 測試驗收的同一個建置，驗證其內容與程式。參考 [G0 契約](../contract/README.md)，在倉庫根目錄生成 v2 fixture：

```sh
node build.cjs --test
node Source/exportParity.cjs --ref P2a-approved-candidate --output /tmp/venus-g1-parity.json
python Ports/contract/check_parity.py --fixture /tmp/venus-g1-parity.json
```

本驗收需 Godot 4.8，使用絕對路徑（Windows 也可使用已安裝的 Godot，但此版尚未完成 Windows 實測）：

```sh
godot --headless --path Ports/Godot --script res://tests/check_prologue.gd -- --snapshot "$PWD/App/venus.json" --fixture /tmp/venus-g1-parity.json
godot --headless --path Ports/Godot --script res://tests/check_ui.gd -- --snapshot "$PWD/App/venus.json" --fixture /tmp/venus-g1-parity.json

# 只在新建、明確隔離的 Linux user-data root 進行存檔破壞測試：
D=$(mktemp -d)
XDG_DATA_HOME="$D" godot --headless --path Ports/Godot --script res://tests/check_ui.gd -- --snapshot "$PWD/App/venus.json" --fixture /tmp/venus-g1-parity.json --isolated-save-dir "$D"
```

真實文字/選單 UI（本機從私人 snapshot 運行；請填此次已驗證來源的 SHA-256 值，必須與原始 artifact 完全相同）：

```sh
godot --path Ports/Godot -- --snapshot "$PWD/App/venus.json" --sha256 VERIFIED_SNAPSHOT_SHA
```

## 範圍與安全邊界

- `runtime/prologue.gd` 由 snapshot 實際合法的 choice ID、原資料的旗標/隱藏值/人格效果和目標場景計算轉移。它不載入 fixture，不把圖當遊戲流程；不執行任意程式碼。G1 僅接受靜態去向、flag/hidden/trait、有限白名單 `$get`、`$if` 與基礎條件；未支援的選項欄位、表達式、原稿補丁、場景變體或界線外狀態明確拒絕。未選的表達式也通過靜態白名單檢查。需要同一個 snapshot 指紋及 G0 比對證據，不能用任意新改稿推論已等價。
- 依原 JS `Source/canon336.js` 的 `tell336`，原樣套用共享資料 `content.dialogue.tell336.past1/wake` 既有文字前置／後置（精確換行）；無新增情節、無素材重製。驗證中逐前綴比較 title/speaker/body、可見選項順序與原標籤 SHA-256，以及 actor ID。原作者文字只在私人 native UI 讀取展示，不進測試 fixture。語氣附加欄位 voice、場景與立繪圖像、CG/VFX、背景/環境音與實際音畫演出尚未實作、驗收；角色 ID 相同不代表立繪或表演已等價。
- `ui/main.gd` 為最小文字介面（標題、說話者、正文、選項、重新開始、G1 獨立保存／讀取）。按數字 1–9 或選項、Tab/Enter 鍵盤操作，PageUp／PageDown 捲動正文；重新繪製後取有效焦點。到達公會明示停止，不偽造額外選項。未聲稱已完成正式 CJK 字型、整體版面設計、窄螢幕觸控、真實螢幕閱讀性或全部無障礙模式，實際桌面與手機測試另列。
- `runtime/save_identity.gd` 的 G1 存檔只在玩家按下保存時寫入本專案獨立 `user://g1-prologue-<完整 snapshot hash>.json`（格式 `venus-godot-g1-save` v1）。保存 choice ID 路徑、專案/版本/內容指紋；讀取由初始狀態重播每個合法選項，不接受直接跳到未知節點、不同來源或任意狀態。既有壞檔不覆寫，臨時檔寫入和原檔變更檢查在同一目錄；Linux 隔離存檔測試已驗，非跨平台交易性保證，Windows 和多實例測試未完成。從未讀 JS 玩家存檔、永久圖鑑或備份。

## 該次已驗證證據

在本機 P2a `dbd3185` 已建置資料上重新生成 fixture（P2b 包裝變更未更改這些來源檔）：

- JS game SHA-256：`ae97698633b095a71f7b195c028f2550dfc56664c031e5297bf415bf77d5e56b`
- snapshot SHA-256：`7ff549f9bb3eaba841068d8811297aac1e54017cf06040a40ab0449c28611ff9`
- project SHA-256：`68490e09e72f087aac5585453d2c357fc7ea243be3c47cdcd7652b9d0fbea01f`
- v2 fixture SHA-256（標籤 `P2a-dbd3185`）：`bc715b9d075bdd3f876b6bf576ad67682416da55cbc07b82a6ef3aa90bbca80f`

Node deterministic、Python 全前綴比較、JSON Schema draft 2020-12、Godot 4.8 Linux headless 原生引擎與 UI 測試：4,374 完整終路、6,567 個狀態／文字視圖、26 個獨立 choice ID、12 個場景、零 RNG 消耗，actor ID 與可見選項標籤 SHA 全通過。另實測非法選項、錯來源、未知選項欄位、真實按鈕訊號/停止邊界、乾淨重開及隔離存檔往返和壞檔保留。這是指定 G1 證據，不是原生 Windows 玩家包、後續章節或全部資產的驗收。

下一階段應先固定公會與第一章的 JS 互動契約、事件狀態及正負 trace；另增原生查詢、行程與交鋒，禁止直接把 trace fixture 當成遊戲引擎。
