'use strict';
const {assert,loadApp}=require('./test335.cjs');
const api='base,visitPlace,transact,getScene,choose,beginArc,migrate335,journal337,vStart,arcJournal';
function verify(g){
 const scene=x=>g.getScene(x);
 const has=(x,k)=>scene(x).choices.some(c=>c.key===k);
 const step=(x,...keys)=>keys.reduce((s,k)=>{
  const list=scene(s).choices,c=typeof k==='number'?list[k-1]:list.find(v=>v.key===k||v.to===k);
  assert(c,(s.arc?.id||s.node)+' missing '+k+' in '+list.map(o=>o.key||o.to));
  return g.choose(s,c,()=>.93)
 },x);
 const walk=(x,path)=>step(x,...path.split(' '));
 const disk=x=>g.migrate335(JSON.parse(JSON.stringify(x)));
 const fight=x=>{
  for(let i=0;i<64&&x.arc.fight;i++){
   assert(x.arc.fight.life);
   x=step(x,['mercy','free','rune','burst','art','guard'].find(k=>has(x,k)))
  }
  assert(!x.arc.fight);return x
 };
 // Reach the sea through the same chapter and seasons, changing only Milo's vigil.
 const hub=step(g.base(),1,3,1,1,1,3,1,2);
 const go=(x,site,...ids)=>step(g.visitPlace(x,site),...ids);
 const vigil=b=>go(go(b?g.transact(hub,'buy','bread'):hub,'temple','ink:lamp',1,1),'inn','ink:night');
 const year='work family want neighbor tale0 first tale1 first feast work family tale2 first tale3 first feast work family neighbor tale4 first tale5 second feast work family neighbor tale6 first tale7 first feast cache sea';
 const sea=x=>walk(g.beginArc(step(x,'depart',1,'altar','bargain',4,1,3,2,1,1,1)),year);
 const kept=sea(step(vigil(false),2)),shared=sea(step(vigil(true),'ink:bread',1,'ink:quiet',2));
 assert(kept.flags.miloKept&&!kept.ItemLedger.black_rye_bread.shared_milo);
 assert.match(scene(kept).text,/陪著米洛/);assert.doesNotMatch(scene(kept).text,/麵包|敲了兩次門/);
 assert(shared.ItemLedger.black_rye_bread.shared_milo);assert.match(scene(disk(shared)).text,/麵包.*三份/);
 const preview=part=>g.vStart({mode:'journey'+part,job:'法師',gold:18,at:0});
 const missed=walk(preview(2),year);
 assert(!missed.flags.miloKept);assert.match(scene(missed).text,/敲了兩次門/);
 const report=walk(shared,'call capital');
 const declined=walk(report,'scarlet report');
 assert(!declined.Knowledge.scarlet_message);
 const carrying=disk(walk(report,'scarlet carryMessage'));
 assert(carrying.Knowledge.scarlet_message&&!carrying.flags.C3_ClaimReceipt);
 assert.match(g.arcJournal(carrying),/緋鱗口信/);assert(!has(carrying,'scarlet'));
 const trial=walk(carrying,'wedding sword mirror prepare trial pass pass pass squad');
 const deal=walk(fight(trial),'check rain king deal');
 const north=step(deal,'refuse');
 assert.match(scene(north).text,/答應過先鋒營/);
 assert.match(scene(step(deal,'regent')).text,/答應過攝政/);
 for(const [id,re] of Object.entries({war:/聯軍傳令兵/,mediate:/兩邊都答應/,aid:/收下傷藥.*不提你的名字/,betray:/答應守住的礦道/})){
  const first=step(north,id);
  assert.match(scene(first).text,re);assert.equal(first.WorldState.journey.stance,id)
 }
 const cellar=x=>walk(x,'mediate safe safe safe cellar');
 const empty=cellar(preview(4));
 assert(has(empty,'kingFight')&&!has(empty,'letter')&&!has(empty,'relay'));
 const receipt=preview(4);receipt.web.cases.dragon=1;
 const paper=cellar(g.journal337(receipt));
 assert(has(paper,'letter')&&!has(paper,'relay'));
 assert(step(paper,'letter').ItemLedger.blood_pact_442);
 const king=cellar(north);assert(has(king,'relay')&&!has(king,'letter'));
 const letter=step(king,'relay');
 assert.equal(letter.PartyAndCast.sewnKing,'released');
 assert(letter.ItemLedger.blood_pact_442&&!letter.arc.rewards.includes(6));
 assert.match(scene(letter).text,/七四一年的空椅聽證.*七三五年完整的災年名冊與骨髓謄本/);
 const cassius=fight(walk(letter,'horse gate giant'));
 assert.match(scene(cassius).text,/七三五年，四方在凍土下點火/);
 assert.match(scene(step(cassius,'hearth')).text,/我離開了壓住生死的石頭/);
 const choice=walk(cassius,'hearth answer open');
 const willing=step(choice,'askReturn');assert.match(scene(willing).text,/點頭/);
 const peace=disk(step(willing,'acceptReturn'));
 const forced=step(choice,'return');
 for(const x of [peace,forced]){
  assert.equal(x.arc.final,'salvation');assert.equal(x.Arc2_WorldSeed.world_state_tag,'throne_battle_within')
 }
 assert.match(scene(peace).text,/她自己走到/);assert.doesNotMatch(scene(peace).text,/握住她的手腕/);
 assert.match(scene(forced).text,/握住她的手腕/);
 const no=walk(cassius,'hearth answer bind askReturn');
 assert.match(scene(no).text,/搖了搖頭/);assert(!has(no,'acceptReturn'));
 assert.equal(walk(no,'choice return').arc.final,'salvation');
 assert(!step(peace,'back3').Knowledge.scarlet_message);
}
async function run(){
 verify(await loadApp('game',api));
 const e=await loadApp('editor','p,makeGame,mediaPath');
 const html=e.makeGame(e.p,{mode:'full'},Object.fromEntries(e.p.media.assets.map(a=>[a.id,e.mediaPath(a)])));
 const start=html.indexOf('<script>'),end=html.lastIndexOf('})();</script>');
 assert(start>=0&&end>start);
 verify(new Function('return '+html.slice(start+8,end)+';return {'+api+'}})()')());
 console.log('PASS 3722 game and editor: vigil memories, four stances, scarlet message, 735 roster, four parties and both salvation scenes')
}
run().catch(e=>{console.error(e.stack.slice(-1350));process.exitCode=1});
