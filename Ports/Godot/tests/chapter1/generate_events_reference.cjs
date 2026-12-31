'use strict';
// Actual P2a JS game, true G1+registration prefix; no player saves or raw prose
// in output. Hash every top-level input/output state group, not a synthetic save.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function canon(v){if(Array.isArray(v))return '['+v.map(canon).join(',')+']';if(v!==null&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}';return JSON.stringify(v)}
const groups=s=>Object.fromEntries(Object.keys(s).sort().map(k=>[k,sha(canon(s[k]))]));
const PREFIX=['fire337.01','bowl337.01','spoon337.01','dream1.01','dream2.03','past1.01','past2.03','past3.03','wake.03'];
function view(sc){return {titleSha256:sha(sc.title),speakerSha256:sha(sc.speaker),textSha256:sha(sc.text),actorIds:sc.cast,art:sc.art,choices:sc.choices.map(c=>({choiceId:c.choiceId,textSha256:sha(c.text),to:c.to}))}}
async function generate(repo){const root=path.resolve(repo),read=p=>fs.readFileSync(path.join(root,p));
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(f=>'Project/'+f);for(const n of allowed)virtual.set(n,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{const g=await loadApp('game','vStart,getScene,choose,visitPlace,bookData,content360');
 assert.deepEqual(g.content360,JSON.parse(read('App/venus.json')).content);
 assert.deepEqual(g.bookData,JSON.parse(read('App/venus.json')).project);
 let hub=g.vStart();const take=(x,id)=>{const c=g.getScene(x).choices.find(c=>c.choiceId===id);assert(c&&!c.disabled,id);let calls=0;const y=g.choose(x,c,()=>{calls++;return .93});assert.equal(calls,0);return y};
 for(const id of [...PREFIX,'guild.01','guild2.01'])hub=take(hub,id);
 hub=g.visitPlace(hub,'library');assert.equal(hub.node,'hub');
 const traces=[];
 function trial(seq){let s=structuredClone(hub);const steps=[];
 for(const id of seq){const sc=g.getScene(s),enter=s.node==='hub';const next=take(s,id);
 steps.push({choiceId:id,kind:enter?'enter':'apply',view:enter?null:view(sc),after:groups(next)});s=next}
 traces.push({id:seq.join('-'),steps});
 return s}
 trial(['hub.library.philo','philo.04']);
 for(const a of ['philo.01','philo.02','philo.03'])for(const b of ['philo2.01','philo2.02'])for(const c of ['folio.01','folio.02']){
 const s=trial(['hub.library.philo',a,b,'hub.library.folio',c]);assert.equal(s.node,'hub');assert.equal(s.actions,c==='folio.01'?2:1);assert.equal(!!s.flags.Philo_Neologism,c==='folio.01');
 }
 // Late only view proof: actual JS two pauses then visit inn; separate from normal module apply.
 let late=structuredClone(hub);
 for(let i=0;i<2;i++){late=take(late,'hub.02');late=take(late,g.getScene(late).choices[0].choiceId)}
 late=g.visitPlace(late,'inn');late=take(late,'hub.inn.philo');
 assert.equal(late.actions,2);assert.equal(late.node,'philo');
 const fixture={format:'venus-parity-g2-events',schemaVersion:1,source:{referenceLabel:'dbd318521eda8f0247fc14cfa5332a0138e49683',gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json'))},prologueChoices:PREFIX,initialLibrary:groups(hub),traces,lateView:view(g.getScene(late))};
 return fixture;
 }finally{global.fetch=original;virtual.clear()}
}
if(require.main===module)generate(process.argv[2]).then(x=>process.stdout.write(JSON.stringify(x)+'\n')).catch(e=>{console.error(e.stack);process.exitCode=1});
module.exports={generate};
