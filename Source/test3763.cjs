'use strict';
// P2 narrative candidate: only the exact author-specified line in mid-volume v6.
// Real routes use the game and editor-produced game's engine (test335 memory adapter).
const fs=require('node:fs'),path=require('node:path');
const {loadApp,assert}=require('./test335.cjs');
const {api,actions,routes}=require('./test372.cjs');
const line='「這回你還想數完嗎？」',tail='\n\n'+line;
const data=require('../Content/story/journey.json');
const count=text=>text.split(line).length-1;
function unit(){
 const src=fs.readFileSync(path.join(__dirname,'continuity374.js'),'utf8');
 const f=new Function('content360',src+'\nreturn hearthMemory374')({journey:data});
 assert.equal(data.continuity.hearthRecollections.lastGrain,line);
 // Chosen identity is different from having already seen its first-chapter scene.
 for(const flags of [{},{seen_lastGrain:true},{warmBowl:true},{thanksOnly:true},{lastGrain:false,seen_lastGrain:true}]){
  const before=structuredClone(flags);
  assert.equal(f(flags),'');assert.deepEqual(flags,before);
 }
 for(const flags of [{lastGrain:true},{lastGrain:true,seen_lastGrain:false},{lastGrain:true,seen_lastGrain:true}]){
  const before=structuredClone(flags);
  assert.equal(f(flags),tail);assert.deepEqual(flags,before);
 }
 console.log('PASS 3763 pure callback: exact approved string, selected vs seen, no state mutation');
}
const menu=sc=>sc.choices.map(c=>({id:c.choiceId,key:c.key,text:c.text,hint:c.hint,disabled:c.disabled}));
function verify(g,label){
 const u=actions(g),{sc,step,walk,pick,load,fight}=u;
 const {prep,wax,north}=routes(g,u);
 // Three true openings: the fourth decision is the memory from the second group.
 const toHearth=n=>{
  const hub=step(g.base(),1,3,1,n,3,3,1,1);
  assert.equal(!!hub.flags.lastGrain,n===3);
  assert(!hub.flags.seen_lastGrain);
  const breakout=walk(prep(hub),'trial pass pass pass');
  const march=north(walk(wax(breakout),'check rain'));
  const core=walk(march,'mediate safe safe safe letter horse gate giant');
  const cassius=fight(core);
  assert.equal(cassius.arc.id,'cassius');
  assert.equal(count(sc(cassius).text),0,'no new callback before the hearth');
  return pick(cassius,'hearth');
 };
 let positive;
 for(const n of [1,2,3]){
  const state=toHearth(n),scene=sc(state);
  assert.equal(state.arc.id,'hearth');assert(!state.arc.sample);
  assert.equal(scene.journeyKey,'p4.hearth');
  assert.equal(scene.speaker,'維納斯');
  assert.equal(count(scene.text),n===3?1:0);
  assert.equal(count(sc(load(state)).text),n===3?1:0);
  assert.deepEqual(menu(scene).map(c=>c.id),['p4.hearth/answer','p4.hearth/absolve']);
  assert.equal(count(sc(pick(state,'answer')).text),0);
  assert.equal(count(sc(pick(state,'absolve')).text),0);
  if(n===3)positive=state;
 }
 // Same exact state, toggling only the chosen memory and first-chapter seen flag.
 // Not presented as additional full routes. Old/missing flags must not create an echo.
 const options=[
   {selected:true,seen:true},{selected:true,seen:false},{selected:true},
   {selected:false,seen:true},{selected:false,seen:false},{},
 ];
 const states=options.map(({selected,seen})=>{
  const s=structuredClone(positive);
  delete s.flags.lastGrain;delete s.flags.seen_lastGrain;
  if(selected!==undefined)s.flags.lastGrain=selected;
  if(seen!==undefined)s.flags.seen_lastGrain=seen;
  return s;
 });
 const original=sc(states.at(-1));
 for(const [i,state] of states.entries()){
  const before=structuredClone(state),scene=sc(state);
  assert.deepEqual(state,before,'pure scene construction');
  assert.equal(scene.text,original.text+(options[i].selected?tail:''));
  assert.equal(count(sc(state).text),options[i].selected?1:0,'re-render must not duplicate');
  assert.deepEqual(menu(scene),menu(original));
 }
 function stripMemory(x){
  const s=structuredClone(x);
  delete s.flags.lastGrain;delete s.flags.seen_lastGrain;
  return s
 }
 for(const action of ['answer','absolve'])for(const fate of ['open','bind']){
  const baseline=stripMemory(walk(states.at(-1),action+' '+fate));
  for(const state of states){
   const before=structuredClone(state.flags);
   const out=walk(state,action+' '+fate);
   for(const key of ['lastGrain','seen_lastGrain'])
    assert.equal(Object.hasOwn(out.flags,key),Object.hasOwn(before,key),'do not backfill flag '+key);
   assert.equal(out.flags.lastGrain,before.lastGrain);
   assert.equal(out.flags.seen_lastGrain,before.seen_lastGrain);
   assert.deepEqual(stripMemory(out),baseline,'callback must not change the route, values, journal or choice state');
   assert.deepEqual(menu(sc(out)),menu(sc(baseline)));
  }
 }
 console.log('PASS 3763 '+label+' | 3 real openings to hearth, quote at approved scene only, old/seen/reload cases, 24 continuation equivalence cases');
}
async function run(){
 unit();
 verify(await loadApp('game',api),'game');
 if(process.argv.includes('--game-only')){
  console.log('SKIP editor only by explicit --game-only (not full integration)');return
 }
 const e=await loadApp('editor','p,makeGame,mediaPath');
 const html=e.makeGame(e.p,{mode:'full'},Object.fromEntries(e.p.media.assets.map(a=>[a.id,e.mediaPath(a)])));
 const start=html.indexOf('<script>'),end=html.lastIndexOf('})();</script>');
 assert(start>=0&&end>start);
 verify(new Function('return '+html.slice(start+8,end)+';return {'+api+'}})()')(),'editor');
}
run().catch(e=>{console.error(e.stack);process.exitCode=1});
