# 倉庫地圖與維護規則

**適用版本：** v3.7.5「北境遠征」及同基準私人候選版

**用途：** 協助作者、程式、美術與接手者快速找到正式來源，避免把建置產物、個人存檔或歷史紀錄誤當成現行內容。

先讀[私人候選版交接與驗收](RELEASE_CANDIDATE.md)以核對分支基準、驗收證據和玩家包隔離規則。以下既有目錄圖是 v3.7.5 開發基準，不表示所有候選平台已驗收。

## 1. 根目錄結構

```text
Venus-Dream/
├─ README.md                  專案簡介、玩法範圍與版本摘要
├─ 00_START_HERE.md           接手手冊、設定閱讀順序與驗收流程
├─ build.cjs                  唯一建置入口
├─ Canon/                     四份正式設定原稿（DOCX）
├─ Content/                   遊戲與編輯器共用的結構化資料
├─ Project/                   可編輯專案主檔與事件設定
├─ Source/                    遊戲、編輯器、資料驗證與測試程式
├─ Assets/                    美術、音訊、影片及場景素材
├─ Guide/                     交接、分工、驗收、評測與素材清單
├─ Ports/                     JSON 移植讀取器與跨語言檢查工具
├─ 維納斯之夢.exe             Windows 遊戲啟動器
└─ 維納斯之夢編輯器.exe       Windows 編輯器啟動器
```

## 2. 正式來源與責任邊界

| 內容 | 正式位置 | 維護原則 |
| --- | --- | --- |
| 世界觀、人物與系統原稿 | `Canon/` | 保留原稿；修訂另存新版。設定歧義交作者裁定，不以程式推測補成正史 |
| 劇情、角色、規則、選項與作者索引 | `Content/` | 依 `Content/manifest.json` 載入；新增或改欄位時同步更新驗證及測試 |
| 可編輯遊戲專案 | `Project/project.json` | 保存專案事件、角色、商店、規則及編輯器改稿；修改前先備份 |
| 遊戲與編輯器實作 | `Source/` | 修改來源檔及模板，不直接修改建置輸出；數字後綴是模組歷史命名，不代表可刪除的舊版本 |
| 圖像、聲音與影片 | `Assets/` | 保留素材來源紀錄，查閱 `Guide/素材來源.txt`；替換素材時同步檢查引用與圖鑑 |
| 分工、劇情與美術驗收 | `Guide/` | 現行工作看 `TEAM.md`；帶版本號的驗收報告保留為歷史紀錄，更新狀態時新增版本，不覆寫舊證據 |
| 跨平台參考與移植 | `Ports/` | 以遊戲實際資料格式為準；Python 工具是讀取與核對工具，不代表已完成 Ren'Py 或 Godot 移植 |

## 3. 產生檔、玩家資料與應提交內容

### 建置產物

- `App/game.html`、`App/editor.html`、`App/venus.json` 由建置程式產生，修改請回到 `Source/`、`Content/` 或 `Project/`。
- `.gitignore` 已排除整個 `App/`。ZIP 內即使包含建置後的 App，也不代表應把它提交到 Git。
- `Source/obj/`、`Source/sandbox/`、`Source/game`、`Source/ed` 與 `Source/cinema/renders/` 是本機或中間產物，不作為正式來源。

### 個人資料與敏感檔

以下資料應留在本機，不提交至倉庫：

- `Project/saves.json`、`Project/meta_profile.json`
- `Project/run_snapshot_*.json`
- `Project/*.writing`、`Project/previous.json`、暫存檔及備份檔
- API 金鑰、登入憑證、環境檔（`.env`）

發送測試包前，另行檢查 ZIP 內容以及玩家 JSON 內嵌字串，確認沒有個人進度、備份、作者原稿、完整作者索引或未核准素材。網頁包應是靜態且獨立的輸出，不能發布整個開發倉庫或 App/；Godot 使用相同批准內容契約但獨立存檔。

### Windows 啟動器

根目錄的兩個中文名稱 EXE 是目前文件所指的啟動器；`.gitignore` 排除的 `GameHost*.exe`、`EditorHost*.exe` 是不同的建置檔名。不要把兩者混為同一類，也不要因為檔案副檔名相同就批次刪除。

## 4. 建置與驗收順序

請在倉庫根目錄執行，使用專案文件指定的 Node.js 24：

```sh
node build.cjs
node build.cjs --test
node Source/checkHandoff.cjs
node Source/audit_story.cjs
node Source/testTeams.cjs
python Ports/venus_reader.py
python Ports/check_prologue.py
git diff --check
```

- `node build.cjs`：重建遊戲、編輯器與移植快照。
- `node build.cjs --test`：建置後執行 `Source/` 中符合 `test<number>.cjs` 命名規則的自動測試。
- `checkHandoff.cjs`、`audit_story.cjs`、`testTeams.cjs`：額外檢查劇情路徑、圖鑑／交接案例與分隊差異；不應因為它們沒有被上述測試命名規則自動收錄，就誤以為已執行。
- Python 讀取器與序章對照工具提供跨語言資料核對，不取代遊戲內盲測或 Windows 原生實機驗收。

提交前至少確認：

1. `git status --short --branch` 沒有個人存檔或本機產物。
2. 修改的每一項劇情／規則都有對應正反向測試。
3. 變更沒有破壞舊節點鍵、角色鍵、`choiceId` 或存檔欄位。
4. 測試回報清楚區分「已執行通過」、「只讀取測試程式」及「尚未實測」。
5. 發布玩家包與完整開發倉庫分開處理；不要把 Canon、作者索引或開發用移植快照直接當成玩家包。

## 5. 歷史文件與重命名政策

目前 `Guide/` 中同時存在現行工作文件與舊版本驗收紀錄，這是為了保留決策依據，不應只因版本號較舊就刪除。

- `README.md` 是專案入口與對外簡介。
- `00_START_HERE.md` 是接手順序、設定原則及完整驗收流程。
- `Guide/TEAM.md` 是兩隊分工和當前工單入口。
- `Guide/B3Review.md`、`B4Review.md`、`StoryReview.md`、`PlayerReview375.md` 等報告保留各階段的測試證據。
- `Guide/v3.7.2_更新與驗收.md` 是歷史版本紀錄，不代表目前版本仍停留在 3.7.2。

`Source/` 中的 `335`、`337`、`350`、`360`、`372`、`375` 等後綴是模組加入時的歷史命名。刪除、合併或改名之前，必須先搜尋所有引用、確認建置順序和舊存檔相容性，並以獨立提交附上回歸測試。

## 6. 目錄整理原則

優先整理導覽和責任邊界，不為了視覺整齊任意搬動檔案。任何實際移動都必須同時更新：

- JavaScript、JSON manifest、建置腳本中的檔案引用；
- Markdown 相對連結、素材索引、編輯器路徑及打包清單；
- 測試、舊存檔相容性與移植工具；
- 分工文件中的唯一寫入責任。

涉及正式設定、角色鍵、場景鍵或存檔格式的變更，應另開功能分支，不與純文件整理混成同一個提交。
