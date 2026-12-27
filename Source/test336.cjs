'use strict';
// Loads the real compiled App pair with a private, in-memory desktop adapter.
const {assert,loadApp,virtual}=require('./test335.cjs');
async function regression336(){
const g=await loadApp('game','base,getScene,choose,visitPlace,rearrange,battle,inviteReason,vState,companyBook,places,hours,transact,migrate335,diary335,clues335,save,STORAGE,render,esc,read(){return s},show(x){s=x;home=false;render();return app.innerHTML}');
const opt=s=>g.getScene(s).choices;
const pick=(s,to,r=.98)=>{
 const list=opt(s);
 const c=typeof to==='number'?list[to-1]:list.find(c=>to instanceof RegExp?to.test(c.text):c.to===to);
 assert(c&&!c.disabled,'at '+s.node+'/'+s.actions+': '+to+' from '+list.map(x=>x.to+' '+x.text).join(', '));
 return g.choose(s,c,()=>r)
};
const step=(s,...list)=>list.reduce((t,id)=>pick(t,id),s);
const site=(s,k,...list)=>{assert.equal(s.node,'hub');const t=g.visitPlace(s,k);assert.equal(t.place,k);return step(t,...list)};
const fresh=()=>step(g.base(),1,3,1,2,3,3,1,1);
const join=(t,id)=>{assert.equal(g.inviteReason(t,id),'');const s=g.rearrange(t,id,'join');assert(s.life.team.includes(id));return s};
const wait=(s,until)=>{while(s.actions<until)s=step(s,'pause',1);assert.equal(s.actions,until);return s};
const text=s=>g.getScene(s).text;
const has=(s,to)=>opt(s).some(c=>c.to===to);
const early=(s,i=1)=>step(s,'depart',1,'altar','bargain',i,1);
const after=(s,i=1)=>step(s,i,2);
const win=s=>{for(let i=0;i<10&&s.node==='battle';i++)s=g.battle(s,s.sp?'skill':'attack',()=>.999);assert.equal(s.node,'battleWin');return s};
const display=s=>{const markup=g.show(s);assert(markup&&!markup.includes('undefined')&&!markup.includes('NaN'),s.node);return markup};
const ordinary=fresh();
assert.equal(ordinary.actions,0);assert.equal(ordinary.gold,18);
assert(!text(step(g.base(),1,1)).includes('維納斯'));assert.match(text(step(g.base(),1,1)),/三下/);
for(let i=0;i<7;i++)assert.equal(step(wait(ordinary,i),'depart',1).node,i<4?'road':i<6?'cordon':'silence');
for(const [place,id] of [['yard','elin'],['temple','lucien'],['library','philo'],['inn','vera']]){
 const first=site(ordinary,place,id,1,1);
 assert(!has(first,'visit_'+id));
 const loc=id==='philo'?'inn':place;
 assert(has(site(wait(first,2),loc),'visit_'+id),id);
 assert(!has(site(wait(first,4),loc),'visit_'+id),id);
}
assert(has(site(wait(ordinary,2),'yard'),'elin'));
assert(!has(site(wait(ordinary,3),'yard'),'elin'));
let h1=site(wait(site(ordinary,'yard','elin',1,1),2),'yard','visit_elin',1);
assert(h1.flags.Elinor_Signed&&!h1.flags.Elinor_WitnessVoid);
let late=step(wait(h1,6),'depart',1,'echo',1,1);
for(let j=1;j<=4;j++){
 const t=after(late,j);assert.equal(!!t.flags.Elinor_WitnessVoid,j!==3);
 assert.match(text(t),j===1||j===4?/懸賞/:/案卷被束/);
 assert.equal(text(t).includes('沿著你的簽名撕開'),j===3);
 assert.equal(!!t.flags.missing,true);
}
const escort=join(h1,'elin');
const taken=step(win(step(escort,'depart',1,'altar','battle')),2,1,2,2);
assert.equal(taken.life.left.elin,'拒絕掠奪');assert(taken.flags.Elinor_WitnessVoid);
assert(!opt(taken).some(c=>c.flags?.confidant==='elin'));
const truced=step(escort,'orders',1);
assert.equal(step(wait(truced,6),'depart',1).node,'road');
const got=site(ordinary,'library','philo',1,1,'folio',1);
assert(got.flags.Philo_Neologism&&got.flags.copy);
const sold=site(got,'inn','visit_philo',2);
assert(sold.flags.Philo_Neologism&&sold.flags.Philo_NameLost&&sold.canon336.companionsLost.philo);
const saved=site(wait(site(ordinary,'library','philo',1,1),2),'inn','visit_philo',1);
assert(saved.flags.Philo_Neologism&&!saved.flags.copy);
const linked=site(saved,'guild','case_made',1);
assert(linked.flags.Philo_ClayEvidence);
const l=site(ordinary,'temple','lucien',2,1);
const safe=step(wait(l,2),'visit_lucien',1);
assert(safe.flags.Lucien_ForeheadTestimony);
const handed=step(wait(l,2),'visit_lucien',2);
assert(handed.flags.prayerGiven&&!handed.flags.prayer&&!handed.flags.Lucien_ForeheadTestimony);
assert(handed.hidden.fai<75&&!has(site(handed,'inn'),'dreamSide'));
assert(has(site(safe,'inn'),'dreamSide'));
const lu=join(site(safe,'gate'),'lucien');
const attacked=step(lu,'depart',1,'altar','battle');
assert(!attacked.flags.Lucien_ForeheadTestimony);assert(attacked.life.team.includes('lucien'));
const conflict=step(g.battle(attacked,'talk',()=>.99),1,1,1,2);
assert(!conflict.canon336.companionsLost.lucien);assert(!conflict.flags.Lucien_ForeheadTestimony);
const absent=site(wait(l,2),'temple','visit_lucien',1);
const solo=step(absent,'depart',1,'altar','battle');
assert(!solo.flags.Lucien_ForeheadTestimony);
console.log('PASS 336 calendar, H1 signature + sealed/missing + seizure, H2 evidence ≠ loyalty, prayer/first aggression');
for(const team of [false,true]){
 const av=site(ordinary,'inn','vera',1,2);const v=step(wait(team?join(av,'vera'):av,2),'visit_vera',2);
 assert(v.flags.Vera_SelfSave&&!v.life.team.includes('vera'));
 assert(has(v,'ash336'));assert.match(display(pick(v,'ash336')),/暗格/);
 const y=pick(pick(v,'ash336'),1);assert(y.flags.ashesSeen&&!has(y,'ash336'));assert.equal(y.actions,3);
 const profile=g.companyBook(wait(y,4),g.places,g.hours,()=>'',x=>x);
 assert.match(profile,/割帳後失去行蹤/);assert(!profile.includes('跟蹤畫商'));
 assert(!v.life.work.handoff);assert(!wait(v,4).life.work.tip);
 assert.notEqual(g.getScene(after(early(v))).speaker,'薇拉');
}
let refuse=site(ordinary,'temple','ink:lamp',1,2);
assert(refuse.flags.Loin_PrepaidDeath&&!has(refuse,'palm336'));assert(!has(refuse,'ink:lamp'));
const later=site(ordinary,'temple','ink:lamp',3);
assert(!later.flags.Loin_PrepaidDeath&&has(later,'ink:lamp'));
for(const s of [refuse,ordinary,later]){
 const day=site(wait(s,4),'temple');
 assert(day.flags.Loin_PrepaidDeath);assert(has(day,'palm336'));
 const palm=pick(day,'palm336');assert.match(display(palm),/掌紋/);
 const back=pick(palm,1);assert(back.flags.palmSeen&&!has(back,'palm336'));assert.equal(back.actions,4);
 assert.match(g.diary335(back),/掌紋/);
 const note=after(early(s));assert.match(text(note),/洛茵的便條/);assert(!note.flags.miloKept);
}
const accept=site(ordinary,'temple','ink:lamp',1,1);
assert(accept.flags.miloAccepted&&!accept.flags.miloKept&&accept.gold===22&&accept.actions===1);
const port=join(site(accept,'z2_port'),'lorin');
const shoe=step(port,'ink:shore','ink:sister');
assert(!text(shoe).includes('你沒有讓他'));assert(!shoe.flags.miloMet);
const ticket=pick(shoe,2);assert.equal(ticket.gold,18);assert.match(text(ticket),/回程票/);
const night=site(accept,'inn','ink:night');
assert(!has(night,'ink:bread')&&!has(pick(night,1),'ink:quiet'));
const stayed=pick(night,2);assert(stayed.flags.miloKept&&!stayed.flags.miloShared);
const laterPort=join(site(stayed,'z2_port'),'lorin');
assert.match(text(step(laterPort,'ink:shore',1)),/你沒有讓他/);
const kitchen=site(accept,'temple','kitchen',1);
const bread=site(wait(kitchen,3),'inn','ink:night','ink:bread',1,'ink:quiet');
assert(bread.flags.miloShared&&!bread.pack.bag.bread);
const earlyEnd=pick(bread,1);assert.equal(earlyEnd.ending,'三人份的天明');assert(earlyEnd.flags.miloKept&&!earlyEnd.flags.Loin_PrepaidDeath);
const again=site(pick(bread,2),'temple');assert(again.flags.miloKept&&has(again,'vowEcho336'));assert.match(display(pick(again,'vowEcho336')),/老太太/);
const deadline=site(wait(ordinary,3),'temple','ink:lamp',1,1);
assert.equal(deadline.actions,4);assert(!deadline.flags.Loin_PrepaidDeath);assert(!has(site(deadline,'inn'),'ink:night'));
assert(!site(wait(deadline,5),'inn','ink:night',2).flags.Loin_PrepaidDeath);
assert(wait(deadline,6).flags.Loin_PrepaidDeath);assert.equal(early(accept).canon336.milo,'unfulfilled');
assert(!early(stayed).flags.Loin_PrepaidDeath);
console.log('PASS 336 H3 hiding with and without party, H4 refused / absent / accepted / waited / shared / midnight');
const bargain=step(ordinary,'depart',1,'altar','bargain');assert(!bargain.flags.bellLime);
const bell=pick(bargain,'lime336');assert.match(display(bell),/七三二/);
const back=pick(bell,1);assert(back.flags.bellLime&&!back.flags.keptBell&&!has(back,'lime336'));
assert.equal(back.actions,bargain.actions);assert.equal(back.gold,bargain.gold);
assert.match(g.clues335(back),/生石灰/);
assert(!has(site(wait(ordinary,1),'market'),'merchant'));
const art=site(site(ordinary,'inn','vera',1,1),'market','merchant');
const inspected=step(art,2,1);assert(inspected.flags.canvasSeal&&!inspected.flags.portrait);
assert(!step(art,1,1).flags.canvasSeal);assert(!pick(pick(art,2,0),1).flags.canvasSeal);
let checked=0;
for(const [place,ids] of Object.entries({guild:['dwarf','made'],yard:['human','beast'],inn:['dragon','fae'],market:['sea','blood'],library:['elf','giant'],temple:['dead'],gate:['demon','gob']})){
 for(const id of ids)for(const j of [1,2]){
  const s=site(ordinary,place,'case_'+id,j);assert.equal(s.canon336.local[id],j===1?1:-1);
  assert(s.flags['street_'+id+(j===1?'_a':'_b')]&&!s.flags['street_'+id+(j===1?'_b':'_a')]);
  checked++
 }
}
let pass=site(ordinary,'gate','case_demon',1,'pause',1,'case_gob',1);
assert(pass.flags.NightMarket_Passage);
assert(!site(ordinary,'gate','case_demon',1,'pause',1,'case_gob',2).flags.NightMarket_Passage);
assert.equal(checked,26);
console.log('PASS 336 conditional bell evidence, painting custody, 13 communities x 2, dual gates');
const old=structuredClone(taken);delete old.canon336;delete old.flags.Elinor_WitnessVoid;
const initial=JSON.stringify([old.gold,old.hidden,old.actions,old.pack,old.history]);
g.migrate335(old);assert(old.flags.Elinor_WitnessVoid);
assert.equal(JSON.stringify([old.gold,old.hidden,old.actions,old.pack,old.history]),initial);
const once=JSON.stringify(old);g.migrate335(old);assert.equal(JSON.stringify(old),once);
g.show(old);assert(g.save());let restored=await loadApp('game','read(){return s}');
assert.deepEqual(restored.read().canon336,old.canon336);
const e=await loadApp('editor','kit,p,check,vInspect,makeGame,inline3,V,winPack');
for(const k of ['Elinor_WitnessVoid','Philo_Neologism','Vera_SelfSave','Lucien_ForeheadTestimony','Loin_PrepaidDeath','street_blood_b','bellLime']){
 assert(e.V.flags[k]);const q=structuredClone(e.p);
 q.patches.push({id:'after',text:'',title:'',voice:'',speaker:'',labels:[],variants:[{text:'訊號',mode:'append',voice:'',speaker:'',when:[{type:'flag',key:k,op:'=',value:1}]}]});
 assert.deepEqual(e.vInspect(q).filter(x=>!x.warn),[]);
 const engine=new Function('bookData',e.kit.core.split('const STORAGE=')[0]+';return {getScene}')(q);
 const t=structuredClone(old);t.flags[k]=true;assert(engine.getScene(t).text.includes('訊號'));delete t.flags[k];assert(!engine.getScene(t).text.includes('訊號'));
}
const unasked=site(port,'market','ferry',2,1);
assert(!has(unasked,'boat336'));
const warmed=pick(g.transact(port,'buy','z2_tea'),/薑糖茶/);
assert(warmed.flags.teaLorin);
const ferry=site(warmed,'market','ferry',2,1);
assert(has(ferry,'boat336'));const boat=pick(ferry,'boat336');assert.match(display(boat),/小名/);
assert(!has(pick(boat,1),'boat336'));
const trace=step(lu,'depart',1,'altar','bargain','lime336');
assert.match(text(trace),/掩住喉頭/);
assert(!text(bell).includes('掩住喉頭'));
const withFolio=site(site(got,'yard','elin',3,2),'yard','orders');
assert.match(text(withFolio),/割指/);assert(!opt(withFolio)[0].roll);
const rub=site(wait(site(ordinary,'yard','elin',3,2),2),'library','rubbing',1);
const noFolio=site(rub,'yard','orders');assert(!text(noFolio).includes('割指'));assert.equal(opt(noFolio)[0].roll.dc,9);
const scs=e.kit.catalog.filter(row=>/^(?:visit_|case_)|336$/.test(row.id));
assert.equal(scs.length,22);
for(const row of scs){
 const proj=structuredClone(e.p);
 proj.patches=[{id:row.id,title:'試寫',text:'題目',voice:'',speaker:'',labels:[{source:row.labels[0],text:'原作選項已更新'}]}];
 assert.deepEqual(e.vInspect(proj).filter(x=>!x.warn),[],row.id);
 const engine=new Function('bookData',e.kit.core.split('const STORAGE=')[0]+';return {getScene,vStart}')(proj);
 const start=engine.vStart({mode:'original',job:'戰士',at:0,gold:18,rules:[],guard:0,place:'guild',node:row.id});
 const snap=engine.getScene(start);assert.equal(snap.title,'試寫');assert.equal(snap.text,'題目');
 assert(snap.choices.some(c=>c.text==='原作選項已更新'),row.id);
}
console.log('PASS 336 save + idempotent migration, document flags, 22 added editor scenes, ferryman and lime/folio conditions');
}
regression336().catch(err=>{console.error(err.stack.slice(0,1500));process.exitCode=1});
