'use strict';
// Test-only: replay an unchanged genuine JS route and record the original
// arcPage/board375 media IDs. No source states, prose, PNGs or author refs output.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const digest=v=>sha(canon(JSON.parse(JSON.stringify(v))));
async function generate(repo,fixtureFile){
 const root=path.resolve(repo),read=x=>fs.readFileSync(path.join(root,x)),routeBytes=fs.readFileSync(fixtureFile),route=JSON.parse(routeBytes);
 assert.equal(route.source.gameSha256,sha(read('App/game.html')));assert.equal(route.source.snapshotSha256,sha(read('App/venus.json')));
 const book=JSON.parse(read('App/venus.json')),manifest=book.presentation.mediaManifest,entries=new Map(manifest.assets.map(x=>[x.id,x]));
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs')),{api}=require(path.join(root,'Source/test372.cjs')),{safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(x=>'Project/'+x);for(const n of allowed)virtual.set(n,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
  const g=await loadApp('game',api+',bookData,link337');assert.deepEqual(g.content360,book.content);assert.deepEqual(g.bookData,book.project);
  let s=g.vStart();const frames=[],probes=[],used={};
  function take(selector,rolls=null){
   if(selector.kind==='visit'){s=g.visitPlace(s,selector.placeId);return 0;}
   if(selector.kind==='source-link'){const next=g.link337(s,selector.id);assert.notEqual(next,s);s=next;return 0;}
   const rows=g.getScene(s).choices;
   if(selector.kind==='encounter-key'){assert(s.arc.fight);assert.equal(s.arc.fight.n,selector.encounterId);assert.equal(s.arc.fight.turn,selector.turn);}
   const choice=rows.find(c=>selector.kind==='encounter-key'?c.key===selector.key:c.choiceId===selector.choiceId);
   assert(choice&&!choice.disabled,'original selected choice missing');if('stamp375'in selector)assert.deepEqual(choice.stamp375,selector.stamp375);
   let n=0;const x=g.choose(s,choice,()=>{if(rolls!==null)assert(n<rolls.length,'unexpected source draw');return rolls===null?(n++,.93):rolls[n++]});assert.notEqual(x,s);if(rolls!==null)assert.equal(n,rolls.length);s=x;return n;
  }
  function asset(id,kind){
   if(!id)return;
   const item=entries.get(id);assert(item&&item.usage==='runtime-existing'&&item.kind===kind&&item.privatePlayerEligible===true,'unapproved runtime existing asset '+id);
   assert.equal(item.path,'Assets/Art/'+id+'.png');const bytes=read(item.path);assert.equal(bytes.length,item.bytes);assert.equal(sha(bytes),item.sha256);
   assert.equal(crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),item.gitBlobSha1);
   used[id]={id,path:item.path,sha256:item.sha256,gitBlobSha1:item.gitBlobSha1,bytes:item.bytes};
  }
  function frame(target=frames){
   const sc=g.getScene(s);assert.equal(typeof sc.art,'string');
   // Source/campaign.js arcPage, Source/board375.js board375.
   const board=typeof sc.journeyKey==='string'&&sc.journeyKey.startsWith('p3.trial.');
   const background=board?'':manifest.references.backgrounds[sc.art];assert(board||background==='bg_'+sc.art);
   const portrait=sc.face?'p'+String(sc.face).padStart(3,'0'):'';
   if(portrait)assert(/^p\d{3}[a-z]*$/.test(portrait));
   asset(background,'background');asset(portrait,'portrait');
   target.push({stateSha256:digest(s),journeyKey:sc.journeyKey??'',node:s.arc.id,encounterId:s.arc.fight?.n??null,turn:s.arc.fight?.turn??null,sourceArt:sc.art,sourceFace:sc.face??null,hearingBoard:board,backgroundId:background,portraitId:portrait});
  }
  for(const id of route.prologue)take({kind:'choice',choiceId:id});
  if(route.format==='venus-g3-save-income-parity'){
   for(const sel of route.chapterCommands)take(sel);
   assert.equal(digest(s),route.terminalSha);s=g.beginArc(s);assert.equal(digest(s),route.entrySha);
   frame();assert.equal(take(route.first.selector),0);assert.equal(digest(s),route.first.afterSha);
   const first=s;frame();
   for(const c of route.cases){
    s=first;assert.equal(take(c.income.selector,[(c.bucket+.5)/7]),1);assert.equal(digest(s),c.income.afterSha);frame();
    for(const step of c.steps){assert.equal(take(step.selector),0);assert.equal(digest(s),step.afterSha);frame();}
   }
   return {format:'venus-g3-source-visual-save',schemaVersion:1,source:route.source,routeSha256:sha(routeBytes),frames,assets:Object.fromEntries(Object.entries(used).sort(([x],[y])=>x.localeCompare(y)))};
  }
  assert.deepEqual(Object.fromEntries(Object.entries(s).map(([k,v])=>[k,digest(v)])),route.guildGroups);
  for(const step of route.previous){const n=take(step.selector,step.rng??null);assert.equal(n,step.n);assert.equal(digest(s),step.afterSha);}
  s=g.beginArc(s);assert.equal(digest(s),route.entry.afterSha);
  for(const step of [...route.steps,...(route.later||[])]){
   frame();
   if(route.failedWax&&digest(s)===route.failedWax.initialSha){
    const original=s;const n=take(route.failedWax.selector,route.failedWax.rng);assert.equal(n,2);assert.equal(digest(s),route.failedWax.afterSha);frame(probes);s=original;assert.equal(digest(s),route.failedWax.initialSha);
   }
   const n=take(step.selector,step.rng??null);assert.equal(n,step.n??step.rngCalls);assert.equal(digest(s),step.afterSha);
  }
  frame();assert.equal(s.arc.final,route.endpoint.id);
  if(route.failedWax)assert.equal(probes.length,1);
  return {format:'venus-g3-source-visual-route',schemaVersion:1,source:route.source,routeSha256:sha(routeBytes),ending:route.endpoint.id,frames,...(probes.length?{probes}:{}),assets:Object.fromEntries(Object.entries(used).sort(([x],[y])=>x.localeCompare(y)))};
 }finally{global.fetch=original;virtual.clear()}
}
if(require.main===module){assert.equal(process.argv.length,4);generate(process.argv[2],process.argv[3]).then(x=>process.stdout.write(JSON.stringify(x)+'\n')).catch(e=>{console.error(e.message);process.exitCode=1});}
module.exports={generate};
