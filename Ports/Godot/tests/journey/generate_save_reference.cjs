'use strict';
// Actual source new-run route with one consumed random inn income and a
// deterministic four-season continuation. Hash-only, virtual saves exclusively.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {generate:generateLate}=require('./generate_late_reference.cjs');
const canon=x=>Array.isArray(x)?'['+x.map(canon).join(',')+']':x!==null&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}':JSON.stringify(x);
const sha=x=>crypto.createHash('sha256').update(x).digest('hex'),digest=x=>sha(canon(x)),groups=s=>Object.fromEntries(Object.keys(s).sort().map(k=>[k,digest(s[k])]));
async function generate(root){
 const repo=path.resolve(root),base=await generateLate(repo,false);
 const {loadApp,virtual}=require(path.join(repo,'Source/test335.cjs'));
 const {safeSaveFiles}=require(path.join(repo,'Source/exportParity.cjs'));
 const allowed=safeSaveFiles().map(x=>'Project/'+x);virtual.clear();for(const f of allowed)virtual.set(f,'{}');
 const old=global.fetch;global.fetch=(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n),'Nonvirtual save refused');return old(file,opts)};
 try {
  const g=await loadApp('game','vStart,getScene,choose,visitPlace,beginArc,bookData,content360');
  const snapshot=JSON.parse(fs.readFileSync(path.join(repo,'App/venus.json'),'utf8'));assert.deepEqual(g.bookData,snapshot.project);assert.deepEqual(g.content360,snapshot.content);
  const take=(s,id,draw=.42)=>{const c=g.getScene(s).choices.find(c=>c.choiceId===id||c.key===id);assert(c&&!c.disabled,id);let calls=0;const next=g.choose(s,c,()=>{calls++;return draw});return {selector:{kind:'choice',choiceId:c.choiceId},state:next,rngCalls:calls,afterSha:digest(next),afterGroups:groups(next)}};
  let s=g.vStart();for(const id of base.prologue)s=take(s,id).state;
  const chapterCommands=base.previous.map(row=>row.selector);
  for(const sel of chapterCommands)s=sel.kind==='visit'?g.visitPlace(s,sel.placeId):take(s,sel.choiceId).state;
  assert.equal(digest(s),base.terminal.sha);
  const arc=g.beginArc(s);assert.equal(digest(arc),base.entry.afterSha);
  const first=take(arc,'p2.out/escort');assert.equal(first.rngCalls,0);
  const tail='day day feast work family day day feast work family day day feast work family day day feast'.split(' ');
  const cases=[];
  for(let i=0;i<7;i++){
   const income=take(first.state,'inn',(i+.5)/7);assert.equal(income.rngCalls,1);
   let cur=income.state;const steps=[];
   for(const id of tail){const n=take(cur,id);assert.equal(n.rngCalls,0,id);steps.push({selector:n.selector,afterSha:n.afterSha,afterGroups:n.afterGroups});cur=n.state}
   assert.equal(cur.arc.season,3);assert.equal(cur.arc.id,'feast');assert.equal(steps.length,18);
   cases.push({bucket:i,income:{selector:income.selector,afterSha:income.afterSha,afterGroups:income.afterGroups},steps});
  }
  assert.equal(new Set(cases.map(x=>x.income.afterSha)).size,7);
  return {format:'venus-g3-save-income-parity',schemaVersion:1,source:base.source,prologue:base.prologue,chapterCommands,terminalSha:base.terminal.sha,entrySha:base.entry.afterSha,
   first:{selector:first.selector,afterSha:first.afterSha,afterGroups:first.afterGroups},cases};
 }finally{global.fetch=old;virtual.clear()}
}
if(require.main===module)generate(process.argv[2]).then(f=>process.stdout.write(JSON.stringify(f)+'\n')).catch(e=>{console.error(e.stack);process.exitCode=1});
module.exports={generate};
