# 共用媒體清冊（私人候選開發）

JS 與獨立 Godot 版使用同一個穩定資產 ID，不由顯示文字、章序或引擎匯入路徑另生代碼。
`Content/manifest.json → presentation.mediaManifest` 註冊 `Content/presentation/media-manifest.json`；
`Source/portable360.js` 將 presentation 同步到原有 schemaVersion 1 移植快照。圖、聲、影片
原檔仍另附 Assets；快照不是玩家存檔。清冊及後續造型索引為開發資料，不應整份放進玩家封包。

- `runtime-existing`：原私人 v3.7.5 可引用的檔案；`privatePlayerEligible` 只表示技術白名單。
- `runtime-candidate`：A1 的兩圖、兩聲；私人開發/明示 internal-candidate QA 只在驗證原始雜湊後預覽，
  `privatePlayerEligible=false`。未獲總監正式採納，不可混入一般玩家包或外部試玩包。
- `author-reference`：僅作者造型資料；任何玩家/測試包均不得混入。作者核准不是模型代簽。
- 全部 `formalApproval=not-recorded`、`rightsStatus=needs-review`。未授權公開發行，
  未核准新素材，同時不宣稱既有檔案公開授權。

每項有 Git blob SHA-1、大小、相對路徑與本地實測 SHA-256（若已取回）；圖片、PCM WAV
另有檔頭檢查。原專案舊電影本地未取回，保留既有專案宣告 SHA-256 和已核對 Git 樹 SHA-1，
`sha256=null`、`integrity=declared-only`，不得偽稱本地視聽與解碼驗收。完整 CI 須實際讀回驗兩個 hash。
切勿用清冊的來源描述替代權利審查。

測試：根目錄 `node Source/test3764.cjs`（嚴格、所有文件必須可讀），或
`node Source/test-media-manifest.cjs --allow-missing-local`（單一已列舊影片的明示局部核對；
報 PARTIAL，不能用於封包或完整通過）。檢查 ID/路徑/場景參照、既有來源雜湊、候選分類、
JSON 載入及移植快照，拒絕不明 ID、重覆、非法路徑和候選自動升級。
正式包須另外檢查每個實際引用與複製檔案；未驗 bytes/未知 ID/未批准素材 fail closed。

