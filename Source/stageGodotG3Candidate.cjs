'use strict';
// G3 internal-only candidate stage. No download, export-release, upload, or
// fallback to an older proof. Reviewed scope SHA and independent proof index
// SHA pin exact current route/save/media evidence. Stage is never a checkout copy.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const {auditPack}=require('./auditGodotCandidatePck.cjs');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const gitblob=b=>crypto.createHash('sha1').update(Buffer.from('blob '+b.length+'\0')).update(b).digest('hex');
const fp=b=>({bytes:b.length,sha256:sha(b)});
const HEX=/^[a-f0-9]{64}$/;
const NINE=['fanaticism','godslayer','mortal','mutual_fall','possession','power','pure_love','sacrifice','salvation'];
const SOURCE_KEYS=['sourceGameSha256','sourceSnapshotSha256','sourceMediaManifestSha256','sourceInputPinsSha256','projectedSnapshotSha256','projectedMediaManifestSha256','projectionManifestSha256'];
const ROLES=['core','routes','save','visual','mediaDescriptor'];
const DATA=['venus-player.json','player-media-manifest.json','projection-manifest.json'];
const GODOT='4.8.stable.official.6b1d9928d';
const MARKER='PASS VENUS_NATIVE_G3_PLAYER_BOOT: actual intro/guild UI; exact bundled projected data and approved raw media decoded; no external snapshot or author data';
const WIN_PRESET='Windows Desktop (Internal G3 Candidate)';
const PCK_PRESET='Linux Pack Audit (Internal G3 Candidate)';
const eq=assert.deepStrictEqual;
function plain(x,label){assert(x&&typeof x==='object'&&!Array.isArray(x),label+' object missing');return x}
function checkSha(s,label){assert(typeof s==='string'&&HEX.test(s),label+' SHA required');return s}
function root(p){return fs.realpathSync(p)}
function isUnder(parent,p){const rel=path.relative(parent,p);return rel===''||(!path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep))}
function relSafe(rel){
  assert(typeof rel==='string'&&rel.length>0&&rel.split('/').every(x=>x&&x!=='.'&&x!=='..'&&/^[A-Za-z0-9_.-]+$/.test(x)),'unsafe allowlist path');
  return rel;
}
function readSafe(base,rel){
  relSafe(rel);
  const f=path.join(base,...rel.split('/'));
  assert(isUnder(base,f)&&fs.realpathSync(f)===f&&fs.lstatSync(f).isFile(),'missing/nonregular/symlinked pinned input '+rel);
  return fs.readFileSync(f);
}
function pinnedJson(file,expected){
  checkSha(expected,'independent pin');
  assert(fs.lstatSync(file).isFile(),'pinned JSON not regular file');
  const bytes=fs.readFileSync(file);
  assert.equal(sha(bytes),expected,'pinned JSON bytes differ');
  return plain(JSON.parse(bytes),'pinned JSON');
}
function newOutside(repo,p){
  const resolved=path.resolve(p),parent=root(path.dirname(resolved)),target=path.join(parent,path.basename(resolved));
  assert(!isUnder(repo,target),'new output must be outside author checkout');
  try{fs.lstatSync(target);throw Error('output exists')}catch(e){if(e.code!=='ENOENT')throw e}
  return target;
}
function falseApprovals(p){for(const k of ['formalReleaseApproved','externalShareAllowed'])assert.equal(p[k],false,k+' not explicitly false')}
function allFlags(scope){falseApprovals(scope);assert.equal(scope.publicReleaseApproved,false)}
function routeKeys(phase){if(phase==='g3-nine-v1')return NINE.slice();if(phase==='g3-ten-v1')return [...NINE,'desecration'].sort();throw Error('unreviewed G3 scope version')}
function runtimeRel(rel){
  return /^(?:runtime\/[A-Za-z0-9_/-]+\.gd|ui\/[A-Za-z0-9_/-]+\.(?:gd|tscn))$/.test(rel)&&relSafe(rel)===rel;
}
function scopeCheck(scope,scopeSha){
  checkSha(scopeSha,'reviewed scope');
  assert.equal(scope.format,'venus-g3-native-candidate-scope');
  assert.equal(scope.schemaVersion,1);assert.equal(scope.edition,'3.7.5');assert.equal(scope.classification,'internal-candidate-only');allFlags(scope);
  assert(/^[a-f0-9]{40}$/.test(scope.sourceBaselineRef),'reviewed source baseline commit missing');
  eq(scope.requiredRouteKeys.slice().sort(),routeKeys(scope.phase),'supported actual route scope differs');
  eq(scope.projectionRevision,scope.phase==='g3-nine-v1'?'base-v1':'road-variant3-v1');
  for(const key of SOURCE_KEYS)checkSha(plain(scope.chain,'source chain')[key],key);
  assert.notEqual(scope.chain.sourceSnapshotSha256,scope.chain.projectedSnapshotSha256);
  eq(Object.keys(plain(scope.proofSha256,'approved evidence pins')).sort(),ROLES.slice().sort());
  for(const k of ROLES)checkSha(scope.proofSha256[k],k+' proof');
  const run=plain(scope.runtimeFilesSha256,'staged runtime hashes');
  assert(Object.keys(run).length>=20&&Object.keys(run).length<=60,'unexpected approved runtime size');
  for(const [f,h] of Object.entries(run)){assert(runtimeRel(f),'non-runtime approved file');checkSha(h,f)}
  for(const f of ['runtime/prologue.gd','runtime/chapter1/engine.gd','runtime/chapter1/state.gd','runtime/chapter1/registration.gd','runtime/chapter1/save_replay.gd','runtime/journey/state.gd','runtime/journey/save_replay.gd','runtime/journey/encounters.gd','ui/chapter1.gd','ui/chapter1.tscn','ui/journey.gd','ui/journey.tscn'])assert(Object.hasOwn(run,f),'required player runtime absent '+f);
  const m=plain(scope.media,'media scope');
  eq(m.mode,'actual-source-projected-journey-static');
  assert(Array.isArray(m.ids)&&m.ids.length>0&&m.ids.length<=117,'actual reviewed media ID subset missing');
  assert(m.ids.every(id=>/^[A-Za-z0-9_-]+$/.test(id))&&new Set(m.ids).size===m.ids.length,'invalid media ID subset');
  eq(m.ids.length,scope.phase==='g3-nine-v1'?25:26,'actual source journey image set differs');
  assert(Number.isInteger(m.minimumMountedFrames)&&m.minimumMountedFrames>=1,'actual mounted-frame threshold missing');
  assert.equal(m.audioFilmPlaybackImplemented,false,'unverified audio/film scope');
  assert.equal(m.originalStaticOnly,true);
  const coverage=plain(scope.routeCoverage,'route coverage threshold');
  assert(Number.isInteger(coverage.journeyChoices)&&Number.isInteger(coverage.encounterTurns)&&coverage.journeyChoices>0&&coverage.encounterTurns>0,'route coverage missing');
  eq(coverage,scope.phase==='g3-nine-v1'?{journeyChoices:611,encounterTurns:112}:{journeyChoices:675,encounterTurns:125});
  const t=plain(scope.templateSha256,'approved launcher/preset files');
  eq(Object.keys(t).sort(),['export_presets.cfg','player_entry.gd','player_entry.tscn'].sort());
  for(const v of Object.values(t))checkSha(v,'template');
  assert.equal(scope.windowsPreset,WIN_PRESET);
  const paths=[...Object.keys(run),'project.godot','export_presets.cfg','preview/player_entry.gd','preview/player_entry.tscn','preview/player_data_pins.gd',...DATA.map(x=>'data/'+x),'data/player-stage-media.json',...m.ids.map(id=>'data/media/'+id+'.png.bin')];
  eq(scope.allowedStagePaths.slice().sort(),paths.slice().sort(),'independently reviewed complete stage paths differ');
}
function proofCheckBase(p,role,scope){
  assert.equal(p.schemaVersion,1);assert.equal(p.classification,'internal-candidate-only');assert.equal(p.status,'PASS');falseApprovals(p);assert.equal(p.nativeExportApproved,false);
  for(const key of SOURCE_KEYS){
    // Original core proof did not record input pins; route/save/visual bind them.
    if(role==='core'&&key==='sourceInputPinsSha256'&&!Object.hasOwn(p,key))continue;
    eq(p[key],scope.chain[key],role+' '+key+' mismatch');
  }
  if(role==='core')eq(p.nativeEngineVersion,'4.8-stable (official)');
  else eq(p.nativeEngineVersion,GODOT);
}
function readEvidence(indexPath,indexSha,scope,scopeSha){
  const index=pinnedJson(indexPath,indexSha);
  eq(index.format,'venus-g3-private-native-proof-index');eq(index.schemaVersion,1);eq(index.scopeSha256,scopeSha);eq(index.sourceBaselineRef,scope.sourceBaselineRef);
  eq(Object.keys(plain(index.proofs,'evidence index')).sort(),ROLES.slice().sort());
  const dir=root(path.dirname(path.resolve(indexPath))),proofs={};
  for(const role of ROLES){
    const entry=plain(index.proofs[role],role+' index entry');
    assert(/^[A-Za-z0-9_.-]+\.json$/.test(entry.file),'invalid evidence filename');
    eq(entry.sha256,scope.proofSha256[role],role+' proof is not independently reviewed');
    const raw=readSafe(dir,entry.file);eq(sha(raw),entry.sha256,role+' proof bytes differ');
    proofs[role]=plain(JSON.parse(raw),role+' evidence');
  }
  return {proofs,index};
}
function verifyRuntimeProofs(repo,runtime,proofs,scope,includeVisual=true){
  const all={};
  for(const role of includeVisual?['core','routes','save','visual']:['core','routes','save']){
    const p=proofs[role];
    const map={...plain(p.nativeRuntimeSha256,role+' runtime hashes'),...(p.nativeUiSha256||{})};
    if(role==='visual'){
      const adapter='runtime/projected_journey_presentation.gd';
      if(Object.hasOwn(map,adapter))eq(map[adapter],p.projectedStageAdapterSha256,'projected stage adapter pin differs');
      else map[adapter]=checkSha(p.projectedStageAdapterSha256,'actual projected stage adapter');
    }
    if(role!=='core')assert(p.nativeUiSha256&&Object.keys(p.nativeUiSha256).length>=4,role+' actual UI hashes missing');
    for(const [rel,digest] of Object.entries(map)){
      assert(runtimeRel(rel),role+' evidence runtime path not allowed');eq(sha(readSafe(runtime,rel)),checkSha(digest,rel),role+' runtime byte drift '+rel);
      if(Object.hasOwn(all,rel))eq(all[rel],digest,'proof scopes use different runtime bytes '+rel);
      all[rel]=digest;
    }
    if(p.projectGodotSha256)eq(sha(readSafe(runtime,'project.godot')),p.projectGodotSha256,'original native project proof mismatch');
    if(p.equivalenceTestSha256)eq(sha(readSafe(runtime,'tests/check_player_projection.gd')),p.equivalenceTestSha256,'core test drift');
    for(const key of ['nativeTestsSha256','routeGeneratorsSha256','saveGeneratorsSha256','visualGeneratorsSha256']){
      for(const [rel,digest] of Object.entries(p[key]||{})){
        assert(rel.startsWith('tests/'),'proof source test path outside native test scope');eq(sha(readSafe(runtime,rel)),digest,role+' test/generator changed');
      }
    }
    for(const [rel,digest] of Object.entries(p.sourceGeneratorDependenciesSha256||{})){
      assert(rel.startsWith('Source/'),'source generator path outside source scope');eq(sha(readSafe(repo,rel)),digest,'source oracle dependency changed');
    }
    if(role!=='core'&&scope.phase==='g3-ten-v1'&&(role==='routes'||role==='save')){
      eq(Object.keys(plain(p.nativeProjectionExporterFilesSha256,role+' exact native projection source code')).sort(),['Source/exportGodotPlayerG3.cjs','Source/projectRoadVariantLabels.cjs'],'ten source-only label exporter proof closure missing');
    }
    for(const [rel,digest] of Object.entries(p.nativeProjectionExporterFilesSha256||{})){
      assert(['Source/exportGodotPlayerG3.cjs','Source/projectRoadVariantLabels.cjs'].includes(rel),'unreviewed native projection exporter source path');
      eq(sha(readSafe(repo,rel)),digest,'native projection exporter bytes differ '+rel);
    }
    if(role==='visual'&&scope.phase==='g3-ten-v1'){
      eq(Object.keys(plain(p.descriptorGeneratorFilesSha256,'actual current visual descriptor builder pins')),['Source/packageProjectedJourneyStage.py']);
      for(const [rel,digest] of Object.entries(p.descriptorGeneratorFilesSha256))eq(sha(readSafe(repo,rel)),digest,'actual visual descriptor builder changed');
      for(const rel of ['tests/check_g3_integrated_projected_media.gd','tests/check_g3_integrated_projected_save_media.gd','tests/check_integrated_projected_host_return.gd'])checkSha(p.nativeTestsSha256[rel],'actual integrated visual/save/return test '+rel);
      checkSha(p.visualGeneratorsSha256['tests/journey/generate_current_visual_reference.cjs'],'actual source visual oracle generator');
    }
  }
  for(const [f,h] of Object.entries(scope.runtimeFilesSha256)){
    eq(sha(readSafe(runtime,f)),h,'reviewed runtime file differs');
    if(includeVisual)eq(all[f],h,'staged runtime field not independently pinned '+f);
  }
  return all;
}
function validateBaseline(proofs,scope){
  const c=proofs.core,r=proofs.routes,s=proofs.save;
  for(const [p,role] of [[c,'core'],[r,'routes'],[s,'save']])proofCheckBase(p,role,scope);
  eq(c.format,'venus-native-projection-equivalence');
  eq(c.verifiedRuntimeMedia,117);eq(c.g1,{choiceIds:26,paths:4374,prefixStates:6567});
  eq(c.g2a,{careerSelections:21,combatAccepted:267,combatRejected:244,economyAccepted:30,economyRejected:27,eventTransitions:62,fixedRngChecks:6,freeVisits:8,motiveSelections:63,seventhCareerSelections:3});
  eq(r.format,scope.phase==='g3-nine-v1'?'venus-native-g3-nine-route-projection-equivalence':'venus-native-g3-ten-route-projection-equivalence');
  eq(r.verifiedRuntimeMedia,117);eq(r.windowsExportVerified,false);
  eq(Object.keys(plain(r.routes,'actual route proofs')).sort(),routeKeys(scope.phase));
  eq(r.g3TerminalSaveReloads,scope.requiredRouteKeys.length,'every route terminal actual save/reload required');
  let choices=0,turns=0;
  for(const x of Object.values(r.routes)){
    eq(x.status,'PASS');eq(x.sourceExit,0);eq(x.projectedExit,0);eq(x.g2SaveUntouched,true);
    eq(x.terminalSaveReloads,1);eq(x.finalSourceViews,1);eq(x.prologueChoices,9);
    for(const key of ['terminalStateSha256','terminalViewSha256','oracleSha256','identicalMarkerSha256'])checkSha(x[key],key);
    assert(Number.isInteger(x.atomicRefusals)&&x.atomicRefusals>0&&Number.isInteger(x.journeyChoices)&&x.journeyChoices>0&&Number.isInteger(x.encounterTurns)&&x.encounterTurns>=0,'actual route coverage incomplete');
    eq(x.actualCombatResourcePanels,x.encounterTurns,'actual native combat panels not verified');
    choices+=x.journeyChoices;turns+=x.encounterTurns;
  }
  eq({journeyChoices:choices,encounterTurns:turns},scope.routeCoverage,'actual aggregate route coverage differs');
  eq(s.format,'venus-native-g3-save-projection-equivalence');
  eq(s.g3SaveParity,true);eq(s.sourceExit,0);eq(s.projectedExit,0);eq(s.verifiedRuntimeMedia,117);
  eq(s[scope.phase==='g3-nine-v1'?'nineRouteProofSha256':'tenRouteProofSha256'],scope.proofSha256.routes,'save proof not bound to current route proof');
  const z=plain(s.saveCoverage,'actual independent save coverage');
  eq(z.independentJourneySlots,3);
  for(const k of ['sourceProjectedIndependentNamespaces','activeEncounterRestored','salvationFinalRestored','g2Untouched'])eq(z[k],true,'actual save identity/restore gate '+k);
  for(const [k,min] of Object.entries({activeReloads:3,freshStartupResumes:3,corruptIncompatibleOriginalsPreserved:19,verifiedWrites:4,exactActualRngDraws:1,desktopControlsReachable:4}))assert(Number.isInteger(z[k])&&z[k]>=min,'actual save checkpoint incomplete '+k);
  if(scope.phase==='g3-ten-v1'){
    const tenth=r.routes.desecration;
    for(const [key,measured] of Object.entries({g2RecordedRngDraws:2,g3RecordedRngDraws:2,failedWaxNoRerollReplays:1,failedWaxRecordedDraws:2,freshStartupFinalResumes:1}))eq(tenth[key],measured,'tenth actual source/replay checkpoint '+key);
    eq(s.g2RngReplayParity,true,'tenth requires actual G2 recorded RNG replay proof');
    eq(s.g2RngReplayEvidence,{actualFailedWaxDraws:2,actualG2RecordedDraws:2,actualG3RecordedDraws:2,failedWaxNoRerollReplays:1,freshStartupFinalResumes:1,route:'desecration',sourceAndProjectedPassed:true,terminalSaveReloads:1},'tenth combined save proof not actual measured v2/RNG source parity');
  }
}
function regenerateProjection(repo,projectionDir,scope){
  const initial=root(projectionDir),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'venus-g3-projection-check-'));
  const newDir=path.join(tmp,'projection');
  try{
    if(scope.projectionRevision==='base-v1')require(path.join(repo,'Source/exportGodotPlayer.cjs')).exportGodotData(repo,newDir,'internal-candidate');
    else require(path.join(repo,'Source/exportGodotPlayerG3.cjs')).exportCandidate(repo,newDir);
    eq(fs.readdirSync(initial).sort(),DATA.slice().sort(),'unexpected projection file set');
    const bytes={};
    for(const f of DATA){bytes[f]=readSafe(initial,f);eq(bytes[f],readSafe(root(newDir),f),'player projection cannot be regenerated from exact source '+f)}
    const binding=plain(JSON.parse(bytes['projection-manifest.json']),'projection manifest');
    const player=plain(JSON.parse(bytes['venus-player.json']),'player snapshot');
    const media=plain(JSON.parse(bytes['player-media-manifest.json']),'projected media');
    eq(binding.format,'venus-native-candidate-projection');eq(binding.proofMode,'source-bytes-verified');eq(binding.allRuntimeAssetsVerified,true);eq(binding.dataOnly,true);falseApprovals(binding);eq(binding.nativeExportApproved,false);
    const measured={sourceGameSha256:sha(readSafe(repo,'App/game.html')),sourceSnapshotSha256:sha(readSafe(repo,'App/venus.json')),sourceMediaManifestSha256:sha(readSafe(repo,'Content/presentation/media-manifest.json')),sourceInputPinsSha256:sha(readSafe(repo,'Source/releaseDataPins.json')),projectedSnapshotSha256:sha(bytes['venus-player.json']),projectedMediaManifestSha256:sha(bytes['player-media-manifest.json']),projectionManifestSha256:sha(bytes['projection-manifest.json'])};
    eq(measured,scope.chain,'actual data/source byte chain differs from approved scope');
    for(const key of SOURCE_KEYS.filter(x=>x!=='projectionManifestSha256'))eq(binding[key],measured[key],'projection sidecar pin differs');
    assert(!Object.hasOwn(player,'author')&&player.content.scenes.every(r=>!Object.hasOwn(r,'editor'))&&player.project.patches.length===0,'author scene metadata in projection');
    eq(player.presentation.mediaManifest,media);
    eq(media.assets.length,117);assert(media.assets.every(a=>['runtime-existing','runtime-candidate'].includes(a.usage)),'author media in projection');
    if(scope.phase==='g3-ten-v1'){
      eq(player.presentation.playerProjection.projectionRevision,'road-variant3-v1');
      eq(Object.keys(player.presentation.playerRoadVariants.labels),['road.variant3']);
    }else assert(!Object.hasOwn(player.presentation,'playerRoadVariants'),'unexpected projection revision');
    return {bytes,binding,player,media,measured};
  }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
