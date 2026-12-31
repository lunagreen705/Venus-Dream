'use strict';
// Actual independent JS encounter oracle: replays the complete legitimate
// source path from vStart through hearing, squad and tagged colossus.
// Only test fixture includes the two true source entry states; never use
// those states or oracle hashes in runtime. All expected groups hashed.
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
async function generate(repo){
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
  run('p2.out/cart family day day feast work family day day feast work family day day feast work family neighbor day day feast barter sea call capital wedding sword');
  if(g.getScene(s).choices.some(c=>c.key==='apple'))journey('apple');
  run('mirror prepare');
  if(!s.arc.exhibits[0])journey('prayer');
  for(const key of ['lime','clay','box','marrow']){
   if(g.getScene(s).choices.some(c=>c.key===key))journey(key)
  }
  assert.deepEqual(s.arc.exhibits,Array(6).fill(true));assert.equal(s.arc.tasks,3);
  run('trial proof0 proof1 submit proof2 proof3 submit proof4 proof5 submit');
  assert(s.arc.id==='breakout'&&s.arc.flipped&&s.arc.score===6);assert.equal(s.PartyAndCast.antagonists.ANT_01,'challenged');
  const verdict={part:s.arc.part,id:s.arc.id,score:s.arc.score,flipped:s.arc.flipped,proofSources:s.arc.proofSources};
  const later=[],encounters=[];let active=null;
  function late(key){
   const before={part:s.arc.part,node:s.arc.id,encounterId:s.arc.fight?.n||null,turn:s.arc.fight?.turn||null}, sc=g.getScene(s), options=sc.choices;
   if(key==='squad'||key==='giant'){
    assert(!active&&!s.arc.fight);
    active={n:key==='squad'?4:8,next:key==='squad'?'wax':'cassius',initial:clean(s),initialSha:digest(s),steps:[]};
   }
   const viewSha=s.arc.fight?digest({node:s.arc.id,title:sc.title,speaker:sc.speaker,text:sc.text,note:s.arc.note,face:sc.face,art:sc.art,actorIds:sc.cast,options:sc.choices.map(c=>({selector:{kind:'encounter-key',key:c.key,encounterId:before.encounterId,turn:before.turn},label:c.text,hint:c.hint||'',warning:c.warning375||'',available:!c.disabled}))}):null;
   const {c,n}=take(key);
   const selector=c.choiceId?sel(c):{kind:'encounter-key',key:c.key,encounterId:before.encounterId,turn:before.turn};
   later.push({before,selector,rngCalls:n,afterGroups:groups(s),afterSha:digest(s),after:{part:s.arc.part,id:s.arc.id,encounter:s.arc.fight?.n||null,life:s.arc.fight?.life??null,enemyHp:s.arc.fight?.hp??null,secret:s.arc.secret734,score:s.arc.score,final:s.arc.final||null,consent:s.VenusState.venus_consent}})
   if(active){
    assert.equal(n,0);
    if(key==='squad'||key==='giant'){
     assert.equal(s.arc.fight.n,active.n);active.entryGroups=groups(s);active.entrySha=digest(s);
    }else{
     assert.equal(selector.kind,'encounter-key');active.steps.push({selector,viewSha,afterGroups:groups(s),afterSha:digest(s),terminal:!s.arc.fight});
     if(!s.arc.fight){assert.equal(s.arc.id,active.next);encounters.push(active);active=null;}
    }
   }
  }
  function fight(){
   for(let i=0;s.arc.fight&&i<80;i++){
    assert(s.arc.fight.life>0,s.arc.fight.log);
    const chosen=['mercy','free','rune','burst','art','guard'].find(k=>g.getScene(s).choices.some(c=>c.key===k&&!c.disabled));
    assert(chosen);late(chosen)
   }
   assert(!s.arc.fight)
  }
  late('squad');fight();
  for(const key of 'check rain king deal regent mediate safe safe safe letter horse gate giant'.split(' '))late(key);
  fight();
  for(const key of 'hearth answer open return'.split(' '))late(key);
  assert.equal(s.arc.final,'salvation');
  assert.equal(encounters.length,2);assert.deepEqual(encounters.map(x=>x.steps.length),[4,9]);
  return {format:'venus-g3-real-encounters',schemaVersion:1,source:{referenceLabel:process.env.GITHUB_SHA||REF,gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json')),projectSha256:sha(read('Project/project.json'))},encounters};


 }finally{global.fetch=original;virtual.clear()}
}
if(require.main===module){const [repo,target,...rest]=process.argv.slice(2);assert(repo&&target&&!rest.length,'Expected repository and new private temporary output');const root=path.resolve(repo),out=path.resolve(target);assert(!out.startsWith(root+path.sep),'Output outside repository required');generate(root).then(x=>{fs.writeFileSync(out,JSON.stringify(x)+'\n',{flag:'wx'});console.log('PASS genuine JS encounter oracle: 2 source entry states, 13 real turns, real terminal wax/cassius; no RNG (temporary only)')}).catch(e=>{console.error(e.message);process.exitCode=1});}
module.exports={generate};
