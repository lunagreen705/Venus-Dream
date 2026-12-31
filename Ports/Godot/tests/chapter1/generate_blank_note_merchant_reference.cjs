'use strict';
// Actual source vStart, original merchant DC, real success/failure and two
// near-miss settlements. No native fixtures, seeded state or source prose.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]);
const read=p=>fs.readFileSync(path.join(root,p)),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const fingerprint=s=>({whole:sha(canon(s)),groups:Object.fromEntries(Object.keys(s).sort().map(k=>[k,sha(canon(s[k]))]))});
const view=sc=>({title:sha(sc.title),speaker:sha(sc.speaker),body:sha(sc.text),cast:sc.cast,art:sc.art,choices:sc.choices.map(c=>({choiceId:c.choiceId||null,push:c.push337||null,to:c.to,label:sha(c.text),available:!c.disabled,rolled:!!c.roll}))});
const prologue=['fire337.01','bowl337.01','spoon337.01','dream1.01','dream2.03','past1.01','past2.02','past3.03','wake.03'];
(async()=>{
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(k=>'Project/'+k);for(const k of allowed)virtual.set(k,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
  const g=await loadApp('game','vStart,getScene,choose,visitPlace,bookData,content360,arcReady');
  const book=JSON.parse(read('App/venus.json'));assert.deepEqual(g.bookData,book.project);assert.deepEqual(g.content360,book.content);
  const cases=[];
  for(const [name,draws,settlement,expect] of [
   ['success',[.93,.93],null,'merchant2'],
   ['ordinary-fail',[.01,.01],null,'merchantFail'],
   ['near-miss-spend',[.42,.42],'spend','merchant2'],
   ['near-miss-pass',[.42,.59],'pass','merchantFail']
  ]){
   let s=g.vStart();const steps=[];
   const select=(sel,rolls=[])=>{
    const sc=g.getScene(s),c=sc.choices.find(x=>sel.kind==='choice'?x.choiceId===sel.choiceId:x.push337===sel.action);
    assert(c&&!c.disabled);const before=fingerprint(s);let at=0;
    const next=g.choose(s,c,()=>{assert(at<rolls.length);return rolls[at++]});
    assert.equal(at,rolls.length);assert.notEqual(next,s);
    steps.push({selector:sel,rng:rolls,view:view(sc),before,after:fingerprint(next),node:next.node,pending:!!next.push337,sp:next.sp});s=next;
   };
   const choice=(id,rolls=[])=>select({kind:'choice',choiceId:id},rolls);
   const move=place=>{const before=fingerprint(s),next=g.visitPlace(s,place);assert.notEqual(next,s);steps.push({selector:{kind:'visit',placeId:place},rng:[],view:view(g.getScene(s)),before,after:fingerprint(next),node:next.node,pending:false,sp:next.sp});s=next;};
   prologue.forEach(id=>choice(id));choice('guild.01');choice('guild2.01');move('inn');
   ['hub.inn.vera','vera.01','vera2.01'].forEach(id=>choice(id));move('market');
   choice('hub.market.merchant');choice('merchant.02',draws);
   if(settlement){assert(s.push337);assert.equal(s.node,'merchant');select({kind:'push',action:settlement});assert(!s.push337)}
   assert.equal(s.node,expect);
   choice(expect+'.01');assert.equal(s.node,'hub');assert(s.flags.merchantMet);assert.deepEqual(s.WorldState.shortUsed,[1]);assert(!g.arcReady(s));
   assert.equal(g.getScene(s).choices.some(c=>c.choiceId==='hub.market.merchant'),false);
   cases.push({name,steps,terminal:fingerprint(s),portraitExamined:!!s.flags.portraitExamined,portraitMemory:!!s.flags.portraitMemory,sp:s.sp});
  }
  fs.writeFileSync(out,JSON.stringify({format:'venus-g2-blank-note-merchant-source-parity',schemaVersion:1,source:{gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json'))},prologue,cases})+'\n');
  console.log('PASS actual original merchant oracle: 4 vStart success/failure/near-miss spend/pass cases, 8 source RNG draws, no reroll');
 }finally{global.fetch=original;virtual.clear()}
})().catch(e=>{console.error('FAIL merchant source oracle: '+e.name);process.exitCode=1});