function validateMedia(repo,proofs,scope,projection){
  const v=proofs.visual,d=proofs.mediaDescriptor;
  proofCheckBase(v,'visual',scope);
  eq(v.format,'venus-native-g3-projected-visual-equivalence');
  eq(v.projectedStageMountEquivalent,true,'visual proof is not an actual projected mount');
  eq(v.integratedProductUi,true,'standalone source visual adapter is not player UI proof');
  eq(v.sourceControlsFocusUnchanged,true);eq(v.nativeRawBinDecodeVerified,true);eq(v.stageHostMounted,true);eq(v.journeyMediaMounted,true);eq(v.independentPillowRGBAEqual,true);eq(v.audioFilmPlaybackImplemented,false);
  eq(v.nativeExportApproved,false);eq(v.windowsExportVerified,false);
  assert(v.mountedFrames>=scope.media.minimumMountedFrames&&Number.isInteger(v.mountedFrames),'actual stage mount coverage incomplete');
  eq(v.uniqueOriginalAssets,scope.media.ids.length);
  eq(v.descriptorSha256,scope.proofSha256.mediaDescriptor,'visual proof not bound to exact staged raw media descriptor');
  for(const [key,role] of [['coreProofSha256','core'],['routeProofSha256','routes'],['saveProofSha256','save']])eq(v[key],scope.proofSha256[role],'visual proof does not bind current '+role);
  eq(d.format,'venus-g3-private-projected-media-bundle');eq(d.schemaVersion,1);eq(d.classification,'internal-candidate-only');falseApprovals(d);
  for(const key of SOURCE_KEYS){
    // The media descriptor binds the source-input pins transitively via the
    // reviewed route/save/core hashes; when present, verify it directly too.
    if(key==='sourceInputPinsSha256'&&!Object.hasOwn(d,key))continue;
    eq(d[key],scope.chain[key],'descriptor source/projected SHA mismatch');
  }
  eq(d.stageAdapterSha256,v.projectedStageAdapterSha256,'descriptor actual adapter drift');
  eq(d.nativeRuntimeSha256,v.nativeRuntimeSha256,'descriptor runtime pins differ');
  eq(d.nativeUiSha256,v.nativeUiSha256,'descriptor actual UI pins differ');
  eq(d.originalVisualOracleSetSha256,v.originalVisualOracleSetSha256,'descriptor visual oracle set mismatch');
  eq(Object.keys(plain(v.routes,'actual native visual route coverage')).sort(),scope.requiredRouteKeys.slice().sort());
  eq(v.independentPillowRGBAEqual,true,'original raw native RGBA needs independent decode baseline');
  const reloadKey=scope.phase==='g3-ten-v1'?'terminalReloadMounts':'terminalReloadRemounts';
  assert(v[reloadKey]>=scope.requiredRouteKeys.length,'actual terminal reload media coverage incomplete');
  assert(v.atomicStageRefusals>=scope.requiredRouteKeys.length*5,'actual atomic media refusal coverage incomplete');
  for(const [id,row] of Object.entries(v.routes)){
    eq(row.status,'PASS',id+' visual route not passed');eq(row.projectedExit,0);
    assert(row[reloadKey]>=1&&row.atomicStageRefusals>=5&&row.mountedFrames>0,id+' actual per-route mount/reload/refusal incomplete');
    eq(row.encounterFrames,proofs.routes.routes[id].encounterTurns,id+' actual encounter visual coverage differs');
  }
  if(scope.phase==='g3-ten-v1'){
    for(const [k,measured] of Object.entries({mountedFrames:685,uniqueOriginalAssets:26,uniqueStateBindings:502,portraitOnlyHearingBoardFrames:69,encounterFrames:125,terminalReloadMounts:10,failedBranchMounts:3,freshFinalMounts:1,desktopLayoutChecks:29,atomicStageRefusals:50}))eq(v[k],measured,'actual final configured product visual checkpoint '+k);
    for(const k of ['actualJournalRecapFontControlsPreserved','actualKeyboardScrollReturnReachable'])eq(v[k],true);
    assert(v.minVerifiedReadingViewportHeight>=450,'actual desktop reading area too small');
    const saves=plain(v.configuredSaveMedia,'actual configured save media'),returns=plain(v.configuredParentReturnMedia,'actual configured parent return');
    for(const [k,measured] of Object.entries({status:'PASS',projectedExit:0,actualMountedObservations:120,activeReloadImages:3,startupResumeImages:3,invalidSaveAttemptsImagePreserved:19}))eq(saves[k],measured,'actual configured save media checkpoint '+k);
    for(const [k,measured] of Object.entries({status:'PASS',projectedExit:0,actualMountedObservations:50,staleMediaAbsent:true}))eq(returns[k],measured,'actual configured parent return checkpoint '+k);
    checkSha(saves.markerSha256,'actual save-media marker');checkSha(returns.markerSha256,'actual parent-return marker');
    eq(Object.keys(plain(v.sourcePolishChecks,'actual source polish proof')).sort(),['reading','return','tenth']);
    for(const p of Object.values(v.sourcePolishChecks)){eq(p.status,'PASS');checkSha(p.markerSha256,'actual source polish marker')}
    const oracles=plain(v.sourceVisualOracleSha256,'original visual oracle hash set');
    eq(Object.keys(oracles).sort(),[...scope.requiredRouteKeys,'save'].sort());
    for(const h of Object.values(oracles))checkSha(h,'exact source visual oracle');
    eq(oracles,d.sourceVisualOracleSha256,'source visual oracle set differs from descriptor');
    const canonical=Object.fromEntries(Object.keys(oracles).sort().map(k=>[k,oracles[k]]));
    eq(sha(Buffer.from(JSON.stringify(canonical),'utf8')),d.originalVisualOracleSetSha256,'original visual oracle set canonical digest differs');
  }
  eq(Object.keys(plain(d.frames,'actual state-bound media frames')).length,v.uniqueStateBindings,'actual distinct state descriptors differ');
  for(const [state,frame] of Object.entries(d.frames)){
    checkSha(state,'descriptor actual state');eq(frame.stateSha256,state);
    eq(Object.keys(frame).sort(),['backgroundId','encounterId','hearingBoard','journeyKey','node','portraitId','sourceArt','sourceFace','stateSha256','turn'].sort());
    for(const k of ['backgroundId','portraitId'])assert(frame[k]===''||scope.media.ids.includes(frame[k]),'frame points to unapproved source media ID');
    if(frame.hearingBoard)eq(frame.backgroundId,'','board must be portrait-only');
  }
  for(const [key,role] of [['coreProofSha256','core'],['routeProofSha256','routes'],['saveProofSha256','save']])eq(d[key],scope.proofSha256[role],'descriptor proof chain differs '+role);
  assert(Array.isArray(d.assets)&&d.assets.length===scope.media.ids.length,'descriptor approved media closure differs');
  eq(d.assets.map(a=>a.id).sort(),scope.media.ids.slice().sort());
  assert(Array.isArray(v.assets),'asset-by-asset actual visual RGBA proof missing');eq(v.assets,d.assets,'actual native visual proof asset bytes/RGBA differ from descriptor');
  const manifestById=new Map(projection.media.assets.map(a=>[a.id,a]));
  const files={};
  for(const a of d.assets){
    const record=manifestById.get(a.id);assert(record&&record.usage==='runtime-existing'&&record.privatePlayerEligible===true&&!Object.hasOwn(files,a.packagePath),'unapproved source/duplicate asset');
    eq(a.usage,'runtime-existing');eq(a.kind,record.kind);eq(a.sourcePath,record.path);eq(a.packagePath,'data/media/'+a.id+'.png.bin');
    assert(a.sourcePath==='Assets/Art/'+a.id+'.png'&&['background','portrait'].includes(a.kind),'unsupported projected static media type');
    for(const k of ['bytes','sha256','gitBlobSha1'])eq(a[k],record[k],'pinned source media differs '+k);
    const b=readSafe(repo,a.sourcePath);
    eq(b.length,a.bytes);eq(sha(b),a.sha256);eq(gitblob(b),a.gitBlobSha1,'source media Git blob differs');
    assert(Number.isInteger(a.width)&&a.width>0&&Number.isInteger(a.height)&&a.height>0&&a.width*a.height<=100000000);
    checkSha(a.rgbaSha256,'decoded texture');
    files[a.packagePath]=b;
  }
  return files;
}
function verifyClosure(runtime,scope){
  const staged=scope.runtimeFilesSha256,seen=new Set(),pending=['ui/chapter1.tscn'];
  while(pending.length){
    const rel=pending.pop();
    if(seen.has(rel))continue;
    assert(Object.hasOwn(staged,rel),'referenced native UI/runtime not in reviewed stage '+rel);
    seen.add(rel);
    const b=readSafe(runtime,rel);
    for(const m of b.toString('utf8').matchAll(/res:\/\/([0-9A-Za-z_./-]+\.(?:gd|tscn))/g)){
      assert(runtimeRel(m[1]),'unexpected dynamically referenced native tool');
      pending.push(m[1]);
    }
  }
  eq([...seen].sort(),Object.keys(staged).sort(),'reviewed stage has unreferenced code or omitted dependency');
}
function inventory(dir){
  const rows=[];
  function walk(rel){for(const name of fs.readdirSync(path.join(dir,rel)).sort()){
    const next=rel?rel+'/'+name:name,f=path.join(dir,...next.split('/'));const stat=fs.lstatSync(f);
    assert(!stat.isSymbolicLink(),'unexpected stage symlink');
    if(stat.isDirectory())walk(next);else{assert(stat.isFile());rows.push([next,fp(fs.readFileSync(f))])}
  }}
  walk('');return Object.fromEntries(rows);
}
function projectConfig(scope){
  const userDir='Venus-Dream-G3-Internal-'+scope.phase+'-'+scope.chain.projectedSnapshotSha256.slice(0,16);
  return {userDir,bytes:Buffer.from('; Generated private G3 player-only project.\nconfig_version=5\n\n[application]\nconfig/name="Venus-Dream G3 Internal Candidate"\nconfig/features=PackedStringArray("4.8", "GL Compatibility")\nrun/main_scene="res://preview/player_entry.tscn"\nconfig/use_custom_user_dir=true\nconfig/custom_user_dir_name="'+userDir+'"\n\n[display]\nwindow/size/viewport_width=1000\nwindow/size/viewport_height=700\nwindow/stretch/mode="canvas_items"\n\n[rendering]\nrenderer/rendering_method="gl_compatibility"\nrenderer/rendering_method.mobile="gl_compatibility"\n\n[debug]\nfile_logging/enable_file_logging=false\n\n[editor]\nexport/convert_text_resources_to_binary=false\n','utf8')};
}
function pins(scope,userDir){
  return Buffer.from('extends RefCounted\n# Verified candidate identity only.\nconst SNAPSHOT_SHA256='+JSON.stringify(scope.chain.projectedSnapshotSha256)+'\nconst MEDIA_SHA256='+JSON.stringify(scope.chain.projectedMediaManifestSha256)+'\nconst BINDING_SHA256='+JSON.stringify(scope.chain.projectionManifestSha256)+'\nconst STAGE_MEDIA_SHA256='+JSON.stringify(scope.proofSha256.mediaDescriptor)+'\nconst MEDIA_IDS='+JSON.stringify(scope.media.ids)+'\nconst USER_DIR='+JSON.stringify(userDir)+'\nconst PHASE='+JSON.stringify(scope.phase)+'\n','utf8');
}
function isolatedEnv(parent){
  const env={...process.env};
  for(const [k,name] of [['XDG_DATA_HOME','data'],['XDG_CONFIG_HOME','config'],['APPDATA','roaming'],['LOCALAPPDATA','local']]){
    const target=path.join(parent,name);fs.mkdirSync(target,{recursive:true});env[k]=target;
  }
  return env;
}
function safeRun(bin,args,label,env,expectedMarker=null,negative=false,timeout=180000){
  const r=spawnSync(bin,args,{encoding:'utf8',env,timeout,maxBuffer:8*1024*1024});
  assert(!r.error&&r.status===(negative?1:0),label+' process failed/timed out');
  const log=(r.stdout||'')+'\n'+(r.stderr||'');
  assert(!/SCRIPT ERROR:|^ERROR:/m.test(log),label+' native script/resource error');
  if(expectedMarker)assert(log.split(/\r?\n/).includes(expectedMarker),label+' exact native marker missing');
  return log;
}
function preflightCandidate(o){
  const repo=root(o.repo),runtime=root(o['runtime-root']),projectionDir=root(o.projection);
  const scope=pinnedJson(o.scope,o['scope-sha']);scopeCheck(scope,o['scope-sha']);
  const {proofs,index}=readEvidence(o['proof-index'],o['proof-index-sha'],scope,o['scope-sha']);
  validateBaseline(proofs,scope);
  verifyRuntimeProofs(repo,runtime,proofs,scope,true);
  const p=regenerateProjection(repo,projectionDir,scope);
  const mediaFiles=validateMedia(repo,proofs,scope,p);
  verifyClosure(runtime,scope);
  const templates=root(path.join(__dirname,'..','Ports/Godot/g3-candidate'));
  for(const rel of Object.keys(scope.templateSha256))eq(sha(readSafe(templates,rel)),scope.templateSha256[rel],'reviewed launcher/preset template changed');
  // The actual production host must expose the explicitly reviewed player
  // descriptor configuration; standalone art QA is insufficient.
  assert(/func\s+configure_projected_media\s*\(/.test(readSafe(runtime,'ui/chapter1.gd').toString('utf8')),'actual integrated projected media host API absent');
  return {repo,runtime,scope,proofs,index,p,mediaFiles,templates};
}
function assembleCandidateFiles(context,o){
  const {runtime,scope,p,mediaFiles,templates,index}=context;
  const files={};for(const rel of Object.keys(scope.runtimeFilesSha256))files[rel]=readSafe(runtime,rel);
  const cfg=projectConfig(scope);
  Object.assign(files,{'project.godot':cfg.bytes,'export_presets.cfg':readSafe(templates,'export_presets.cfg'),'preview/player_entry.gd':readSafe(templates,'player_entry.gd'),'preview/player_entry.tscn':readSafe(templates,'player_entry.tscn'),'preview/player_data_pins.gd':pins(scope,cfg.userDir)});
  for(const f of DATA)files['data/'+f]=p.bytes[f];
  const idx=root(path.dirname(path.resolve(o['proof-index'])));
  files['data/player-stage-media.json']=readSafe(idx,index.proofs.mediaDescriptor.file);
  Object.assign(files,mediaFiles);
  eq(Object.keys(files).sort(),scope.allowedStagePaths.slice().sort());
  const expected=Object.fromEntries(Object.entries(files).map(([f,b])=>[f,fp(b)]));
  return {files,expected};
}
function stageCandidate(o){
  eq(o.mode,'internal-candidate-prototype');assert(['true','false'].includes(o['linux-pack-sanity']),'explicit local pack sanity mode required');
  const context=preflightCandidate(o),{repo,scope,mediaFiles}=context;
  const target=newOutside(repo,o.out),evidence=newOutside(repo,o.evidence);
  assert(!isUnder(target,evidence)&&!isUnder(evidence,target),'separate external evidence path required');
  const version=safeRun(o.godot,['--version'],'Godot version',process.env).trim();eq(version,GODOT,'Godot version differs from native proof');
  const {files,expected}=assembleCandidateFiles(context,o);
  const work=fs.mkdtempSync(path.join(path.dirname(target),'.venus-g3-stage-work-'));
  const stage=path.join(work,'project');fs.mkdirSync(stage);
  function writeStage(at){for(const [f,b] of Object.entries(files)){const dest=path.join(at,...f.split('/'));fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,b,{flag:'wx'})}}
  function cleanCache(at){
    const cache=path.join(at,'.godot');
    if(fs.existsSync(cache)){assert(fs.lstatSync(cache).isDirectory()&&!fs.lstatSync(cache).isSymbolicLink());fs.rmSync(cache,{recursive:true,force:true})}
  }
  try{
    writeStage(stage);eq(inventory(stage),expected);
    const env=isolatedEnv(path.join(work,'stage-user'));
    safeRun(o.godot,['--headless','--path',stage,'--','--smoke'],'actual G3 source-stage core/asset boot',env,MARKER);
    safeRun(o.godot,['--headless','--path',stage,'--','--snapshot','res://data/venus-player.json'],'source path negative',env,'FAIL VENUS_NATIVE_G3_PLAYER_BOOT: unsupported player argument',true);
    const first=Object.keys(mediaFiles).sort()[0],changed=path.join(stage,...first.split('/'));
    try{fs.writeFileSync(changed,Buffer.concat([files[first],Buffer.from([0])]));
      safeRun(o.godot,['--headless','--path',stage,'--','--smoke'],'raw asset negative',env,'FAIL VENUS_NATIVE_G3_PLAYER_BOOT: bundle identity or decoded approved media refused',true);
    }finally{fs.writeFileSync(changed,files[first])}
    cleanCache(stage);eq(inventory(stage),expected,'stage changed during actual smoke');
    let linuxPack=null;
    if(o['linux-pack-sanity']==='true'){
      // Same exact staged bytes in separate mirror. Export-pack does not need
      // a Linux executable template. No candidate PCK is delivered.
      const mirror=path.join(work,'pack-mirror');fs.mkdirSync(mirror);writeStage(mirror);
      const pack=path.join(work,'audit.pck'),packEnv=isolatedEnv(path.join(work,'pack-user'));
      safeRun(o.godot,['--headless','--path',mirror,'--export-pack',PCK_PRESET,pack],'actual local PCK export',packEnv,null,false,240000);
      const audit=auditPack(pack,expected);
      safeRun(o.godot,['--headless','--main-pack',pack,'--','--smoke'],'actual local PCK load',packEnv,MARKER);
      linuxPack={status:'PASS',packSha256:audit.pckSha256,entries:Object.keys(audit.entries).length,exactPayloadAndMeta:true,actualPackBoot:true};
      console.log('PASS actual independent PCK inventory and main-pack boot; no binary export');
    }
    const stageProof={format:'venus-g3-internal-player-stage',schemaVersion:1,classification:'internal-candidate-only',status:'PASS',
      phase:scope.phase,sourceBaselineRef:scope.sourceBaselineRef,reviewedScopeSha256:o['scope-sha'],proofIndexSha256:o['proof-index-sha'],
      proofSha256:scope.proofSha256,coreProofSha256:scope.proofSha256.core,routeProofSha256:scope.proofSha256.routes,saveProofSha256:scope.proofSha256.save,visualProofSha256:scope.proofSha256.visual,
      ...scope.chain,mediaBundleSha256:scope.proofSha256.mediaDescriptor,requiredRouteKeys:scope.requiredRouteKeys,routeCoverage:scope.routeCoverage,
      verifiedSourceRuntimeMedia:117,stagedMediaFiles:scope.media.ids.length,stagedMediaIds:scope.media.ids,mediaMode:scope.media.mode,
      godotVersion:GODOT,windowsPreset:WIN_PRESET,stageFiles:expected,sourceProjectSmokePassed:true,negativeChecks:2,linuxPackSanity:linuxPack,
      noRawSourceSnapshot:true,noAuthorOrTests:true,actualWindowsExeSmokePassed:false,nativeExportCompleted:false,
      formalReleaseApproved:false,externalShareAllowed:false,publicReleaseApproved:false,
      scope:'private verified G3 candidate stage; actual browser-independent native source boot; Windows binary not yet verified',
      stagerSha256:sha(fs.readFileSync(__filename))};
    fs.renameSync(stage,target);
    try{fs.writeFileSync(evidence,JSON.stringify(stageProof,null,2)+'\n',{flag:'wx'})}catch(e){fs.rmSync(target,{recursive:true,force:true});throw e}
    console.log(MARKER);
    console.log('PASS exact reviewed G3 private source stage '+Object.keys(expected).length+' files; '+scope.media.ids.length+' original static media; stage proof SHA-256 '+sha(fs.readFileSync(evidence)));
    return stageProof;
  }finally{fs.rmSync(work,{recursive:true,force:true})}
}
function parseCli(args,fields){
  const o={};assert(args.length===fields.length*2,'expected every explicit argument: '+fields.map(x=>'--'+x).join(' '));
  for(let i=0;i<args.length;i+=2){const key=args[i].slice(2);assert(args[i].startsWith('--')&&fields.includes(key)&&!Object.hasOwn(o,key),'unknown/duplicate option');o[key]=args[i+1]}
  return o;
}
module.exports={scopeCheck,readEvidence,validateBaseline,verifyRuntimeProofs,regenerateProjection,validateMedia,verifyClosure,preflightCandidate,assembleCandidateFiles,stageCandidate,inventory,pinnedJson,parseCli,isolatedEnv,safeRun,MARKER,WIN_PRESET,GODOT};
if(require.main===module){
  try{
    const argv=process.argv.slice(2),fields=['repo','runtime-root','projection','scope','scope-sha','proof-index','proof-index-sha'];
    if(argv[0]==='preflight'){
      const o=parseCli(argv.slice(1),fields);preflightCandidate(o);
      console.log('PASS reviewed actual G3 source/projected/route/save/integrated-media evidence and runtime preflight; no Godot download or stage output');
    }else{
      const o=parseCli(argv,[...fields,'out','evidence','godot','mode','linux-pack-sanity']);stageCandidate(o);
    }
  }catch(e){console.error('Private G3 stage blocked: '+e.message);process.exitCode=1}
}
