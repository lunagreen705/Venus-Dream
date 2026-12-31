'use strict';
// Development-only next scope. Does NOT accept the previously delivered ten
// proof index or isolated chapter/audio evidence as current product evidence.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const PHASE='g3-default-static-audio-v2',GODOT='4.8.stable.official.6b1d9928d';
const ROLES=['core','sourceOrdinary','sourceQa','trainingBoundaryQa','sourceHostAcceptance','mediaIntegratedSourceQa','productMedia','journeyDescriptor','chapterDescriptor','audioDescriptor'];
const INDEPENDENT_EVIDENCE_PINS={core:'c610385ef636977a21c8508a22dd575c17445a1e18ae2a9c3d8a9e510108eb4c',sourceOrdinary:'dbe568cd216e06e5287b9f9707f6019ef927dd0a07d3c5818a7e24de5f4b9744',sourceQa:'6dce29da7ab85d429ed81dbca0d726e0ba97fc35072fced7f15fec869170e797',trainingBoundaryQa:'b71724f93537b26465dd608ef25801b58bc3bd323aa87315e32ab3709ecfbf68',sourceHostAcceptance:'0eece14508a4836960ce14afdbcebb82329db898e262f7e8aaf323c4abfff812',mediaIntegratedSourceQa:'897ec0b5bc93da273be9254555eb356322e202365067a6ec1e0cf2f281a75e46',chapterDescriptor:'c09fb5ae9a1421085027b50e809330dd57b0ae21a356c9ec7a6288355825adad',journeyDescriptor:'5aec56b283c0819ca3aca011ecdfeed1976f4d27803f88c3517b5550f3c1e1d1',audioDescriptor:'19851dbc64344c2ac345c4c3d2ac1667cefc1165341345f173777704b454c505'};
const LEGACY=['desecration','fanaticism','godslayer','mortal','mutual_fall','possession','power','pure_love','sacrifice','salvation'];
const ORIGIN_IDS=['dragon-1','dragon-2','elin-witness','fae-1','fae-2','vera-coin','writ-document'];
const ORIGIN_FAMILIES={directMortal:ORIGIN_IDS,sourceFailure:['dragon-1','dragon-2','fae-1','fae-2','original-awake-failed-wax','vera-coin','writ-document'],uniqueSuccess:ORIGIN_IDS};
const ORIGIN_ORACLE_PINS={directMortal:'d3e77bad382e65904d7b22191b137d1a756a173b4a76d08fd54d58eed28b9c30',uniqueSuccess:'47cf0059961fa14066747ea4d8f5f507f99b64bdeb8f8f84f327e8394cedb22c',sourceFailure:'2d89d8f89438ac404da758288572c834b106add2d8ca76217b256ba684698cdc'};
function targetEnding(f,id){return f==='directMortal'?'mortal':f==='uniqueSuccess'&&id==='elin-witness'?'sacrifice':'desecration'}
function caseKeys(){return Object.entries(ORIGIN_FAMILIES).flatMap(([f,ids])=>ids.map(id=>f+':'+id)).sort()}

