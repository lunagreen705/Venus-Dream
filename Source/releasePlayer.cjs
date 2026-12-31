'use strict';

// Player-only projection for a pinned private candidate; never replaces the author project
// or the development App/venus.json. Unknown inputs require an explicit review of these pins.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const pins = require('./releaseDataPins.json');
const MAIN = '0c301b81fdd58398904c8e1857e68a4e25607de4';
const A1 = '020141ae5117401919430566afcc0ce6aff83705';
const A1_IDS = new Set(['bg_mine','bg_canal','fx_mine','fx_canal']);
const CONTENT = {
  scenes:'story/scenes', edition:'story/edition', actors:'characters/cast',
  world:'world/city', systems:'rules/systems', chapter:'rules/chapter',
  defaults:'rules/defaults', variants:'story/variants', dialogue:'story/dialogue',
  journey:'story/journey', journeyWriting:'story/journeyWriting', effects:'rules/effects',
  relics:'rules/relics'
};
const PRESENTATION = {
  portraits:'characters/portraits', choices:'presentation/choices',
  album:'presentation/album', vera:'presentation/vera', mediaManifest:'presentation/media-manifest'
};
const AUTHOR = {art:'author/art',canon:'author/canon'};
const LEGACY_ART = ['atlas','sprites','lily','nun010','boy011','bread011'];
const IMAGE_DIR = 'Assets/Art/';
const SHA256 = /^[a-f0-9]{64}$/;
const SHA1 = /^[a-f0-9]{40}$/;
const fail = msg => {throw new Error('Private player release: '+msg)};
const req = (ok,msg) => {if(!ok)fail(msg)};
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const gitBlob = b => crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const clone = x => JSON.parse(JSON.stringify(x));
const same = (a,b,label) => req(JSON.stringify(a)===JSON.stringify(b),label+' changed or contains unexpected fields');
const object = x => x!==null && typeof x==='object' && !Array.isArray(x);
function keys(x, allowed, label, exact=false){
  req(object(x), label+' must be an object');
  req(Object.keys(x).every(k=>allowed.includes(k)), label+' has unknown fields');
  if(exact)req(allowed.every(k=>Object.hasOwn(x,k)), label+' is incomplete');
}
function readFile(root, relative) {
  req(typeof relative==='string'&&relative.length>0&&!relative.includes('\\')&&!path.posix.isAbsolute(relative)
    &&relative.split('/').every(s=>s&&s!=='.'&&s!=='..'), 'unsafe input path');
  const actual = fs.realpathSync(root);
  let current=actual;
  for(const part of relative.split('/')){
    current=path.join(current,part);
    let st;
    try {st=fs.lstatSync(current)} catch {fail('missing input '+relative)}
    req(!st.isSymbolicLink(),'symlink input '+relative);
  }
  req(fs.statSync(current).isFile(),'not a file '+relative);
  return fs.readFileSync(current);
}
function json(root,p){try{return JSON.parse(readFile(root,p).toString('utf8'))}catch(e){if(e.message.startsWith('Private player release:'))throw e;fail('invalid JSON '+p)}}
function groupManifest(g,expected,label){
  keys(g,Object.keys(expected),label,true);
  for(const k of Object.keys(expected))req(g[k]===expected[k],label+' mapping changed: '+k);
}
function verifyDataPins(root){
  const manifest=json(root,'Content/manifest.json');
  keys(manifest,['content','presentation','author'],'content manifest',true);
  groupManifest(manifest.content,CONTENT,'content manifest');
  groupManifest(manifest.presentation,PRESENTATION,'presentation manifest');
  groupManifest(manifest.author,AUTHOR,'author manifest');
  req(pins.schemaVersion===1,'invalid approved data pins');
  const expected=[...Object.values(CONTENT),...Object.values(PRESENTATION),...Object.values(AUTHOR)]
      .map(x=>'Content/'+x+'.json').concat('Project/project.json');
  keys(pins.sha256,expected,'approved data pins',true);
  for(const p of expected){
    req(SHA256.test(pins.sha256[p]),'invalid data hash '+p);
    req(sha256(readFile(root,p))===pins.sha256[p],'unreviewed data change '+p);
  }
  // The live asset manifest is never copied whole into a player package.
  return manifest;
}
function loadPlayer(root){
  const manifest=verifyDataPins(root);
  const modules = require(path.resolve(root,'Source/content360.cjs')).loadContent();
  keys(modules.content,Object.keys(CONTENT),'loaded runtime content',true);
  keys(modules.presentation,Object.keys(PRESENTATION),'loaded presentation',true);
  const raw=(group,k)=>json(root,'Content/'+manifest[group][k]+'.json');
  // Check the compiler's only intended author-index derivations by allowlisted fields.
  const canon=raw('author','canon');
  const expectedJourney=raw('content','journey');
  expectedJourney.routes=canon.endings.map(({id,name,tag,companions})=>({id,name:name.split('. ')[1].split('(')[0],tag,companions}));
  expectedJourney.bosses=canon.bosses.map(({name,hp,poise})=>({name:name.split('（')[0],hp,poise}));
  for(const k of Object.keys(CONTENT))same(modules.content[k], k==='journey'?expectedJourney:raw('content',k),'runtime data '+k);
  for(const k of Object.keys(PRESENTATION))same(modules.presentation[k],raw('presentation',k),'presentation '+k);
  return {...modules, project:json(root,'Project/project.json')};
}
function publicProject(project){
  keys(project,['format','id','title','actors','patches','events','zones','shops','wares','foes','careers','memories','media','theatre','rules337','journeyPatches'],'project');
  req(project.format==='venus-studio-2'&&typeof project.id==='string'&&/^[A-Za-z0-9_-]+$/.test(project.id),'bad project identity');
  const p=clone(project);
  keys(p.media,['version','assets','cues'],'media',true);
  req(p.media.version===3&&Array.isArray(p.media.assets)&&object(p.media.cues),'bad media sheet');
  const ids=new Set();
  p.media.assets=p.media.assets.map(a=>{
    keys(a,['id','name','kind','ext','file','source','author','license','hash','bytes','group','variant','tags','unlock','detail','owner','pose','face','costume','state'],'project media');
    req(typeof a.id==='string'&&/^a_[A-Za-z0-9_-]{1,80}$/.test(a.id)&&!ids.has(a.id),'bad or duplicate media ID');
    req(SHA256.test(a.hash)&&Number.isSafeInteger(a.bytes)&&a.bytes>0,'invalid media declaration '+a.id);
    ids.add(a.id);
    // Private source/license paperwork is kept at the author side. Runtime gallery can use stable ID.
    const {file,source,author,license,...runtime}=a;
    return runtime;
  });
  // This candidate has no reference-authorized custom inline rasters. Future custom images
  // need stable asset IDs/manifest approval rather than passing an embedded author image.
  for(const actor of p.actors)for(const face of actor.faces||[])if(face.img)fail('unregistered custom face raster '+face.id);
  for(const event of p.events)for(const node of event.nodes)if(node.bg)fail('unregistered custom background '+node.id);
  for(const key of Object.keys(p.media.cues)){
    const c=p.media.cues[key];
    for(const id of [c.film,c.background,c.cg,...(c.slots||[]).map(x=>x.art),...Object.values(c.tracks||{}).map(x=>x.id)].filter(Boolean))
      req(ids.has(id),'unknown cue asset '+id);
  }
  return p;
}
function projection(loaded){
  const {content,presentation,edition,catalog,project}=loaded;
  keys(content,Object.keys(CONTENT),'runtime content',true);
  keys(presentation,Object.keys(PRESENTATION),'presentation',true);
  keys(edition,['mem','flags','add','routes','rules337','cards337','labels','choiceIds'],'edition',true);
  const c=clone(content);
  c.scenes=c.scenes.map(row=>{
    keys(row,['id','kind','editor','art','caption','cast','choices','speaker','text','title','voice'],'scene');
    const {editor,...runtime}=row;
    return runtime;
  });
  const w=c.journeyWriting;
  // Runtime uses the stable node/condition keys; the editor's search and proposed labels are not shipped.
  w.nodes=w.nodes.map(row=>{const {trigger,...runtime}=row;return runtime});
  delete w.optional;
  for(const k of Object.keys(w.conditions))
    w.conditions[k]=['',Object.fromEntries(Object.keys(w.conditions[k][1]).map(id=>[id,id]))];
  const album=clone(presentation.album);
  // Suppress author art-planning rows and batch QA categorization. Runtime gallery remains intact.
  album.plans=[];
  album.batches={};
  const portraits=presentation.portraits.filter(r=>r[1]).map(([n,k,name,_ref,alts])=>[n,k,name,'',clone(alts)]);
  const original=catalog.map(row=>{
    keys(row,['id','title','art','speaker','cast','text','voice','labels','choiceIds'],'catalog',true);
    const {id,title,art,speaker,cast}=row;
    return {id,title,art,speaker,cast};
  });
  return {format:'venus-player',schemaVersion:1,version:'3.7.5',content:c,edition:clone(edition),
          project:publicProject(project),presentation:{portraits,album,choices:clone(presentation.choices),vera:clone(presentation.vera)},catalog:original};
}
function approvedAsset(entry, mode){
  req(object(entry)&&typeof entry.id==='string'&&/^[A-Za-z0-9_-]+$/.test(entry.id),'bad asset ID');
  req(typeof entry.path==='string'&&/^Assets\/(Art|Audio|Images|Video)\/[A-Za-z0-9_-]+\.(png|wav|mp3|mp4|jpg|jpeg|webp|ogg|flac|m4a|webm)$/.test(entry.path),'invalid asset path '+entry.id);
  req(path.posix.basename(entry.path,path.posix.extname(entry.path))===entry.id,'asset ID/path mismatch '+entry.id);
  req(SHA1.test(entry.gitBlobSha1)&&Number.isSafeInteger(entry.bytes)&&entry.bytes>0,'invalid asset hash/size '+entry.id);
  const hash=entry.sha256??entry.declaredSha256;
  req(SHA256.test(hash)&&(!entry.sha256||!entry.declaredSha256||entry.sha256===entry.declaredSha256),'missing or inconsistent SHA-256 '+entry.id);
  if(mode==='internal-candidate'){
    if(entry.usage==='runtime-existing')req(entry.privatePlayerEligible===true&&entry.sourceRef===MAIN,'unapproved existing asset '+entry.id);
    else req(entry.usage==='runtime-candidate'&&entry.privatePlayerEligible===false&&entry.sourceRef===A1&&A1_IDS.has(entry.id),'asset not authorized for internal candidate '+entry.id);
  }else{
    req(mode==='formal'||mode==='external-tester','explicit release mode required');
    req(entry.usage==='runtime-existing'&&entry.privatePlayerEligible===true&&entry.formalApproval==='approved'&&entry.rightsStatus==='approved',
        'director approval and rights review required '+entry.id);
  }
  return hash;
}
function playerAssetRefs(proj, mediaManifest){
  req(mediaManifest?.schemaVersion===1&&mediaManifest.scope==='private-development-candidate'&&Array.isArray(mediaManifest.assets),'invalid asset manifest scope/version');
  const ref=mediaManifest.references;
  req(object(ref)&&object(ref.audioKeys),'manifest references incomplete');
  const ids=new Set(), claims=new Set();
  for(const e of mediaManifest.assets){
    req(object(e)&&typeof e.id==='string'&&typeof e.path==='string'&&!ids.has(e.id)&&!claims.has(e.path),'duplicate/invalid manifest asset ID or path');
    ids.add(e.id);claims.add(e.path);
  }
  const index=new Map(mediaManifest.assets.map(e=>[e.id,e]));
  const out=new Map();
  function add(id,rel,embed=false,declared=null){
    const e=index.get(id);
    req(e&&e.path===rel,'unknown or mismatched asset '+id);
    if(declared)req(declared.hash===(e.sha256??e.declaredSha256)&&declared.bytes===e.bytes&&declared.kind===e.kind,'project asset contract mismatch '+id);
    if(out.has(id))req(out.get(id).entry.path===rel&&out.get(id).embed===embed,'conflicting runtime asset '+id);
    out.set(id,{entry:e,embed});
  }
  const chapter=proj.presentation.portraits.flatMap(([n,,,,alts])=>(alts.length?alts:[['','']]).map(([,suffix])=>'p'+n+suffix));
  const journey=proj.content.journey.art;
  for(const id of [...LEGACY_ART,...chapter,...journey])add(id,IMAGE_DIR+id+'.png');
  const audio=Object.keys(ref.audioKeys).sort();
  for(const key of audio){
    const id=ref.audioKeys[key];req(id==='fx_'+key,'incorrect foley ID '+key); add(id,'Assets/Audio/'+id+'.wav',true);
  }
  const dir={png:'Images',jpg:'Images',jpeg:'Images',webp:'Images',mp4:'Video',webm:'Video',mp3:'Audio',wav:'Audio',flac:'Audio',ogg:'Audio',m4a:'Audio'};
  for(const a of proj.project.media.assets){
    req(Object.hasOwn(dir,a.ext),'unknown media path type '+a.id);
    add(a.id,'Assets/'+dir[a.ext]+'/'+a.id+'.'+a.ext,false,a);
  }
  const setEqual=(a,b,label)=>same([...new Set(a)].sort(),[...new Set(b)].sort(),label);
  setEqual(ref.legacyArt,LEGACY_ART,'legacy art reference table');
  setEqual(ref.chapterPortraits,chapter,'chapter portrait reference table');
  setEqual(ref.journeyArt,journey,'journey art reference table');
  setEqual(ref.projectAssetIds,proj.project.media.assets.map(a=>a.id),'project asset reference table');
  // The manifest enumerates the whole development inventory, but the player references
  // independently select a closed set. No author-reference image is copied.
  return {entries:[...out.values()].sort((a,b)=>a.entry.path.localeCompare(b.entry.path,'en')),audioKeys:audio};
}
function verifyAssets(root,refs,mode){
  const files=[];
  for(const {entry,embed} of refs.entries){
    const expected=approvedAsset(entry,mode);
    const data=readFile(root,entry.path);
    req(data.length===entry.bytes,'asset length mismatch '+entry.id);
    req(sha256(data)===expected&&gitBlob(data)===entry.gitBlobSha1,'asset hash mismatch '+entry.id);
    files.push({id:entry.id,path:entry.path,bytes:data.length,sha256:expected,usage:entry.usage,formalApproval:entry.formalApproval,
        rightsStatus:entry.rightsStatus,embedded:embed,data});
  }
  return files;
}
module.exports={loadPlayer,projection,playerAssetRefs,approvedAsset,verifyAssets,readFile,sha256,gitBlob,publicProject,verifyDataPins,MAIN,A1};
