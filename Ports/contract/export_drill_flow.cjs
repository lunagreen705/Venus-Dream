'use strict';
// Actual source oracle for complete *ordinary* G2c drill flow.
// No raw gameplay state is copied into fixtures; all groups hashed; source ID
// paths are used to replay independent native prologue and registration.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const canon=x=>Array.isArray(x)?'['+x.map(canon).join(',')+']':x!==null&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}':JSON.stringify(x);
const groups=s=>Object.fromEntries(Object.keys(s).sort().map(k=>[k,sha(canon(s[k]))]));
function choices(sc){
 const keys=new Map();
 return sc.choices.map(c=>{
  const k=c.key??null,pair=JSON.stringify([k,c.to]);
  const occurrence=keys.get(pair)||0;keys.set(pair,occurrence+1);
  const selector=typeof c.choiceId==='string'?{kind:'choice',choiceId:c.choiceId}:{kind:'dynamic',key:k,to:c.to,occurrence};
  return {selector,labelSha256:sha(c.text),hintSha256:sha(c.hint||'')};
 })
}
const view=(sc,battle=false)=>({titleSha256:sha(sc.title),speakerSha256:sha(sc.speaker),textSha256:sha(sc.text),actorIds:sc.cast,choices:battle?[]:choices(sc)});
async function generate(root,referenceLabel){
 const read=f=>fs.readFileSync(path.join(root,f));
 const source={referenceLabel,gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json')),projectSha256:sha(read('Project/project.json'))};
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 const saves=safeSaveFiles().map(x=>'Project/'+x);
 virtual.clear();for(const p of saves)virtual.set(p,'{}');
 const priorFetch=global.fetch;
 global.fetch=(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(saves.includes(n)&&virtual.has(n),'Nonvirtual save refused');return priorFetch(file,opts)};
 try{
  const g=await loadApp('game','vStart,choose,getScene,visitPlace,battle,difficulty337,content360,bookData');
  const book=JSON.parse(read('App/venus.json'));assert.deepEqual(g.content360,book.content);assert.deepEqual(g.bookData,book.project);
  let rngCalls=0;const rng=()=>{rngCalls++;return .42};
  const take=(s,selector)=>{
   const sc=g.getScene(s),opts=choices(sc);
   const ix=opts.findIndex(c=>canon(c.selector)===canon(selector));assert(ix>=0&&!sc.choices[ix].disabled,'Exact selector missing');
   const before=canon(s),next=g.choose(s,sc.choices[ix],rng);assert.equal(canon(s),before);assert.equal(rngCalls,0);assert.notEqual(canon(next),before);return next
  };
  const choice=choiceId=>({kind:'choice',choiceId}),dynamic=(to,occurrence)=>({kind:'dynamic',key:null,to,occurrence});
  const contexts=[],counts={win:0,loss:0,leave:0,iron_blood:0,story:0,battleTurns:0,flowSteps:0,cancelRoutes:0,viewChecks:0};
  for(const style of ['first','last','middle']){
   let guild=g.vStart(),prologueChoices=[];
   while(guild.node!=='guild'){
    const sc=g.getScene(guild),ix=style==='first'?0:style==='last'?sc.choices.length-1:Math.floor(sc.choices.length/2);
    const id=sc.choices[ix].choiceId;assert(id&&prologueChoices.length<12);prologueChoices.push(id);guild=take(guild,choice(id))
   }
   const career=take(guild,choice('guild.01')),hub=take(career,choice('guild2.01'));
   assert.equal(hub.job,'戰士');assert.equal(hub.path.xp,0);assert.deepEqual(hub.pack.worn,{});
   for(const mode of ['iron_blood','story']){
    const difficulty=mode==='story'?g.difficulty337(hub,'story'):hub, start=g.visitPlace(difficulty,'yard');
    assert.equal(start.place,'yard');assert.equal(start.actions,0);
    let intro=take(start,choice('hub.yard.drill'));assert.equal(intro.node,'drill');
    const introView=view(g.getScene(intro));
    assert.deepEqual(introView.choices.map(c=>c.selector),[dynamic('battle',0),dynamic('hub',0),dynamic('battle',1),dynamic('hub',1)]);
    const cancel=take(intro,dynamic('hub',1));assert.equal(cancel.node,'hub');
    const reentry=take(cancel,choice('hub.yard.drill'));assert.equal(reentry.node,'drill');assert.equal(reentry.flags.drill,undefined);
    counts.cancelRoutes++;counts.flowSteps+=2;counts.viewChecks+=2;
    const cases=[];
    for(const [name,commands] of Object.entries({leave:['retreat'],leave_after_guard:['guard','retreat'],loss:['observe'],win:['skill'],mixed:['guard','skill','art','attack']})){
     let state=take(intro,dynamic('battle',0));assert.equal(state.node,'battle');const battleStart=groups(state),battleView=view(g.getScene(state),true),steps=[];
     counts.flowSteps+=2;counts.viewChecks+=3;
     for(let i=0;i<50&&state.battle;i++){
      let cmd=commands[i%commands.length];if(cmd==='skill'&&state.sp<1)cmd='attack';if(cmd==='art'&&state.battle.energy<4)cmd='attack';
      const before=canon(state),next=g.battle(state,cmd,rng);assert.equal(canon(state),before);assert.equal(rngCalls,0);assert.notEqual(canon(next),before);
      steps.push({cmd,after:groups(next)});state=next;counts.battleTurns++;
     }
     assert.equal(state.node,'report');const outcome=state.path.fights.at(-1).outcome;
     assert(['win','loss','leave'].includes(outcome));const reportView=view(g.getScene(state));assert.deepEqual(reportView.choices.map(c=>c.selector),[dynamic('hub',0)]);
     const end=take(state,dynamic('hub',0));assert.equal(end.node,'hub');assert.equal(end.place,'yard');assert.equal(end.actions,0);assert(end.flags.drill);
     const returnedView=view(g.getScene(end));assert(!returnedView.choices.some(c=>canon(c.selector)===canon(choice('hub.yard.drill'))));
     counts[outcome]++;counts[mode]++;counts.flowSteps++;counts.viewChecks+=2;
     cases.push({name,battleStart,battleView,steps,outcome,reportView,returned:groups(end),returnedView});
    }
    contexts.push({style,mode,prologueChoices,registered:groups(hub),start:groups(start),startView:view(g.getScene(start)),intro:groups(intro),introView,cancel:groups(cancel),cancelView:view(g.getScene(cancel)),reentry:groups(reentry),cases});
   }
  }
  assert.equal(rngCalls,0);assert.equal(contexts.length,6);assert.equal(counts.leave,12);assert(counts.win&&counts.loss);
  return {format:'venus-g2c-drill-flow',schemaVersion:1,source,counts,contexts};
 }finally{global.fetch=priorFetch;virtual.clear()}
}
async function main(){
 const a=process.argv.slice(2),o={};for(let i=0;i<a.length;i+=2){assert(['--repo','--out','--ref'].includes(a[i])&&a[i+1]&&!Object.hasOwn(o,a[i]));o[a[i]]=a[i+1]}
 assert(o['--repo']&&o['--out'],'Required --repo PATH --out TEMP_FILE');
 const root=path.resolve(o['--repo']),out=path.resolve(o['--out']);assert(!out.startsWith(root+path.sep),'Fixture must stay outside source repo');
 const f=await generate(root,o['--ref']||'isolated-g2c');fs.writeFileSync(out,JSON.stringify(f)+'\n',{flag:'wx'});console.log('JS source ordinary drill flow oracle '+JSON.stringify(f.counts)+' (hash-only temporary fixture)');
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={generate};
