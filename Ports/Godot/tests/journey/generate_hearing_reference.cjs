'use strict';
// Deterministic oracle from actual compiled P2a JS. All initial hearing
// states are scoped projections into the module contract, not native saves.
// Only note/journal hashes and ordered public strings' hashes are stored.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const digest=v=>sha(canon(v));
const RNG=.93, REF='dbd318521eda8f0247fc14cfa5332a0138e49683';
function project(s){
 const a=s.arc, out={node:s.node,arc:{}};
 for(const k of ['id','part','round','score','pair','exhibits','proofSources','allies','trialRecord','flipped','fates'])
  if(Object.hasOwn(a,k))out.arc[k]=structuredClone(a[k]);
 out.arc.noteSha=digest(a.note);out.arc.journalSha=digest(a.journal);
 out.knowledge={};
 for(const k of ['trial_sources','trial_record','trial_links','trial_draft'])out.knowledge[k]=structuredClone(s.Knowledge[k]);
 out.knowledge.trial_exhibits_sha=digest(s.Knowledge.trial_exhibits);
 out.trust=s.WorldState.journey.public_trust;
 out.antagonists=s.PartyAndCast.antagonists;
 return out
}
function seed(s){
 const a=s.arc,x={node:s.node,arc:{},flags:{},life:{left:{}},web:{visits:{}},Knowledge:{},WorldState:{journey:{public_trust:s.WorldState.journey.public_trust}},PartyAndCast:{antagonists:structuredClone(s.PartyAndCast.antagonists)}};
 for(const k of ['id','part','round','score','pair','exhibits','proofSources','allies','trialRecord','flipped','fates'])
  if(Object.hasOwn(a,k))x.arc[k]=structuredClone(a[k]);
 // Clear only pre-existing prose in both oracle and test; compare all new
 // hearing notes/journal entries exactly via hashes as the case progresses.
 x.arc.note='';x.arc.journal=[];x.arc.cargo={bag:structuredClone(a.cargo.bag)};
 for(const k of ['lucienBreak','prayerGiven','Lucien_ForeheadTestimony'])if(Object.hasOwn(s.flags,k))x.flags[k]=!!s.flags[k];
 for(const k of ['philo','lucien','lorin']){
  if(Object.hasOwn(s.life.left,k))x.life.left[k]=!!s.life.left[k];
  if(Object.hasOwn(s.web.visits,k))x.web.visits[k]=s.web.visits[k];
 }
 for(const k of ['trial_sources','trial_record','trial_links','trial_draft'])x.Knowledge[k]=structuredClone(s.Knowledge[k]);
 // Existing names omitted here; they are derived from the pinned book for
 // comparison only after the reducer's first valid command.
 return x
}
function fresh(g,positive,one=false){
 let s=g.vStart();assert.equal(s.node,'fire337');
 function choose(field,k){
  const c=g.getScene(s).choices.find(c=>c[field]===k);assert(c&&!c.disabled,k+':'+(s.arc?.id||s.node));
  s=g.choose(s,c,()=>RNG);
 }
 const ids=(...l)=>l.flat().forEach(v=>choose('choiceId',v)), keys=t=>t.split(' ').forEach(v=>choose('key',v));
 ids('fire337.01','bowl337.01','spoon337.01','dream1.01','dream2.03','past1.01',positive?'past2.03':'past2.02','past3.03','wake.03','guild.01','guild2.01');
 if(positive){s=g.visitPlace(s,'library');ids('hub.library.philo','philo.01','philo2.01','hub.library.folio','folio.01')}
 ids('hub.03','depart.01','road.01','altar.04');if(positive)ids('bargain.interlude5','lime336.01');
 ids('bargain.01','resolve.01','return.01','pennyDesk.02','after.01','lastDream.01');
 assert(g.arcReady(s));s=g.beginArc(s);ids('p2.out/cart');
 keys('family day day feast work family day day feast work family day day feast work family');
 keys((positive?'neighbor day day feast barter':'day day feast ledger')+' sea call capital wedding sword mirror prepare');
 if(positive)keys('prayer clay box trial');else keys(one?'prayer trial':'trial');
 assert(!s.arc.sample&&s.arc.id==='trial');
 assert.equal(s.arc.exhibits.map(Number).join(''),positive?'111111':one?'100000':'000000');
 return s
}
function choose(g,s,k){
 const c=g.getScene(s).choices.find(c=>c.key===k);assert(c&&!c.disabled,k);
 let n=0;const next=g.choose(s,c,()=>{n++;return RNG});assert.notEqual(next,s);assert.equal(n,0);return next
}
function frame(g,s){
 const a=s.arc,j=g.content360.journey,w=g.content360.journeyWriting,r=a.round,row=j.trials[r],sc=g.getScene(s);
 const slots=j.exhibits.map((name,k)=>!a.exhibits[k]?{held:false,label:'未收錄的證物'}:{
  held:true,id:w.evidence[k],label:name,source:j.hearing.sources[a.proofSources[k]],selected:a.pair.indexOf(k)+1,available:a.pair.length<2||a.pair.includes(k)
 });
 const options=sc.choices.map(c=>({selector:{kind:'choice',choiceId:c.choiceId,stamp375:c.stamp375},label:c.text,hint:c.hint||'',warning:c.warning375||'',available:true,supported:true,reason:''}));
 return digest({node:'trial',journeyKey:sc.journeyKey,title:sc.title,speaker:sc.speaker,text:sc.text,note:a.note,face:sc.face,art:sc.art,actorIds:sc.cast,options,
  hearing:{round:r+1,totalRounds:j.trials.length,score:a.score,threshold:j.hearing.threshold,weight:row[3],name:w.board[r].name,charge:row[1],ask:w.board[r].ask,term:w.board[r].term,outlook:g.outlookText375(a),slots,draft:a.pair.map(k=>j.exhibits[k]),heldCount:a.exhibits.filter(Boolean).length,inkstone:!!a.cargo.bag.inkstone}})
}
async function generate(repo){
 const root=path.resolve(repo),read=p=>fs.readFileSync(path.join(root,p)),snapshot=JSON.parse(read('App/venus.json'));
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs')), {api}=require(path.join(root,'Source/test372.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(f=>'Project/'+f);for(const n of allowed)virtual.set(n,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try {
  const g=await loadApp('game',api+',bookData,outlookText375');
  assert.deepEqual(g.content360,snapshot.content);assert.deepEqual(g.bookData,snapshot.project);
  const full=fresh(g,true),empty=fresh(g,false),one=fresh(g,false,true),cases=[];
  function probe(id,origin,state,keys){
   let s=structuredClone(state);s.arc.note='';s.arc.journal=[];
   const initial=seed(s),steps=[];
   // A hash of every public string (including sealed slot labels) and all
   // selectors; do not embed story text or spoiler answer keys in UI data.
   for(const k of keys.split(' ')){
    const viewSha=frame(g,s),c=g.getScene(s).choices.find(c=>c.key===k);
    assert(c&&!c.disabled,id+': '+k);
    const selector={kind:'choice',choiceId:c.choiceId,stamp375:c.stamp375};
    const next=choose(g,s,k);
    steps.push({viewSha,selector,after:project(next)});
    s=next
   }
   if(s.arc.id==='trial')steps.at(-1).nextViewSha=frame(g,s);
   cases.push({id,origin,initial,steps});
   return s
  }
  let round=full;
  for(let r=0;r<3;r++){
   for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)
    probe('r'+r+'-'+i+j,'fresh-full-prefix',round,'proof'+i+' proof'+j+' submit');
   probe('r'+r+'-reverse','fresh-full-prefix',round,'proof'+(2*r+1)+' proof'+(2*r)+' submit');
   probe('r'+r+'-partial','fresh-full-prefix',round,'proof'+(2*r)+' pass');
   probe('r'+r+'-blank','fresh-full-prefix',round,'pass');
   for(const k of ['proof'+(2*r),'proof'+(2*r+1),'submit'])round=choose(g,round,k)
  }
  for(let mask=0;mask<8;mask++){
   const list=[];
   for(let r=0;r<3;r++)list.push(...((mask&(1<<r))?['proof'+(2*r),'proof'+(2*r+1),'submit']:['pass']));
   const result=probe('verdict-'+mask,'fresh-full-prefix',full,list.join(' '));
   assert.equal(result.arc.flipped,mask===7);
  }
  probe('empty','fresh-empty-prefix',empty,'pass pass pass');
  probe('sole-withdraw','fresh-one-proof-prefix',one,'proof0 proof0 pass proof0 pass pass');
  probe('replace-draft','fresh-full-prefix',full,'proof0 proof1 proof0 proof2 proof2 proof1 proof1 pass');
  // Isolated witness availability probes, *not* independently reachable runs.
  const absent=structuredClone(full);absent.flags.lucienBreak=true;absent.life.left.philo='test';absent.web.visits.lorin=-1;
  probe('absent-witnesses','isolated-witness-variation',absent,'proof0 proof1 submit proof2 proof3 submit proof4 proof5 submit');
  const names=structuredClone(full);names.flags.Lucien_ForeheadTestimony=true;
  probe('vow-names','isolated-witness-variation',names,'proof1 proof0 submit proof2 proof3 submit proof5 proof4 submit');
  const selected=choose(g,choose(g,full,'proof0'),'proof1'), stale=g.getScene(selected).choices.find(c=>c.key==='submit');
  const replaced=choose(g,choose(g,selected,'proof1'),'proof2');
  assert.equal(g.choose(replaced,stale,()=>{throw Error('A stale command must not roll')}),replaced);
  assert.deepEqual(g.bookData,snapshot.project);
  return {format:'venus-parity-g3-hearing',schemaVersion:1,source:{referenceLabel:REF,gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json'))},rngConstant:RNG,scope:'hearing-only-projected-state-not-save',cases,stale:{selector:{kind:'choice',choiceId:stale.choiceId,stamp375:stale.stamp375},caseId:'replace-draft',note:'actual JS rejected after replacing a selected pair'}};
 }finally{global.fetch=original;virtual.clear()}
}
if(require.main===module)generate(process.argv[2]).then(x=>process.stdout.write(JSON.stringify(x)+'\n')).catch(e=>{console.error(e.stack);process.exitCode=1});
module.exports={generate};
