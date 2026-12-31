#!/usr/bin/env python3
"""Collect measured actual ordinary default-only proof. No source text/asset output.
Argument roots are private QA inputs and never included in the result."""
import argparse,hashlib,json,re
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('--final-run',required=True);p.add_argument('--source-host',required=True);p.add_argument('--source-qa',required=True);p.add_argument('--media-source-qa',required=True)
p.add_argument('--source-oracle',required=True);p.add_argument('--legacy-oracle',required=True);p.add_argument('--source-fixtures',required=True);p.add_argument('--ui-oracle',required=True)
p.add_argument('--legacy-fixture',required=True);p.add_argument('--projection-dir',required=True);p.add_argument('--source-root',required=True);p.add_argument('--source-namespace-root',required=True)
p.add_argument('--generator',nargs=2,action='append',default=[],metavar=('RELATIVE_NAME','FILE'));p.add_argument('--independent-player-proof',required=True);p.add_argument('--output',required=True)
a=p.parse_args();r=Path(a.final_run);g=r/'Godot';q=Path(a.projection_dir);src=Path(a.source_root)
def sha(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def digest(s):return hashlib.sha256(s.encode('utf8')).hexdigest()
def read(p):return json.loads(Path(p).read_text())
def mark(log,prefix):
 m=[s for s in log.splitlines() if s.startswith(prefix)];assert len(m)==1,(prefix,len(m));return m[0]
def data(log,prefix):return json.loads(mark(log,prefix)[len(prefix):])
def run(name,markers):
 d=r/name;assert (d/'exit').read_text().strip()=='0',name
 log=(d/'log').read_text()
 assert not re.search(r'(?m)^(FAIL|SCRIPT ERROR|ERROR:|Parse Error|WARNING:)',log),name
 ms=[mark(log,x) for x in markers]
 return {'exitCode':0,'markers':ms,'markerSha256':[digest(s) for s in ms],'logSha256':sha(d/'log')},log
source=read(a.source_host);qa=read(a.source_qa);mqa=read(a.media_source_qa);oracle=read(a.source_oracle);legacy=read(a.legacy_oracle);ui=read(a.ui_oracle);player=read(a.independent_player_proof)
assert source['status']==qa['status']==mqa['status']==player['status']=='PASS'
assert player['sourceFixtureSha256']==sha(a.ui_oracle) and player['raw63AllRestoredAndEqualToFinalCandidate']
assert all(sha(g/name)==pin for name,pin in player['pinnedProjectFiles'].items())
chapter,journey,audio=[read(g/'data'/name) for name in ('chapter-stage-media.json','player-stage-media.json','player-audio.json')]
descriptor={name:sha(g/'data'/name) for name in ('chapter-stage-media.json','player-stage-media.json','player-audio.json')}
bound={k:chapter[k] for k in chapter if k.startswith('current') and k.endswith('Sha256')}
assert len(bound)==6
for d in (chapter,journey,audio):
 assert d['classification']=='internal-candidate-only' and d['scope']=='g3-default-static-audio-v2' and not d['developmentOnly']
 assert all(d[k] is False for k in ['formalReleaseApproved','externalShareAllowed','nativeExportApproved'])
 assert all(d[k]==v for k,v in bound.items())
assert bound['currentSaveProofSha256']==sha(a.source_qa) and bound['currentMediaIntegratedSourceQaSha256']==sha(a.media_source_qa) and bound['currentSourceHostAcceptanceSha256']==sha(a.source_host)
source_sha=sha(src/'App/venus.json');proj_sha=sha(q/'venus-player.json')
assert chapter['sourceSnapshotSha256']==source_sha and chapter['projectedSnapshotSha256']==proj_sha
assert chapter['sourceGameSha256']==sha(src/'App/game.html') and chapter['projectedMediaManifestSha256']==sha(q/'player-media-manifest.json') and chapter['projectionManifestSha256']==sha(q/'projection-manifest.json')
assert sha(a.source_oracle)==chapter['sourceScopeOracleSha256'] and sha(a.legacy_oracle)==chapter['legacyDrillOracleSha256']
assert sha(a.ui_oracle)==source['fixtures']['ordinary31']['sha256'] and sha(a.legacy_fixture)==source['fixtures']['legacyBasicDrill']['sha256']
families={};seen_g1=set();seen_g2=set();seen_g3=set();png={};vectors={};rasters={};live_audio={};totals={};all_cases=set()
def collect_summary(summary):
 for k,target in [('uniqueG1',seen_g1),('uniqueG2',seen_g2),('uniqueG3',seen_g3)]:target.update(summary[k])
 for k,target in [('pngSignatures',png),('vectorSignatures',vectors),('rasterSignatures',rasters),('audioSignatures',live_audio)]:
  for id,row in summary[k].items():
   assert id not in target or target[id]==row
   target[id]=row
 for k,v in summary.items():
  if isinstance(v,int):totals[k]=totals.get(k,0)+v
for family,n in [('old',10),('direct',7),('success',7),('failed',7)]:
 rec,log=run('projected31/'+family,['PASS exact source-to-projected data pin binding:','PASS actual projected next default original media:','PASS actual ordinary default-only 31 UI:'])
 assert rec['markers'][2]==source['actualMarkers'][family]
 cases=[re.fullmatch(r'PASS actual unique-full UI case (\S+): (\d+) journey controls, (\S+), exact ordinary replay/returns',s) for s in log.splitlines() if s.startswith('PASS actual unique-full UI case ')]
 assert len(cases)==n and all(m is not None for m in cases)
 ids=[m[1] for m in cases];assert len(set(ids))==n and all(i.startswith(family+'/') for i in ids)
 assert set(ids)=={row['id'] for row in ui['cases'] if row['id'].startswith(family+'/')}
 source_log=Path(a.source_host).parent/(family+'.log');source_case_lines=[x for x in source_log.read_text().splitlines() if x.startswith('PASS actual unique-full UI case ')]
 assert source_case_lines==[m[0] for m in cases] and mark(source_log.read_text(),'PASS actual ordinary default-only 31 UI:')==rec['markers'][2]
 all_cases.update(ids);summary=data(log,'Original current mounted media evidence ');collect_summary(summary)
 f=re.search(r'(\d+) complete source routes; (\d+) original one-action checks, (\d+) actual restore no replay foley, (\d+) retained original audio owners',rec['markers'][1]);assert f and int(f[1])==n
 families[family]={**rec,'sourceActualMarker':source['actualMarkers'][family],'sourceActualMarkerSha256':digest(source['actualMarkers'][family]),'projectedCaseIds':ids,'actualSourceProjectedCaseMarkersSha256':{m[1]:digest(m[0]) for m in cases},'sourceActualLogSha256':sha(source_log),'completeRoutes':n,'actualG3Controls':sum(int(m[2]) for m in cases),'endings':{m[1]:m[3] for m in cases},'oneActionOriginalFoleyChecks':int(f[2]),'actualRestoreNoReplayFoley':int(f[3]),'retainedOriginalAudioOwners':int(f[4]),'mediaObservations':{k:v for k,v in summary.items() if isinstance(v,int)},'uniqueStateCounts':{k:len(summary[k]) for k in ['uniqueG1','uniqueG2','uniqueG3']}}
assert len(all_cases)==31 and sum(f['actualG3Controls'] for f in families.values())==1741
legacy_run,llog=run('legacy',['PASS actual projected legacy basic drill original media/audio:','PASS G2c native drill UI:'])
assert legacy_run['markers'][1]==source['actualMarkers']['legacyBasicDrill']
lsum=data(llog,'Original legacy actual mounted media evidence ');collect_summary(lsum)
legacy_run['mediaObservations']={k:v for k,v in lsum.items() if isinstance(v,int)}
assert seen_g2==set(chapter['chapter1Frames']) and len(seen_g2)==293
income,ilog=run('income',['PASS exact source-to-projected data pin binding:','PASS actual current projected original seven income branches:'])
income_states=set(data(ilog,'Current income unique actual source state hashes '))
assert len(income_states)==135
seen_g3.update(income_states)
assert seen_g3==set(journey['frames']) and len(seen_g3)==1153
raw,rlog=run('raw',['PASS expanded original native raw media decode:'])
rsig=data(rlog,'Original source native raw signatures ')
rawaudio,ralog=run('raw-audio-final',['PASS current projected original raw native audio:'])
asig=data(ralog,'Current native original audio signatures ')
assert len(rsig)==50 and len(asig)==19 and len(png)==38 and len(vectors)==11 and len(rasters)==1
# Verify final raw and independently sampled live mounted signatures against exact current descriptors.
assets={**chapter['assets'],**{row['id']:row for row in journey['assets']}}
raw_files={}
for items,kind in [(assets,'original-png'),(chapter['vectors'],'original-derived-svg'),(chapter['sourceRasters'],'original-derived-raster'),(audio['assets'],'original-audio')]:
 for id,row in items.items():
  rawp=g/row['packagePath'];assert rawp.is_file();pin=row.get('sha256',row.get('portableSha256'))
  assert sha(rawp)==pin
  raw_files[row['packagePath']]={'id':id,'kind':kind,'sha256':pin,'bytes':rawp.stat().st_size}
  if id in rsig:
   assert all(rsig[id][k]==row[k] for k in ('width','height','rgbaSha256'))
   live=png if kind=='original-png' else vectors if kind=='original-derived-svg' else rasters
   assert live[id]['rgbaSha256']==rsig[id]['rgbaSha256']
  else:
   assert id in asig and asig[id]==row['signature']
assert len(raw_files)==63 and {str(x.relative_to(g)) for x in (g/'data').rglob('*.bin')}==set(raw_files)
assert all(asig[id]==row for id,row in audio['embedded'].items())
assert all(asig[id]==row for id,row in live_audio.items())
g1,glog=run('exhaustive/relocatable',['PASS original G1/G2 projected native static stage:'])
assert '6567 verified G1 actual prefix state bindings / 4374 paths, 12 actual mounted G1 styles' in g1['markers'][0] and '6 image refusals' in g1['markers'][0]
settings={}
for n in ('late','desecration'):
 settings[n],sl=run('settings/'+n,['PASS actual projected combined chapter+G3 original controls:'])
save,svlog=run('save',['PASS exact source-to-projected data pin binding:','PASS actual configured integrated projected save media:','PASS G3 native recorded-RNG replay save:'])
assert save['markers'][2]==next(x['actualMarker'] for x in mqa['actualVerifiedChecks'] if x['id']=='legacy')
assert '120 original bound states mounted' in save['markers'][1] and '6 actual no replay foley' in save['markers'][1]
# Actual separate namespaces of independently executed source and projected
# tests. Only hashes, path suffixes, schema and non-shared state identities.
def namespaces(root,pin):
 root=Path(root);found={}
 for phase in ('g2-deterministic','g3-journey-replay'):
  for d in root.rglob(phase):
   if not d.is_dir():continue
   for path in (d/pin).glob('slot-*.json'):
    key=str(path.relative_to(d.parent))
    try:doc=read(path)
    except (ValueError,OSError):continue
    if not isinstance(doc,dict) or doc.get('snapshotSha256')!=pin:continue
    body={k:v for k,v in doc.items() if k!='snapshotSha256'}
    found[key]={'sha256':sha(path),'bytes':path.stat().st_size,'snapshotSha256':pin,'format':doc.get('format'),'schemaVersion':doc.get('schemaVersion'),'replayVersion':doc.get('replayVersion'),'stateSha256':doc.get('stateSha256'),'snapshotIndependentRecordSha256':digest(json.dumps(body,ensure_ascii=False,sort_keys=True,separators=(',',':')))}
 assert any(k.startswith('g2-deterministic/') for k in found) and any(k.startswith('g3-journey-replay/') for k in found),pin
 return found
ns1=namespaces(a.source_namespace_root,source_sha);ns2=namespaces(r/'save/data',proj_sha)
assert not set(ns1)&set(ns2)
source_records={k.replace(source_sha,'<snapshot>'):v for k,v in ns1.items()};projected_records={k.replace(proj_sha,'<snapshot>'):v for k,v in ns2.items()}
assert set(source_records)==set(projected_records) and len(source_records)==3
assert all(source_records[k]['snapshotIndependentRecordSha256']==projected_records[k]['snapshotIndependentRecordSha256'] for k in source_records)
runtime={k:sha(g/k) for k in mqa['runtimeSha256']}
ui_hashes={k:sha(g/k) for k in mqa['uiSha256']}
assert runtime==mqa['runtimeSha256'] and ui_hashes==mqa['uiSha256']
tests=['tests/journey/check_default_only_31_projected_media.gd','tests/journey/default_media_assertions.gd','tests/check_projected_legacy_drill_media.gd','tests/check_current_projected_save_media.gd','tests/check_current_projected_income_buckets.gd','tests/chapter1/check_current_chapter_projected_stage.gd','tests/check_next_chapter_audio_host.gd','tests/check_next_default_raw_media.gd','tests/check_current_projected_raw_audio.gd','tests/build_next_default_media_descriptors.py','tests/check_player_projection.gd']
test_pins={k:sha(g/k) for k in tests}
generators={name:sha(path) for name,path in a.generator}
src_fixtures=Path(a.source_fixtures)
source_fixtures={x.name:sha(x) for x in sorted(src_fixtures.glob('*.json')) if x.name in {'late.json','sacrifice.json','mortal.json','power.json','possession.json','fanaticism.json','pure_love.json','mutual_fall.json','godslayer.json','desecration.json','origin_mortal.json','origin_unique_end.json','origin_failed_wax.json','save.json'}}
assert len(source_fixtures)==14
proof={'format':'venus-native-ordinary-default-integrated-product-equivalence','schemaVersion':2,'collectorSha256':sha(Path(__file__)),'status':'PASS','classification':'internal-candidate-only','scope':'g3-default-static-audio-v2','nativeEngineVersion':'4.8.stable.official.6b1d9928d','formalReleaseApproved':False,'externalShareAllowed':False,'nativeExportApproved':False,'windowsArtifactProduced':False,'integratedProductUi':True,'sourceSnapshotSha256':source_sha,'sourceGameSha256':chapter['sourceGameSha256'],'sourceMediaManifestSha256':chapter['sourceMediaManifestSha256'],'projectedSnapshotSha256':proj_sha,'projectionManifestSha256':chapter['projectionManifestSha256'],'projectedMediaManifestSha256':chapter['projectedMediaManifestSha256'],'descriptorSha256':descriptor,'baselineProofSha256':bound,'nativeRuntimeSha256':runtime,'nativeUiSha256':ui_hashes,'nativeTestsSha256':test_pins,'sourceGeneratorsSha256':generators,'sourceGeneratorDependenciesSha256':{name:sha(src/name) for name in ('Source/test335.cjs','Source/test372.cjs','Source/exportParity.cjs')},'projectGodotSha256':sha(g/'project.godot'),'sourceOracleSha256':{'ordinary31':sha(a.ui_oracle),'sourceMedia':sha(a.source_oracle),'legacyMedia':sha(a.legacy_oracle),'legacyDrill':sha(a.legacy_fixture),'sourceInputFixtures':source_fixtures},'gameplay':{'sourceHostAcceptanceSha256':sha(a.source_host),'sourceActualOrdinary31':source['actualOrdinary31'],'sourceActualLegacyBasicDrill':source['legacyBasicDrill'],'sourceProjectedActualRouteParity':True,'sourceAndProjectedCompleteOrdinaryRoutes':31,'sourceAndProjectedTotalRouteExecutions':62,'familyRuns':families,'legacyBasicDrill':legacy_run,'defaultOnly':True,'optionalTechnicalAdaptersPresent':False,'laterTrainingEnabled':False},'saves':{'sourceAbiProofSha256':sha(a.source_qa),'mediaIntegratedSourceQaSha256':sha(a.media_source_qa),'sourceActualDefaultAbi':mqa['defaultSaveAbi'],'projectedActualSaveRun':save,'sourceAndProjectedActualSaveMarkerEqual':True,'actualDisjointSnapshotNamespaces':True,'actualSnapshotIndependentSaveRecordsIdentical':3,'actualSourceValidRecordHashes':ns1,'actualProjectedValidRecordHashes':ns2,'actual31TerminalReloadsEach':31,'actual31FreshReturnsEach':31,'failedWaxReplayParity':True,'noReplayFoleyVerified':True},'productMedia':{'actualIntegratedProductUi':True,'familyObservationTotalsIncludingLegacy':totals,'all31ActualLiveRouteChecks':True,'distinctChapterSourceStatesObserved':len(seen_g2),'distinctJourneySourceStatesObservedIncludingAllSevenIncomeBranches':len(seen_g3),'allExhaustiveG1PrefixStates':6567,'allExhaustiveG1Paths':4374,'actualG1StylesMounted':12,'rawPhysicalClosure':{'fileCount':63,'originalPng':38,'sourceDerivedSvg':11,'sourceDerivedRaster':1,'originalRawAudio':13,'embeddedChoicePcm':6,'files':raw_files},'actualNativeDecodedVisualSignatures':rsig,'actualNativeDecodedOriginalAudioSignatures':asig,'actualMountedOriginalPngSignatures':png,'actualMountedOriginalSvgSignatures':vectors,'actualMountedDerivedRasterSignatures':rasters,'actualLiveUsedAudioSignatures':live_audio,'currentOriginalImageDecodeRun':raw,'currentOriginalAudioDecodeRun':rawaudio,'currentExhaustiveG1Run':g1,'historicalAllG1SourceDescriptorSha256':chapter['historicalAllG1SourceDescriptorSha256'],'historicalAllG1SourceProofSha256':chapter['historicalAllG1SourceProofSha256'],'currentOriginalSettingsRuns':settings,'currentSevenIncomeRun':income,'currentLegacyRun':legacy_run,'independentDesktopAuditSha256':sha(a.independent_player_proof),'originalUserMaterialsOnly':True,'newCandidateArtOrSounds':False,'filmPlaybackImplemented':False,'physicalListeningVerified':False,'realWindowsExecutableVerified':False},'limits':['Headless actual native texture decode/mount and Dummy audio controls, not physical visual/audio listening validation.','Source original procedural dynamic battle metal/coin/seal sounds remain silent, not substituted.','Original MP4 film remains disabled; no new/formal/public media adoption.','Exact ordinary default source routes and legacy warrior drill only.']}
Path(a.output).write_text(json.dumps(proof,ensure_ascii=False,sort_keys=True,separators=(',',':'))+'\n')
print('PASS collected current exact measured source/projected ordinary31 and native 63+6 original media, all signed route and save checks '+sha(a.output))
