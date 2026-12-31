# G1 原生舞台掛載：私人驗證用獨立 host

本切片把已核對的兩個 renderer 合成**獨立 Control**，不修改原 G1 主介面、
故事、選項、旗標、角色、資料或存檔。7 場使用原背景/原人物 atlas，
5 場使用 [hearth337 原程序 SVG](g1-hearth.md)。此為私人 G1 靜態舞台、
不是完整 Godot 玩家包、發行候選或 Windows 視聽驗收；不自動播放音樂、音效或影片，
galleryOnly 不變，CSS sepia/陰影、DOM stageInfo、其他效果/動畫尚未等價移植。

## 來源、封包與防洩漏邊界

[packageG1Stage.cjs](../../Source/packageG1Stage.cjs) 在建立本次 stage artifact 時
重新執行 `exportHearth337.generate`，自原同版建置實際 stage 輸出提取五個原向量。
輸出必須是 source checkout 之外全新的目錄，**只有**兩個檔案：

- `hearth.json`：原場次 ID、原 SVG bytes、雜湊、三種原 glow、來源/覆蓋證據。
- `stage-package.json`：固定相對名稱 `hearth.json`、實際 SHA-256 和 byte size，
  原 source snapshot/game SHA-256、私用 scope、`releaseApproved=false`。

不複製 `App/venus.json`、Project、Canonical 原稿、Assets 目錄、作者參考造型、
使用者檔案、絕對路徑、原生執行檔或任何新圖音。artifact 不含可自行執行的玩家遊戲；
runtime 仍由已驗權限的 source checkout 傳入原資產與同版 snapshot。
Host 檢查 package 目錄只含上述兩檔、含隱藏檔在內不得多餘或有 symlink，索引不得另指向
檔案或外部路徑；fixture 由既有 verifier 驗 raw SVG、標準化 SHA、原場次和 source/build pin，
不相信 artifact 的自報 hash 作為批准。

此 API 使用**原 build snapshot** 的精確指紋。另一份剝除作者資料的 projected player snapshot
即使語意相容也有不同 bytes/hash，現行 host 刻意拒絕它與舊 source fixture 達成虛假 pin。
若將來要做可攜私人玩家資料包，應另行明定、驗證原 source snapshot hash 與 projected snapshot hash
的關係、投影白名單及實際原生 package；切勿直接重新標示舊 fixture 的 snapshot hash。

## Native UI 整合（留給主 UI 所有人）

依賴既有 `runtime/g1_presentation.gd`、`runtime/hearth_presentation.gd`、
`runtime/media_manifest.gd`、`runtime/prologue.gd`。新增 `g1_stage_host.gd` 是可獨立掛載 Control，
host 只管理自己唯一的 stage child，不碰標題、speaker、正文、選項、設定、存檔或其他 UI sibling：

```gdscript
const StageHost = preload("res://runtime/g1_stage_host.gd")
var visual_host = StageHost.new()
# 由原 UI 所有人選擇舞台容器，原文字元件放在其外部。
visual_container.add_child(visual_host)
visual_host.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
# 與原 G1 engine pin 完全相同的 snapshot：
var ready = visual_host.open_sources(snapshot_file, snapshot_sha, asset_root,
    stage_artifact_dir, stage_artifact_sha, built_game_sha)
# 每次由 G1 engine 驗證並取得的新 state (包括 restart/load)：
if ready:
    visual_host.show_state(state) # 失敗亦會清除先前 stage，讀 last_error
else:
    visual_host.clear_stage()
```

`show_state` 先清舊舞台，按真正 G1 state 與原來源 renderer 描述選擇原圖或原程序 SVG，
不以 atlas 替爐火、不以其他圖替缺圖。如有 unknown scene/ID、缺圖、原件 hash 變更、fixture 跨版或
失敗：空舞台（文字繼續由 caller 負責），不留上一張圖；source 重配先清空。
`stage_status()` 僅回傳 node、renderer、穩定 asset/actor IDs 或程序/原 SVG hash、staticOnly，
不回傳原始 SVG、source 路徑、全專案、作者資料或 snapshot。
此 host 沒有 AudioStreamPlayer、VideoStreamPlayer、發行或自動播放方法。

## 可重現驗收（已建置同版 G1，Linux 原生測試）

```sh
node Source/packageG1Stage.cjs --repo /path/to/source --output /tmp/venus-stage-artifact-new
# 獨立測試用新目錄（兩次 package 及合成壞檔/多檔/symlink/空目錄，不含真作者資料）
node Source/testG1StagePackage.cjs --repo /path/to/source --output /tmp/stage-test-new
# 查看兩檔指紋與 built game/snapshot pin：
sha256sum /tmp/stage-test-new/package-a/stage-package.json \
  /path/to/source/App/venus.json /path/to/source/App/game.html /path/to/older/App/venus.json
# 用上列已確認的 pins，舊 snapshot 僅供拒絕測試：
godot --headless --path Ports/Godot --script res://tests/check_g1_stage_host.gd -- \
  /path/to/source/App/venus.json SNAPSHOT_SHA /path/to/older/App/venus.json OLDER_SHA \
  /path/to/source /tmp/stage-test-new/package-a PACKAGE_SHA GAME_SHA \
  /tmp/stage-test-new/tampered /tmp/stage-test-new/extra /tmp/stage-test-new/linked /tmp/stage-test-new/empty-assets
```

本次實際 G1 snapshot `7ff549f9bb3eaba841068d8811297aac1e54017cf06040a40ab0449c28611ff9`、
game `ae97698633b095a71f7b195c028f2550dfc56664c031e5297bf415bf77d5e56b`；
兩次完全相同 package descriptor SHA-256
`b4f40ea9fca3fa95ce4f12deeead354a2ef3e2ffd0a1a3b7f24d654695ab1b29`，
hearth SHA-256 `bc774f93a4277380cd2b75e95680031c3faef1f8199afef17f669504fb2ba55c`。
重新建置時必須重新生成與指紋核對。

Godot 4.8 headless 以實際 Control 掛入原生 scene tree：6,567 source prefixes、4,374 routes、
12 個不同 scene 皆掛實際紋理（7 靜態原圖、5 原 SVG）；
核對原 atlas/角色映射、外部文字不變、舊 stage 移除，拒絕 old/failed pin、變造 fixture、
多出的合成作者檔、symlink、未知 state 與缺 Assets。只有兩檔的 derived stage artifact。
Headless 掛載不是螢幕截圖、真實遊玩、Windows 原生匯出、發行包或 CSS/音畫等價證據。

