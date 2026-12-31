'use strict';
// Read-only oracle for a built Venus development checkout. Never use a live
// player's save; test335 supplies the same game script with virtual storage.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const sha256=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const IDENT=/^[A-Za-z0-9_.:/-]+$/;
const RULES={start:'fire337',terminal:'guild',rng:0.65,maxDepth:12,paths:4374,version:'3.7.5'};
const MAPS=['flags','hidden','trait','attr','relation'];
const NUMBERS=['version','rulesVersion','gold','hp','maxhp','sp','maxsp','actions','day','slot'];
function textHash(value){assert.equal(typeof value,'string','Visible runtime text must be a string');return sha256(Buffer.from(value,'utf8'))}
function viewProjection(scene){
 assert(Array.isArray(scene.cast),'Visible runtime cast must be an array');
 return {titleSha256:textHash(scene.title),speakerSha256:textHash(scene.speaker),
  textSha256:textHash(scene.text),actorIds:scene.cast.map(validId)}
}
function validId(x){assert.equal(typeof x,'string');assert.match(x,IDENT);return x}
function stateProjection(x){
 const out={node:validId(x.node)};
 for(const key of MAPS){
  const value=x[key];
  assert(value&&typeof value==='object'&&!Array.isArray(value),'state.'+key);
  const entries=Object.keys(value).sort().map(id=>{
   validId(id);
   const v=value[id];
   assert(key==='flags'?typeof v==='boolean':Number.isSafeInteger(v),'state.'+key+'.'+id+' invalid');
   return [id,v]
  });
  out[key]=Object.fromEntries(entries)
 }
 for(const key of NUMBERS){assert(Number.isSafeInteger(x[key]),'state.'+key+' invalid');out[key]=x[key]}
 return out
}
function safeSaveFiles(){
 // Actual desktop adapter containers from Source/game.js. Fail closed if
 // that adapter ever attempts to fetch an unknown save/project-side file.
 return ['saves.json','meta_profile.json','run_snapshot_before.json',
  ...Array.from({length:6},(_,i)=>'run_snapshot_'+(1+(i>>1))+'_'+(i%2?'dusk':'day')+'.json')]
}
async function generate(repo,{referenceLabel='local-generated'}={}){
 const root=path.resolve(repo);
 assert(typeof referenceLabel==='string'&&referenceLabel.length<=120&&IDENT.test(referenceLabel),'reference label must be an identifier, not a path/description');
 const gameBytes=fs.readFileSync(path.join(root,'App/game.html'));
 const snapshotBytes=fs.readFileSync(path.join(root,'App/venus.json'));
 const projectBytes=fs.readFileSync(path.join(root,'Project/project.json'));
 const snapshot=JSON.parse(snapshotBytes);
 assert.equal(snapshot.format,'venus-dream');
 assert.equal(snapshot.schemaVersion,1);
 assert.equal(snapshot.version,RULES.version,'This oracle covers the approved original 3.7.5 prologue; update contract deliberately for new versions');
 assert.deepEqual(snapshot.project,JSON.parse(projectBytes.toString('utf8').replace(/^\uFEFF/,'')),'Rebuild App/venus.json from the current saved project');
 // loadApp's DOM, media and storage adapter are the existing actual-package
 // test harness. Populate all recognized containers before loading the game.
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 virtual.clear();
 for(const name of safeSaveFiles())virtual.set('Project/'+name,'{}');
 const originalFetch=global.fetch;
 global.fetch=async function(file,options){
  const name=String(file);
  if(name.startsWith('Project/')&&name!=='Project/project.json'){
   assert(safeSaveFiles().some(f=>name==='Project/'+f),'Unrecognized Project read blocked in parity harness');
   assert(virtual.has(name),'Missing virtual persistence container')
  }
  return originalFetch(file,options)
 };
 try{
  const g=await loadApp('game','vStart,getScene,choose,content360,bookData');
  assert.deepEqual(g.content360,snapshot.content,'Rebuild App/game.html and App/venus.json together');
  assert.deepEqual(g.bookData,snapshot.project,'Runtime project differs from exported data');
  const before=JSON.stringify(snapshot.project);
  const nodes=[],sceneIds=new Set(),choiceIds=new Set();
  let paths=0,maxDepth=0,rngCalls=0;
  function walk(s,depth){
   assert(depth<=RULES.maxDepth,'Unexpected loop or longer prologue');
   maxDepth=Math.max(depth,maxDepth);
   const index=nodes.length,state=stateProjection(s);
   const scene=g.getScene(structuredClone(s));
   const row={index,state,view:viewProjection(scene),edges:[]};nodes.push(row);sceneIds.add(state.node);
   if(state.node===RULES.terminal){paths++;return index}
   assert(depth<RULES.maxDepth,'Prologue exceeded path limit');
   // Isolate the state per branch; never use an editor sample or player state.
   const available=scene.choices;
   assert(available.length,'Dead end '+state.node);
   const ids=available.map(c=>validId(c.choiceId));
   assert.equal(new Set(ids).size,ids.length,'Duplicate visible choice ID at '+state.node);
   for(const id of ids){
    choiceIds.add(id);
    const input=structuredClone(s);
    const choice=g.getScene(input).choices.find(c=>c.choiceId===id);
    assert(choice,'Choice disappeared during isolated replay: '+id);
    let calls=0;
    const next=g.choose(input,choice,()=>{calls++;return RULES.rng});
    rngCalls+=calls;
    const to=walk(next,depth+1);
    row.edges.push({choiceId:id,to,rngCalls:calls,textSha256:textHash(choice.text)})
   }
   return index
  }
  const start=g.vStart();
  assert.equal(start.node,RULES.start);
  const rootIndex=walk(start,0);
  assert.equal(paths,RULES.paths,'Unexpected path count; do not silently claim original parity');
  // These paths are decision-only: no RNG is consumed. A future change must
  // update the fixture contract instead of disguising new stochastic behavior.
  assert.equal(rngCalls,0,'Prologue unexpectedly consumes RNG');
  assert.equal(JSON.stringify(g.bookData),before,'Game mutated author project during oracle generation');
  const fixture={
   format:'venus-parity-prologue',schemaVersion:2,
   source:{referenceLabel,gameVersion:snapshot.version,projectId:validId(snapshot.project.id),
    snapshotSchemaVersion:snapshot.schemaVersion,gameSha256:sha256(gameBytes),
    snapshotSha256:sha256(snapshotBytes),projectSha256:sha256(projectBytes)},
   contract:{startNode:RULES.start,terminalNode:RULES.terminal,rngConstant:RULES.rng,maxDepthLimit:RULES.maxDepth},
   coverage:{nodes:nodes.length,paths,sceneIds:[...sceneIds].sort(),choiceIds:[...choiceIds].sort(),maxDepth,rngCalls},
   rootIndex,nodes
  };
  return fixture
 }finally{
  global.fetch=originalFetch;
  virtual.clear()
 }
}
async function main(args){
 const options={};for(let i=0;i<args.length;i++){
  const name=args[i],value=args[++i];
  if(!['--repo','--ref','--output'].includes(name)||!value||value.startsWith('--'))throw Error('Usage: node Source/exportParity.cjs [--repo PATH] [--ref ID] [--output NEW_FILE]');
  assert(!Object.hasOwn(options,name),'Duplicate argument '+name);options[name]=value
 }
 const root=options['--repo']||path.resolve(__dirname,'..');
 const fixture=await generate(root,{referenceLabel:options['--ref']||'local-generated'});
 const json=JSON.stringify(fixture)+'\n';
 if(options['--output']){
  // Explicit new file only: protects an existing fixture or source file.
  fs.writeFileSync(path.resolve(options['--output']),json,{flag:'wx'});
  process.stderr.write('Exported '+fixture.coverage.paths+' prologue paths, '+fixture.coverage.nodes+' prefix states\n')
 }else process.stdout.write(json)
}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error(e.stack);process.exitCode=1});
module.exports={generate,stateProjection,safeSaveFiles,sha256};
