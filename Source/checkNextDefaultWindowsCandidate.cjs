'use strict';
// Actual Windows proof-only verifier for new default next scope. No upload,
// signing, deployment, template download, or claim of physical hardware.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const gate=require('./nextDefaultScope.cjs'),stageGate=require('./stageNextDefaultCandidate.cjs');
const {sha,fp,eq}=gate;
const EDITOR_ARCHIVE='a7e86c1dcbf8a1846f5f26c3d35a2bdd222459b5fc74c52f13f4422941e38001';
const TEMPLATE_ARCHIVE='b8469c093e25fab3b78c8e3e12474cd962550116ba363eac7bb83adc9c730c78';
const AUDITOR_SHA='05abe07128a52418b9a721235c840467cfe95b6bce98a11d4a1e5b64d4edfcb1';
const requiredTemplate=['version.txt','windows_release_x86_64.exe','windows_release_x86_64_console.exe'];
const optionalDLL='accesskit.x86_64.dll',direct='VenusDream-NextDefault-Proof.exe',wrapper='VenusDream-NextDefault-Proof.console.exe';
function under(a,b){const r=path.relative(a,b);return r===''||(!path.isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+path.sep))}
function insideNone(repo,stage,p){const x=gate.newOutside(repo,p);assert(!under(stage,x),'output inside actual verified stage');return x}
function safeLog(log,label){assert(!/SCRIPT ERROR:|^ERROR:/m.test(log),label+' native script/resource error');assert(log.split(/\r?\n/).includes(gate.MARKER),label+' actual marker missing')}
function copyStage(stage,dest,expected){fs.mkdirSync(dest);for(const [f,info] of Object.entries(expected)){const b=gate.readSafe(stage,f);eq(fp(b),info);const dst=path.join(dest,...f.split('/'));fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,b,{flag:'wx'})}eq(gate.inventory(dest),expected)}
function check(o){
 eq(o.mode,'verification-only-next-default');eq(process.platform,'win32','actual Windows process required');eq(process.arch,'x64','actual Windows x64 architecture required');
 assert(/^[a-f0-9]{40}$/.test(o['reviewed-source-commit'])&&/^[a-f0-9]{40}$/.test(o['reviewed-source-tree'])&&/^[a-f0-9]{40}$/.test(o['candidate-commit']),'exact verified actual remote source and checkout SHA required');
 const {ctx,scope,plan}=stageGate.preflight(o),repo=ctx.repo,stage=gate.root(o.stage);
 assert(!under(repo,stage),'verified source stage must be outside repository');
 const actual=gate.safeRun('git',['-C',repo,'rev-parse','HEAD'],'actual exact candidate checkout').trim();eq(actual,o['candidate-commit']);
 const parents=gate.safeRun('git',['-C',repo,'rev-list','--parents','-n','1','HEAD'],'exact approval parent').trim().split(/\s+/);
 eq(parents,[o['candidate-commit'],o['reviewed-source-commit']],'only direct root reviewed source parent allowed');
 eq(gate.safeRun('git',['-C',repo,'rev-parse',o['reviewed-source-commit']+'^{tree}'],'actual source parent tree').trim(),o['reviewed-source-tree']);
 const changed=gate.safeRun('git',['-C',repo,'diff','--name-only','--no-renames',o['reviewed-source-commit'],o['candidate-commit']],'actual metadata-only approval delta').trim().split(/\r?\n/).sort();
 eq(changed,require('./prepareNextDefaultWindowsProofApproval.cjs').APPROVAL_DELTA,'approval commit may not change any code or portable source input');
 const p=gate.pinned(o['stage-proof'],o['stage-proof-sha']).x;
 eq(p.format,'venus-next-default-local-development-stage-proof');eq(p.schemaVersion,2);eq(p.status,'PASS');eq(p.phase,scope.phase);eq(p.localSourceIdentitySha256,scope.localSourceIdentitySha256);eq(p.remoteAncestorRef,scope.remoteAncestorRef);
 eq(p.reviewedScopeSha256,o['scope-sha']);eq(p.proofIndexSha256,o['proof-index-sha']);eq(p.capabilityDigest,scope.capabilityDigest);eq(p.saveNamespace,scope.saveNamespace);
 eq(p.stageFiles,scope.expectedStageFiles);eq(p.stageFiles,plan.expected);eq(gate.inventory(stage),scope.expectedStageFiles);
 eq(p.rootPrivateOwnerOnlyProvenanceReview,scope.provenanceReview);
 for(const k of ['actualSourceStageBoot','actualAudioMasterMuteUiStateNeutral','noPhysicalListeningClaim'])eq(p[k],true);
 for(const k of ['optionalModesShipping','filmPlaybackImplemented','actualWindowsExportVerified','formalReleaseApproved','externalShareAllowed','publicReleaseApproved','deliveryApproved'])eq(p[k],false);
 eq(p.nativeAudioDriver,'Dummy');eq(p.negativeRefusals,4);eq(p.verifiedRawOriginalMedia,63);eq(p.verifiedEmbeddedOriginalPCM,6);
 eq(scope.newTrainingExtensionsShipping,false);eq(scope.legacyWarriorOrdinaryDrill,true);eq(scope.windowsProofPreset,gate.WIN_PRESET);
 const auditor=path.join(repo,'Source/auditGodotCandidatePck.cjs');eq(sha(gate.fileSafe(auditor)),AUDITOR_SHA);const {auditPack,pe64}=require(auditor);
 const tool=gate.pinned(o['engine-proof'],o['engine-proof-sha']).x;
 eq(tool.format,'venus-official-godot-win64-engine');eq(tool.schemaVersion,1);eq(tool.editorArchiveSha256,EDITOR_ARCHIVE);eq(tool.templateArchiveSha256,TEMPLATE_ARCHIVE);eq(tool.version,gate.GODOT);
 const godot=fs.realpathSync(o.godot),engineDir=path.dirname(godot),templates=gate.root(o.templates);
 eq(path.basename(godot),'Godot_v4.8-stable_win64_console.exe');assert(fs.lstatSync(path.join(engineDir,'._sc_')).isFile());
 eq(templates,path.join(engineDir,'editor_data','export_templates','4.8.stable'));
 const editorFiles=['Godot_v4.8-stable_win64.exe','Godot_v4.8-stable_win64_console.exe'];eq(Object.keys(tool.editorFiles).sort(),editorFiles.slice().sort());
 for(const f of editorFiles){const b=gate.readSafe(engineDir,f);eq(fp(b),tool.editorFiles[f]);pe64(b)}
 const names=fs.readdirSync(templates).sort();eq(names,(names.includes(optionalDLL)?[...requiredTemplate,optionalDLL]:requiredTemplate.slice()).sort());eq(Object.keys(tool.templateFiles).sort(),names);
 for(const f of names){const b=gate.readSafe(templates,f);eq(fp(b),tool.templateFiles[f]);if(f!=='version.txt')pe64(b)}eq(gate.readSafe(templates,'version.txt').toString('utf8').trim(),'4.8.stable');
 const output=insideNone(repo,stage,o.out),evidence=insideNone(repo,stage,o.evidence);assert(!under(output,evidence)&&!under(evidence,output));
 const temp=fs.mkdtempSync(path.join(path.dirname(output),'.venus-next-default-win-')),mirror=path.join(temp,'project'),binary=path.join(temp,'binary');
 try{
  copyStage(stage,mirror,p.stageFiles);fs.mkdirSync(binary);
  const env=gate.envFor(path.join(temp,'editor-user'));eq(gate.safeRun(godot,['--version'],'actual pinned Windows Godot',env).trim(),gate.GODOT);
  gate.safeRun(godot,['--headless','--audio-driver','Dummy','--path',mirror,'--export-release',gate.WIN_PRESET,path.join(binary,direct)],'actual next default Windows x64 embedded export',env,null,false,300000);
  const expected=[direct,wrapper];if(fs.existsSync(path.join(binary,optionalDLL)))expected.push(optionalDLL);
  const first=gate.inventory(binary);eq(Object.keys(first).sort(),expected.slice().sort(),'unapproved Windows output path');
  for(const f of expected)pe64(gate.readSafe(binary,f));
  eq(first[wrapper],tool.templateFiles['windows_release_x86_64_console.exe'],'official console wrapper bytes differ');
  if(expected.includes(optionalDLL))eq(first[optionalDLL],tool.templateFiles[optionalDLL],'official adjacent DLL bytes differ');
  const packed=auditPack(path.join(binary,direct),p.stageFiles,{embedded:true});
  const consoleEnv=gate.envFor(path.join(temp,'console-user'));
  const consoleResult=spawnSync(path.join(binary,wrapper),['--headless','--audio-driver','Dummy','--','--smoke-next-default'],{cwd:binary,env:consoleEnv,encoding:'utf8',windowsHide:true,timeout:180000,maxBuffer:8*1024*1024});
  assert(!consoleResult.error&&consoleResult.status===0,'actual Windows console-wrapper failed');safeLog((consoleResult.stdout||'')+'\n'+(consoleResult.stderr||''),'console actual product');
  const directEnv=gate.envFor(path.join(temp,'direct-user')),log=path.join(temp,'direct.log');
  const directResult=spawnSync(path.join(binary,direct),['--headless','--audio-driver','Dummy','--log-file',log,'--','--smoke-next-default'],{cwd:binary,env:directEnv,encoding:'utf8',windowsHide:true,timeout:180000,maxBuffer:8*1024*1024});
  assert(!directResult.error&&directResult.status===0,'actual Windows direct EXE failed');safeLog(gate.fileSafe(log).toString('utf8')+'\n'+(directResult.stderr||''),'direct actual product');
  eq(gate.inventory(binary),first,'actual Windows smoke changed package files');eq(gate.inventory(stage),p.stageFiles,'verified stage changed');eq(auditPack(path.join(binary,direct),p.stageFiles,{embedded:true}),packed,'post-smoke embedded PCK drift');
  const proof={format:'venus-next-default-windows-proof-only',schemaVersion:2,status:'PASS',classification:'internal-candidate-only',phase:scope.phase,architecture:'Windows x64',godotVersion:gate.GODOT,
    reviewedSourceCommit:o['reviewed-source-commit'],reviewedSourceTree:o['reviewed-source-tree'],actualCandidateCheckout:o['candidate-commit'],localSourceIdentitySha256:scope.localSourceIdentitySha256,
    reviewedScopeSha256:o['scope-sha'],proofIndexSha256:o['proof-index-sha'],sourceStageProofSha256:o['stage-proof-sha'],officialEngineProofSha256:o['engine-proof-sha'],
    proofSha256:scope.proofSha256,capabilityDigest:scope.capabilityDigest,projectedSnapshotSha256:scope.chain.projectedSnapshotSha256,
    originalTenRouteIds:scope.legacyTenRouteKeys,ordinarySourceCaseKeys:scope.ordinaryCaseIds,actualCurrentSourceProjected31ProofBound:true,actualCurrentDefaultSaveProofBound:true,actualCurrentIntegratedOriginalMediaAudioProofBound:true,
    verifiedRawOriginalAndDerivedMedia:63,verifiedEmbeddedOriginalPCM:6,packedEntryCount:Object.keys(packed.entries).length,pckSha256:packed.pckSha256,
    actualPckExactPayloadAndOnlyEngineMetadata:true,actualEmbeddedPE64:true,actualConsoleWrapperSmokePassed:true,actualDirectWindowsExeSmokePassed:true,
    actualNativeIntroGuild:true,actualConfiguredChapterJourneyOriginalAudioSetup:true,actualAudioMasterMuteUiStateNeutral:true,actualBundledRawDecoderIdentities:true,
    actualWindowsAll31RoutesPlayed:false,actualWindowsDiskSaveReplayTested:false,actualWindowsPhysicalAudioListening:false,physicalWindowsHardwareTested:false,
    optionalModesShipping:false,newTrainingExtensionsShipping:false,filmPlaybackImplemented:false,formalReleaseApproved:false,externalShareAllowed:false,publicReleaseApproved:false,deliveryApproved:false,artifactUploaded:false,signed:false,
    files:first,scope:'Verification only; actual Windows binary intro/guild/raw PNG/SVG/WAV/MP3/PCM identity and master-mute state neutrality with Dummy; separate current source/projected 31 route/default saves/integrated visual/audio proof bound. No author content, no Windows-all-routes/disk-save/physical-listening claim, no delivery.'};
  fs.renameSync(binary,output);try{fs.writeFileSync(evidence,JSON.stringify(proof,null,2)+'\n',{flag:'wx'})}catch(e){fs.rmSync(output,{recursive:true,force:true});throw e}
  console.log(gate.MARKER);console.log('PASS next private default Windows x64 proof-only; actual console/direct and exact embedded PCK '+proof.packedEntryCount+' entries; no delivery');
  console.log('Next Windows proof SHA-256 '+sha(fs.readFileSync(evidence)));return proof;
 }finally{fs.rmSync(temp,{recursive:true,force:true})}
}
module.exports={check};
if(require.main===module){try{check(gate.parseCli(process.argv.slice(2),['repo','runtime-root','projection','vector-root','python','scope','scope-sha','proof-index','proof-index-sha','reviewed-source-commit','reviewed-source-tree','candidate-commit','stage','stage-proof','stage-proof-sha','godot','templates','engine-proof','engine-proof-sha','out','evidence','mode']))}catch(e){console.error('Next default Windows proof-only blocked: '+e.message);process.exitCode=1}}
