'use strict';
// Propose immutable hash-only review scope/evidence inputs, NEVER self-approve.
// Only actual current integrated source/projected/media/save proof can produce
// a proposal. Independent director/root review of the output SHA is separate.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const gate=require('./stageGodotG3Candidate.cjs');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const keys=['sourceGameSha256','sourceSnapshotSha256','sourceMediaManifestSha256','sourceInputPinsSha256','projectedSnapshotSha256','projectedMediaManifestSha256','projectionManifestSha256'];
const roles=['core','routes','save','visual','mediaDescriptor'];
const names={'core':'core-proof.json','routes':'routes-proof.json','save':'save-proof.json','visual':'visual-proof.json','mediaDescriptor':'media-descriptor.json'};
function prepare(o){
  const repo=fs.realpathSync(o.repo),runtime=fs.realpathSync(o['runtime-root']),projection=fs.realpathSync(o.projection);
  assert(/^[a-f0-9]{40}$/.test(o['source-ref']),'full reviewed runtime baseline ref required');
  const expected={},proofs={},proofBytes={};
  for(const role of roles){
    expected[role]=o[role+'-sha'];proofs[role]=gate.pinnedJson(o[role],expected[role]);
    proofBytes[role]=fs.readFileSync(o[role]);assert.equal(sha(proofBytes[role]),expected[role]);
  }
  const r=proofs.routes,d=proofs.mediaDescriptor,v=proofs.visual;
  const stagedRuntime={};const pending=['ui/chapter1.tscn'];
  while(pending.length){
    const rel=pending.pop();if(Object.hasOwn(stagedRuntime,rel))continue;
    assert(/^(runtime|ui)\/[A-Za-z0-9_/-]+\.(gd|tscn)$/.test(rel),'unsupported native dependency');
    const f=path.join(runtime,...rel.split('/'));assert(fs.realpathSync(f)===f&&fs.lstatSync(f).isFile(),'native dependency absent/symlinked');
    const b=fs.readFileSync(f);stagedRuntime[rel]=sha(b);
    for(const m of b.toString('utf8').matchAll(/res:\/\/([0-9A-Za-z_./-]+\.(?:gd|tscn))/g))pending.push(m[1]);
  }
  const ids=d.assets.map(a=>a.id).sort();
  const scope={
    format:'venus-g3-native-candidate-scope',schemaVersion:1,edition:'3.7.5',classification:'internal-candidate-only',phase:o.phase,
    sourceBaselineRef:o['source-ref'],requiredRouteKeys:Object.keys(r.routes).sort(),
    projectionRevision:o.phase==='g3-nine-v1'?'base-v1':'road-variant3-v1',
    chain:Object.fromEntries(keys.map(k=>[k,r[k]])),proofSha256:expected,
    runtimeFilesSha256:stagedRuntime,media:{mode:'actual-source-projected-journey-static',ids,minimumMountedFrames:v.mountedFrames,originalStaticOnly:true,audioFilmPlaybackImplemented:false},
    routeCoverage:{journeyChoices:Object.values(r.routes).reduce((a,x)=>a+x.journeyChoices,0),encounterTurns:Object.values(r.routes).reduce((a,x)=>a+x.encounterTurns,0)},
    templateSha256:Object.fromEntries(['export_presets.cfg','player_entry.gd','player_entry.tscn'].map(n=>[n,sha(fs.readFileSync(path.join(__dirname,'../Ports/Godot/g3-candidate',n)))])),
    windowsPreset:gate.WIN_PRESET,
    allowedStagePaths:[...Object.keys(stagedRuntime),'project.godot','export_presets.cfg','preview/player_entry.gd','preview/player_entry.tscn','preview/player_data_pins.gd','data/venus-player.json','data/player-media-manifest.json','data/projection-manifest.json','data/player-stage-media.json',...ids.map(id=>'data/media/'+id+'.png.bin')].sort(),
    formalReleaseApproved:false,externalShareAllowed:false,publicReleaseApproved:false
  };
  const scopeBytes=Buffer.from(JSON.stringify(scope,null,2)+'\n'),scopeSha=sha(scopeBytes);
  gate.scopeCheck(scope,scopeSha);
  gate.validateBaseline(proofs,scope);gate.verifyRuntimeProofs(repo,runtime,proofs,scope,true);
  const p=gate.regenerateProjection(repo,projection,scope);gate.validateMedia(repo,proofs,scope,p);gate.verifyClosure(runtime,scope);
  assert(/func\s+configure_projected_media\s*\(/.test(fs.readFileSync(path.join(runtime,'ui/chapter1.gd'),'utf8')),'actual integrated G3 media host not available');
  const output=path.resolve(o.out),parent=fs.realpathSync(path.dirname(output)),out=path.join(parent,path.basename(output));
  const rel=path.relative(repo,out);assert(rel!==''&&(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel)),'review proposal outside checkout');
  try{fs.lstatSync(out);throw Error('output exists')}catch(e){if(e.code!=='ENOENT')throw e}
  const tmp=fs.mkdtempSync(path.join(parent,'.venus-g3-scope-proposal-'));
  try{
    fs.writeFileSync(path.join(tmp,'reviewed-scope.json'),scopeBytes,{flag:'wx'});
    const index={format:'venus-g3-private-native-proof-index',schemaVersion:1,scopeSha256:scopeSha,sourceBaselineRef:o['source-ref'],proofs:Object.fromEntries(roles.map(role=>[role,{file:names[role],sha256:expected[role]}]))};
    const evidence=path.join(tmp,'evidence');fs.mkdirSync(evidence);
    const indexBytes=Buffer.from(JSON.stringify(index,null,2)+'\n');
    fs.writeFileSync(path.join(evidence,'proof-index.json'),indexBytes,{flag:'wx'});
    for(const role of roles)fs.writeFileSync(path.join(evidence,names[role]),proofBytes[role],{flag:'wx'});
    // Actual hash-only proposal; no raw fixture or source snapshot is copied.
    gate.preflightCandidate({repo,'runtime-root':runtime,projection,scope:path.join(tmp,'reviewed-scope.json'),'scope-sha':scopeSha,'proof-index':path.join(evidence,'proof-index.json'),'proof-index-sha':sha(indexBytes)});
    fs.renameSync(tmp,out);
    console.log('PASS actual current proof-bound proposed scope; independent director/root review still required, no artifact or export');
    console.log('PROPOSED reviewed scope SHA-256 '+scopeSha);
    console.log('PROPOSED proof index SHA-256 '+sha(indexBytes));
  }finally{if(fs.existsSync(tmp))fs.rmSync(tmp,{recursive:true,force:true})}
}
module.exports={prepare};
if(require.main===module){
  try{
    const o=gate.parseCli(process.argv.slice(2),['repo','runtime-root','projection','phase','source-ref','out',...roles.flatMap(r=>[r,r+'-sha'])]);prepare(o);
  }catch(e){console.error('G3 scope proposal blocked: '+e.message);process.exitCode=1}
}
