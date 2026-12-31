'use strict';
// Re-run actual G2b host tests against both original and sanitized native data.
// The original JS fixture identity is never edited. A separate proof binds the
// resulting tested native files, exact core proof, projection and original bytes.
// This is a headless UI signal/state proof, not a Windows executable/export permit.
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const digest=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const json=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const markers={
  economy:'PASS G2b native economy UI: 33 actual source steps, 18 accepted transactions, 6 denied commands, 3 confirmation/cancel checks; complete state-group hashes including trade journals',
  temple:'PASS G2b native temple UI: 40 actual routes (fresh and prior Philo), 124 full state-group transitions, 80 visible scene/choice hashes; 164 atomic command refusals; prayer custody and return verified'
};
function run(program,args,label,expected){
  const r=spawnSync(program,args,{encoding:'utf8',timeout:240000,maxBuffer:2*1024*1024});
  assert(!r.error&&r.status===0,label+' exit failure; inspect private local runner diagnostics');
  if(expected)assert(r.stdout.split(/\r?\n/).includes(expected),label+' exact success marker missing');
}
function checkHosts(repo,rt,projectionDir,coreFile,coreSha,out,godot='godot'){
  repo=fs.realpathSync(repo);rt=fs.realpathSync(rt);
  const source=path.join(repo,'App/venus.json'),projected=path.join(projectionDir,'venus-player.json');
  const bindingFile=path.join(projectionDir,'projection-manifest.json'),media=path.join(projectionDir,'player-media-manifest.json');
  assert.equal(digest(coreFile),coreSha,'core proof SHA differs');
  const core=json(coreFile),binding=json(bindingFile);
  assert.equal(core.format,'venus-native-projection-equivalence');
  assert.equal(core.status,'PASS');
  assert.equal(core.verifiedRuntimeMedia,117);
  assert.equal(binding.allRuntimeAssetsVerified,true);
  assert.equal(binding.format,'venus-native-candidate-projection');
  assert.equal(binding.proofMode,'source-bytes-verified');
  assert.equal(digest(bindingFile),core.projectionManifestSha256);
  for(const key of ['sourceGameSha256','sourceSnapshotSha256','projectedSnapshotSha256','sourceMediaManifestSha256','projectedMediaManifestSha256'])assert.equal(core[key],binding[key],key);
  for(const flag of ['formalReleaseApproved','externalShareAllowed','nativeExportApproved']){
    assert.equal(core[flag],false);assert.equal(binding[flag],false);
  }
  assert.equal(core.stageHostMounted,false);assert.equal(binding.stageHostEquivalent,false);
  assert.equal(digest(source),core.sourceSnapshotSha256);
  assert.equal(digest(path.join(repo,'App/game.html')),core.sourceGameSha256);
  assert.equal(digest(path.join(repo,'Content/presentation/media-manifest.json')),core.sourceMediaManifestSha256);
  assert.equal(digest(projected),core.projectedSnapshotSha256);
  assert.notEqual(core.projectedSnapshotSha256,core.sourceSnapshotSha256);
  assert.equal(digest(media),core.projectedMediaManifestSha256);
  const runtimePaths=['runtime/prologue.gd','runtime/chapter1/engine.gd','runtime/chapter1/state.gd','runtime/chapter1/registration.gd','runtime/chapter1/city_schedule.gd','runtime/chapter1/events.gd','runtime/chapter1/economy.gd','runtime/chapter1/combat.gd','runtime/media_manifest.gd'];
  assert.deepEqual(Object.keys(core.nativeRuntimeSha256).sort(),runtimePaths.sort());
  for(const rel of runtimePaths)assert.equal(digest(path.join(rt,rel)),core.nativeRuntimeSha256[rel],rel+' core proof drift');
  assert.equal(digest(path.join(rt,'tests/check_player_projection.gd')),core.equivalenceTestSha256);
  const capture=(root,rels)=>Object.fromEntries(rels.map(rel=>[rel,digest(path.join(root,rel))]));
  const hostFiles=[...runtimePaths,'runtime/chapter1/events_temple.gd','ui/chapter1.gd','ui/chapter1.tscn','project.godot'];
  const testFiles=['tests/check_player_projection.gd','tests/check_economy_host.gd','tests/check_temple_host.gd','tests/player_projection_host_binding.gd'];
  const generatorFiles=['Source/exportEconomyHostParity.cjs','Ports/Godot/tests/chapter1/generate_temple_reference.cjs'];
  const runtimeSha=capture(rt,hostFiles),testSha=capture(rt,testFiles),generatorSha=capture(repo,generatorFiles);
  const versionProbe=spawnSync(godot,['--version'],{encoding:'utf8',timeout:10000});
  assert(!versionProbe.error&&versionProbe.status===0,'Godot version probe failed');
  const hostGodotVersion=versionProbe.stdout.trim();
  assert(/^\d+\.\d+(?:\.\d+)?\.stable\.official\.[0-9a-f]+$/.test(hostGodotVersion),'unsupported host Godot engine');
  const coreVersion=String(core.nativeEngineVersion).match(/^(\d+\.\d+(?:\.\d+)?)-stable \(official\)$/);
  assert(coreVersion&&hostGodotVersion.startsWith(coreVersion[1]+'.stable.official.'),'host/core Godot engine version differs');
  const output=path.resolve(out),outParent=fs.realpathSync(path.dirname(output));
  assert(outParent!==repo&&!outParent.startsWith(repo+path.sep),'proof output must be outside checkout');
  assert(!fs.existsSync(output),'proof output must not exist');
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'venus-native-host-proof-'));
  try{
    const fixtures={economy:path.join(temp,'economy-host.json'),temple:path.join(temp,'temple.json')};
    run(process.execPath,[path.join(repo,generatorFiles[0]),repo,fixtures.economy],'actual JS economy oracle');
    run(process.execPath,[path.join(repo,generatorFiles[1]),repo,fixtures.temple],'actual JS temple oracle');
    const fixtureSha=Object.fromEntries(Object.entries(fixtures).map(([id,f])=>[id,digest(f)]));
    const economySource=json(fixtures.economy).source,templeSource=json(fixtures.temple).source;
    assert.equal(economySource['App/venus.json'],core.sourceSnapshotSha256);
    assert.equal(economySource['App/game.html'],core.sourceGameSha256);
    assert.equal(economySource['Project/project.json'],digest(path.join(repo,'Project/project.json')));
    assert.equal(templeSource.snapshotSha256,core.sourceSnapshotSha256);
    assert.equal(templeSource.gameSha256,core.sourceGameSha256);
    for(const [domain,fixture] of Object.entries(fixtures)){
      const common=['--headless','--path',rt,'--script','res://tests/check_'+domain+'_host.gd','--'];
      run(godot,[...common,source,fixture],domain+' source host',markers[domain]);
      run(godot,[...common,projected,fixture,source,bindingFile,coreFile,coreSha],domain+' projected host',markers[domain]);
      assert.equal(digest(fixture),fixtureSha[domain],'oracle altered during host proof');
      console.log(markers[domain]+' (both independent source/projected snapshot identities)');
    }
    assert.deepEqual(capture(rt,hostFiles),runtimeSha);
    assert.deepEqual(capture(rt,testFiles),testSha);
    assert.deepEqual(capture(repo,generatorFiles),generatorSha);
    assert.equal(digest(coreFile),coreSha);
    assert.equal(digest(source),core.sourceSnapshotSha256);
    assert.equal(digest(projected),core.projectedSnapshotSha256);
    assert.equal(digest(bindingFile),core.projectionManifestSha256);
    const proof={schemaVersion:1,format:'venus-native-projection-g2b-host-equivalence',classification:'internal-candidate-only',status:'PASS',
      coreProofSha256:coreSha,sourceSnapshotSha256:core.sourceSnapshotSha256,sourceGameSha256:core.sourceGameSha256,
      sourceMediaManifestSha256:core.sourceMediaManifestSha256,projectedSnapshotSha256:core.projectedSnapshotSha256,
      projectedMediaManifestSha256:core.projectedMediaManifestSha256,projectionManifestSha256:core.projectionManifestSha256,
      nativeEngineVersion:core.nativeEngineVersion,hostGodotVersion,nativeRuntimeSha256:runtimeSha,testFilesSha256:testSha,
      oracleGeneratorsSha256:generatorSha,oracleFixturesSha256:fixtureSha,runnerSha256:digest(__filename),
      scope:'G2b headless native UI signals, independent source/projected snapshots and unchanged actual JS oracles',
      economy:{sourceAndProjectedPassed:true,steps:33,transactions:18,denied:6,confirmationCancelChecks:3},
      temple:{sourceAndProjectedPassed:true,routes:40,transitions:124,viewHashes:80,atomicRefusals:164},
      nativeExportApproved:false,formalReleaseApproved:false,externalShareAllowed:false,stageHostMounted:false};
    fs.writeFileSync(output,JSON.stringify(proof,null,2)+'\n',{flag:'wx'});
    console.log('G2b host projection evidence SHA-256 '+digest(output));
  }finally{fs.rmSync(temp,{recursive:true,force:true})}
}
module.exports={checkHosts};
if(require.main===module){
  const [repo,rt,projection,core,sha,out,godot,...extra]=process.argv.slice(2);
  if(!out||extra.length){
    console.error('Usage: node Source/checkGodotPlayerHosts.cjs REPO_ROOT GODOT_ROOT PROJECTION_DIR CORE_PROOF CORE_PROOF_SHA NEW_EVIDENCE [GODOT]');
    process.exitCode=1;
  }else{
    try{checkHosts(repo,rt,projection,core,sha,out,godot)}catch(e){console.error('G2b projected host probe blocked: '+e.message);process.exitCode=1}
  }
}
