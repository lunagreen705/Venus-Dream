'use strict';
// New separately named candidate DATA revision. Preserves original exporter
// and old proof bytes. A label is display-only; no G3 host/save/media/Windows
// approval is asserted by data export.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const labels=require('./projectRoadVariantLabels.cjs');
function project(root){
 const base=require(path.resolve(root,'Source/exportGodotPlayer.cjs'));
 const d=base.projectGodotData(root),source=JSON.parse(d.api.readFile(root,'App/venus.json'));
 const table=labels.projectRoadVariantLabels(source);
 assert(!Object.hasOwn(d.snapshot.presentation,'playerRoadVariants'),'existing road projection revision');
 const meta=d.snapshot.presentation.playerProjection;
 assert(!Object.hasOwn(meta,'projectionRevision'),'unexpected prior data revision');
 meta.projectionRevision='road-variant3-v1';
 meta.playerRoadVariantsSha256=d.api.sha256(JSON.stringify(table));
 meta.roadVariantChoiceIds=[labels.ID];
 d.snapshot.presentation.playerRoadVariants=table;
 labels.verifyPlayerRoadVariants(source,d.snapshot);
 d.snapshotBytes=Buffer.from(JSON.stringify(d.snapshot,null,2)+'\n','utf8');
 d.projectedSnapshotSha256=d.api.sha256(d.snapshotBytes);
 assert.notEqual(d.projectedSnapshotSha256,d.chain.sourceSnapshotSha256);
 return {base,d,source};
}
function exportCandidate(root,dest){
 const origin=fs.realpathSync(root),parent=fs.realpathSync(path.dirname(path.resolve(dest))),out=path.join(parent,path.basename(dest));
 assert(out!==origin&&!out.startsWith(origin+path.sep),'output must be outside source checkout');
 try{fs.lstatSync(out);throw Error('output exists')}catch(e){if(e.code!=='ENOENT')throw e}
 const {base,d}=project(origin);
 const verified=d.api.verifyAssets(origin,d.refs,'internal-candidate');
 assert.equal(verified.length,117,'runtime closure differs');
 const binding={...base.makeBinding(d,verified),projectionRevision:'road-variant3-v1',playerRoadVariantsSha256:d.snapshot.presentation.playerProjection.playerRoadVariantsSha256,roadVariantChoiceIds:[labels.ID],g3HostEquivalent:false,g3SaveEquivalent:false};
 assert.equal(binding.supportedSlice,'G1/G2a','candidate data revision cannot upgrade previous runtime proof');
 const stage=fs.mkdtempSync(path.join(parent,'.venus-native-road-data-'));
 try{
  const files={'venus-player.json':d.snapshotBytes,'player-media-manifest.json':d.mediaBytes,'projection-manifest.json':Buffer.from(JSON.stringify(binding,null,2)+'\n','utf8')};
  for(const [name,data] of Object.entries(files)){const p=path.join(stage,name);fs.writeFileSync(p,data,{flag:'wx'});assert.equal(d.api.sha256(fs.readFileSync(p)),d.api.sha256(data));}
  assert.deepEqual(fs.readdirSync(stage).sort(),Object.keys(files).sort());fs.renameSync(stage,out);
 }catch(e){fs.rmSync(stage,{recursive:true,force:true});throw e}
 return binding;
}
module.exports={project,exportCandidate};
if(require.main===module){
 const a=process.argv.slice(2);
 try{
  assert(a.length===6&&a[0]==='--repo'&&a[2]==='--out'&&a[4]==='--mode'&&a[5]==='internal-candidate','Usage --repo SOURCE_CHECKOUT --out NEW_DIRECTORY_OUTSIDE --mode internal-candidate');
  const i=exportCandidate(a[1],a[3]);console.log('PASS separate internal speaker-label candidate data only: '+i.runtimeAssetIds.length+' verified original runtime bytes, exact road.variant3 projection; no G3/Windows approval');
 }catch(e){console.error('Candidate projection blocked: '+e.message);process.exitCode=1}
}
