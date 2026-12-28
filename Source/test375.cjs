'use strict';
// Exercise packaged code. Only the test adapter's memory holds projects and saves.
const {assert,loadApp}=require('./test335.cjs');
const {api,actions,routes}=require('./test372.cjs');
const {portable360}=require('./portable360.js');
function verify(g,where){
 const u=actions(g),{sc,keys,opts,load,walk,pick,hub,saved,fight}=u;
 const {full,allYes,checked,basic,depart,north,carried}=routes(g,u);
 const spec=g.content360.journeyWriting;
 assert.equal(spec.nodes.length,103);
 assert.equal(spec.nodes.reduce((n,s)=>n+s.choices.length,0),181);
 for(const def of spec.nodes){
  const x=g.vStart({mode:'journey'+def.part,scene375:def.id,at:0,job:'戰士',gold:18});
  assert(x.arc.sample);
  const s=sc(x);
  assert.equal(s.journeyKey,def.id);
  assert.equal(new Set(s.choices.map(c=>c.choiceId)).size,s.choices.length);
  if(['story','tale'].includes(def.mode))for(const c of s.choices){
   if(c.key!=='field372')assert(def.choices.includes(c.choiceId.split('/')[1]),c.choiceId)
  }
  assert(g.view(x).length>100);
 }
 const out=depart(saved,true),first=walk(out,'work family day');
 assert(!out.arc.sample);
 assert.deepEqual(opts(out).map(c=>c.choiceId),['p2.out/cart','p2.out/escort']);
 assert.match(opts(first).find(c=>c.key==='day').warning375,/尋父/);
 assert.equal(sc(walk(first,'tale1')).journeyKey,'p2.tale.father.late');
 const summer=walk(first,'day feast work family day day feast work');
 assert.match(opts(summer).find(c=>c.key==='family').hint,/封倉/);
 assert.equal(sc(pick(summer,'family')).journeyKey,'p2.village.summer');
 const linkedOrder=g.link337(u.go(u.drawer,'yard','elin',1,1),'order_forgery');
 const filed=depart(linkedOrder);
 assert.match(g.arcJournal(filed),/軍令篡改鐵證/);
 assert.deepEqual(filed.Knowledge.trial_links,[]);
 assert(!g.arcJournal(out).includes('軍令篡改鐵證'));
 const empty=pick(basic,'trial'),sealed=g.view(empty);
 assert.equal((sealed.match(/未收錄的證物/g)||[]).length,6);
 for(const name of g.content360.journey.exhibits)assert(!sealed.includes(name));
 assert(opts(basic).find(c=>c.key==='trial').warning375);
 assert.match(g.view(carried),/手記已收錄/);
 assert.match(g.arcJournal(full),/data-book375/);assert.match(g.view(full),/data-portrait343/);
 const ink=g.vStart({mode:'journey3',scene375:'p3.trial.prayer',job:'戰士',gold:18,fieldKit:'inkstone',at:0});
 assert.match(g.view(ink),/board375 ink375/);
 const partial=load(pick(full,'proof1'));
 assert.deepEqual(partial.Knowledge.trial_draft,['lime']);
 assert(!keys(partial).includes('submit'));
 assert(opts(partial).find(c=>c.key==='pass').warning375);
 const linked=load(pick(partial,'proof0'));
 assert.deepEqual(linked.Knowledge.trial_links,[]);
 assert.deepEqual(keys(linked),['proof0','proof1','submit']);
 assert.match(g.view(linked),/data-proof-number="8"/);
 const taken=opts(linked).find(c=>c.key==='submit');
 const changed=walk(linked,'proof1 proof2');
 assert.deepEqual(g.choose(changed,taken),changed);
 assert.deepEqual(pick(changed,'proof2').Knowledge.trial_draft,['forehead']);
 const mismatch=pick(changed,'submit');
 assert.match(g.view(mismatch),/最高 \+3/);
 assert.deepEqual(mismatch.Knowledge.trial_links,[]);
 const two=pick(linked,'submit');
 assert.equal(two.arc.score,-1);assert.equal(pick(two,'proof3').arc.note,two.arc.note);
 assert.deepEqual(two.Knowledge.trial_links,[{id:'prayer',proofs:['lime','forehead'],delta:3}]);
 assert.deepEqual(two.Knowledge.trial_draft,[]);
 const fail=walk(mismatch,'proof2 pass pass');
 assert.deepEqual(fail.arc.trialRecord.map(t=>t.result),['mismatch','partial','blank']);
 assert.equal(fail.arc.score,-4);assert(!fail.arc.flipped);
 assert.equal(allYes.arc.score,6);assert(allYes.arc.flipped);
 assert.deepEqual(load(allYes).Knowledge.trial_links.map(t=>t.delta),[3,3,4]);
 assert.match(g.arcJournal(checked),/跨頁對照紀錄/);
 const march=north(pick(checked,'rain'));
 for(const path of ['war rush','aid rush rush']){
  const risk=walk(march,path);
  assert.match(opts(risk).find(c=>c.key==='rush').hint,/立即陷入危機/);
  assert.equal(pick(risk,'rush').arc.id,'crisis')
 }
 const giant=walk(march,'mediate safe safe safe letter press734 horse gate giant');
 const end=walk(fight(giant),'hearth answer open release');
 assert.equal(sc(end).journeyKey,'p4.final.pure_love');
 assert(opts(end).every(c=>c.warning375));
 assert.deepEqual(pick(end,'back3').Knowledge.trial_links,[]);
 assert.deepEqual(pick(end,'back4').Knowledge.trial_links,allYes.Knowledge.trial_links);
 console.log('PASS '+where+' 103 previews, stable keys, calendar, paired proof, trials, travel, ending and rewind')
}
function preview(e,p,mode){
 const html=e.makeGame(p,mode,Object.fromEntries(p.media.assets.map(a=>[a.id,e.mediaPath(a)])));
 const start=html.indexOf('<script>'),end=html.lastIndexOf('})();</script>');
 assert(start>=0&&end>start);
 return new Function('return '+html.slice(start+8,end)+';return {'+api+',testCondition375,read(){return s}}})()')()
}
async function main(){
 const game=await loadApp('game',api);
 verify(game,'desktop');
 global.innerWidth=1280;
 const edKeys='action,editField,check,inspect375,makeGame,mediaPath,saveProject,mergeData,winPack,state(){return {p,main,view,tree,tab,sel,sim,bindings,draft375}}';
 const e=await loadApp('editor',edKeys); const open=id=>{e.action('tab','journey');e.action('go',id)};
 open('p2.out');
 const state=e.state;
 function set(find,value,select=false){
  const index=state().bindings.findIndex(find);
  assert(index>=0,'missing editor binding '+value);
  e.editField({dataset:{bind:String(index)},tagName:select?'SELECT':'TEXTAREA',value})
 }
 function field(k,v){set(b=>b.k===k,v)}
 function option(which,k,v){set(b=>b.k===k&&b.obj===state().draft375.choices[which],v)}
 function cond(i,k,v){set(b=>b.obj===state().draft375.when[i]&&b.k===k,v,k!=='value')}
 const clean=structuredClone(state().p);
 assert(!clean.journeyPatches);
 verify(preview(e,clean,{mode:'full'}),'editor');
 field('text','{原文}【試寫】');
 e.action('undo','');assert(!state().p.journeyPatches);e.action('redo','');
 option('cart','label','同行');option('escort','label','同行');
 field('speaker','【同行人】');
 e.action('new375','');cond(0,'kind','number');cond(0,'value','30');field('title','【足額】');
 e.action('addCond375','');cond(1,'kind','start');cond(1,'key','invite');
 e.action('new375','');cond(0,'kind','start');cond(0,'key','invite');field('title','【回信】');
 e.action('raise375','');e.action('test','');
 assert.equal(state().sim.scene375,'p2.out');
 const draft=preview(e,state().p,state().sim);
 assert(draft.read().arc.sample);assert.match(draft.getScene(draft.read()).text,/【試寫】/);
 e.action('pick375',state().p.journeyPatches.rows[2].id);e.action('raise375','');
 open('p2.tale.lantern.early');option('first','reply','【木椅】');
 open('p3.trial.prayer');field('intro','【庭前】');
 open('p4.final.pure_love');field('intro','【終幕】');
 assert.deepEqual(e.check().filter(x=>!x.warn),[]);
 const p=structuredClone(state().p),rows=p.journeyPatches.rows;
 assert.equal(rows.length,6);
 const pack={format:'venus-pack-2',journeyPatches:p.journeyPatches};
 const both=e.mergeData(clean,[pack,pack]);
 assert.deepEqual(both.out.journeyPatches,p.journeyPatches);assert.equal(both.counts.same,rows.length);
 const altered=structuredClone(pack);altered.journeyPatches.rows[0].fields.title='衝突';
 assert.throws(()=>e.mergeData(p,[altered]),/衝突/);
 assert.deepEqual(portable360(game.content360,p,{}).project.journeyPatches,p.journeyPatches);
 for(const corrupt of [r=>r.scene='x',r=>r.choices.play={},r=>r.fields.command='x',r=>r.fields.text='{原文}{原文}',r=>r.when=[{kind:'flag',key:'x',op:'no'}],r=>r.when=['winter','spring'].map(key=>({kind:'season',key,op:'yes'})),r=>r.when=[{kind:'number',key:'gold',op:'≤',value:5},{kind:'number',key:'gold',op:'≥',value:8}]]){
  const copy=structuredClone(p);corrupt(copy.journeyPatches.rows[0]);assert.throws(()=>e.inspect375(copy),/後三部/)
 }
 await e.saveProject();
 const reopened=await loadApp('editor','p');
 assert.deepEqual(reopened.p.journeyPatches,p.journeyPatches);
 const g=await loadApp('game',api+',testCondition375');
 const u=actions(g),{sc,opts,pick,walk,saved}=u,{depart,full,checked,north}=routes(g,u);
 const out=depart(saved,true);
 assert.equal(sc(out).title,'【足額】');assert.equal(sc(out).speaker,'【同行人】');
 assert.match(sc(out).text,/車夫.*[\s\S]*【試寫】/);
 const paid=pick(out,'p2.out/cart'),worked=pick(out,'p2.out/escort');
 assert.equal(paid.gold,15);assert.equal(worked.gold,30);
 const low={...out,gold:12};assert.equal(sc(low).title,'【回信】');assert.equal(opts(low)[0].choiceId,'p2.out/escort');
 const tale=walk(paid,'family tale0 first');
 assert.equal(tale.arc.note,'【木椅】');assert.match(tale.arc.journal.at(-2),/【木椅】/);
 const visit={kind:'visit',key:'lantern',op:'early'};
 assert(g.testCondition375(tale,visit));assert(!g.testCondition375(paid,visit));
 assert(g.testCondition375(full,{kind:'proof',key:'cabinet',op:'yes'}));
 assert(g.testCondition375(checked,{kind:'fact',key:'flipped',op:'yes'}));
 assert(g.testCondition375(checked,{kind:'ruling',key:'prayer',op:'yes'}));
 assert(!g.testCondition375(full,{kind:'ruling',key:'prayer',op:'yes'}));
 assert.match(g.view(full),/【庭前】/);
 const snow=pick(north(pick(checked,'rain')),'aid');
 assert(g.testCondition375(snow,{kind:'route',key:'aid',op:'yes'}));
 const packaged=Buffer.from(await (await e.winPack()).arrayBuffer());
 assert(packaged.includes(Buffer.from('【試寫】')));
 console.log('PASS saved project, draft, staged edits, condition order, same-label cost, merge conflicts, export, customized game and Windows package')
}
main().catch(e=>{console.error(e.stack?.slice(-1200));process.exitCode=1});
