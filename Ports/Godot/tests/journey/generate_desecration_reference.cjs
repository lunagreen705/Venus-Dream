'use strict';
// One unbroken actual source path from vStart through the genuine first
// chapter blank-note proof, empty hearing, original encounters, research.
// Default hash-only oracle; no source state, raw prose or player save.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const clean=v=>JSON.parse(JSON.stringify(v)), digest=v=>sha(canon(clean(v))), groups=s=>Object.fromEntries(Object.entries(clean(s)).map(([k,v])=>[k,digest(v)]));
const REF='dbd318521eda8f0247fc14cfa5332a0138e49683';
const PROLOGUE=["fire337.01", "bowl337.01", "spoon337.01", "dream1.01", "dream2.03", "past1.01", "past2.02", "past3.03", "wake.03"];
const PRELUDE=[{"place": "inn"}, "hub.inn.vera", "vera.01", "vera2.01", {"place": "market"}, "hub.market.merchant", "merchant.02", "merchant2.01"];
const EXIT=["hub.03", "depart.01", "road.01", "altar.09", "portraitSketch.01", {"link": "time_rift"}, "bargain.01", "resolve.01", "return.01", "pennyDesk.02", "after.01", "lastDream.03"];
function sel(c){return {kind:'choice',choiceId:c.choiceId,...(c.stamp375===undefined?{}:{stamp375:c.stamp375})}}
function view(g,s){
 const sc=g.getScene(s);
 return digest({node:s.arc.id,journeyKey:sc.journeyKey,title:sc.title,speaker:sc.speaker,text:sc.text,note:s.arc.note,face:sc.face,art:sc.art,actorIds:sc.cast,options:sc.choices.map(c=>({selector:sel(c),label:c.text,hint:c.hint||'',warning:c.warning375||'',available:!c.disabled}))})
}
async function generate(repo,localProbes=false,rngOverrides={}){
 assert(rngOverrides&&typeof rngOverrides==='object'&&!Array.isArray(rngOverrides),'Invalid test RNG override');
 for(const [key,samples] of Object.entries(rngOverrides)){
  assert(['merchant','wax'].includes(key)&&Array.isArray(samples)&&samples.length===2&&samples.every(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<1),'Expected exact two actual test RNG samples per supported source check');
 }
 const root=path.resolve(repo),read=p=>fs.readFileSync(path.join(root,p)),snapshot=JSON.parse(read('App/venus.json'));
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs')), {api}=require(path.join(root,'Source/test372.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(f=>'Project/'+f);for(const n of allowed)virtual.set(n,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
  const g=await loadApp('game',api+',bookData,link337');assert.deepEqual(g.content360,snapshot.content);assert.deepEqual(g.bookData,snapshot.project);
  let s=g.vStart();assert.equal(s.node,'fire337');
  function take(key){
   const c=g.getScene(s).choices.find(c=>c.choiceId===key||c.key===key);assert(c&&!c.disabled,key+':'+(s.arc?.id||s.node));
   const samples=c.choiceId==='merchant.02'?rngOverrides.merchant:c.choiceId==='p3.wax/check'?rngOverrides.wax:undefined;
   const draws=[];const next=g.choose(s,c,()=>{if(samples)assert(draws.length<samples.length,'Unexpected source RNG call');const v=samples?samples[draws.length]:.93;draws.push(v);return v});
   if(samples)assert.equal(draws.length,samples.length,'Actual source draw count changed');
   assert(next!==s);s=next;return {c,n:draws.length,draws}
  }
  for(const id of PROLOGUE)take(id);assert.equal(s.node,'guild');
  const guildGroups=groups(s),previous=[];
  for(const [phase,actions] of [['registration',['guild.01','guild2.01']],['prelude',PRELUDE],['departure',EXIT]])for(const action of actions){
   let selector,n=0,draws=[];
   if(typeof action==='object'&&action.place){s=g.visitPlace(s,action.place);selector={kind:'visit',placeId:action.place}}
   else if(typeof action==='object'&&action.link){const old=s;s=g.link337(s,action.link);assert(s!==old&&s.flags.time_rift===true);assert(g.link337(s,action.link)===s);selector={kind:'source-link',id:action.link}}
   else {const result=take(action);selector=sel(result.c);n=result.n;draws=result.draws}
   previous.push({phase,selector,n,rng:draws,afterGroups:groups(s),afterSha:digest(s)})
  }
  assert(s.node==='end'&&s.ending==='醒來的人'&&s.flags.time_rift&&s.Knowledge.blank_note&&g.arcReady(s)&&g.getScene(s).choices.length===0);
  const terminal={groups:groups(s),sha:digest(s),ending:s.VenusState.ch1_ending,...(localProbes?{sourceState:clean(s)}:{})};
  s=g.beginArc(s);assert(s.arc.id==='out'&&!s.arc.sample&&s.Knowledge.blank_note);
  const entry={afterGroups:groups(s),afterSha:digest(s)},steps=[];
  function journey(key){
   const phase=s.arc.part===2&&['out','work','forge','god','village','tale','feast'].includes(s.arc.id)&&!(s.arc.id==='feast'&&s.arc.season===3)?'season':s.arc.id==='trial'?'hearing':'middle';
   const viewSha=view(g,s), {c,n}=take(key);
   steps.push({phase,selector:sel(c),n,viewSha,afterGroups:groups(s),afterSha:digest(s)});
  }
  function run(line){line.split(' ').filter(Boolean).forEach(journey)}
  run('p2.out/cart family day day feast work family day day feast work family day day feast work family day day feast ledger sea call capital wedding sword');
  if(g.getScene(s).choices.some(c=>c.key==='apple'))journey('apple');
  run('mirror prepare');
  assert.deepEqual(s.arc.exhibits,Array(6).fill(false));assert(!s.arc.tasks);
  run('trial pass pass pass');
  assert(s.arc.id==='breakout'&&!s.arc.flipped&&s.arc.score===-4);assert.equal(s.PartyAndCast.antagonists.ANT_01,'regent');
  assert.deepEqual(s.arc.trialRecord.map(r=>r.result),['blank','blank','blank']);
  const verdict={part:s.arc.part,id:s.arc.id,score:s.arc.score,flipped:s.arc.flipped,proofSources:s.arc.proofSources};
  const later=[],probes=[],encounterProbes=[];let failedWax=null;
  function lateView(s){
   if(s.arc.fight)return null;
   const sc=g.getScene(s),data={node:s.arc.id,journeyKey:sc.journeyKey,title:sc.title,speaker:sc.speaker,text:sc.text,note:s.arc.note,face:sc.face,art:sc.art,actorIds:sc.cast,options:sc.choices.map(c=>({selector:sel(c),label:c.text,hint:c.hint||'',warning:c.warning375||'',available:!c.disabled}))};
   if(sc.after)data.after=sc.after;if(sc.outlook!==undefined)data.outlook=sc.outlook;
   return digest(data)
  }
  function late(key){
   const before={part:s.arc.part,node:s.arc.id,encounterId:s.arc.fight?.n||null,turn:s.arc.fight?.turn||null}, options=g.getScene(s).choices;
   const viewSha=lateView(s),{c,n,draws}=take(key);
   const selector=c.choiceId?sel(c):{kind:'encounter-key',key:c.key,encounterId:before.encounterId,turn:before.turn};
   later.push({before,selector,viewSha,rngCalls:n,rng:draws,afterGroups:groups(s),afterSha:digest(s),after:{part:s.arc.part,id:s.arc.id,encounter:s.arc.fight?.n||null,life:s.arc.fight?.life??null,enemyHp:s.arc.fight?.hp??null,secret:s.arc.secret734,score:s.arc.score,final:s.arc.final||null,consent:s.VenusState.venus_consent}})
  }
  function fight(){
   for(let i=0;s.arc.fight&&i<80;i++){
    assert(s.arc.fight.life>0,s.arc.fight.log);
    const chosen=['mercy','free','rune','burst','art','guard'].find(k=>g.getScene(s).choices.some(c=>c.key===k&&!c.disabled));
    assert(chosen);late(chosen)
   }
   assert(!s.arc.fight)
  }
  if(localProbes)encounterProbes.push({id:'actual-negative-breakout',state:clean(s)});
  late('squad');fight();
  if(localProbes)probes.push({id:'actual-js-after-encounter4',initial:clean(s),start:later.length});
  // Independent source test of failing perception at the actual pre-check
  // state. It never replaces the genuine positive source route or allows
  // an in-game reroll. Default fixture remains hash-only.
  const command=g.getScene(s).choices.find(c=>c.key==='check');let rolls=0;const failed=g.choose(s,command,()=>{rolls++;return 0});
  assert.equal(rolls,2);assert(failed.arc.checked&&!failed.arc.spot);
  failedWax={...(localProbes?{initial:clean(s)}:{}),initialSha:digest(s),selector:sel(command),rng:[0,0],afterGroups:groups(failed),afterSha:digest(failed),viewSha:digest({node:failed.arc.id,journeyKey:g.getScene(failed).journeyKey,title:g.getScene(failed).title,speaker:g.getScene(failed).speaker,text:g.getScene(failed).text,note:failed.arc.note,face:g.getScene(failed).face,art:g.getScene(failed).art,actorIds:g.getScene(failed).cast,options:g.getScene(failed).choices.map(c=>({selector:sel(c),label:c.text,hint:c.hint||'',warning:c.warning375||'',available:!c.disabled}))})};
  for(const key of 'check rain king deal regent mediate safe safe safe letter horse gate'.split(' '))late(key);
  if(localProbes)encounterProbes.push({id:'actual-negative-giant',state:clean(s)});
  late('giant');
  if(localProbes)probes[0].end=later.length-1;
  fight();
  if(localProbes)probes.push({id:'actual-js-after-encounter8',initial:clean(s),start:later.length});
  for(const key of 'hearth answer open control research'.split(' '))late(key);
  assert.equal(s.arc.final,'desecration');assert.equal(s.Arc2_WorldSeed.eligible,true);assert.equal(s.Arc2_WorldSeed.world_state_tag,'dominion_backlash');assert.equal(s.VenusState.venus_consent,0);
  if(localProbes)probes[1].end=later.length;
  const finalViewSha=lateView(s);
  return {format:'venus-native-chain-parity-g3-desecration',schemaVersion:1,source:{referenceLabel:REF,gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json'))},prologue:PROLOGUE,guildGroups,previous,terminal,entry,steps,verdict,later,finalViewSha,failedWax,...(localProbes?{probes,encounterProbes}:{}),endpoint:{id:s.arc.final,ending:s.Arc1_Meta.ending_id,eligible:s.Arc2_WorldSeed.eligible,tag:s.Arc2_WorldSeed.world_state_tag,score:s.arc.score,consent:s.VenusState.venus_consent}};

 }finally{global.fetch=original;virtual.clear()}
}
if(require.main===module){
 let probes=false,rngOverrides={};
 try{
  for(let i=3;i<process.argv.length;i++){
   const arg=process.argv[i];
   if(arg==='--local-probes')probes=true;
   else if(arg==='--rng-json')rngOverrides=JSON.parse(process.argv[++i]);
   else throw Error('Unknown test generator option '+arg)
  }
  generate(process.argv[2],probes,rngOverrides).then(x=>process.stdout.write(JSON.stringify(x)+'\n')).catch(e=>{console.error(e.stack);process.exitCode=1});
 }catch(e){console.error(e.stack);process.exitCode=1}
}
module.exports={generate};
