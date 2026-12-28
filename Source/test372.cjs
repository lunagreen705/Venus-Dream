'use strict';
// Team B: use the shipped game and the complete editor-generated game, never a seeded case for the proof routes.
const {loadApp,assert}=require('./test335.cjs');
const api='base,visitPlace,battle,rearrange,link337,arcReady,getScene,choose,beginArc,migrate335,journal337,vStart,arcJournal,content360,view(x){s=x;home=false;return play()}';
function actions(g){
 const sc=x=>g.getScene(x),opts=x=>sc(x).choices,keys=x=>opts(x).map(c=>c.key||c.to||c.choiceId);
 const pick=(s,k,r=.93)=>{
  const list=opts(s),c=typeof k==='number'?list[k-1]:list.find(c=>c.key===k||c.to===k||c.choiceId===k||c.ending===k);
  assert(c&&!c.disabled,[s.arc?.id||s.node,k,...keys(s)].join(' '));return g.choose(s,c,typeof r==='function'?r:()=>r)
 };
 const step=(x,...ids)=>ids.reduce((v,k)=>pick(v,k),x), walk=(x,str)=>step(x,...str.split(' ').filter(Boolean));
 const go=(x,p,...ids)=>step(g.visitPlace(x,p),...ids);
 const load=x=>g.migrate335(JSON.parse(JSON.stringify(x)));
 const fight=(x,spare=true)=>{
  for(let i=0;x.arc.fight&&i<80;i++){
   assert(x.arc.fight.life>0,x.arc.fight.log);
   x=pick(x,[...(spare?['mercy']:[]),'free','rune','burst','art','guard'].find(k=>keys(x).includes(k)))
  }
  assert(!x.arc.fight);return x
 };
 const hub=step(g.base(),1,3,1,2,3,3,1,1);
 const wait=x=>x.actions<2?step(x,'pause',1):x;
 const monk=wait(go(hub,'temple','lucien',2,1));
 const kept=step(monk,'visit_lucien',1),given=step(monk,'visit_lucien',2);
 const book=go(hub,'library','philo',1,1);
 const saved=step(book,'folio',1);
 const named=go(wait(book),'inn','visit_philo',1);
 const lost=go(wait(book),'inn','visit_philo',2);
 const signed=go(wait(go(hub,'yard','elin',1,1)),'yard','visit_elin',1);
 const drawer=step(hub,'writ',1);
 const attack=step(kept,'depart',1,'altar','battle');
 const truce=g.battle(attack,'talk',()=>.99);
 let win=attack;
 for(let i=0;i<12&&win.node==='battle';i++)win=g.battle(win,win.sp?'skill':'attack',()=>.99);
 const bloody=step(win,2),spared=step(win,1);
 const show=x=>[x.arc?.id||x.node,x.actions,opts(x).map((c,i)=>(i+1)+' '+(c.key||c.to)+' '+c.text.slice(0,11)).join('; ')];
 return {sc,opts,keys,pick,step,walk,go,load,fight,hub,wait,monk,kept,given,book,saved,named,lost,signed,drawer,attack,truce,win,bloody,spared,show}
}
function routes(g,u){
 const {pick,step,walk,go,fight,hub,saved,kept,wait}=u;
 const depart=(x,lime=false,report=1)=>{
  if(x.node==='hub')x=step(x,'depart',1,'altar','bargain');
  if(lime)x=step(x,'lime336',1);
  if(x.node==='bargain')x=step(x,1);
  x=step(x,1,report);
  if(x.node==='pennyDesk')x=step(x,2);
  x=step(x,1,1);assert(g.arcReady(x),x.node);x=g.beginArc(x);assert(!x.arc.sample);return x
 };
 const autumn=(x,kiln=false,inn=false)=>{
  x=walk(x,'work '+(inn?'inn':'family')+' day day feast work family day day feast work family');
  if(kiln)x=fight(walk(fight(walk(x,'tale5 first')),'doll strike'));
  else x=pick(x,'day');
  return walk(x,'day feast work family')
 };
 const report=(x,route='tax')=>walk(x,(route==='neighbor'?'neighbor day day feast barter':route==='night'?'day day feast night ledger':'day day feast ledger')+' sea call capital');
 const sword=x=>walk(x,'wedding sword');
 const prepare=x=>{
  x=sword(x);if(u.keys(x).includes('apple'))x=pick(x,'apple');return walk(x,'mirror prepare')
 };
 const prep=(x,lime=false,route='tax')=>prepare(report(autumn(depart(x,lime)),route));
 const wax=x=>fight(pick(x,'squad'));
 const front=(x,side='mediate')=>walk(x,side+' safe safe safe letter');
 const north=x=>walk(x,'king deal regent');
 const basic=prep(hub),carried=prep(saved,true,'neighbor'),full=walk(carried,'prayer clay box trial');
 const allYes=walk(full,'proof0 proof1 submit proof2 proof3 submit proof4 proof5 submit');
 const checked=pick(wax(allYes),'check');
 return {depart,autumn,report,sword,prepare,prep,wax,front,north,basic,carried,full,allYes,checked}
}
function verify(g,label){
 const u=actions(g);
 const {sc,opts,keys,pick,step,walk,go,load,fight,hub,wait,kept,given,book,saved,named,lost,signed,drawer,truce,bloody,spared}=u;
 const {depart,autumn,report,sword,prepare,prep,wax,front,north,basic,carried,full,allYes,checked}=routes(g,u);
 const has=(x,k)=>keys(x).includes(k), bits=x=>x.arc.exhibits.map(Number).join('');
 // H1: an admissible signature rescues a person, never reverses the sentence.
 for(const [who,reportId,rescue] of [[hub,1,false],[signed,1,true],[signed,3,false]]){
  const judgement=sword(report(autumn(depart(who,false,reportId))));
  assert.match(sc(judgement).text,/折成兩段.*戴罪先鋒營/);
  assert.equal(has(judgement,'apple'),rescue);
  if(rescue){
   const apple=pick(judgement,'apple');assert.match(sc(apple).text,/副官.*蘋果/);
   const preserved=walk(apple,'mirror prepare trial pass pass pass');
   assert(!preserved.arc.flipped&&preserved.arc.allies.includes('ally_saved_aide'));
   const road=pick(north(walk(wax(preserved),'check rain')),'war');
   assert.equal(road.arc.corpses,10)
  }
 }
 assert.equal(bits(basic),'000000');assert.equal(bits(depart(saved,true)),'011000');
 assert.equal(bits(carried),'011001');assert.equal(bits(full),'111111');assert.equal(full.arc.tasks,3);
 // proof0. Keep the oath and the independently obtained testimony distinct.
 assert(kept.flags.Lucien_ForeheadTestimony);assert.equal(bits(prep(kept)),'100000');
 assert(!has(prep(kept),'prayer'));assert.equal(bits(pick(basic,'prayer')),'100000');
 assert(!pick(basic,'prayer').flags.Lucien_ForeheadTestimony);
 for(const x of [given,truce,spared,bloody]){
  const y=prep(x);assert(!y.arc.exhibits[0]&&!has(y,'prayer'));assert(!y.flags.Lucien_ForeheadTestimony)
 }
 // proof1. The little bell alone cannot establish a date.
 assert(bloody.flags.keptBell&&bloody.flags.lucienBreak);
 const bell=prep(bloody);assert(!bell.arc.exhibits[1]&&has(bell,'lime'));
 assert.equal(bits(pick(bell,'lime')),'010000');assert.equal(bits(prep(hub,true)),'010000');
 // proof2/3. A lost witness may leave a page behind. A lead isn't a signed letter.
 for(const x of [saved,named,go(saved,'inn','visit_philo',2),go(named,'guild','case_made',1)]){
  assert.equal(bits(prep(x)),'001000')
 }
 assert.equal(bits(walk(prep(lost),'clay')),'000100');
 assert.equal(bits(pick(basic,'clay')),'001100');
 assert(!has(basic,'order'));
 const kiln=prepare(report(autumn(depart(hub),true)));
 const order=pick(kiln,'order');assert.equal(bits(order),'000100');assert(!order.arc.tasks&&!has(order,'order'));
 assert.equal(bits(pick(order,'clay')),'001100');
 // proof4. The drawer is a lead: the original must still be recovered.
 const empty=walk(basic,'prayer lime clay');
 assert(!has(empty,'box')&&!has(empty,'marrow')&&!has(empty,'prayer'));
 assert.equal(bits(empty),'111100');assert.equal(empty.arc.tasks,3);
 assert.equal(pick(basic,'box').arc.tasks,1);
 const free=walk(prep(drawer),'prayer lime clay');assert(!free.arc.exhibits[4]&&has(free,'box'));
 const box=pick(load(free),'box');assert.equal(bits(box),'111110');assert.equal(box.arc.tasks,3);assert(!has(box,'box'));
 // proof5: autumn chore, exchange via the night market, court visit, or no proof.
 for(const way of ['neighbor','night']){
  const y=prep(hub,false,way);assert.equal(bits(y),'000001');assert(!has(y,'marrow'))
 }
 assert.equal(bits(pick(basic,'marrow')),'000001');assert(!has(pick(empty,'trial'),'proof5'));
 const coin=autumn(depart(go(hub,'inn','vera',2,2)));
 assert(coin.arc.cargo.bag.bm_shadow_coin);assert.equal(bits(walk(coin,'day day feast coinPass')),'000001');
 // H2. Every correct/blank combination, swapped order, withdrawal, wrong pair and partial blank.
 assert.deepEqual(load(full).arc,full.arc);
 for(let mask=0;mask<8;mask++){
  let x=full;
  for(let i=0;i<3;i++)x=mask&(1<<i)?step(x,'proof'+(2*i+1),'proof'+(2*i),'submit'):pick(x,'pass');
  const score=-4+(mask&1?3:0)+(mask&2?3:0)+(mask&4?4:0);
  assert.equal(x.arc.score,score);assert.equal(x.arc.flipped,mask===7);
  assert.equal(x.PartyAndCast.antagonists.ANT_01,mask===7?'challenged':'regent');
  assert.equal(x.PartyAndCast.antagonists.ANT_02,mask===7?'disgraced':'retained');
 }
 const one=load(pick(full,'proof0'));assert.deepEqual(one.arc.pair,[0]);assert(!has(one,'submit'));
 const blank=pick(one,'pass');assert.deepEqual(blank.arc.pair,[]);assert.equal(blank.arc.score,-4);
 const bad=walk(one,'proof0 proof4 proof3 submit');assert.equal(bad.arc.score,-4);assert.deepEqual(bad.arc.pair,[]);
 const only=walk(pick(empty,'trial'),'proof0 proof1 submit proof2 proof3 submit pass');assert.equal(only.arc.score,2);
 assert(!only.arc.flipped);assert(!allYes.arc.allies.includes('ally_saved_aide'));
 console.log(label,'H1/H2: six sources, limits, eight verdicts and antagonist flags passed');
 const blind=front(north(walk(pick(wax(allYes),'check',.01),'rain')));
 const hidden=front(north(pick(checked,'rain')));
 console.log(label,'734 prior to correction',keys(blind),keys(hidden),sc(blind).text===sc(hidden).text);
 assert(!has(blind,'press734'));assert(has(hidden,'press734'),'No way to call in the secret at the front');
}
async function run(){
 verify(await loadApp('game',api),'game');
 const e=await loadApp('editor','p,makeGame,mediaPath,canonPanel350');
 const html=e.makeGame(e.p,{mode:'full'},Object.fromEntries(e.p.media.assets.map(a=>[a.id,e.mediaPath(a)])));
 const start=html.indexOf('<script>'),end=html.lastIndexOf('})();</script>');
 assert(start>=0&&end>start);
 verify(new Function('return '+html.slice(start+8,end)+';return {'+api+'}})()')(),'editor');
}
run().catch(e=>{console.error(e.stack.slice(-1350));process.exitCode=1});
