'use strict';
// Read-only story diagnostics. Print current observations, including open issues.
// Keep these results separate from pass/fail regression tests.
const {loadApp,assert}=require('./test335.cjs');
async function audit(){
 const g=await loadApp('game','base,vStart,getScene,choose,visitPlace,transact,beginArc,content360');
 const sc=x=>g.getScene(x), opts=x=>sc(x).choices, keys=x=>opts(x).map(o=>o.key||o.to);
 function pick(s,id,r=.93){
  const list=opts(s),c=typeof id==='number'?list[id-1]:list.find(v=>v.key===id||v.to===id||v.choiceId===id);
  assert(c,s.node+' '+s.arc?.id+' '+id+' in '+keys(s));return g.choose(s,c,()=>r)
 }
 const step=(s,...ids)=>ids.reduce((v,id)=>pick(v,id),s);
 const walk=(s,v)=>step(s,...v.trim().split(/\s+/));
 const go=(s,p,...ids)=>step(g.visitPlace(s,p),...ids);
 const sample=part=>g.vStart({mode:'journey'+part,job:'戰士',gold:18,at:0});
 const battle=x=>{
  for(let i=0;i<64&&x.arc.fight;i++){
   assert(x.arc.fight.life);
   x=pick(x,['mercy','free','rune','burst','art','guard'].find(k=>keys(x).includes(k)));
  }
  assert(!x.arc.fight);return x
 };
 console.log('v'+g.content360.chapter.edition.version+'　實際條件觀察。各分支獨立執行。');
 console.log('\n【從第一章開局】');
 const reg=step(g.base(),1,3,1,1,1,3,1,2);
 for(let i=1;i<=4;i++)for(let j=1;j<=2;j++){
  const met=go(reg,'temple','lucien',i,j);
  const seen=go(step(met,'pause',1),'temple','visit_lucien');
  console.log('路西恩初遇',i,j,'再訪前信任',seen.web.bonds.lucien.trust,'送藥回憶',sc(seen).text.includes(g.content360.dialogue.tell336.visit_lucien));
 }
 const city=step(g.base(),1,3,1,2,3,3,1,1);
 const helped=go(go(go(city,'temple','lucien',1,1,'kitchen',1),'gate','deliver',1),'temple','visit_lucien');
 console.log('路西恩初遇後送湯，十二日暮色信任',helped.web.bonds.lucien.trust,'送藥回憶',sc(helped).text.includes('七三二年'));
 const vigil=bread=>go(go(bread?g.transact(reg,'buy','bread'):reg,'temple','ink:lamp',1,1),'inn','ink:night');
 const shared=step(vigil(true),'ink:bread',1,'ink:quiet',2);
 const echo=step(shared,'pause',1,'vowEcho336',1);
 console.log('酒館聽老嫗故事後',Object.keys(echo.quill.done).join(' / '),'渡口船票',!!echo.flags.boatFavor,'LOI_08',echo.Knowledge.cards.includes('LOI_08'));
 const year='work family want neighbor tale0 first tale1 first feast work family tale2 first tale3 first feast work family neighbor tale4 first tale5 second feast work family neighbor tale6 first tale7 first feast';
 for(const back of [step(vigil(false),2),shared]){
  const end=step(back,'depart',1,'altar','bargain',4,1,3,2,1,1,1);
  assert.equal(end.ending,'空座之邀');
  const sea=walk(g.beginArc(end),year+' cache sea');
  console.log('守夜',!!end.flags.miloKept,'實際分食',end.ItemLedger.black_rye_bread.shared_milo,'海邊對白',sc(sea).text.split('\n').at(-1));
 }
 const origin=step(reg,'writ',1);
 const paperwork=go(g.transact(origin,'buy','bread'),'temple','ink:lamp',1,1,'pause',1);
 const signed=go(paperwork,'inn','ink:night','ink:bread',1,'ink:quiet',2);
 const ch1=step(signed,'depart',1,'road','altar','bargain',4,1,3,2,1,1,1);
 const prepare=walk(g.beginArc(ch1),year+' cache sea call capital wedding sword mirror prepare');
 const trial=walk(prepare,'prayer lime clay box trial');
 const judgement=walk(trial,'proof0 proof1 submit proof2 proof3 submit proof4 proof5 submit');
 assert(!judgement.arc.sample);
 console.log('公會底稿',!!ch1.flags.writ,'入庭前已有莫爾抄本',prepare.arc.exhibits[5],'奔走',trial.arc.tasks,'證物',trial.arc.exhibits.filter(Boolean).length,'公信力',trial.arc.score,'→',judgement.arc.score,'翻盤',judgement.arc.flipped);
 console.log('\n【各部獨立試玩樣本，非新局存檔】');
 const start=sample(2);
 const paid=step(start,1),watch=step(start,2);
 console.log('搭車花費',start.gold-paid.gold,'護衛花費',start.gold-watch.gold,'護衛壓力增加',watch.arc.stress-start.arc.stress);
 for(const k of ['inn','craft','family','cult']){
  const low=pick(watch,k,0),high=pick(watch,k,.9999);
  console.log(k,'金額變化',low.gold-watch.gold,'到',high.gold-watch.gold,'人倫變化',low.hidden.eth-watch.hidden.eth,'信仰變化',low.hidden.fai-watch.hidden.fai,'壓力',low.arc.stress,'主行動',low.arc.main,'短時',low.arc.short);
 }
 const god=walk(start,'work cult day day feast work cult day day feast work cult');
 console.log('創教季數',god.WorldState.cult_devotion,'節點',god.arc.id,'同意',start.VenusState.venus_consent,'→',god.VenusState.venus_consent);
 const taxed=walk(start,'work inn day day feast work inn day day feast work inn neighbor day day feast work inn neighbor day day feast');
 console.log('封倉日可選',keys(taxed).join(' / '),'雙稅',taxed.gold-step(taxed,'ledger').gold,'暗格',taxed.gold-step(taxed,'cache').gold,'夜集換糧',taxed.gold-step(taxed,'barter').gold);
 const north=sample(4),palace=walk(north,'mediate safe safe safe');
 console.log('官道天數',palace.WorldState.journey.days,'雪線天數',walk(north,'aid safe safe safe').WorldState.journey.days,'無收執聯進冰窖',keys(pick(palace,'cellar')).join(' / '));
 const giant=walk(palace,'letter horse gate giant');
 console.log('主角',giant.job,'隊伍',JSON.stringify(giant.life.team),'扯牌後護盾',giant.arc.fight.shield,'拆柱行動',opts(giant).find(c=>c.key==='rune')?.text||'無');
 if(keys(giant).includes('rune')){
  const cleared=walk(giant,'rune rune rune');
  console.log('符柱',giant.arc.fight.runes,'→',cleared.arc.fight.runes);
  console.log('主堰證詞',sc(battle(cleared)).text.split('\n')[0]);
 }
}
audit().catch(e=>{console.error(e.stack.slice(-1200));process.exitCode=1});
