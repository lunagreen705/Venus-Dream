'use strict';
// Private hash-only original first chapter blank-note source trace. Actual
// vStart, offered original selectors, exact logged RNG, actual proof link.
// No source text or source state is emitted. No native support claim.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]),read=p=>fs.readFileSync(path.join(root,p)),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const groups=s=>Object.fromEntries(Object.keys(s).sort().map(k=>[k,sha(canon(s[k]))]));
const fingerprint=s=>({whole:sha(canon(s)),groups:groups(s)});
const view=sc=>({title:sha(sc.title),speaker:sha(sc.speaker),body:sha(sc.text),cast:sc.cast,art:sc.art,choices:sc.choices.map(c=>({choiceId:c.choiceId||null,to:c.to,label:sha(c.text),available:!c.disabled,rolled:!!c.roll}))});
(async()=>{
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(k=>'Project/'+k);for(const k of allowed)virtual.set(k,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
 const g=await loadApp('game','vStart,getScene,choose,visitPlace,link337,bookData,content360,arcReady,beginArc');
 const book=JSON.parse(read('App/venus.json'));assert.deepEqual(g.bookData,book.project);assert.deepEqual(g.content360,book.content);
 let s=g.vStart(),steps=[];
 const select=(id,rolls=[])=>{
   const scene=g.getScene(s),c=scene.choices.find(c=>c.choiceId===id);
   assert(c&&!c.disabled,id);const before=fingerprint(s);let draws=0;
   const result=g.choose(s,c,()=>{assert(draws<rolls.length,'unexpected RNG '+id);return rolls[draws++];});
   assert.equal(draws,rolls.length,id);assert.notEqual(result,s,id);
   steps.push({selector:{kind:'choice',choiceId:id},rng:rolls,before,view:view(scene),after:fingerprint(result),node:result.node});s=result;
 };
 const move=place=>{const before=fingerprint(s),result=g.visitPlace(s,place);assert.notEqual(result,s);assert.equal(result.place,place);steps.push({selector:{kind:'visit',place},rng:[],before,view:view(g.getScene(s)),after:fingerprint(result),node:result.node});s=result;};
 const prologue=['fire337.01','bowl337.01','spoon337.01','dream1.01','dream2.03','past1.01','past2.02','past3.03','wake.03'];
 prologue.forEach(id=>select(id));assert.equal(s.node,'guild');
 ['guild.01','guild2.01'].forEach(id=>select(id));assert.equal(s.node,'hub');
 move('inn');['hub.inn.vera','vera.01','vera2.01'].forEach(id=>select(id));
 move('market');select('hub.market.merchant');select('merchant.02',[.93,.93]);select('merchant2.01');
 ['hub.03','depart.01','road.01','altar.09','portraitSketch.01'].forEach(id=>select(id));
 assert.equal(s.node,'bargain');assert(!s.flags.time_rift);
 const before=fingerprint(s),linked=g.link337(s,'time_rift');assert.notEqual(linked,s);assert.equal(linked.flags.time_rift,true);assert.equal(g.link337(linked,'time_rift'),linked);
 steps.push({selector:{kind:'source-link',id:'time_rift'},rng:[],before,view:view(g.getScene(s)),after:fingerprint(linked),node:linked.node});s=linked;
 ['bargain.01','resolve.01','return.01','pennyDesk.02','after.01','lastDream.03'].forEach(id=>select(id));
 assert.equal(s.node,'end');assert.equal(s.ending,'醒來的人');assert.equal(s.Knowledge.blank_note,true);assert(g.arcReady(s));
 const journey=g.beginArc(s);assert.equal(journey.arc.id,'out');assert.equal(journey.Knowledge.blank_note,true);
 const endpoint={state:fingerprint(s),view:view(g.getScene(s)),blankNote:s.Knowledge.blank_note,endingId:s.Knowledge.ch1_ending,arcReady:true,begin:fingerprint(journey),profile:{attr:s.attr,hp:s.hp,maxhp:s.maxhp,consent:s.VenusState.venus_consent}};
 fs.writeFileSync(out,JSON.stringify({format:'venus-g2-blank-note-source-parity',schemaVersion:1,source:{gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json'))},prologue,steps,endpoint})+'\n');
 console.log('PASS genuine JS vStart blank-note chain',steps.length,'commands',steps.reduce((n,x)=>n+x.rng.length,0),'recorded source RNG draws; actual proof/awake/arcReady');
 }finally{global.fetch=original;virtual.clear()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
