'use strict';
// Invoke the exact test3743 game verifier with capture-only instrumentation.
// Assertions, choice sequences and source content are unchanged. No saves or
// prose are serialized; this is a scoped route-condition oracle.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),Module=require('node:module');
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const digest=v=>sha(canon(v));
const REF='dbd318521eda8f0247fc14cfa5332a0138e49683';
const chooseArgs={
 farewell:{action:'farewell'},replace:{action:'replace'},close:{action:'close'},release:{action:'release',weirDestroyed:true},
 burn:{action:'burn'},return:{action:'return'},intercept:{intercepted:true,autonomyIntact:false},
 crown:{action:'crown',ignoredStop:true,autonomyIntact:false},rule:{action:'rule',autonomyIntact:false},research:{action:'research',specimen:true,autonomyIntact:false}
};
function instrument(testPath,capture){
 let body=fs.readFileSync(testPath,'utf8');
 function insert(marker,extra){
  assert.equal(body.split(marker).length,2,'Pinned verifier hook changed');
  body=body.replace(marker,marker+extra)
 }
 insert(" const blocked=[",""); // ensure the actual verifier retains its named list.
 insert(" for(const [i,[state,k]] of blocked.entries())assert(!has(load(state),k),canon[i].name+' should be locked');","\n capture('blocked',blocked);");
 insert(" const finals=[pick(year,'farewell'),pick(choice,'replace'),pick(dark,'close'),pick(choice,'release'),pick(burned,'burn'),pick(choice,'return'),\n  walk(choice,'control intercept'),pick(control,'crown'),walk(choice,'control rule'),pick(control,'research')];","\n capture('finals',finals);");
 insert(" assert.equal(dawn.Arc1_Meta.ending_id,'milo_dawn');assert.equal(dawn.Arc2_WorldSeed.eligible,false);","\n capture('milo',dawn);");
 insert("  if(key==='back5')assert.deepEqual(rew.arc,choice.arc)","\n  capture('rewind',{key,state:rew});");
 assert.equal(body.split('function verify(g,label){').length,2);
 body=body.replace('function verify(g,label){','function verify(g,label,capture){');
 const hook="run().catch(e=>{console.error(e.stack.slice(-1350));process.exitCode=1});";
 assert.equal(body.split(hook).length,2);
 body=body.replace(hook,'module.exports={verify};');
 const m=new Module(testPath,module);m.filename=testPath;m.paths=Module._nodeModulePaths(path.dirname(testPath));m._compile(body,testPath);
 return g=>m.exports.verify(g,'route-oracle',capture)
}
function projected(s){
 const first=s.VenusState,p={node:s.node,VenusState:{consent_sources:first.consent_sources,ch1_ending:first.ch1_ending,venus_consent:first.venus_consent,ext_flags:first.ext_flags},
  Knowledge:{blank_note:s.Knowledge.blank_note},hidden:Object.fromEntries(['eth','des','fai','pol'].map(k=>[k,s.hidden[k]]))};
 if(s.arc){
  p.arc={id:s.arc.id,part:s.arc.part,args:s.arc.args};
  if(s.arc.final)p.arc.final=s.arc.final;
  if(s.arc.sample)p.arc.sample=true;
 }
 return structuredClone(p)
}
function outcome(r){
 return {id:r.id,breakdown:r.breakdown,points:r.points,fateCount:Object.keys(r.companions).length,
  companionHashes:Object.fromEntries(Object.entries(r.companions).map(([k,v])=>[k,sha(v)])),
  companionsSha:digest(r.companions),ext_flags:r.ext_flags,
  seed:{eligible:r.Arc2_WorldSeed.eligible,world_state_tag:r.Arc2_WorldSeed.world_state_tag,active_crises:r.Arc2_WorldSeed.active_crises,
   companionFrontHashes:Object.fromEntries(Object.entries(r.Arc2_WorldSeed.companion_fronts).map(([k,v])=>[k,sha(v)])),companionFrontsSha:digest(r.Arc2_WorldSeed.companion_fronts)}}
}
async function generate(repo){
 const root=path.resolve(repo),read=p=>fs.readFileSync(path.join(root,p)),snapshot=JSON.parse(read('App/venus.json'));
 const testPath=path.join(root,'Source/test3743.cjs'),{loadApp,virtual}=require(path.join(root,'Source/test335.cjs')), {api}=require(path.join(root,'Source/test372.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(f=>'Project/'+f);for(const n of allowed)virtual.set(n,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 const oldLog=console.log;console.log=(...v)=>console.error(...v);
 try {
  const g=await loadApp('game',api+',bookData,resolveRoutes,transact,difficulty337');
  assert.deepEqual(g.content360,snapshot.content);assert.deepEqual(g.bookData,snapshot.project);
  const rows=g.content360.journey.routes, cases=[],observed={},captured={rewind:[]};
  const choose=g.choose;
  g.choose=(before,c,rng)=>{
   const after=choose(before,c,rng);
   if(after.arc?.final&&!before.arc?.final)
    observed[after.arc.final]={before,after,choiceId:c.choiceId};
   return after
  };
  instrument(testPath,(kind,value)=>{if(kind==='rewind')captured.rewind.push(value);else captured[kind]=value})(g);
  assert.equal(captured.finals.length,10);assert.equal(captured.blocked.length,10);assert.equal(captured.rewind.length,4);
  function add(id,origin,s,proposed=null,extra={}){
   const x=projected(s),a=proposed||x.arc?.args||{},r=g.resolveRoutes(x,a,rows);
   assert(!x.arc?.sample);
   cases.push({id,origin,state:x,proposed:proposed===null?null:structuredClone(proposed),expected:outcome(r),...extra});
   return r
  }
  for(const s of captured.finals){
   const id=s.arc.final,trial=observed[id];
   assert(trial&&trial.choiceId,id);
   assert.equal(s.Arc1_Meta.ending_id,id);
   const now=add('final-'+id,'test3743-real-ending',s);
   assert.equal(now.id,id);assert.deepEqual(now.companions,s.PartyAndCast.endings);assert.deepEqual(now.Arc2_WorldSeed,s.Arc2_WorldSeed);
   assert.equal(now.points,s.VenusState.venus_consent);assert.deepEqual(now.breakdown,s.VenusState.consent_breakdown);assert.deepEqual(now.ext_flags,s.VenusState.ext_flags);
   const prospective=add('prospective-'+id,'test3743-actual-offered-choice',trial.before,trial.after.arc.args,{offeredChoiceId:trial.choiceId});
   assert.equal(prospective.id,id);assert.deepEqual(prospective,now);
  }
  for(const [i,[s,k]] of captured.blocked.entries()){
   assert(!g.getScene(s).choices.some(c=>c.key===k));
   const r=add('blocked-'+rows[i].id,'test3743-absent-choice-prospective-evaluation',s,{...s.arc.args,...chooseArgs[k]},{sourceChoiceKey:k});
   assert.notEqual(r.id,rows[i].id)
  }
  add('milo-dawn','test3743-actual-standalone-ending',captured.milo);
  for(const {key,state} of captured.rewind){
   const r=add('rewind-'+key,'test3743-actual-rewind-projection',state);assert.equal(r.id,null);
   assert.equal(r.Arc2_WorldSeed.eligible,null);assert.deepEqual(r.companions,{})
  }
  // These are labeled isolated variations of the *actual* source states
  // plus exact source-prospective args. They prove threshold edges, veto
  // and precedence; never call them separately reached endings or saves.
  function variation(id,target,change,expect){
   const {before,after}=observed[target],s=structuredClone(before),args=structuredClone(after.arc.args);
   change(s,args);
   const r=add(id,'isolated-source-condition-variation',s,args);
   if(expect!==undefined)assert.equal(r.id,expect,id)
  }
  variation('sacrifice-eth64','sacrifice',(s,a)=>{a.cassius=false;s.hidden.eth=64},null);
  variation('sacrifice-eth65','sacrifice',(s,a)=>{a.cassius=false;s.hidden.eth=65},'sacrifice');
  variation('possession-des79','possession',(s,a)=>{s.hidden.des=79},null);
  variation('possession-des80','possession',(s,a)=>{s.hidden.des=80},'possession');
  variation('fanaticism-fai79','fanaticism',(s,a)=>{s.hidden.fai=79;a.religionFounded=false},null);
  variation('fanaticism-fai80','fanaticism',(s,a)=>{s.hidden.fai=80;a.religionFounded=false},'fanaticism');
  variation('power-pol39','power',(s,a)=>{s.hidden.pol=39},null);
  variation('power-pol40','power',(s,a)=>{s.hidden.pol=40},'power');
  variation('pure-love-4','pure_love',(s,a)=>{a.honestReunion=false;a.leftRainOpen=false},'pure_love');
  variation('pure-love-3','pure_love',(s,a)=>{a.honestReunion=false;a.leftRainOpen=false;a.leftFateOpen=false},null);
  variation('forced-name-veto','pure_love',(s,a)=>{a.forcedName=true},null);
  variation('blocked-friends-veto','pure_love',(s,a)=>{a.bannedFriends=true;s.hidden.des=79},null);
  variation('specimen-veto','pure_love',(s,a)=>{a.specimen=true},null);
  variation('penalty-only-once','pure_love',(s,a)=>{a.forcedName=true;a.createdGod=true},null);
  variation('desecration-before-possession','desecration',(s,a)=>{a.intercepted=true;s.hidden.des=80},'desecration');
  variation('possession-before-other-routes','salvation',(s,a)=>{a.intercepted=true;s.hidden.des=80},'possession');
  variation('consent-willing-false','mutual_fall',(s,a)=>{a.sheAgrees=false},null);
  variation('weir-destroyed-excludes-salvation','salvation',(s,a)=>{a.weirDestroyed=true},null);
  variation('hidden-override-explicit','sacrifice',(s,a)=>{a.cassius=false;s.hidden.eth=64;a.hidden={eth:65}},'sacrifice');
  assert.deepEqual(g.bookData,snapshot.project);
  return {format:'venus-parity-g3-routes',schemaVersion:1,source:{referenceLabel:REF,gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json')),test3743Sha256:sha(read('Source/test3743.cjs'))},cases};
 }finally{global.fetch=original;virtual.clear();console.log=oldLog}
}
if(require.main===module)generate(process.argv[2]).then(x=>process.stdout.write(JSON.stringify(x)+'\n')).catch(e=>{console.error(e.stack);process.exitCode=1});
module.exports={generate};
