# 維納斯之夢 3.7.5｜G3 私人原生候選打包

這是**獨立於既有 G2b 部分文字預覽及 JS 私人網頁包**的新 G3 打包工具。遊戲原生執行、原始素材、來源／投影對照與可重播存檔須由相對應測試獨立驗收；本工具不自行核准任何劇情、素材、公開發布或外部分享。不可把舊的九結局／四結局或 G2b 證據冒充十結局證據。

## 一、必須先有獨立驗收

- 版本化範圍 `g3-nine-v1` 或 `g3-ten-v1`；十結局必須使用不同的 `road-variant3-v1` 投影及目前 G2 實際 RNG 紀錄重播證據。
- 實際來源 JS→原生版本與最新清潔玩家投影的核心、各結局/實際 UI、各路徑終點存檔／重載、受損及不相容存檔拒絕檢查。原始來源快照 SHA、投影 SHA、來源資料檔指紋應明確區分。
- 實際產品 UI 掛載的旅途靜態圖像，來源 PNG bytes/Git blob/SHA、Godot 解碼 RGBA 指紋、實際狀態→素材綁定、焦點等驗收，與同一份當前程式和存檔證據綁定。單獨的 visual adapter 測試不等於產品 UI 掛載；舊來源階段不能自動沿用。
- 117 筆玩家投影媒體來源逐一驗 bytes。**只將已經實際掛載的現有原始圖像裝入這個原生包**；未採納的四項 A1 素材不裝包，也不把既有媒體清單誤稱全數完成原生播放。聲音／影片與未驗收視覺階段不包含於此範圍。
- 任何交付都仍為私人候選，不是正式版或外部/公開發行。實際路徑覆蓋範圍以已核准的 hash-only 證據為準。

## 二、提議範圍（**不是核准**）

準備獨立實際驗收的 core/routes/save/visual proof JSON 和實際 projected media descriptor，先另行產出當前清潔玩家投影。以下 `<...>` 值須換成當前實際驗收結果、完整 SHA 或新的外部路徑，不可用舊的結果替代。

```sh
node Source/exportGodotPlayerG3.cjs --repo <repo> --out <new-projection> --mode internal-candidate
node Source/prepareGodotG3ReviewedScope.cjs \
 --repo <repo> --runtime-root <repo>/Ports/Godot --projection <new-projection> \
 --phase g3-ten-v1 --source-ref <verified-source-commit> --out <new-review-dir> \
 --core <core-proof> --core-sha <independent-core-sha> \
 --routes <routes-proof> --routes-sha <independent-routes-sha> \
 --save <save-proof> --save-sha <independent-save-sha> \
 --visual <visual-proof> --visual-sha <independent-visual-sha> \
 --mediaDescriptor <media-descriptor> --mediaDescriptor-sha <independent-media-descriptor-sha>
```

僅限明確核准的九結局範圍可改 `--phase g3-nine-v1`，使用舊的 `Source/exportGodotPlayer.cjs`，但必須重新對照該範圍的實際整合產品 UI 證據，不能拿十結局或獨立 adapter 證據替代。提議程式在完整 gate 通過時，才會建立新的外部資料夾：
- `reviewed-scope.json`：逐檔 native runtime/UI、launcher/preset SHA、玩家來源/投影、完整檔案與媒體白名單、各路徑覆蓋；
- `evidence/proof-index.json` 與五個 hash-only 證據／玩家視覺 descriptor。

請總監／整合負責人**檢視提議的範圍與 SHA-256 並獨立確認**，才將核准版本放至 `Ports/Godot/g3-candidate/`。本程式不建立核准紀錄、上傳或修改 Git ref。不得把原始來源快照、源碼中的作者資料、原始測試過程和 raw log 放進玩家包或證據目錄。

## 三、隔離 staging / PCK 檢查

將已獨立核准範圍與證據索引的 SHA-256 傳入，不允許執行時由「目前檔案」自行視作核准。

