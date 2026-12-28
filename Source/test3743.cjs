'use strict';
// Both runs below start with real choices. Editor-only counterexamples never alter a playthrough.
const {loadApp,assert}=require('./test335.cjs');
const {api:baseApi,actions,routes}=require('./test372.cjs');
const api=baseApi+',transact,difficulty337';
const canon=require('../Content/author/canon.json').endings;
function verify(g,label){
 const u=actions(g);
 const {sc,keys,pick,step,walk,go,load,fight,hub,wait,kept,given,saved,lost,signed}=u;
 const {depart,autumn,report,sword,prepare,prep,wax,north,basic,checked}=routes(g,u);
 const has=(x,k)=>keys(x).includes(k);
 const view=x=>g.view(x);
 const travel=x=>x.WorldState.journey;
 const start=depart(hub);
 const {tales,continuity}=g.content360.journey;
 const spring=x=>walk(depart(x),'work family day day feast work family');
 const mirror=x=>pick(sword(report(autumn(depart(x)))),'mirror');
 const road=x=>pick(x,'mediate');
 const sellList=h=>go(wait(go(h,'inn','vera',1,1)),'inn','visit_vera',2);
 const sold=sellList(hub),passage=go(sellList(go(hub,'gate','case_demon',1)),'gate','case_gob',1);
 const toNorth=x=>north(walk(wax(walk(x,'trial pass pass pass')),'check rain'));
 // The spring letters and signed transcripts have independent witnesses.
 const letter=x=>pick(spring(x),'neighbor').arc.note;
 assert.match(letter(saved),/菲洛.*新詞.*薇拉/);
 assert.doesNotMatch(letter(lost),/菲洛/);
 const left=go(saved,'inn','visit_philo',2);
 assert.match(letter(left),/抄本/);assert.doesNotMatch(letter(left),/菲洛/);
 const copied=walk(prep(left),'clay trial pass proof2 proof3 submit');
 assert.equal(copied.PartyAndCast.companions.PHL.journey,'transcript_only');
 assert.equal(checked.PartyAndCast.companions.PHL.journey,'witnessed_neologism');
 assert(!has(prep(given),'prayer'));
 assert.match(sc(pick(spring(kept),'tale3')).text,/路西恩.*止血.*額頭/);
 assert.doesNotMatch(sc(pick(spring(given),'tale3')).text,/路西恩|額頭/);
 const named=walk(prep(kept),'lime trial proof0 proof1 submit');
 assert.match(named.arc.note,/刪掉的名字.*別來/s);assert.match(named.arc.note,/殘燭/);
 assert.equal(named.PartyAndCast.companions.LOI.journey,'ally_lantern');
 assert.match(sc(mirror(hub)).text,/那一晚她守著誰/);
 assert.match(sc(walk(spring(hub),'day day feast')).text,/黑疤/);
 assert.match(sc(walk(spring(hub),'day day feast work family tale4')).text,/洛茵.*左掌/);
 assert.match(sc(walk(autumn(depart(go(hub,'temple','case_dead',1))),'tale7')).text,/白花/);
 assert.match(sc(walk(autumn(depart(go(hub,'temple','case_dead',2))),'tale7')).text,/巡隊代讀/);
 const rescue=sword(report(autumn(depart(signed))));
 assert(has(rescue,'apple'));assert(!has(sword(report(autumn(start))),'apple'));
 assert.match(sc(walk(rescue,'apple mirror')).text,/蘋果/);
 const relieved=toNorth(prep(signed)),normal=toNorth(basic);
 assert.equal(road(normal).arc.corpses,30);
 assert.equal(road(relieved).arc.corpses,10);
 assert.equal(pick(relieved,'aid').arc.corpses,30);
 assert.equal(road(relieved).PartyAndCast.companions.ELN.journey,'ally_saved_aide');
 assert.match(sc(pick(checked,'rain')).text,/護心鏡|雨巷|不一定/);
 assert.match(sc(walk(checked,'rain king')).text,/薇拉.*冰宮/);
 const warn=walk(wax(walk(prep(sold),'trial pass pass pass')),'check rain king');
 assert.match(sc(warn).text,/沒有署名.*冰宮/);assert.doesNotMatch(sc(warn).text,/薇拉/);
 assert.doesNotMatch(letter(sold),/薇拉/);
 const coinOnly=go(wait(go(hub,'inn','vera',2,2)),'inn','visit_vera',2);
 for(const x of [sold,passage,coinOnly]){
  const y=toNorth(prep(x));assert(!has(y,'aid')&&!has(y,'betray'));assert(has(y,'war')&&has(y,'mediate'))
 }
 const via=walk(toNorth(prep(passage)),'field372 field_market northCoin leave372');
 assert(has(via,'betray')&&has(load(via),'aid'));assert.doesNotMatch(sc(via).text,/薇拉/);
 assert.equal(travel(pick(via,'aid')).snow_guide,'night_market_guide');
 assert.equal(travel(pick(normal,'aid')).snow_guide,'ally_snowline');
 const noVera=walk(via,'aid safe safe safe letter horse gate');
 assert.doesNotMatch(sc(noVera).text,/薇拉/);assert.match(sc(noVera).text,/菲洛/);
 assert(!noVera.arc.allies.includes('ally_ward'));
 assert.doesNotMatch(sc(walk(toNorth(prep(given)),'mediate safe')).text,/路西恩/);
 const tent=walk(normal,'mediate safe safe');
 assert.equal(tent.PartyAndCast.companions.LUC.journey,'ally_ward');
 assert.match(sc(pick(road(normal),'safe')).text,/路西恩.*洛茵/);
 // Take each local story as the first or second main action and skip it independently.
 let season=start;
 for(let i=0;i<4;i++){
  const village=walk(season,'work family');
  assert.equal(village.arc.main,2);assert.equal(village.arc.short,2);
  const short=walk(village,'neighbor rest');
  assert.equal(short.arc.main,2);assert.equal(short.arc.short,0);assert(!has(short,'want'));
  const missed=walk(short,'day day feast');
  for(const j of [2*i,2*i+1]){
   assert.equal(travel(missed).season_results[j],'missed');assert(g.arcJournal(missed).includes(tales[j][6]));
   for(const late of [false,true]){
    const x=pick(late?pick(village,'day'):village,'tale'+j);
    assert.equal(sc(load(x)).text.includes(continuity.late[j]),late);
    assert(!sc(x).text.includes(tales[j][6]));
    for(const key of ['first','second']){
     const y=load(pick(x,key));assert.equal(y.arc.quests[j],(late?'late-':'')+key);
     assert.equal(y.arc.main,late?0:1);assert(!has(y,'tale'+j))
    }
   }
  }
  if(!i)assert.equal(missed.arc.stage,2);
  season=missed
 }
 assert.equal(sc(walk(start,'work family tale1')).face,20);
 const memory=n=>sc(walk(spring(go(hub,'inn','case_fae',n)),'day day feast work family tale5')).text;
 assert.match(memory(1),/共撐一把傘/);assert.match(memory(2),/檐下退回去的妖精/);
 const jobs={};
 for(const k of ['family','inn','craft','cult']){
  let x=start;
  for(let i=1;i<=4;i++){
   const now=pick(x,'work'),job=pick(now,k);
   assert.equal(job.arc.args.settled,i>=3&&k!=='cult');
   assert.equal(!!job.arc.args.createdGod,i>=3&&k==='cult');
   assert.equal(job.gold-now.gold,({family:0,inn:18,craft:10,cult:39})[k]);
   if(k==='family'){assert.equal(job.arc.stress,0);assert.equal(job.hidden.eth,Math.min(100,now.hidden.eth+5))}
   if(k==='cult')assert.equal(job.hidden.fai,Math.min(100,now.hidden.fai+6));
   x=walk(job,(k==='craft'?(i%2?'edge ':'village '):k==='cult'&&i===3?'command ':'')+'day day feast')
  }
  jobs[k]=x
 }
 assert.equal(jobs.craft.arc.edge,4);assert.equal(jobs.craft.arc.armor,2);
 assert.equal(jobs.cult.VenusState.consent_breakdown.penalty,2);
 assert.match(walk(jobs.craft,'ledger sea call').arc.note,/便條/);
 assert(!has(walk(jobs.cult,'ledger sea call'),'farewell'));
 assert.match(sc(walk(jobs.craft,'ledger sea call farewell')).text,/暗鉚/);
 assert.match(sc(walk(jobs.inn,'ledger sea call capital')).title,/客房/);
 assert(!has(jobs.family,'cache'));assert(!has(jobs.family,'barter'));
 const tax=(x,key,method)=>{
  let y=walk(x,key);if(y.arc.fight)y=fight(y);
  assert.equal(y.arc.id,'ledger');assert.equal(travel(load(y)).tax,method);
  assert.equal(x.gold-y.gold,method==='ledger'?18:0);assert(g.arcJournal(y).includes(continuity.tax[method]));
  return y
 };
 tax(jobs.family,'ledger','ledger');tax(season,'cache','cache');tax(season,'barter','barter');tax(jobs.family,'night ledger','night');
 tax(walk(autumn(depart(coinOnly)),'day day feast'),'coinPass','coinPass');
 const bonds=tax(jobs.family,'collector','collector');assert(bonds.ItemLedger.vista_bonds&&bonds.ItemLedger.vista_letter);
 // Both travel clocks, including early collapse and the snow pursuit.
 for(const side of ['war','mediate','aid','betray']){
  const pub=['war','mediate'].includes(side);
  let y=pick(normal,side);
  for(const n of (pub?[1,12,24,35]:[1,5,9,12])){
   assert.equal(travel(load(y)).days,n);if(y.arc.id==='crossing')y=pick(y,'safe')
  }
  assert.equal(y.arc.id,'palace');assert(!travel(y).crisis)
 }
 const early=walk(normal,'war rush rush');
 assert.equal(early.arc.id,'crisis');assert.equal(travel(early).days,24);
 assert.equal(travel(pick(load(early),'palace')).days,35);
 assert.equal(walk(relieved,'war rush rush').arc.id,'crossing');
 assert.equal(travel(walk(via,'betray rush rush rush palace')).days,12);
 const receipt=walk(toNorth(prep(go(hub,'inn','case_dragon',1))),'aid safe safe safe cellar letter');
 assert(receipt.ItemLedger.blood_pact_442&&!receipt.arc.rewards.includes(6));assert.equal(receipt.arc.kingFate,'released');
 assert(has(walk(receipt,'horse'),'gate'));assert(!has(walk(receipt,'private'),'gate'));
 // Complete the four replies before travelling, and retain the independent Milo ending.
 for(let n=1;n<=4;n++){
  let x=step(hub,'depart',1,'altar','bargain',1,1,1,1,1,n,1,1);
  assert(!g.arcReady(x));assert.equal(g.beginArc(x),x);
  x=pick(x,'pennyReply');if(has(x,'pennyBridge'))x=pick(x,'pennyBridge');
  const y=g.beginArc(load(pick(x,'end')));assert(!y.arc.sample);
  assert.match(y.Knowledge.penny_reply,[null,/尚欠一枚/,/廚房/,/兩枚銅子/,/板車/][n]);
  assert(g.arcJournal(pick(y,'work')).includes(y.Knowledge.penny_reply))
 }
 const reg=step(g.base(),1,3,1,1,1,3,1,2);
 const keep=go(g.transact(reg,'buy','bread'),'temple','ink:lamp',1,1);
 const quiet=go(keep,'inn','ink:night','ink:bread',1,'ink:quiet');
 const dawn=load(pick(quiet,1));assert(!g.arcReady(dawn));assert.equal(g.beginArc(dawn),dawn);
 assert.equal(dawn.Arc1_Meta.ending_id,'milo_dawn');assert.equal(dawn.Arc2_WorldSeed.eligible,false);
 const end=step(quiet,2,'depart',1,'altar','bargain',4,1,3,2,1,1,1);
 const shared=g.beginArc(end);
 assert(!shared.flags.Loin_PrepaidDeath);assert.equal(shared.VenusState.consent_sources.milo,'shared');
 assert.match(sc(walk(shared,'work family day day feast work family day day feast')).text,/三份/);
 const year=walk(shared,'work family want neighbor tale0 first tale1 first feast work family tale2 first tale3 first feast work family neighbor tale4 first tale5 second feast work family neighbor tale6 first tale7 first feast cache sea call');
 assert(year.arc.allies.includes('border_respect'));assert.match(sc(walk(year,'capital wedding sword mirror')).text,/姊姊/);
 // Per-boss break, special action, difficulty round trip and reward.
 const bosses=new Set();
 const win=(x,n,spare=true)=>{
  const b=x.arc.fight;assert.equal(b.n,n);bosses.add(n);
  const easy=g.difficulty337(x,'story');assert.equal(easy.arc.fight.max,Math.ceil(b.max*.55));
  const again=g.difficulty337(load(easy),'iron_blood');
  for(const k of ['life','hp','poise','energy','will'])assert.equal(again.arc.fight[k],b[k]);
  const y=fight(again,spare);
  assert(y.arc.rewards.includes(n));assert(y.ItemLedger.journey_rewards.includes(g.content360.journey.spoils[n-1]));
  return load(y)
 };
 const art=go(go(hub,'inn','vera',1,1),'market','merchant',2,1);
 const wit=g.link337(step(art,'depart',1,'altar','portraitSketch',1),'time_rift');
 const awake=step(wit,1,1,1,2,1,'醒來的人');
 const winter=walk(g.beginArc(awake),'work cult tale0 second');
 assert.match(pick(winter,'art').arc.fight.log,/截斷/);
 const summer=walk(win(winter,1),'tale1 second feast work cult day day feast work cult command tale5 first');
 assert.equal(summer.arc.fight.energy,3);
 const kiln=win(summer,2);assert(kiln.arc.privacy);assert(!fight(summer,false).arc.privacy);
 const doll=walk(kiln,'doll strike');assert(pick(doll,'cut').arc.fight.clockStruck);
 const trial=walk(win(doll,3),'day feast work craft edge neighbor day day feast barter sea call capital wedding sword mirror prepare prayer lime clay trial pass pass pass squad');
 assert.equal(pick(trial,'art').arc.fight.line,1);
 const duel=walk(win(trial,4),'check duel');
 assert.match(pick(duel,'art').arc.fight.log,/截斷/);
 const hard=walk(win(duel,5),'force deal refuse betray rush rush rush palace cellar kingFight');
 assert.equal(hard.arc.letterFrom,'mercy');assert(hard.arc.allies.includes('border_militia'));
 assert.equal(hard.arc.fight.meds,2);assert.equal(hard.arc.edge,2);
 const horse=walk(win(hard,6),'private charge');assert(horse.arc.pact);
 const giant=pick(win(horse,7),'giant');assert.equal(giant.arc.fight.shield,50);
 assert.equal(pick(giant,'rune').arc.fight.runes,2);
 const control=walk(win(giant,8),'listen absolve bind control');
 assert.equal(control.VenusState.venus_consent,0);assert(!has(pick(control,'choice'),'release'));
 const travelStart=toNorth(walk(year,'capital wedding sword mirror prepare'));
 const core=walk(travelStart,'mediate safe safe safe letter horse gate giant');
 assert.equal(core.arc.fight.shield,30);
 const choice=walk(fight(core),'hearth answer open');
 assert.deepEqual(choice.VenusState.consent_breakdown.credits,Array(6).fill(true));
 assert.equal(choice.VenusState.venus_consent,6);
 const throne=pick(choice,'throne');let defeated=throne;
 for(let i=0;i<25&&defeated.arc.fight?.life;i++)defeated=pick(defeated,'cut');
 assert.equal(defeated.arc.fight.life,0);assert.deepEqual(pick(load(defeated),'retry').arc.fight,throne.arc.fight);
 const burned=win(throne,9);assert.equal(bosses.size,9);
 const dark=walk(fight(walk(travelStart,'aid safe safe safe letter horse gate giant')),'hearth answer open');
 // Missing prerequisites hide the actual command as well as rejecting it in the simulator.
 const noTreaty=walk(wax(walk(basic,'trial pass pass pass')),'check rain king free refuse');
 const noConsent=walk(fight(walk(noTreaty,'aid safe safe safe letter horse gate giant')),'listen absolve bind');
 const noDeal=pick(noConsent,'control');
 const low=walk(fight(walk(normal,'mediate safe safe safe letter horse gate giant')),'hearth answer open control');
 const blocked=[
  [walk(jobs.cult,'ledger sea call'),'farewell'],[dark,'replace'],[noConsent,'close'],[noConsent,'release'],
  [choice,'burn'],[dark,'return'],[low,'intercept'],[low,'crown'],[noDeal,'rule'],[noDeal,'research']
 ];
 for(const [i,[state,k]] of blocked.entries())assert(!has(load(state),k),canon[i].name+' should be locked');
 const finals=[pick(year,'farewell'),pick(choice,'replace'),pick(dark,'close'),pick(choice,'release'),pick(burned,'burn'),pick(choice,'return'),
  walk(choice,'control intercept'),pick(control,'crown'),walk(choice,'control rule'),pick(control,'research')];
 for(const [i,x] of finals.entries()){
  const r=canon[i],y=load(x),world=x.Arc2_WorldSeed;
  assert.equal(x.arc.final,r.id);assert.equal(x.Arc1_Meta.ending_id,r.id);
  assert.equal(world.world_state_tag,r.tag);assert.equal(world.eligible,i>=3);
  assert.equal(world.active_crises.length,[0,0,0,4,3,2,4,4,4,4][i]);
  assert.deepEqual(y.Arc2_WorldSeed,world);assert.deepEqual(y.PartyAndCast.endings,r.companions);
  const page=view(y);for(const text of Object.values(r.companions))assert(page.includes(text));
  assert(page.includes(g.content360.journey.epilogues[r.id][1]));
  if(r.tag)assert(page.includes(continuity.seeds[r.tag].echo));
  assert.equal(pick(y,'back2').Arc2_WorldSeed.eligible,null)
 }
 assert.match(sc(finals[0]).text,/門柱/);assert.doesNotMatch(sc(finals[0]).text,/去年旅店/);
 assert.equal(finals[1].PartyAndCast.antagonists.ANT_06,'released');
 assert.equal(finals[1].PartyAndCast.companions.PHL.journey,'ally_staff_engraved');
 assert(finals[3].VenusState.ext_flags.includes('Ext_OriginalThrone_Awake'));
 assert.match(sc(finals[4]).text,/路西恩.*清水/);
 assert.equal(finals[6].VenusState.venus_consent,0);assert.equal(finals[9].VenusState.venus_consent,0);
 for(const key of ['back2','back3','back4','back5']){
  const rew=pick(load(finals[3]),key);
  assert.deepEqual(rew.PartyAndCast.endings,{});assert.equal(rew.Arc2_WorldSeed.eligible,null);
  assert(!rew.VenusState.ext_flags.includes('Ext_OriginalThrone_Awake'));
  if(key==='back2')assert.equal(travel(rew).tax,null);
  if(key==='back4')assert.deepEqual(rew.arc,travelStart.arc);
  if(key==='back5')assert.deepEqual(rew.arc,choice.arc)
 }
 console.log('PASS 374 B3 '+label+' | 5 companions, 8 stories x 3 timings, 4 jobs, 6 levy paths, 4 stances, 9 bosses, Milo, 4 replies, 10 endings + 10 blocked, 50 fates, 4 rewinds')
}
function counterexamples(e){
 const C='pact invite milo sea yes ';
 const cases=[['none','stay','settled','settled'],['mediate','replace','cassius','cassius'],['aid','close',C,'yes'],
  ['mediate','release',C+'weir','milo'],['war','burn','throne','throne'],['mediate','return','','weir'],
  ['war','intercept','des','des'],['aid','crown','cult ignore','ignore'],['war','rule','command pol','pol'],['aid','research','blank vessel','blank']];
 for(const [i,[side,act,list,change]] of cases.entries()){
  const flags=new Set(list.split(' ').filter(Boolean)),run=()=>e.previewRoute374(side,act,flags);
  const result=run();assert(result.includes(canon[i].name),result);
  for(const text of Object.values(canon[i].companions))assert(result.includes(text));
  if(!flags.delete(change))flags.add(change);
  assert(!run().includes(canon[i].name));assert(!run().includes('艾莉諾'))
 }
 for(const extra of ['force','block','specimen']){
  const flags=new Set((C+'rain fire weir '+extra).split(' '));
  const v=e.previewRoute374('aid','release',flags);assert(!v.includes('純愛'));flags.delete('weir');
  assert(!e.previewRoute374('aid','close',flags).includes('相互墮落'))
 }
 const check=e.canonPanel350();assert(check.includes('八件地方故事')&&check.includes('清冊期結算'));
 console.log('PASS 374 editor simulation | 10 positive + 10 negative, consent vetoes and 50 fates')
}
async function run(){
 verify(await loadApp('game',api),'game');
 const e=await loadApp('editor','p,makeGame,mediaPath,canonPanel350,previewRoute374');
 counterexamples(e);
 const html=e.makeGame(e.p,{mode:'full'},Object.fromEntries(e.p.media.assets.map(a=>[a.id,e.mediaPath(a)])));
 const start=html.indexOf('<script>'),end=html.lastIndexOf('})();</script>');
 assert(start>=0&&end>start);
 verify(new Function('return '+html.slice(start+8,end)+';return {'+api+'}})()')(),'editor');
}
run().catch(e=>{console.error(e.stack.slice(-1350));process.exitCode=1});
