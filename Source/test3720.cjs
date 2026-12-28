'use strict';
const {assert,loadApp}=require('./test335.cjs');
const keys='base,choose,getScene,visitPlace,migrate335,content360';
function verify(g){
 const scene=x=>g.getScene(x);
 const step=(s,...list)=>list.reduce((x,id)=>{
  const opts=scene(x).choices;
  const choice=typeof id==='number'?opts[id-1]:opts.find(c=>c.choiceId===id||c.to===id);
  assert(choice,x.node+' -> '+id);
  return g.choose(x,choice,()=>.93)
 },s);
 const go=(x,site,...list)=>step(g.visitPlace(x,site),...list);
 const wait=s=>step(s,'pause',1);
 const hub=step(g.base(),1,3,1,2,3,3,1,1);
 const known=s=>s.Knowledge.cards.includes('ELN_05');
 const visit=s=>go(s,'yard','visit_elin');
 const cold=wait(go(hub,'yard','elin',3,1));
 const outside=visit(cold);
 assert(!scene(outside).choices.some(c=>c.choiceId==='visit_elin.01'));
 for(const id of ['visit_elin.03','visit_elin.02']){
  const left=step(outside,id);
  assert(!left.flags.sawBlankRoll350&&!known(left));
  assert(!known(g.migrate335(JSON.parse(JSON.stringify(left)))));
  assert.equal(left.web.visits.elin,id==='visit_elin.02'?-1:undefined)
 }
 // Once the form has actually been shown, declining to sign must not erase that knowledge.
 const warm=wait(go(hub,'yard','elin',1,1));
 const introduced=go(cold,'yard','case_human',1);
 for(const s of [warm,introduced]){
  const shown=visit(s);
  assert(scene(shown).choices.some(c=>c.choiceId==='visit_elin.01'));
  const leaving=step(shown,'visit_elin.03');
  assert(known(leaving)&&leaving.flags.sawBlankRoll350&&!leaving.flags.Elinor_Signed);
  assert(known(g.migrate335(JSON.parse(JSON.stringify(leaving)))));
  const signed=step(shown,'visit_elin.01');
  assert(known(signed)&&signed.flags.Elinor_Signed)
 }
 const warning=g.content360.dialogue.flow337.philo;
 assert(warning);
 let now=hub;
 for(let slot=0;slot<4;slot++){
  const early=slot<2;
  const philo=go(now,early?'library':'inn','philo');
  assert.equal(scene(philo).text.includes(warning),early);
  const next=step(philo,1);
  if(!early){
   assert.match(scene(philo).text,/酒館閣樓/);
   assert.equal(scene(philo).art,'inn');assert.equal(scene(next).art,'inn')
  }
  const library=go(step(next,1),'library');
  assert.equal(scene(library).choices.some(c=>c.to==='folio'),slot===0);
  now=wait(now)
 }
}
async function check(){
 verify(await loadApp('game',keys));
 const e=await loadApp('editor','p,makeGame,mediaPath');
 const media=Object.fromEntries(e.p.media.assets.map(a=>[a.id,e.mediaPath(a)]));
 const html=e.makeGame(e.p,{mode:'full'},media);
 const start=html.indexOf('<script>'),end=html.lastIndexOf('})();</script>');
 assert(start>=0&&end>start);
 // Exercise the editor's actual preview bootstrap with its isolated storage.
 const preview=new Function('return '+html.slice(start+8,end)+';return {'+keys+'}})()')();
 verify(preview);
 console.log('PASS 3720 game and editor preview: ELN_05 access, witness choices, save migration, four Philo time slots')
}
check().catch(error=>{console.error(error.stack.slice(-1100));process.exitCode=1});
