'use strict';
// Actual original vStart branches. Default hash-only source oracle.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const clean=v=>JSON.parse(JSON.stringify(v)),digest=v=>sha(canon(clean(v))),groups=s=>Object.fromEntries(Object.entries(clean(s)).map(([k,v])=>[k,digest(v)]));
const REF='dbd318521eda8f0247fc14cfa5332a0138e49683';
const BLANK_PRO=['fire337.01','bowl337.01','spoon337.01','dream1.01','dream2.03','past1.01','past2.02','past3.03','wake.03'];
const PRAYER_PRO=['fire337.01','bowl337.01','spoon337.01','dream1.01','dream2.01','past1.01','past2.01','past3.01','wake.01'];
const VERA=[{place:'inn'},'hub.inn.vera','vera.01'];
const MERCHANT=[{place:'market'},'hub.market.merchant','merchant.02','merchant2.01'];
const WRIT=[{place:'guild'},'hub.guild.writ','writ.01'];
const BLANK_EXIT=['hub.03','depart.01','road.01','altar.09','portraitSketch.01',{link:'time_rift'},'bargain.01','resolve.01','return.01','pennyDesk.02','after.01','lastDream.03'];
const SIGN=[{place:'temple'},'hub.temple.lucien','lucien.01','lucien2.01',{place:'yard'},'hub.yard.elin','elin.01','elin2.01','hub.visit_elin','visit_elin.01','hub.yard.orders','orders.02'];
const SIGN_EXIT=['hub.03','depart.02','hub.03','depart.01','road.01','altar.06','symbol.01','bargain.01','resolve.01','return.02','pennyDesk.02','after.01','lastDream.02'];
const FAMILY='p2.out/cart family day day feast work family day day feast work family day day feast work family day day feast';
const P3=' sea call capital wedding sword mirror prepare';
const NEGATIVE=' trial pass pass pass squad FIGHT4 check rain king deal regent mediate safe safe safe letter horse gate giant FIGHT8 hearth answer open';
const BLANK_ROUTE=[...VERA,'vera2.01',...MERCHANT,...BLANK_EXIT];
const CASES=[
 {id:"original-awake-failed-wax",origin:"original",prologue:BLANK_PRO,list:[...BLANK_ROUTE],journey:FAMILY+" ledger"+P3+NEGATIVE+" control research"},
 {id:'vera-coin',origin:'vera_coin',prologue:BLANK_PRO,list:[...VERA,'vera2.02',...MERCHANT,...BLANK_EXIT],journey:FAMILY+' coinPass'+P3+NEGATIVE+' control research'},
 {id:'writ-document',origin:'writ_document',prologue:BLANK_PRO,list:[...VERA,'vera2.01',...MERCHANT,...WRIT,...BLANK_EXIT],journey:FAMILY+' ledger'+P3+' box'+NEGATIVE+' control research'},
 {id:'elin-witness',origin:'signed_witness',prologue:PRAYER_PRO,list:[...SIGN,...SIGN_EXIT],journey:FAMILY+' ledger sea call capital wedding sword apple mirror prepare'+NEGATIVE+' replace'},
 ...[['dragon',1],['dragon',2],['fae',1],['fae',2]].map(([street,side])=>({id:street+'-'+side,origin:'street_'+street,prologue:BLANK_PRO,list:[{place:'inn'},'hub.case_'+street,'case_'+street+'.0'+side,...BLANK_ROUTE],journey:FAMILY+' ledger'+P3+NEGATIVE+' control research'}))
];
function sel(c,s){if(!c.choiceId)return {kind:"encounter-key",key:c.key,encounterId:s.arc.fight.n,turn:s.arc.fight.turn};return {kind:'choice',choiceId:c.choiceId,...(c.stamp375===undefined?{}:{stamp375:c.stamp375})}}
function chapterView(sc){return {title:sha(sc.title),speaker:sha(sc.speaker),body:sha(sc.text),cast:sc.cast,art:sc.art,choices:sc.choices.map(c=>({choiceId:c.choiceId||null,push:c.push337||null,to:c.to,label:sha(c.text),available:!c.disabled,rolled:!!c.roll}))}}
function journeyView(s,sc){const data={node:s.arc.id,journeyKey:sc.journeyKey,title:sc.title,speaker:sc.speaker,text:sc.text,note:s.arc.note,face:sc.face,art:sc.art,actorIds:sc.cast,options:sc.choices.map(c=>({selector:sel(c,s),label:c.text,hint:c.hint||'',warning:c.warning375||'',available:!c.disabled}))};if(sc.after)data.after=sc.after;if(sc.outlook!==undefined)data.outlook=sc.outlook;return digest(data)}
async function generate(repo,includeSynthetic=false) {
 const root=path.resolve(repo),read=p=>fs.readFileSync(path.join(root,p)),snapshot=JSON.parse(read('App/venus.json'));
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs')), {api}=require(path.join(root,'Source/test372.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(f=>'Project/'+f);for(const n of allowed)virtual.set(n,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
  const g=await loadApp('game',api+',bookData,installProbe(fn){const actual=startEncounter;startEncounter=(x,n,next)=>{fn(structuredClone(x),n,next);return actual(x,n,next)}}');assert.deepEqual(g.content360,snapshot.content);assert.deepEqual(g.bookData,snapshot.project);
  const cases=[];let caseId="";const encounterProbes=[];
  if(includeSynthetic)g.installProbe((s,n,next)=>encounterProbes.push({caseId,n,next,state:clean(s),afterCommands:[]}));
  for(const row of CASES){if(row.id==="elin-witness")continue;
   const {id,origin,prologue,list,journey}=row;caseId=id;let s=g.vStart();const steps=[],later=[];let lastProbe=-1;
   function one(action,record=true,inArc=false){
    const before=s,sc=g.getScene(s),draws=[];let selector;
    if(typeof action==='object'&&action.place){s=g.visitPlace(s,action.place);assert(s!==before&&s.place===action.place);selector={kind:'visit',placeId:action.place}}
    else if(typeof action==='object'&&action.link){s=g.link337(s,action.link);assert(s!==before&&s.flags[action.link]);selector={kind:'source-link',id:action.link}}
    else{
     const c=sc.choices.find(c=>c.choiceId===action||c.key===action);
     assert(c&&!c.disabled,id+'/'+s.node+'/'+s.actions+'/'+action+' available: '+sc.choices.map(c=>c.choiceId||c.key).join(','));
     selector=sel(c,before);s=g.choose(s,c,()=>{const sample=c.choiceId==="p3.wax/check"?0:.93;draws.push(sample);return sample});assert(s!==before);
     if(c.choiceId==="p3.wax/check")assert(draws.length===2&&s.arc.checked&&!s.arc.spot);
    }
    if(record){
     const item={selector,n:draws.length,rng:draws,view:inArc?journeyView(before,sc):chapterView(sc),afterGroups:groups(s),afterSha:digest(s),node:s.arc?.id||s.node};
     (inArc?later:steps).push(item);
     if(includeSynthetic&&inArc&&before.arc.fight){assert(lastProbe>=0);encounterProbes[lastProbe].afterCommands.push({...item,viewSha:item.view})}
     if(includeSynthetic&&inArc&&!before.arc.fight&&s.arc.fight){lastProbe=encounterProbes.length-1;assert(encounterProbes[lastProbe].caseId===id);encounterProbes[lastProbe].afterEntry={groups:item.afterGroups,sha:item.afterSha}}
    }
   }
   for(const key of prologue)one(key,false);const guildGroups=groups(s),guildSha=digest(s);for(const key of ['guild.01','guild2.01',...list])one(key);
   assert(s.node==='end'&&g.arcReady(s),id);
   if(id==='vera-coin')assert(s.flags.coin&&s.ItemLedger.faceless_coin.owned===1);
   if(id==='writ-document')assert(s.flags.writ&&s.canon336.witness.courtOrder);
   if(id==='elin-witness')assert(s.flags.Elinor_WitnessVoid&&s.canon336.witness.signed);
   const terminal={groups:groups(s),sha:digest(s),ending:s.Knowledge.ch1_ending,view:chapterView(g.getScene(s))};
   s=g.beginArc(s);assert(s.arc.id==='out'&&!s.arc.sample);const entry={afterGroups:groups(s),afterSha:digest(s)};
   for(const key of journey.split(' ')){
    if(key==='FIGHT4'||key==='FIGHT8'){
     const n=Number(key.at(-1));assert(s.arc.fight?.n===n,id+'/'+key);
     const seq=n===4?['art','guard','art','art']:['rune','rune','rune','art','guard','burst','art','art','art'];
     for(let i=0;s.arc.fight&&i<30;i++){assert(s.arc.fight.life>0,id+'/'+key+'/lost');one(seq[i]||'art',true,true)}
     assert(!s.arc.fight,id+'/'+key+'/still active');
    }else one(key,true,true)
   }
   if(id==='vera-coin')assert(s.arc.tax==='coinPass'&&s.arc.proofSources[5]==='coinPass');
   assert.equal(s.arc.final,id==='elin-witness'?'sacrifice':'desecration');assert.equal(s.arc.score,-4);
   cases.push({id,origin,prologue,guildGroups,guildSha,steps,terminal,entry,later,tail:{groups:groups(s),sha:digest(s),view:journeyView(s,g.getScene(s)),ending:s.arc.final,consent:s.VenusState.venus_consent,eligible:s.Arc2_WorldSeed.eligible}});
  }
  return {format:'venus-native-origin-failed-wax-source-parity' ,schemaVersion:1,source:{referenceLabel:REF,gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json'))},synthetic:includeSynthetic,cases,...(includeSynthetic?{encounterProbes}:{})};
 }finally{global.fetch=original;virtual.clear()}
}
if(require.main===module)generate(process.argv[2],process.argv[3]==='--synthetic-probes').then(x=>process.stdout.write(JSON.stringify(x)+'\n')).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={generate};
