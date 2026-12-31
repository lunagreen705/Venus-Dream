#!/usr/bin/env python3
"""Pure metadata builder for exact private next default-only source closure.
Validated native RGBA records and local raw original bytes only; no assets generated.
Explicit --development or three independently verified current proof files.
No authentication/security claim from deterministic digests alone.
"""
import argparse,base64,hashlib,json,pathlib,re,sys,wave
from PIL import Image
P=pathlib.Path
def sha(x):return hashlib.sha256(x).hexdigest()
def file_sha(x):return sha(P(x).read_bytes())
def read(x):return json.loads(P(x).read_text())
def canon(x):return json.dumps(x,sort_keys=True,separators=(',',':'),ensure_ascii=False).encode()
def write(path,x):P(path).write_bytes(canon(x)+b'\n')
parser=argparse.ArgumentParser()
parser.add_argument('--source-root',required=True);parser.add_argument('--oracle',required=True);parser.add_argument('--legacy-oracle',required=True);parser.add_argument('--native-signatures',required=True)
parser.add_argument('--projected',required=True);parser.add_argument('--sidecar',required=True);parser.add_argument('--data-dir',required=True)
parser.add_argument('--historical-chapter',required=True);parser.add_argument('--historical-g3',required=True);parser.add_argument('--historical-audio',required=True)
parser.add_argument('--runtime-dir',required=True);parser.add_argument('--independent-extra-audit',required=True)
mode=parser.add_mutually_exclusive_group(required=True);mode.add_argument('--development',action='store_true');mode.add_argument('--current-proofs',nargs=3,metavar=('CORE','ROUTES','SAVE'))
parser.add_argument('--current-supplemental',nargs=3,metavar=('MEDIA_SOURCE_QA','TRAINING_QA','SOURCE_HOST'))
a=parser.parse_args()
assert bool(a.current_proofs)==bool(a.current_supplemental)
src=P(a.source_root);out=P(a.data_dir);runtime=P(a.runtime_dir)
source=read(src/'App/venus.json');proj=read(a.projected);side=read(a.sidecar);oracle=read(a.oracle);legacy=read(a.legacy_oracle);sig=read(a.native_signatures);oldc=read(a.historical_chapter);oldg=read(a.historical_g3);olda=read(a.historical_audio);audit=read(a.independent_extra_audit)
stamp=proj['presentation']['playerProjection']
assert oracle['format']=='venus-next-default-original-media-source-reference' and oracle['source']['snapshotSha256']==file_sha(src/'App/venus.json')==stamp['sourceSnapshotSha256'] and oracle['source']['gameSha256']==file_sha(src/'App/game.html')==stamp['sourceGameSha256']
assert oracle['counts']=={'cases':32,'g1Unique':13,'g2Unique':206,'g2Supported':206,'g3Unique':1153,'g3Supported':1153,'originalPng':37,'derivedSvg':11}
assert side['projectedSnapshotSha256']==file_sha(a.projected) and side['sourceSnapshotSha256']==stamp['sourceSnapshotSha256'] and side['sourceGameSha256']==stamp['sourceGameSha256'] and side['projectedMediaManifestSha256']==stamp['projectedMediaManifestSha256'] and stamp['projectionRevision']=='road-variant3-v1'
assert all(stamp[k] is False and side[k] is False for k in ['formalReleaseApproved','externalShareAllowed','nativeExportApproved'])
assert source['project']['media']['cues']==proj['project']['media']['cues'] and source['presentation']['choices']==proj['presentation']['choices']
assets={x['id']:x for x in proj['presentation']['mediaManifest']['assets']}
assert len(assets)==117 and not any(x['usage']=='author-reference' for x in assets.values())
assert legacy['format']=='venus-original-legacy-warrior-drill-media-source-reference' and legacy['source']==oracle['source'] and legacy['counts']=={'cases':18,'g1Unique':24,'g2Unique':90,'g2Supported':90,'g3Unique':0,'g3Supported':0,'originalPng':6,'derivedSvg':6}
proc=legacy['procedural']['drill'];assert proc['privateCandidateEligible'] and proc['sourceDerivedOnly'] and not proc['formalReleaseApproved'] and not proc['externalShareAllowed']
all_assets=dict(oracle['assets']);all_vectors=dict(oracle['vectors']);all_chapter=dict(oracle['chapterFrames']);all_contexts=dict(oracle['sourceAudioContexts'])
for dest,part in [(all_assets,legacy['assets']),(all_vectors,legacy['vectors']),(all_chapter,legacy['chapterFrames']),(all_contexts,legacy['sourceAudioContexts'])]:
 for k,v in part.items():
  assert k not in dest or dest[k]==v
  dest[k]=v
