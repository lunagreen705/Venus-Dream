'use strict';
// Private handoff after independently reviewed AND actually successful Windows
// verifier. No upload/deployment happens in this tool; only exact fresh bundle.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const gate=require('./stageGodotG3Candidate.cjs');
const {auditPack,pe64}=require('./auditGodotCandidatePck.cjs');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const fp=b=>({bytes:b.length,sha256:sha(b)});
const eq=assert.deepStrictEqual;
const direct='VenusDream-G3-Candidate.exe',wrapper='VenusDream-G3-Candidate.console.exe',dll='accesskit.x86_64.dll';
function under(a,b){const r=path.relative(a,b);return r===''||(!path.isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+path.sep))}
function newOutside(repo,binary,p){
  const resolved=path.resolve(p),parent=fs.realpathSync(path.dirname(resolved)),target=path.join(parent,path.basename(resolved));
  assert(!under(repo,target)&&!under(binary,target)&&!under(target,binary),'private bundle must be new and separate from source and build');
  try{fs.lstatSync(target);throw Error('output exists')}catch(e){if(e.code!=='ENOENT')throw e}
  return target;
}
function verifyApprovals(p){for(const k of ['formalReleaseApproved','externalShareAllowed','publicReleaseApproved'])eq(p[k],false,k+' must remain false')}
function finalize(o){
  eq(o.mode,'internal-candidate-only');
  const repo=fs.realpathSync(o.repo),binary=fs.realpathSync(o.binary);
  assert(!under(repo,binary),'verified binary directory must be outside source repository');
  const scope=gate.pinnedJson(o.scope,o['scope-sha']);gate.scopeCheck(scope,o['scope-sha']);
  const {index}=gate.readEvidence(o['proof-index'],o['proof-index-sha'],scope,o['scope-sha']);
  const stage=gate.pinnedJson(o['stage-proof'],o['stage-proof-sha']),proof=gate.pinnedJson(o['windows-proof'],o['windows-proof-sha']);
  eq(stage.format,'venus-g3-internal-player-stage');eq(proof.format,'venus-g3-internal-windows-binary-verification');
  for(const p of [stage,proof]){
    eq(p.schemaVersion,1);eq(p.status,'PASS');eq(p.classification,'internal-candidate-only');eq(p.phase,scope.phase);
    eq(p.sourceBaselineRef,scope.sourceBaselineRef);eq(p.reviewedScopeSha256,o['scope-sha']);eq(p.proofIndexSha256,o['proof-index-sha']);
    eq(p.proofSha256,scope.proofSha256);for(const [k,h] of Object.entries(scope.chain))eq(p[k],h);
    eq(p.requiredRouteKeys,scope.requiredRouteKeys);eq(p.routeCoverage,scope.routeCoverage);eq(p.verifiedSourceRuntimeMedia,117);
    eq(p.noRawSourceSnapshot,true);verifyApprovals(p);
  }
  eq(index.sourceBaselineRef,scope.sourceBaselineRef);eq(stage.noAuthorOrTests,true);eq(stage.sourceProjectSmokePassed,true);
  eq(stage.stagedMediaIds,scope.media.ids);eq(stage.negativeChecks,2);eq(stage.nativeExportCompleted,false);
  eq(proof.sourceStageProofSha256,o['stage-proof-sha']);eq(proof.godotVersion,gate.GODOT);eq(proof.architecture,'Windows x64');
  eq(proof.stagedOriginalStaticMediaIds,scope.media.ids);
  for(const k of ['pckExactPayloadAndOnlyEngineMetadata','embeddedWindowsPE64','actualConsoleWrapperSmokePassed','actualDirectWindowsExeSmokePassed','actualBundledRawMediaDecoded','actualBootUiPassed','sourceProjectedRouteAndSaveProofBound','integratedSourceProjectedVisualProofBound','noAuthorOrTestFixtures'])eq(proof[k],true,'actual verified Windows identity missing '+k);
  for(const k of ['actualWindowsAllRoutesPlayed','actualWindowsG3SaveReplayTested','physicalWindowsHardwareTested','signed','audioFilmPlaybackImplemented','artifactUploaded'])eq(proof[k],false,'unverified or already external scope '+k);
  eq(Object.keys(stage.stageFiles).sort(),scope.allowedStagePaths.slice().sort());
  for(const [rel,digest] of Object.entries(scope.runtimeFilesSha256))eq(stage.stageFiles[rel].sha256,digest);
  for(const [rel,digest] of Object.entries(scope.templateSha256))eq(stage.stageFiles[rel==='export_presets.cfg'?rel:'preview/'+rel].sha256,digest);
  for(const [f,k] of Object.entries({'data/venus-player.json':'projectedSnapshotSha256','data/player-media-manifest.json':'projectedMediaManifestSha256','data/projection-manifest.json':'projectionManifestSha256'}))eq(stage.stageFiles[f].sha256,scope.chain[k]);
  eq(stage.stageFiles['data/player-stage-media.json'].sha256,scope.proofSha256.mediaDescriptor);
  eq(stage.stagerSha256,sha(fs.readFileSync(path.join(__dirname,'stageGodotG3Candidate.cjs'))));
  const expectedNames=Object.hasOwn(proof.files,dll)?[direct,wrapper,dll]:[direct,wrapper];
  eq(Object.keys(proof.files).sort(),expectedNames.sort(),'unexpected verified binary output');
  eq(gate.inventory(binary),proof.files,'binary files changed since actual Windows proof');
  for(const f of expectedNames)pe64(fs.readFileSync(path.join(binary,f)));
  const pack=auditPack(path.join(binary,direct),stage.stageFiles,{embedded:true});
  eq(pack.pckSha256,proof.pckSha256);eq(Object.keys(pack.entries).length,proof.packedEntryCount);
  const target=newOutside(repo,binary,o.out),temp=fs.mkdtempSync(path.join(path.dirname(target),'.venus-g3-private-handoff-'));
  try{
    for(const f of expectedNames){
      const b=fs.readFileSync(path.join(binary,f));eq(fp(b),proof.files[f]);fs.writeFileSync(path.join(temp,f),b,{flag:'wx'});
    }
    const n=scope.requiredRouteKeys.length,m=scope.media.ids.length;
    const readme=Buffer.from([
      '維納斯之夢 3.7.5｜Windows x64 私人原生候選（非正式發行）','',
      '請先把完整 ZIP 解壓縮到一個新資料夾，再開啟 '+direct+'。不要直接從 ZIP 執行。',
      '同一資料夾的 '+wrapper+' 是對應的 console wrapper；不必開啟才能遊玩。若含 '+dll+'，請留在同一資料夾。',
      '此份是獨立原生版本，不依賴瀏覽器或外部伺服器。存檔與 JS 網頁版、開發快照及先前文字候選獨立，不會自動搬移。','',
      '已驗證：目前 '+n+' 條原始結局路徑的來源/投影原生實際 UI 與重播存檔證據，以及 '+m+' 張原始旅途靜態 PNG 的實際驗收。',
      '此 Windows EXE 實際驗證了內建玩家資料、原生序章至公會選項、已裝包圖像的原始 bytes 與解碼；並檢查內嵌 PCK 精確內容。',
      '尚未驗證：在 Windows EXE 逐一完整玩完所有路線及存檔、實體 Windows 硬體試玩、聲音/影片、完整未驗收視覺、正式發行。',
      '此 EXE 未簽章。請只從你的私人專案內下載，並依 package-manifest.json 核對 SHA-256；安全警告時不要忽略或關閉保護。','',
      '私人候選，請勿公開發布或外部分享。'
    ].join('\r\n')+'\r\n','utf8');
    fs.writeFileSync(path.join(temp,'README-繁中.txt'),readme,{flag:'wx'});
    const payload=gate.inventory(temp);
    const manifest={
      format:'venus-g3-private-windows-candidate-handoff',schemaVersion:1,edition:'3.7.5',classification:'internal-candidate-only',
      phase:scope.phase,sourceBaselineRef:scope.sourceBaselineRef,reviewedScopeSha256:o['scope-sha'],proofIndexSha256:o['proof-index-sha'],
      sourceStageProofSha256:o['stage-proof-sha'],actualWindowsProofSha256:o['windows-proof-sha'],projectedSnapshotSha256:scope.chain.projectedSnapshotSha256,
      pckSha256:proof.pckSha256,architecture:'Windows x64',nativeEngineVersion:gate.GODOT,routeCount:n,verifiedOriginalStaticMediaCount:m,
      sourceProjectedRouteAndSaveProofBound:true,actualWindowsConsoleAndDirectBootSmoke:true,actualWindowsAllRoutesPlayed:false,actualWindowsG3SaveReplayTested:false,
      physicalWindowsHardwareTested:false,signed:false,audioFilmPlaybackImplemented:false,formalReleaseApproved:false,externalShareAllowed:false,publicReleaseApproved:false,
      primaryExecutable:direct,files:payload
    };
    fs.writeFileSync(path.join(temp,'package-manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
    const all=gate.inventory(temp);eq(Object.keys(all).sort(),[...expectedNames,'README-繁中.txt','package-manifest.json'].sort());
    for(const f of expectedNames)eq(all[f],proof.files[f]);eq(gate.inventory(binary),proof.files);
    fs.renameSync(temp,target);
    console.log('PASS private G3 handoff exact player binaries and manifest only; no upload or public release');
    console.log('Private package manifest SHA-256 '+all['package-manifest.json'].sha256);
    return manifest;
  }finally{if(fs.existsSync(temp))fs.rmSync(temp,{recursive:true,force:true})}
}
module.exports={finalize};
if(require.main===module){try{finalize(gate.parseCli(process.argv.slice(2),['repo','scope','scope-sha','proof-index','proof-index-sha','stage-proof','stage-proof-sha','windows-proof','windows-proof-sha','binary','out','mode']))}catch(e){console.error('Private native handoff blocked: '+e.message);process.exitCode=1}}
