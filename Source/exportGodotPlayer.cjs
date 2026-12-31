'use strict';
// INTERNAL CANDIDATE DATA ONLY. Uses the already reviewed player projection and
// exact runtime-media closure. Never writes App/venus.json or a Windows export.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const copy=x=>JSON.parse(JSON.stringify(x));
const AUTHOR_METADATA=new Set(['projectMetadata','provenanceRef','image','audio','audioKey']);
function compactRegistration(loaded){
  const guild=loaded.content.scenes.find(r=>r.id==='guild');
  assert(guild&&Array.isArray(guild.choices)&&Array.isArray(guild.editor?.options),'missing source guild choices/variant label');
  const jobs=new Set(guild.choices.map(c=>c.job));
  const labels={};
  for(const career of loaded.project.careers){
    if(jobs.has(career.name))continue;
    const id=loaded.content.actors.registration?.[career.id]?.[career.name];
    assert(typeof id==='string'&&/^guild\.variant[0-9]+$/.test(id)&&!Object.hasOwn(labels,id),'unsupported extra career identity');
    const rows=guild.editor.options.filter(x=>x&&typeof x==='object'&&x.choiceId===id);
    assert(rows.length===1&&typeof rows[0].text==='string'&&rows[0].text.length>0,'missing/duplicate approved runtime career label');
    labels[id]=rows[0].text;
  }
  assert.equal(Object.keys(labels).length,loaded.project.careers.length-jobs.size,'incomplete player registration map');
  return {schemaVersion:1,labels};
}
function compactMedia(raw,refs){
  const byId=new Map(refs.entries.map(({entry})=>[entry.id,entry]));
  const r=raw.references;
  const references={
    journeyArt:copy(r.journeyArt),backgrounds:copy(r.backgrounds),chapterPortraits:copy(r.chapterPortraits),
    // Never pass the appendix inventory. Only its intersection with actual runtime IDs survives.
    allPortraits:r.allPortraits.filter(id=>byId.has(id)),legacyArt:copy(r.legacyArt),
    audioKeys:copy(r.audioKeys),projectAssetIds:copy(r.projectAssetIds),cueAssetIds:copy(r.cueAssetIds)
  };
  const reachable=new Set([...references.journeyArt,...references.chapterPortraits,...references.legacyArt,
    ...references.projectAssetIds,...Object.values(references.audioKeys)]);
  assert.deepEqual([...reachable].sort(),[...byId.keys()].sort(),'filtered media reference closure mismatch');
  assert(references.allPortraits.every(id=>reachable.has(id)));
  const fields=['id','path','kind','usage','privatePlayerEligible','formalApproval','rightsStatus','sourceRef',
                'gitBlobSha1','bytes','sha256','declaredSha256','integrity'];
  const assets=[...byId.values()].map(x=>{
    assert(x.usage==='runtime-existing'||x.usage==='runtime-candidate','author media in runtime set');
    const out={};
    for(const key of fields){assert(Object.hasOwn(x,key),'incomplete source asset identity');out[key]=x[key]}
    assert(Object.keys(out).every(k=>!AUTHOR_METADATA.has(k)));
    return out;
  });
  return {schemaVersion:1,scope:'private-development-candidate',policy:{
    formalReleaseApproved:false,publicReleaseApproved:false,candidatePreviewOnly:true,
    note:'Sanitized internal native data only. A1 remains pending director/rights review; no external or formal release.'
  },references,assets};
}
function verifySourceSnapshot(root, api, loaded){
  const bytes=api.readFile(root,'App/venus.json');
  const raw=JSON.parse(bytes);
  const expected={format:'venus-dream',schemaVersion:1,version:loaded.content.chapter.edition.version,
    content:loaded.content,project:loaded.project,presentation:loaded.presentation};
  assert.equal(api.sha256(JSON.stringify(raw)),api.sha256(JSON.stringify(expected)),'built private source snapshot does not match reviewed loaded inputs');
  return {sourceSnapshotSha256:api.sha256(bytes),sourceGameSha256:api.sha256(api.readFile(root,'App/game.html')),
    sourceMediaManifestSha256:api.sha256(api.readFile(root,'Content/presentation/media-manifest.json')),
    sourceInputPinsSha256:api.sha256(api.readFile(root,'Source/releaseDataPins.json'))};
}
function projectGodotData(root){
  // Same P2b releasePlayer code and exact reviewed Content/Project pins used by the JS export.
  const api=require(path.resolve(root,'Source/releasePlayer.cjs'));
  const loaded=api.loadPlayer(root);
  const chain=verifySourceSnapshot(root,api,loaded);
  const player=api.projection(loaded);
  assert(player.project.patches?.length===0,'native player does not support author prose patches');
  assert(player.project.journeyPatches===undefined,'native player does not support author journey drafts');
  const refs=api.playerAssetRefs(player,loaded.presentation.mediaManifest);
  for(const {entry} of refs.entries)api.approvedAsset(entry,'internal-candidate');
  const media=compactMedia(loaded.presentation.mediaManifest,refs);
  const mediaBytes=Buffer.from(JSON.stringify(media),'utf8');
  chain.projectedMediaManifestSha256=api.sha256(mediaBytes);
  const registration=compactRegistration(loaded);
  const meta={schemaVersion:1,classification:'internal-candidate-only',...chain,supportedSlice:'G1/G2a',
    formalReleaseApproved:false,externalShareAllowed:false,nativeExportApproved:false};
  const snapshot={format:'venus-dream',schemaVersion:1,version:player.version,content:player.content,
    project:player.project,presentation:{...player.presentation,mediaManifest:media,playerRegistration:registration,playerProjection:meta}};
  // Never embed the author snapshot, catalog/editor payload, appendix, or author metadata.
  assert(snapshot.content.scenes.every(r=>!Object.hasOwn(r,'editor')));
  assert(snapshot.content.journeyWriting.nodes.every(r=>!Object.hasOwn(r,'trigger')));
  assert(snapshot.project.media.assets.every(r=>['file','source','author','license'].every(k=>!Object.hasOwn(r,k))));
  assert(snapshot.presentation.album.plans.length===0&&Object.keys(snapshot.presentation.album.batches).length===0);
  assert(snapshot.presentation.portraits.every(r=>r[1]&&r[3]===''));
  assert(!Object.hasOwn(snapshot,'author')&&!Object.hasOwn(snapshot,'edition')&&!Object.hasOwn(snapshot,'catalog'));
  const snapshotBytes=Buffer.from(JSON.stringify(snapshot,null,2)+'\n','utf8');
  const projectedSnapshotSha256=api.sha256(snapshotBytes);
  assert.notEqual(projectedSnapshotSha256,chain.sourceSnapshotSha256,'source and player snapshot must not share identity');
  return {api,refs,chain,registration,snapshot,snapshotBytes,media,mediaBytes,projectedSnapshotSha256};
}
function makeBinding(projected,verified=null){
  const strict=verified!==null;
  return {format:'venus-native-candidate-projection',schemaVersion:1,classification:'internal-candidate-only',
    supportedSlice:'G1/G2a',formalReleaseApproved:false,externalShareAllowed:false,nativeExportApproved:false,
    dataOnly:true,stageHostEquivalent:false,allRuntimeAssetsVerified:strict,
    proofMode:strict?'source-bytes-verified':'projection-only-test',
    ...projected.chain,projectedSnapshotSha256:projected.projectedSnapshotSha256,
    runtimeAssetIds:projected.refs.entries.map(x=>x.entry.id),
    verifiedRuntimeAssets:strict?verified.map(({id,path,bytes,sha256,usage})=>({id,path,bytes,sha256,usage})):[],
    registrationChoiceIds:Object.keys(projected.registration.labels)};
}
function exportGodotData(root,target,mode){
  assert.equal(mode,'internal-candidate','only explicit internal candidate projection authorized');
  const origin=fs.realpathSync(root),dest=path.resolve(target),parent=fs.realpathSync(path.dirname(dest)),out=path.join(parent,path.basename(dest));
  assert(out!==origin&&!out.startsWith(origin+path.sep),'projection output must be outside checkout');
  assert(!fs.existsSync(out),'projection output must not exist');
  try{fs.lstatSync(out);throw Error('projection output exists')}catch(e){if(e.code!=='ENOENT')throw e}
  const p=projectGodotData(root);
  // Required media bytes must exist and match the exact private manifest before any real data delivery.
  const verified=p.api.verifyAssets(root,p.refs,mode);
  const binding=makeBinding(p,verified);
  const stage=fs.mkdtempSync(path.join(parent,'.venus-native-data-'));
  try{
    const files={
      'venus-player.json':p.snapshotBytes,
      'player-media-manifest.json':p.mediaBytes,
      'projection-manifest.json':Buffer.from(JSON.stringify(binding,null,2)+'\n')
    };
    for(const [name,data] of Object.entries(files)){
      const file=path.join(stage,name);fs.writeFileSync(file,data,{flag:'wx'});
      assert.equal(p.api.sha256(fs.readFileSync(file)),p.api.sha256(data),'projection write verification failed');
    }
    assert.deepEqual(fs.readdirSync(stage).sort(),Object.keys(files).sort(),'unexpected output file');
    fs.renameSync(stage,out);
  }catch(e){fs.rmSync(stage,{recursive:true,force:true});throw e}
  return binding;
}
module.exports={projectGodotData,makeBinding,exportGodotData,compactRegistration,compactMedia};
if(require.main===module){
  const a=process.argv.slice(2);
  if(a.length!==4||a[0]!=='--out'||a[2]!=='--mode'){
    console.error('Usage: node Source/exportGodotPlayer.cjs --out NEW_DIRECTORY_OUTSIDE_REPO --mode internal-candidate');
    process.exitCode=1;
  }else{
    try {
      const info=exportGodotData(path.resolve(__dirname,'..'),a[1],a[3]);
      console.log('Verified internal native DATA ONLY: '+info.runtimeAssetIds.length+' checked runtime source assets; separate projected snapshot. No Windows export or formal release.');
    }catch(e){console.error('Native candidate data export blocked: '+e.message);process.exitCode=1}
  }
}
