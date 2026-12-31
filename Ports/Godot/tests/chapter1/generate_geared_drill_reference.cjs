'use strict';
// Genuine original vStart→registration (all seven careers)→ordinary
// drill, both source difficulty modes. SHA-only rule evidence for future
// native career-specific capability; never advertise native implementation.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]),read=p=>fs.readFileSync(path.join(root,p)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const hashes=s=>({whole:sha(canon(s)),groups:Object.fromEntries(Object.keys(s).sort().map(k=>[k,sha(canon(s[k]))]))});
const commands=['attack','skill','guard','observe','art','retreat'];
const sourceScene=sc=>({title:sha(sc.title),speaker:sha(sc.speaker),body:sha(sc.text),cast:sc.cast,art:sc.art,choices:sc.choices.map(c=>({id:c.choiceId||null,to:c.to,label:sha(c.text),enabled:!c.disabled}))});
(async()=>{
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(k=>'Project/'+k);for(const k of allowed)virtual.set(k,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
 const g=await loadApp('game','vStart,getScene,choose,visitPlace,battle,difficulty337,bookData,content360,transact,allowed,view(x){s=x;home=false;return battleMarkup()}');
 const book=JSON.parse(read('App/venus.json'));assert.deepEqual(g.bookData,book.project);assert.deepEqual(g.content360,book.content);
 const opts=s=>g.getScene(s).choices;
 const take=(s,id)=>{const c=opts(s).find(c=>c.choiceId===id);assert(c&&!c.disabled&&!c.roll,id);let calls=0;const x=g.choose(s,c,()=>{calls++;return .93});assert.equal(calls,0);return x};
 const prologue=[];let guild=g.vStart();while(guild.node!=='guild'){const c=opts(guild)[0];prologue.push(c.choiceId);guild=take(guild,c.choiceId);}
 const careers=opts(guild);assert.equal(careers.length,7);const cases=[];
 const profiles=[['guild.01',['sword']],['guild.02',['staff']],['guild.03',['axe']],['guild.04',['mail']],['guild.05',['brooch']],['guild.06',['lens']],['guild.variant7',['thorn']],['guild.01',['leather']],['guild.02',['sword','leather']],['guild.03',['sword','lens']],['guild.04',['sword','thorn']],['guild.05',['brooch','leather']]];
 const sites={sword:'yard',axe:'yard',staff:'temple',mail:'yard',brooch:'guild',lens:'market',thorn:'temple',leather:'yard'};const coverage={starts:0,views:0,branches:0,blocked:0,terminals:0,careerArt:0,terminalKinds:{},rngCalls:0};
 for(const [careerId,items] of profiles){
   const c=careers.find(c=>c.choiceId===careerId);assert(c);
   const career=take(guild,c.choiceId),motive=opts(career)[0].choiceId,registered=take(career,motive);
   assert.equal(registered.node,'hub');assert.deepEqual(registered.pack.worn,{});assert.deepEqual(registered.life.team,[]);
   for(const mode of ['iron_blood','story']){
    let city=mode==='story'?g.difficulty337(registered,'story'):registered;const gearSteps=[];
    for(const itemId of items){city=g.visitPlace(city,sites[itemId]);gearSteps.push({selector:{kind:'visit',placeId:sites[itemId]},after:hashes(city)});for(const op of ['buy','equip']){assert(!g.allowed(city,op,itemId),op+itemId);city=g.transact(city,op,itemId);gearSteps.push({selector:{kind:'transact',op,itemId},after:hashes(city)});}}
    const yard=g.visitPlace(city,'yard'),drill=take(yard,'hub.yard.drill');
    const enter=opts(drill).find(x=>x.to==='battle'&&!x.disabled);assert(enter);
    const start=g.choose(drill,enter,()=>{throw Error('unexpected drill entry RNG')});
    assert.equal(start.node,'battle');assert.equal(start.battle.kind,'drill');
    const views=[],traces=[],seen=new Set();
    function capture(s,prefix,depth){
      const before=JSON.stringify(s);const state=hashes(s);const key=state.whole;if(seen.has(key))return;seen.add(key);
      const html=g.view(s),marks=[...html.matchAll(/<button class="choice" data-battle="([^"]+)" ([^>]*)>[\s\S]*?<span class="ct">([^<]+)<small class="check">/g)].map(m=>({id:m[1],available:!m[2].includes('disabled'),label:sha(m[3])}));
      assert.deepEqual(marks.map(x=>x.id),commands);assert.equal(JSON.stringify(s),before);
      const row={prefix,state,view:sourceScene(g.getScene(s)),buttons:marks,results:[]};views.push(row);coverage.views++;
      for(const command of [...commands,'not-a-command']){
       const input=JSON.stringify(s);let rng=0;const x=g.battle(s,command,()=>{rng++;return .93});
       assert.equal(JSON.stringify(s),input);assert.equal(rng,0);const changed=JSON.stringify(x)!==input,terminal=changed&&!x.battle;
       if(changed)coverage.branches++;else coverage.blocked++;
       if(command==='art'&&changed)coverage.careerArt++;
       if(terminal){coverage.terminals++;const k=x.path.fights.at(-1).outcome;coverage.terminalKinds[k]=(coverage.terminalKinds[k]||0)+1;}
       let returned=null;if(terminal){const ret=opts(x).find(c=>c.to==='hub'&&!c.disabled);assert(ret);const next=g.choose(x,ret,()=>{throw Error('unexpected report return RNG')});assert.equal(next.node,'hub');returned=hashes(next);}
       row.results.push({command,changed,terminal,rng,after:hashes(x),terminalView:terminal?sourceScene(g.getScene(x)):null,returned});
       if(changed&&!terminal&&depth<2)capture(x,[...prefix,command],depth+1);
      }
    }
    capture(start,[],0);
    // Real source paths cover arts at full energy, ordinary skill wins,
    // observation/defeat and retreat. No fabricated energy or battle state.
    for(const pattern of [['guard','guard','guard','guard','art','skill'],['skill'],['observe'],['attack'],['retreat']]){
      let s=start,list=[],steps=[];
      for(let i=0;i<30&&s.battle;i++){
       let command=pattern[i%pattern.length];let x=g.battle(s,command,()=>{throw Error('unexpected RNG')});
       if(JSON.stringify(x)===JSON.stringify(s)){command='attack';x=g.battle(s,command,()=>{throw Error('unexpected RNG')})}
       assert.notEqual(JSON.stringify(x),JSON.stringify(s));capture(s,list,2);steps.push({command,after:hashes(x)});list=[...list,command];s=x;
      }
      assert(!s.battle,'scripted source route failed to resolve');
      assert.equal(s.node,'report');const ret=opts(s).find(c=>c.to==='hub'&&!c.disabled);assert(ret);const returned=g.choose(s,ret,()=>{throw Error('unexpected report return RNG')});traces.push({steps,ending:s.path.fights.at(-1).outcome,returned:hashes(returned)});
    }
    coverage.starts++;cases.push({careerId:c.choiceId,motiveId:motive,mode,items,gearSteps,registered:hashes(registered),yard:hashes(yard),drill:hashes(drill),initial:hashes(start),views,traces});
   }
 }
 assert.equal(coverage.starts,24);assert(coverage.careerArt>0&&coverage.terminals>0);
 fs.writeFileSync(out,JSON.stringify({format:'venus-g2-geared-drill-source-parity',schemaVersion:1,source:{gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json'))},prologue,coverage,cases})+'\n');
 console.log('PASS actual JS original geared ordinary drill hash-only proof',JSON.stringify(coverage));
 }finally{global.fetch=original;virtual.clear()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
