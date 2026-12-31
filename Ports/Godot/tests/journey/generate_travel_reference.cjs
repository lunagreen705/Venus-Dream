'use strict';
// Actual compiled P2a game, true vStart route + existing test372/test3743
// source helpers. Local-only synthetic test state; never read player saves.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const clean=x=>JSON.parse(JSON.stringify(x)), digest=v=>sha(canon(clean(v))), groups=s=>Object.fromEntries(Object.entries(clean(s)).map(([k,v])=>[k,digest(v)]));
const REF='dbd318521eda8f0247fc14cfa5332a0138e49683';
const SCOPE=new Set(['out','work','forge','god','village','tale','feast']);
function view(g,s){
 const sc=g.getScene(s);
 assert(sc.journeyKey&&sc.choices.every(c=>c.choiceId));
 return digest({node:s.arc.id,journeyKey:sc.journeyKey,title:sc.title,speaker:sc.speaker,text:sc.text,note:s.arc.note,face:sc.face,art:sc.art,actorIds:sc.cast,
  options:sc.choices.map(c=>({selector:{kind:'choice',choiceId:c.choiceId},label:c.text,hint:c.hint||'',warning:c.warning375||'',available:!c.disabled}))})
}
function blocked(s,c){
 return c.key==='field372'||s.arc.id==='tale'&&(s.arc.tale===0&&c.key==='second'||s.arc.tale===5&&c.key==='first')||s.arc.id==='feast'&&s.arc.season===3
}
function choose(g,s,key,rng=.93){
 const c=g.getScene(s).choices.find(c=>c.choiceId===key||c.key===key);
 assert(c&&!c.disabled,key+':'+(s.arc?.id||s.node));
 let n=0;const next=g.choose(s,c,()=>{n++;return rng});
 assert(next!==s,key);return {next,c,n}
}
function fresh(g,positive){
 let s=g.vStart();assert.equal(s.node,'fire337');
 const ids=(...list)=>list.forEach(k=>s=choose(g,s,k).next);
 ids('fire337.01','bowl337.01','spoon337.01','dream1.01','dream2.03','past1.01',positive?'past2.03':'past2.02','past3.03','wake.03','guild.01','guild2.01');
 if(positive){s=g.visitPlace(s,'library');ids('hub.library.philo','philo.01','philo2.01','hub.library.folio','folio.01')}
 ids('hub.03','depart.01','road.01','altar.04');if(positive)ids('bargain.interlude5','lime336.01');
 ids('bargain.01','resolve.01','return.01','pennyDesk.02','after.01','lastDream.01');
 assert(g.arcReady(s));s=g.beginArc(s);assert(!s.arc.sample&&s.arc.id==='out');return s
}
async function generate(repo){
 const root=path.resolve(repo),read=p=>fs.readFileSync(path.join(root,p)),snapshot=JSON.parse(read('App/venus.json'));
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs')), {api,actions,routes}=require(path.join(root,'Source/test372.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(f=>'Project/'+f);for(const n of allowed)virtual.set(n,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try {
  const g=await loadApp('game',api+',bookData');
  assert.deepEqual(g.content360,snapshot.content);assert.deepEqual(g.bookData,snapshot.project);
  const full=fresh(g,true),other=fresh(g,false),u=actions(g),t=routes(g,u),cases=[],seeds={},deferred=new Set();
  function run(id,origin,state,sequence,rng=.93){
   assert(!state.arc.sample&&SCOPE.has(state.arc.id));
   const canonical=clean(state),seedId=digest(canonical);seeds[seedId]??=canonical;
   let s=state;const steps=[];
   for(const key of sequence.split(' ').filter(Boolean)){
    const before=groups(s),viewSha=view(g,s);
    const {next,c,n}=choose(g,s,key,rng);assert(!blocked(s,c),id+':'+key+' would need unsupported reducer');
    assert(SCOPE.has(next.arc.id)&&!next.arc.fight);
    const unsupported=g.getScene(s).choices.filter(c=>blocked(s,c)).map(c=>c.choiceId);
    const after=groups(next);
    for(const k of Object.keys(after))if(after[k]!==before[k]&&!['arc','gold','hp','hidden'].includes(k))deferred.add(k);
    steps.push({selector:{kind:'choice',choiceId:c.choiceId},rng,n,viewSha,unsupported,afterGroups:after});s=next
   }
   const tail={viewSha:view(g,s),unsupported:g.getScene(s).choices.filter(c=>blocked(s,c)).map(c=>c.choiceId),groups:groups(s)};
   cases.push({id,origin,seedId,steps,tail});
   return s
  }
  const walk=(s,keys)=>keys.split(' ').filter(Boolean).reduce((v,k)=>choose(g,v,k).next,s);
  for(const job of ['family','inn','craft','cult']){
   const parts=['p2.out/cart'];
   for(let i=0;i<4;i++){
    parts.push(job);
    if(job==='craft')parts.push(i%2?'village':'edge');
    if(job==='cult'&&i===2)parts.push('command');
    parts.push('neighbor','day','day','feast');
    if(i<3)parts.push('work')
   }
   const end=run('four-seasons-'+job,'true-vStart-P2a',full,parts.join(' '));
   assert.equal(end.arc.id,'feast');assert.equal(end.arc.season,3);assert.equal(end.arc.args.settled,job!=='cult');
   assert.equal(end.arc.cargo.tick,20)
  }
  run('escort-and-mixed-tales','true-vStart-P2a',other,'p2.out/escort family want neighbor tale0 first tale1 second feast work family tale2 first tale3 first neighbor rest feast work family neighbor tale4 first tale5 second feast work family neighbor tale6 first tale7 first feast');
  let season=walk(full,'p2.out/cart');
  for(let i=0;i<4;i++){
   const village=walk(season,'family');
   run('skip-'+i,'actual-P2a-route-prefix',village,'neighbor rest day day feast');
   run('short-budget-'+i,'actual-P2a-route-prefix',village,'want rest');
   run('late-day-'+i,'actual-P2a-route-prefix',village,'day day');
   for(const j of [2*i,2*i+1])for(const late of [false,true]){
    for(const answer of ['first','second']){
     const unsupported=j===0&&answer==='second'||j===5&&answer==='first';
     const seq=(late?'day ':'')+'tale'+j+(unsupported?'':' '+answer);
     run('tale-'+j+'-'+(late?'late':'early')+'-'+answer,'actual-P2a-route-prefix',village,seq);
    }
   }
   season=walk(village,'day day feast'+(i<3?' work':''))
  }
  const work=walk(full,'p2.out/cart');
  for(const job of ['inn','cult'])for(const rng of [0,.999])run('income-'+job+'-'+rng,'actual-P2a-route-prefix',work,job,rng);
  // Genuine test372 base(dream1) chapter-one variations from test3743:
  // no editor seed, clear this is not full vStart prologue coverage.
  for(const [id,start] of [['saved',u.saved],['given',u.given],['kept',u.kept],['lost',u.lost]]){
   const spring=walk(t.depart(start),'p2.out/cart family day day feast work family');
   run('spring-'+id,'actual-test372-base-chapter1',spring,'neighbor tale3 first');
  }
  const coin= u.go(u.wait(u.go(u.hub,'inn','vera',2,2)),'inn','visit_vera',2);
  const coinYear=walk(t.depart(coin),'p2.out/cart family day day feast work family day day feast work family neighbor day day feast work family neighbor day day feast');
  run('levy-coin-view','actual-test372-base-chapter1',coinYear,'');
  assert(g.getScene(coinYear).choices.some(c=>c.key==='coinPass'));
  assert.deepEqual(g.bookData,snapshot.project);
  return {format:'venus-parity-g3-four-seasons',schemaVersion:1,source:{referenceLabel:REF,gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json')),test3743Sha256:sha(read('Source/test3743.cjs'))},scope:'local-owned-full-state-groups',deferredGroups:[...deferred].sort(),seeds,cases};
 }finally{global.fetch=original;virtual.clear()}
}
if(require.main===module)generate(process.argv[2]).then(x=>process.stdout.write(JSON.stringify(x)+'\n')).catch(e=>{console.error(e.stack);process.exitCode=1});
module.exports={generate};
