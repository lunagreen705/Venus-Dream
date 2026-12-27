'use strict';
// Node 24, run from Source. The mounted program is real, the desktop and DOM are simulated.
const {assert,loadApp}=require('./test335.cjs');
const fs=require('node:fs');
async function run(){
 const g=await loadApp('game','app,base,choose,getScene,clockBar,visitPlace,places,proof337,esc,hours,inventory,qty,give,goods,offer,allowed,beginTrial,board339,journalPage337,link337,modal,seal339,short337,nav339,loot339,split339,choice339,openBook,closeBook,turn339,mountReader339,read(){return s},dialog(){return overlay},current(){return pending},view(x){s=x;overlay=null;pending=null;home=false;render();return app.innerHTML},reader(){return page339}');
 const step=(s,...path)=>path.reduce((x,id)=>{
  const a=g.getScene(x).choices,c=typeof id==='number'?a[id-1]:a.find(y=>y.to===id);
  assert(c,x.node+' -> '+id);return g.choose(x,c,()=>.97)
 },s);
 const city=step(g.base(),1,3,1,2,3,3,1,1);
 assert.equal(city.node,'hub');
 const site=(s,k,...seq)=>step(g.visitPlace(s,k),...seq);
 const view=x=>{
  const h=g.view(x);assert(!/undefined|NaN/.test(h),'invalid markup '+x.node);return h
 };
 let x=city;
 for(let i=0;i<=6;i++){
  const before=JSON.stringify(x),html=view(x);
  assert.equal(JSON.stringify(x),before,'map opening changed state');
  assert(html.includes('初雪月 '+(11+Math.min(2,Math.floor(i/2)))+' 日'));
  assert.equal((html.match(/class="pin marker339/g)||[]).length,8);
  assert.equal((html.match(/class="face339"/g)||[]).length,[5,5,5,5,3,3,0][i]);
  assert(html.includes(i<2?'封館 · '+(2-i):'已封館'));
  assert(html.includes(i<4?'停兵 · '+(4-i):'已出兵'));
  assert(!/人格觀察|勢力聲望與受任|class="partyLine"/.test(html));
  if(i<6){
   for(const key of Object.keys(g.places)){
    const state=g.visitPlace(x,key),vis=view(state);
    const count=g.getScene(state).choices.filter(c=>!['pause','depart'].includes(c.to)).length;
    assert(vis.includes(g.places[key][0]+'，'+count+' 項在地行動'),key);
    assert.equal((vis.match(/data-choice="/g)||[]).length,g.getScene(state).choices.length)
   }
   x=step(x,'pause',1)
  }
 }
 const used=structuredClone(city);used.WorldState.shortUsed.push(0);used.flags.truce=true;
 assert(!g.short337(used));assert.match(view(used),/街巷短時 <b>0<\/b>/);assert.equal(g.seal339(used,'yard').tip,'已暫緩討伐');
 console.log('PASS 48 district states, 7 half-day/night views, travelling faces, deadline and separate time counters');
 const proof=site(site(city,'guild','writ',1),'yard','elin',1,1);
 const blank=g.board339(city);
 for(const [,name,l,r] of g.proof337)for(const word of [name,l,r])assert(!blank.includes(word),word);
 assert.match(g.board339(proof,'ready'),/保全證人/);
 assert.equal(g.link337(city,'order_forgery'),city);
 const linked=g.link337(proof,'order_forgery');assert(g.board339(linked,'bound').includes('軍令篡改鐵證'));
 assert(!g.board339(linked,'ready').includes('軍令篡改鐵證'));
 assert.match(g.journalPage337(city),/聲望與心理批註/);
 assert.match(view(proof),/tally339/);
 assert(!view(linked).includes('class="tally339"'));
 assert.match(g.modal('more339'),/角色.*人脈.*旅誌.*設定/s);
 console.log('PASS evidence statuses and withheld sources, no title disclosure, toolbar pending count');
 const expected={bell:'戰後擇一',drill:'強化發條核心',ferry:'潮蝕船鉤',duel_z2_bell:'銅鈴竹節',siege337:'先鋒護甲',red337:'醒夢露'};
 for(const [key,item] of Object.entries(expected)){
  const state=structuredClone(city);state.node='battle';g.beginTrial(state,key);
  const html=view(state);assert(html.includes(item),key);assert(!g.loot339(state.battle).includes('undefined'))
 }
 const altar=step(city,'depart',1,'altar');const scene=view(altar);
 assert.match(scene,/quiet339">交涉/);assert.match(scene,/red339">亮刃/);
 assert.equal((scene.match(/data-choice="/g)||[]).length,g.getScene(altar).choices.length);
 console.log('PASS 6 encounter previews, tags and response order');
 const long='「寫回去。」她把信封放在桌上。\n雨還在下。缽緣有光。✦'.repeat(21)+'🌧️';
 for(const width of [9,16,26,41,80]){
  const fits=t=>t.trim().split('\n').reduce((n,k)=>n+Math.max(1,Math.ceil([...k].length/width)),0)<=3;
  const pages=g.split339(long,fits);assert.equal(pages.join(''),long);assert(pages.every(fits));assert(pages.length>1)
 }
 // Exercise the mounted pager with deterministic typography, including resizing.
 let width=20;
 const actions={},bar={querySelector(sel){return actions[sel]??={setAttribute(k,v){this[k]=v}}}};
 const node={isConnected:true,clientWidth:300,children:long.split('\n').map(textContent=>({textContent})),nextElementSibling:bar,parentElement:{append(){}},closest:()=>({})};
 const oldQ=g.app.querySelector,oldCreate=document.createElement;
 g.app.querySelector=q=>q==='.story .text339'?node:null;
 global.getComputedStyle=()=>({fontSize:'17px',lineHeight:'30px'});
 document.createElement=()=>({style:{},remove(){},get scrollHeight(){return this.textContent.split('\n').reduce((n,t)=>n+Math.max(1,Math.ceil([...t].length/width)),0)*30}});
 g.mountReader339();assert.equal(g.reader().pages.join(''),long);assert(!bar.hidden);
 const first=node.textContent;g.turn339('next');assert.equal(g.reader().i,1);g.turn339('prev');assert.equal(node.textContent,first);
 g.turn339('full');assert.equal(node.textContent,long);g.turn339('full');assert.equal(first,node.textContent);
 node.isConnected=false;g.app.querySelector=oldQ;document.createElement=oldCreate;
 console.log('PASS 5 simulated column widths, CJK punctuation, Unicode, previous/next/full text round trip');
 // Modal adapter for the existing click handler. Cancellation restores scroll and stock.
 let pane=null,shown='',focused=false,skuTarget={};
 const control={focus(){}};
 g.app.querySelector=q=>q==='.modal'?pane:q==='.overlay'&&pane?{remove(){pane=null}}:null;
 g.app.insertAdjacentHTML=(_,html)=>{shown=html;pane={scrollTop:0,querySelector(){return control},querySelectorAll(){return [{dataset:skuTarget,focus(){focused=true}}]}}};
 const click=dataset=>{
  const t={dataset,closest:()=>t,focus(){}};
  if(dataset.op)skuTarget=dataset;document.activeElement=t;g.app.click({target:t})
 };
 for(const [id,op] of [['bread','sell'],['ink','sell'],['z2_tea','sell'],['bread','use'],['z2_tea','use']]){
  const y=structuredClone(city);g.give(y,id);y.hp=1;y.sp=0;
  const tab=op==='use'?'bag':'shop';
  if(tab==='bag'){y.node='battle';g.beginTrial(y,'drill')}
  assert(!g.allowed(y,op,id));view(y);
  click({modal:tab});if(tab==='shop')click({shelf:'sell'});
  assert(shown.includes('只剩一份 · 似乎還能留作他用'));
  const snapshot=JSON.stringify(g.read()),start=y.gold;
  pane.scrollTop=216;focused=false;click({op,sku:id});assert.equal(g.dialog(),'check');
  assert(shown.includes('最後一份'+g.goods[id].name));assert.equal(JSON.stringify(g.read()),snapshot);
  click({action:'close'});assert.equal(g.dialog(),tab);assert.equal(pane.scrollTop,216);assert(focused);
  assert.equal(JSON.stringify(g.read()),snapshot);
  click({op,sku:id});click({action:'accept'});assert.equal(g.qty(g.read(),id),0);
  assert.equal(g.read().gold,start+(op==='sell'?g.offer(y,id):0));
  if(op==='use')assert.equal(g.read().battle.potionTurn,g.read().battle.turn);
  if(pane)click({action:'close'})
 }
 const more=structuredClone(city);g.give(more,'bread');g.give(more,'bread');more.hp=1;
 view(more);click({modal:'bag'});click({op:'use',sku:'bread'});assert.equal(g.dialog(),'bag');assert.equal(g.qty(g.read(),'bread'),1);
 click({action:'close'});view(proof);click({modal:'journal337'});click({filter339:'ready'});click({link337:'order_forgery'});
 assert(g.read().flags.order_forgery);click({action:'close'});g.app.querySelector=oldQ;
 console.log('PASS 3 last-item sales, 2 battle consumables, non-final use, cancel / resume / accept and journal clicks');
 const e=await loadApp('editor','kit,p,makeGame,inline3,action,pop');
 e.action('upper338','');assert.match(e.pop.innerHTML,/一枚金索利都/);assert.match(e.pop.innerHTML,/十倍/);assert.match(e.pop.innerHTML,/第 68 頁/);
 for(const tag of ['上冊 v9','中冊 v6','下冊 v6','100 G','左掌'])assert(e.pop.innerHTML.includes(tag),tag);
 const preview=e.makeGame(e.p,{mode:'original',job:'戰士',at:0,gold:18,rules:[],guard:0,place:'guild',node:'hub'},await e.inline3(e.p));
 const desktop=fs.readFileSync('../App/game.html','utf8');
 for(const t of [desktop,preview]){
  assert(t.includes(fs.readFileSync('ux339.css','utf8')));assert(t.includes('function board339('));assert(t.includes('function mountReader339('));assert(!t.includes('七日冰室'))
 }
 const code=preview.slice(preview.indexOf('<script>')+8,preview.lastIndexOf('</script>'));
 new Function(code)();assert(document.getElementById('#app').innerHTML.includes('marker339'));
 console.log('PASS v9/v6/v6 author notes, common desktop / export CSS and generated city preview')
}
run().catch(e=>{console.error(e);process.exitCode=1})