```sh
node Source/stageGodotG3Candidate.cjs preflight \
 --repo <repo> --runtime-root <repo>/Ports/Godot --projection <new-projection> \
 --scope <reviewed-scope.json> --scope-sha <reviewed-scope-sha> \
 --proof-index <proof-index.json> --proof-index-sha <reviewed-index-sha>
```

Preflight 不下載、開啟 Godot 或寫玩家輸出；重新產生清潔投影並逐位元比較原始來源/媒體指紋與核准證據、原生程式/UI/測試/來源 oracle 檔案。拒絕舊版證據、非現行掛載 UI、任何不符合完整白名單的來源內容。

使用同一組七個參數，將 `preflight` 移除並加：

```text
--out <new-external-stage-dir> --evidence <new-external-stage-proof.json>
--godot <official-Godot-4.8.0-editor> --mode internal-candidate-prototype
--linux-pack-sanity true
```

Godot 實際啟動新的玩家 staging，使用真實序章按鈕進入 guild 7 個職業選項，核對所有 staged PNG 原始 bytes／RGBA。嘗試外部快照參數、竄改圖檔均拒絕。若 `--linux-pack-sanity true`，同時以 Godot 4.8 實際 `--export-pack` 產生本機暫時測試 PCK；驗證完整檔案目錄與逐檔 SHA、結構、零填充，並以 `--main-pack` 實際啟動。這不需要 Linux 二進位範本、也不交付 Linux 執行檔。Windows 的 source staging 可明確傳 `false`，不將 Windows runner 上的 source boot 冒充已測 Windows EXE。

玩家唯讀資料僅三個清潔投影 JSON、經驗收的 state→raw PNG descriptor、其原始現有 PNG(`.bin`)；程式僅核准 native UI/runtime closure、新的 launcher/project 以及內建必要 data pins。不要從開發 Godot project 直接 export。禁止把 App/venus.json、Canon、作者工具、測試／oracle、原始素材庫、raw log、任何外部快照或 Git 歷史放入玩家包。原生 user:// namespace 以候選範圍+投影 SHA 分隔，與 JS localStorage、原始開發 snapshot 和先前 G2b 存檔不同，無跨格式自動移植。

獨立小型真實 PCK 格式回歸測試（非實際 G3 候選）：

```sh
node Source/testGodotCandidatePck.cjs --repo <repo> --godot <Godot-4.8-exe>
```

