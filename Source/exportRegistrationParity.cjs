'use strict';
// G2a exact JS registration trace proof, not a playable graph. Hash source
// views and complete state groups; no manuscript or actual player save data.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
function canonical(v){
 if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';
 if(v!==null&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
 return JSON.stringify(v)
}
const digest=v=>sha(canonical(v));
const groupHashes=s=>Object.fromEntries(Object.keys(s).sort().map(k=>[k,digest(s[k])]));
const viewProof=sc=>({titleSha256:sha(sc.title),speakerSha256:sha(sc.speaker),textSha256:sha(sc.text),actorIds:sc.cast,
 choices:sc.choices.map(c=>({choiceId:c.choiceId,textSha256:sha(c.text)}))});
function hubProof(sc){
 const occurrences=new Map();
 return {titleSha256:sha(sc.title),speakerSha256:sha(sc.speaker),textSha256:sha(sc.text),actorIds:sc.cast,
  choices:sc.choices.map(c=>{
   let selector;
   if(typeof c.choiceId==='string')selector={kind:'choice',choiceId:c.choiceId};
   else{
    const key=c.key??null,pair=JSON.stringify([key,c.to]),occurrence=occurrences.get(pair)||0;
    occurrences.set(pair,occurrence+1);
    selector={kind:'dynamic',key,to:c.to,occurrence}
   }
   return {selector,textSha256:sha(c.text)}
  })}
}
async function generate(root){
 const repo=path.resolve(root),files=['App/game.html','App/venus.json','Project/project.json'];
 const source=Object.fromEntries(files.map(f=>[f,sha(fs.readFileSync(path.join(repo,f)))]));
 const {loadApp,virtual}=require(path.join(repo,'Source/test335.cjs'));
 virtual.clear();
 for(const f of ['saves.json','meta_profile.json','run_snapshot_before.json',...Array.from({length:6},(_,i)=>'run_snapshot_'+(1+(i>>1))+'_'+(i%2?'dusk':'day')+'.json')])virtual.set('Project/'+f,'{}');
 const originalFetch=global.fetch;
 global.fetch=async(f,options)=>{if(String(f).startsWith('Project/')&&f!=='Project/project.json')assert(virtual.has(f),'Unrecognized project side read');return originalFetch(f,options)};
 try{
  const g=await loadApp('game','vStart,getScene,choose,visitPlace,content360,bookData');
  const snapshot=JSON.parse(fs.readFileSync(path.join(repo,'App/venus.json')));
  assert.deepEqual(snapshot.content,g.content360);assert.deepEqual(snapshot.project,g.bookData);
  const use=(s,c)=>g.choose(s,c,()=>{throw Error('Unexpected RNG draw in deterministic registration')});
  const samples=[];let integratedHub;
  for(const mode of ['first','last','middle']){
   let s=g.vStart(),prologueChoices=[];
   while(s.node!=='guild'){
    assert(prologueChoices.length<12);
    const options=g.getScene(s).choices;
    const c=options[mode==='first'?0:mode==='last'?options.length-1:Math.floor(options.length/2)];
    prologueChoices.push(c.choiceId);s=use(s,c)
   }
   const guild=g.getScene(s),careers=[];
   assert.equal(guild.choices.length,7);
   for(const career of guild.choices){
    const registeredJob=use(s,career),guild2=g.getScene(registeredJob),answers=[];
    assert.equal(registeredJob.node,'guild2');assert.equal(guild2.choices.length,3);
    for(const answer of guild2.choices){
     const hub=use(registeredJob,answer);
     assert.equal(hub.node,'hub');assert.equal(hub.actions,0);
     answers.push({choiceId:answer.choiceId,after:groupHashes(hub)});
     if(mode==='first'&&career.choiceId==='guild.variant7'&&answer.choiceId==='guild2.02'){
      const places=[...new Set([...Object.keys(snapshot.content.world.places),...snapshot.project.zones.map(z=>z.id)])];
      integratedHub={view:hubProof(g.getScene(hub)),visits:places.map(placeId=>{
       const visited=g.visitPlace(hub,placeId);
       assert.equal(visited.place,placeId);assert.equal(visited.actions,hub.actions);
       return {placeId,state:groupHashes(visited),view:hubProof(g.getScene(visited))}
      })}
     }
    }
    careers.push({choiceId:career.choiceId,after:groupHashes(registeredJob),view:viewProof(guild2),answers})
   }
   samples.push({mode,prologueChoices,atGuild:groupHashes(s),view:viewProof(guild),careers})
  }
  assert(integratedHub,'Missing integrated initial hub route');
  return {format:'venus-parity-g2a-registration',schemaVersion:1,source,samples,integratedHub}
 }finally{global.fetch=originalFetch;virtual.clear()}
}
if(require.main===module){
 const repo=process.argv[2]||path.resolve(__dirname,'..');
 const out=process.argv[3];
 generate(repo).then(data=>{
  const json=JSON.stringify(data)+'\n';
  if(out)fs.writeFileSync(out,json,{flag:'wx'});else process.stdout.write(json)
 }).catch(e=>{console.error(e.stack);process.exitCode=1})
}
module.exports={generate,canonical,digest};
