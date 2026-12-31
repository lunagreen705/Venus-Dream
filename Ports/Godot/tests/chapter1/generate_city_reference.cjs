'use strict';
// Evidence generator. Real built P2a game in-memory adapter, no fixture-created outcomes.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]),output=path.resolve(process.argv[3]);
const {loadApp}=require(path.join(root,'Source/test335.cjs'));
const {api,actions}=require(path.join(root,'Source/test372.cjs'));
const snap=require(path.join(root,'App/venus.json'));
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const copy=x=>structuredClone(x);
function labels(cs){
 const counts=new Map();
 return cs.map(c=>{
  let selector;
  if(typeof c.choiceId==='string')selector={kind:'choice',choiceId:c.choiceId};
  else{
   const key=c.key??null,t=JSON.stringify([key,c.to]),occurrence=counts.get(t)||0;
   counts.set(t,occurrence+1);selector={kind:'dynamic',key,to:c.to,occurrence};
  }
  const source=Object.fromEntries(Object.entries(c).filter(([k,v])=>v!==undefined));
  return {selector,label:c.text,to:c.to,hint:c.hint??'',source}
 });
}
async function run(){
 const g=await loadApp('game',api+',agenda,warnings,headlines,eventChanges,syncClock,district,patrol,places,hours,schedule,short337,canTrade,canDream,transact,inviteReason');
 const u=actions(g),states=[],transitions=[],labelsSeen=new Set(),dynamicSeen=new Set(),placeNames=new Set();
 const pick=(s,selector,roll=.99)=>{
  const opts=g.getScene(s).choices;
  const chosen=typeof selector==='number'?opts[selector-1]:typeof selector==='function'?opts.find(selector):opts.find(c=>c.to===selector||c.choiceId===selector);
  assert(chosen&& !chosen.disabled,[s.node,selector,...opts.map(c=>c.to)].join(' '));
  const before=copy(s),next=g.choose(s,chosen,()=>roll);
  transitions.push({label:before.node+' -> '+next.node,before,after:copy(next),news:g.eventChanges(before,next)});
  return next
 };
 const step=(s,...xs)=>xs.reduce((v,k)=>pick(v,k),s);
 const go=(s,place,...xs)=>step(g.visitPlace(copy(s),place),...xs);
 const wait=(s,n)=>{s=copy(s);while(s.actions<n)s=step(s,'pause',1);return s};
 const join=(s,id)=>{assert.equal(g.inviteReason(s,id),'');let x=g.rearrange(s,id,'join');assert(x.life.team.includes(id));return x};
 const add=(name,s,expand=false)=>{
  assert.equal(s.node,'hub',name);const until=expand?6:s.actions;
  for(let a=s.actions;a<=until;a++){
   const x=wait(s,a),before=copy(x),views=[],visits=[];
   for(const id of Object.keys(g.places).concat('unrecognized_district')){
    const moved=g.visitPlace(copy(before),id),allowed=before.actions<6&&Object.hasOwn(g.places,id);
    visits.push({id,allowed,expected:copy(moved)});
    if(!allowed&&id!==before.place)continue;
    if(!Object.hasOwn(g.places,id))continue;
    const q=copy(moved),view=g.getScene(q),opts=labels(view.choices),district=g.district(q,q.place);
    opts.forEach(c=>{labelsSeen.add(c.selector.choiceId??JSON.stringify(c.selector));if(c.selector.kind==='dynamic')dynamicSeen.add(c.label)});
    placeNames.add(q.place);
    views.push({id,state:copy(moved),title:view.title,speaker:view.speaker,text:view.text,actorIds:view.cast,note:district.note,options:opts})
   }
   const projection=g.syncClock(copy(before));
   const html=g.schedule(copy(before),x=>'@'+Buffer.from(String(x),'utf8').toString('base64')+'@');
   const matches=[...html.matchAll(/<div class="history watch [^"]*"><span>([^<]*)<\/span><div>([^<]*)(?:<small>@([A-Za-z0-9+/=]*)@<\/small>)?<\/div><\/div>/g)];
   assert.equal(matches.length,g.hours.length);
   const watches=matches.map((m,i)=>({watch:i,label:g.hours[i],mark:m[1].slice(g.hours[i].length).trim(),step:m[2],actionText:m[3]===undefined?null:Buffer.from(m[3],'base64').toString('utf8')}));
   states.push({label:name+' at '+a,state:before,clock:projection,schedule:{events:g.agenda(copy(before)),warnings:g.warnings(copy(before)),headline:g.headlines(copy(before)),patrol:g.patrol(copy(before)),shortAvailable:g.short337(copy(before)),watches},visits,views});
  }
 };
 // Real production entry, no sample state.
 let start=g.base();start.node=snap.content.systems.entry;
 while(start.node!=='guild')start=pick(start,1);
 for(let job=1;job<=7;job++)add('registration job '+job,step(copy(start),job,1),job===1||job===7);
 const ordinary=copy(u.hub);
 for(const [name,state] of Object.entries({saved:u.saved,kept:u.kept,given:u.given,named:u.named,lost:u.lost,signed:u.signed,drawer:u.drawer}))if(state.node==='hub')add(name,state,true);
 const refuse=go(ordinary,'temple','ink:lamp',1,2);
 add('palm gate',wait(refuse,4),true);
 const accept=go(ordinary,'temple','ink:lamp',1,1);
 add('milo vow',accept,true);
 const acceptedPort=join(go(accept,'z2_port'),'lorin');
 add('lorin party',acceptedPort,true);
 const untaken=g.transact(acceptedPort,'buy','z2_tea');
 add('tea offered',untaken);
 const warmed=pick(untaken,c=>c.giveTea);
 add('tea consumed',warmed);
 const ferry=go(warmed,'market','ferry',2,1);
 add('boat echo available',ferry,true);
 add('boat asked',step(ferry,'boat336',1));
 const kitchen=go(accept,'temple','kitchen',1);
 const bread=go(wait(kitchen,3),'inn','ink:night','ink:bread',1,'ink:quiet');
 add('milo shared',pick(bread,2),true);
 const av=go(ordinary,'inn','vera',1,2);
 const hidden=step(wait(av,2),'visit_vera',2);
 add('ash gate',hidden,true);
 add('ash seen',step(hidden,'ash336',1));
 const market=go(wait(ordinary,1),'market');
 const markettip=pick(market,c=>c.flags&&c.flags.marketTip337);
 add('market tip consumed short action',markettip,true);
 const justice=go(wait(go(ordinary,'yard','elin',1,1),2),'yard','visit_elin',1);
 const escort=join(justice,'elin');
 const truce=step(escort,'orders',1);
 add('truce',truce,true);
 // Each community is reached by an actual hub entry and choice.
 for(const [place,ids] of Object.entries({guild:['dwarf','made'],yard:['human','beast'],inn:['dragon','fae'],market:['sea','blood'],library:['elf','giant'],temple:['dead'],gate:['demon','gob']}))for(const id of ids)for(const side of [1,2]){
  const caseResult=go(ordinary,place,'case_'+id,side);
  add('community '+id+' side '+side,caseResult);
 }
 // Legitimate departure and time events for the pure event_changes contract.
 step(wait(ordinary,6),'depart',1);
 step(truce,'depart',1);
 let viewCount=states.reduce((n,x)=>n+x.views.length,0);
 assert.equal(placeNames.size,8);
 // Malformed-state clock repair cases are projection-only, not claimed reachable gameplay.
 const clockCases=[{actions:-2,place:'unknown-test',news:null},{actions:12,place:'library',news:[]},{actions:1.5,place:'unknown-test',news:'malformed'},{actions:3,place:'inn',news:[]}].map(over=>{
  const state={...copy(ordinary),...over};return {state,expected:g.syncClock(copy(state))}
 });
 const result={format:'venus-g2-city-js-reference',schemaVersion:1,source:{gameSha256:sha(path.join(root,'App/game.html')),snapshotSha256:sha(path.join(root,'App/venus.json'))},coverage:{states:states.length,views:viewCount,distinctSelectors:labelsSeen.size,dynamicLabels:[...dynamicSeen],places:[...placeNames],transitions:transitions.length},places:g.places,states,transitions,clockCases};
 fs.writeFileSync(output,JSON.stringify(result)+'\n');
 console.log('PASS actual JS generated hub city reference',JSON.stringify(result.coverage))
}
run().catch(e=>{console.error(e.stack);process.exitCode=1});
