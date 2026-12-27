'use strict';
const {loadApp,virtual,assert}=require('./test335.cjs');
const fs=require('node:fs');
async function check(){
 const keys='base,getScene,choose,visitPlace,rearrange,battle,difficulty337,beginTrial,journal337,journalPage337,goods,transact,allowed,bookData,cap337,profile337,write337,book337,migrate335,read(){return s},rules350,STORAGE,slot337';
 const g=await loadApp('game',keys);
 const options=s=>g.getScene(s).choices;
 function pick(s,key,rng=.99){
  const cs=options(s),c=typeof key==='number'?cs[key-1]:cs.find(c=>c.to===key);
  assert(c&&!c.disabled,s.node+' -> '+key+' '+cs.map(x=>x.to));
  return g.choose(s,c,()=>rng)
 }
 const step=(s,...xs)=>xs.reduce((t,x)=>pick(t,x),s);
 const go=(s,k,...xs)=>step(g.visitPlace(s,k),...xs);
 const wait=(s,n)=>{while(s.actions<n)s=step(s,'pause',1);return s};
 const fresh=(job=1)=>step(g.base(),1,3,1,2,3,3,job,1);
 const hub=fresh(),dock=go(hub,'market','ferry');
 const win=s=>{for(let i=0;i<20&&s.node==='battle';i++)s=g.battle(s,s.battle.finalChoice?'kill':s.sp?'skill':'attack',()=>.99);assert.equal(s.node,'report');return s};
 const fail=pick(dock,2,0);
 assert.equal(fail.node,'battle');assert.equal(fail.last.margin,-4);
 const clear=x=>{assert(!x.flags.ferryPeace);assert(!x.discovered.includes('小名迴圈'));assert(!x.Knowledge.flags.includes('Encounter_ferryman_Negotiated'))};
 clear(fail);assert(!fail.WorldState.encounters.ferryman);
 const killed=win(fail);clear(killed);
 assert.equal(killed.WorldState.encounters.ferryman,'kill');assert(killed.pack.bag.hook337);
 const retreat=g.battle(fail,'retreat');clear(retreat);assert(!retreat.WorldState.encounters.ferryman);
 const close=pick(dock,2,.18);assert(close.push337);
 clear(pick(close,2));
 for(const s of [g.battle(fail,'talk',()=>.99),pick(close,1),pick(dock,2)]){
  assert.equal(s.WorldState.encounters.ferryman,'negotiated');assert(s.flags.ferryPeace);assert(!s.pack.bag.hook337)
 }
 const corrupt=structuredClone(killed);
 corrupt.rulesVersion=338;corrupt.flags.ferryPeace=true;corrupt.flags.Encounter_ferryman_Negotiated=true;
 corrupt.discovered.push('小名迴圈');corrupt.WorldState.encounters.ferryman='negotiated';g.migrate335(corrupt);
 clear(corrupt);assert.equal(corrupt.WorldState.encounters.ferryman,'kill');
 console.log('PASS 350 ferry failed, victory, retreat, both push choices, negotiation and legacy correction');
 const warrior=go(hub,'yard','elin'),dreamer=go(fresh(7),'yard','elin');
 assert.match(g.getScene(warrior).text,/硃砂/);assert(!g.getScene(dreamer).text.includes('硃砂'));
 assert.equal(pick(warrior,1).Knowledge.seal_source,'training');assert.equal(pick(dreamer,1).Knowledge.seal_source,'elin');
 for(const j of [1,7])for(const memory of [true,false]){
  const start=fresh(j);start.flags.dreamWatch=memory;
  const lamp=go(start,'temple','ink:lamp'),key=pick(lamp,1);
  assert.equal(g.getScene(lamp).text.includes('公會渡夢人'),j===7);
  assert.equal(g.getScene(key).text.includes('鑰匙的重量'),memory);
  assert.equal(g.getScene(key).text.includes('至親'),j===7);
  const vow=pick(key,1);
  assert.equal(vow.Knowledge.cards.includes('LOI_04'),j===7);assert(!vow.Knowledge.cards.includes('LOI_05'))
 }
 const vow=go(hub,'temple','ink:lamp',1,1);
 for(let i=1;i<=5;i++)assert.equal(options(go(wait(vow,i),'inn')).some(c=>c.to==='ink:night'),i%2===1);
 const kitchen=go(vow,'temple','kitchen',1),dusk=wait(kitchen,3);
 const quiet=go(dusk,'inn','ink:night','ink:bread',1,'ink:quiet');
 assert(!quiet.VenusState.venus_consent);
 const end=pick(quiet,1),continued=pick(quiet,2);
 for(const x of [end,continued]){
  assert.equal(x.VenusState.venus_consent,1);assert.equal(x.VenusState.consent_sources.milo,'shared');
  assert.equal(x.ItemLedger.black_rye_bread.owned,0);assert(x.WorldState.milo_guarded)
 }
 assert.equal(end.Arc2_WorldSeed.eligible,false);assert.equal(continued.Arc2_WorldSeed.eligible,null);
 // Full playable route, no state edits or direct scene entry.
 const registered=step(g.base(),1,3,1,1,1,3,1,2);
 const bag=g.transact(registered,'buy','bread');
 const keep=go(bag,'temple','ink:lamp',1,1);
 const back=go(keep,'inn','ink:night','ink:bread',1,'ink:quiet',2);
 const pact=step(back,'depart',1,'altar','bargain',4,1,3,2,1);
 assert.equal(pact.node,'lastDream');assert(pact.flags.pact);
 const finale=step(pact,1,1);
 assert.equal(finale.node,'end');assert.equal(finale.VenusState.venus_consent,3);
 assert.equal(finale.VenusState.ch1_ending,'invite');
 const scar=go(wait(go(hub,'temple','ink:lamp',1,2),4),'temple','palm336',1);
 assert(scar.Knowledge.cards.includes('LOI_07'));assert(!scar.Knowledge.cards.includes('LOI_10'));
 const night=structuredClone(continued);night.node='lastDream';night.flags.pact=true;night.hidden.pol=24;
 assert.equal(options(night).length,2);const respect=pick(night,1);
 assert.equal(respect.VenusState.venus_consent,2);
 const invite=pick(respect,1),rain=pick(respect,5),equal=pick(respect,4);
 assert.equal(invite.Knowledge.ch1_ending,rain.Knowledge.ch1_ending);
 assert.equal(invite.VenusState.venus_consent,3);assert.equal(rain.VenusState.venus_consent,2);
 assert.equal(equal.VenusState.venus_consent,3);assert.equal(step(night,2,2).VenusState.venus_consent,1);
 for(let i=0;i<3;i++)g.journal337(invite);
 assert.equal(invite.VenusState.venus_consent,3);
 const old=structuredClone(invite);old.rulesVersion=338;delete old.flags.inviteAnswer350;delete old.flags.pactAnswer350;delete old.VenusState;
 g.migrate335(old);assert.equal(old.VenusState.venus_consent,1);assert.deepEqual(old.VenusState.unverified,['pact','invitation']);
 console.log('PASS 350 profession x memory, wax, 3 dusk visits, pact and equal invitation vs rain, Milo, unknown old answers');
 for(let day=1;day<=3;day++){
  let x=wait(fresh(),(day-1)*2);
  for(const id of ['linenRoll','ink','salt']){
   const item=g.goods[id];
   x=g.transact(go(x,item.site),'buy',id);assert(g.allowed(x,'buy',id));
   x=go(x,item.buyer);
   if(!g.allowed(x,'sell',id))x=g.transact(x,'sell',id);
   else {assert.match(g.allowed(x,'sell',id),/額度/);assert.throws(()=>g.transact(x,'sell',id))}
  }
  assert(x.ItemLedger.trade_profit<=4&&x.ItemLedger.trade_profit>=3);
  assert.equal(x.actions,(day-1)*2)
 }
 const easy=g.difficulty337(hub,'story');g.beginTrial(easy,'bell');
 assert.deepEqual([easy.battle.maxEnemy,g.cap337(easy.battle),easy.battle.energy],[19,4,2]);
 const iron=g.difficulty337(easy,'iron_blood');assert.equal(iron.battle.maxEnemy,34);assert.equal(g.cap337(iron.battle),5);
 iron.battle.enemy=17;delete iron.battle.shareHP;iron.battle.energy=0;
 const again=g.difficulty337(iron,'story');assert.equal(again.battle.energy,0);assert.equal(again.battle.enemy,10);
 assert.equal(g.difficulty337(again,'iron_blood').battle.enemy,17);
 console.log('PASS 350 day trade limit, boss posture, scaling, health ratio and no recharge on toggling');
 g.write337(hub);g.write337(vow);g.write337(invite);
 assert(virtual.has('Project/run_snapshot_1_day.json')&&virtual.has('Project/run_snapshot_1_dusk.json'));
 assert(virtual.has('Project/meta_profile.json'));assert(!JSON.parse(virtual.get('Project/saves.json'))[g.slot337('d0')]);
 const restored=await loadApp('game',keys);
 assert.equal(restored.read().VenusState.venus_consent,3);assert.equal(restored.book337('d0').VenusState.venus_consent,0);
 assert(restored.profile337().ends.includes('空座之邀'));assert(restored.profile337().iron_blood);
 const profile=restored.profile337();virtual.clear();
 virtual.set('Project/saves.json',JSON.stringify({[g.slot337('meta_profile.json')]:JSON.stringify(profile),[g.slot337('d0')]:JSON.stringify(hub)}));
 const fromOld=await loadApp('game',keys);fromOld.write337(invite);
 assert.deepEqual(JSON.parse(virtual.get('Project/meta_profile.json'))[g.slot337('meta_profile.json')],profile);
 assert.equal(JSON.parse(virtual.get('Project/run_snapshot_1_day.json'))[g.slot337('d0')].gold,18);
 const ed=await loadApp('editor','action,pop,p,upperAudit338,canon350,evaluateArc350');
 const C=ed.canon350,E=ed.evaluateArc350;
 assert.deepEqual([C.layers.length,C.powers.length,C.orders.length,C.armies.length,C.seals.length,C.villains.length,C.bosses.length,C.endings.length],[4,5,18,12,5,6,9,10]);
 assert.equal(ed.upperAudit338(ed.p).length,0);ed.action('upper338','');assert.match(ed.pop.innerHTML,/十二國軍制/);assert.match(ed.pop.innerHTML,/推演同意分數/);
 const game=fs.readFileSync('../App/game.html','utf8');assert(!/canon350=|evaluateArc350|奧古斯都容器|mortal_venus_post_weir/.test(game));
 const future={honestReunion:true,weirDestroyed:true,autonomyIntact:true,sheAgrees:true,throne:true,action:'release'};
 assert.equal(E(invite,future).id,'pure_love');assert.equal(E(rain,future).id,null);assert.equal(E(end,future).Arc2_WorldSeed.eligible,false);
 const scenarios=[{settled:true,action:'stay'},{stance:'save',action:'replace',cassius:true},{honestReunion:true,stance:'aid',weirDestroyed:false,action:'close',sheAgrees:true},future,{action:'burn',throne:true},{action:'return',stance:'war',weirDestroyed:false},{intercepted:true,hidden:{des:80}},{religionFounded:true,action:'crown',ignoredStop:true},{action:'rule',regentDeal:true,hidden:{pol:40}},{specimen:true,vessel:true,action:'research'}];
 for(const [i,ctx] of scenarios.entries()){
  const res=E({...invite,Knowledge:{blank_note:true}},ctx);
  assert.equal(res.id,C.endings[i].id);assert.equal(res.Arc2_WorldSeed.eligible,i>=3);assert.equal(Object.keys(res.companions).length,5)
 }
 console.log('PASS 350 split persistence, legacy import, editor-only canon, 9 boss cards, 10 ending rules and 50 companion results')
}
check().catch(e=>{console.error(e);process.exitCode=1});
