'use strict';
// Test-only independent oracle: the actual compiled JS chapter-one transaction engine.
// Produces synthetic/real-start state cases in an explicitly selected temporary JSON file.
// Never used by the Godot runtime or player package.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
const args=process.argv.slice(2);
if(args.length!==4||args[0]!=='--repo'||args[2]!=='--out')throw Error('Usage: node generate_economy_fixture.cjs --repo CHECKOUT --out TEMP_FIXTURE.json');
const root=path.resolve(args[1]),out=path.resolve(args[3]);
assert(!out.startsWith(root+path.sep),'test fixture must be outside checkout');
const digest=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const fields=['node','place','flags','gold','actions','day','slot','hp','maxhp','sp','maxsp','energy337','pack','web','battle','ItemLedger'];
const compareFields=['gold','hp','sp','energy337','pack','battle','ItemLedger','node','place','actions','day','slot','flags'];
const project=s=>Object.fromEntries(fields.filter(k=>Object.hasOwn(s,k)).map(k=>[k,structuredClone(s[k])]));
const projected=s=>Object.fromEntries(compareFields.filter(k=>Object.hasOwn(s,k)).map(k=>[k,structuredClone(s[k])]));
async function run(){
 const {loadApp}=require(path.join(root,'Source/test335.cjs'));
 const g=await loadApp('game','base,getScene,choose,transact,allowed,price,offer,gear,marketOpen,visitPlace,journal337,qty,supply,remaining350,margin350,beginTrial');
 let start=g.base();
 for(let i=0;i<16&&!(start.node==='hub'&&start.flags.registered);i++){
  const choice=g.getScene(start).choices[0];assert(choice);start=g.choose(start,choice,()=>.95);
 }
 assert(start.node==='hub'&&start.flags.registered&&g.marketOpen(start));
 const records=[];
 const variant=(s,edit)=>{const copy=structuredClone(s);edit(copy);return g.journal337(copy)};
 const place=(s,id)=>{const x=g.visitPlace(s,id);assert.equal(x.place,id);return g.journal337(x)};
 const allStats=['hit','damage','skillHit','skillDamage','ac','resist','wis','cha','int'];
 function rec(name,s,op,id, expect){
  const before=JSON.stringify(s),reason=g.allowed(s,op,id);
  let x=null,error='';
  try{x=g.transact(s,op,id)}catch(e){error=e.message}
  assert.equal(JSON.stringify(s),before,'JS source mutated input');
  assert.equal(!!x,!reason,name);
  assert.equal(error,reason,name);
  if(expect!==undefined)assert.equal(!!x,expect,name);
  const result=x||s;
  const quote={qty:g.qty(result,id),remainingProfit:g.remaining350(result),gear:Object.fromEntries(allStats.map(k=>[k,g.gear(result,k)]))};
  records.push({name,selector:{kind:'transact',op,itemId:id},input:project(s),ok:!!x,error,expected:projected(result),quote});
  return result;
 }
 const bread=rec('real start guild bread',start,'buy','bread',true);
 const bread2=rec('buy second daily stock',bread,'buy','bread',true);
 const bread3=rec('buy third daily stock',bread2,'buy','bread',true);
 rec('daily stock sold out',bread3,'buy','bread',false);
 rec('unknown item',start,'buy','not_a_source_item',false);
 rec('store not selling item',start,'buy','sword',false);
 rec('insufficient gold',variant(start,s=>s.gold=0),'buy','bread',false);
 rec('unregistered market',variant(start,s=>delete s.flags.registered),'buy','bread',false);
 rec('departure closes market',variant(start,s=>s.flags.departure=true),'buy','bread',false);
 rec('actions limit closes market',variant(start,s=>s.actions=6),'buy','bread',false);
 rec('wrong scene market',variant(start,s=>s.node='train'),'buy','bread',false);
 rec('sell unowned item',start,'sell','bread',false);
 rec('ordinary resale floor',bread,'sell','bread',true);
 const yard=place(start,'yard');
 const sword=rec('source weapon purchase',yard,'buy','sword',true);
 rec('duplicate owned gear',sword,'buy','sword',false);
 const equipped=rec('equip owned source gear',sword,'equip','sword',true);
 rec('equip repeated',equipped,'equip','sword',false);
 rec('cannot sell worn weapon',equipped,'sell','sword',false);
 rec('cannot equip during ordinary scene',variant(sword,s=>s.node='train'),'equip','sword',false);
 rec('non-equipment cannot be equipped',bread,'equip','bread',false);
 const removed=rec('remove gear returns to bag',equipped,'remove','sword',true);
 rec('already removed',removed,'remove','sword',false);
 const sold=rec('sell gear restores future stock',removed,'sell','sword',true);
 rec('rebuy gear',sold,'buy','sword',true);
 const short=variant(yard,s=>{s.day=3;s.actions=4;s.gold=50});
 rec('day three armor shortage',short,'buy','leather',true);
 rec('day three healing shortage',place(short,'temple'),'buy','red',true);
 rec('faction friendly discount',variant(yard,s=>s.web.renown.crown=2),'buy','sword',true);
 rec('faction hostile surcharge',variant(yard,s=>s.web.renown.crown=-1),'buy','sword',true);
 rec('boat favor plus store discount',variant(place(start,'z2_port'),s=>{s.flags.boatFavor=true;s.web.locals.sea=2}),'buy','z2_oar',true);
 const linen=rec('first trade FIFO cost',start,'buy','linenRoll',true);
 rec('trade wrong buyer location',linen,'sell','linenRoll',false);
 const linenSold=rec('trade correct buyer net profit',place(linen,'yard'),'sell','linenRoll',true);
 rec('same day cargo stock not restocked',place(linenSold,'guild'),'buy','linenRoll',false);
 const ink=rec('buy next trade good',place(linenSold,'market'),'buy','ink',true);
 const inkSold=rec('reach daily trade profit cap',place(ink,'guild'),'sell','ink',true);
 const salt=rec('cargo may be held after profit cap',place(inkSold,'market'),'buy','salt',true);
 rec('daily trade profit cap blocks sale',place(salt,'temple'),'sell','salt',false);
 rec('next day daily cap reset',variant(place(salt,'temple'),s=>{s.day=2;s.actions=2}),'sell','salt',true);
 rec('two daily trade orders filled',variant(place(start,'temple'),s=>{s.pack.bag.salt=3;s.pack.sold['1-salt']=2;s.pack.costs={salt:[3,3,3]}}),'sell','salt',false);
 // Keep true FIFO cost semantics in isolated synthetic lots, not a new in-game cheat.
 const lots=variant(place(start,'guild'),s=>{s.day=2;s.actions=2;s.pack.bag.ink=2;s.pack.costs={ink:[6,3]}});
 const firstLot=rec('FIFO first cost under cap',lots,'sell','ink',true);
 rec('FIFO second cost over cap',firstLot,'sell','ink',false);
 rec('legacy absent trade costs fall back to source base price',variant(place(start,'yard'),s=>{s.pack.bag.linenRoll=1;delete s.pack.costs}),'sell','linenRoll',true);
 rec('source has no total bag cap (display count only)',variant(start,s=>{s.pack.bag.bread=99}),'buy','bread',true);
 rec('heal only if not full',variant(bread,s=>s.hp=s.maxhp),'use','bread',false);
 rec('healing consumes one',variant(bread,s=>s.hp=Math.max(1,s.maxhp-3)),'use','bread',true);
 rec('no use in unrelated scene',variant(bread,s=>{s.node='train';s.hp=1}),'use','bread',false);
 const blue=rec('mana medicine purchase',place(start,'temple'),'buy','blue',true);
 rec('full mana+energy refuses medicine',variant(blue,s=>{s.sp=s.maxsp;s.energy337=4}),'use','blue',false);
 rec('full mana but low energy uses blue',variant(blue,s=>{s.sp=s.maxsp;s.energy337=1}),'use','blue',true);
 const combat=variant(bread2,s=>{g.beginTrial(s,'bell');s.node='battle';s.hp=Math.max(1,s.maxhp-7)});
 const used=rec('combat bread records use and potion turn',combat,'use','bread',true);
 rec('second potion same turn rejected',used,'use','bread',false);
 rec('next turn medicine available',variant(used,s=>{s.battle.turn++;s.hp=1}),'use','bread',true);
 rec('reserved proof cannot be sold',variant(yard,s=>s.pack.bag.bone337=1),'sell','bone337',false);
 rec('source reward weapon gear effect',variant(yard,s=>s.pack.bag.bone337=1),'equip','bone337',true);
 rec('source reward armor gear effect',variant(yard,s=>s.pack.bag.shell337=1),'equip','shell337',true);
 rec('event consumable not free use',variant(start,s=>s.pack.bag.rope=1),'use','rope',false);
 rec('unsupported arbitrary operation rejected by JS source',bread,'arbitrary','bread',false);
 const fixture={format:'venus-chapter1-economy-parity',schemaVersion:1,
   source:{gameSha256:digest(path.join(root,'App/game.html')),snapshotSha256:digest(path.join(root,'App/venus.json')),coreSha256:digest(path.join(root,'Source/core.js')),chapterSha256:digest(path.join(root,'Source/chapter350.js'))},
   coverage:{cases:records.length,valid:records.filter(x=>x.ok).length,rejected:records.filter(x=>!x.ok).length},
   records};
 fs.writeFileSync(out,JSON.stringify(fixture),{flag:'wx'});
 console.log('PASS actual JS economy oracle '+records.length+' cases ('+fixture.coverage.valid+' allowed / '+fixture.coverage.rejected+' rejected), no fixture in runtime');
}
run().catch(e=>{console.error(e.message);process.exitCode=1});
