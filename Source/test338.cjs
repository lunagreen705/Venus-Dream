'use strict';
// Node 24. Uses the two assembled programs and a disposable desktop adapter.
const {assert,loadApp,virtual}=require('./test335.cjs'),fs=require('node:fs');
async function run(){
 const g=await loadApp('game','base,choose,getScene,visitPlace,vMatch,journal337,migrate335,inventory,relics,journalPage337,hours,esc,bookData,beginTrial,teach338,battle,nature338,fieldNote338,break338,damage337,origins338,crestNames338,trials,stage,write337,read(){return s},view(x){s=x;home=false;render();return app.innerHTML},start');
 const e=await loadApp('editor','kit,p,check,action,pop,upperAudit338,extraPanel,extraView,doll,verifyWorld,upgrade,V,saveProject,dirty');
 const list=x=>g.getScene(x).choices,pick=(x,to)=>{
  const opts=list(x),c=typeof to==='number'?opts[to-1]:opts.find(z=>z.to===to);
  assert(c&&!c.disabled,x.node+' -> '+to+' / '+opts.map(x=>x.to));return g.choose(x,c,()=>.97)
 };
 const step=(x,...ids)=>ids.reduce(pick,x),site=(x,k,...ids)=>step(g.visitPlace(x,k),...ids);
 const before=step(g.base(),1,3,1,2,3,3),registry=step(before,1),city=step(registry,1);
 assert.equal(city.gold,18);assert.match(g.getScene(registry).text,/十二枚銀格羅申/);
 const inv=(x,k)=>g.inventory(x,k,g.esc,g.hours);
 const cash=inv(city,'cash');for(const v of ['銀格羅申','10 銅子','20 G','灰堰村','15 G','12 G'])assert(cash.includes(v),v);
 const veri=site(city,'inn','vera',1);assert.match(g.getScene(veri).text,/四枚銀格羅申/);
 assert.equal(pick(veri,1).ItemLedger.faceless_coin.owned,0);const coin=pick(veri,2);assert.equal(coin.gold,14);assert.equal(coin.ItemLedger.faceless_coin.owned,1);
 assert(!coin.ItemLedger.faceless_coin.currency&&g.relics(coin).some(x=>x[1]==='無面銅幣'));
 const rain=site(city,'inn','case_fae');
 assert.match(g.getScene(rain).text,/一百枚銀格羅申/);
 const sold=pick(rain,1),released=pick(rain,2);
 assert.equal(sold.gold,118);assert.equal(sold.ItemLedger.rain_sale.paid_G,100);
 assert.equal(released.gold,23);assert.equal(released.ItemLedger.rain_sale.paid_G,0);
 assert.equal(sold.WorldState.rain_contract,'sold');assert.equal(released.WorldState.rain_contract,'released');
 assert(!list({...sold,node:'lastDream'}).some(c=>c.flags?.sharedRain));
 assert(list({...released,node:'lastDream'}).some(c=>c.flags?.sharedRain));
 assert(!list(step(sold,'pause',1)).some(c=>c.to==='case_fae'));
 const inn=site(city,'inn','case_dragon'),kept=pick(inn,1),bought=pick(inn,2);
 assert.match(list(inn)[0].hint,/收執聯/);
 assert(!city.flags.C3_ClaimReceipt&&!city.flags.C3_ClaimBoughtOut);
 assert.equal(kept.gold,18);assert.equal(bought.gold,23);
 for(const [x,req,state] of [[kept,true,'renewed'],[bought,false,'bought_out'],[city,false,'unseen']]){
  assert.equal(x.WorldState.red_scale_debt,state);
  assert.equal(x.ItemLedger.red_scale_receipt.owned,Number(req));
  assert.equal(!!x.flags.C3_ClaimBoughtOut,x===bought);
  assert.equal(x.Knowledge.flags.includes('C3_ClaimReceipt'),req);
  assert.equal(g.vMatch(x,{type:'flag',key:'C3_ClaimReceipt',value:true}),req);
  assert.equal(inv(x,'relics').includes('赤鱗旅舍・債權收執聯'),req);
  const snapshot=g.journalPage337(x)+g.view(x)+inv(x,'relics');
  assert(!/縫腹之王|瓦倫・灰原|血契|亨利克|冰窖|血婚儀/.test(snapshot));
  const old=structuredClone(x);old.rulesVersion=337;
  for(const k of Object.keys(old.flags))if(k.startsWith('C3_'))delete old.flags[k];
  delete old.ItemLedger.red_scale_receipt;delete old.WorldState.red_scale_debt;
  const migrated=g.migrate335(old),twice=g.migrate335(structuredClone(migrated));
  assert.deepEqual(migrated,twice);assert.equal(twice.gold,x.gold);assert.deepEqual(twice.hidden,x.hidden);
  assert.equal(twice.ItemLedger.red_scale_receipt.owned,Number(req));
 }
 g.write337(kept);
 const restored=await loadApp('game','read(){return s}');assert.equal(restored.read().ItemLedger.red_scale_receipt.owned,1);
 console.log('PASS G ledger, 4 G token, 100 G rain vs release, three C3 states, migration, direct save reload and no future spoilers');
 const pit=site(city,'guild','redNotice337',2),wood=site(city,'yard','drill',1);
 const port=site(city,'z2_port','ink:shore','battle'),boat=site(city,'market','ferry',1);
 const knight=step(city,...Array(4).fill(['pause',1]).flat(),'depart',1,'battle');
 const guard=step(city,'depart',1,'altar','battle');
 for(const [x,kind,art] of [[pit,'returned','mine338'],[wood,'craft','dummy338'],[port,'spirit','patrol338'],[boat,'spirit','boat338'],[knight,'person','guard338'],[guard,'person','goblin']]){
  assert.equal(g.nature338(x.battle),kind);const sc=g.getScene(x);assert.equal(sc.guestBase,art);const html=g.view(x);
  assert(!/undefined|NaN|[一二三四五六七八九十百]枚金幣/.test(html));if(art!=='goblin'){
   assert(html.includes('data-crest="'+art+'"'));assert(!html.includes('data-sprite="goblin"'));
   assert(e.doll(art).includes('data-crest="'+art+'"'))
  }
 }
 const asJob=(s,name,weapon)=>{
  const x=structuredClone(s);x.job=name;x.sp=3;if(weapon){x.pack.bag[weapon]=1;x.pack.worn.weapon=weapon}return x
 };
 const priest=asJob(pit,'神官'),withOar=asJob(pit,'神官','z2_oar'),mage=asJob(wood,'法師'),guide=asJob(pit,'渡夢人');
 assert.equal(g.battle(priest,'skill').battle.poise,2);assert.equal(g.battle(withOar,'skill').battle.poise,2);
 assert.equal(g.battle(withOar,'attack').battle.poise,2);assert.equal(g.break338(asJob(guard,'神官','z2_oar'),guard.battle,'skill'),1);
 assert.equal(g.battle(mage,'skill').battle.poise,2);
 assert.equal(g.battle(guide,'skill').battle.poise,1);
 const runes=structuredClone(wood);runes.life.team=['philo'];
 const exposed=g.battle(runes,'help-philo');assert(exposed.battle.expose);assert.equal(g.break338(exposed,exposed.battle,'attack'),2);
 for(const [n,word] of [[2,'符文'],[4,'守了一夜'],[7,'引魂燈']]){
  const actual=step(before,n,1);assert(g.journalPage337(actual).includes(word));
 }
 const burst=structuredClone(guide);burst.battle.energy=4;
 const b2=g.battle(burst,'art');assert.equal(b2.battle.poise,4);
 burst.battle.poise=1;const beaten=g.battle(burst,'art');assert.equal(beaten.node,'report');assert(beaten.pack.bag.ore337);
 assert.equal(g.getScene(beaten).guestBase,'mine338');
 assert(!g.view(beaten).includes('data-sprite="goblin"'));
 for(const [kind,mark] of [['beast','bound338'],['echo','expose']]){
  const q=structuredClone(pit);g.trials.red337.origin338=kind;
  assert.equal(g.nature338(q.battle),kind);const partial=g.damage337(q,false);q.battle[mark]=true;
  assert(g.damage337(q,false)>partial);
  if(kind==='beast'){const a=asJob(pit,'遊俠');a.battle.energy=4;assert(g.battle(a,'art').battle.bound338)}
  if(kind==='echo'){const a=g.battle(asJob(pit,'渡夢人'),'skill');assert(a.battle.expose)}
 }
 g.trials.red337.origin338='returned';
 console.log('PASS six encounter identities, emblems, oar / blessing / return, doubling cap, arcane, beast and echo mechanisms');
 assert.deepEqual(e.check(),[]);assert.deepEqual(e.upperAudit338(e.p),[]);
 assert.equal(e.kit.catalog.length,90);
 const mapCheck=['黑鐵山脈聯邦','北境魔王領','自由邊境同盟','光明教廷直轄領','奧雷利亞帝國','拉特爾王國','艾爾維恩精靈王庭','緋月公國','維斯塔商業共和國','潮汐諸城','赫爾加草原汗國','索爾曼蘇丹國'];
 const oldProject=structuredClone(e.p);for(const f of oldProject.foes)delete f.origin338;
 oldProject.foes.find(x=>x.id==='red337').look='goblin';e.upgrade(oldProject);
 assert.equal(oldProject.foes.find(x=>x.id==='red337').look,'mine338');
 assert.deepEqual(e.verifyWorld(oldProject),[]);
 e.action('upper338','');assert(e.pop.open);assert.match(e.pop.innerHTML,/灰堰村/);assert.match(e.pop.innerHTML,/0 項提醒/);assert.match(e.pop.innerHTML,/西北/);assert.match(e.pop.innerHTML,/七日冰室/);for(const area of mapCheck)assert(e.pop.innerHTML.includes(area),area);e.pop.close();
 const r=e.p.foes.find(x=>x.id==='red337');assert.match(e.extraPanel('foes',r),/源.*上冊 v9/);
 const changed=structuredClone(e.p);
 changed.foes.find(f=>f.id==='red337').look='goblin';
 changed.wares.find(f=>f.id==='bread').price=4;
 changed.patches.push({id:'guild2',text:'十二枚金幣'});
 assert.equal(e.upperAudit338(changed).length,3);
 const tuned=structuredClone(e.p);
 tuned.rules337.base.des=92;
 const notes=e.upperAudit338(tuned);
 assert.equal(notes.length,1);
 assert.match(notes[0],/下冊 v6.*70/);
 assert.equal(tuned.rules337.base.des,92);
 changed.foes[0].origin338='bad';assert(e.verifyWorld(changed).length);
 const c=e.kit.catalog;for(const id of ['guild2','vera2','case_fae'])assert.match(c.find(x=>x.id===id).text,/銀格羅申/);
 for(const k of ['C3_ClaimRenewed','C3_ClaimBoughtOut','C3_ClaimReceipt'])assert(Object.hasOwn(e.V.flags,k));
 assert(!/一百枚金幣|十二枚金幣|四枚金幣/.test(e.kit.core));
 const script=fs.readFileSync('../App/game.html','utf8');assert(script.includes(e.kit.core));assert(!script.includes('upperPanel338('));assert(!/audit350\(|canon350=|upperPanel338\(/.test(script));
 assert(!/縫腹之王|亨利克四世|瓦倫・灰原|血婚儀/.test(JSON.stringify(e.kit.catalog)));
 console.log('PASS v9 studio, 7 prices, 3 injected differences, legacy presets, catalog, editor-only content isolation');
}
run().catch(e=>{console.error(e);process.exitCode=1})