assert set(all_assets)|set(all_vectors)|{proc['id']}==set(sig) and len(sig)==50
cframes={k:{x:y for x,y in v.items() if x!='sourceStageMarkupSha256'} for k,v in all_chapter.items() if v['phase']=='chapter1'}
jframes={k:{x:y for x,y in v.items() if x!='unported'} for k,v in oracle['journeyFrames'].items()}
assert all(not v['unported'] for v in oracle['journeyFrames'].values())
assert all(not v['unported'] or v['node']=='hub' and v['unported']==['source-city-map-not-a-story-stage'] for v in cframes.values())
assert all(cframes[k]==v for k,v in oldc['chapter1Frames'].items()) and all(jframes[k]==v for k,v in oldg['frames'].items())
cids={i['background']['id'] for i in cframes.values() if i['background']}|{p['id'] for i in cframes.values() for p in i['portraits'] if not p.get('sourceDerivedOnly',False)}
for k,row in all_chapter.items():
 if row['phase']=='prologue':
  assert oldc['g1StateBindings'][k]==row['node']
  assert {x:y for x,y in row.items() if x not in ['stateSha256','sourceStageMarkupSha256']}==oldc['g1Styles'][row['node']]
cids|=set(oldc['assets']);assert cids==set(oldc['assets'])|{'p031','p032','p052'} and len(cids)==12
jids={id for v in jframes.values() for id in [v['backgroundId'],v['portraitId']] if id};assert jids=={row['id'] for row in oldg['assets']}|{'p125','p068'} and len(jids)==28
assert cids|jids==set(all_assets) and len(cids|jids)==38 and len(cframes)==293
png={}
for id,row in all_assets.items():
 p=src/row['path'];raw=p.read_bytes();stage=out/'media'/f'{id}.png.bin';native=sig[id];m=assets[id]
 assert stage.read_bytes()==raw and sha(raw)==row['sha256']==native['sourceSha256']==m['sha256'] and hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()==row['gitBlobSha1']==m['gitBlobSha1'] and len(raw)==row['bytes']==m['bytes']
 assert m['usage']=='runtime-existing' and m['privatePlayerEligible'] is True and m['formalApproval']=='not-recorded' and m['rightsStatus']=='needs-review'
 im=Image.open(p).convert('RGBA');assert im.size==(native['width'],native['height']) and sha(im.tobytes())==native['rgbaSha256']
 png[id]={k:m[k] for k in ['id','kind','bytes','gitBlobSha1','sha256','usage']}|{'sourcePath':row['path'],'packagePath':f'data/media/{id}.png.bin',**{k:native[k] for k in ['width','height','rgbaSha256']}}
vec={}
for id,row in all_vectors.items():
 raw=(out/'chapter-vectors'/f'{id}.svg.bin').read_bytes();native=sig[id]
 assert sha(raw)==row['portableSha256']==native['portableSha256'] and row['sourceMarkupSha256']==native['sourceMarkupSha256']
 opening=raw.decode('utf8').split('>',1)[0];align=re.search(r'preserveAspectRatio="([^"]+)"',opening)
 vec[id]={k:row[k] for k in ['id','sourceMarkupSha256','portableSha256','viewBox','role']}|{'packagePath':f'data/chapter-vectors/{id}.svg.bin','preserveAspectRatio':align.group(1) if align else 'xMidYMid meet',**{k:native[k] for k in ['width','height','rgbaSha256']}}
for id in ['p031','p032','p068','p125','svg_b77e0f6f7483dd48135b2938bf76ded72e72ec0d715a35dff6fcd8c0ff343cef']:
 row=audit['sourceRows'][id];actual=sig[id]
 assert row['width']==actual['width'] and row['height']==actual['height'] and row['rgbaSha256']==actual['rgbaSha256']
