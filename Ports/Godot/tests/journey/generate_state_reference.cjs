'use strict';
// Real P2a source-derived continuation entry and full JS world transaction
// oracle. LOCAL GENERATED synthetic states only; never commit fixture.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const clean=x=>JSON.parse(JSON.stringify(x)), digest=v=>sha(canon(clean(v))), groups=s=>Object.fromEntries(Object.entries(clean(s)).map(([k,v])=>[k,digest(v)]));
const REF='dbd318521eda8f0247fc14cfa5332a0138e49683';
function choose(g,s,key,rng=.93){
 const c=g.getScene(s).choices.find(c=>c.choiceId===key||c.key===key);assert(c&&!c.disabled,key+':'+(s.arc?.id||s.node));
 let n=0;const next=g.choose(s,c,()=>{n++;return rng});assert(next!==s);
 return {next,c,n}
}
function fresh(g,positive){
 let s=g.vStart();assert.equal(s.node,'fire337');
 const ids=(...list)=>list.forEach(k=>s=choose(g,s,k).next);
 ids('fire337.01','bowl337.01','spoon337.01','dream1.01','dream2.03','past1.01',positive?'past2.03':'past2.02','past3.03','wake.03','guild.01','guild2.01');
 if(positive){s=g.visitPlace(s,'library');ids('hub.library.philo','philo.01','philo2.01','hub.library.folio','folio.01')}
 ids('hub.03','depart.01','road.01','altar.04');if(positive)ids('bargain.interlude5','lime336.01');
 ids('bargain.01','resolve.01','return.01','pennyDesk.02','after.01');
 assert.equal(s.node,'lastDream');return s
}
function selector(c){return {kind:'choice',choiceId:c.choiceId,...(c.stamp375===undefined?{}:{stamp375:c.stamp375})}}
function travelView(g,s){
 const r=g.getScene(s);
 return digest({node:s.arc.id,journeyKey:r.journeyKey,title:r.title,speaker:r.speaker,text:r.text,note:s.arc.note,face:r.face,art:r.art,actorIds:r.cast,options:r.choices.map(c=>({selector:selector(c),label:c.text,hint:c.hint||'',warning:c.warning375||'',available:!c.disabled}))})
}
async function generate(repo){
 const root=path.resolve(repo),read=p=>fs.readFileSync(path.join(root,p)),snapshot=JSON.parse(read('App/venus.json'));
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs')), {api,actions,routes}=require(path.join(root,'Source/test372.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(f=>'Project/'+f);for(const n of allowed)virtual.set(n,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
  const g=await loadApp('game',api+',bookData,transact');
  assert.deepEqual(g.content360,snapshot.content);assert.deepEqual(g.bookData,snapshot.project);
  const fullDream=fresh(g,true),simpleDream=fresh(g,false),entryCases=[],journeyCases=[],invalid=[];
  const walk=(s,line)=>line.split(' ').filter(Boolean).reduce((v,k)=>choose(g,v,k).next,s);
  function continuation(id,s,sequence='',origin='actual-vStart'){
   assert(g.arcReady(s)&&g.getScene(s).choices.length===0&&!s.arc);
   const next=g.beginArc(s);assert(next!==s&&next.arc.id==='out'&&!next.arc.sample);
   const c={id,origin,terminal:clean(s),afterGroups:groups(next),afterSha:digest(next),steps:[]};
   let current=next;
   for(const key of sequence.split(' ').filter(Boolean)){
    const {next:y,c:choice,n}=choose(g,current,key);
    c.steps.push({selector:selector(choice),rng:.93,n,viewSha:travelView(g,current),afterGroups:groups(y),afterSha:digest(y)});
    current=y
   }
   assert(!current.arc.sample);entryCases.push(c);return current
  }
  for(const id of ['lastDream.01','lastDream.02','lastDream.03','lastDream.04']){
   const option=g.getScene(fullDream).choices.find(c=>c.choiceId===id);assert(option&&!option.disabled,id);
   const terminal=choose(g,fullDream,id).next;
   assert.equal(terminal.node,'end');
   continuation(id,terminal,'p2.out/cart family neighbor day tale1 first feast work craft edge neighbor tale2 first day feast work cult day tale4 second neighbor feast work inn neighbor day day feast')
  }
  const simpleEnd=choose(g,simpleDream,'lastDream.01').next;
  continuation('escort',simpleEnd,'p2.out/escort inn day day feast work inn neighbor day day feast work inn day day feast work inn day day feast');
  const u=actions(g),{pick,step,go,load,hub,kept,lost}=u;
  const realTerminal=x=>{
   let s=step(x,'depart',1,'altar','bargain',1,1,1);
   if(s.node==='pennyDesk')s=step(s,2);
   s=step(s,1,1);assert(g.arcReady(s));return s
  };
  continuation('kept-prayer',realTerminal(kept),'p2.out/cart cult day day feast work cult day day feast work cult command day day feast work cult day day feast','actual-test372-base-route');
  continuation('lost-witness',realTerminal(lost),'p2.out/cart family day day feast work family neighbor tale3 first day feast','actual-test372-base-route');
  const coin=go(u.wait(go(hub,'inn','vera',2,2)),'inn','visit_vera',2);
  continuation('coin-loadout',realTerminal(coin),'p2.out/cart family','actual-test3743-base-route');
  const lens=g.transact(go(hub,'market'),'buy','lens');
  continuation('lens-loadout',realTerminal(lens),'p2.out/cart family','actual-base-inventory-route');
  continuation('claim-ledger',realTerminal(go(hub,'inn','case_dragon',1)),'p2.out/cart family','actual-test3743-base-route');
  continuation('rain-ledger',realTerminal(go(hub,'inn','case_fae',1)),'p2.out/cart family','actual-test3743-base-route');
  for(let n=1;n<=4;n++){
   let x=step(hub,'depart',1,'altar','bargain',1,1,1,1,1,n,1,1);
   assert(!g.arcReady(x));if(n===1)invalid.push({id:'pending-penny',state:clean(x)});
   x=pick(x,'pennyReply');if(u.keys(x).includes('pennyBridge'))x=pick(x,'pennyBridge');
   const s=load(pick(x,'end'));assert(g.arcReady(s));continuation('penny-'+n,s,'p2.out/cart family day day feast','actual-test3743-base-route')
  }
  const reg=step(g.base(),1,3,1,1,1,3,1,2),keep=go(g.transact(reg,'buy','bread'),'temple','ink:lamp',1,1),quiet=go(keep,'inn','ink:night','ink:bread',1,'ink:quiet'),dawn=load(pick(quiet,1));
  assert(!g.arcReady(dawn));invalid.push({id:'milo-standalone',state:clean(dawn)},{id:'actual-hub',state:clean(hub)},{id:'already-journey',state:clean(g.beginArc(simpleEnd))});
  const shared=step(quiet,2,'depart',1,'altar','bargain',4,1,3,2,1,1,1);
  assert.equal(shared.VenusState.consent_sources.milo,'shared');
  assert.equal(shared.VenusState.consent_sources.pact,'respect');
  continuation('actual-shared-pact',shared,'p2.out/cart family','actual-test3743-base-route');
  const art=go(go(hub,'inn','vera',1,1),'market','merchant',2,1);
  const wit=g.link337(step(art,'depart',1,'altar','portraitSketch',1),'time_rift');
  const awake=step(wit,1,1,1,2,1,'醒來的人');
  assert(awake.Knowledge.blank_note);
  continuation('actual-blank-note',awake,'p2.out/cart family','actual-test3743-base-route');
  for(const positive of [true,false]){
   const terminal=positive?choose(g,fullDream,'lastDream.01').next:simpleEnd;
   let s=g.beginArc(terminal);
   s=walk(s,'p2.out/cart family day day feast work family day day feast work family day day feast work family');
   s=walk(s,(positive?'neighbor day day feast barter':'day day feast ledger')+' sea call capital wedding sword mirror prepare');
   s=walk(s,positive?'prayer clay box trial':'trial');
   assert(!s.arc.sample&&s.arc.id==='trial');
   const c={id:positive?'full-proof-real-js-prefix':'empty-proof-real-js-prefix',origin:'actual-vStart-JS-only-middle-handoff',initial:clean(s),initialGroups:groups(s),initialSha:digest(s),steps:[]};
   const line=positive?'proof0 proof1 proof0 proof0 submit proof3 proof2 submit proof4 proof5 submit':'pass pass pass';
   for(const key of line.split(' ')){
    const {next, c:choice,n}=choose(g,s,key);
    c.steps.push({selector:selector(choice),rng:.93,n,afterGroups:groups(next),afterSha:digest(next)});s=next
   }
   assert.equal(s.arc.id,'breakout');assert.equal(s.arc.flipped,positive);journeyCases.push(c)
  }
  assert.deepEqual(g.bookData,snapshot.project);
  return {format:'venus-parity-g3-transaction',schemaVersion:1,source:{referenceLabel:REF,gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json'))},entryCases,journeyCases,invalid};
 }finally{global.fetch=original;virtual.clear()}
}
if(require.main===module)generate(process.argv[2]).then(x=>process.stdout.write(JSON.stringify(x)+'\n')).catch(e=>{console.error(e.stack);process.exitCode=1});
module.exports={generate};
