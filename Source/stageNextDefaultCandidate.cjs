'use strict';
// Actual *local development only* player stage. Requires independently root
// reviewed next scope and new exact current actual source/projected/UI proofs.
// No Windows build, remote writes, upload, or delivery. Old package unmodified.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),gate=require('./nextDefaultScope.cjs');
const AUDITOR_SHA='05abe07128a52418b9a721235c840467cfe95b6bce98a11d4a1e5b64d4edfcb1';
function preflight(o){
 const {x:scope}=gate.pinned(o.scope,o['scope-sha']);
 gate.eq(scope.format,'venus-native-next-default-candidate-scope');gate.eq(scope.schemaVersion,2);gate.eq(scope.phase,gate.PHASE);
 gate.eq(scope.developmentOnly,true);gate.eq(scope.localDevelopmentOnly,true);gate.eq(scope.defaultOnly,true);gate.eq(scope.optionalModesShipping,false);
 for(const f of ['deliveryApproved','actualWindowsExportVerified','nativeExportApproved','filmPlaybackImplemented','formalReleaseApproved','externalShareAllowed','publicReleaseApproved'])gate.eq(scope[f],false);
 const roles=gate.evidenceFromIndex(o['proof-index'],o['proof-index-sha'],o['scope-sha'],scope);
 const ctx=gate.context(o,roles),plan=gate.outputPlan(ctx,scope.remoteAncestorRef);
 gate.eq(plan.scope,scope,'actual complete next declared scope differs from independently reviewed bytes');
 return {ctx,scope,plan};
}
function stage(o){
 gate.eq(o.mode,'local-development-only');assert(['true','false'].includes(o['local-pack-sanity']),'explicit local pack sanity role required');
 const {ctx,scope,plan}=preflight(o),out=gate.newOutside(ctx.repo,o.out),ev=gate.newOutside(ctx.repo,o.evidence);
 const keepPack=o['local-pack-sanity']==='true'?gate.newOutside(ctx.repo,o['local-pck-out']):null;
 if(!keepPack)gate.eq(o['local-pck-out'],'none','no retained pack output when actual local pack sanity disabled');
 if(keepPack){assert(keepPack.endsWith('.pck'));for(const f of [out,ev]){const r=path.relative(f,keepPack),q=path.relative(keepPack,f);assert((r.startsWith('..'+path.sep)||path.isAbsolute(r))&&(q.startsWith('..'+path.sep)||path.isAbsolute(q)),'separate standalone PCK evidence output required')}}
 const relative=path.relative(out,ev),reverse=path.relative(ev,out);assert(relative.startsWith('..'+path.sep)||path.isAbsolute(relative));assert(reverse.startsWith('..'+path.sep)||path.isAbsolute(reverse));
 const version=gate.safeRun(o.godot,['--version'],'actual Godot version').trim();gate.eq(version,gate.GODOT);
 const temp=fs.mkdtempSync(path.join(path.dirname(out),'.venus-next-default-stage-')),staged=path.join(temp,'player');
 function copy(dir){fs.mkdirSync(dir);for(const [r,b] of Object.entries(plan.files)){const p=path.join(dir,...r.split('/'));fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,b,{flag:'wx'})}gate.eq(gate.inventory(dir),scope.expectedStageFiles)}
 function clean(dir){const p=path.join(dir,'.godot');if(fs.existsSync(p))fs.rmSync(p,{recursive:true,force:true})}
 const marker=gate.MARKER,fail='FAIL VENUS_NEXT_DEFAULT_DEVELOPMENT_BOOT: bundle, mode or approved original media identity refused';
 const args=['--headless','--audio-driver','Dummy','--path',staged,'--'];
 try{
   copy(staged);const env=gate.envFor(path.join(temp,'actual-user'));
   gate.safeRun(o.godot,[...args,'--smoke-next-default'],'actual real next default source-stage boot',env,marker);
   gate.safeRun(o.godot,[...args,'--snapshot','res://data/venus-player.json'],'external snapshot refusal',env,'FAIL VENUS_NEXT_DEFAULT_DEVELOPMENT_BOOT: unsupported player argument',true);
   for(const r of ['data/media/atlas.png.bin','data/audio/a_horizon.mp3.bin','data/player-mode-contract.json']){
     const f=path.join(staged,...r.split('/'));assert(Object.hasOwn(plan.files,r));
     try{fs.writeFileSync(f,Buffer.concat([plan.files[r],Buffer.from([0])]));gate.safeRun(o.godot,[...args,'--smoke-next-default'],'raw original or mode identity negative gate',env,fail,true)}
     finally{fs.writeFileSync(f,plan.files[r])}
   }
   clean(staged);gate.eq(gate.inventory(staged),scope.expectedStageFiles,'actual source smoke changed stage files');
   let pack=null,packFile=null;
   if(o['local-pack-sanity']==='true'){
     // Existing auditor is reused as verified format code, not old approved
     // scope paths or proof. No Windows template or binary export.
     const auditor=path.join(ctx.repo,'Source/auditGodotCandidatePck.cjs');gate.eq(gate.sha(gate.fileSafe(auditor)),AUDITOR_SHA,'approved existing PCK auditor changed');
     const {auditPack}=require(auditor),mirror=path.join(temp,'pack-mirror'),pck=path.join(temp,'probe.pck');
     copy(mirror);const packEnv=gate.envFor(path.join(temp,'actual-pack-user'));
     gate.safeRun(o.godot,['--headless','--audio-driver','Dummy','--path',mirror,'--export-pack',gate.PRESET,pck],'actual local next development PCK export',packEnv,null,false,240000);
     const p=auditPack(pck,scope.expectedStageFiles);packFile=pck;
     gate.safeRun(o.godot,['--headless','--audio-driver','Dummy','--main-pack',pck,'--','--smoke-next-default'],'actual local next development PCK load',packEnv,marker);
     pack={status:'PASS',pckSha256:p.pckSha256,entryCount:Object.keys(p.entries).length,actualPackBoot:true,exactPayloadAndEngineMeta:true,developmentOnly:true,noBinaryExport:true};
   }
   const proof={format:'venus-next-default-local-development-stage-proof',schemaVersion:2,status:'PASS',phase:scope.phase,localSourceIdentitySha256:scope.localSourceIdentitySha256,
     remoteAncestorRef:scope.remoteAncestorRef,reviewedScopeSha256:o['scope-sha'],proofIndexSha256:o['proof-index-sha'],capabilityDigest:scope.capabilityDigest,saveNamespace:scope.saveNamespace,
     actualSourceStageBoot:true,actualAudioMasterMuteUiStateNeutral:true,actualLocalPck:pack,negativeRefusals:4,verifiedRawOriginalMedia:63,verifiedEmbeddedOriginalPCM:6,stageFiles:scope.expectedStageFiles,
     rootPrivateOwnerOnlyProvenanceReview:scope.provenanceReview,optionalModesShipping:false,filmPlaybackImplemented:false,nativeAudioDriver:'Dummy',noPhysicalListeningClaim:true,
     actualWindowsExportVerified:false,formalReleaseApproved:false,externalShareAllowed:false,publicReleaseApproved:false,deliveryApproved:false};
   fs.renameSync(staged,out);let copiedPack=false,wroteProof=false;try{if(keepPack){fs.copyFileSync(packFile,keepPack,fs.constants.COPYFILE_EXCL);copiedPack=true;gate.eq(gate.sha(gate.fileSafe(keepPack)),pack.pckSha256,'retained standalone PCK exact proof hash')}fs.writeFileSync(ev,JSON.stringify(proof,null,2)+'\n',{flag:'wx'});wroteProof=true}catch(e){fs.rmSync(out,{recursive:true,force:true});if(copiedPack)fs.rmSync(keepPack,{force:true});if(wroteProof)fs.rmSync(ev,{force:true});throw e}
   console.log(marker);console.log('PASS new local default-only development stage, no film/optional/WINDOWS/delivery; exact proof SHA-256 '+gate.sha(fs.readFileSync(ev)));
 }finally{fs.rmSync(temp,{recursive:true,force:true})}
}
module.exports={preflight,stage};
if(require.main===module){try{
 const argv=process.argv.slice(2),f=['repo','runtime-root','projection','vector-root','python','scope','scope-sha','proof-index','proof-index-sha'];
 if(argv[0]==='preflight'){preflight(gate.parseCli(argv.slice(1),f));console.log('PASS new reviewed scope actual current default source/product preflight; no stage')}
 else stage(gate.parseCli(argv,[...f,'out','evidence','godot','mode','local-pack-sanity','local-pck-out']));
}catch(e){console.error('Next default development stage blocked: '+e.message);process.exitCode=1}}
