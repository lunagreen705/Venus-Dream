'use strict';
// Full candidate package gate when run by node build.cjs --test in a complete checkout.
// --projection-only is a deliberately PARTIAL local smoke; it writes no player package.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const crypto=require('node:crypto');
const api=require('./releasePlayer.cjs');
const web=require('./packageWeb.cjs');
const clone=x=>JSON.parse(JSON.stringify(x));
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const partial=process.argv.includes('--projection-only');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'venus-private-release-check-'));
function safety(loaded,p,refs){
  assert.equal(refs.entries.length,117);
  assert.equal(refs.audioKeys.length,14);
  assert.equal(refs.entries.filter(x=>x.entry.usage==='runtime-candidate').length,4);
  assert.equal(refs.entries.filter(x=>x.entry.usage==='runtime-existing').length,113);
  assert.equal(refs.entries.filter(x=>x.entry.usage==='author-reference').length,0);
  assert(refs.entries.every(x=>api.approvedAsset(x.entry,'internal-candidate')));
  assert(!Object.hasOwn(p,'author')&&!Object.hasOwn(p.presentation,'mediaManifest'));
  assert(p.content.scenes.every(x=>!Object.hasOwn(x,'editor')));
  assert(p.content.journeyWriting.nodes.every(x=>!Object.hasOwn(x,'trigger')));
  assert(!Object.hasOwn(p.content.journeyWriting,'optional'));
  assert.deepEqual(p.presentation.album.plans,[]);
  assert.deepEqual(p.presentation.album.batches,{});
  assert(p.presentation.portraits.every(x=>x[1]&&x[3]===''));
  assert(p.project.media.assets.every(x=>['source','license','author','file'].every(k=>!Object.hasOwn(x,k))));
  assert.equal(p.content.journey.routes.length,10);
  assert.equal(p.content.journeyWriting.nodes.length,103);
  assert.equal(p.project.id,loaded.project.id);
  const a=refs.entries.find(x=>x.entry.id==='atlas').entry;
  const c=refs.entries.find(x=>x.entry.id==='bg_mine').entry;
  const reference=loaded.presentation.mediaManifest.assets.find(x=>x.usage==='author-reference');
  assert.throws(()=>api.approvedAsset(c,'formal'),/director approval/);
  assert.throws(()=>api.approvedAsset(a,'external-tester'),/director approval/);
  assert.throws(()=>api.approvedAsset(reference,'internal-candidate'),/not authorized/);
  assert.throws(()=>api.approvedAsset({...c,sourceRef:api.MAIN},'internal-candidate'),/not authorized/);
  assert.throws(()=>api.approvedAsset({...a,path:'Assets/Art/../Canon/secret.png'},'internal-candidate'),/invalid asset path/);
  assert.throws(()=>api.approvedAsset({...a,id:'../atlas'},'internal-candidate'),/bad asset ID/);
  assert.throws(()=>api.approvedAsset({...a,sha256:null,declaredSha256:null},'internal-candidate'),/SHA-256/);
  assert.throws(()=>api.publicProject({...loaded.project,authorNotes:'PRIVATE_SENTINEL'}),/unknown fields/);
  let bad=clone(loaded.project);bad.events[0].nodes[0].bg='data:image/png;base64,AAAA';
  assert.throws(()=>api.publicProject(bad),/unregistered custom background/);
  bad=clone(loaded.presentation.mediaManifest);bad.assets.push(clone(bad.assets[0]));
  assert.throws(()=>api.playerAssetRefs(p,bad),/duplicate/);
  bad=clone(loaded.presentation.mediaManifest);bad.assets=bad.assets.filter(x=>x.id!=='atlas');
  assert.throws(()=>api.playerAssetRefs(p,bad),/unknown or mismatched asset/);
  bad=clone(loaded.presentation.mediaManifest);bad.references.audioKeys.air='fx_unknown';
  assert.throws(()=>api.playerAssetRefs(p,bad),/incorrect foley ID/);
  const fake=path.join(tmp,'negative');fs.mkdirSync(path.join(fake,'Assets/Art'),{recursive:true});
  const single={entries:[{entry:a,embed:false}]};
  assert.throws(()=>api.verifyAssets(fake,single,'internal-candidate'),/missing input/);
  const dest=path.join(fake,a.path);
  // Negative fixtures only: do not invent or substitute any runtime asset.
  fs.writeFileSync(dest,Buffer.alloc(a.bytes,0));
  assert.throws(()=>api.verifyAssets(fake,single,'internal-candidate'),/asset hash mismatch/);
  fs.unlinkSync(dest);
  fs.symlinkSync(path.join(root,a.path),dest);
  assert.throws(()=>api.verifyAssets(fake,single,'internal-candidate'),/symlink input/);
  const blocked=path.join(tmp,'formal');
  assert.throws(()=>web.packageWeb(root,blocked,'formal',{rebuild:false}),/does not authorize/);
  assert(!fs.existsSync(blocked));
  assert.throws(()=>web.packageWeb(root,path.join(root,'would-be-private-output'),'internal-candidate',{rebuild:false}),/outside the author repository/);
  // The source pins must reject an author-side edit even inside a known runtime JSON file.
  const data=path.join(tmp,'data-only');
  const pins=require('./releaseDataPins.json').sha256;
  for(const rel of ['Content/manifest.json',...Object.keys(pins)]){
    const output=path.join(data,rel);fs.mkdirSync(path.dirname(output),{recursive:true});fs.copyFileSync(path.join(root,rel),output);
  }
  api.verifyDataPins(data);
  const contaminated=path.join(data,'Project/project.json');
  const project=JSON.parse(fs.readFileSync(contaminated,'utf8'));project.authorNotes='PRIVATE_SENTINEL';
  fs.writeFileSync(contaminated,JSON.stringify(project));
  assert.throws(()=>api.verifyDataPins(data),/unreviewed data change Project\/project.json/);
  console.log('PASS private projection / explicit asset policy, unknown/path/hash/symlink/author input rejection');
}
function checkHtml(html,saveNamespace){
  assert(html.includes("connect-src 'none'"));
  assert(!html.includes('Project/saves.json')&&!html.includes('Project/project.json'));
  assert(!html.includes('App/venus.json')&&!html.includes('App/editor.html'));
  assert(!/\b(?:const|let|var)\s+(?:canon350|plan342|appendix343|examples375)\s*=/.test(html));
  assert(!html.includes('PRIVATE_SENTINEL')&&!html.includes("fetch('ping'"));
  assert(html.includes(saveNamespace)&&saveNamespace.startsWith('venus-private-web-v1:'));
  const script=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
  const digest=crypto.createHash('sha256').update(script).digest('base64');
  assert(html.includes("script-src 'sha256-"+digest+"'"));
  new Function(script);
}
async function smokeRuntime(html,saveNamespace){
  // Use the repository's existing in-memory desktop test harness; no real saves, network or browser publishing.
  const {loadApp}=require(path.join(root,'Source/test335.cjs'));
  global.window.localStorage=global.localStorage;
  global.localStorage.setItem('legacy-desktop-key','DO NOT READ');
  const fields='base,getScene,choose,vStart,bookData,content360,STORAGE,localStorage';
  const desktop=await loadApp('game',fields);
  const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
  const at=js.lastIndexOf('})();');
  assert(at>0);
  const player=new Function('return '+js.slice(0,at)+';return {'+fields+'}})()')();
  assert.notEqual(player.STORAGE,desktop.STORAGE);
  assert.equal(player.localStorage.getItem('legacy-desktop-key'),null);
  player.localStorage.setItem('web-test-key','web only');
  assert.equal(global.localStorage.getItem(saveNamespace+'web-test-key'),'web only');
  assert.equal(global.localStorage.getItem('web-test-key'),null);
  let a=desktop.base(), b=player.base();
  for(let i=0;i<7;i++){
    const da=desktop.getScene(a),db=player.getScene(b);
    assert.equal(da.title,db.title);
    assert.equal(da.text,db.text);
    assert.deepEqual(da.choices.map(x=>[x.choiceId,x.text]),db.choices.map(x=>[x.choiceId,x.text]));
    if(!da.choices.length)break;
    a=desktop.choose(a,da.choices[0],()=>.95);
    b=player.choose(b,db.choices[0],()=>.95);
    assert.deepEqual(a,b);
  }
  const sa=desktop.vStart({mode:'journey2',scene375:'p2.out',at:0,job:'戰士',gold:18});
  const sb=player.vStart({mode:'journey2',scene375:'p2.out',at:0,job:'戰士',gold:18});
  assert.deepEqual(desktop.getScene(sa).choices.map(x=>[x.choiceId,x.text]),player.getScene(sb).choices.map(x=>[x.choiceId,x.text]));
  console.log('PASS static generated player opening + journey entry memory smoke and independent browser save namespace (not browser/native QA)');
}
async function test(){
  const loaded=api.loadPlayer(root),player=api.projection(loaded),refs=api.playerAssetRefs(player,loaded.presentation.mediaManifest);
  safety(loaded,player,refs);
  const game=api.readFile(root,'App/game.html').toString('utf8');
  const dest=path.join(tmp,'full-player');
  if(partial){
    // In the local connector reconstruction only the pinned large film was missing.
    const missing=refs.entries.filter(x=>!fs.existsSync(path.join(root,x.entry.path)));
    assert(missing.every(x=>x.entry.id==='a_dreamfilm'));
    if(missing.length){
      assert.throws(()=>web.packageWeb(root,dest,'internal-candidate',{rebuild:false}),/missing input Assets\/Video\/a_dreamfilm.mp4/);
      assert(!fs.existsSync(dest));
    }
    const present=api.verifyAssets(root,{entries:refs.entries.filter(x=>!missing.includes(x))},'internal-candidate');
    // Only exercising pure HTML assembly; absent media represented by existing manifest metadata,
    // never fabricated bytes and never written to a player output. Production path requires all bytes.
    const descriptors=present.concat(missing.map(({entry,embed})=>({
      id:entry.id,path:entry.path,bytes:entry.bytes,sha256:api.approvedAsset(entry,'internal-candidate'),
      usage:entry.usage,formalApproval:entry.formalApproval,rightsStatus:entry.rightsStatus,embedded:embed
    }))).sort((a,b)=>a.path.localeCompare(b.path,'en'));
    const result=web.renderWeb(root,game,loaded,player,refs,descriptors);
    checkHtml(result.html,result.saveNamespace);
    await smokeRuntime(result.html,result.saveNamespace);
    console.log('PARTIAL projection-only '+present.length+'/'+refs.entries.length+' verified asset sources; no package written');
    return;
  }
  const result=web.packageWeb(root,dest,'internal-candidate',{rebuild:false});
  assert.equal(result.classification,'internal-candidate-only');
  assert.equal(result.externalShareAllowed,false);
  assert.equal(result.formalReleaseApproved,false);
  assert.equal(result.assets.length,117);
  assert.equal(result.assets.filter(x=>x.embedded).length,14);
  assert(result.assets.every(x=>x.usage!=='author-reference'));
  const manifest=JSON.parse(fs.readFileSync(path.join(dest,'release-manifest.json'),'utf8'));
  assert.deepEqual(manifest,result);
  assert.deepEqual(web.allFiles(dest),manifest.files.map(x=>x.path).concat('release-manifest.json').sort());
  for(const x of manifest.files){
    const b=fs.readFileSync(path.join(dest,x.path));
    assert.equal(b.length,x.bytes);
    assert.equal(api.sha256(b),x.sha256);
  }
  for(const a of manifest.assets){
    if(a.embedded)assert(!fs.existsSync(path.join(dest,a.path)));
    else assert(fs.existsSync(path.join(dest,a.path)));
  }
  for(const x of loaded.presentation.mediaManifest.assets.filter(a=>a.usage==='author-reference'))
    assert(!fs.existsSync(path.join(dest,x.path)));
  const html=fs.readFileSync(path.join(dest,'index.html'),'utf8');
  checkHtml(html,result.saveNamespace);
  await smokeRuntime(html,result.saveNamespace);
  assert.throws(()=>web.packageWeb(root,dest,'internal-candidate',{rebuild:false}),/output already exists/);
  console.log('PASS private static package exact file inventory + SHA-256, 117 verified sources, no author-reference assets; local temporary QA directory only');
}
test().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>fs.rmSync(tmp,{recursive:true,force:true}));
