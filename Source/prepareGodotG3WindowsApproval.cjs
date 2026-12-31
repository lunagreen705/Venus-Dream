'use strict';
// Only prepare exact review manifest and inactive workflow bytes. No remote
// writes, dispatch, actual template download, upload, or automatic approval.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const gate=require('./stageGodotG3Candidate.cjs');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function under(a,b){const r=path.relative(a,b);return r===''||(!path.isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+path.sep))}
function prepare(o){
  assert(['verification-only','private-delivery'].includes(o.role),'exact approval role required');
  const {repo,scope}=gate.preflightCandidate(o);
  const delivery=o.role==='private-delivery';
  const approval={format:'venus-g3-private-windows-approval',schemaVersion:1,role:o.role,candidateBranch:'candidate/venus-375-polish',sourceBaselineRef:scope.sourceBaselineRef,reviewedScopeSha256:o['scope-sha'],reviewedProofIndexSha256:o['proof-index-sha'],officialWindowsTemplateDownloadApproved:true,privateArtifactUploadApproved:delivery,privateRepoOnly:true,formalReleaseApproved:false,externalShareAllowed:false,publicReleaseApproved:false};
  if(delivery){
    assert(/^[0-9]+$/.test(o['prior-run-id'])&&/^[a-f0-9]{40}$/.test(o['prior-run-commit'])&&/^[a-f0-9]{64}$/.test(o['prior-windows-proof-sha']),'separate root-reviewed actual green verification result required');
    Object.assign(approval,{priorVerificationRunId:o['prior-run-id'],priorVerificationCommitSha:o['prior-run-commit'],priorActualWindowsProofSha256:o['prior-windows-proof-sha']});
  }else for(const k of ['prior-run-id','prior-run-commit','prior-windows-proof-sha'])assert.equal(o[k],'none','proof-only must not assert prior delivery proof');
  const bytes=Buffer.from(JSON.stringify(approval,null,2)+'\n'),digest=sha(bytes);
  const manifest=delivery?'windows-private-delivery-approval.json':'windows-proof-approval.json';
  const workflow=delivery?'godot-g3-windows-delivery.yml':'godot-g3-windows-qa.yml';
  const file=path.join(__dirname,'../.github/workflows',workflow+'.draft');
  let wf=fs.readFileSync(file,'utf8');
  const replacements={'__REVIEWED_SCOPE_SHA256__':o['scope-sha'],'__REVIEWED_PROOF_INDEX_SHA256__':o['proof-index-sha'],'__REVIEWED_APPROVAL_SHA256__':digest,'__REVIEWED_SOURCE_BASELINE_COMMIT__':scope.sourceBaselineRef};
  for(const [key,val] of Object.entries(replacements)){assert.equal(wf.split(key).length,2,'draft placeholder not unique');wf=wf.replace(key,val)}
  assert(!wf.includes('__REVIEWED_'),'unresolved SHA placeholder');
  const dest=path.resolve(o.out),parent=fs.realpathSync(path.dirname(dest)),target=path.join(parent,path.basename(dest));
  assert(!under(repo,target),'approval proposal must remain outside checkout');
  try{fs.lstatSync(target);throw Error('proposal already exists')}catch(e){if(e.code!=='ENOENT')throw e}
  const tmp=fs.mkdtempSync(path.join(parent,'.venus-g3-approval-proposal-'));
  try{
    fs.writeFileSync(path.join(tmp,manifest),bytes,{flag:'wx'});
    fs.writeFileSync(path.join(tmp,workflow),wf,{flag:'wx'});
    fs.renameSync(tmp,target);
    console.log('PROPOSED '+o.role+' manifest SHA-256 '+digest+'; independent review and explicit root commit still required');
    console.log('PROPOSED exact candidate-only workflow SHA-256 '+sha(Buffer.from(wf))+'; no approval/remote action performed');
  }finally{if(fs.existsSync(tmp))fs.rmSync(tmp,{recursive:true,force:true})}
}
module.exports={prepare};
if(require.main===module){try{prepare(gate.parseCli(process.argv.slice(2),['repo','runtime-root','projection','scope','scope-sha','proof-index','proof-index-sha','role','prior-run-id','prior-run-commit','prior-windows-proof-sha','out']))}catch(e){console.error('Windows approval proposal blocked: '+e.message);process.exitCode=1}}
