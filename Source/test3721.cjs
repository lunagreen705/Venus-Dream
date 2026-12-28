'use strict';
// Reach chapter I choices through the actual city in both runtimes.
const {loadApp,assert}=require('./test335.cjs');
const keys='base,choose,getScene,visitPlace,rearrange,transact,battle,cap337,break338,migrate335,journalPage337,loot339,view(x){s=x;home=false;return play()}';
function check(g){
 const options=x=>g.getScene(x).choices;
 const step=(x,...ids)=>ids.reduce((s,id)=>{
  const c=typeof id==='number'?options(s)[id-1]:options(s).find(c=>c.to===id||c.kind337===id);
  assert(c&&!c.disabled,s.node+' -> '+id);return g.choose(s,c,()=>.98)
 },x);
 const go=(x,k,...ids)=>step(g.visitPlace(x,k),...ids);
 const reload=x=>g.migrate335(JSON.parse(JSON.stringify(x)));
 const card=(s,id)=>s.Knowledge.cards.includes(id);
 const city=step(g.base(),1,3,1,2,3,3,1,1);
 const vow=go(g.transact(city,'buy','bread'),'temple','ink:lamp',1,1);
 const memory=go(vow,'inn','ink:night','ink:bread',1,'ink:quiet',2,'pause',1,'vowEcho336');
 assert.match(g.getScene(memory).text,/老太太/);
 const heard=reload(step(memory,1));
 assert(heard.flags.watchTold&&card(heard,'LOI_10'));
 assert(!heard.flags.boatFavor&&!card(heard,'LOI_08'));
 assert(!g.journalPage337(heard).includes('彼方哪有回程票'));
 const port=g.rearrange(go(vow,'z2_port'),'lorin','join');
 const shore=step(port,'ink:shore','ink:sister');
 assert(!card(shore,'LOI_08'));
 for(const choice of options(shore).filter(c=>c.to==='ink:song')){
  const ticket=g.choose(shore,choice,()=>.99);
  assert(ticket.flags.boatFavor&&card(reload(ticket),'LOI_08'));
  assert.equal(ticket.gold,shore.gold-(choice.roll?0:4))
 }
 const first=go(city,'temple','lucien',1,1);
 const low=step(first,'pause',1,'visit_lucien');
 assert.equal(low.web.bonds.lucien.trust,1);
 assert(!g.getScene(low).text.includes('老守鐘人'));
 const kept=step(low,1);
 assert(kept.flags.Lucien_ForeheadTestimony&&!card(reload(kept),'LUC_02'));
 const old=structuredClone(kept);delete old.flags.lucienSourceHeard;
 assert(card(reload(old),'LUC_02')); // Existing saves keep the card earned for custody.
 const soup=step(first,'kitchen',1);
 assert.equal(soup.web.bonds.lucien.trust,1);
 const delivered=go(soup,'gate','deliver',1);
 assert(delivered.WorldState.soup_delivered);
 const high=go(reload(delivered),'temple','visit_lucien');
 assert.equal(high.actions,3);assert.equal(high.web.bonds.lucien.trust,2);
 assert.match(g.getScene(high).text,/七三二年.*老守鐘人/);
 for(const choice of [1,2,3]){
  const changed=reload(step(high,choice));
  assert(card(changed,'LUC_02'));
  assert.equal(!!changed.flags.Lucien_ForeheadTestimony,choice===1);
  assert.equal(!!changed.flags.prayerGiven,choice===2)
 }
 const drill=go(city,'yard','drill'),gift=step(drill,'spare');
 assert(gift.pack.bag.charm337&&!gift.pack.bag.core337);
 assert(gift.discovered.some(x=>x.includes('軍工舊聞')));
 assert.equal(gift.actions,0);assert.equal(gift.WorldState.short_slot_left,1);
 const occupied=go(step(go(city,'yard','case_human'),1),'yard','drill');
 assert(!options(occupied).some(c=>c.kind337==='advanced'));
 assert.equal(g.choose(occupied,options(drill).find(c=>c.kind337==='advanced')),occupied);
 const fight=x=>{
  const initial=x.battle.kind;
  for(let i=0;i<20&&x.battle?.kind===initial;i++)x=g.battle(x,x.sp>=2?'skill':'attack');
  assert.notEqual(x.battle?.kind,initial);return x
 };
 const regular=step(drill,1);
 assert(!g.loot339(regular.battle).includes('核心'));
 const practice=fight(regular);
 assert.equal(practice.gold,city.gold);assert(!practice.pack.bag.core337);
 assert.equal(practice.path.xp,gift.path.xp);
 const advanced=step(drill,'advanced');
 assert.equal(advanced.battle.maxEnemy,18);assert.equal(g.cap337(advanced.battle),3);
 assert.equal(advanced.actions,0);assert.deepEqual(advanced.WorldState.shortUsed,[0]);
 assert.equal(g.getScene(advanced).art,'yard');
 assert(g.view(advanced).includes('data-portrait343="p052"'));
 const veteran=reload(fight(reload(advanced)));
 assert(veteran.flags.advancedDrillCleared&&!veteran.pack.bag.core337);
 assert.equal(veteran.battle.kind,'veteranTrial');assert.equal(veteran.gold,city.gold);
 assert.equal(g.getScene(veteran).art,'yard');
 assert(g.view(veteran).includes('data-portrait343="p024"'));
 for(const s of [advanced,veteran]){
  const quit=g.battle(s,'retreat');
  assert.equal(quit.node,'report');assert.equal(quit.gold,city.gold);
  assert(!quit.pack.bag.core337&&!quit.flags.veteranTrialCleared);
  assert(!options(step(quit,1)).some(c=>c.to==='drill'));
  let lost=s;
  for(let i=0;i<25&&lost.battle;i++)lost=g.battle(lost,'observe');
  assert.equal(lost.path.fights.at(-1).outcome,'loss');
  assert(!lost.pack.bag.core337&&!lost.flags.veteranTrialCleared);
  assert.equal(lost.gold,city.gold);assert.equal(lost.hp,lost.maxhp)
 }
 const won=reload(fight(veteran));
 assert(won.flags.veteranTrialCleared&&won.pack.bag.core337===1);
 assert.equal(won.WorldState.encounters.drill,'subdued');
 assert.equal(won.gold,city.gold+5);assert.equal(won.path.xp,city.path.xp+4);
 assert.equal(won.hp,won.maxhp);assert.deepEqual(won.WorldState.shortUsed,[0]);
 const home=step(won,1);
 assert(!options(home).some(c=>c.to==='drill'));
 const equipped=g.transact(home,'equip','core337');
 const next=go(equipped,'z2_port','ink:shore','battle');
 assert.equal(g.break338(next,next.battle,'attack'),g.cap337(next.battle));
}
async function run(){
 check(await loadApp('game',keys));
 const e=await loadApp('editor','p,makeGame,mediaPath');
 const media=Object.fromEntries(e.p.media.assets.map(a=>[a.id,e.mediaPath(a)]));
 const html=e.makeGame(e.p,{mode:'full'},media);
 const start=html.indexOf('<script>'),end=html.lastIndexOf('})();</script>');
 assert(start>=0&&end>start);
 check(new Function('return '+html.slice(start+8,end)+';return {'+keys+'}})()')());
 console.log('PASS chapter I game and editor preview: LOI_08, LUC_02, free practice and veteran challenge')
}
run().catch(e=>{console.error(e.stack.slice(-1450));process.exitCode=1});
