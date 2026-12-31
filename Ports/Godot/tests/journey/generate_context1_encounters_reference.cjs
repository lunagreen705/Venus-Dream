'use strict';
// Separate temporary mechanical test for the actual blank-hearing Sacrifice
// source route, replayed from real vStart and no editor seeds. Runtime never
// reads this fixture. Integrated full native route is checked separately.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');

const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const canon=x=>Array.isArray(x)?'['+x.map(canon).join(',')+']':x!==null&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}':JSON.stringify(x);
async function make(repo,sourceGenerator){
 const {generate}=require(path.resolve(sourceGenerator));
 const f=await generate(repo,true),encounters=[];
 assert([2,3].includes(f.encounterProbes.length));
 const {loadApp,virtual}=require(path.join(repo,'Source/test335.cjs'));
 const {api}=require(path.join(repo,'Source/test372.cjs'));
 const {safeSaveFiles}=require(path.join(repo,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(x=>'Project/'+x);for(const n of allowed)virtual.set(n,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
  const g=await loadApp('game',api+',bookData');
  const snapshot=JSON.parse(fs.readFileSync(path.join(repo,'App/venus.json')));assert.deepEqual(g.content360,snapshot.content);assert.deepEqual(g.bookData,snapshot.project);
  function take(s,key){const c=g.getScene(s).choices.find(c=>c.key===key||c.choiceId===key);assert(c&&!c.disabled);let n=0;const next=g.choose(s,c,()=>{n++;return .93});assert.equal(n,0);return next}
  for(const [i,probe] of f.encounterProbes.entries()){
   const n=[4,8,9][i],next=['wax','cassius','choice'][i];
   const entry=f.later.find(s=>s.selector.choiceId===(n===4?'p3.breakout/squad':n===8?'p4.gate/giant':'p4.choice/throne'));
   const steps=f.later.filter(s=>s.selector.kind==='encounter-key'&&s.selector.encounterId===n);
   assert.equal(steps.length,n===4?4:n===8?9:8);assert(steps.every(s=>s.rngCalls===0));
   let state=take(probe.state,entry.selector.choiceId);assert.equal(sha(canon(state)),entry.afterSha);
   const moves=[];
   for(const step of steps){
    const sc=g.getScene(state),b=state.arc.fight;
    const viewSha=sha(canon({node:state.arc.id,title:sc.title,speaker:sc.speaker,text:sc.text,note:state.arc.note,face:sc.face,art:sc.art,actorIds:sc.cast,options:sc.choices.map(c=>({selector:{kind:'encounter-key',key:c.key,encounterId:b.n,turn:b.turn},label:c.text,hint:c.hint||'',warning:c.warning375||'',available:!c.disabled}))}));
    state=take(state,step.selector.key);assert.equal(sha(canon(state)),step.afterSha);
    moves.push({selector:step.selector,viewSha,afterGroups:step.afterGroups,afterSha:step.afterSha,terminal:step.after.encounter===null});
   }
   encounters.push({n,next,initial:probe.state,initialSha:sha(canon(probe.state)),entryGroups:entry.afterGroups,entrySha:entry.afterSha,steps:moves});
  }
  return {format:'venus-g3-real-encounters',schemaVersion:1,source:f.source,encounters}
 }finally{global.fetch=original;virtual.clear()}
}

if(require.main===module){const [repo,sourceGenerator,target]=process.argv.slice(2);assert(repo&&sourceGenerator&&target);const r=path.resolve(repo),out=path.resolve(target);assert(!out.startsWith(r+path.sep));make(r,sourceGenerator).then(x=>{fs.writeFileSync(out,JSON.stringify(x)+'\n',{flag:'wx'});console.log('PASS actual context1 JS encounter oracle: '+x.encounters.length+' legitimate starts, '+x.encounters.reduce((n,c)=>n+c.steps.length,0)+' source turns (temporary only)')}).catch(e=>{console.error(e.message);process.exitCode=1})}
module.exports={make};