const DEFAULT_JOURNEY_PINS={
 'runtime/journey/state.gd':'46dc3efd8542d4f161028deef116c508f0a17ec92b59fa6acae3e73d6fa06c04',
 'runtime/journey/travel.gd':'3f6838437893a6841deedb7cec6b023fd76031dfe8cdd95d55bb83be6ab1066d',
 'runtime/journey/middle.gd':'8a4e48852ae3f92393f9bcfee1fb25b9f7fc46a55f1d05ccd6ab53b4eb580666',
 'runtime/journey/late.gd':'ff924118b457f5c17c19e5111f6caf209275e01b4d19e2c169b4a528fef92813',
 'runtime/journey/encounters.gd':'aa999f1a04dcd1808b6d4df04dd0d443480b1563dcfb106ae950fa88742acf30',
 'runtime/journey/hearing.gd':'9a78715b8153ceab24d71b64bd42ded8085d30f92e1b9201826f73130c57402f',
 'runtime/journey/routes.gd':'0ae86844aee88c828e399f5e3ba25e503a16d8d6fa9091dd626cb5b2746cbc38',
 'runtime/journey/save_replay.gd':'cabdb65c18b71f840ca970bb526d8e70636696c489b0b45893bcec94e4fc7299'
};
const OPTIONAL_ONLY_PATHS=new Set(['runtime/journey/encounters_chain.gd','runtime/journey/encounters_expansion.gd','runtime/journey/encounters_expanded.gd','runtime/journey/encounters_early_chain.gd']);
const CANONICAL_MEDIA_ORACLE_SHA='3be23af4e10a5ae7ca49fca49240bcef99f1f688bc203f04ba707b374d80923c';
const CHAINS=['sourceGameSha256','sourceSnapshotSha256','sourceMediaManifestSha256','sourceInputPinsSha256','projectedSnapshotSha256','projectedMediaManifestSha256','projectionManifestSha256'];
const SOURCE_FILES={sourceGameSha256:'App/game.html',sourceSnapshotSha256:'App/venus.json',sourceMediaManifestSha256:'Content/presentation/media-manifest.json',sourceInputPinsSha256:'Source/releaseDataPins.json'};
const DATA=['venus-player.json','player-media-manifest.json','projection-manifest.json'];
const DESCRIPTORS={journeyDescriptor:'player-stage-media.json',chapterDescriptor:'chapter-stage-media.json',audioDescriptor:'player-audio.json'};
const PNG_PROVENANCE={atlas:'307a1156a7f435a683e05afa711d5c7cbaf4a760b180c1c106f32b944c5957f4',lily:'67c1cfb2cc5902caac83f1a066f487545a9adbfe1f71309f8584a43bd21df076',sprites:'31e4d366fd0bee1bf083bfd9ec89a4f273d58f1533f58215119d3f58feb2b270'};
const PROVENANCE_REVIEW={audience:'owner-private-only',ownerPrivateOriginalBytesAuthorized:true,preserveExactOriginalBytes:true,structuralJumbfReviewOnly:true,opaquePayloadExamined:false,formalOrPublicMediaPrivacyReviewApproved:false,claimNoEmbeddedMetadata:false,chunkSha256ByAsset:PNG_PROVENANCE};
const RECORD_NAMES=Object.fromEntries(ROLES.map(r=>[r,r+'.json']));
const TEMPLATE_NAMES=['export_presets.cfg','player_entry.gd','player_entry.tscn'];
const MARKER='PASS VENUS_NEXT_DEFAULT_DEVELOPMENT_BOOT: real intro/guild, bundled chapter/journey/audio and state-neutral actual mute control, raw PNG/SVG/WAV/MP3 and embedded PCM identities; Dummy/no delivery';
const PRESET='Linux Pack Audit (Next Default Development)',WIN_PRESET='Windows Desktop (Next Default Proof)';
const OLD_PCK_AUDITOR_SHA='05abe07128a52418b9a721235c840467cfe95b6bce98a11d4a1e5b64d4edfcb1';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),fp=b=>({bytes:b.length,sha256:sha(b)}),eq=assert.deepStrictEqual;
const digest=s=>{assert(typeof s==='string'&&/^[a-f0-9]{64}$/.test(s),'invalid independent SHA-256');return s};
function sortObject(o){return Object.fromEntries(Object.keys(o).sort().map(k=>[k,o[k]]))}
function canonical(x){if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';if(x&&typeof x==='object')return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';return JSON.stringify(x)}
function root(p){const q=fs.realpathSync(p);assert(fs.lstatSync(q).isDirectory());return q}
function under(a,b){const r=path.relative(a,b);return r===''||(!path.isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+path.sep))}
function rel(f){assert(typeof f==='string'&&f.split('/').every(n=>n&&n!=='.'&&n!=='..'&&/^[A-Za-z0-9_.-]+$/.test(n)),'unsafe relative staged path');return f}
function readSafe(base,f){rel(f);const p=path.join(base,...f.split('/'));assert(under(base,p)&&fs.realpathSync(p)===p&&fs.lstatSync(p).isFile(),'nonregular/symlinked exact input '+f);return fs.readFileSync(p)}
function fileSafe(p){const a=path.resolve(p);assert(fs.realpathSync(a)===a&&fs.lstatSync(a).isFile(),'nonregular/symlinked proof');return fs.readFileSync(a)}
function pinned(p,h){const b=fileSafe(p);eq(sha(b),digest(h),'independent proof digest differs');const x=JSON.parse(b);assert(x&&typeof x==='object'&&!Array.isArray(x),'expected proof object');return {x,b}}
function privateFlags(p){eq(p.classification,'internal-candidate-only');for(const k of ['formalReleaseApproved','externalShareAllowed','nativeExportApproved'])eq(p[k],false,k)}
function proofBase(p,format,chain,phaseRequired=true){eq(p.format,format);eq(p.schemaVersion,1);eq(p.status,'PASS');privateFlags(p);if(phaseRequired)eq(p.phase,PHASE,'new default-only proof phase required');for(const k of CHAINS){if(!phaseRequired&&k==='sourceInputPinsSha256'&&!Object.hasOwn(p,k))continue;eq(p[k],chain[k],'fresh source/projected proof chain '+k)}}
function asObj(x,label){assert(x&&typeof x==='object'&&!Array.isArray(x),label+' object required');return x}
function counts(p,exact,min={}){
 for(const [k,v] of Object.entries(exact))eq(p[k],v,'actual proof checkpoint '+k);
 for(const [k,n] of Object.entries(min))assert(Number.isInteger(p[k])&&p[k]>=n,'actual proof checkpoint incomplete '+k);
}
function validateOrdinarySourceProof(p,chain){
 eq(p.format,'venus-native-ordinary-production-source-parity');eq(p.version,1);
 eq(p.sourceSnapshotSha256,chain.sourceSnapshotSha256);eq(p.projectedSnapshotSha256,chain.projectedSnapshotSha256);
 counts(p,{projectionBindsAuthorSnapshot:true,ordinaryRuntimeClosureFileCount:7,technicalAdaptersPresent:false,technicalConstructorsPresent:false,modeActivationIdsPresent:false,defaultOriginIdentity:'default',partialOnly:false,ordinarySourceRouteCountPerSnapshot:31,totalNativeSourceRoutePasses:62,atomicRefusalsPerSnapshot:6505});
 for(const [f,h] of Object.entries(DEFAULT_JOURNEY_PINS)){
  const k=f.split('/').at(-1);
  if(k==='save_replay.gd')eq(p.deployedRegularSaveSha256,h,'deployed default save unchanged');
  else eq(p.ordinaryRuntimeSha256[k],h,'ordinary source proof exact seven productive modules');
 }
 eq(Object.keys(p.ordinaryRuntimeSha256).length,7);
 eq(p.oldTen.map(x=>x.routeId).sort(),LEGACY);
 const expectedRefusals={salvation:161,sacrifice:147,mortal:38,power:163,possession:165,fanaticism:163,pure_love:161,mutual_fall:160,godslayer:196,desecration:195};
 for(const x of p.oldTen){counts(x,{authorPass:true,projectionPass:true,atomicRefusalsEach:expectedRefusals[x.routeId]});for(const k of ['fixtureSha256','nativeSourceCheckerSha256','nativeProjectedCheckerSha256'])digest(x[k])}
 const groupIds={mortal:'directMortal',unique:'uniqueSuccess','failed-wax':'sourceFailure'};
 eq(p.newOriginProofGroups.map(x=>x.proofId).sort(),Object.keys(groupIds).sort());
 for(const x of p.newOriginProofGroups){
  const id=groupIds[x.proofId];eq(x.caseIds.slice().sort(),ORIGIN_FAMILIES[id]);eq(x.fixtureSha256,ORIGIN_ORACLE_PINS[id]);
  const metrics={directMortal:[174,168,308,12,1112],uniqueSuccess:[174,449,589,24,1961],sourceFailure:[169,449,587,28,1883]}[id];
  eq([x.g2CommandsEach,x.g3CommandsEach,x.sourceViewsEach,x.sourceRngDrawsEach,x.atomicRefusalsEach],metrics,'actual original source/projection pure route metrics');
  counts(x,{authorPass:true,projectionPass:true});digest(x.nativeSourceCheckerSha256);digest(x.nativeProjectedCheckerSha256);
 }
}
function validateSourceQa(q,chain){
 eq(q.format,'venus-native-ordinary-default-source-qa');eq(q.schemaVersion,1);eq(q.status,'PASS');eq(q.privateCandidate,true);eq(q.formalReleaseApproved,false);eq(q.publicApproved,false);
 eq(q.source.gameSha256,chain.sourceGameSha256);eq(q.source.snapshotSha256,chain.sourceSnapshotSha256);
 const i=q.projectionIdentity;counts(i,{dataIdentityVerified:true,projectedRouteReplayIncluded:false,embeddedSourceSnapshotSha256:chain.sourceSnapshotSha256,snapshotSha256:chain.projectedSnapshotSha256,playerMediaManifestSha256:chain.projectedMediaManifestSha256,projectionManifestSha256:chain.projectionManifestSha256});
 counts(q.ordinarySourceCoverage,{routeVariants:31,distinctOriginalEndings:10,g2Commands:800,g3Commands:1741,recordedDraws:68,battleTurns:307,atomicRefusals:6505});
 counts(q.ordinaryRuntimeClosure,{actualExplicitTrainingBoundaryProofSeparate:true,basicCombatConstructor:'Combat.new(book,true,true)',defaultMode:'default',journeyFileCount:8,laterTrainingEnabled:false,technicalAdapterFilesPresent:false,technicalConstructorsOrModeIdsPresent:false,technicalUiPickerPresent:false});
 eq(q.ordinaryRuntimeClosure.journeyFilenames.slice().sort(),Object.keys(DEFAULT_JOURNEY_PINS).map(f=>f.split('/').at(-1)).sort());
 counts(q.defaultSaveAbi,{actualActiveReloads:3,actualCorruptOrIncompatibleOriginalsPreserved:19,actualFreshStartupResumes:3,actualIndependentSlots:3,actualRecordedRngDraws:1,actualVerifiedWrites:4,defaultOnly:true,format:'venus-godot-g3-save',g2Untouched:true,modeIdPresentInValidRecords:false,optionalModeSlotsCreated:false,replayVersion:'g3-recorded-rng-v1',schemaVersion:1,validOriginalRecordsMeasured:2,namespace:'user://g3-journey-replay/<snapshotSha256>/slot-n.json'});
 eq(q.verifiedShippedBasicWarrior,{actualReplayReloads:3,actualRoutes:15,atomicRefusals:68,entryCancelReturnHashes:54,losses:3,retreats:6,rngDraws:0,sourceViews:87,turnHashes:54,wins:6});
 for(const [k,f] of [['origin_mortal','directMortal'],['origin_unique_end','uniqueSuccess'],['origin_failed_wax','sourceFailure']])eq(q.originalSourceFixtureSha256[k],ORIGIN_ORACLE_PINS[f]);
 eq(q.actualVerifiedChecks.length,18);
 for(const check of q.actualVerifiedChecks){eq(check.exitCode,0);eq(sha(Buffer.from(check.actualMarker,'utf8')),check.markerSha256,'independent safe source QA marker hash');digest(check.scriptSha256)}
}
function validateTrainingBoundary(q,chain){
 eq(q.format,'venus-native-ordinary-training-boundary-qa');eq(q.schemaVersion,1);eq(q.status,'PASS');eq(q.privateCandidate,true);eq(q.publicApproved,false);
 eq(q.source.gameSha256,chain.sourceGameSha256);eq(q.source.snapshotSha256,chain.sourceSnapshotSha256);
 eq(q.ordinaryDefaultSourceProofSha256,INDEPENDENT_EVIDENCE_PINS.sourceQa);
 eq(q.runtimeEngineSha256,'37be80c9549cc3a16872609e449248ea4b4f617ebb884ef1203a3741b1767d03');
 eq(q.constructor,'Combat.new(book,true,true)');eq(q.chapterUiSha256,'115a0f2bc439adfb3e55f50e4cb83367c20ace086daacbb69dd021d0c112a001');eq(q.journeyUiSha256,'49e123183367e7511007840228ecb67ed51476d09c3c84115afb5b025010e526');
 eq(q.actualExitCode,0);eq(sha(Buffer.from(q.actualMarker)),q.markerSha256);digest(q.checkerSha256);digest(q.generatorSha256);digest(q.sourceBoundaryFixtureSha256);
 counts(q.coverage,{atomicLaterTrainingRefusals:20,disabledOriginalDrillLabels:18,injectedState:false,laterTrainingEnabled:false,purchasedEquippedSourceProfiles:12,shippedRegularCancelAvailable:true,transactionLocationHashes:48,unarmedNonwarriorRegistrations:6});
}
function validateSourceHostAcceptance(q,chain){
 eq(q.format,'venus-native-ordinary-source-host-acceptance');eq(q.schemaVersion,1);eq(q.status,'PASS');eq(q.classification,'internal-candidate-only');
 eq(q.source.gameSha256,chain.sourceGameSha256);eq(q.source.snapshotSha256,chain.sourceSnapshotSha256);
 eq(q.originalAcceptanceSha256,'52365ebe3efd84ae3a7d4ec8dd8465a46652a755703cf2adf27eddbc086db813');
 eq(q.engineSha256,'37be80c9549cc3a16872609e449248ea4b4f617ebb884ef1203a3741b1767d03');
 counts(q.scope,{defaultOnly:true,laterTrainingEnabled:false,legacyBasicWarriorDrillOnly:true,optionalModePickerPresent:false,physicalJourneyRuntimeScripts:8});
 counts(q.limits,{externalShareAllowed:false,formalReleaseApproved:false,nativeExportApproved:false,physicalWindowsUserComputerTested:false,projectedMediaVerifiedByThisProof:false,sourceHostOnly:true});
 counts(q.actualOrdinary31,{actualFailedWaxRoutes:7,atomicG3Alternatives:1794,battlePanels:307,completeRoutes:31,custodyPanels:180,directRoutes:7,failedActiveReloads:7,failedWaxChecks:7,finalReloads:31,freshStartupReturns:31,g2Controls:585,g2ExactSourceRNGBits:40,g2NoOps:12,g2ProofViews:40,g2SavedOrigins:24,g2SourceLabels:813,g3Controls:1741,g3ExactSourceRNGBits:28,g3SourceLabelsAndGates:6504,oldRoutes:10,originalPublicSnowLetters:7,retainedParentReturns:31,sourceG2G3SaveBytesPreserved:true,staleNoRerollRefusals:30,uniqueSuccessRoutes:7,warningCancelsAndConfirms:188,waxChecks:23});
 counts(q.legacyBasicDrill,{atomicRefusals:68,entryCancelReturnHashes:54,liveViews:87,losses:3,replaySaveReloads:3,retreats:6,rngCalls:0,routes:15,turnHashes:54,wins:6});
 counts(q.trainingBoundary,{actualPurchasedEquippedProfiles:12,actualUnarmedNonwarriorRegistrations:6,atomicLaterTrainingRefusals:20,disabledVisibleSourceDrillLabels:18,injectedState:false,regularAndCancelAvailable:true,transactionLocationHashes:48});
 eq(Object.keys(q.actualMarkers).sort(),['direct','failed','legacyBasicDrill','old','success','trainingBoundary']);
 for(const x of Object.values(q.actualMarkers))assert(typeof x==='string'&&x.startsWith('PASS '));
 for(const [f,h] of Object.entries(DEFAULT_JOURNEY_PINS))eq(q.productionFiles['Ports/Godot/'+f],h);
 eq(q.productionFiles['Ports/Godot/runtime/chapter1/engine.gd'],q.engineSha256);
 for(const x of Object.values(q.fixtures)){digest(x.sha256);digest(x.checkerSha256);if(x.generatorSha256)digest(x.generatorSha256)}
}
function validateMediaIntegratedQa(q,chain){
 eq(q.format,'venus-native-ordinary-media-integrated-source-qa');eq(q.schemaVersion,1);eq(q.status,'PASS');eq(q.privateCandidate,true);eq(q.formalReleaseApproved,false);eq(q.publicApproved,false);
 eq(q.source.gameSha256,chain.sourceGameSha256);eq(q.source.snapshotSha256,chain.sourceSnapshotSha256);
 eq(q.canonicalSourceQaSha256,INDEPENDENT_EVIDENCE_PINS.sourceQa);eq(q.trainingBoundaryQaSha256,INDEPENDENT_EVIDENCE_PINS.trainingBoundaryQa);
 counts(q.projectionIdentity,{dataIdentityVerified:true,projectedRouteReplayIncluded:false,embeddedSourceSnapshotSha256:chain.sourceSnapshotSha256,snapshotSha256:chain.projectedSnapshotSha256,playerMediaManifestSha256:chain.projectedMediaManifestSha256,projectionManifestSha256:chain.projectionManifestSha256});
 eq(q.canonicalSourceReducerUnchanged,true);
 counts(q.ordinaryDefaultScope,{basicCombatConstructor:'Combat.new(book,true,true)',defaultMode:'default',journeyRuntimeClosureFileCount:8,laterIndependentTrainingEnabled:false,technicalAdapterFilesPresent:false,technicalConstructorsOrModeIdsPresent:false,technicalUiPickerPresent:false});
 counts(q.defaultSaveAbi,{activeReloads:3,actualValidOriginalRecords:2,corruptOrIncompatibleOriginalsPreserved:19,defaultOnly:true,defaultSaveNamespaceUnchanged:true,desktopControls:4,exactRecordedRngDraws:1,format:'venus-godot-g3-save',freshStartupResumes:3,g2Untouched:true,modeIdPresentInValidRecords:false,optionalModeSlotsCreated:false,replayVersion:'g3-recorded-rng-v1',schemaVersion:1,slots:3,sourceWarnings:8,writes:4});
 eq(q.defaultSaveAbi.observedG2ReplayVersions,['g2-deterministic-v1']);
 counts(q.basicAndTrainingScope,{actualPurchasedEquippedProfiles:12,actualUnarmedNonwarriorRegistrations:6,atomicLaterTrainingRefusals:20,disabledOriginalDrillLabels:18,exactSourceTransactionLocationHashes:48,injectedState:false,regularCancelAvailable:true,shippedActualRoutes:15,shippedAtomicRefusals:68,shippedEntryCancelReturnHashes:54,shippedLiveViewChecks:87,shippedReplayReloads:3,shippedTurnHashes:54});
 eq(q.actualVerifiedChecks.map(x=>x.id).sort(),['basic','income','legacy','training']);
 for(const check of q.actualVerifiedChecks){eq(check.actualExitCode,0);eq(sha(Buffer.from(check.actualMarker)),check.markerSha256);digest(check.scriptSha256);for(const h of Object.values(check.fixtureSha256))digest(h)}
}
// One independently collected actual integrated proof: measured current
// source acceptance + configured projected UI + live audio/media/save tests.
// Do not manufacture duplicate per-route or save proofs out of source-only QA.
const BASELINE_ROLE_FIELDS={currentCoreProofSha256:'core',currentRoutesProofSha256:'sourceOrdinary',currentSaveProofSha256:'sourceQa',currentMediaIntegratedSourceQaSha256:'mediaIntegratedSourceQa',currentTrainingBoundaryQaSha256:'trainingBoundaryQa',currentSourceHostAcceptanceSha256:'sourceHostAcceptance'};
const EXPORTER_PINS={'Source/exportGodotPlayer.cjs':'95b57372170e4cbfab822ddf93a862c7a21ec255b9526c33756abc3d147c1d98','Source/exportGodotPlayerG3.cjs':'da35b1d219fbd0c10639f71547dd8ddb889fa47fe306d0cd363809549505ab60','Source/projectRoadVariantLabels.cjs':'979b54b43916a6180782bed3454cf510fa2a7936002eda53f711bbb8e92bb94a','Source/releasePlayer.cjs':'e1a3e7aa94e71ca22f8658f99d050a2d6878d40771346ae7f3eb9deffafae74b','Source/releaseDataPins.json':'d76641d66f8ca30e4c97436112821deaf535c9a6845c5ce5d29c10fa6405476d'};
function runEvidence(r,prefixes){
 eq(r.exitCode,0,'actual measured process failed');digest(r.logSha256);
 eq(r.markers.length,prefixes.length);eq(r.markerSha256.length,prefixes.length);
 for(let i=0;i<prefixes.length;i++){assert(typeof r.markers[i]==='string'&&r.markers[i].startsWith(prefixes[i]),'missing exact actual safe PASS marker');eq(sha(Buffer.from(r.markers[i])),r.markerSha256[i]);}
}
function validateSaveRecords(records,pin){
 const keys=Object.keys(asObj(records,'actual independent namespaced record hashes'));assert(keys.length>=2,'actual separate G2 and G3 save evidence required');
 let g2=0,g3=0;
 for(const [k,r] of Object.entries(records)){
  const m=k.match(/^(g2-deterministic|g3-journey-replay)\/([a-f0-9]{64})\/slot-([123])\.json$/);assert(m&&m[2]===pin,'unexpected mode or cross-snapshot replay namespace');
  eq(r.snapshotSha256,pin);eq(r.schemaVersion,1);digest(r.sha256);assert(Number.isInteger(r.bytes)&&r.bytes>0);
  digest(r.stateSha256);digest(r.snapshotIndependentRecordSha256);if(m[1]==='g2-deterministic'){g2++;eq(r.format,'venus-godot-g2-save');assert(['g2-deterministic-v1','g2-recorded-rng-v2'].includes(r.replayVersion))}else{g3++;eq(r.format,'venus-godot-g3-save');eq(r.replayVersion,'g3-recorded-rng-v1')}
 }
 assert(g2>=1&&g3>=1,'actual separate native save families not observed');
}
function validateProofs(proofs,chain){
 eq(Object.keys(proofs).sort(),ROLES.slice().sort(),"Expected exact next measured proof role closure");
 const {core:c,sourceOrdinary:ordinary,sourceQa:qa,sourceHostAcceptance:host,mediaIntegratedSourceQa:currentQa,productMedia:combined,journeyDescriptor:j,chapterDescriptor:h,audioDescriptor:a}=proofs;
 proofBase(c,'venus-native-projection-equivalence',chain,false);eq(c.verifiedRuntimeMedia,117);
 counts(c.g1,{choiceIds:26,paths:4374,prefixStates:6567});
 counts(c.g2a,{careerSelections:21,motiveSelections:63,seventhCareerSelections:3,eventTransitions:62,economyAccepted:30,economyRejected:27,combatAccepted:267,combatRejected:244,fixedRngChecks:6,freeVisits:8});
 validateOrdinarySourceProof(ordinary,chain);validateSourceQa(qa,chain);validateTrainingBoundary(proofs.trainingBoundaryQa,chain);validateSourceHostAcceptance(host,chain);validateMediaIntegratedQa(currentQa,chain);
 eq(combined.format,'venus-native-ordinary-default-integrated-product-equivalence');eq(combined.schemaVersion,2);eq(combined.status,'PASS');eq(combined.scope,PHASE);privateFlags(combined);eq(combined.nativeEngineVersion,GODOT);eq(combined.windowsArtifactProduced,false);eq(combined.integratedProductUi,true);
 for(const k of CHAINS.filter(k=>k!=='sourceInputPinsSha256'))eq(combined[k],chain[k],'actual final measured source/projected identity '+k);
 const g=combined.gameplay,s=combined.saves,m=combined.productMedia;
 counts(g,{sourceProjectedActualRouteParity:true,sourceAndProjectedCompleteOrdinaryRoutes:31,sourceAndProjectedTotalRouteExecutions:62,defaultOnly:true,optionalTechnicalAdaptersPresent:false,laterTrainingEnabled:false});
 eq(g.sourceActualOrdinary31,host.actualOrdinary31);eq(g.sourceActualLegacyBasicDrill,host.legacyBasicDrill);eq(g.sourceHostAcceptanceSha256,INDEPENDENT_EVIDENCE_PINS.sourceHostAcceptance);
 const familyMap={old:LEGACY,direct:ORIGIN_FAMILIES.directMortal,success:ORIGIN_FAMILIES.uniqueSuccess,failed:ORIGIN_FAMILIES.sourceFailure};
 const familyModes={direct:'directMortal',success:'uniqueSuccess',failed:'sourceFailure'},commands={old:675,direct:168,success:449,failed:449};
 eq(Object.keys(g.familyRuns).sort(),Object.keys(familyMap).sort());
 for(const [key,ids] of Object.entries(familyMap)){
  const r=g.familyRuns[key];
  runEvidence(r,['PASS exact source-to-projected data pin binding:','PASS actual projected next default original media:','PASS actual ordinary default-only 31 UI:']);
  eq(r.sourceActualMarker,host.actualMarkers[key]);eq(r.markers[2],host.actualMarkers[key]);eq(sha(Buffer.from(r.sourceActualMarker)),r.sourceActualMarkerSha256);
  const full=ids.map(id=>key+'/'+id).sort();eq(r.projectedCaseIds.slice().sort(),full);eq(Object.keys(r.endings).sort(),full);eq(Object.keys(r.actualSourceProjectedCaseMarkersSha256).sort(),full);for(const h of Object.values(r.actualSourceProjectedCaseMarkersSha256))digest(h);digest(r.sourceActualLogSha256);
  for(const id of ids)eq(r.endings[key+'/'+id],key==='old'?id:targetEnding(familyModes[key],id));
  counts(r,{completeRoutes:ids.length,actualG3Controls:commands[key]},{oneActionOriginalFoleyChecks:1,actualRestoreNoReplayFoley:1,retainedOriginalAudioOwners:1});
  counts(r.mediaObservations,{}, {chapterObservations:1,journeyObservations:1,sourceAudioContextChecks:1});
  counts(r.uniqueStateCounts,{}, {uniqueG1:1,uniqueG2:1,uniqueG3:1});
 }
 runEvidence(g.legacyBasicDrill,['PASS actual projected legacy basic drill original media/audio:','PASS G2c native drill UI:']);eq(g.legacyBasicDrill.markers[1],host.actualMarkers.legacyBasicDrill);
 counts(s,{actualSnapshotIndependentSaveRecordsIdentical:3,sourceAbiProofSha256:INDEPENDENT_EVIDENCE_PINS.sourceQa,mediaIntegratedSourceQaSha256:INDEPENDENT_EVIDENCE_PINS.mediaIntegratedSourceQa,sourceAndProjectedActualSaveMarkerEqual:true,actualDisjointSnapshotNamespaces:true,actual31TerminalReloadsEach:31,actual31FreshReturnsEach:31,failedWaxReplayParity:true,noReplayFoleyVerified:true});
 eq(s.sourceActualDefaultAbi,currentQa.defaultSaveAbi);runEvidence(s.projectedActualSaveRun,['PASS exact source-to-projected data pin binding:','PASS actual configured integrated projected save media:','PASS G3 native recorded-RNG replay save:']);
 eq(s.projectedActualSaveRun.markers[2],currentQa.actualVerifiedChecks.find(x=>x.id==='legacy').actualMarker);
 assert(s.projectedActualSaveRun.markers[1].includes('120 original bound states mounted')&&s.projectedActualSaveRun.markers[1].includes('6 actual no replay foley'));
 validateSaveRecords(s.actualSourceValidRecordHashes,chain.sourceSnapshotSha256);validateSaveRecords(s.actualProjectedValidRecordHashes,chain.projectedSnapshotSha256);
 eq(Object.keys(s.actualSourceValidRecordHashes).length,3);eq(Object.keys(s.actualProjectedValidRecordHashes).length,3);
 for(const [k,r] of Object.entries(s.actualSourceValidRecordHashes)){
  assert(!Object.hasOwn(s.actualProjectedValidRecordHashes,k),'source/projected save namespace overlap');
  const paired=s.actualProjectedValidRecordHashes[k.replace(chain.sourceSnapshotSha256,chain.projectedSnapshotSha256)];assert(paired,'missing actual paired projected save');
  for(const field of ['snapshotIndependentRecordSha256','stateSha256','schemaVersion','format','replayVersion'])eq(paired[field],r[field],'actual replay save body except snapshot identity differs');
  assert.notEqual(paired.sha256,r.sha256,'actual disk save identity not independently scoped');
 }
 counts(m,{actualIntegratedProductUi:true,all31ActualLiveRouteChecks:true,distinctChapterSourceStatesObserved:293,distinctJourneySourceStatesObservedIncludingAllSevenIncomeBranches:1153,allExhaustiveG1PrefixStates:6567,allExhaustiveG1Paths:4374,actualG1StylesMounted:12,originalUserMaterialsOnly:true,newCandidateArtOrSounds:false,filmPlaybackImplemented:false,physicalListeningVerified:false,realWindowsExecutableVerified:false});
 counts(m.rawPhysicalClosure,{fileCount:63,originalPng:38,sourceDerivedSvg:11,sourceDerivedRaster:1,originalRawAudio:13,embeddedChoicePcm:6});
 runEvidence(m.currentOriginalImageDecodeRun,['PASS expanded original native raw media decode:']);runEvidence(m.currentOriginalAudioDecodeRun,['PASS current projected original raw native audio:']);
 runEvidence(m.currentExhaustiveG1Run,['PASS original G1/G2 projected native static stage:']);assert(m.currentExhaustiveG1Run.markers[0].includes('6567 verified G1 actual prefix state bindings / 4374 paths, 12 actual mounted G1 styles')&&m.currentExhaustiveG1Run.markers[0].includes('6 image refusals'));
 eq(m.currentLegacyRun,g.legacyBasicDrill);runEvidence(m.currentSevenIncomeRun,['PASS exact source-to-projected data pin binding:','PASS actual current projected original seven income branches:']);
 eq(Object.keys(m.currentOriginalSettingsRuns).sort(),['desecration','late']);for(const r of Object.values(m.currentOriginalSettingsRuns))runEvidence(r,['PASS actual projected combined chapter+G3 original controls:']);
 eq(m.independentDesktopAuditSha256,'64f671284ec03f1a1ae124789c5509bc98d87c9d0773ae34810abb6b571c2945');
 for(const [p,format] of [[j,'venus-g3-private-projected-media-bundle'],[h,'venus-private-projected-chapter-stage'],[a,'venus-private-projected-original-audio']]){
   eq(p.format,format);eq(p.schemaVersion,2);privateFlags(p);eq(p.scope,PHASE);eq(p.developmentOnly,false,'development descriptor cannot authorize candidate stage');
   eq(p.sourceScopeOracleSha256,CANONICAL_MEDIA_ORACLE_SHA);eq(p.sourceScopeOracleInputPinsSha256,'4cd5260182f5e6f9b300dec3daabae631df6011bfe33789c2a9523c12fc73f4a');
   counts(p,{sourceScopeCases:32,legacyDrillCases:18,legacyDrillUniqueStates:90,legacyDrillOracleSha256:'6d52387411bd495e94ff8528e39231768692f87193e1b78a95a6216354e68ec6'});
   for(const k of CHAINS)eq(p[k],chain[k],'fresh descriptor/source identity');
   for(const [field,role] of Object.entries(BASELINE_ROLE_FIELDS))eq(p[field],INDEPENDENT_EVIDENCE_PINS[role],'descriptor noncircular current independent evidence '+role);
   eq(p.currentSaveProofClassification,'source-default-abi-only','do not misrepresent source-only ABI as projected save parity');
 }
 eq(a.filmPlaybackImplemented,false);eq(a.userOriginalMaterialOnly,true);
 const oracle=combined.sourceOracleSha256;
 eq(oracle.ordinary31,host.fixtures.ordinary31.sha256);eq(oracle.sourceMedia,CANONICAL_MEDIA_ORACLE_SHA);eq(oracle.legacyMedia,h.legacyDrillOracleSha256);eq(oracle.legacyDrill,host.fixtures.legacyBasicDrill.sha256);
 const original=Object.fromEntries(Object.entries(qa.originalSourceFixtureSha256).filter(([k])=>['late','sacrifice','mortal','power','possession','fanaticism','pure_love','mutual_fall','godslayer','desecration','save','origin_mortal','origin_unique_end','origin_failed_wax'].includes(k)).map(([f,h])=>[f+'.json',h]));
 eq(oracle.sourceInputFixtures,original,'exact 14 original source fixtures independently regenerated');
 // Native live montages and raw decoder samples must match the final directly
 // reviewed descriptor signatures. Independent byte gate runs separately.
 const images={...h.assets,...Object.fromEntries(j.assets.map(x=>[x.id,x]))},raw=m.rawPhysicalClosure.files;
 const visual=m.actualNativeDecodedVisualSignatures,audio=m.actualNativeDecodedOriginalAudioSignatures;
 const files={};for(const [rows,kind,live] of [[images,'original-png',m.actualMountedOriginalPngSignatures],[h.vectors,'original-derived-svg',m.actualMountedOriginalSvgSignatures],[h.sourceRasters,'original-derived-raster',m.actualMountedDerivedRasterSignatures],[a.assets,'original-audio',null]]){
  if(live)eq(Object.keys(live).sort(),Object.keys(rows).sort());
  for(const [id,row] of Object.entries(rows)){
   const path=row.packagePath,pin=row.sha256||row.portableSha256,r=raw[path];eq(r.id,id);eq(r.kind,kind);eq(r.sha256,pin);assert(Number.isSafeInteger(r.bytes)&&r.bytes>0);if(row.bytes!==undefined)eq(r.bytes,row.bytes);assert(!Object.hasOwn(files,path));files[path]=r;
   if(live){for(const k of ['width','height','rgbaSha256'])eq(visual[id][k],row[k]);eq(live[id].rgbaSha256,row.rgbaSha256)}
   else eq(audio[id],row.signature);
  }
 }
 eq(Object.keys(files).sort(),Object.keys(raw).sort());eq(Object.keys(raw).length,63);eq(Object.keys(visual).length,50);eq(Object.keys(audio).length,19);eq(Object.keys(a.embedded).length,6);
 for(const [id,row] of Object.entries(a.embedded))eq(audio[id],row);
 for(const [id,row] of Object.entries(m.actualLiveUsedAudioSignatures))eq(audio[id],row,'actual live original audio signature');
 assert(Object.keys(m.actualLiveUsedAudioSignatures).length>=6,'live source audio not actually observed');
}
function verifyBindings(proofs,pins){
 for(const [r,h] of Object.entries(INDEPENDENT_EVIDENCE_PINS))eq(pins[r],h,'reviewed independent current evidence differs '+r);
 const m=proofs.productMedia;
 eq(m.baselineProofSha256,Object.fromEntries(Object.entries(BASELINE_ROLE_FIELDS).map(([field,role])=>[field,pins[role]])));
 eq(m.descriptorSha256,Object.fromEntries(Object.entries(DESCRIPTORS).map(([role,file])=>[file,pins[role]])));
}
function runtimeRel(f){return /^(?:runtime\/[A-Za-z0-9_/-]+\.gd|ui\/[A-Za-z0-9_/-]+\.(?:gd|tscn))$/.test(f)&&rel(f)===f}
function modeGuard(f,b){
 assert(runtimeRel(f),'not approved productive native type');
 assert(!OPTIONAL_ONLY_PATHS.has(f),'dormant optional-only encounter runtime prohibited from productive closure');
 assert(!/runtime\/chapter1\/(?:ordinary_drill_scope|advanced_drill_scope|specialized_drill_scope|advanced_scope)\.gd$/.test(f),'later training extension module is nonshipping');
 assert(!/(?:^|\/)(?:chapter_original_stage|original_audio|optional_mode_picker|optional_save_replay|mode_picker|.*_qa)\.gd$/.test(f),'source-only or optional technical adapter prohibited');
 const t=b.toString('utf8');
 assert(!/venus-godot-g3-optional-save|g3-recorded-rng-optional-v1|g3-journey-replay-optional-v1|late-narrow-v1|early-narrow-v1|collector-narrow-v1|optional_mode_picker/.test(t),'optional technical runtime/UI/save mode is nonshipping');
}
function closure(runtime){
 const seen={},pending=['ui/chapter1.tscn'];
 while(pending.length){const f=pending.pop();if(Object.hasOwn(seen,f))continue;const b=readSafe(runtime,f);modeGuard(f,b);seen[f]=sha(b);
   for(const m of b.toString('utf8').matchAll(/res:\/\/([0-9A-Za-z_./-]+\.(?:gd|tscn))/g)){assert(runtimeRel(m[1]),'unknown productive native dependency');pending.push(m[1]);}
 }
 for(const f of ['runtime/prologue.gd','runtime/chapter1/engine.gd','runtime/chapter1/save_replay.gd','runtime/journey/state.gd','runtime/journey/save_replay.gd','runtime/projected_journey_presentation.gd','runtime/projected_chapter_stage.gd','runtime/projected_original_audio.gd','ui/chapter1.gd','ui/journey.gd'])assert(Object.hasOwn(seen,f),'required integrated current productive module absent '+f);
 for(const [f,h] of Object.entries(DEFAULT_JOURNEY_PINS))eq(seen[f],h,'independently frozen default-only productive journey pin '+f);
 const engineBytes=readSafe(runtime,'runtime/chapter1/engine.gd');eq(sha(engineBytes),'37be80c9549cc3a16872609e449248ea4b4f617ebb884ef1203a3741b1767d03','exact approved canonical final ordinary31 engine');const engine=engineBytes.toString('utf8');
 const combatInitializers=[...engine.matchAll(/Combat\.new\s*\(([^)]*)\)/g)];
 eq(combatInitializers.length,1,'actual default Chapter1 combat constructor count');
 eq(combatInitializers[0][1].split(',').map(x=>x.trim()),['book','true','true'],'retain exact shipped warrior drill only; new career/spare/gear flags must not activate');
 const src=readSafe(runtime,'ui/chapter1.gd').toString('utf8');
 for(const n of ['configure_projected_media','configure_projected_chapter_stage','configure_projected_audio'])assert(new RegExp('func\\s+'+n+'\\s*\\(').test(src),'actual integrated host API absent '+n);
 return sortObject(seen);
}
function verifyRuntimeProofs(repo,runtime,proofs,staged){
 const map={};
 function add(location,f,h){const base=location==='native'?runtime:repo;digest(h);eq(sha(readSafe(base,f)),h,'current exact proof input drift '+f);const key=location+':'+f; if(Object.hasOwn(map,key))eq(map[key],h,'fresh proofs do not share actual source dependency '+f);map[key]=h}
 for(const role of ['core','productMedia']){
  const p=proofs[role],maps={...asObj(p.nativeRuntimeSha256,role+' native runtime'),...(p.nativeUiSha256||{})};
  if(role!=='core')assert(p.nativeUiSha256&&Object.keys(p.nativeUiSha256).length>=4,'actual current product UI pins missing');
  for(const [f,h] of Object.entries(maps)){assert(runtimeRel(f));add('native',f,h)}
  if(p.projectGodotSha256)add('native','project.godot',p.projectGodotSha256);
  if(p.equivalenceTestSha256)add('native','tests/check_player_projection.gd',p.equivalenceTestSha256);
  for(const k of ['nativeTestsSha256']){
    for(const [f,h] of Object.entries(p[k]||{})){assert(f.startsWith('tests/'),'native QA proof path incorrect');add('native',f,h)}
  }
  for(const k of ['sourceGeneratorDependenciesSha256']){
    for(const [f,h] of Object.entries(p[k]||{})){assert(f.startsWith('Source/'),'source dependency path incorrect');add('repo',f,h)}
  }
 }
 // All staged code must be independently pinned by the *actual combined*
 // current media-product proof (not only by a stale source reducer test).
 const qa=proofs.sourceQa;
 // QA's pre-media UI is not the new product UI; bind exact current gameplay
 // runtime bytes and QA test source, not its inherited old presentation.
 for(const [f,h] of Object.entries(qa.runtimeSha256)){
  if(/^runtime\/(?:chapter1\/|journey\/|prologue\.gd$|replay_rng\.gd$|save_identity\.gd$)/.test(f))add('native',f,h);
 }
 for(const r of qa.actualVerifiedChecks){assert(r.scriptPath.startsWith('Ports/Godot/tests/'),'actual source QA script path');add('native',r.scriptPath.slice('Ports/Godot/'.length),r.scriptSha256)}
 // Current media-integrated QA is separately actual source-side: all its
 // current UI/runtime bytes and exact verified test scripts must match, but
 // it does not assert actual configured player audio or projected disk save.
 const currentQa=proofs.mediaIntegratedSourceQa;
 for(const [f,h] of Object.entries({...currentQa.runtimeSha256,...currentQa.uiSha256})){assert(runtimeRel(f));add('native',f,h)}
 add('native','project.godot',currentQa.projectGodotSha256);
 for(const q of currentQa.actualVerifiedChecks){assert(q.scriptPath.startsWith('Ports/Godot/tests/'));add('native',q.scriptPath.slice('Ports/Godot/'.length),q.scriptSha256)}
 const training=proofs.trainingBoundaryQa;
 for(const [f,h] of [[training.checkerPath,training.checkerSha256],[training.generatorPath,training.generatorSha256]]){assert(f.startsWith('Ports/Godot/tests/'));add('native',f.slice('Ports/Godot/'.length),h)}
 const accepted=proofs.sourceHostAcceptance;
 for(const [f,h] of Object.entries(accepted.productionFiles))if(f.startsWith('Ports/Godot/runtime/'))add('native',f.slice('Ports/Godot/'.length),h);
 for(const r of Object.values(accepted.fixtures))for(const [f,h] of [[r.checkerPath,r.checkerSha256],[r.generatorPath,r.generatorSha256]])if(f){assert(f.startsWith('Ports/Godot/tests/'));add('native',f.slice('Ports/Godot/'.length),h)}
 const actual={...proofs.productMedia.nativeRuntimeSha256,...proofs.productMedia.nativeUiSha256};
 for(const [f,h] of Object.entries(staged))eq(actual[f],h,'staged code lacks actual current integrated product proof '+f);
 const owner=proofs.productMedia;
 eq(owner.collectorSha256,'d6ca3ef74aa9818ac5812b2cd50dc3871c03d405ecc8f8a2192a6b8d7ae87f81');add('native','tests/collect_current_ordinary_integrated_proof.py',owner.collectorSha256);
 assert(owner.nativeTestsSha256&&Object.keys(owner.nativeTestsSha256).length===11,'current integrated product test pins missing');
 assert(owner.sourceGeneratorsSha256&&Object.keys(owner.sourceGeneratorsSha256).length>=3,'current actual source oracle generator pins missing');
 for(const [f,h] of Object.entries(owner.sourceGeneratorsSha256)){
  if(f.startsWith('tests/'))add('native',f,h);
  else if(f.startsWith('Ports/Godot/tests/')||f.startsWith('Ports/contract/')||f.startsWith('Source/'))add('repo',f,h);
  else throw Error('unexpected source oracle generator relative path '+f);
 }
 for(const [f,h] of Object.entries(EXPORTER_PINS))add('repo',f,h);
 return sortObject(map);
}
function evidenceFromIndex(indexPath,indexSha,scopeSha,scope){
 const {x:index}=pinned(indexPath,indexSha);eq(index.format,'venus-next-default-private-proof-index-v2');eq(index.schemaVersion,2);eq(index.scopeSha256,scopeSha);eq(index.localSourceIdentitySha256,scope.localSourceIdentitySha256);
 eq(Object.keys(index.proofs).sort(),ROLES.slice().sort());const dir=root(path.dirname(path.resolve(indexPath))),proofs={},paths={},pins={};
 for(const r of ROLES){const e=index.proofs[r];eq(e.file,RECORD_NAMES[r]);eq(e.sha256,scope.proofSha256[r]);const f=path.join(dir,e.file);const p=pinned(f,e.sha256);proofs[r]=p.x;pins[r]=digest(e.sha256);paths[r]=f}
 return {proofs,pins,paths};
}
function readRoles(o){const proofs={},paths={},pins={};for(const r of ROLES){paths[r]=path.resolve(o[r]);pins[r]=digest(o[r+'-sha']);proofs[r]=pinned(paths[r],pins[r]).x}return {proofs,pins,paths}}
function safeRun(bin,args,label,env=process.env,marker=null,negative=false,timeout=180000){
 const r=spawnSync(bin,args,{encoding:'utf8',env,timeout,maxBuffer:8*1024*1024});
 assert(!r.error&&r.status===(negative?1:0),label+' failed');
 const log=(r.stdout||'')+'\n'+(r.stderr||'');assert(!/SCRIPT ERROR:|^ERROR:/m.test(log),label+' native resource/script error');
 if(marker)assert(log.split(/\r?\n/).includes(marker),label+' exact marker missing');return log;
}
function sourceChain(repo,projection){
 const c={};for(const [k,f] of Object.entries(SOURCE_FILES))c[k]=sha(readSafe(repo,f));
 for(const [k,f] of [['projectedSnapshotSha256','venus-player.json'],['projectedMediaManifestSha256','player-media-manifest.json'],['projectionManifestSha256','projection-manifest.json']])c[k]=sha(readSafe(projection,f));
 assert.notEqual(c.sourceSnapshotSha256,c.projectedSnapshotSha256);
 eq(fs.readdirSync(projection).sort(),DATA.slice().sort());
 const book=JSON.parse(readSafe(projection,DATA[0])),side=JSON.parse(readSafe(projection,DATA[2]));
 eq(book.presentation.playerProjection.projectionRevision,'road-variant3-v1','a different projection revision requires a distinct reviewed contract');
 assert(!Object.hasOwn(book,'author')&&book.content.scenes.every(r=>!Object.hasOwn(r,'editor')),'raw author fields in player');
 for(const k of CHAINS.filter(k=>k!=='projectionManifestSha256'))eq(side[k],c[k]);
 return c;
}
function regenProjection(repo,projection,c){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'venus-next-default-projection-'));try{
  const output=path.join(tmp,'projection');
  safeRun(process.execPath,[path.join(repo,'Source/exportGodotPlayerG3.cjs'),'--repo',repo,'--out',output,'--mode','internal-candidate'],'fresh minimal original projection');
  eq(fs.readdirSync(output).sort(),DATA.slice().sort());for(const f of DATA)eq(readSafe(output,f),readSafe(projection,f),'fresh clean projection bytes differ '+f);
  eq(sourceChain(repo,root(output)),c);
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
function rawInventory(repo,projection,vectorRoot,roles,c,python){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'venus-next-default-resource-gate-'));try{
  const req=path.join(tmp,'request.json'),out=path.join(tmp,'out.json');
  fs.writeFileSync(req,JSON.stringify({format:'venus-next-default-raw-inventory-request-v2',mode:'development-raw-audit-only',repo,projection,vectorRoot,descriptorPaths:Object.fromEntries(Object.keys(DESCRIPTORS).map(r=>[r,roles.paths[r]])),descriptorPins:Object.fromEntries(Object.keys(DESCRIPTORS).map(r=>[r,roles.pins[r]])),chain:c,provenanceReview:PROVENANCE_REVIEW}));
  safeRun(python,[path.join(__dirname,'validateNextDefaultResources.py'),'--request',req,'--out',out],'strict raw original development resource gate');
  const bytes=fs.readFileSync(out),v=JSON.parse(bytes);eq(v.format,'venus-next-default-raw-inventory-v2');eq(v.phase,PHASE);eq(v.rawCount,63);eq(v.embeddedOriginalPcm,6);eq(v.deliveryApproved,false);eq(v.actualNativeDecodeVerified,false);eq(v.review,PROVENANCE_REVIEW);
  return {v,sha:sha(bytes)};
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
function projectConfig(userDir){
 return Buffer.from('; New default development only; old player unaffected.\nconfig_version=5\n\n[application]\nconfig/name="Venus-Dream Next Default Private Development Candidate"\nconfig/features=PackedStringArray("4.8", "GL Compatibility")\nrun/main_scene="res://preview/player_entry.tscn"\nconfig/use_custom_user_dir=true\nconfig/custom_user_dir_name="'+userDir+'"\n\n[display]\nwindow/size/viewport_width=1000\nwindow/size/viewport_height=700\nwindow/stretch/mode="canvas_items"\n\n[rendering]\nrenderer/rendering_method="gl_compatibility"\nrenderer/rendering_method.mobile="gl_compatibility"\n\n[debug]\nfile_logging/enable_file_logging=false\n\n[editor]\nexport/convert_text_resources_to_binary=false\n')
}
function outputPlan(context,remoteAncestorRef){
 assert(/^[a-f0-9]{40}$/.test(remoteAncestorRef),'actual last committed ancestor ref required, not fictional local commit');
 const {repo,runtime,projection,vectorRoot,roles,c,staged,pinnedFiles,raw}=context,pins=roles.pins,caseIds=caseKeys();
 const toolSha256=sortObject(Object.fromEntries(['nextDefaultScope.cjs','prepareNextDefaultScope.cjs','stageNextDefaultCandidate.cjs','checkNextDefaultWindowsCandidate.cjs','prepareNextDefaultWindowsProofApproval.cjs','validateNextDefaultResources.py'].map(f=>[f,sha(fileSafe(path.join(__dirname,f)))])));
 eq(sha(readSafe(repo,'Source/auditGodotCandidatePck.cjs')),OLD_PCK_AUDITOR_SHA,'old reviewed PCK format auditor changed');
 toolSha256.existingPckFormatAuditor=OLD_PCK_AUDITOR_SHA;
 const localSourceIdentitySha256=sha(Buffer.from(canonical({remoteAncestorRef,chain:c,actualProofInputFilesSha256:pinnedFiles,runtimeClosureSha256:staged,proofSha256:pins})));
 const capabilityDigest=sha(Buffer.from(canonical({phase:PHASE,defaultOnly:true,localSourceIdentitySha256,ordinaryCaseIds:caseIds,projectionSha256:c.projectedSnapshotSha256})));
 const saveNamespace='Venus-Dream-G3-Internal-next-default-v2-'+c.projectedSnapshotSha256.slice(0,16)+'-'+capabilityDigest.slice(0,16);
 const mode={format:'venus-next-default-player-mode-contract',schemaVersion:1,phase:PHASE,classification:'internal-candidate-only',modeId:'default',optionalModesShipping:false,projectedSnapshotSha256:c.projectedSnapshotSha256,projectionRevision:'road-variant3-v1',capabilityDigest,saveNamespace,g2ReplayVersions:['g2-deterministic-v1','g2-recorded-rng-v2'],g3SaveFormat:'venus-godot-g3-save',g3ReplayVersion:'g3-recorded-rng-v1',legacyWarriorOrdinaryDrill:true,newTrainingExtensionsShipping:false,filmPlaybackImplemented:false,automaticCrossVersionSaveMigration:false};
 const files={};for(const f of Object.keys(staged))files[f]=readSafe(runtime,f);
 const templateRoot=root(path.join(__dirname,'../Ports/Godot/next-candidate'));
 const templateSha256={};for(const f of TEMPLATE_NAMES){const b=readSafe(templateRoot,f);templateSha256[f]=sha(b);files[f==='export_presets.cfg'?f:'preview/'+f]=b}
 files['project.godot']=projectConfig(saveNamespace);
 for(const f of DATA)files['data/'+f]=readSafe(projection,f);
 for(const [r,f] of Object.entries(DESCRIPTORS))files['data/'+f]=fileSafe(roles.paths[r]);
 files['data/player-mode-contract.json']=Buffer.from(JSON.stringify(mode,null,2)+'\n');
 const dataPins=Object.fromEntries(Object.entries(files).filter(([f])=>f.startsWith('data/')).map(([f,b])=>[f,sha(b)]));
 const rawPins={};
 for(const [f,info] of Object.entries(raw.v.files)){
  const b=readSafe(info.origin==='repo'?repo:vectorRoot,info.sourceRel);eq(fp(b),{bytes:info.bytes,sha256:info.sha256},'exact independently read approved original asset changed');
  assert(!Object.hasOwn(files,f),'unexpected raw package collision');
  files[f]=b;const r=info.row;
  let decoder,extra={};
  if(f.endsWith('.png.bin')){decoder='png';extra={width:r.width,height:r.height,rgbaSha256:r.rgbaSha256}}
  else if(f.endsWith('.svg.bin')){decoder='svg';extra={width:r.width,height:r.height,rgbaSha256:r.rgbaSha256}}
  else if(f.endsWith('.wav.bin')){decoder='wav';extra={signature:r.signature}}
  else if(f.endsWith('.mp3.bin')){decoder='mp3';extra={signature:r.signature}}
  else throw Error('disallowed or film raw package entry');
  rawPins[f]={decoder,bytes:info.bytes,sha256:info.sha256,...extra};
 }
 const pinSource='extends RefCounted\nconst PHASE='+JSON.stringify(PHASE)+'\nconst CAPABILITY_SHA256='+JSON.stringify(capabilityDigest)+'\nconst USER_DIR='+JSON.stringify(saveNamespace)+'\nconst DATA='+JSON.stringify(dataPins)+'\nconst RAW='+JSON.stringify(rawPins)+'\nconst EMBEDDED='+JSON.stringify(roles.proofs.audioDescriptor.embedded)+'\n';
 files['preview/player_data_pins.gd']=Buffer.from(pinSource);
 const expected=sortObject(Object.fromEntries(Object.entries(files).map(([f,b])=>[f,fp(b)])));
 for(const f of Object.keys(expected))rel(f);
 eq(Object.keys(rawPins).length,63);
 const scope={format:'venus-native-next-default-candidate-scope',schemaVersion:2,phase:PHASE,classification:'internal-candidate-only',developmentOnly:true,
  sourceIdentityKind:'local-frozen-overlay',remoteAncestorRef,localSourceIdentitySha256,chain:c,projectionRevision:'road-variant3-v1',defaultOnly:true,optionalModesShipping:false,
  capabilityDigest,modeContractSha256:expected['data/player-mode-contract.json'].sha256,saveNamespace,approvedDefaultJourneySha256:DEFAULT_JOURNEY_PINS,canonicalSourceMediaOracleSha256:CANONICAL_MEDIA_ORACLE_SHA,actualCurrentMediaOracleSha256:roles.proofs.productMedia.sourceOracleSha256.sourceMedia,legacyWarriorOrdinaryDrill:true,newTrainingExtensionsShipping:false,legacyTenRouteKeys:LEGACY,ordinaryCaseIds:caseIds,ordinaryCaseFamilies:ORIGIN_FAMILIES,ordinarySourceOracleSha256:ORIGIN_ORACLE_PINS,
  proofSha256:pins,actualProofInputFilesSha256:pinnedFiles,runtimeClosureSha256:staged,templateSha256:sortObject(templateSha256),developmentPackageToolSha256:toolSha256,rawInventorySha256:raw.sha,
  expectedStageFiles:expected,allowedStagePaths:Object.keys(expected),provenanceReview:PROVENANCE_REVIEW,media:{originalPng:38,sourceDerivedPng:1,sourceDerivedSvg:11,originalRawAudio:13,originalEmbeddedPcm:6},
  localDevelopmentOnly:true,windowsProofPreset:WIN_PRESET,actualWindowsExportVerified:false,nativeExportApproved:false,deliveryApproved:false,filmPlaybackImplemented:false,
  formalReleaseApproved:false,externalShareAllowed:false,publicReleaseApproved:false};
 return {scope,files,expected};
}
function context(o,roles){
 const repo=root(o.repo),runtime=root(o['runtime-root']),projection=root(o.projection),vectorRoot=root(o['vector-root']);
 const c=sourceChain(repo,projection);validateProofs(roles.proofs,c);verifyBindings(roles.proofs,roles.pins);
 const staged=closure(runtime),pinnedFiles=verifyRuntimeProofs(repo,runtime,roles.proofs,staged);
 regenProjection(repo,projection,c);
 const raw=rawInventory(repo,projection,vectorRoot,roles,c,o.python);
 const measured=roles.proofs.productMedia.productMedia.rawPhysicalClosure.files;
 eq(Object.keys(measured).sort(),Object.keys(raw.v.files).sort(),'actual measured media closure differs from independently read approved raw gate');
 for(const [f,r] of Object.entries(raw.v.files)){eq(r.sha256,measured[f].sha256);eq(r.bytes,measured[f].bytes)}
 return {repo,runtime,projection,vectorRoot,roles,c,staged,pinnedFiles,raw};
}
function newOutside(repo,p){const r=path.resolve(p),parent=root(path.dirname(r)),target=path.join(parent,path.basename(r));assert(!under(repo,target),'output must be external to original source checkout');try{fs.lstatSync(target);throw Error('output path already exists')}catch(e){if(e.code!=='ENOENT')throw e}return target}
function parseCli(a,fields){const o={};assert(a.length===fields.length*2,'all exact arguments explicit: '+fields.join(' '));for(let i=0;i<a.length;i+=2){const k=a[i].slice(2);assert(a[i].startsWith('--')&&fields.includes(k)&&!Object.hasOwn(o,k),'unknown/repeated argument');o[k]=a[i+1]}return o}
function inventory(dir){const rows=[];function walk(f){for(const n of fs.readdirSync(path.join(dir,f)).sort()){const x=f?f+'/'+n:n;rel(x);const p=path.join(dir,...x.split('/'));const s=fs.lstatSync(p);assert(!s.isSymbolicLink(),'stage contains symlink');if(s.isDirectory())walk(x);else{assert(s.isFile());rows.push([x,fp(fs.readFileSync(p))])}}}walk('');return sortObject(Object.fromEntries(rows))}
function envFor(dir){const env={...process.env};for(const [k,v] of [['APPDATA','roaming'],['LOCALAPPDATA','local'],['XDG_DATA_HOME','data'],['XDG_CONFIG_HOME','config'],['XDG_CACHE_HOME','cache']]){const p=path.join(dir,v);fs.mkdirSync(p,{recursive:true});env[k]=p}return env}
module.exports={PHASE,GODOT,ROLES,RECORD_NAMES,DEFAULT_JOURNEY_PINS,OPTIONAL_ONLY_PATHS,CANONICAL_MEDIA_ORACLE_SHA,ORIGIN_FAMILIES,ORIGIN_ORACLE_PINS,caseKeys,targetEnding,MARKER,PRESET,WIN_PRESET,PROVENANCE_REVIEW,sha,fp,eq,root,readSafe,fileSafe,pinned,readRoles,evidenceFromIndex,validateProofs,verifyBindings,validateOrdinarySourceProof,validateSourceQa,validateTrainingBoundary,validateSourceHostAcceptance,validateMediaIntegratedQa,closure,modeGuard,context,outputPlan,newOutside,parseCli,inventory,safeRun,envFor};
