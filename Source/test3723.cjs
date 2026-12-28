'use strict';
const {assert,loadApp}=require('./test335.cjs');
async function check(){
 const g=await loadApp('game','vStart,getScene,choose,journal337,migrate335,startEncounter,forecast');
 const options=x=>g.getScene(x).choices;
 const cmd=(x,k)=>options(x).find(c=>c.key===k);
 const take=(x,k)=>{
  const c=cmd(x,k);assert(c,k+' in '+options(x).map(v=>v.key));
  return g.choose(x,c,()=>.99)
 };
 const fresh=(n,job='戰士',team=[],consent=false)=>{
  const x=g.vStart({mode:'journey4',job,gold:18,at:0});
  x.life.team=team;
  if(consent)x.arc.args.honestReunion=true;
  g.journal337(x);
  g.startEncounter(x,n,n===8?'cassius':'choice');
  return x
 };
 const solo=fresh(8);
 assert(cmd(solo,'rune').text.includes('掩護'));
 assert(cmd(solo,'rune').hint.includes('不回復資源'));
 const first=take(solo,'rune');
 assert.equal(first.arc.fight.runes,2);
 assert.equal(first.arc.fight.energy,solo.arc.fight.energy);
 assert.match(first.arc.fight.log,/法師/);
 const last=take(take(g.migrate335(JSON.parse(JSON.stringify(first))),'rune'),'rune');
 assert.equal(last.arc.fight.runes,0);assert(!cmd(last,'rune'));
 const mage=fresh(8,'法師'),assisted=fresh(8,'戰士',['philo']);
 assert.match(cmd(mage,'rune').text,/以法師/);
 assert.equal(take(mage,'rune').arc.fight.energy,mage.arc.fight.energy+1);
 assert.match(cmd(assisted,'rune').text,/菲洛/);
 const supported=take(assisted,'philo');
 assert.equal(supported.arc.fight.runes,2);assert(!cmd(supported,'philo'));
 assert.equal(take(supported,'rune').arc.fight.runes,1);
 assisted.life.left.philo='信任破裂';
 assert(!cmd(assisted,'philo'));assert.match(cmd(assisted,'rune').text,/掩護/);
 assert.equal(g.choose(assisted,cmd(mage,'rune')),assisted);
 const p2=fresh(9,'戰士',['lucien','vera']);
 const b=p2.arc.fight;
 b.hp=Math.floor(b.max/2);b.poise=1;b.dust=1;b.fear=2;
 assert.equal(g.forecast(b).effect,'erase');
 for(const k of ['clean','guard','cut','lucien']){
  const hit=take(p2,k).arc.fight;
  assert(hit.life<b.life,k+' may not bypass the four-force requirement');
  assert(!hit.log.includes('截斷意圖'))
 }
 for(const k of ['art','vera']){
  const hit=take(p2,k).arc.fight;
  assert.equal(hit.life,b.life);assert.match(hit.log,/截斷意圖/)
 }
 const cold=fresh(9),warm=fresh(9,'戰士',['elin'],true);
 assert.equal(cold.VenusState.venus_consent,3);
 assert.equal(warm.VenusState.venus_consent,4);
 const damage=(x,k)=>x.arc.fight.hp-take(x,k).arc.fight.hp;
 const normal=damage(cold,'cut');
 warm.arc.fight.fear=2;
 assert.equal(damage(warm,'cut'),2*normal);
 const protectedTurn=take(warm,'elin');
 assert(!protectedTurn.arc.fight.fear&&protectedTurn.arc.fight.warmth);
 const restored=g.migrate335(JSON.parse(JSON.stringify(protectedTurn)));
 const hit=take(restored,'cut');
 assert(!hit.arc.fight.warmth);
 assert.equal(restored.arc.fight.hp-hit.arc.fight.hp,2*normal);
 assert.equal(damage(hit,'cut'),normal);
 console.log('PASS 3723 caster-only oath pillars, cover cost and continuity, erasure threshold, one-shot hearth after save/load')
}
check().catch(e=>{console.error(e.stack.slice(-1250));process.exitCode=1});
