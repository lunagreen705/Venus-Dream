'use strict';
// Verification-only actual Windows PE/PCK export. Official checksum-pinned
// engine/templates are supplied by the separate reviewed CI workflow.
// No downloading, deployment, signing, upload or source checkout copy.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const gate=require('./stageGodotG3Candidate.cjs');
const {auditPack,pe64}=require('./auditGodotCandidatePck.cjs');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const eq=assert.deepStrictEqual;
const editorArchiveSHA='a7e86c1dcbf8a1846f5f26c3d35a2bdd222459b5fc74c52f13f4422941e38001';
const templateArchiveSHA='b8469c093e25fab3b78c8e3e12474cd962550116ba363eac7bb83adc9c730c78';
const requiredTemplate=['version.txt','windows_release_x86_64.exe','windows_release_x86_64_console.exe'];
const optionalDLL='accesskit.x86_64.dll';
const direct='VenusDream-G3-Candidate.exe',wrapper='VenusDream-G3-Candidate.console.exe';
function under(a,b){const r=path.relative(a,b);return r===''||(!path.isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+path.sep))}
function freshOutside(repo,stage,p){
  const resolved=path.resolve(p),parent=fs.realpathSync(path.dirname(resolved)),target=path.join(parent,path.basename(resolved));
  assert(!under(repo,target)&&!under(stage,target),'fresh output must be outside both author checkout and verified player stage');
  try{fs.lstatSync(target);throw Error('output already exists')}catch(e){if(e.code!=='ENOENT')throw e}
  return target;
}
function file(f){assert(fs.lstatSync(f).isFile()&&fs.realpathSync(f)===f,'nonregular/symlinked verification input');return fs.readFileSync(f)}
function fp(b){return {bytes:b.length,sha256:sha(b)}}
function safeLog(log,marker,label){
  assert(!/SCRIPT ERROR:|^ERROR:/m.test(log),label+' native resource/script error');
  assert(log.split(/\r?\n/).includes(marker),label+' exact actual in-game marker missing');
}
function copyStage(stage,to,expected){
  fs.mkdirSync(to);
  for(const [rel,info] of Object.entries(expected)){
    const name=path.join(stage,...rel.split('/')),dst=path.join(to,...rel.split('/'));
    const b=file(name);eq(fp(b),info);fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,b,{flag:'wx'});
  }
  eq(gate.inventory(to),expected,'exact export mirror differs');
}
function checkWindows(o){
  eq(o.mode,'verification-only');eq(process.platform,'win32','actual Windows process required');eq(process.arch,'x64','native x64 process required');
  const context=gate.preflightCandidate(o),{repo,scope}=context;
  const stage=fs.realpathSync(o.stage),stageProof=gate.pinnedJson(o['stage-proof'],o['stage-proof-sha']);
  assert(!under(repo,stage),'source stage inside author checkout');
  eq(stageProof.format,'venus-g3-internal-player-stage');eq(stageProof.schemaVersion,1);eq(stageProof.status,'PASS');eq(stageProof.classification,'internal-candidate-only');
  eq(stageProof.phase,scope.phase);eq(stageProof.sourceBaselineRef,scope.sourceBaselineRef);
  eq(stageProof.reviewedScopeSha256,o['scope-sha']);eq(stageProof.proofIndexSha256,o['proof-index-sha']);eq(stageProof.proofSha256,scope.proofSha256);
  for(const [key,digest] of Object.entries(scope.chain))eq(stageProof[key],digest,'verified stage source/projected identity differs');
  for(const k of ['sourceProjectSmokePassed','noRawSourceSnapshot','noAuthorOrTests'])eq(stageProof[k],true);
  for(const k of ['actualWindowsExeSmokePassed','nativeExportCompleted','formalReleaseApproved','externalShareAllowed','publicReleaseApproved'])eq(stageProof[k],false);
  eq(stageProof.negativeChecks,2);eq(stageProof.verifiedSourceRuntimeMedia,117);eq(stageProof.stagedMediaIds,scope.media.ids);eq(stageProof.stagedMediaFiles,scope.media.ids.length);
  eq(stageProof.requiredRouteKeys,scope.requiredRouteKeys);eq(stageProof.routeCoverage,scope.routeCoverage);eq(stageProof.godotVersion,gate.GODOT);eq(stageProof.windowsPreset,gate.WIN_PRESET);
  eq(stageProof.stagerSha256,sha(fs.readFileSync(path.join(__dirname,'stageGodotG3Candidate.cjs'))),'stage built by different code');
  eq(Object.keys(stageProof.stageFiles).sort(),scope.allowedStagePaths.slice().sort(),'unexpected stage paths');
  eq(gate.inventory(stage),stageProof.stageFiles,'actual player stage bytes differ');
  eq(stageProof.stageFiles,gate.assembleCandidateFiles(context,o).expected,'actual stage proof differs from independently regenerated complete player payload/settings/pins');
  // Rebind the staged output to the independently reviewed paths and data
  // hashes; do not let a separately supplied stage proof replace those pins.
  for(const [rel,digest] of Object.entries(scope.runtimeFilesSha256))eq(stageProof.stageFiles[rel].sha256,digest);
  for(const [rel,digest] of Object.entries(scope.templateSha256)){const staged=rel==='export_presets.cfg'?rel:'preview/'+rel;eq(stageProof.stageFiles[staged].sha256,digest)}
  for(const [f,k] of Object.entries({'data/venus-player.json':'projectedSnapshotSha256','data/player-media-manifest.json':'projectedMediaManifestSha256','data/projection-manifest.json':'projectionManifestSha256'}))eq(stageProof.stageFiles[f].sha256,scope.chain[k]);
  eq(stageProof.stageFiles['data/player-stage-media.json'].sha256,scope.proofSha256.mediaDescriptor);
  const descriptor=gate.pinnedJson(path.join(stage,'data/player-stage-media.json'),scope.proofSha256.mediaDescriptor);
  for(const asset of descriptor.assets)eq(stageProof.stageFiles[asset.packagePath],{bytes:asset.bytes,sha256:asset.sha256});
  // The verified CI extraction proof is pinned by the official archive SHA
  // checks; additionally verify the exact installed executable/template bytes.
  const toolProof=gate.pinnedJson(o['engine-proof'],o['engine-proof-sha']);
  eq(toolProof.format,'venus-official-godot-win64-engine');eq(toolProof.schemaVersion,1);
  eq(toolProof.editorArchiveSha256,editorArchiveSHA);eq(toolProof.templateArchiveSha256,templateArchiveSHA);eq(toolProof.version,gate.GODOT);
  const godot=fs.realpathSync(o.godot),engineDir=path.dirname(godot),templates=fs.realpathSync(o.templates);
  eq(path.basename(godot),'Godot_v4.8-stable_win64_console.exe');
  assert(fs.lstatSync(path.join(engineDir,'._sc_')).isFile(),'official editor must be self-contained');
  eq(templates,path.join(engineDir,'editor_data','export_templates','4.8.stable'),'unexpected template install location');
  const editorFiles=['Godot_v4.8-stable_win64.exe','Godot_v4.8-stable_win64_console.exe'];
  eq(Object.keys(toolProof.editorFiles).sort(),editorFiles.slice().sort());
  for(const name of editorFiles){const b=file(path.join(engineDir,name));eq(fp(b),toolProof.editorFiles[name]);pe64(b)}
  const templateNames=fs.readdirSync(templates).sort();
  eq(templateNames,(templateNames.includes(optionalDLL)?[...requiredTemplate,optionalDLL]:requiredTemplate.slice()).sort(),'unexpected official template members');
  eq(Object.keys(toolProof.templateFiles).sort(),templateNames);
  for(const name of templateNames){const b=file(path.join(templates,name));eq(fp(b),toolProof.templateFiles[name]);if(name!=='version.txt')pe64(b)}
  eq(file(path.join(templates,'version.txt')).toString('utf8').trim(),'4.8.stable');
  const out=freshOutside(repo,stage,o.out),evidence=freshOutside(repo,stage,o.evidence);
  assert(!under(out,evidence)&&!under(evidence,out),'separate proof/output files required');
  const temp=fs.mkdtempSync(path.join(path.dirname(out),'.venus-g3-windows-verification-'));
  const mirror=path.join(temp,'project'),exportDir=path.join(temp,'binary');
  try{
    copyStage(stage,mirror,stageProof.stageFiles);fs.mkdirSync(exportDir);
    const env=gate.isolatedEnv(path.join(temp,'editor-user'));
    eq(gate.safeRun(godot,['--version'],'actual official Windows editor version',env).trim(),gate.GODOT);
    gate.safeRun(godot,['--headless','--path',mirror,'--export-release',gate.WIN_PRESET,path.join(exportDir,direct)],'actual G3 Windows x64 embedded export',env,null,false,300000);
    const expectNames=[direct,wrapper];if(fs.existsSync(path.join(exportDir,optionalDLL)))expectNames.push(optionalDLL);
    const first=gate.inventory(exportDir);
    eq(Object.keys(first).sort(),expectNames.sort(),'unapproved Windows output path(s)');
    for(const name of expectNames)pe64(file(path.join(exportDir,name)));
    // Only the main template may be modified by the exporter. Any extra
    // auxiliary binary must be exactly an official extracted template.
    // Godot can patch its console wrapper subsystem metadata; verify PE and
    // exact wrapper template bytes when unmodified, rather than inventing a
    // compatibility waiver. Unexpected mutation fails closed.
    eq(first[wrapper],toolProof.templateFiles['windows_release_x86_64_console.exe'],'console wrapper differs from official template');
    if(expectNames.includes(optionalDLL))eq(first[optionalDLL],toolProof.templateFiles[optionalDLL],'optional DLL differs from official template');
    const packed=auditPack(path.join(exportDir,direct),stageProof.stageFiles,{embedded:true});
    // Two actual game launches (not editor). Distinct writable user dirs;
    // no source/asset-root/snapshot arguments, no seeded state or fixtures.
    const smokeEnv=gate.isolatedEnv(path.join(temp,'console-user'));
    const consoleResult=spawnSync(path.join(exportDir,wrapper),['--headless','--','--smoke'],{cwd:exportDir,env:smokeEnv,encoding:'utf8',windowsHide:true,timeout:180000,maxBuffer:8*1024*1024});
    assert(!consoleResult.error&&consoleResult.status===0,'actual console-wrapper game process failed/timed out');
    safeLog((consoleResult.stdout||'')+'\n'+(consoleResult.stderr||''),gate.MARKER,'actual console game');
    const directEnv=gate.isolatedEnv(path.join(temp,'direct-user')),log=path.join(temp,'direct.exe.log');
    const directResult=spawnSync(path.join(exportDir,direct),['--headless','--log-file',log,'--','--smoke'],{cwd:exportDir,env:directEnv,encoding:'utf8',windowsHide:true,timeout:180000,maxBuffer:8*1024*1024});
    assert(!directResult.error&&directResult.status===0,'actual direct GUI executable game process failed/timed out');
    safeLog(file(log).toString('utf8')+'\n'+(directResult.stderr||''),gate.MARKER,'actual direct game');
    eq(gate.inventory(exportDir),first,'actual binary smoke changed package output');
    eq(gate.inventory(stage),stageProof.stageFiles,'validated source stage modified');
    eq(auditPack(path.join(exportDir,direct),stageProof.stageFiles,{embedded:true}),packed,'post-smoke PCK audit changed');
    const proof={
      format:'venus-g3-internal-windows-binary-verification',schemaVersion:1,status:'PASS',classification:'internal-candidate-only',
      architecture:'Windows x64',godotVersion:gate.GODOT,phase:scope.phase,sourceBaselineRef:scope.sourceBaselineRef,
      reviewedScopeSha256:o['scope-sha'],proofIndexSha256:o['proof-index-sha'],sourceStageProofSha256:o['stage-proof-sha'],officialEngineProofSha256:o['engine-proof-sha'],
      proofSha256:scope.proofSha256,...scope.chain,requiredRouteKeys:scope.requiredRouteKeys,routeCoverage:scope.routeCoverage,
      verifiedSourceRuntimeMedia:117,stagedOriginalStaticMediaIds:scope.media.ids,packedEntryCount:Object.keys(packed.entries).length,pckSha256:packed.pckSha256,
      pckExactPayloadAndOnlyEngineMetadata:true,embeddedWindowsPE64:true,actualConsoleWrapperSmokePassed:true,actualDirectWindowsExeSmokePassed:true,
      actualBundledRawMediaDecoded:true,actualBootUiPassed:true,sourceProjectedRouteAndSaveProofBound:true,integratedSourceProjectedVisualProofBound:true,
      noRawSourceSnapshot:true,noAuthorOrTestFixtures:true,actualWindowsAllRoutesPlayed:false,actualWindowsG3SaveReplayTested:false,physicalWindowsHardwareTested:false,
      signed:false,audioFilmPlaybackImplemented:false,formalReleaseApproved:false,externalShareAllowed:false,publicReleaseApproved:false,artifactUploaded:false,
      files:first,scope:'private native Windows candidate verification only; actual binary intro/guild and bundled PNG decode; route/save/mount evidence separately bound, not all-route Windows binary gameplay'
    };
    // CLI output is private verification material only, not a release. CI
    // removes it in a finally/always step and never uploads it.
    fs.renameSync(exportDir,out);
    try{fs.writeFileSync(evidence,JSON.stringify(proof,null,2)+'\n',{flag:'wx'})}catch(e){fs.rmSync(out,{recursive:true,force:true});throw e}
    console.log(gate.MARKER);
    console.log('PASS actual private Windows x64 console-wrapper and direct EXE; exact embedded PCK including '+Object.keys(packed.entries).length+' entries and only verified projected player payload');
    console.log('PASS private verification proof SHA-256 '+sha(fs.readFileSync(evidence))+'; no upload or formal release');
    return proof;
  }finally{fs.rmSync(temp,{recursive:true,force:true})}
}
module.exports={checkWindows};
if(require.main===module){
  try{const args=gate.parseCli(process.argv.slice(2),['repo','runtime-root','projection','scope','scope-sha','proof-index','proof-index-sha','stage','stage-proof','stage-proof-sha','godot','templates','engine-proof','engine-proof-sha','out','evidence','mode']);checkWindows(args)}
  catch(e){console.error('G3 Windows verification blocked: '+e.message);process.exitCode=1}
}
