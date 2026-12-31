'use strict';
// Private partial Windows preview PREP only; never downloads templates or exports.
// Stage only exact G2b native code already independently proven. Unknown code,
// newer G2c, saves, media rendering, full author data and official release refuse.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const {projectGodotData,makeBinding}=require('./exportGodotPlayer.cjs');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const eq=assert.deepStrictEqual;
const PRESET='Windows Desktop (Internal G2b Preview)';
const MARKER='PASS VENUS_NATIVE_G2B_TEXT_PREVIEW_SMOKE: 9 real UI choices; guild 7 career options; bundled projected SHA verified; no save or media execution';
// Exact G2b source tree from the independently verified host test, not a
// self-declared newer runtime proof. Advancing this allowlist requires review.
const RUNTIME=Object.freeze({
  'runtime/chapter1/city_schedule.gd':'a9ebaa6ccefea46670e453110d685b11f4ca15e5abe960d645aa21abe826fb5b',
  'runtime/chapter1/combat.gd':'573127ceb3268a32f8be3fc0adb2debc18177061d86a464b7e25f688920b8903',
  'runtime/chapter1/economy.gd':'7df16215514f6d22cc0ad1167668f21932f0b90fa1bf3c5a8f36401dbb17b7bd',
  'runtime/chapter1/engine.gd':'77f2f0728a8c5235cbc1b78db158cb524aae9c40f47b1ab554318a128c234de6',
  'runtime/chapter1/events.gd':'77fc4a1f593c9fc3767fc6a828b3ac5220ad4140a65daf6924ae9b7f3670d215',
  'runtime/chapter1/registration.gd':'a01bd01a535bd8501d1f9ccfdce4be030425aa9caa2243bafdcdb6423bad5e26',
  'runtime/chapter1/state.gd':'06c35ed21e7315734d13fc362dc08afbaed61c43e0905d9553f4ac5024799ff6',
  'runtime/media_manifest.gd':'cdea658d8c63ba1116387706659d3a008fd27a9791078f234e4be8c88035bb00',
  'runtime/prologue.gd':'7393fee63f51336dcec0bd964755c575c41c3e64ed9b39342be3f7b90650961e',
  'runtime/chapter1/events_temple.gd':'5f060a7ec2b701fccc6d545a5820b9b2857c25a7d7b030e485ba2fb09dfecfac',
  'ui/chapter1.gd':'68fd0ec5bfb9e24aa89bf49c0968ae266f00dfde799294eaa6c4ac356e2923ce',
  'ui/chapter1.tscn':'fa93cefc232f3c793d1d8de1b8db9e825a459124ed818015361bb854ff4adacf',
  'project.godot':'b84bf08a11d0063195b2d76450ef931491763f3d96b08f25ab07cadce5ad466e'
});
const OMITTED=new Set(['runtime/chapter1/combat.gd','runtime/media_manifest.gd','project.godot']);
const COPY_RUNTIME=Object.keys(RUNTIME).filter(x=>!OMITTED.has(x));
const DATA=['venus-player.json','player-media-manifest.json','projection-manifest.json'];
const rootDir=p=>fs.realpathSync(p);
const under=(root,p)=>p===root||(!path.relative(root,p).startsWith('..'+path.sep)&&path.relative(root,p)!=='..'&&!path.isAbsolute(path.relative(root,p)));
function safeRead(root,rel){
  assert(typeof rel==='string'&&rel.split('/').every(x=>x&&x!=='.'&&x!=='..'&&!x.includes('\\')&&!x.includes(':')),'invalid whitelisted path');
  const full=path.join(root,...rel.split('/'));
  assert(under(root,full)&&fs.realpathSync(full)===full&&fs.lstatSync(full).isFile(),'missing/nonregular/symlinked approved input '+rel);
  return fs.readFileSync(full);
}
function readProof(file,expected){
  assert(/^[a-f0-9]{64}$/.test(expected),'proof requires an independent SHA-256');
  const canonical=fs.realpathSync(file);
  assert(fs.lstatSync(file).isFile(),'proof must be regular file');
  const bytes=fs.readFileSync(canonical);
  assert.equal(sha(bytes),expected,'proof SHA mismatch');
  return JSON.parse(bytes);
}
function freshOutside(repo,p){
  const resolved=path.resolve(p),parent=fs.realpathSync(path.dirname(resolved));
  const target=path.join(parent,path.basename(resolved));
  assert(!under(repo,target),'new output must be outside source checkout');
  try{fs.lstatSync(target);throw Error('output already exists')}catch(e){if(e.code!=='ENOENT')throw e}
  return target;
}
function checkProof(core,host,coreSha,chain,bindings){
  assert.equal(core.format,'venus-native-projection-equivalence');
  assert.equal(host.format,'venus-native-projection-g2b-host-equivalence');
  assert.equal(core.schemaVersion,1);assert.equal(host.schemaVersion,1);
  assert.equal(core.status,'PASS');assert.equal(host.status,'PASS');
  assert.equal(core.classification,'internal-candidate-only');assert.equal(host.classification,'internal-candidate-only');
  assert.equal(host.coreProofSha256,coreSha);
  assert.equal(core.verifiedRuntimeMedia,117);
  for(const key of ['sourceSnapshotSha256','sourceGameSha256','sourceMediaManifestSha256','projectedSnapshotSha256','projectedMediaManifestSha256']){
    eq(core[key],chain[key],key);eq(host[key],chain[key],key);
  }
  for(const proof of [core,host]){
    eq(proof.projectionManifestSha256,bindings);
    for(const flag of ['nativeExportApproved','formalReleaseApproved','externalShareAllowed','stageHostMounted'])eq(proof[flag],false);
  }
  eq(core.g1,{choiceIds:26,paths:4374,prefixStates:6567});
  eq(core.g2a,{careerSelections:21,combatAccepted:267,combatRejected:244,economyAccepted:30,economyRejected:27,eventTransitions:62,fixedRngChecks:6,freeVisits:8,motiveSelections:63,seventhCareerSelections:3});
  eq(host.economy,{sourceAndProjectedPassed:true,steps:33,transactions:18,denied:6,confirmationCancelChecks:3});
  eq(host.temple,{sourceAndProjectedPassed:true,routes:40,transitions:124,viewHashes:80,atomicRefusals:164});
  eq(host.nativeRuntimeSha256,RUNTIME,'G2b fixed runtime allowlist differs; new proof/review required');
  const corePaths=['runtime/prologue.gd','runtime/chapter1/engine.gd','runtime/chapter1/state.gd','runtime/chapter1/registration.gd','runtime/chapter1/city_schedule.gd','runtime/chapter1/events.gd','runtime/chapter1/economy.gd','runtime/chapter1/combat.gd','runtime/media_manifest.gd'];
  eq(Object.keys(core.nativeRuntimeSha256).sort(),corePaths.sort());
  for(const file of corePaths)eq(core.nativeRuntimeSha256[file],RUNTIME[file],file+' core host proof mismatch');
}
function sourceProject(userDir){
  return Buffer.from('; Text-only internal candidate preview, generated from reviewed allowlist.\nconfig_version=5\n\n[application]\nconfig/name="Venus-Dream G2b Internal Text Preview"\nconfig/features=PackedStringArray("4.8", "GL Compatibility")\nrun/main_scene="res://preview/preview_entry.tscn"\nconfig/use_custom_user_dir=true\nconfig/custom_user_dir_name="'+userDir+'"\n\n[display]\nwindow/size/viewport_width=1000\nwindow/size/viewport_height=700\nwindow/stretch/mode="canvas_items"\n\n[rendering]\nrenderer/rendering_method="gl_compatibility"\nrenderer/rendering_method.mobile="gl_compatibility"\n\n[debug]\nfile_logging/enable_file_logging=false\n','utf8');
}
function pins(projectedSha,mediaSha,bindingSha,userDir){
  return Buffer.from('extends RefCounted\n# Deterministically generated exact private player data pins.\nconst SNAPSHOT_SHA256="'+projectedSha+'"\nconst MEDIA_SHA256="'+mediaSha+'"\nconst BINDING_SHA256="'+bindingSha+'"\nconst USER_DIR="'+userDir+'"\n','utf8');
}
function inventory(dir){
  const result={};
  function walk(rel){
    for(const name of fs.readdirSync(path.join(dir,rel)).sort()){
      const next=rel?rel+'/'+name:name,file=path.join(dir,...next.split('/'));
      const stat=fs.lstatSync(file);
      assert(!stat.isSymbolicLink(),'unexpected staged symlink');
      if(stat.isDirectory())walk(next);
      else{assert(stat.isFile(),'unexpected stage input type');result[next]={sha256:sha(fs.readFileSync(file)),bytes:stat.size}}
    }
  }
  walk('');
  return result;
}
function stagePreview(options){
  const {repo:repoPath,'runtime-root':runtimePath,projection, 'core-proof':coreFile,'core-proof-sha':coreSha,'host-proof':hostFile,
    'host-proof-sha':hostSha,out,evidence,godot,mode}=options;
  assert.equal(mode,'internal-candidate-prototype','only explicit private partial G2b preview mode allowed');
  const repo=rootDir(repoPath),runtime=rootDir(runtimePath),projectionDir=rootDir(projection);
  const target=freshOutside(repo,out),proofOut=freshOutside(repo,evidence);
  assert(!under(target,proofOut)&&!under(proofOut,target),'stage data and external proof must be separate');
  const core=readProof(coreFile,coreSha),host=readProof(hostFile,hostSha);
  // Rebuild the projected envelope in memory and check actual 117 source media
  // bytes BEFORE staging. No raw original snapshot is copied into the player.
  const p=projectGodotData(repo);
  const verified=p.api.verifyAssets(repo,p.refs,'internal-candidate');
  eq(verified.length,117,'source media closure differs');
  const binding=makeBinding(p,verified);
  const bindingBytes=Buffer.from(JSON.stringify(binding,null,2)+'\n','utf8');
  const expectedData={'venus-player.json':p.snapshotBytes,'player-media-manifest.json':p.mediaBytes,'projection-manifest.json':bindingBytes};
  eq(fs.readdirSync(projectionDir).sort(),DATA.slice().sort(),'additional or missing projection file');
  for(const f of DATA)eq(safeRead(projectionDir,f),expectedData[f],f+' projection bytes differ');
  const bindingSha=sha(bindingBytes),chain={...p.chain,projectedSnapshotSha256:p.projectedSnapshotSha256};
  checkProof(core,host,coreSha,chain,bindingSha);
  const runtimeBytes={};
  for(const [rel,expected] of Object.entries(RUNTIME)){
    const bytes=safeRead(runtime,rel);
    eq(sha(bytes),expected,rel+' runtime drift; G2b preview blocked');
    if(!OMITTED.has(rel))runtimeBytes[rel]=bytes;
  }
  // Revalidate test and oracle generator identities before using their hash-pinned
  // digests only as evidence; test/author bytes never enter the stage.
  eq(Object.keys(host.testFilesSha256).sort(),['tests/check_player_projection.gd','tests/check_economy_host.gd','tests/check_temple_host.gd','tests/player_projection_host_binding.gd'].sort());
  for(const [rel,digest] of Object.entries(host.testFilesSha256))eq(sha(safeRead(runtime,rel)),digest);
  eq(host.testFilesSha256['tests/check_player_projection.gd'],core.equivalenceTestSha256);
  eq(Object.keys(host.oracleGeneratorsSha256).sort(),['Source/exportEconomyHostParity.cjs','Ports/Godot/tests/chapter1/generate_temple_reference.cjs'].sort());
  for(const [rel,digest] of Object.entries(host.oracleGeneratorsSha256))eq(sha(safeRead(repo,rel)),digest);
  eq(sha(fs.readFileSync(path.join(__dirname,'checkGodotPlayerHosts.cjs'))),host.runnerSha256);
  const version=spawnSync(godot,['--version'],{encoding:'utf8',timeout:10000});
  assert(!version.error&&version.status===0,'Godot version probe failed');
  const engineVersion=version.stdout.trim();
  eq(engineVersion,host.hostGodotVersion,'native stage Godot differs from tested host');
  const templateRoot=rootDir(path.join(__dirname,'..','Ports/Godot','preview'));
  const files={...runtimeBytes,
    'project.godot':sourceProject('Venus-Dream-G2b-Text-Preview-'+p.projectedSnapshotSha256.slice(0,16)),
    'export_presets.cfg':safeRead(templateRoot,'export_presets.cfg'),
    'preview/preview_entry.gd':safeRead(templateRoot,'preview_entry.gd'),
    'preview/preview_entry.tscn':safeRead(templateRoot,'preview_entry.tscn'),
    'preview/projected_data_pins.gd':pins(p.projectedSnapshotSha256,p.chain.projectedMediaManifestSha256,bindingSha,'Venus-Dream-G2b-Text-Preview-'+p.projectedSnapshotSha256.slice(0,16))};
  for(const f of DATA)files['data/'+f]=expectedData[f];
  // The complete stage is an allowlist, not a copied checkout. Check literal
  // resource dependencies as a guard against accidental omitted paths.
  for(const [rel,bytes] of Object.entries(files)){
    if(!/\.(gd|tscn|godot)$/.test(rel))continue;
    for(const match of bytes.toString('utf8').matchAll(/res:\/\/([0-9A-Za-z_./-]+\.(?:gd|tscn|json))/g)){
      assert(Object.hasOwn(files,match[1]),'stage references unsupported/missing resource '+match[1]);
    }
  }
  const stage=fs.mkdtempSync(path.join(path.dirname(target),'.venus-g2b-text-stage-'));
  try{
    for(const [rel,bytes] of Object.entries(files)){
      const dest=path.join(stage,...rel.split('/'));fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,bytes,{flag:'wx'});
    }
    const expectedInventory=Object.fromEntries(Object.entries(files).map(([rel,bytes])=>[rel,{sha256:sha(bytes),bytes:bytes.length}]));
    eq(inventory(stage),expectedInventory,'fresh staged files differ');
    const smoke=spawnSync(godot,['--headless','--path',stage,'--','--smoke'],{encoding:'utf8',timeout:120000,maxBuffer:1024*1024});
    assert(!smoke.error&&smoke.status===0&&smoke.stdout.split(/\r?\n/).includes(MARKER),'actual staged Godot smoke failed');
    const reject=(args,reason)=>{
      const r=spawnSync(godot,['--headless','--path',stage,'--',...args],{encoding:'utf8',timeout:30000,maxBuffer:1024*1024});
      assert(!r.error&&r.status===1&&r.stderr.split(/\r?\n/).includes('FAIL VENUS_NATIVE_G2B_TEXT_PREVIEW_SMOKE: '+reason)&&!r.stdout.split(/\r?\n/).includes(MARKER),'staged negative gate failed: '+reason);
    };
    // Test actual launcher rejection of external-snapshot syntax. On our
    // newly created local stage only, mutate a benign trailing byte and
    // require exact data SHA rejection before restoring the original bytes.
    reject(['--snapshot','res://data/venus-player.json'],'unsupported player argument');
    const changed=path.join(stage,'data','venus-player.json');
    try{
      fs.writeFileSync(changed,Buffer.concat([expectedData['venus-player.json'],Buffer.from('\n')]));
      reject(['--smoke'],'bundled data or preview identity rejected');
    }finally{fs.writeFileSync(changed,expectedData['venus-player.json'])}
    // Engine-generated import cache is never a staged input or delivered file.
    const cache=path.join(stage,'.godot');
    if(fs.existsSync(cache)){assert(fs.lstatSync(cache).isDirectory()&&!fs.lstatSync(cache).isSymbolicLink());fs.rmSync(cache,{recursive:true,force:true})}
    eq(inventory(stage),expectedInventory,'stage changed during actual smoke');
    const stageProof={schemaVersion:1,format:'venus-g2b-internal-text-preview-stage',classification:'internal-candidate-only',status:'PASS',
      scope:'exact G2b headless source project text UI; not exported executable or full game',
      ...chain,projectionManifestSha256:bindingSha,coreProofSha256:coreSha,hostProofSha256:hostSha,
      godotVersion:engineVersion,sourceRuntimeSha256:RUNTIME,stageFiles:expectedInventory,
      verifiedSourceRuntimeMedia:117,stagedMediaFiles:0,noRawSourceSnapshot:true,noAuthorOrTests:true,
      smokeMarker:MARKER,sourceProjectSmokePassed:true,sourceProjectNegativeChecks:2,actualWindowsExeSmokePassed:false,
      nativeExportCompleted:false,formalReleaseApproved:false,externalShareAllowed:false,publicReleaseApproved:false,
      windowsPreset:PRESET,arch:'x86_64',requiresExplicitExportApproval:true,
      stagerSha256:sha(fs.readFileSync(__filename))};
    // Both output paths must remain new. On evidence write error keep the
    // failed stage private and remove only our newly generated directory.
    fs.renameSync(stage,target);
    try{fs.writeFileSync(proofOut,JSON.stringify(stageProof,null,2)+'\n',{flag:'wx'})}
    catch(e){fs.rmSync(target,{recursive:true,force:true});throw e}
    console.log(MARKER);
    console.log('PASS staged negative gates: external snapshot arguments and altered bundled data rejected.');
    console.log('Verified fresh G2b text-only source stage: '+Object.keys(expectedInventory).length+' files; 117 source runtime media verified, 0 media files staged; no Windows export.');
    console.log('Stage evidence SHA-256 '+sha(fs.readFileSync(proofOut)));
    return stageProof;
  }finally{if(fs.existsSync(stage))fs.rmSync(stage,{recursive:true,force:true})}
}
module.exports={stagePreview,inventory,RUNTIME,COPY_RUNTIME,DATA,PRESET,MARKER};
if(require.main===module){
  const fields=['repo','runtime-root','projection','core-proof','core-proof-sha','host-proof','host-proof-sha','out','evidence','godot','mode'];
  try{
    const args=process.argv.slice(2),options={};
    assert(args.length===fields.length*2,'expected explicit named arguments: '+fields.map(x=>'--'+x).join(' '));
    for(let i=0;i<args.length;i+=2){const key=args[i].slice(2);assert(args[i].startsWith('--')&&fields.includes(key)&&!Object.hasOwn(options,key),'unknown/duplicate staging option');options[key]=args[i+1]}
    stagePreview(options);
  }catch(e){console.error('Private native preview staging blocked: '+e.message);process.exitCode=1}
}
