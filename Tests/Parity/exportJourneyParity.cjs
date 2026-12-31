'use strict';
// G2/G3 JS oracle. Builds evidence from actual game choices, not a seeded
// world graph or captured player save. Does not implement or test Godot.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const assert=require('node:assert/strict');
const ID=/^[A-Za-z0-9_.:/-]+$/;
const RNG=0.93;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function id(x){assert.equal(typeof x,'string');assert(ID.test(x),'Not a stable ID: '+x);return x}
// Reject narrative prose and nonfinite values rather than embedding them in an
// exported fixture. All object groups below are explicitly whitelisted.
function safe(x,where){
 if(x===null||typeof x==='boolean')return x;
 if(typeof x==='number'){assert(Number.isSafeInteger(x),where+' non-integer');return x}
 if(typeof x==='string'){assert(ID.test(x),where+' not an identifier: '+x);return x}
 if(Array.isArray(x))return x.map((v,i)=>safe(v,where+'.'+i));
 assert(x&&typeof x==='object',where+' unsupported value');
 return Object.fromEntries(Object.keys(x).sort().map(k=>[id(k),safe(x[k],where+'.'+k)]));
}
function fields(o,keys){
 return Object.fromEntries(keys.split(' ').filter(k=>Object.hasOwn(o||{},k)).map(k=>[k,safe(o[k],k)]))
}
function projection(s,g){
 const career=g.bookData.careers.find(j=>j.name===s.job);
 assert(career||!s.flags.registered,'Unknown registered career');
 const f=s.arc?.fight;
 const companionStates=Object.fromEntries(Object.entries(s.PartyAndCast.companions).sort().map(([k,v])=>[
  id(k),{...fields(v,'tier in_party journey'),left:v.left!=null}
 ]));
 // Expected five fate passages are never copied. Hash ordered code->text
 // pairs so an independent runtime can still verify it chooses the same fate.
 const endingFates=Object.entries(s.PartyAndCast.endings||{}).sort(([a],[b])=>a.localeCompare(b));
 const fateHash=endingFates.length?sha(Buffer.from(JSON.stringify(endingFates),'utf8')):null;
 return {
  clock:{...fields(s,'version rulesVersion actions day slot place'),...fields(s.Arc1_Meta,'part difficulty ending_id')},
  hero:{...fields(s,'gold hp maxhp sp maxsp energy337 attr hidden trait relation flags'),careerId:career?id(career.id):null},
  party:{team:safe(s.life.team,'team'),departed:Object.keys(s.life.left).sort().map(id),companions:companionStates,
   ...fields(s.PartyAndCast,'antagonists carry_flags')},
  world:fields(s.WorldState,'encounters difficulty shortUsed short_slot_left truce_signed library_sealed milo_guarded soup_delivered north_throne_rumor venus_detachment_stage part2_settled cult_devotion journey'),
  knowledge:fields(s.Knowledge,'seen_painting_hand read_drawer_original known_lime_marks saved_last_page vera_coin_owned private_prayer_kept flags linked_proofs venus_whisper_heard ch1_ending tiers cards seal_source blank_note cold_wax trial_sources trial_record trial_links trial_draft wax_734 scarlet_message'),
  inventory:{...fields(s.pack,'bag worn bought'),...fields(s.ItemLedger,'black_rye_bread squid_ink ginger_tea daily_trade_bought field_items field_marks letter_734_source letter_734_use northern_roster blood_pact_442 letter_734 vista_bonds vista_letter levy_paid')},
  consent:fields(s.VenusState,'venus_detachment_stage venus_consent consent_sources ch1_ending ext_flags journey_sources consent_breakdown'),
  arc:s.arc?fields(s.arc,'id part season stage args work quests chores rewards stress exhibits allies score round pair trialRecord secret734 proofSources main short tax tasks flipped fates checked spot rumor pledge day corpses cover tags letter letterFrom letterUse roster final cache barter crisis kingFate pact'):null,
  encounter:f?fields(f,'n next life full turn energy meds will shield runes warmth hp poise max cap easy line ward status sealed mark fear bleed called dust melted exposed clockStruck hearthLit feigned counter silence'):null,
  outcome:{...fields(s.Arc2_WorldSeed,'eligible world_state_tag active_crises companion_fronts'),fateIds:endingFates.map(([k])=>id(k)),fateHash}
 }
}
function selector(c){
 // Dynamic menus sometimes have no choiceId (notably the hub red notice,
 // and encounter key commands). Preserve actual selector type and report
 // the gap: a runtime target is not a newly invented permanent choice ID.
 if(c.choiceId!==undefined&&c.choiceId!==null)return {kind:'choiceId',id:id(c.choiceId)};
 if(c.key!==undefined&&c.key!==null)return {kind:'key',id:id(c.key)};
 if(c.to!==undefined&&c.to!==null)return {kind:'to',id:id(c.to)};
 throw Error('Choice without stable runtime selector');
}
function moment(s,g){
 assert(!s.arc?.sample,'Seeded developer sample is not a fresh run');
 const sc=g.getScene(s),available=sc.choices.map(c=>({selector:selector(c),commandKey:c.key==null?null:id(c.key),target:c.to==null?null:id(c.to),enabled:!c.disabled}));
 assert.equal(new Set(available.map(c=>JSON.stringify(c.selector))).size,available.length,'Duplicate menu selectors at '+s.node);
 const scene={node:id(s.node),journeyKey:sc.journeyKey==null?null:id(sc.journeyKey),arcNode:s.arc?id(s.arc.id):null,encounterId:s.arc?.fight?.n??null};
 return {scene,available,observations:{lastGrainEcho:sc.text.includes('「這回你還想數完嗎？」')},state:projection(s,g)}
}
function changed(before,after){
 assert.deepEqual(Object.keys(before),Object.keys(after));
 return Object.fromEntries(Object.keys(after).filter(k=>!same(before[k],after[k])).map(k=>[k,after[k]]))
}
const OPEN=['fire337.01','bowl337.01','spoon337.01','dream1.01','dream2.03','past1.01'];
const TAIL=['past3.03','wake.03','guild.01','guild2.01'];
const LEAVE=['hub.03','depart.01','road.01','altar.04'];
const CH1_END=['bargain.01','resolve.01','return.01','pennyDesk.02','after.01','lastDream.01'];
const YEAR='work family day day feast work family day day feast work family day day feast work family';
function trace(g,positive){
 let s=g.vStart(),last=moment(s,g);assert.equal(s.node,'fire337');
 const initial=last,steps=[];
 function record(action,next,rngCalls){
  assert(next!==s,'Action did not advance: '+JSON.stringify(action));
  const after=moment(next,g),stateChanges=changed(last.state,after.state);
  steps.push({action,rngCalls,after:{scene:after.scene,available:after.available,observations:after.observations,stateChanges}});
  s=next;last=after;
 }
 function choose(kind,value){
  const candidates=g.getScene(s).choices.filter(c=>c[kind]===value);
  assert.equal(candidates.length,1,JSON.stringify({scene:last.scene,kind,value}));
  const c=candidates[0];assert(!c.disabled,'Disabled choice');
  const action={kind:'choose',selector:selector(c)};
  let calls=0;
  const next=g.choose(s,c,()=>{calls++;return RNG});
  record(action,next,calls)
 }
 const choices=ids=>ids.forEach(x=>choose('choiceId',x));
 const keys=(line)=>line.split(' ').forEach(x=>choose('key',x));
 const fight=()=>{
  for(let i=0;s.arc.fight&&i<80;i++){
   const opts=g.getScene(s).choices;
   // Same deterministic combat policy used by existing test372 helpers.
   const k=['mercy','free','rune','burst','art','guard'].find(k=>opts.some(c=>!c.disabled&&c.key===k));
   assert(k&&s.arc.fight.life>0,'No safe next existing test action');choose('key',k)
  }
  assert(!s.arc.fight,'Encounter did not finish')
 };
 choices([...OPEN,positive?'past2.03':'past2.02',...TAIL]);
 assert.equal(s.node,'hub');
 if(positive){
  record({kind:'visitPlace',placeId:'library'},g.visitPlace(s,'library'),0);
  choices(['hub.library.philo','philo.01','philo2.01','hub.library.folio','folio.01']);
 }
 choices(LEAVE);
 if(positive)choices(['bargain.interlude5','lime336.01']);
 choices(CH1_END);
 assert.equal(s.node,'end');assert.equal(s.VenusState.ch1_ending,'invite');assert(g.arcReady(s));
 assert.equal(!!s.flags.lastGrain,positive);assert.equal(!!s.flags.seen_lastGrain,positive);
 record({kind:'beginArc'},g.beginArc(s),0);
 assert.equal(s.arc.id,'out');
 choose('choiceId','p2.out/cart');keys(YEAR.slice('work '.length));
 keys((positive?'neighbor day day feast barter':'day day feast ledger')+' sea call capital wedding sword');
 // These two concrete runs do not earn the signed-name rescue.
 assert(!g.getScene(s).choices.some(c=>c.key==='apple'));
 keys('mirror prepare');
 assert.deepEqual(s.arc.proofSources,positive?[null,'bellWall','page',null,null,'neighbor']:Array(6).fill(null));
 if(positive){
  keys('prayer clay box trial');
  assert.deepEqual(s.arc.exhibits,Array(6).fill(true));
  keys('proof0 proof1 submit proof2 proof3 submit proof4 proof5 submit');
 }else{
  assert.deepEqual(s.arc.exhibits,Array(6).fill(false));
  keys('trial pass pass pass');
 }
 assert.equal(s.arc.id,'breakout');
 assert.equal(s.arc.score,positive?6:-4);assert.equal(s.arc.flipped,positive);
 assert.deepEqual(s.arc.trialRecord.map(r=>r.result),Array(3).fill(positive?'accepted':'blank'));
 keys('squad');fight();
 keys('check rain king deal regent mediate safe safe safe letter horse gate giant');fight();
 keys('hearth');assert.equal(last.observations.lastGrainEcho,positive);
 keys('answer open '+(positive?'return':'replace'));
 const end=positive?'salvation':'sacrifice';
 assert.equal(s.arc.final,end);assert.equal(s.Arc1_Meta.ending_id,end);
 assert.equal(s.Arc2_WorldSeed.eligible,positive);
 assert.equal(last.state.outcome.fateIds.length,5);
 assert.equal([initial,...steps.map(r=>r.after)].filter(r=>r.observations.lastGrainEcho).length,positive?1:0);
 return {id:positive?'full_proof_salvation':'missing_proof_sacrifice',origin:'fresh-run',
  initial,steps,outcome:{endingId:end,score:s.arc.score,flipped:s.arc.flipped,inheritanceEligible:s.Arc2_WorldSeed.eligible}}
}
function audit(traces){
 const scenes=new Set(),selectors=new Set(),fallbacks=new Set();let steps=0,rngCalls=0;
 for(const t of traces){
  assert.equal(t.initial.scene.node,'fire337');assert.equal(t.origin,'fresh-run');
  let frame=t.initial,state=frame.state;
  const check=r=>{
   const scene=r.scene,context=scene.journeyKey||scene.arcNode||scene.node;
   scenes.add(scene.encounterId===null?context:'encounter:'+scene.encounterId);
   for(const {selector:s} of r.available){
    selectors.add(s.kind+':'+s.id);if(s.kind!=='choiceId')fallbacks.add(context+'|'+s.kind+':'+s.id)
   }
  };check(frame);
  for(const step of t.steps){
   steps++;rngCalls+=step.rngCalls;
   if(step.action.kind==='choose')assert(frame.available.some(x=>x.enabled&&same(x.selector,step.action.selector)),'Trace selected a missing/disabled choice');
   assert(Object.keys(step.after.stateChanges).every(k=>Object.hasOwn(state,k)));
   state={...state,...step.after.stateChanges};frame=step.after;check(frame)
  }
  assert.equal(state.arc.final,t.outcome.endingId);
  assert.equal(state.arc.score,t.outcome.score);
 }
 return {traces:traces.length,steps,rngCalls,scenes:[...scenes].sort(),selectors:[...selectors].sort(),fallbackSelectors:[...fallbacks].sort()}
}
async function generate(repo,referenceLabel){
 const root=path.resolve(repo);id(referenceLabel);assert(referenceLabel.length<=120);
 const read=p=>fs.readFileSync(path.join(root,p));
 const game=read('App/game.html'),rawSnapshot=read('App/venus.json'),project=read('Project/project.json');
 const snapshot=JSON.parse(rawSnapshot),projectData=JSON.parse(project.toString('utf8').replace(/^\uFEFF/,''));
 assert.equal(snapshot.format,'venus-dream');assert.equal(snapshot.schemaVersion,1);assert.equal(snapshot.version,'3.7.5');
 assert.deepEqual(snapshot.project,projectData);
 // Reuse G0's safe read adapter and source-fingerprint semantics.
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 const {api}=require(path.join(root,'Source/test372.cjs'));
 virtual.clear();const containers=safeSaveFiles().map(n=>'Project/'+n);
 for(const n of containers)virtual.set(n,'{}');
 const originalFetch=global.fetch;
 global.fetch=async(file,options)=>{
  const name=String(file);
  if(name.startsWith('Project/')&&name!=='Project/project.json')
   assert(containers.includes(name)&&virtual.has(name),'Blocked Project read: '+name);
  return originalFetch(file,options)
 };
 try{
  const g=await loadApp('game',api+',bookData');
  assert.deepEqual(g.content360,snapshot.content);assert.deepEqual(g.bookData,snapshot.project);
  const traces=[trace(g,true),trace(g,false)],coverage=audit(traces);
  assert.deepEqual(g.bookData,snapshot.project,'Fixture generation changed saved project');
  return {
   format:'venus-parity-journey-traces',schemaVersion:1,
   source:{referenceLabel,gameVersion:snapshot.version,projectId:id(snapshot.project.id),snapshotSchemaVersion:1,
    gameSha256:sha(game),snapshotSha256:sha(rawSnapshot),projectSha256:sha(project)},
   contract:{startNode:'fire337',rngConstant:RNG,projectionEncoding:'replace-top-level-groups',onlyFreshRuns:true,
    fallbackSelectorNote:'runtime-key-or-target-not-permanent-id',fateHashEncoding:'sha256-json-utf8-code-text-pairs'},
   coverage,traces
  }
 }finally{global.fetch=originalFetch;virtual.clear()}
}
async function main(args){
 const v={};for(let i=0;i<args.length;i++){
  const key=args[i],val=args[++i];assert(['--repo','--ref','--output','--verify'].includes(key)&&val&&!val.startsWith('--')&&!Object.hasOwn(v,key),'Usage: node Tests/Parity/exportJourneyParity.cjs --repo PATH --ref ID [--output NEW_FILE | --verify FILE]');
  v[key]=val
 }
 assert(!(v['--output']&&v['--verify']));
 const existing=v['--verify']?JSON.parse(fs.readFileSync(v['--verify'],'utf8')):null;
 const fixture=await generate(v['--repo']||path.join(__dirname,'../..'),v['--ref']||existing?.source.referenceLabel||'local-generated');
 const text=JSON.stringify(fixture)+'\n';
 if(existing){assert.deepEqual(fixture,existing,'Fixture differs from actual JS artifact');console.error('PASS exact fixture replay and source fingerprints');return}
 if(v['--output']){fs.writeFileSync(path.resolve(v['--output']),text,{flag:'wx'});console.error('Exported '+fixture.coverage.steps+' steps in '+fixture.coverage.traces+' fresh runs')}
 else process.stdout.write(text)
}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error(e.stack);process.exitCode=1});
module.exports={generate,audit,projection};
