'use strict';
// Actual full-runtime economy trace for the native G2b host. No player save,
// raw story, transaction history text, or executable fixture is emitted.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {canonical,digest}=require('./exportRegistrationParity.cjs');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const groups=s=>Object.fromEntries(Object.keys(s).sort().map(k=>[k,digest(s[k])]));
const visit=placeId=>({kind:'visit',placeId});
const transact=(op,itemId)=>({kind:'transact',op,itemId});
async function generate(root){
 const repo=path.resolve(root),read=f=>fs.readFileSync(path.join(repo,f));
 const source=Object.fromEntries(['App/game.html','App/venus.json','Project/project.json'].map(f=>[f,sha(read(f))]));
 const {loadApp,virtual}=require(path.join(repo,'Source/test335.cjs'));
 virtual.clear();
 for(const f of ['saves.json','meta_profile.json','run_snapshot_before.json',...Array.from({length:6},(_,i)=>'run_snapshot_'+(1+(i>>1))+'_'+(i%2?'dusk':'day')+'.json')])virtual.set('Project/'+f,'{}');
 const originalFetch=global.fetch;
 global.fetch=async(f,opts)=>{if(String(f).startsWith('Project/')&&f!=='Project/project.json')assert(virtual.has(f),'Unknown side record');return originalFetch(f,opts)};
 try{
  const g=await loadApp('game','vStart,getScene,choose,visitPlace,transact,allowed,goods,price,offer,qty,supply,remaining350,profit350,gear,content360,bookData');
  const snap=JSON.parse(read('App/venus.json'));assert.deepEqual(snap.content,g.content360);assert.deepEqual(snap.project,g.bookData);
  const take=(x,id)=>{const c=g.getScene(x).choices.find(c=>c.choiceId===id);assert(c&&!c.disabled,id);return g.choose(x,c,()=>{throw Error('Unexpected RNG')})};
  const first=[];let pre=g.vStart();while(pre.node!=='guild'){const id=g.getScene(pre).choices[0].choiceId;first.push(id);pre=take(pre,id)}
  const route1=['guild.01','guild2.01'];
  const route2=['fire337.01','bowl337.01','spoon337.01','dream1.01','dream2.03','past1.01','past2.03','past3.03','wake.03'];
  const eventChoices=['hub.library.philo','philo.01','philo2.01','hub.library.folio','folio.01'];
  const tests=[
   {name:'day1-store-and-trade',prologue:first,register:route1,story:[],steps:[
    transact('buy','linenRoll'),transact('buy','linenRoll'),visit('yard'),
    transact('sell','linenRoll'),transact('sell','linenRoll'),transact('buy','sword'),transact('buy','sword'),
    transact('equip','sword'),transact('sell','sword'),transact('remove','sword'),transact('sell','sword'),
    visit('temple'),transact('buy','blue'),transact('use','blue'),
    visit('market'),transact('buy','salt'),visit('temple'),transact('sell','salt'),
    visit('market'),transact('buy','ink'),visit('guild'),transact('sell','ink'),
    transact('buy','bread'),transact('use','bread'),transact('sell','bread')
   ]},
   {name:'post-philo-economy',prologue:route2,register:route1,story:[visit('library'),...eventChoices.map(choiceId=>({kind:'choice',choiceId}))],steps:[
    visit('market'),transact('buy','ink'),visit('guild'),transact('sell','ink'),visit('yard'),
    transact('buy','sword'),transact('equip','sword'),transact('remove','sword')
   ]}
  ];
  for(const t of tests){
   let s=g.vStart();
   for(const id of [...t.prologue,...t.register])s=take(s,id);
   for(const sel of t.story)s=sel.kind==='visit'?g.visitPlace(s,sel.placeId):take(s,sel.choiceId);
   assert.equal(s.node,'hub');
   t.initial=groups(s);
   t.steps=t.steps.map(selector=>{
    let next=s,ok=true,reason='';
    let beforeItem;
    if(selector.kind==='visit'){
     next=g.visitPlace(s,selector.placeId);assert.equal(next.place,selector.placeId)
    }else{
     const {op,itemId}=selector,gdef=g.goods[itemId];assert(gdef);
     reason=g.allowed(s,op,itemId);ok=!reason;
     beforeItem={itemId,owned:g.qty(s,itemId),price:g.price(s,itemId),offer:g.offer(s,itemId),stock:g.supply(s,itemId),remainingProfit:g.remaining350(s),worn:gdef.slot?s.pack.worn[gdef.slot]===itemId:false};
     if(ok)next=g.transact(s,op,itemId);
     else assert.throws(()=>g.transact(s,op,itemId))
    }
    const row={selector,ok,reason,after:groups(next)};
    if(beforeItem)row.beforeItem=beforeItem;
    s=next;return row
   })
  }
  const coverage={actions:tests.reduce((n,t)=>n+t.steps.length,0),denied:tests.reduce((n,t)=>n+t.steps.filter(s=>!s.ok).length,0),
   transactions:tests.reduce((n,t)=>n+t.steps.filter(s=>s.selector.kind==='transact'&&s.ok).length,0)};
  assert(coverage.denied>=4&&coverage.transactions>=10);
  return {format:'venus-parity-g2b-economy-host',schemaVersion:1,source,coverage,tests}
 }finally{global.fetch=originalFetch;virtual.clear()}
}
if(require.main===module)generate(process.argv[2]||path.resolve(__dirname,'..')).then(f=>{
 const output=JSON.stringify(f)+'\n';
 if(process.argv[3])fs.writeFileSync(process.argv[3],output,{flag:'wx'});else process.stdout.write(output)
}).catch(e=>{console.error(e.stack);process.exitCode=1});
module.exports={generate};
