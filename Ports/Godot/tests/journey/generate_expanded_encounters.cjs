'use strict';
// True JS source oracles: nine original bosses from the existing test3743
// actual choice route. This is NOT editor seed or native route integration.
// Temporary fixture contains source-visited simulated states for isolated
// combat proof; no state or fixture hash is used in runtime.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const clone=x=>JSON.parse(JSON.stringify(x));
const canon=x=>Array.isArray(x)?'['+x.map(canon).join(',')+']':x!==null&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}':JSON.stringify(x);
const digest=x=>sha(canon(clone(x))),groups=s=>Object.fromEntries(Object.entries(clone(s)).map(([k,v])=>[k,digest(v)]));
function sourceView(g,s){const b=s.arc.fight,sc=g.getScene(s);return digest({node:s.arc.id,title:sc.title,speaker:sc.speaker,text:sc.text,note:s.arc.note,face:sc.face,art:sc.art,actorIds:sc.cast,options:sc.choices.map(c=>({selector:{kind:'encounter-key',key:c.key,encounterId:b.n,turn:b.turn},label:c.text,hint:c.hint||'',warning:c.warning375||'',available:!c.disabled}))})}
async function generate(repo,profileOnly=false){
 const root=path.resolve(repo),read=p=>fs.readFileSync(path.join(root,p)),snapshot=JSON.parse(read('App/venus.json'));
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 const {api,actions,routes}=require(path.join(root,'Source/test372.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(f=>'Project/'+f);for(const n of allowed)virtual.set(n,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
  const g=await loadApp('game',api+',difficulty337,bookData,transact');
  assert.deepEqual(g.content360,snapshot.content);assert.deepEqual(g.bookData,snapshot.project);
  const u=actions(g),{sc,keys,pick,step,walk,go,hub,fight}=u;
  const {depart}=routes(g,u);
  const inputs=[];
  function win(x,n){assert.equal(x.arc.fight?.n,n);inputs.push({n,s:clone(x)});return fight(x)}
  // These are actual choices from the shipped game, as exercised by
  // Source/test3743.cjs, not constructed arbitrary encounter stats.
  const art=go(go(hub,'inn','vera',1,1),'market','merchant',2,1);
  const wit=g.link337(step(art,'depart',1,'altar','portraitSketch',1),'time_rift');
  const awake=step(wit,1,1,1,2,1,'醒來的人');
  const winter=walk(g.beginArc(awake),'work cult tale0 second');
  const summer=walk(win(winter,1),'tale1 second feast work cult day day feast work cult command tale5 first');
  const kiln=win(summer,2),doll=walk(kiln,'doll strike');
  const trial=walk(win(doll,3),'day feast work craft edge neighbor day day feast barter sea call capital wedding sword mirror prepare prayer lime clay trial pass pass pass squad');
  const duel=walk(win(trial,4),'check duel');
  const hard=walk(win(duel,5),'force deal refuse betray rush rush rush palace cellar kingFight');
  const horse=walk(win(hard,6),'private charge');
  const giant=pick(win(horse,7),'giant');
  const control=walk(win(giant,8),'listen absolve bind control');
  assert.equal(control.arc.id,'control');
  // A true consent-rich path from test3743 reaches the ninth boss.
  // Ninth boss is instead reached with actual source work/mediation path
  // from the already generated control state where the player returns to
  // the choice scene; source permits throne independent of consent.
  const throne=pick(pick(control,'choice'),'throne');
  win(throne,9);
  assert.equal(inputs.length,9);
  // Actual choice-rich consent path from test3743; exercise the genuine
  // warmth/required true-damage and late erase pattern at the ninth boss.
  const reg=step(g.base(),1,3,1,1,1,3,1,2);
  const keep=go(g.transact(reg,'buy','bread'),'temple','ink:lamp',1,1);
  const quiet=go(keep,'inn','ink:night','ink:bread',1,'ink:quiet');
  const end=step(quiet,2,'depart',1,'altar','bargain',4,1,3,2,1,1,1);
  let year=g.beginArc(end);
  year=walk(year,'work family want neighbor tale0 first tale1 first feast work family tale2 first tale3 first feast work family neighbor tale4 first tale5 second feast work family neighbor tale6 first tale7 first feast cache sea call');
  const prep=walk(year,'capital wedding sword mirror prepare');
  const toNorth=walk(fight(pick(walk(prep,'trial pass pass pass'),'squad')),'check rain king deal regent');
  const core=walk(toNorth,'mediate safe safe safe letter horse gate giant');
  const choice=walk(fight(core),'hearth answer open');
  assert.equal(choice.VenusState.venus_consent,6);win(pick(choice,'throne'),9);
  // Same vStart through all actual G2 and successful +6 hearing that the
  // native Salvation route proved. Test additional late source branch
  // choices rather than transplanting encounter statistics.
  let source=g.vStart();
  for(const id of ['fire337.01','bowl337.01','spoon337.01','dream1.01','dream2.01','past1.01','past2.01','past3.01','wake.01','guild.01','guild2.01'])source=pick(source,id);
  for(const action of [{place:'temple'},'hub.temple.lucien','lucien.01','lucien2.01',{place:'yard'},'hub.yard.elin','elin.01','elin2.01',{place:'temple'},'hub.visit_lucien','visit_lucien.01',{place:'yard'},'hub.yard.orders','orders.02','hub.03','depart.02','hub.03','depart.01','road.01','altar.06','symbol.01','bargain.01','resolve.01','return.02','pennyDesk.02','after.01','lastDream.02']){
   source=typeof action==='object'?g.visitPlace(source,action.place):pick(source,action)
  }
  assert(g.arcReady(source));source=g.beginArc(source);
  source=walk(source,'p2.out/cart family day day feast work family day day feast work family day day feast work family neighbor day day feast barter sea call capital wedding sword');
  if(keys(source).includes('apple'))source=pick(source,'apple');
  source=walk(source,'mirror prepare');if(!source.arc.exhibits[0])source=pick(source,'prayer');
  for(const k of ['lime','clay','box','marrow'])if(keys(source).includes(k))source=pick(source,k);
  assert.deepEqual(source.arc.exhibits,Array(6).fill(true));
  source=walk(source,'trial proof0 proof1 submit proof2 proof3 submit proof4 proof5 submit');assert.equal(source.arc.score,6);
  const jointWax=win(pick(source,'squad'),4),jointDuel=pick(pick(jointWax,'check'),'duel');
  const jointKing=walk(win(jointDuel,5),'king deal regent mediate safe safe safe cellar kingFight');
  const jointHorse=walk(win(jointKing,6),'horse charge');
  const jointGiant=pick(win(jointHorse,7),'giant');
  const jointChoice=walk(win(jointGiant,8),'hearth answer open');
  win(pick(jointChoice,'throne'),9);
  assert.equal(inputs.length,16);

  if(profileOnly){for(const {n,s} of inputs) console.log(JSON.stringify({n,node:s.arc.id,part:s.arc.part,job:s.job,attrs:s.attr,maxhp:s.maxhp,hp:s.hp,mode:s.WorldState.difficulty,team:s.life.team,cargo:s.arc.cargo,stress:s.arc.stress,edge:s.arc.edge,armor:s.arc.armor,allies:s.arc.allies,rewards:s.arc.rewards,tags:s.arc.tags,pact:s.arc.pact,consent:s.VenusState.venus_consent,bag:s.pack.bag,worn:s.pack.worn}));return}
  // One actual source-generated unique state and all current legal source
  // choices, using explicit fixed RNG values. Each branch is independently
  // advanced on the source clone; fixture contains only simulated states.
  const records=[],visited=new Set(),coverage={bosses:[],states:0,commands:0,draws:0,terminal:0,retry:0,storyStates:0,ironStates:0};
  function advance(s,c,random){
   let calls=[];const next=g.choose(s,c,()=>{calls.push(random);return random});
   assert.notEqual(next,s,'Source choice did not advance');const b=s.arc.fight;
   return {selector:{kind:'encounter-key',key:c.key,encounterId:b.n,turn:b.turn},rngValues:calls,afterGroups:groups(next),afterSha:digest(next),terminal:!next.arc.fight,next};
  }
  function probe(s){
   const signature=digest(s);if(visited.has(signature))return;visited.add(signature);
   const b=s.arc.fight;if(!b)return;
   const commands=[];for(const c of g.getScene(s).choices.filter(c=>!c.disabled)){
    const variant=[.93,.05].map(value=>advance(s,c,value));
    // Keep both true source RNG branches only if distinct/called.
    for(const v of variant.filter((v,i)=>i===0||v.rngValues.length&&digest(v.next)!==digest(variant[0].next))){
     const {next,...row}=v;commands.push(row);coverage.commands++;coverage.draws+=v.rngValues.length;if(v.terminal)coverage.terminal++;if(c.key==='retry')coverage.retry++;
    }
   }
   records.push({n:b.n,input:clone(s),inputSha:signature,viewSha:sourceView(g,s),commands});coverage.states++;coverage[b.easy?'storyStates':'ironStates']++;
  }
  for(const {n,s} of inputs){
   coverage.bosses.push(n);
   for(const initial of [s,g.difficulty337(s,'story')]){
    for(const [name,policy] of Object.entries({win:['mercy','free','rune','burst','art','guard'],cut:['free','cut','guard'],healing:['free','heal','clean','guard','cut','art']})){
     let state=initial;
     for(let i=0;i<(name==='win'?80:12)&&state.arc.fight;i++){
      probe(state);
      const options=g.getScene(state).choices;
      if(!state.arc.fight.life){const retry=options.find(c=>c.key==='retry');if(retry){state=advance(state,retry,.93).next;probe(state)}break}
      const choice=policy.map(k=>options.find(c=>c.key===k&&!c.disabled)).find(Boolean);if(!choice)break;
      state=advance(state,choice,name==='cut'?.05:.93).next;
     }
    }
   }
  }
  return {format:'venus-g3-expanded-encounters',schemaVersion:1,source:{snapshotSha256:sha(read('App/venus.json')),gameSha256:sha(read('App/game.html')),projectSha256:sha(read('Project/project.json'))},entry:inputs.map(({n,s})=>({n,initial:s,initialSha:digest(s)})),records,coverage};
 }finally{global.fetch=original;virtual.clear()}
}
if(require.main===module){const [repo,target]=process.argv.slice(2);assert(repo&&target);if(target==='--profiles')generate(repo,true).catch(e=>{console.error(e.message);process.exitCode=1});else{const root=path.resolve(repo),out=path.resolve(target);assert(!out.startsWith(root+path.sep));generate(root).then(x=>{fs.writeFileSync(out,JSON.stringify(x)+'\n',{flag:'wx'});console.log('PASS actual source expanded combat oracle '+JSON.stringify(x.coverage)+' (private temporary only)')}).catch(e=>{console.error(e.message);process.exitCode=1})}}
module.exports={generate};
