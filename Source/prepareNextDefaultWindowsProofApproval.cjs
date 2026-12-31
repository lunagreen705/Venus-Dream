'use strict';
// Proposal-only helper AFTER actual new local stage/PCK and root-verified
// source-only remote commit/tree. Cannot commit, run workflow or upload.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),gate=require('./nextDefaultScope.cjs'),stageGate=require('./stageNextDefaultCandidate.cjs');
const APPROVAL_DELTA=[
 '.github/workflows/godot-next-default-windows-qa.yml',
 'Ports/Godot/next-candidate/evidence/local-stage-proof.json',
 'Ports/Godot/next-candidate/evidence/proof-index.json',
 'Ports/Godot/next-candidate/reviewed-scope.json',
 'Ports/Godot/next-candidate/windows-proof-approval.json'
].sort();
function prepare(o){
 const {ctx,scope,plan}=stageGate.preflight(o);
 assert(/^[a-f0-9]{40}$/.test(o['reviewed-source-commit'])&&/^[a-f0-9]{40}$/.test(o['reviewed-source-tree']),'root independently verified actual source-only commit AND tree required');
 const proof=gate.pinned(o['local-stage-proof'],o['local-stage-proof-sha']).x;
 gate.eq(proof.format,'venus-next-default-local-development-stage-proof');gate.eq(proof.phase,gate.PHASE);gate.eq(proof.status,'PASS');
 gate.eq(proof.reviewedScopeSha256,o['scope-sha']);gate.eq(proof.proofIndexSha256,o['proof-index-sha']);gate.eq(proof.localSourceIdentitySha256,scope.localSourceIdentitySha256);
 gate.eq(proof.stageFiles,plan.expected);gate.eq(gate.inventory(gate.root(o['local-stage'])),plan.expected);
 gate.eq(proof.actualSourceStageBoot,true);gate.eq(proof.actualAudioMasterMuteUiStateNeutral,true);gate.eq(proof.actualLocalPck.status,'PASS');gate.eq(proof.actualLocalPck.actualPackBoot,true);gate.eq(proof.actualLocalPck.exactPayloadAndEngineMeta,true);
 gate.eq(proof.actualWindowsExportVerified,false);gate.eq(proof.deliveryApproved,false);gate.eq(proof.verifiedRawOriginalMedia,63);gate.eq(proof.verifiedEmbeddedOriginalPCM,6);
 const retained=gate.fileSafe(o['local-pck']);gate.eq(gate.sha(retained),proof.actualLocalPck.pckSha256,'actual retained local PCK differs from independently reviewed proof');
 const auditor=path.join(ctx.repo,'Source/auditGodotCandidatePck.cjs');gate.eq(gate.sha(gate.fileSafe(auditor)),scope.developmentPackageToolSha256.existingPckFormatAuditor);const audited=require(auditor).auditPack(o['local-pck'],plan.expected);gate.eq(audited.pckSha256,proof.actualLocalPck.pckSha256);gate.eq(Object.keys(audited.entries).length,proof.actualLocalPck.entryCount);
 const manifest={format:'venus-next-default-private-windows-proof-approval',schemaVersion:2,phase:gate.PHASE,role:'verification-only-next-default',candidateBranch:'candidate/venus-375-polish',reviewedSourceCommit:o['reviewed-source-commit'],reviewedSourceTree:o['reviewed-source-tree'],
   remoteAncestorRef:scope.remoteAncestorRef,localSourceIdentitySha256:scope.localSourceIdentitySha256,reviewedScopeSha256:o['scope-sha'],reviewedProofIndexSha256:o['proof-index-sha'],localStageProofSha256:o['local-stage-proof-sha'],
   allowedApprovalDeltaPaths:APPROVAL_DELTA,officialWindowsTemplateDownloadApproved:true,ownerPrivateOnly:true,privateArtifactUploadApproved:false,formalReleaseApproved:false,externalShareAllowed:false,publicReleaseApproved:false};
 const b=Buffer.from(JSON.stringify(manifest,null,2)+'\n'),approvalSha=gate.sha(b);
 const template=gate.fileSafe(path.join(__dirname,'../.github/workflows/godot-next-default-windows-qa.yml.draft')).toString('utf8');
 let wf=template;
 const replacements={'__REVIEWED_NEXT_SCOPE_SHA256__':o['scope-sha'],'__REVIEWED_NEXT_INDEX_SHA256__':o['proof-index-sha'],'__REVIEWED_NEXT_APPROVAL_SHA256__':approvalSha,'__REVIEWED_NEXT_SOURCE_COMMIT__':o['reviewed-source-commit'],'__REVIEWED_NEXT_SOURCE_TREE__':o['reviewed-source-tree'],'__REVIEWED_NEXT_LOCAL_IDENTITY_SHA256__':scope.localSourceIdentitySha256,'__REVIEWED_NEXT_LOCAL_STAGE_PROOF_SHA256__':o['local-stage-proof-sha']};
 for(const [k,v] of Object.entries(replacements)){gate.eq(wf.split(k).length,2,'draft placeholder count '+k);wf=wf.replace(k,v)}
 assert(!wf.includes('__REVIEWED_NEXT_')&&!wf.includes('/workspace/shared')&&!wf.includes('upload-artifact'),'unresolved or unsafe proof-only workflow');
 const dest=gate.newOutside(ctx.repo,o.out),tmp=fs.mkdtempSync(path.join(path.dirname(dest),'.venus-next-default-win-approval-'));
 try{
  fs.writeFileSync(path.join(tmp,'windows-proof-approval.json'),b,{flag:'wx'});
  fs.writeFileSync(path.join(tmp,'godot-next-default-windows-qa.yml'),wf,{flag:'wx'});
  fs.renameSync(tmp,dest);
  console.log('PROPOSED root-reviewed next Windows proof-only approval SHA-256 '+approvalSha);
  console.log('PROPOSED exact next workflow SHA-256 '+gate.sha(Buffer.from(wf))+'; no remote commit or artifact, root independently reviews parent source/tree and exact metadata delta');
 }finally{if(fs.existsSync(tmp))fs.rmSync(tmp,{recursive:true,force:true})}
}
module.exports={prepare,APPROVAL_DELTA};
if(require.main===module){try{prepare(gate.parseCli(process.argv.slice(2),['repo','runtime-root','projection','vector-root','python','scope','scope-sha','proof-index','proof-index-sha','reviewed-source-commit','reviewed-source-tree','local-stage','local-stage-proof','local-stage-proof-sha','local-pck','out']))}catch(e){console.error('Next default Windows approval proposal blocked: '+e.message);process.exitCode=1}}
