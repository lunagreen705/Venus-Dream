'use strict';
// True built JS game; all full top-level state groups and displayed content
// are hashed, never copied into a playable native fixture or player save.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]),read=p=>fs.readFileSync(path.join(root,p));
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const groups=s=>Object.fromEntries(Object.keys(s).sort().map(k=>[k,sha(canon(s[k]))]));
const view=sc=>({titleSha256:sha(sc.title),speakerSha256:sha(sc.speaker),textSha256:sha(sc.text),actorIds:sc.cast,art:sc.art,choices:sc.choices.map(c=>({choiceId:c.choiceId,to:c.to,textSha256:sha(c.text)}))});
(async()=>{
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(x=>'Project/'+x);
 for(const name of allowed)virtual.set(name,'{}');
 const original=global.fetch;
 global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
  const game=await loadApp('game','vStart,getScene,choose,visitPlace,bookData,content360');
  const book=JSON.parse(read('App/venus.json'));
  assert.deepEqual(game.bookData,book.project);assert.deepEqual(game.content360,book.content);
  const take=(s,id)=>{
   const choice=game.getScene(s).choices.find(c=>c.choiceId===id);assert(choice&&!choice.disabled,[s.node,id].join(' '));
   let calls=0;const next=game.choose(s,choice,()=>{calls++;return .93});assert.equal(calls,0,id);
   return next
  };
  const prefixes=[];
  for(let style=0;style<3;style++){
   let current=game.vStart(),i=0,pathIds=[];
   while(current.node!=='guild'){
    const choices=game.getScene(current).choices;
    const c=choices[style===0?0:style===1?choices.length-1:i%choices.length];i++;
    pathIds.push(c.choiceId);current=take(current,c.choiceId)
   }
   prefixes.push({current,pathIds})
  }
  const fixtures=[];
  const trace=(initial,seq)=>{
   let s=structuredClone(initial);const steps=[];
   for(const id of seq){
    const enter=s.node==='hub',sc=game.getScene(s),next=take(s,id);
    steps.push({kind:enter?'enter':'apply',choiceId:id,view:enter?null:view(sc),after:groups(next)});
    s=next
   }
   assert.equal(s.node,'hub');
   return {seq,steps,prayerOwned:!!s.flags.prayer,prayerRead:!!s.flags.prayerRead,original:!!s.canon336.witness.original,testimony:!!s.flags.Lucien_ForeheadTestimony,privatePrayerKept:!!s.Knowledge.private_prayer_kept,actions:s.actions}
  };
  function add(prefix,career,motive,philo){
   let initial=take(take(structuredClone(prefix.current),career),motive);
   if(philo.length){initial=game.visitPlace(initial,'library');for(const id of philo)initial=take(initial,id)}
   initial=game.visitPlace(initial,'temple');assert.equal(initial.node,'hub');assert.equal(initial.place,'temple');
   const cases=[trace(initial,['hub.temple.lucien','lucien.05']),
    trace(initial,['hub.temple.lucien','lucien.05','hub.temple.lucien','lucien.02','lucien2.02'])];
   for(const one of ['lucien.01','lucien.02','lucien.03','lucien.04'])for(const two of ['lucien2.01','lucien2.02'])cases.push(trace(initial,['hub.temple.lucien',one,two]));
   for(const [idx,c] of cases.entries()){
    assert.equal(c.actions,initial.actions+(idx===0?0:1));
    assert.equal(c.prayerOwned,idx!==0);assert.equal(c.prayerRead,idx!==0);assert.equal(c.original,idx!==0);
    assert.equal(c.testimony,false);assert.equal(c.privatePrayerKept,false)
   }
   fixtures.push({prologueChoices:prefix.pathIds,career,motive,philo,initial:groups(initial),traces:cases})
  }
  for(const prefix of prefixes)for(const job of game.getScene(prefix.current).choices){
   const picked=take(prefix.current,job.choiceId);
   for(const motive of game.getScene(picked).choices)add(prefix,job.choiceId,motive.choiceId,[])
  }
  // Actual prior Philo first-encounter paths, not fabricated library outcomes.
  const p=prefixes[0],job=game.getScene(p.current).choices[0].choiceId,motive=game.getScene(take(p.current,job)).choices[0].choiceId;
  for(const a of ['philo.01','philo.02','philo.03'])for(const b of ['philo2.01','philo2.02'])add(p,job,motive,['hub.library.philo',a,b]);
  // Actual late-bridge look-only cue; Godot first-slot reducer must refuse it.
  let late=take(take(structuredClone(p.current),job),motive);
  for(let i=0;i<3;i++){late=take(late,'hub.02');late=take(late,game.getScene(late).choices[0].choiceId)}
  late=game.visitPlace(late,'gate');late=take(late,'hub.gate.lucien');
  assert.equal(late.actions,3);assert.equal(late.node,'lucien');
  const fixture={format:'venus-g2-temple-sha-parity',schemaVersion:1,source:{gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json'))},cases:fixtures,lateView:view(game.getScene(late))};
  fs.writeFileSync(out,JSON.stringify(fixture)+'\n');
  console.log('PASS true JS temple fixture',fixtures.length,'registered contexts',fixtures.reduce((n,f)=>n+f.traces.length,0),'normal choice traces',fixtures.reduce((n,f)=>n+f.traces.reduce((m,t)=>m+t.steps.length,0),0),'exact state-group hashes and views')
 }finally{global.fetch=original;virtual.clear()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