assert set(vec)==set(oldc['vectors'])|{'svg_b77e0f6f7483dd48135b2938bf76ded72e72ec0d715a35dff6fcd8c0ff343cef'}
ras_id=proc['id'];ras_sig=sig[ras_id];ras_raw=(out/'chapter-rasters'/(ras_id+'.png.bin')).read_bytes()
assert sha(ras_raw)==proc['technicalPngSha256']==ras_sig['sourceDerivedPngSha256'] and proc['sourceDrawFunctionSha256']==ras_sig['sourceDrawFunctionSha256'] and proc['originalSourceRgbaSha256']==ras_sig['rgbaSha256'] and ras_sig['width']==40 and ras_sig['height']==64
ri=Image.open(out/'chapter-rasters'/(ras_id+'.png.bin')).convert('RGBA');assert ri.size==(40,64) and sha(ri.tobytes())==ras_sig['rgbaSha256']
ras={ras_id:{'id':ras_id,'kind':'source-derived-raster','sourceDerivedOnly':True,'privateCandidateEligible':True,'formalReleaseApproved':False,'externalShareAllowed':False,'sourceDrawFunctionSha256':proc['sourceDrawFunctionSha256'],'sha256':proc['technicalPngSha256'],'rgbaSha256':ras_sig['rgbaSha256'],'width':40,'height':64,'bytes':len(ras_raw),'packagePath':'data/chapter-rasters/'+ras_id+'.png.bin','sourceDerivation':'actual original JS drawSprite(trialSprite) Canvas2D source; two exact rerenders'}}
ctx=all_contexts
assert all(not ctx[k]['sourceStagePresent'] and not ctx[k]['naturalBed'] and not ctx[k]['sourceFilmId'] for k in jframes)
assert all(ctx[k]['phase']=='chapter1' for k in cframes)
common={'schemaVersion':2,'scope':'g3-default-static-audio-v2','classification':'internal-candidate-only','developmentOnly':a.development,'formalReleaseApproved':False,'externalShareAllowed':False,'nativeExportApproved':False,
 'sourceScopeCases':32,'legacyDrillCases':18,'legacyDrillUniqueStates':90,'legacyDrillOracleSha256':file_sha(a.legacy_oracle),'sourceScopeOracleSha256':file_sha(a.oracle),'sourceScopeOracleInputPinsSha256':sha(canon(oracle['inputPins'])),'projectionManifestSha256':file_sha(a.sidecar),'projectedSnapshotSha256':file_sha(a.projected),
 **{k:stamp[k] for k in ['sourceSnapshotSha256','sourceGameSha256','sourceMediaManifestSha256','sourceInputPinsSha256','projectedMediaManifestSha256','projectionRevision','playerRoadVariantsSha256']}}
if a.current_proofs:
 # Independent baseline role checks. Current source ABI is not a projected
 # live save claim. Actual configured role evidence follows these pins.
 core,route,save=map(read,a.current_proofs)
 mediaqa,training=map(read,a.current_supplemental[:2])
 hist={oldg[k] for k in ['coreProofSha256','routeProofSha256','saveProofSha256']}
 def same_source(doc):
  assert doc['source']['snapshotSha256']==stamp['sourceSnapshotSha256']
  assert doc['source']['gameSha256']==stamp['sourceGameSha256']
  ident=doc['projectionIdentity']
  assert ident['dataIdentityVerified'] and not ident['projectedRouteReplayIncluded']
  assert ident['snapshotSha256']==file_sha(a.projected) and ident['projectionManifestSha256']==file_sha(a.sidecar)
 def runtime_pins(pins):
  for name,pin in pins.items():
   assert file_sha(runtime.parent/name)==pin, name
 assert core['format']=='venus-native-projection-equivalence' and core['status']=='PASS' and core['g1']['paths']==4374 and core['g1']['prefixStates']==6567 and core['verifiedRuntimeMedia']==117
 for doc in (core,route):
  assert doc['sourceSnapshotSha256']==stamp['sourceSnapshotSha256'] and doc['projectedSnapshotSha256']==file_sha(a.projected)
 runtime_pins(core['nativeRuntimeSha256'])
 assert route['format']=='venus-native-ordinary-production-source-parity' and route['ordinarySourceRouteCountPerSnapshot']==31 and route['totalNativeSourceRoutePasses']==62 and not route['technicalAdaptersPresent'] and not route['technicalConstructorsPresent'] and not route['modeActivationIdsPresent'] and route['defaultOriginIdentity']=='default' and not route['partialOnly']
 for name,pin in route['ordinaryRuntimeSha256'].items():
  assert file_sha(runtime/'journey'/name)==pin
 assert file_sha(runtime/'journey/save_replay.gd')==route['deployedRegularSaveSha256']
 assert save['format']=='venus-native-ordinary-default-source-qa' and save['status']=='PASS'
 same_source(save);runtime_pins({k:v for k,v in save['runtimeSha256'].items() if k!='runtime/projected_journey_presentation.gd'})
 assert save['defaultSaveAbi']['defaultOnly'] and save['defaultSaveAbi']['g2Untouched'] and not save['defaultSaveAbi']['optionalModeSlotsCreated']
 assert mediaqa['format']=='venus-native-ordinary-media-integrated-source-qa' and mediaqa['status']=='PASS'
 same_source(mediaqa);runtime_pins(mediaqa['runtimeSha256']);runtime_pins(mediaqa['uiSha256'])
 assert mediaqa['canonicalSourceQaSha256']==file_sha(a.current_proofs[2]) and mediaqa['trainingBoundaryQaSha256']==file_sha(a.current_supplemental[1]) and mediaqa['canonicalSourceReducerUnchanged'] and len(mediaqa['actualVerifiedChecks'])==4
 assert training['status']=='PASS'
 host=read(a.current_supplemental[2])
 assert host['format']=='venus-native-ordinary-source-host-acceptance' and host['status']=='PASS' and host['originalAcceptanceSha256']=='52365ebe3efd84ae3a7d4ec8dd8465a46652a755703cf2adf27eddbc086db813'
 assert host['engineSha256']==file_sha(runtime/'chapter1/engine.gd')
 names=['currentCoreProofSha256','currentRoutesProofSha256','currentSaveProofSha256','currentMediaIntegratedSourceQaSha256','currentTrainingBoundaryQaSha256','currentSourceHostAcceptanceSha256']
 for key,p in zip(names,a.current_proofs+a.current_supplemental):
  d=file_sha(p);assert d not in hist
  common[key]=d
 common['currentSaveProofClassification']='source-default-abi-only'
