'use strict';
// One unbroken actual source path from vStart through the accepted G2
// peaceful departure, all seasons, preparation, all six proofs and breakout.
// No state seed or raw prose serialized: only actual choice IDs and hashes.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const clean=v=>JSON.parse(JSON.stringify(v)), digest=v=>sha(canon(clean(v))), groups=s=>Object.fromEntries(Object.entries(clean(s)).map(([k,v])=>[k,digest(v)]));
const REF='dbd318521eda8f0247fc14cfa5332a0138e49683';
const PROLOGUE=['fire337.01','bowl337.01','spoon337.01','dream1.01','dream2.01','past1.01','past2.01','past3.01','wake.01'];
const PRELUDE=[{place:'temple'},'hub.temple.lucien','lucien.01','lucien2.01',{place:'yard'},'hub.yard.elin','elin.01','elin2.01',{place:'temple'},'hub.visit_lucien','visit_lucien.01',{place:'yard'},'hub.yard.orders','orders.02'];
const EXIT=['hub.03','depart.02','hub.03','depart.01','road.01','altar.06','symbol.01','bargain.01','resolve.01','return.02','pennyDesk.02','after.01','lastDream.02'];
function sel(c){return {kind:'choice',choiceId:c.choiceId,...(c.stamp375===undefined?{}:{stamp375:c.stamp375})}}
function view(g,s){
 const sc=g.getScene(s);
 return digest({node:s.arc.id,journeyKey:sc.journeyKey,title:sc.title,speaker:sc.speaker,text:sc.text,note:s.arc.note,face:sc.face,art:sc.art,actorIds:sc.cast,options:sc.choices.map(c=>({selector:sel(c),label:c.text,hint:c.hint||'',warning:c.warning375||'',available:!c.disabled}))})
}
async function generate(repo,localProbes=false){
 const root=path.resolve(repo),read=p=>fs.readFileSync(path.join(root,p)),snapshot=JSON.parse(read('App/venus.json'));
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs')), {api}=require(path.join(root,'Source/test372.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(f=>'Project/'+f);for(const n of allowed)virtual.set(n,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
  const g=await loadApp('game',api+',bookData');assert.deepEqual(g.content360,snapshot.content);assert.deepEqual(g.bookData,snapshot.project);
  let s=g.vStart();assert.equal(s.node,'fire337');
  function take(key){
   const c=g.getScene(s).choices.find(c=>c.choiceId===key||c.key===key);assert(c&&!c.disabled,key+':'+(s.arc?.id||s.node));
   let n=0;const next=g.choose(s,c,()=>{n++;return .93});assert(next!==s);s=next;return {c,n}
  }
  for(const id of PROLOGUE)take(id);assert.equal(s.node,'guild');
  const guildGroups=groups(s),previous=[];
  for(const [phase,actions] of [['registration',['guild.01','guild2.01']],['prelude',PRELUDE],['departure',EXIT]])for(const action of actions){
   let selector,n=0;
   if(typeof action==='object'){s=g.visitPlace(s,action.place);selector={kind:'visit',placeId:action.place}}
   else {const result=take(action);selector=sel(result.c);n=result.n}
   previous.push({phase,selector,n,afterGroups:groups(s),afterSha:digest(s)})
  }
  assert(s.node==='end'&&s.flags.truce&&s.flags.Lucien_ForeheadTestimony&&g.arcReady(s)&&g.getScene(s).choices.length===0);
  const terminal={groups:groups(s),sha:digest(s),ending:s.VenusState.ch1_ending};
  s=g.beginArc(s);assert(s.arc.id==='out'&&!s.arc.sample&&s.arc.exhibits[0]);
  const entry={afterGroups:groups(s),afterSha:digest(s)},steps=[];
  function journey(key){
   const phase=s.arc.part===2&&['out','work','forge','god','village','tale','feast'].includes(s.arc.id)&&!(s.arc.id==='feast'&&s.arc.season===3)?'season':s.arc.id==='trial'?'hearing':'middle';
   const viewSha=view(g,s), {c,n}=take(key);
   steps.push({phase,selector:sel(c),n,viewSha,afterGroups:groups(s),afterSha:digest(s)});
  }
  function run(line){line.split(' ').filter(Boolean).forEach(journey)}
  run('p2.out/cart family day day feast work family day day feast work family day day feast work family day day feast ledger sea call farewell');
  assert.equal(s.arc.final,'mortal');assert.equal(s.arc.part,2);assert.equal(s.Arc2_WorldSeed.eligible,false);
  const sc=g.getScene(s),finalViewSha=digest({node:s.arc.id,journeyKey:sc.journeyKey,title:sc.title,speaker:sc.speaker,text:sc.text,note:s.arc.note,face:sc.face,art:sc.art,actorIds:sc.cast,options:sc.choices.map(c=>({selector:sel(c),label:c.text,hint:c.hint||'',warning:c.warning375||'',available:!c.disabled})),after:sc.after,outlook:sc.outlook});
  return {format:'venus-native-chain-parity-g3-mortal',schemaVersion:1,source:{referenceLabel:REF,gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json'))},prologue:PROLOGUE,guildGroups,previous,terminal,entry,steps,finalViewSha,endpoint:{id:s.arc.final,ending:s.Arc1_Meta.ending_id,part:s.arc.part,eligible:s.Arc2_WorldSeed.eligible,tag:s.Arc2_WorldSeed.world_state_tag,score:s.arc.score,consent:s.VenusState.venus_consent}};

 }finally{global.fetch=original;virtual.clear()}
}
if(require.main===module)generate(process.argv[2],process.argv[3]==='--local-probes').then(x=>process.stdout.write(JSON.stringify(x)+'\n')).catch(e=>{console.error(e.stack);process.exitCode=1});
module.exports={generate};
