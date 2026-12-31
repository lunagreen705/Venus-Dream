'use strict';
// True native UI integration oracle from built JS. No sample, stored game,
// or raw playable JS state is written: only selectors and canonical hashes.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]),read=p=>fs.readFileSync(path.join(root,p)),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const digest=v=>sha(canon(JSON.parse(JSON.stringify(v))));
const selector=c=>({kind:'choice',choiceId:c.choiceId});
const blocked=(s,c)=>c.key==='field372'||s.arc.id==='tale'&&(s.arc.tale===0&&c.key==='second'||s.arc.tale===5&&c.key==='first')||s.arc.id==='feast'&&s.arc.season===3&&!['barter','ledger'].includes(c.key);
function view(g,s){
 const sc=g.getScene(s);
 return {
  titleSha256:sha(sc.title),speakerSha256:sha(sc.speaker),textSha256:sha(sc.text),noteSha256:sha(s.arc.note),
  options:sc.choices.map(c=>({selector:selector(c),labelSha256:sha(c.text),hintSha256:sha(c.hint||''),warningSha256:sha(c.warning375||''),available:!c.disabled,supported:!blocked(s,c)}))
 }
}
(async()=>{
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(k=>'Project/'+k);for(const k of allowed)virtual.set(k,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
 const g=await loadApp('game','vStart,getScene,choose,visitPlace,bookData,content360,arcReady,beginArc');
 const book=JSON.parse(read('App/venus.json'));assert.deepEqual(g.bookData,book.project);assert.deepEqual(g.content360,book.content);
 const pick=(s,key,rng=.93)=>{
  const c=g.getScene(s).choices.find(c=>c.choiceId===key||c.key===key);assert(c&&!c.disabled,[s.arc?.id||s.node,key].join(':'));
  let calls=0;const next=g.choose(s,c,()=>{calls++;return rng});assert(next!==s);return {next,c,calls}
 };
 const prologue=[];let terminal=g.vStart();
 while(terminal.node!=='guild'){
  const c=g.getScene(terminal).choices[0];prologue.push(c.choiceId);terminal=pick(terminal,c.choiceId).next
 }
 const choose=choiceId=>({kind:'choice',choiceId}),visit=placeId=>({kind:'visit',placeId});
 const commands=[
  choose('guild.01'),choose('guild2.01'),visit('temple'),choose('hub.temple.lucien'),choose('lucien.01'),choose('lucien2.01'),
  visit('yard'),choose('hub.yard.elin'),choose('elin.01'),choose('elin2.01'),visit('temple'),choose('hub.visit_lucien'),choose('visit_lucien.01'),
  visit('yard'),choose('hub.yard.orders'),choose('orders.02'),choose('hub.03'),choose('depart.01'),choose('road.04'),choose('altar.06'),choose('symbol.01'),
  choose('bargain.01'),choose('resolve.01'),choose('return.02'),choose('pennyDesk.02'),choose('after.01'),choose('lastDream.02')
 ];
 for(const command of commands){
  if(command.kind==='visit')terminal=g.visitPlace(terminal,command.placeId);
  else{const r=pick(terminal,command.choiceId);assert.equal(r.calls,0);terminal=r.next}
 }
 assert(g.arcReady(terminal)&&g.getScene(terminal).choices.length===0&&terminal.flags.Lucien_ForeheadTestimony&&terminal.flags.truce);
 const start=g.beginArc(terminal);assert(start.arc.id==='out'&&!start.arc.sample);
 const seq='p2.out/cart family neighbor tale0 first day feast work craft edge tale2 first tale3 first neighbor rest feast work family tale4 first tale5 second neighbor feast work family neighbor tale6 first tale7 first feast'.split(' ');
 let current=start;const steps=[];let warnings=0,blockedOptions=0;
 for(const key of seq){
  const v=view(g,current),r=pick(current,key);assert(!blocked(current,r.c)&&r.calls===0);
  warnings+=r.c.warning375?1:0;blockedOptions+=v.options.filter(o=>!o.supported).length;
  steps.push({selector:selector(r.c),actualWarning:!!r.c.warning375,view:v,afterSha:digest(r.next)});
  current=r.next
 }
 assert.equal(current.arc.id,'feast');assert.equal(current.arc.season,3);const tail=view(g,current);assert(tail.options.length&&tail.options.filter(o=>o.supported).map(o=>o.selector.choiceId).sort().join()==='p2.feast.autumn/barter,p2.feast.autumn/ledger');assert(warnings>0&&blockedOptions>0);
 // No injected test RNG in native UI. Enumerate all actual source outcomes
 // of the first inn income and compare the player's true random result.
 const escort=pick(start,'p2.out/escort');assert.equal(escort.calls,0);
 const innOption=g.getScene(escort.next).choices.find(c=>c.key==='inn');
 const income=[];
 for(let i=0;i<7;i++){const r=pick(escort.next,innOption.choiceId,(i+.5)/7);assert.equal(r.calls,1);income.push(digest(r.next))}
 assert.equal(new Set(income).size,7);
 const fixture={format:'venus-live-g3-ui-hash-proof',source:{gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json'))},prologue,commands,terminalSha:digest(terminal),entrySha:digest(start),steps,tail,escort:{selector:selector(escort.c),afterSha:digest(escort.next),view:view(g,escort.next),innSelector:selector(innOption),income},warnings,blockedOptions};
 fs.writeFileSync(out,JSON.stringify(fixture)+'\n');
 console.log('PASS actual built JS full G2→G3 UI reference',commands.length,'chapter-one commands,',steps.length,'four-season commands,',warnings,'warnings,',blockedOptions,'blocked choices,',income.length,'possible real RNG income states.');
 }finally{global.fetch=original;virtual.clear()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
