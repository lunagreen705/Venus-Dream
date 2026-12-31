'use strict';
// Temporary test-only JS oracle for G2b, from genuine registered-warrior drill.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const clone=x=>JSON.parse(JSON.stringify(x));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function canon(x){if(Array.isArray(x))return '['+x.map(canon).join(',')+']';if(x!==null&&typeof x==='object')return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}';return JSON.stringify(x)}
const groups=s=>Object.fromEntries(Object.keys(s).sort().map(k=>[k,sha(canon(s[k]))]));
async function generate(root,referenceLabel){
 const pathFor=f=>path.join(root,f);
 const source={referenceLabel,gameSha256:sha(fs.readFileSync(pathFor('App/game.html'))),snapshotSha256:sha(fs.readFileSync(pathFor('App/venus.json'))),projectSha256:sha(fs.readFileSync(pathFor('Project/project.json')))};
 const {loadApp,virtual}=require(pathFor('Source/test335.cjs'));
 const saves=['saves.json','meta_profile.json','run_snapshot_before.json',...Array.from({length:6},(_,i)=>'run_snapshot_'+(1+(i>>1))+'_'+(i%2?'dusk':'day')+'.json')];
 virtual.clear();for(const p of saves)virtual.set('Project/'+p,'{}');const originalFetch=global.fetch;
 global.fetch=async(file,opt)=>{const p=String(file);if(p.startsWith('Project/')&&p!=='Project/project.json')assert(virtual.has(p)&&saves.some(x=>p==='Project/'+x),'nonvirtual save blocked');return originalFetch(file,opt)};
 try{
  const g=await loadApp('game','base,choose,getScene,visitPlace,battle,difficulty337,content360,bookData');
  const snapshot=JSON.parse(fs.readFileSync(pathFor('App/venus.json')));
  assert.deepEqual(g.content360,snapshot.content);assert.deepEqual(g.bookData,snapshot.project);
  const step=(x,...ids)=>ids.reduce((s,id)=>{const cs=g.getScene(s).choices,c=typeof id==='number'?cs[id-1]:cs.find(c=>c.to===id||c.kind337===id);assert(c&&!c.disabled);return g.choose(s,c,()=>.98)},x);
  const paths=[],coverage={win:0,loss:0,leave:0,iron_blood:0,story:0,turns:0};
  for(const n of [1,2,3])for(const mode of ['iron_blood','story']){
   let city=step(g.base(),1,3,1,n,3,3,1,1);
   if(mode==='story')city=g.difficulty337(city,'story');
   assert.equal(city.job,'戰士');assert.deepEqual(city.pack.worn,{});assert.equal(city.path.xp,0);assert.equal(city.node,'hub');
   const initial=clone(step(g.visitPlace(city,'yard'),'drill',1));
   for(const [name,commands] of Object.entries({leave:['retreat'],leave_after_guard:['guard','retreat'],loss:['observe'],win:['skill'],mixed:['guard','skill','art','attack']})){
    let s=clone(initial);const moves=[];
    for(let i=0;i<40&&s.battle;i++){
     let command=commands[i%commands.length];if(command==='skill'&&s.sp<1)command='attack';if(command==='art'&&s.battle.energy<4)command='attack';
     const before=JSON.stringify(s);let calls=0;const next=g.battle(s,command,()=>{calls++;return .42});
     assert.equal(calls,0);assert.equal(JSON.stringify(s),before);assert.notEqual(JSON.stringify(next),before,'no progress');
     moves.push({command,expected:groups(next)});s=clone(next);coverage.turns++;
    }
    assert.equal(s.node,'report');assert.equal(s.battle,null);
    const report=s.path.fights.at(-1),sc=g.getScene(s);
    assert(report.kind==='drill'&&['win','loss','leave'].includes(report.outcome));
    assert.deepEqual(sc.choices.map(c=>({to:c.to,text:c.text})),[{to:'hub',text:g.content360.dialogue.combatScene.report_2}]);
    coverage[report.outcome]++;coverage[mode]++;
    paths.push({name,mode,prologueVariant:n,initial,moves,outcome:report.outcome,report:{titleSha256:sha(sc.title),speakerSha256:sha(sc.speaker),textSha256:sha(sc.text),actorIds:sc.cast,label:sc.choices[0].text}});
   }
  }
  assert(coverage.win>=6&&coverage.loss>=6&&coverage.leave===12);
  return {format:'venus-g2b-drill-settlement',schemaVersion:1,source,coverage,paths};
 }finally{global.fetch=originalFetch;virtual.clear()}
}
async function main(){const a=process.argv.slice(2),o={};for(let i=0;i<a.length;i+=2){assert(['--repo','--out','--ref'].includes(a[i])&&a[i+1]&&!Object.hasOwn(o,a[i]));o[a[i]]=a[i+1]}
 assert(o['--repo']&&o['--out'],'Required --repo PATH --out TEMP_FILE');
 const root=path.resolve(o['--repo']),out=path.resolve(o['--out']);assert(!out.startsWith(root+path.sep),'test fixture must be outside candidate repo');
 const f=await generate(root,o['--ref']||'isolated-g2b');fs.writeFileSync(out,JSON.stringify(f)+'\n',{flag:'wx'});console.log('JS source drill-settlement oracle '+JSON.stringify(f.coverage)+' (private temporary fixture)');}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={generate};
