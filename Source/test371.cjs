'use strict';
const {assert,loadApp}=require('./test335.cjs');
async function check(){
 const g=await loadApp('game','vStart,getScene,choose,visitPlace,bookData,collect342,visual342,localStage,view(x){s=x;home=false;return stage(getScene(x))}');
 const e=await loadApp('editor','p,scenes3,cueView3,stageView');
 const album=g.collect342(g.bookData,require('../Content/author/art.json'));
 const scenes=e.scenes3(e.p);
 const start=(node,place,at=0,rules=[],mode='original')=>g.vStart({node,place,at,rules,mode,foe:'drill',job:'戰士',gold:18});
 const step=(x,to,roll=.99)=>{
  const choice=g.getScene(x).choices.find(c=>c.to===to);
  assert(choice,x.node+' → '+to);
  return g.choose(x,choice,()=>roll)
 };
 const prop=html=>html.match(/data-prop="([^"]+)"/)?.[1];
 const groups={
  yard:'elin elin2 orders accepted refused spar visit_elin case_human case_beast drill post_crown battle:drill',
  library:'philo philo2 folio rubbing case_elf case_giant post_moon',
  forest:'road roadFail'
 };
 const props={elin:'meal',elin2:'meal',orders:'orders',accepted:'orders',refused:'orders',visit_elin:'roster',
  philo:'philo',philo2:'philo2',folio:'folio',rubbing:'rubbing',road:'tracks',roadFail:'pressed'};
 for(const [site,list] of Object.entries(groups)){
  const rows=album.tabs.event.filter(r=>r.site===site);
  assert.deepEqual(rows.map(r=>r.key).sort(),list.split(' ').map(k=>k.includes(':')?k:'orig:'+k).sort());
  for(const row of rows){
   const key=row.key,id=key.split(':')[1],expected=props[id];
   const x=start(id,site,0,[],key==='battle:drill'?'duel':'original');
   const html=g.view(x);
   assert.equal(g.getScene(x).art,site,key);
   assert(html.includes('stage '+site),key);
   assert.equal(prop(html),expected,key);
   assert.equal(row.pic,'bg:'+site,key);
   assert.equal(row.borrow,false,key);
   assert.equal(prop(g.visual342(row,true)),expected,key);
   if(['orig:drill','orig:post_crown','orig:post_moon'].includes(key))continue;
   const sc=scenes.find(r=>r.key===key);
   assert.equal(sc.art,site,key);
   assert.equal(prop(e.cueView3(sc)),expected,key);
   if(key.startsWith('orig:')){
    const preview=e.stageView({...sc.n,choices:[]},null,sc.n);
    assert(preview.includes('--look-bg_'+site),key);
    assert.equal(prop(preview),expected,key)
   }
  }
 }
 // Reach the three runtime-only offers from the hub and enter the duel.
 for(const [site,faction] of [['yard','crown'],['library','moon']]){
  const hub=g.visitPlace(start('hub',site,0,[{type:'rep',key:faction,value:2}]),site);
  const post=step(hub,'post_'+faction);
  assert.equal(g.getScene(post).art,site);
  if(site==='yard'){
   const drill=step(hub,'drill'),duel=step(drill,'battle');
   assert.equal(duel.node,'battle');
   for(const x of [drill,duel])assert.equal(g.getScene(x).art,'yard')
  }
 }
 const forest=start('road','forest'),failure=step(forest,'side',0),success=step(forest,'side');
 const pending=step(forest,'side',1/3);
 assert(pending.push337);
 assert.equal(g.getScene(pending).art,'forest');
 assert.equal(prop(g.view(pending)),'tracks');
 const decide=k=>g.choose(pending,g.getScene(pending).choices.find(c=>c.push337===k));
 assert.equal(prop(g.view(decide('pass'))),'pressed');
 assert.equal(decide('spend').node,'side');
 assert.equal(failure.node,'roadFail');assert.equal(prop(g.view(failure)),'pressed');
 assert.equal(success.node,'side');assert.equal(prop(g.view(success)),'leadBox');
 assert.equal(g.getScene(step(failure,'altar')).art,'chapel');
 assert.equal(g.getScene(start('guild','guild')).art,'guild');
 const closed=start('philo','inn',2);
 for(const x of [closed,step(closed,'philo2'),start('visit_philo','inn')]){
  assert.equal(g.getScene(x).art,'inn');assert(!prop(g.view(x)))
 }
 const custom={art:'guild',artwork:'custom.png'};
 assert.equal(g.localStage(forest,custom),custom);
 assert.equal(g.localStage(forest,{art:'temple'}).art,'temple');
 const sc=scenes.find(r=>r.key==='orig:road');
 for(const cue of [{cg:'custom'},{background:'user'}]){
  assert(!prop(e.cueView3(sc,cue)));
  const cues=g.bookData.media.cues,prior=cues[sc.key];
  cues[sc.key]=cue;
  assert(!prop(g.view(forest)));
  if(prior)cues[sc.key]=prior;else delete cues[sc.key]
 }
 console.log('PASS 371 21 event backgrounds, 18 editor previews, 3 hub offers, duel, closure, forest skill check and author overrides')
}
check().catch(e=>{console.error(e);process.exitCode=1});
