'use strict';
const {assert,loadApp}=require('./test335.cjs');
async function check(){
 const g=await loadApp('game','STORAGE,base,vStart,getScene,choose,visitPlace,transact,link337,beginArc,arcReady,migrate335,write337,profile337,bookData,collect342,tiny342,arcBook,difficulty337,view(x){s=x;home=false;return play()},journalPage337');
 const options=x=>g.getScene(x).choices;
 const step=(s,...keys)=>keys.reduce((x,k)=>{
  const list=options(x),c=typeof k==='number'?list[k-1]:list.find(y=>y.key===k||y.to===k||y.ending===k);
  assert(c,x.node+' '+x.arc?.id+' '+k+' '+list.map(y=>y.key||y.to));return g.choose(x,c,()=>.93)
 },s);
 const go=(s,p,...v)=>step(g.visitPlace(s,p),...v);
 const reg=step(g.base(),1,3,1,1,1,3,1,2);
 const keep=go(g.transact(reg,'buy','bread'),'temple','ink:lamp',1,1);
 const back=go(keep,'inn','ink:night','ink:bread',1,'ink:quiet',2);
 const end=step(back,'depart',1,'altar','bargain',4,1,3,2,1,1,1);
 const hub=step(g.base(),1,3,1,2,3,3,1,1);
 const art=go(go(hub,'inn','vera',1,1),'market','merchant',2,1);
 const wit=g.link337(step(art,'depart',1,'altar','portraitSketch',1),'time_rift');
 const awake=step(wit,1,1,1,2,1,'醒來的人');
 assert(awake.Knowledge.blank_note);
 assert.equal(end.VenusState.venus_consent,3);
 assert(g.view(end).includes('data-arc-start'));
 const milo=go(keep,'inn','ink:night','ink:bread',1,'ink:quiet',1);
 assert(!g.arcReady(milo));assert.equal(g.beginArc(milo),milo);
 for(const v of ['空座之邀','醒來的人','未完成的朝聖','反轉的注視']){
  const ch=g.migrate335({...structuredClone(end),ending:v});
  assert(g.arcReady(ch));assert.equal(g.beginArc(ch).arc.part,2)
 }
 const album=g.collect342(g.bookData,require('../Content/author/art.json'));
 const e=await loadApp('editor','kit,p,scenes3,builtins3,makeGame,winPack,inline3,evaluateArc350');
 const fs=require('node:fs'),html=e.makeGame(e.p,null,await e.inline3(e.p)),zip=Buffer.from(await(await e.winPack()).arrayBuffer());
 for(const [no,key] of Object.entries({L007:'gate',L011:'home',L013:'bridge',L022:'town',L002:'yard',L003:'library',L014:'forest',L004:'temple',L006:'market',L008:'z2_port',L044:'village',L049:'trial',L086:'weir'})){
  const row=album.tabs.place.find(r=>r.no===no),id='bg_'+key,path='Assets/Art/'+id+'.png';
  assert.equal(row.state,'原圖');assert.equal(row.pic,'bg:'+key);assert(!row.todo);
  assert(g.tiny342(row.pic).includes('--look-'+id));assert(e.builtins3().some(r=>r.code===key));
  const png=fs.readFileSync('../'+path);
  assert.equal(png[25],3,id+' indexed colour');
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1440,720]);
  assert(html.includes('--look-'+id+':url(data:image/png;base64,'+png.toString('base64')));assert(zip.includes(Buffer.from(path)))
 }
 const stages=e.scenes3(e.p);
 for(const [place,target] of [['market','merchant'],['temple','ink:lamp'],['z2_port','ink:shore']]){
  const st=target==='merchant'?go(go(hub,'inn','vera',1,1),'market','merchant'):go(hub,place,target);
  const id=target==='merchant'?'orig:merchant':target;
  assert.equal(stages.find(v=>v.key===id).art,place);
  assert.equal(g.getScene(st).art,place);assert(g.view(st).includes('stage '+place));
  assert.equal(album.tabs.event.find(v=>v.key===id).pic,'bg:'+place)
 }
 console.log('PASS 370 chapter transfers, independent Milo, thirteen dedicated backgrounds, gallery / editor / web / Windows');
 const played=new Set(),battled=new Set(),endings=new Set();
 const walk=(x,str)=>str.split(' ').filter(Boolean).reduce((x,key)=>{
  const page=g.view(x);assert(!/undefined|NaN/.test(page),x.arc.id);
  played.add(x.arc.id);return step(x,key)
 },x);
 const battle=x=>{
  assert(x.arc.fight,x.arc.id);
  const initial=x.arc.fight;
  if(initial.n<=9)battled.add(initial.n);
  assert.equal(initial.max,Math.ceil((initial.n===10?54:g.arcBook.bosses[initial.n-1].hp)*(initial.easy?.55:1)));
  const switched=g.difficulty337(x,initial.easy?'iron_blood':'story');
  assert.equal(switched.arc.fight.will,initial.will);
  for(let i=0;i<60&&x.arc.fight;i++){
   const before=x.arc.fight;
   assert(before.life,'defeat '+JSON.stringify(before));
   const cmd=['mercy','free','rune','burst','art','guard'].find(k=>options(x).some(c=>c.key===k));
   x=walk(x,cmd);const disk=g.migrate335(JSON.parse(JSON.stringify(x)));
   if(x.arc.fight){
    const mode=x.WorldState.difficulty;
    const toggled=g.difficulty337(g.difficulty337(x,mode==='story'?'iron_blood':'story'),mode).arc.fight;
    for(const key of ['hp','poise','will','life','energy'])assert.equal(toggled[key],x.arc.fight[key]);
   }
   assert.deepEqual(disk.arc,x.arc);assert.deepEqual(disk.VenusState,x.VenusState)
  }
  assert(!x.arc.fight);return x
 };
 const verify=(x,id)=>{
  const r=e.evaluateArc350(x,x.arc.args);
  assert.equal(x.arc.final,id);assert.equal(x.Arc1_Meta.ending_id,id);
  assert.equal(r.id,id);assert.deepEqual(x.Arc2_WorldSeed,r.Arc2_WorldSeed);
  assert.equal(x.VenusState.venus_consent,r.points);
  assert.equal(Object.keys(x.PartyAndCast.endings).length,5);
  g.write337(x);const title=g.arcBook.routes.find(t=>t.id===id).name;
  assert(g.profile337().ends.includes(title));assert(g.view(x).includes(g.arcBook.epilogues[id][1]));
  assert(g.journalPage337(x).includes('旅途記錄'));endings.add(id);return x
 };
 for(const part of [2,3,4]){
  const sample=g.vStart({mode:'journey'+part,job:'戰士',gold:18,at:0});
  assert.equal(sample.arc.part,part);assert.equal(sample.VenusState.venus_consent,3);assert(g.view(sample).includes('試玩樣本'));
 }
 const start=g.beginArc(end);
 assert.equal(g.choose(start,{key:'release',text:'跳過'}),start);
 const winter=walk(start,'work family want neighbor tale0 first tale1 first feast');
 assert.equal(winter.arc.quests[1],'late-first');assert.equal(winter.arc.chores.length,2);
 const annual=walk(winter,'work family tale2 first tale3 first feast work family neighbor tale4 first tale5 second feast work family neighbor tale6 first tale7 first feast cache sea call');
 assert.equal(annual.arc.args.settled,true);
 const mortal=verify(walk(annual,'farewell'),'mortal');
 assert.deepEqual(step(mortal,'back2').arc,start.arc);
 const prep=walk(annual,'capital wedding sword mirror prepare');
 const trial=walk(prep,'prayer lime clay trial proof0 proof0 proof0 proof1 submit proof2 proof3 submit pass');
 assert.equal(trial.arc.score,2);assert(!trial.arc.flipped);
 const march=walk(battle(walk(trial,'squad')),'check rain king deal regent');
 const front=walk(march,'mediate safe safe safe letter horse gate giant');
 assert.equal(front.arc.fight.shield,30);
 const select=walk(battle(front),'hearth answer open');
 assert.equal(select.VenusState.venus_consent,6);
 const love=verify(walk(select,'release'),'pure_love');
 assert.equal(love.Arc2_WorldSeed.active_crises.length,4);
 const rewind=step(love,'back5');
 assert.deepEqual(rewind.arc,select.arc);
 verify(walk(rewind,'replace'),'sacrifice');verify(walk(select,'return'),'salvation');
 verify(walk(select,'control rule'),'power');
 const locked=verify(walk(select,'control intercept'),'possession');assert.equal(locked.VenusState.venus_consent,0);
 const throne=walk(select,'throne');
 let dead=throne;for(let i=0;i<20&&dead.arc.fight?.life;i++)dead=step(dead,'cut');
 assert.equal(dead.arc.fight.life,0);assert.deepEqual(step(dead,'retry').arc.fight,throne.arc.fight);
 const over=verify(walk(battle(throne),'burn'),'godslayer');
 assert(over.VenusState.ext_flags.includes('Ext_OriginalThrone_Awake'));
 const snow=walk(march,'aid safe safe safe letter horse gate giant');
 verify(walk(battle(snow),'hearth answer open close'),'mutual_fall');
 const hard=walk(g.beginArc(awake),'work cult tale0 second');
 const summer=walk(battle(hard),'tale1 second feast work cult day day feast work cult command tale5 first');
 const clay=walk(battle(summer),'doll strike');assert(clay.arc.privacy);
 const case2=walk(battle(clay),'day feast work craft edge neighbor day day feast barter sea call capital wedding sword mirror prepare');
 const case3=walk(case2,'prayer lime clay trial pass pass pass squad');
 assert.equal(case3.arc.score,-4);
 const duel=walk(battle(case3),'check duel');
 const secret=walk(battle(duel),'force deal refuse betray rush rush rush palace cellar kingFight');
 assert(secret.arc.crisis);
 const horse=walk(battle(secret),'private charge');
 const giant=walk(battle(horse),'giant');
 assert.equal(giant.arc.fight.shield,50);
 const control=walk(battle(giant),'listen absolve bind control');
 verify(walk(control,'research'),'desecration');verify(walk(control,'crown'),'fanaticism');
 assert(!options(control).some(v=>v.key==='release'));
 assert.equal(endings.size,10);assert.equal(battled.size,9);
 const support=structuredClone(front);support.life.team=['philo','elin'];
 assert.equal(walk(support,'philo').arc.fight.runes,2);assert(!options(walk(support,'elin')).some(v=>v.key==='elin'));
 const story=g.difficulty337(start,'story');
 const easy=walk(story,'work craft village tale0 second');
 assert.equal(easy.arc.fight.will,50);assert.equal(battle(easy).arc.id,'village');
 const taxed=walk(start,'work inn day day feast work inn day day feast work inn day day feast work inn day day feast');
 assert(!options(taxed).some(c=>c.key==='cache'));
 assert(battle(walk(taxed,'collector')).ItemLedger.vista_bonds);
 const paid=walk(taxed,'ledger');assert.equal(paid.gold,taxed.gold-18);
 const lodging=walk(taxed,'night ledger sea call capital lodger');assert(lodging.arc.guest);
 const h1=go(step(go(hub,'yard','elin',1,1),'pause',1),'yard','visit_elin',1);
 const hEnd=step(h1,'depart',1,'altar','bargain',1,1,1,2,1,1);
 assert(hEnd.flags.Elinor_WitnessVoid);
 const signed=walk(g.beginArc(hEnd),'work inn day day feast work inn day day feast work inn day day feast work inn day day feast night ledger sea call capital officer wedding sword apple mirror prepare');
 assert(signed.arc.allies.includes('ally_saved_aide'));
 const sample=g.vStart({mode:'journey3',job:'戰士',gold:18,at:0});
 const win=walk(sample,'wedding sword mirror prepare trial proof0 proof1 submit proof2 proof3 submit proof4 proof5 submit');
 assert.equal(win.arc.score,6);assert(win.arc.flipped);
 const restored=step(love,'back4');assert.deepEqual(restored.arc,march.arc);
 const danger=walk(restored,'war rush rush');assert.equal(danger.arc.id,'crisis');
 console.log('PASS 370',played.size,'stages, four seasons, nine bosses, both fronts, all ten endings and 50 epilogues, save and rewind');
}
check().catch(err=>{console.error(err);process.exitCode=1});
