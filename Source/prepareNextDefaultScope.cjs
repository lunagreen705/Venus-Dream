'use strict';
// Proposal only. Actual current proof roles must independently pass the new
// contract; do not fake a positive scope using old descriptor/probe data.
const fs=require('node:fs'),path=require('node:path'),gate=require('./nextDefaultScope.cjs');
const common=['repo','runtime-root','projection','vector-root','python'];
function prepare(o){
 const roles=gate.readRoles(o),ctx=gate.context(o,roles),{scope}=gate.outputPlan(ctx,o['remote-ancestor-ref']);
 const bytes=Buffer.from(JSON.stringify(scope,null,2)+'\n'),scopeSha=gate.sha(bytes);
 const index={format:'venus-next-default-private-proof-index-v2',schemaVersion:2,scopeSha256:scopeSha,localSourceIdentitySha256:scope.localSourceIdentitySha256,
  proofs:Object.fromEntries(gate.ROLES.map(r=>[r,{file:gate.RECORD_NAMES[r],sha256:roles.pins[r]}]))};
 const idx=Buffer.from(JSON.stringify(index,null,2)+'\n'),target=gate.newOutside(ctx.repo,o.out),tmp=fs.mkdtempSync(path.join(path.dirname(target),'.venus-next-default-review-'));
 try{
   fs.writeFileSync(path.join(tmp,'reviewed-scope.json'),bytes,{flag:'wx'});
   const dir=path.join(tmp,'evidence');fs.mkdirSync(dir);
   fs.writeFileSync(path.join(dir,'proof-index.json'),idx,{flag:'wx'});
   for(const r of gate.ROLES){const b=gate.fileSafe(roles.paths[r]);gate.eq(gate.sha(b),roles.pins[r]);fs.writeFileSync(path.join(dir,gate.RECORD_NAMES[r]),b,{flag:'wx'})}
   fs.renameSync(tmp,target);
   console.log('PROPOSED next default-only local development scope SHA-256 '+scopeSha);
   console.log('PROPOSED next default-only local proof index SHA-256 '+gate.sha(idx));
   console.log('Retains remote ancestor and exact independently hashed local source identity '+scope.localSourceIdentitySha256+'; root review required, no stage/export/delivery');
 }finally{if(fs.existsSync(tmp))fs.rmSync(tmp,{recursive:true,force:true})}
}
module.exports={prepare};
if(require.main===module){try{prepare(gate.parseCli(process.argv.slice(2),[...common,'remote-ancestor-ref','out',...gate.ROLES.flatMap(r=>[r,r+'-sha'])]))}catch(e){console.error('Next default scope proposal refused: '+e.message);process.exitCode=1}}
