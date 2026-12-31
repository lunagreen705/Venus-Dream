'use strict';
// Shared-media contract; default is strict. The explicit local audit exception does not
// approve or package anything and applies only to the pinned historical film.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const rootDefault=path.resolve(__dirname,'..');
const read=(root,p)=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const sorted=x=>[...new Set(x)].sort();
const sha=(alg,b)=>crypto.createHash(alg).update(b).digest('hex');
const hex=(v,n)=>typeof v==='string'&&new RegExp('^[a-f0-9]{'+n+'}$').test(v);
const a1={
 bg_mine:'0c88646216ec5a6461d271f3dd7e69abf8aabcde',
 bg_canal:'58e6378e4a02bd89fc46fe6330d3ef555b29b856',
 fx_mine:'cc350e135d33303a7e92ccd6da7482bf1af15990',
 fx_canal:'636126146eba1e842e1f70c5792189d74174feef'
};
const film={id:'a_dreamfilm',sha:'eb80b6ed743d931c2005d1bc62dc434281c5176a',path:'Assets/Video/a_dreamfilm.mp4'};
const legacy=['atlas','sprites','lily','nun010','boy011','bread011'];
const loops=['room','air','street','river','book','yard','mine','canal'];
const shorts=['tap','back','paper','walk','touch1','touch2'];
function expected(root){
 const j=read(root,'Content/story/journey.json');
 const pr=read(root,'Content/characters/portraits.json');
 const project=read(root,'Project/project.json');
 const portraitIds=rows=>sorted(rows.flatMap(x=>(x[4].length?x[4]:[['','']]).map(([,ext])=>'p'+x[0]+ext)));
 const allPortraits=portraitIds(pr),chapterPortraits=portraitIds(pr.filter(x=>x[1]));
 const runtimeArt=new Set([...j.art,...chapterPortraits,...legacy]);
 const allArt=sorted([...allPortraits,...runtimeArt]);
 const expectedPaths=new Map(allArt.map(id=>[id,{path:'Assets/Art/'+id+'.png',kind:id.startsWith('bg_')?'background':id==='atlas'?'atlas':id==='sprites'?'sprite-sheet':'portrait',runtime:runtimeArt.has(id)}]));
 const audioKeys=Object.fromEntries([...loops,...shorts].map(k=>[k,'fx_'+k]));
 for(const [key,id] of Object.entries(audioKeys)){
  assert(!expectedPaths.has(id),'duplicate audio ID '+id);
  expectedPaths.set(id,{path:'Assets/Audio/'+id+'.wav',kind:loops.includes(key)?'ambience':'foley',runtime:true,audioKey:key});
 }
 const projectAssets=new Map();
 for(const a of project.media.assets){
  assert(!projectAssets.has(a.id)&&!expectedPaths.has(a.id),'duplicate project asset ID '+a.id);
  const folder={cg:'Images',bgm:'Audio',film:'Video'}[a.kind];
  assert(folder,'unsupported project asset kind '+a.kind);
  projectAssets.set(a.id,a);
  expectedPaths.set(a.id,{path:'Assets/'+folder+'/'+a.file,kind:a.kind,runtime:true,meta:a});
 }
 const cueAssetIds={};
 for(const [key,c] of Object.entries(project.media.cues)){
  const ids=sorted([...['background','cg','film'].map(k=>c[k]),...Object.values(c.tracks||{}).map(x=>x.id)].filter(Boolean));
  for(const id of ids)assert(projectAssets.has(id),'unknown cue media '+key+'/'+id);
  if(ids.length)cueAssetIds[key]=ids;
 }
 return {project,expectedPaths,references:{journeyArt:j.art,backgrounds:Object.fromEntries(Object.keys(j.backgrounds).map(k=>[k,'bg_'+k])),chapterPortraits,allPortraits,legacyArt:legacy,audioKeys,projectAssetIds:sorted(projectAssets.keys()),cueAssetIds}};
}
function structure(data,spec){
 assert.equal(data.schemaVersion,1);
 assert.equal(data.scope,'private-development-candidate');
 assert.equal(data.policy.formalReleaseApproved,false);
 assert.equal(data.policy.publicReleaseApproved,false);
 assert.deepEqual(data.references,spec.references);
 assert(Array.isArray(data.assets));
 const byId=new Map(),paths=new Set();
 for(const a of data.assets){
  assert.match(a.id,/^[a-zA-Z0-9_]+$/);
  assert(!byId.has(a.id),'duplicate media ID '+a.id);
  assert(!paths.has(a.path),'duplicate media path '+a.path);
  assert.match(a.path,/^Assets\/(?:Art|Audio|Images|Video)\/[A-Za-z0-9_]+\.(?:png|wav|mp3|mp4)$/);
  assert.equal(path.posix.basename(a.path,path.posix.extname(a.path)),a.id);
  const e=spec.expectedPaths.get(a.id);
  assert(e,'unregistered media ID '+a.id);
  assert.equal(a.path,e.path,a.id+' path differs from source');
  assert.equal(a.kind,e.kind,a.id+' kind differs from source');
  if(e.audioKey)assert.equal(a.audioKey,e.audioKey);
  const pending=Object.hasOwn(a1,a.id);
  const usage=pending?'runtime-candidate':e.runtime?'runtime-existing':'author-reference';
  assert.equal(a.usage,usage,a.id+' runtime status');
  assert.equal(a.privatePlayerEligible,usage==='runtime-existing',a.id+' player allowlist');
  assert.equal(a.formalApproval,'not-recorded',a.id+' formal approval');
  assert.equal(a.rightsStatus,'needs-review',a.id+' rights status');
  assert(hex(a.gitBlobSha1,40),a.id+' invalid Git object hash');
  assert(hex(a.sourceRef,40)&&a.provenanceRef==='Guide/素材來源.txt',a.id+' provenance missing');
  if(pending){
   assert.equal(a.gitBlobSha1,a1[a.id],a.id+' A1 original bytes');
   assert.equal(a.sourceRef,'020141ae5117401919430566afcc0ce6aff83705');
  }
  assert(Number.isSafeInteger(a.bytes)&&a.bytes>0,a.id+' invalid bytes');
  if(e.meta){
   assert.equal(a.declaredSha256,e.meta.hash,a.id+' metadata SHA');
   assert.equal(a.bytes,e.meta.bytes,a.id+' metadata bytes');
  } else assert.equal(a.declaredSha256,null,a.id+' unknown declaration');
  if(a.integrity==='verified-local')assert(hex(a.sha256,64),a.id+' SHA256 missing');
  else {
   assert.equal(a.id,film.id,'only the historical film was unavailable locally');
   assert.equal(a.path,film.path);
   assert.equal(a.gitBlobSha1,film.sha);
   assert.equal(a.integrity,'declared-only');
   assert.equal(a.sha256,null,'declared-only must not claim a measured SHA');
   assert(hex(a.declaredSha256,64),a.id+' missing declared SHA');
  }
  byId.set(a.id,a);paths.add(a.path);
 }
 assert.deepEqual(sorted(byId.keys()),sorted(spec.expectedPaths.keys()),'unregistered or omitted required asset');
 return byId;
}
function verifyBytes(data,root,allowMissingLocal){
 let verified=0;const unavailable=[];
 for(const a of data.assets){
  const file=path.join(root,a.path);
  if(!fs.existsSync(file)){
   if(allowMissingLocal&&a.id===film.id&&a.integrity==='declared-only'){unavailable.push(a.path);continue}
   throw Error('missing media bytes '+a.path);
  }
  const rel=path.relative(fs.realpathSync(root),fs.realpathSync(file));
  assert(!rel.startsWith('..'+path.sep)&&rel!=='..'&&!path.isAbsolute(rel),'media path escapes root');
  const b=fs.readFileSync(file);
  assert.equal(b.length,a.bytes,a.id+' incorrect asset size');
  assert.equal(sha('sha1',Buffer.concat([Buffer.from('blob '+b.length+'\0'),b])),a.gitBlobSha1,a.id+' Git blob mismatch');
  const actual=sha('sha256',b);
  if(a.sha256!==null)assert.equal(actual,a.sha256,a.id+' SHA256 mismatch');
  if(a.declaredSha256!==null)assert.equal(actual,a.declaredSha256,a.id+' declared SHA256 mismatch');
  if(a.path.endsWith('.png')){
   assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
   assert.deepEqual(a.image,{width:b.readUInt32BE(16),height:b.readUInt32BE(20),colorType:b[25]},a.id+' PNG metadata');
  }
  if(a.path.endsWith('.wav')){
   assert.equal(b.toString('ascii',0,4),'RIFF');
   assert.equal(b.toString('ascii',8,16),'WAVEfmt ');
   assert.equal(b.readUInt16LE(20),1);
   assert.equal(b.toString('ascii',36,40),'data');
   const ch=b.readUInt16LE(22),bits=b.readUInt16LE(34),rate=b.readUInt32LE(24),len=b.readUInt32LE(40);
   assert.equal(len,b.length-44);
   assert.deepEqual(a.audio,{sampleRate:rate,frames:len/(ch*bits/8),channels:ch,bitsPerSample:bits,loop:loops.includes(a.audioKey)},a.id+' WAV metadata');
  }
  verified++;
 }
 // Known canonical asset directories have no silent unregistered payload.
 const inventory=new Set(data.assets.map(a=>a.path));
 for(const dir of ['Art','Audio','Images','Video']){
  const folder=path.join(root,'Assets',dir);
  if(!fs.existsSync(folder))continue;
  for(const entry of fs.readdirSync(folder,{withFileTypes:true})){
   if(entry.isFile())assert(inventory.has('Assets/'+dir+'/'+entry.name),'unregistered media file '+dir+'/'+entry.name);
  }
 }
 return {verified,unavailable};
}
function run({root=rootDefault,manifestRoot=root,allowMissingLocal=false}={}){
 const reg=read(manifestRoot,'Content/manifest.json');
 assert.equal(reg.presentation.mediaManifest,'presentation/media-manifest');
 const data=read(manifestRoot,'Content/presentation/media-manifest.json');
 const spec=expected(root),byId=structure(data,spec);
 const result=verifyBytes(data,root,allowMissingLocal);
 // Negative cases: structurally forged ID/path and promotion must fail prior to packaging.
 for(const mutate of [
  m=>m.assets.push(m.assets[0]),
  m=>m.assets[0].path='../outside.png',
  m=>m.assets.find(a=>a.id==='bg_mine').privatePlayerEligible=true,
  m=>m.assets.find(a=>a.usage==='author-reference').usage='runtime-existing',
  m=>m.references.journeyArt.pop()
 ]){
  const bad=structuredClone(data);mutate(bad);assert.throws(()=>structure(bad,spec));
 }
 const {portable360}=require(path.join(root,'Source/portable360.js'));
 if(path.resolve(root)===path.resolve(manifestRoot)){
  const {loadContent}=require(path.join(root,'Source/content360.cjs'));
  const {content,presentation}=loadContent();
  assert.deepEqual(presentation.mediaManifest,data,'registered presentation manifest not loaded');
  const snapshot=portable360(content,spec.project,presentation);
  assert.deepEqual(snapshot.presentation.mediaManifest,data,'manifest not exported');
  assert.equal(snapshot.schemaVersion,1);
 }else{
  // Overlay check, not a build: loader itself is tested with the merged tree.
  const snapshot=portable360({chapter:{edition:{version:'isolated-audit'}}},spec.project,{mediaManifest:data});
  assert.deepEqual(snapshot.presentation.mediaManifest,data);
 }
 const states=Object.fromEntries(['runtime-existing','runtime-candidate','author-reference'].map(k=>[k,[...byId.values()].filter(a=>a.usage===k).length]));
 const msg=JSON.stringify({assets:byId.size,states,...result,formalReleaseApproved:false});
 console.log((result.unavailable.length?'PARTIAL media manifest (local exception; not strict pass) ':'PASS media manifest (strict bytes, reference and approval gates) ')+msg);
 return {states,...result};
}
if(require.main===module){
 const args=process.argv.slice(2),opts={};
 while(args.length){
  const a=args.shift();
  if(a==='--root')opts.root=path.resolve(args.shift());
  else if(a==='--manifest-root')opts.manifestRoot=path.resolve(args.shift());
  else if(a==='--allow-missing-local')opts.allowMissingLocal=true;
  else throw Error('unknown audit argument '+a);
 }
 run(opts);
}
module.exports={run,structure,expected,verifyBytes};

