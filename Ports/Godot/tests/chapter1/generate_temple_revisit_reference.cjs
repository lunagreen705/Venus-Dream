'use strict';
// Actual generated P2a engine only, no existing saves, no native replay.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]),read=p=>fs.readFileSync(path.join(root,p)),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const hashes=s=>Object.fromEntries(Object.keys(s).sort().map(k=>[k,sha(canon(s[k]))]));
const view=sc=>({titleSha256:sha(sc.title),speakerSha256:sha(sc.speaker),textSha256:sha(sc.text),actorIds:sc.cast,art:sc.art,choices:sc.choices.map(c=>({choiceId:c.choiceId,to:c.to,textSha256:sha(c.text),supported:!c.roll}))});
(async()=>{
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(k=>'Project/'+k);for(const k of allowed)virtual.set(k,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
 const game=await loadApp('game','vStart,getScene,choose,visitPlace,bookData,content360,hasPrayer335');
 const book=JSON.parse(read('App/venus.json'));assert.deepEqual(game.bookData,book.project);assert.deepEqual(game.content360,book.content);
 const opts=s=>game.getScene(s).choices,has=(s,id)=>opts(s).some(c=>c.choiceId===id&&!c.disabled);
 const take=(s,id)=>{let rng=0;const c=opts(s).find(c=>c.choiceId===id);assert(c&&!c.disabled&&!c.roll,[s.node,id].join(' '));const x=game.choose(s,c,()=>{rng++;return .93});assert.equal(rng,0);return x};
 const initial=[];
 for(let style=0;style<3;style++){
  let s=game.vStart(),i=0,prologue=[];
  while(s.node!=='guild'){const a=opts(s),c=a[style===0?0:style===1?a.length-1:i%a.length];i++;prologue.push(c.choiceId);s=take(s,c.choiceId)}
  for(const career of opts(s))for(const motive of opts(take(s,career.choiceId)))initial.push({s:take(take(s,career.choiceId),motive.choiceId),prologue,career:career.choiceId,motive:motive.choiceId})
 }
 const first=initial[0];
 const firstVisit=(s,a,b)=>take(take(take(game.visitPlace(s,'library'),'hub.library.philo'),a),b);
 for(const a of ['philo.01','philo.02','philo.03'])for(const b of ['philo2.01','philo2.02']){
  initial.push({...first,s:firstVisit(first.s,a,b),prelude:[{place:'library'},{choiceId:'hub.library.philo'},{choiceId:a},{choiceId:b}]})
 }
 const fixture=[];
 const totals={contexts:0,traces:0,transitions:0,views:0,retained:0,transferred:0,lowTrust:0,noRetain:0,orderByPrayer:0,orderWithoutPrayer:0,orderRoll:0};
 function record(start,seq){
  let s=structuredClone(start),steps=[];
  for(const action of seq){
   let x;if(action.place){x=game.visitPlace(s,action.place);assert.equal(x.place,action.place)}
   else{x=take(s,action.choiceId)}
   const v=action.place||s.node==='hub'?null:view(game.getScene(s));
   steps.push({action,view:v,after:hashes(x)});
   if(v)totals.views++;
   totals.transitions++;s=x
  }
  totals.traces++;
  return {steps,s}
 }
 const visit=place=>({place}),choice=choiceId=>({choiceId});
 const land=(s,actions)=>actions.reduce((current,a)=>a.place?game.visitPlace(current,a.place):take(current,a.choiceId),s);
 for(let i=0;i<initial.length;i++){
  let {s,prologue,career,motive,prelude=[]}=initial[i];
  const idx=i%4+1,readIdx=i%2+1;
  const temple=[visit('temple'),choice('hub.temple.lucien'),choice('lucien.0'+idx),choice('lucien2.0'+readIdx)];
  const prayer=land(s,temple);assert(game.hasPrayer335(prayer));assert.equal(prayer.actions,prelude.length?2:1);
  const traces=[];
  const pathways=[[choice('hub.02'),choice('pause.02'),choice('hub.02'),choice('pause.01')]];
  // All actual yard replies including free cancel before entry; cycle both
  // Elin2 actions across contexts, exhaust the Cartesian pair on first context.
  const replies=i===0?[1,2,3]:[i%3+1];
  for(const e of replies)for(const e2 of i===0?[1,2]:[i%2+1])pathways.push([visit('yard'),choice('hub.yard.elin'),choice('elin.04'),choice('hub.yard.elin'),choice('elin.0'+e),choice('elin2.0'+e2)]);
  for(const pre of prelude.length?[[]]:pathways){
   const ready=land(prayer,pre);assert.equal(ready.actions,2);
   const begin=[...pre,visit('temple'),choice('hub.visit_lucien')],revisit=land(prayer,begin);
   const canKeep=has(revisit,'visit_lucien.01');
   if(!canKeep)totals.noRetain++;
   for(const final of opts(revisit).filter(c=>c.choiceId.startsWith('visit_lucien.'))){
    const seq=[...begin,choice(final.choiceId)];
    const changed=land(prayer,seq);
    if(final.choiceId==='visit_lucien.01'){assert(changed.flags.Lucien_ForeheadTestimony&&game.hasPrayer335(changed));assert.equal(changed.Knowledge.cards.includes('LUC_02'),revisit.web.bonds.lucien.trust>=2);totals.retained++;if(!changed.flags.lucienSourceHeard)totals.lowTrust++}
    else if(final.choiceId==='visit_lucien.02'){assert(changed.flags.prayerGiven&&!changed.flags.prayer&&changed.flags.prayerRead&&!changed.flags.Lucien_ForeheadTestimony);assert.equal(changed.gold,revisit.gold+6);totals.transferred++}
    else{assert.equal(changed.actions,2);assert(game.hasPrayer335(changed))}
    const orders=changed.actions===3&&changed.flags.elinMet;
    if(orders){
     const start=[...seq,visit('yard'),choice('hub.yard.orders')],order=land(prayer,start);
     const available=opts(order);
     if(available.some(c=>c.choiceId==='orders.02'))totals.orderByPrayer++;
     if(available.some(c=>c.choiceId==='orders.04'))totals.orderWithoutPrayer++;
     if(available.some(c=>c.choiceId==='orders.05'))totals.orderRoll++;
     // Compare the exact alternative availability and refuse the unproved
     // rolled branch; positive deterministic orders should settle a truce.
     for(const o of available.filter(c=>!c.roll)){
      const t=record(prayer,[...start,choice(o.choiceId)]);
      assert.equal(t.s.flags.truce===true,o.choiceId!=='orders.06');traces.push(t.steps)
     }
    }else traces.push(record(prayer,seq).steps)
   }
  }
  fixture.push({prologue,career,motive,prelude,temple,initial:hashes(prayer),traces});
  totals.contexts++;
 }
 for(const key of ['retained','transferred','lowTrust','orderByPrayer','orderWithoutPrayer','orderRoll'])assert(totals[key]>0,key);
 fs.writeFileSync(out,JSON.stringify({format:'venus-g2-prayer-revisit-sha-parity',schemaVersion:1,source:{gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json'))},totals,cases:fixture})+'\n');
 console.log('PASS actual JS prayer revisit',totals);
 }finally{global.fetch=original;virtual.clear()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
