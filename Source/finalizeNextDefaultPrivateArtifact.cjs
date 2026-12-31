'use strict';
// Independent post-green private handoff. This file is part of the later
// metadata-only delivery commit; loaded into RUNNER_TEMP, never into the
// already verified source checkout or game PCK. No network or upload here.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const args=['repo','scope','scope-sha','proof-index','proof-index-sha','stage-proof','stage-proof-sha','windows-proof','windows-proof-sha','delivery-approval','delivery-approval-sha','binary','out','mode'];
function parse(a){const o={};assert(a.length===args.length*2);for(let i=0;i<a.length;i+=2){const k=a[i].slice(2);assert(a[i].startsWith('--')&&args.includes(k)&&!Object.hasOwn(o,k),'unexpected/duplicate delivery argument');o[k]=a[i+1]}return o}
function under(a,b){const r=path.relative(a,b);return r===''||(!path.isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+path.sep))}
const direct='VenusDream-NextDefault-Proof.exe',wrapper='VenusDream-NextDefault-Proof.console.exe',dll='accesskit.x86_64.dll';
function finalize(o){
 const repo=fs.realpathSync(o.repo),gate=require(path.join(repo,'Source/nextDefaultScope.cjs')),auditPath=path.join(repo,'Source/auditGodotCandidatePck.cjs'),{eq,sha,fp}=gate;
 eq(o.mode,'owner-private-next-default-only');eq(process.platform,'win32','actual freshly verified Windows output required');eq(process.arch,'x64');
 const binary=gate.root(o.binary);assert(!under(repo,binary),'verified binary folder outside source checkout required');
 const scope=gate.pinned(o.scope,o['scope-sha']).x,approval=gate.pinned(o['delivery-approval'],o['delivery-approval-sha']).x;
 eq(approval.format,'venus-next-default-owner-private-delivery-approval');eq(approval.schemaVersion,2);eq(approval.phase,gate.PHASE);eq(approval.role,'owner-private-next-default-delivery-only');
 eq(approval.repository,'lunagreen705/Venus-Dream');eq(approval.candidateBranch,'candidate/venus-375-polish');
 eq(approval.reviewedScopeSha256,o['scope-sha']);eq(approval.reviewedProofIndexSha256,o['proof-index-sha']);eq(approval.localSourceIdentitySha256,scope.localSourceIdentitySha256);
 eq(approval.commonCanonicalRetryAttestationRequired,true);eq(approval.originalAuthoritativeValidatorUnchanged,true);eq(approval.ownerPrivateOnly,true);eq(approval.existingAuthorizedPrivateRepositoryReadersOnly,true);eq(approval.noNewAudienceOrAclChange,true);eq(approval.privateArtifactUploadApproved,true);
 for(const k of ['formalReleaseApproved','externalShareAllowed','publicReleaseApproved','filmPlaybackImplemented'])eq(approval[k],false);
 assert(/^[a-f0-9]{40}$/.test(approval.reviewedSourceCommit)&&/^[a-f0-9]{40}$/.test(approval.reviewedSourceTree)&&/^[a-f0-9]{40}$/.test(approval.priorVerificationEventCommitSha)&&/^[a-f0-9]{40}$/.test(approval.priorVerificationEventTreeSha)&&/^[a-f0-9]{40}$/.test(approval.verifiedProofCheckoutSha)&&/^[a-f0-9]{40}$/.test(approval.verifiedProofCheckoutTreeSha));
 assert.notEqual(approval.priorVerificationEventCommitSha,approval.verifiedProofCheckoutSha,'distinct actual event and immutable proof checkout required');
 for(const k of ['priorActualWindowsProofSha256','priorActualSourceStageProofSha256','priorWindowsPckSha256','priorProofWorkflowSha256','priorCanonicalRetryManifestSha256'])assert(/^[a-f0-9]{64}$/.test(approval[k]));
 for(const k of ['priorVerificationRunId','priorVerificationJobId'])assert(typeof approval[k]==='string'&&/^[0-9]+$/.test(approval[k]));
 eq(scope.format,'venus-native-next-default-candidate-scope');eq(scope.schemaVersion,2);eq(scope.phase,gate.PHASE);eq(scope.defaultOnly,true);eq(scope.legacyWarriorOrdinaryDrill,true);eq(scope.optionalModesShipping,false);eq(scope.newTrainingExtensionsShipping,false);eq(scope.filmPlaybackImplemented,false);eq(scope.deliveryApproved,false);
 for(const k of ['formalReleaseApproved','externalShareAllowed','publicReleaseApproved'])eq(scope[k],false);
 const {pins}=gate.evidenceFromIndex(o['proof-index'],o['proof-index-sha'],o['scope-sha'],scope);
 eq(pins,scope.proofSha256);eq(scope.legacyTenRouteKeys.length,10);eq(scope.ordinaryCaseIds.length,21);
 eq(scope.provenanceReview.audience,'owner-private-only');eq(scope.provenanceReview.preserveExactOriginalBytes,true);eq(scope.provenanceReview.opaquePayloadExamined,false);eq(scope.provenanceReview.formalOrPublicMediaPrivacyReviewApproved,false);
 const stage=gate.pinned(o['stage-proof'],o['stage-proof-sha']).x,proof=gate.pinned(o['windows-proof'],o['windows-proof-sha']).x;
 eq(stage.format,'venus-next-default-local-development-stage-proof');eq(proof.format,'venus-next-default-windows-proof-only');
 for(const p of [stage,proof]){
  eq(p.schemaVersion,2);eq(p.status,'PASS');eq(p.phase,scope.phase);eq(p.localSourceIdentitySha256,scope.localSourceIdentitySha256);eq(p.reviewedScopeSha256,o['scope-sha']);eq(p.proofIndexSha256,o['proof-index-sha']);eq(p.capabilityDigest,scope.capabilityDigest);
  for(const k of ['optionalModesShipping','filmPlaybackImplemented','deliveryApproved','formalReleaseApproved','externalShareAllowed','publicReleaseApproved'])eq(p[k],false);
 }
 eq(stage.saveNamespace,scope.saveNamespace);eq(stage.stageFiles,scope.expectedStageFiles);eq(stage.rootPrivateOwnerOnlyProvenanceReview,scope.provenanceReview);
 eq(stage.actualSourceStageBoot,true);eq(stage.actualAudioMasterMuteUiStateNeutral,true);eq(stage.actualWindowsExportVerified,false);eq(stage.nativeAudioDriver,'Dummy');eq(stage.negativeRefusals,4);eq(stage.verifiedRawOriginalMedia,63);eq(stage.verifiedEmbeddedOriginalPCM,6);eq(stage.actualLocalPck,null);
 eq(proof.classification,'internal-candidate-only');eq(proof.reviewedSourceCommit,approval.reviewedSourceCommit);eq(proof.reviewedSourceTree,approval.reviewedSourceTree);eq(proof.actualCandidateCheckout,approval.verifiedProofCheckoutSha);
 eq(proof.sourceStageProofSha256,o['stage-proof-sha']);eq(o['stage-proof-sha'],approval.priorActualSourceStageProofSha256,'fresh actual source stage differs from prior reviewed source stage');eq(proof.proofSha256,pins);eq(proof.projectedSnapshotSha256,scope.chain.projectedSnapshotSha256);eq(proof.godotVersion,gate.GODOT);eq(proof.architecture,'Windows x64');
 eq(proof.originalTenRouteIds,scope.legacyTenRouteKeys);eq(proof.ordinarySourceCaseKeys,scope.ordinaryCaseIds);eq(proof.verifiedRawOriginalAndDerivedMedia,63);eq(proof.verifiedEmbeddedOriginalPCM,6);
 for(const k of ['actualCurrentSourceProjected31ProofBound','actualCurrentDefaultSaveProofBound','actualCurrentIntegratedOriginalMediaAudioProofBound','actualPckExactPayloadAndOnlyEngineMetadata','actualEmbeddedPE64','actualConsoleWrapperSmokePassed','actualDirectWindowsExeSmokePassed','actualNativeIntroGuild','actualConfiguredChapterJourneyOriginalAudioSetup','actualAudioMasterMuteUiStateNeutral','actualBundledRawDecoderIdentities'])eq(proof[k],true);
 for(const k of ['actualWindowsAll31RoutesPlayed','actualWindowsDiskSaveReplayTested','actualWindowsPhysicalAudioListening','physicalWindowsHardwareTested','newTrainingExtensionsShipping','signed','artifactUploaded'])eq(proof[k],false);
 // Prior actual verified proof digest is independent lineage. The fresh
 // reproof is exact to the current binaries and PCK. If fresh PCK differs
 // from prior verified Windows payload, fail closed: new owner review needed.
 eq(proof.pckSha256,approval.priorWindowsPckSha256,'fresh Windows payload differs from prior approved real proof');
 eq(sha(gate.fileSafe(auditPath)),scope.developmentPackageToolSha256.existingPckFormatAuditor);
 const {auditPack,pe64}=require(auditPath);
 const names=[direct,wrapper];
 eq(Object.keys(proof.files).sort(),names.slice().sort());eq(gate.inventory(binary),proof.files);
 for(const f of names)pe64(gate.readSafe(binary,f));
 const pack=auditPack(path.join(binary,direct),stage.stageFiles,{embedded:true});eq(pack.pckSha256,proof.pckSha256);eq(Object.keys(pack.entries).length,proof.packedEntryCount);
 // Exact two prior binary hashes/bytes observed on the actual green canonical
 // retry are mandatory, never an optional fallback. Fresh actual reproof
 // must match both and the exact previous embedded PCK before handoff.
 assert(approval.priorVerifiedBinaryFiles&&typeof approval.priorVerifiedBinaryFiles==='object','actual prior binary identity required');
 eq(Object.keys(approval.priorVerifiedBinaryFiles).sort(),names.slice().sort());
 eq(proof.files,approval.priorVerifiedBinaryFiles,'fresh binary identity differs from owner-reviewed prior exact bytes');
 const output=gate.newOutside(repo,o.out);assert(!under(binary,output)&&!under(output,binary),'new separate bundle directory');const temp=fs.mkdtempSync(path.join(path.dirname(output),'.venus-next-owner-private-'));
 try{
  for(const f of names){const b=gate.readSafe(binary,f);eq(fp(b),proof.files[f]);fs.writeFileSync(path.join(temp,f),b,{flag:'wx'})}
  const readme=Buffer.from([
   '維納斯之夢 3.7.5｜Windows x64 下一版私人原生候選（非正式發行）','',
   '先將完整 ZIP 解壓到新的資料夾，再開啟 '+direct+'。不要直接從 ZIP 內執行。',
   '不要改名或移動 '+wrapper+'；如有 '+dll+'，請保留在同一個資料夾。Console wrapper 不是遊玩必要步驟；這次核對通過的實際交付組合只有兩個 EXE，沒有 DLL。',
   '此版本與先前 Windows 候選及網頁版具有獨立存檔區，不會自動搬移或覆寫舊存檔。','',
   '來源及精簡投影已驗證 31 條實際原始遊玩路線（共 10 種既有結局）、預設重播存檔與原始媒體控制；保留原有基礎戰士訓練。已核對 38 張原始 PNG、1 張由原始程式繪製的 raster、11 張原始 SVG 衍生檔、13 個原始音訊檔、6 個內嵌 PCM 音效。',
   '實際 Windows x64 直接 EXE 與 console wrapper 已驗證序章至公會、內建原始素材解碼、實際靜音按鈕不改變遊戲狀態；內嵌 PCK 與審查內容完全相符。',
   '未驗證：在 Windows EXE 完整逐一遊玩 31 條路線、Windows 存檔實機重播、實體電腦或實體聽感。影片未啟用、新訓練與選用模式未收錄。','',
   '此 EXE 未簽章。請依 package-manifest.json 核對 SHA-256；若安全軟體警告，不要忽略或關閉防護。只限你原有的私人倉庫授權讀者，請勿公開或外部分享。'
  ].join('\r\n')+'\r\n','utf8');
  fs.writeFileSync(path.join(temp,'README-TC.txt'),readme,{flag:'wx'});const payload=gate.inventory(temp);
  const manifest={format:'venus-next-default-owner-private-windows-handoff',schemaVersion:2,edition:'3.7.5',classification:'internal-candidate-only',phase:scope.phase,architecture:'Windows x64',nativeEngineVersion:gate.GODOT,
    reviewedSourceCommit:approval.reviewedSourceCommit,reviewedSourceTree:approval.reviewedSourceTree,priorVerifiedWindowsEventCommit:approval.priorVerificationEventCommitSha,priorVerifiedWindowsEventTree:approval.priorVerificationEventTreeSha,verifiedProofCheckoutCommit:approval.verifiedProofCheckoutSha,verifiedProofCheckoutTree:approval.verifiedProofCheckoutTreeSha,priorVerificationRunId:approval.priorVerificationRunId,priorVerificationJobId:approval.priorVerificationJobId,
    priorActualWindowsProofSha256:approval.priorActualWindowsProofSha256,priorActualSourceStageProofSha256:approval.priorActualSourceStageProofSha256,freshActualWindowsProofSha256:o['windows-proof-sha'],freshSourceStageProofSha256:o['stage-proof-sha'],
    reviewedScopeSha256:o['scope-sha'],reviewedProofIndexSha256:o['proof-index-sha'],projectedSnapshotSha256:scope.chain.projectedSnapshotSha256,capabilityDigest:scope.capabilityDigest,
    priorWindowsPckSha256:approval.priorWindowsPckSha256,freshEmbeddedPckSha256:proof.pckSha256,packedEntryCount:proof.packedEntryCount,
    actualSourceProjectedRouteVariants:31,distinctOriginalEndings:10,verifiedRawOriginalAndDerivedMedia:63,verifiedEmbeddedOriginalPCM:6,actualCurrentDefaultSaveProofBound:true,
    actualWindowsDirectAndConsoleSmoke:true,actualWindowsAudioDecoderAndMuteControl:true,actualWindowsAll31RoutesPlayed:false,actualWindowsDiskSaveReplayTested:false,actualWindowsPhysicalAudioListening:false,physicalWindowsHardwareTested:false,
    ownerPrivateOnly:true,originalAuthorizedReadersOnly:true,formalReleaseApproved:false,externalShareAllowed:false,publicReleaseApproved:false,filmPlaybackImplemented:false,optionalModesShipping:false,newTrainingExtensionsShipping:false,signed:false,
    primaryExecutable:direct,files:payload};
  fs.writeFileSync(path.join(temp,'package-manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
  const all=gate.inventory(temp);eq(Object.keys(all).sort(),[...names,'README-TC.txt','package-manifest.json'].sort());
  for(const f of names)eq(all[f],proof.files[f]);eq(gate.inventory(binary),proof.files);
  fs.renameSync(temp,output);console.log('PASS fresh exact private next-default player binaries and manifest only, no upload here');console.log('Private next-default manifest SHA-256 '+all['package-manifest.json'].sha256);return manifest;
 }finally{if(fs.existsSync(temp))fs.rmSync(temp,{recursive:true,force:true})}
}
module.exports={finalize};if(require.main===module){try{finalize(parse(process.argv.slice(2)))}catch(e){console.error('Private next-default handoff blocked: '+e.message);process.exitCode=1}}