以單一使用者既有、核對 SHA 的圖像實際 pack/load + 原生解碼，另外測試竄改 payload/header、非白名單條目、錯誤 PE 格式及非法路徑，驗證拒絕。PCK 格式依 [Godot 4.8 source pack reader](https://github.com/godotengine/godot/blob/4.8-stable/core/io/file_access_pack.cpp)、[pack writer](https://github.com/godotengine/godot/blob/4.8-stable/core/io/pck_packer.cpp) 和 [Windows exporter](https://github.com/godotengine/godot/blob/4.8-stable/platform/windows/export/export_plugin.cpp)。另允許且限於 Godot 自己生成的三個必要 metadata entries（`project.binary`、global script class cache、uid cache），全部由新 staging 產生，非作者專案 cache。

## 四、實際 Windows 驗證（尚需執行）

`.github/workflows/godot-g3-windows-qa.yml.draft` 是**非啟用**的草案。審核與目前十結局實際來源、投影、整合掛載證據完成後，整合負責人才可安裝固定了核准 scope SHA、index SHA、approval manifest SHA、source baseline commit 的非 main 流程。因 connector 不能 workflow_dispatch，只在 root 明確提交 `Ports/Godot/g3-candidate/windows-proof-approval.json` 於精確 candidate branch 時觸發（唯一 path filter），普通程式／workflow 更新都不觸發。獨立 private repo 門檻、contents read 權限，沒有 artifact、部署或發布。約 1.26GB 官方 Windows x64 release template 只在精確核准 manifest、全證據 preflight、官方固定 SHA editor、實際 stage boot 與拒絕測試全部通過後下載。

`Source/checkGodotG3WindowsCandidate.cjs` 只在實際 Windows x64 執行環境、官方 editor 和模板 hash 證據、完整 preflight + stage proof exact SHA 下運作。指紋確認後於新的臨時鏡像 export-release，審計 PE32+ AMD64、嵌入的 PCK 目錄、逐檔 payload、唯一官方 console wrapper/optional DLL、實際 console-wrapper & direct EXE 的 headless 序章 UI/PNG bytes 原生解碼 marker，重新檢查打包內容不變。只輸出 verification-only binary 及外部 hash-only proof 在 runner temp，結束刪除，沒有交付 artifact。正式玩家下載需再經整合負責人核准，另開限定私人交付流程。

實際 Windows binary marker 僅證明這份 EXE 以內建清潔資料啟動、原生序章／guild UI 與所有已驗收靜態 PNG bytes/解碼。所有路徑與存檔重播依獨立實際來源／投影 host 證據綁定；**不聲稱曾在 Windows EXE 逐一玩完所有路徑、存檔或實體 Windows 硬體試玩**。未核准素材、原始完整 UI 效果、聲音/影片、簽章及正式版本均不在此驗證。

## 五、取得私人候選（需 actual Windows proof 通過）

單獨的 `Source/finalizeGodotG3PrivateArtifact.cjs` 封裝工具**不執行上傳、不下載模板**。只在 actual Windows proof-only 驗證結果通過、整合負責人另行明確放行私人交付後，才可用先前核准的 scope 和 index SHA、實際 stage proof SHA、實際 console/direct Windows proof SHA、已驗證 binary 目錄重審 PE/PCK 全部位元指紋，再建立新的外部玩家資料夾。最多只含相應的兩個 EXE、已驗證原版 accesskit DLL（若有）、繁中啟動與限制說明、逐檔 SHA 的 package manifest。任何其他檔案或 proof 不符都拒絕，沒有作者資料／原始測試／raw logs／完整來源 snapshot。

`.github/workflows/godot-g3-windows-delivery.yml.draft` 是供整合負責人**在 proof-only 綠燈後**評估的另一非啟用流程，唯一觸發路徑為 `Ports/Godot/g3-candidate/windows-private-delivery-approval.json`。它另外要求私有 repository、candidate branch、獨立核准的 scope/index/approval SHA、與先前獨立 Windows proof-only 成功 run ID/commit/proof SHA；只讀前次 run metadata（actions read，無 raw log/簽名連結），確認成功/branch/commit/工作流程身份及 commit 祖先關係。再次完整執行實際驗證，輸出逐一審核的玩家 bundle，且先確認 tracked source/index 無變更。只傳這個新 RUNNER_TEMP 目錄，官方固定版本 GitHub Actions artifact、7 天保存、不覆寫；最終一律刪除 runner temp。沒有任何 GitHub Release、公開部署或外部分享。GitHub 私人 Actions artifact 依 repository 讀取權限提供下載，不是額外的 owner-exclusive ACL；如需僅本人可讀，請先確認 repository 的讀取權限或改用本人私有檔案交付方式。不要轉傳 artifact ID 或連結給第三人。

### 精確批准檔案提議（非遠端動作）

`Source/prepareGodotG3WindowsApproval.cjs` 同樣先執行完整當前 preflight，產生 workflow 與唯一觸發 approval manifest 至外部新資料夾，填入相互一致的固定 SHA。命令為前述 preflight 的七個參數，再加：

```text
--role verification-only --prior-run-id none --prior-run-commit none
--prior-windows-proof-sha none --out <new-approval-proposal>
```

分開交付必須先經整合負責人核實前次 actual Windows proof-only run 為成功，將 role 改 `private-delivery`，三個 prior 參數改為實際 run ID、完整 commit SHA、實際驗證 proof SHA，使用另一新資料夾。工具產出**僅提議**的 manifest 與 workflow bytes；root 獨立核准後才可 commit manifest 至 `Ports/Godot/g3-candidate/`、workflow 至 `.github/workflows/`，不可推 main 或發布外部。從未核准模板/證據、不符合精確 SHA 或僅更新一般源碼的推送，不會開始模板下載或原生交付。
