'use strict';
// All previous steps are actually chosen in the built JS game. No state
// seeding, sample arc, detached terminal fixture or existing player save.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]),read=p=>fs.readFileSync(path.join(root,p)),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const hashes=s=>Object.fromEntries(Object.keys(s).sort().map(k=>[k,sha(canon(s[k]))]));
const support=new Set(['depart.01','depart.02','road.01','road.04','altar.06','symbol.01','symbol.02','bargain.01','resolve.01','resolve.02','resolve.03','resolve.04','return.02','return.party7','pennyDesk.02','after.01','lastDream.01','lastDream.02','lastDream.03','lastDream.04']);
const view=sc=>({titleSha256:sha(sc.title),speakerSha256:sha(sc.speaker),textSha256:sha(sc.text),actorIds:sc.cast,art:sc.art,choices:sc.choices.map(c=>({choiceId:c.choiceId||null,to:c.to,textSha256:sha(c.text),supported:support.has(c.choiceId)&&!c.roll}))});
(async()=>{
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(k=>'Project/'+k);for(const k of allowed)virtual.set(k,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
 const g=await loadApp('game','vStart,getScene,choose,visitPlace,bookData,content360,arcReady,beginArc');
 const book=JSON.parse(read('App/venus.json'));assert.deepEqual(g.bookData,book.project);assert.deepEqual(g.content360,book.content);
 const opts=s=>g.getScene(s).choices;
 const take=(s,id)=>{const c=opts(s).find(c=>c.choiceId===id);assert(c&&!c.disabled&&!c.roll,[s.node,id].join(' '));let rng=0;const x=g.choose(s,c,()=>{rng++;return .93});assert.equal(rng,0);return x};
 const visit=place=>({place}),choice=choiceId=>({choiceId});
 const land=(s,actions)=>actions.reduce((current,a)=>a.place?g.visitPlace(current,a.place):take(current,a.choiceId),s);
 const contexts=[];
 for(let style=0;style<3;style++){
  let s=g.vStart(),i=0,prologue=[];
  while(s.node!=='guild'){const a=opts(s),c=a[style===0?0:style===1?a.length-1:i%a.length];i++;prologue.push(c.choiceId);s=take(s,c.choiceId)}
  for(const career of opts(s))for(const motive of opts(take(s,career.choiceId)))contexts.push({s:take(take(s,career.choiceId),motive.choiceId),prologue,career:career.choiceId,motive:motive.choiceId})
 }
 const totals={contexts:0,traces:0,transitions:0,views:0,terminalViews:0,beginArcEligible:0,standardReport:0,matchedReport:0,endings:{}};
 const fixture=[];
 for(let i=0;i<contexts.length;i++){
  let {s,prologue,career,motive}=contexts[i];
  const prelude=[visit('temple'),choice('hub.temple.lucien'),choice('lucien.0'+(i%4+1)),choice('lucien2.0'+(i%2+1)),visit('yard'),choice('hub.yard.elin'),choice('elin.0'+(i%3+1)),choice('elin2.0'+(i%2+1)),visit('temple'),choice('hub.visit_lucien'),choice('visit_lucien.01'),visit('yard'),choice('hub.yard.orders'),choice('orders.02')];
  const ready=land(s,prelude);assert(ready.flags.truce&&ready.flags.Lucien_ForeheadTestimony&&ready.actions===4);
  assert(!g.arcReady(ready));
  const traces=[];
  for(const report of ['return.02','return.party7']){
   const prefix=['hub.03','depart.02','hub.03','depart.01',i%2===0?'road.01':'road.04','altar.06',i%2===0?'symbol.01':'symbol.02','bargain.01','resolve.0'+(i%4+1),report];
   if(report==='return.02')prefix.push('pennyDesk.02');
   prefix.push('after.01');
   const dream=prefix.reduce((current,id)=>take(current,id),ready);
   assert.equal(dream.node,'lastDream');
   for(const ending of opts(dream).filter(c=>support.has(c.choiceId))){
    let current=structuredClone(ready),steps=[];
    for(const id of [...prefix,ending.choiceId]){
     const sc=current.node==='hub'?null:view(g.getScene(current));
     if(sc)totals.views++;
     const next=take(current,id);
     steps.push({choiceId:id,view:sc,after:hashes(next)});
     current=next;totals.transitions++;
     if(current.node!=='end')assert(!g.arcReady(current));
    }
    assert.equal(current.node,'end');assert(g.arcReady(current));assert.equal(opts(current).length,0);
    const arc=g.beginArc(current);assert.equal(arc.node,'journey');assert.equal(arc.arc.id,'out');assert(!arc.arc.sample);assert(arc.arc.exhibits[0]);
    totals.beginArcEligible++;totals.terminalViews++;totals.traces++;
    totals[report==='return.02'?'standardReport':'matchedReport']++;
    totals.endings[current.ending]=(totals.endings[current.ending]||0)+1;
    traces.push({steps,end:view(g.getScene(current)),endId:current.ending});
   }
  }
  fixture.push({prologue,career,motive,prelude,initial:hashes(ready),traces});totals.contexts++;
 }
 assert(totals.standardReport>0&&totals.matchedReport>0&&totals.beginArcEligible>0);
 fs.writeFileSync(out,JSON.stringify({format:'venus-g2-departure-sha-parity',schemaVersion:1,source:{gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json'))},totals,cases:fixture})+'\n');
 console.log('PASS actual JS departure through terminal',totals);
 }finally{global.fetch=original;virtual.clear()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
