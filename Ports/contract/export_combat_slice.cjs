'use strict';
// Independent oracle, produced from the candidate's actual compiled JS game.
// Full simulated runtime states are TEMPORARY PRIVATE TEST DATA. Never commit or
// publish a generated fixture. No edits, personal saves, or Godot outputs read.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const clone=x=>JSON.parse(JSON.stringify(x));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const commands=['attack','skill','guard','observe','art','retreat','not-a-command'];
async function make(root,reference){
 const app=path.resolve(root,'App/game.html'),snapshot=path.resolve(root,'App/venus.json'),project=path.resolve(root,'Project/project.json');
 const source={referenceLabel:reference,gameSha256:sha(fs.readFileSync(app)),snapshotSha256:sha(fs.readFileSync(snapshot)),projectSha256:sha(fs.readFileSync(project))};
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 const saves=['saves.json','meta_profile.json','run_snapshot_before.json',...Array.from({length:6},(_,i)=>'run_snapshot_'+(1+(i>>1))+'_'+(i%2?'dusk':'day')+'.json')];
 virtual.clear();for(const f of saves)virtual.set('Project/'+f,'{}');
 const originalFetch=global.fetch;
 global.fetch=async (file,opts)=>{const p=String(file);if(p.startsWith('Project/')&&p!=='Project/project.json')assert(saves.some(x=>p==='Project/'+x)&&virtual.has(p),'blocked nonvirtual save read');return originalFetch(file,opts)};
 try{
  const g=await loadApp('game','base,choose,getScene,visitPlace,battle,difficulty337,draw337,content360,bookData,view(x){s=x;home=false;return battleMarkup()}');
  const fromSnapshot=JSON.parse(fs.readFileSync(snapshot));
  assert.deepEqual(g.content360,fromSnapshot.content);assert.deepEqual(g.bookData,fromSnapshot.project);
  const step=(x,...ids)=>ids.reduce((s,id)=>{const choices=g.getScene(s).choices,c=typeof id==='number'?choices[id-1]:choices.find(c=>c.to===id||c.kind337===id);assert(c&&!c.disabled);return g.choose(s,c,()=>.98)},x);
  const city=step(g.base(),1,3,1,2,3,3,1,1);
  assert.equal(city.job,'戰士');assert.equal(city.node,'hub');assert.deepEqual(city.pack.worn,{});assert.deepEqual(city.life.team,[]);
  const start=mode=>clone(step(g.visitPlace(mode==='story'?g.difficulty337(city,'story'):city,'yard'),'drill',1));
  const states=[], counters={supported:0,blocked:0,terminal:0,ordinaryIron:0,ordinaryStory:0};
  function record(state){
   const s=clone(state),before=JSON.stringify(s);assert.equal(s.battle.kind,'drill');assert.equal(s.node,'battle');
   const sc=g.getScene(s),html=g.view(s);
   const marks=[...html.matchAll(/<button class="choice" data-battle="([^"]+)" ([^>]*)>[\s\S]*?<span class="ct">([^<]+)<small class="check">/g)].map(m=>({id:m[1],available:!m[2].includes('disabled'),label:m[3]}));
   assert.deepEqual(marks.map(x=>x.id),commands.slice(0,6));assert.equal(JSON.stringify(s),before);
   const row={state:s,scene:{node:s.node,title:sc.title,speaker:sc.speaker,text:sc.text,actorIds:sc.cast,options:marks},cases:[]};
   states.push(row);s.WorldState.difficulty==='story'?counters.ordinaryStory++:counters.ordinaryIron++;
   for(const command of commands){
    const input=clone(s),serialized=JSON.stringify(input);let calls=0;
    const next=g.battle(input,command,()=>{calls++;return .37});
    assert.equal(calls,0,'ordinary warrior drill unexpectedly consumes RNG');assert.equal(JSON.stringify(input),serialized,'JS mutated original state');
    const terminal=next.node!=='battle'||!next.battle;
    const ok=!terminal&&JSON.stringify(next)!==serialized;
    const reason=terminal?'settlement':ok?'':'unavailable or invalid';
    if(ok)counters.supported++;else counters.blocked++;if(terminal)counters.terminal++;
    // Do not represent terminal output as implemented. Only retain the boundary outcome.
    row.cases.push({command,ok,jsTerminal:terminal,rngCalls:calls,expected:ok?clone(next):null,reason});
   }
   return row;
  }
  function visit(s,depth){
   const row=record(s);
   if(depth<2)for(const c of row.cases)if(c.ok)visit(c.expected,depth+1);
  }
  for(const mode of ['iron_blood','story']){
   const initial=start(mode);visit(initial,0);
   // Distinct scripted paths reach positive, defeat and retreat boundary as real JS states.
   for(const pattern of [['skill'],['observe'],['guard','attack','art']]){
    let s=initial;
    for(let i=0;i<12;i++){
     const row=record(s);let c=row.cases.find(x=>x.command===pattern[i%pattern.length]);
     if(!c.ok&&!c.jsTerminal)c=row.cases.find(x=>x.command==='attack');
     if(!c.ok)break;s=c.expected;
    }
   }
  }
  const checks=[];
  for(const [state,roll,values] of [
   [city,{stat:'str',skill:'劍術',dc:8},[0,.99]],
   [city,{stat:'cha',skill:'說服',dc:7},[.2,.55]],
   [city,{stat:'int',skill:'知識',dc:12,adv:true},[0,.4,.99]],
   [city,{stat:'dex',skill:'隱匿',dc:5,bonus:3},[.999,.999]],
   [city,{stat:'wis',skill:'未訓練',dc:10,adv:true},[.1,.2,.7]],
   [{...clone(city),node:'orders',flags:{...city.flags,order_forgery:true}},{stat:'str',skill:'劍術',dc:10},[0,.01,.99]],
  ]){
   const before=JSON.stringify(state);let calls=0;const result=g.draw337(state,{roll},()=>{assert(calls<values.length);return values[calls++]});assert.equal(JSON.stringify(state),before);assert.equal(calls,values.length);
   checks.push({state:clone(state),roll,values,rngCalls:calls,expected:clone(result)});
  }
  assert(counters.supported>0&&counters.terminal>0&&counters.ordinaryIron>0&&counters.ordinaryStory>0);
  return {format:'venus-g2-combat-slice',schemaVersion:1,source,coverage:counters,states,checks};
 }finally{global.fetch=originalFetch;virtual.clear()}
}
async function main(){
 const args=process.argv.slice(2);const o={};for(let i=0;i<args.length;i+=2){assert(['--repo','--output','--ref'].includes(args[i])&&args[i+1]&&!Object.hasOwn(o,args[i]));o[args[i]]=args[i+1]}
 assert(o['--repo']&&o['--output'],'usage: node export_combat_slice.cjs --repo PATH --output NEW_FIXTURE [--ref IDENTIFIER]');
 const f=await make(path.resolve(o['--repo']),o['--ref']||'isolated-actual-js');fs.writeFileSync(o['--output'],JSON.stringify(f)+'\n',{flag:'wx'});
 console.log('JS source trace: '+JSON.stringify(f.coverage)+'; '+f.checks.length+' fixed-RNG checks (temporary only)');
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={make};