chapter=common|{'format':'venus-private-projected-chapter-stage','historicalAllG1SourceDescriptorSha256':oldc['sourceChapterDescriptorSha256'],'historicalAllG1SourceProofSha256':oldc['sourceChapterProofSha256'],
 'projectedStageAdapterSha256':file_sha(runtime/'projected_chapter_stage.gd'),'g1Paths':4374,'g1PrefixStates':6567,'g1Styles':oldc['g1Styles'],'g1StateBindings':oldc['g1StateBindings'],
 'chapter1Frames':cframes,'sourceAudioContexts':{k:ctx[k] for k in cframes},'assets':{k:png[k] for k in cids},'vectors':vec,'sourceRasters':ras,
 'supportedScope':'approved 31 ordinary default source paths plus old save income probes and legacy basic drill 18 contexts; all original G1 prefix styles; original hub map no story stage'}
journey=common|{'format':'venus-g3-private-projected-media-bundle','historicalDeliveredStageDescriptorSha256':file_sha(a.historical_g3),'stageAdapterSha256':file_sha(runtime/'projected_journey_presentation.gd'),
 'frames':jframes,'assets':[png[k] for k in sorted(jids)],'sourceAudioContexts':{k:ctx[k] for k in jframes},'supportedScope':'approved 31 default source routes and exact original old save income/failed-wax probes'}
audio=common|{'format':'venus-private-projected-original-audio','sourceOriginalAudioProofSha256':olda['sourceOriginalAudioProofSha256'],'sourceCueMapSha256':olda['sourceCueMapSha256'],'sourceEmbeddedChoiceBankSha256':olda['sourceEmbeddedChoiceBankSha256'],'projectedAudioAdapterSha256':file_sha(runtime/'projected_original_audio.gd'),'filmPlaybackImplemented':False,'userOriginalMaterialOnly':True,'assets':olda['assets'],'embedded':olda['embedded']}
for id,row in audio['assets'].items():
 raw=(src/row['sourcePath']).read_bytes();assert (out.parent/row['packagePath']).read_bytes()==raw and sha(raw)==row['sha256'] and hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()==row['gitBlobSha1']
 if id!='a_horizon':
  with wave.open(str(src/row['sourcePath']),'rb') as wav: assert wav.getframerate()==row['signature']['sampleRate'] and wav.getnchannels()==1 and wav.getsampwidth()==2 and sha(wav.readframes(wav.getnframes()))==row['signature']['pcmSha256']
for id,row in audio['embedded'].items():
 voice,index=id.split(':');raw=base64.b64decode(proj['presentation']['choices'][voice][int(index)],validate=True);assert len(raw)==6480 and sha(raw)==row['pcmSha256']
assert len(audio['assets'])==13 and len(audio['embedded'])==6
for name,v in [('chapter-stage-media.json',chapter),('player-stage-media.json',journey),('player-audio.json',audio)]:
 write(out/name,v);print(name,file_sha(out/name),'developmentOnly='+str(a.development))
