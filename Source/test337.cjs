'use strict';
const {assert,loadApp,virtual}=require('./test335.cjs');
async function run(){
 const g=await loadApp('game','base,persona,journal337,getScene,choose,visitPlace,link337,battle,attackInfo,beginTrial,difficulty337,journalPage337,transact,inventory,allowed,goods,slot337,profile337,chronicle337,write337,book337,clockBar,draw337,short337,migrate335,STORAGE,edition335,vStart,proof337,render,companyBook,start,esc,hours,price,save,read(){return s},see(x){s=x;home=false;render();return app.innerHTML},set(x){s=x;home=false}');
 const opt=s=>g.getScene(s).choices;
 const get=(s,to)=>typeof to==='number'?opt(s)[to-1]:opt(s).find(c=>c.to===to);
 const pick=(s,to,n=.99)=>{const c=get(s,to);assert(c,s.node+' -> '+to+' / '+opt(s).map(c=>c.to));return g.choose(s,c,()=>n)};
 const step=(s,...ids)=>ids.reduce((t,id)=>pick(t,id),s);
 const site=(s,k,...ids)=>step(g.visitPlace(s,k),...ids);
 const page=s=>{let html=g.see(s);assert(html&&!/undefined|NaN/.test(html),'invalid output '+s.node);return html};
 const wait=(s,n)=>{while(s.actions<n)s=step(s,'pause',1);return s};
 const fresh=()=>step(g.base(),1,3,1,2,3,3,1,1);
 const hub=fresh();
 const edited=await loadApp('editor','kit,p,check,action,audit,pop');
 assert.deepEqual(edited.check(),[]);assert.equal(edited.kit.catalog.length,90);
 edited.action('rules337','');assert(edited.pop.open&&edited.pop.innerHTML.includes('第一章規則'));edited.pop.close();
 const getEngine=p=>new Function('bookData',edited.kit.core.split('const STORAGE=')[0]+';return {getScene,base,choose,vStart}')(p);
 const proj=structuredClone(edited.p);proj.rules337.base.fai=42;
 assert.equal(getEngine(proj).base().hidden.fai,42);assert.equal(g.base().hidden.fai,72);
 for(const row of edited.kit.catalog.slice(-6)){
  const draft=structuredClone(proj);draft.patches=[{id:row.id,title:'標題',text:'內容',speaker:'講述',labels:[{source:row.labels[0],text:'可改'}]}];
  const e=getEngine(draft),t=e.vStart({mode:'original',node:row.id,job:'戰士',at:0,place:'guild',gold:18,rules:[]});
  const sc=e.getScene(t);assert.equal(sc.title,'標題');assert.equal(sc.text,'內容');assert.equal(sc.choices[0].text,'可改')
 }
 g.start();const initial=g.read();
 assert.equal(g.read().node,'fire337');assert.match(page(g.read()),/泥爐/);
 for(const i of [1,2])for(const j of [1,2,3]){
  let a=step(initial,i,j);assert(!g.getScene(a).text.includes('維納斯'));page(a);
  a=step(a,1);assert.equal(a.node,'dream1');assert.deepEqual(a.hidden,g.base().hidden);assert.equal(a.gold,18)
 }
 let found=new Set(),ranges={};
 for(let i=0;i<729;i++){
  const seq=i.toString(3).padStart(6,'0').split('').map(x=>Number(x)+1);const s=step(g.base(),...seq);found.add(g.persona(s))
 }
 for(let j=0;j<27;j++){
  const a={...g.base().hidden};
  j.toString(3).padStart(3,'0').split('').forEach((v,i)=>{for(const [k,n] of Object.entries(g.edition335.mem[i*3+Number(v)].h))a[k]+=n});
  for(const [k,n] of Object.entries(a)){ranges[k]??=[100,0];ranges[k]=[Math.min(n,ranges[k][0]),Math.max(n,ranges[k][1])]}
 }
 assert.deepEqual(ranges,{pol:[15,24],des:[68,73],rep:[5,7],rel:[29,43],fai:[70,76],eth:[53,60]});
 console.log('PASS opening x6, six new editable scenes, 27 background ranges, 729 actual selections',Array.from(found).join('、'));
 const cases=[['guild','dwarf'],['gate','gob'],['market','sea'],['temple','dead'],['yard','human'],['library','giant']];
 let hour=hub;
 for(const [i,[place,id]] of cases.entries()){
  assert.equal(hour.actions,i);assert(g.short337(hour));hour=site(hour,place,'case_'+id,1);
  assert.equal(hour.actions,i);assert(!g.short337(hour));assert.equal(hour.WorldState.short_slot_left,0);
  assert(!opt(site(hour,'guild')).some(c=>c.to?.startsWith('case_')));
  hour=step(hour,'pause',1)
 }
 assert.equal(hour.actions,6);assert.equal(hour.WorldState.shortUsed.length,6);assert(!g.short337(hour));assert.equal(hour.WorldState.slot,'night');
 const tr=site(hub,'guild','writ',1),el=site(tr,'yard','elin',1,1),ledger=g.link337(el,'order_forgery');
 assert.deepEqual(ledger.Knowledge.linked_proofs,['order_forgery']);assert.equal(g.link337(hub,'order_forgery'),hub);
 assert.equal(g.link337(ledger,'order_forgery'),ledger);
 const ph=site(hub,'library','philo',1,1,'folio',1);assert(g.link337(ph,'forged_manuscript').flags.forged_manuscript);
 const lu=site(wait(site(hub,'temple','lucien',2,1),2),'temple','visit_lucien',1);
 const before=step(lu,'depart',1,'altar','bargain');assert.equal(g.link337(before,'prayer_forgery'),before);
 assert(g.link337(step(before,'lime336',1),'prayer_forgery').flags.prayer_forgery);
 const art=site(site(hub,'inn','vera',1,1),'market','merchant',2,1);
 assert(!art.Knowledge.linked_proofs.length);const wit=step(art,'depart',1,'altar','portraitSketch',1);
 assert(g.link337(wit,'time_rift').flags.time_rift);
 assert(!g.journalPage337(hub).includes('原初冰冷'));assert(!g.journalPage337(hub).includes('未蓋紅蠟'));
 const cd=site(site(hub,'yard','elin',3,2),'yard','orders');
 const narrow=pick(cd,1,.42);assert(narrow.push337);assert.equal(narrow.node,'orders');
 const push=pick(narrow,1),pass=pick(narrow,2);assert.equal(push.sp,cd.sp-1);assert.equal(push.node,'accepted');assert.equal(pass.node,'refused');assert.equal(pass.sp,cd.sp);assert.equal(push.last.dice.length,2);
 let dice=[.01,.7,.9];const a=g.draw337(hub,{roll:{adv:true,dc:11,stat:'cha'}},()=>dice.shift());assert.equal(a.roll,11);
 console.log('PASS six short actions, 4 paired proofs, no spoiler, 2d6, advantage, push and decline');
 let goods=structuredClone(hub);goods.gold=100;
 for(const [id,k] of [['ink','market'],['linenRoll','guild'],['salt','market']]){
  goods=g.transact(site(goods,k),'buy',id);assert(g.allowed(goods,'buy',id));assert.equal(g.allowed(wait(goods,2),'buy',id),'')
 }
 assert.deepEqual(goods.ItemLedger.daily_trade_bought,{linen_roll:1,sea_salt:1,squid_ink:1});
 const old=structuredClone(hub);delete old.rulesVersion;delete old.WorldState;delete old.Knowledge;delete old.ItemLedger;old.hidden.des=92;old.hidden.fai=95;
 g.migrate335(old);g.migrate335(old);assert.equal(old.hidden.des,70);assert.equal(old.hidden.fai,72);
 const finish=(t,which='subdued')=>{
  for(let i=0;t.node==='battle'&&i<15;i++){page(t);t=g.battle(t,t.battle.finalChoice?which:t.battle.energy===4?'art':t.sp>=2?'skill':'attack',()=>.0)}
  assert.notEqual(t.node,'battle');return t
 };
 const drills=site(hub,'yard','drill');
 const gift=pick(drills,2);assert(gift.pack.bag.charm337);assert.equal(gift.actions,0);
 const t=pick(drills,1);assert.equal(t.battle.maxEnemy,18);assert.equal(t.actions,0);
 const story=g.difficulty337(t,'story');assert.equal(story.battle.enemy,10);assert.equal(g.difficulty337(story,'iron_blood').battle.enemy,18);
 const guard=g.battle(t,'guard');assert.equal(guard.battle.poise,2);
 const breaks=g.battle(guard,'attack');assert.equal(breaks.battle.energy,4);assert.equal(breaks.hp,guard.hp);
 const art337=g.battle(breaks,'art');assert(art337.energy337<4);
 const metal=finish(t);assert(!metal.pack.bag.core337);assert.equal(metal.path.xp,gift.path.xp);
 const port=site(hub,'z2_port','ink:shore');
 const paid=pick(port,opt(port).findIndex(x=>x.gold===-4)+1);assert(paid.flags.boatFavor);assert.equal(paid.gold,14);
 for(const mode of ['kill','subdued']){
  const x=finish(pick(port,'battle'),mode);assert(x.pack.bag.reed337);assert.equal(x.WorldState.encounters.patrol,mode);
  assert.equal(x.node,'ink:crack');assert(!x.flags.boatFavor);assert.equal(x.Knowledge.tiers.lorin,0)
 }
 const peace=site(hub,'market','ferry',2);assert(peace.flags.ferryPeace&&!peace.pack.bag.hook337);
 const sea=finish(site(hub,'market','ferry',1));assert(sea.pack.bag.hook337&&sea.pack.bag.token337);assert.equal(sea.path.xp,peace.path.xp);
 const red=finish(site(hub,'guild','redNotice337',2));assert(red.flags.redClosed&&red.pack.bag.ore337&&red.pack.bag.blue);assert.equal(red.actions,0);page(red);
 const raid=finish(step(wait(hub,4),'depart',1,'battle'));assert.equal(raid.node,'side');assert(raid.flags.command337&&raid.pack.bag.shell337);
 const tt=structuredClone(lu);tt.life.team=['elin','lucien'];tt.flags.truce=true;
 const result=finish(step(tt,'depart',1,'altar','battle'));
 assert.equal(result.node,'battleWin');assert(result.life.team.includes('lucien'));
 const mild=step(result,1);assert(mild.flags.sparedKeeper&&mild.pack.bag.hammer337);assert.equal(mild.life.team.length,2);assert.equal(mild.web.bonds.lucien.guard,result.web.bonds.lucien.guard+1);assert(!mild.flags.Lucien_ForeheadTestimony);
 const bloody=step(result,2);assert(bloody.flags.killedKeeper&&bloody.pack.bag.bone337);assert.equal(bloody.life.team.length,0);
 assert.equal(bloody.WorldState.encounters.bellkeeper,'kill_take_bell');assert(!bloody.flags.Lucien_ForeheadTestimony);
 console.log('PASS four foes + siege + bounty, posture, energy, difficulty, subdue/kill, H1/H4, goods, migration');
 for(const variant of ['pennyFile','pennyKitchen','pennyPaid','pennyPen']){
  const pen=structuredClone(bloody);pen.node='pennyReply';
  Object.assign(pen.flags,{pennyCase:true,pennyDue:true,[variant]:true});pen.pack.worn.weapon='bone337';
  assert(!/尚欠一枚|未遇本人|只收哥哥|明天的/.test(g.getScene(pen).text));
  const delivered=pick(pen,1);assert.equal(delivered.node,'pennyBell');
  assert(!delivered.pack.bag.bone337&&!delivered.pack.worn.weapon&&delivered.flags.bellReturned&&!delivered.flags.keptBell)
 }
 const visitor=structuredClone(hub);Object.assign(visitor.flags,{miloAccepted:true,miloShared:true});
 g.journal337(visitor);assert(!visitor.Knowledge.cards.includes('LOI_07'));assert(!/LOI_0[789]|LOI_10/.test(g.journalPage337(visitor)));
 visitor.flags.watchTold=true;g.journal337(visitor);assert(visitor.Knowledge.cards.includes('LOI_10'));assert.match(g.journalPage337(visitor),/LOI_10/);
 const w=step(g.base(),1,3,1,2,3);g.write337(w);g.write337(hub);g.write337(hour);g.write337(mild);g.write337(bloody);
 const end=structuredClone(bloody);end.ending='醒來的人';end.node='end';g.write337(end);
 assert(g.profile337().ends.includes('醒來的人'));assert(g.chronicle337().includes('離家前'));
 assert(!g.book337('d0').pack.bag.bone337);assert.equal(g.book337('d0').gold,18);assert.equal(g.book337('before').node,'wake');
 assert(!g.book337('d0').Knowledge.flags.includes('Encounter_bellkeeper_Kill'));
 const g2=await loadApp('game','profile337,read(){return s}');assert.deepEqual(g2.profile337(),g.profile337());assert(g2.read().pack.bag.bone337);
 console.log('PASS separate profile and replay keys, load after restart. All checks passed.')
}
run().catch(e=>{console.error(e.stack.slice(0,1200));process.exitCode=1})
