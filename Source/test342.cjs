'use strict';
const fs=require('node:fs');
const {assert,loadApp}=require('./test335.cjs');
async function test(){
 const keys='bookData,collect342,reset342,atlas342,sheet342,match342,related342,menu342,tiny342,set(a){album342=a}';
 const g=await loadApp('game',keys),p=g.bookData,orig=JSON.stringify(p),plan=require('../Content/author/art.json');
 const now=g.atlas342(),full=g.collect342(p,plan,require('../Content/characters/portraits.json').filter(x=>!x[1]));
 const menu=g.menu342();
 assert.equal(menu.match(/data-modal="films342"/g).length,1);assert(menu.includes('data-modal="atlas342"'));
 const official=['朝聖者','艾莉諾','菲洛','薇拉','路西恩','公會書記','守鐘人','肖像商人','無名女子','洛茵修女','米洛'];
 for(const [a,counts] of [[now,[56,23,143,1,88,2]],[full,[153,86,213,1,131,2]]]){
  g.set(a);
  assert.deepEqual(Object.values(a.tabs).map(x=>x.length),counts);
  assert.equal(new Set(a.rows.map(r=>r.no)).size,a.rows.length);
  assert.deepEqual(a.tabs.cast.slice(0,11).map(x=>x.name),official);
  assert.equal(a.tabs.cast.filter(r=>r.state==='立繪').length,counts[0]);
  assert.equal(new Set(a.tabs.event.map(x=>x.name)).size,a.tabs.event.length);
  for(const [t,list] of Object.entries(a.tabs)){
   const v=g.reset342(t);
   assert.equal(g.match342().length,list.length);
   const grid=g.sheet342();assert(!grid.includes('[object Object]'));
   assert.equal((grid.match(/data-entry342=/g)||[]).length,list.length);
   for(const [i,x] of list.entries()){
    assert.equal(x.no.replace(/^[A-Z]+/,''),String(i+1).padStart(3,'0'));
    assert.equal(x,a.rows[x.id]);assert(x.name&&x.group&&x.source);
    if(x.pic)assert(g.tiny342(x.pic),x.name+':'+x.pic);
    if(x.site)assert(a.loc.has(x.site));
    for(const k of x.roles||[])assert(a.cast.has(k),k);
    for(const k of x.looks||[])assert(g.tiny342(k),k);
    v.detail=x.id;
    const page=g.sheet342();assert(!/undefined|\[object Object\]/.test(page),x.name);
    for(const r of g.related342(x)){assert.equal(a.rows[r.id],r);assert.notEqual(r,x)}
   }
  }
  for(const n of require('./content360.cjs').loadContent().catalog)assert(a.events.has('orig:'+n.id),n.id);
  for(const e of p.events)for(const n of e.nodes)assert(a.events.has('ink:'+n.id),n.id);
  for(const f of p.foes)assert(a.events.has('battle:'+f.id),f.id);
  assert.deepEqual(a.cast.get('milo').variants.map(x=>x[1]),['look:boy011','look:bread011']);
  assert(a.events.get('ink:bread').looks.includes('look:bread011'));
  assert(a.events.get('ink:sea').looks.includes('look:boy011'));
  assert.equal(a.tabs.cg.length,p.media.assets.filter(x=>x.kind==='cg').length);
  assert.deepEqual(a.tabs.film.map(r=>r.play),['film','theatre']);
  assert.equal(a.tabs.film[1].shots.length,17);
  assert(g.related342(a.tabs.cg[0]).includes(a.events.get('orig:dream1')));
  assert(g.related342(a.events.get('orig:pennyDesk')).includes(a.cast.get('brother')));
  const v=g.reset342('cast');v.term='011';assert.deepEqual(g.match342().map(r=>r.name),['米洛']);
  v.term='';v.state='pic';assert.equal(g.match342().length,counts[0]);
  v.state='future';assert.equal(g.match342().length,a===now?0:97);
  const e=g.reset342('event');e.group='兩枚銅子的委託';assert.equal(g.match342().length,6);
  const c=g.reset342('craft');
  for(const [k,n] of [['插畫提案',8],['畫商分鏡',6],['守鐘人分鏡',5],['十線終幕構圖',a===now?0:10]]){
   c.group=k;assert.equal(g.match342().length,n)
  }
 }
 assert.equal(JSON.stringify(g.bookData),orig);
 const copy=structuredClone(p);
 copy.actors.push({id:'anew',name:'新增人物',bio:'',base:'hero',faces:[]});
 copy.media.assets.push({kind:'cg',id:'more',name:'新增畫面',group:'測試'},{kind:'film',id:'extra',name:'新增影片',ext:'mp4'});
 const more=g.collect342(copy);
 assert.equal(more.tabs.cg.length,2);assert.equal(more.tabs.film.length,3);assert(more.cast.has('anew'));
 assert(!fs.readFileSync('../App/game.html','utf8').includes('夜集的白骨木匠'));
 const editor=await loadApp('editor','p,kit,plan342,makeGame');
 assert.deepEqual(editor.plan342,plan);
 const player=fs.readFileSync('../App/game.html','utf8');
 for(const q of [...Object.values(plan.aliases),...plan.connections.map(x=>x[0])]){
  if(['第一位守夢人','鐘樓倒塌'].includes(q))continue;
  // Names from the playable story are allowed in the script but not the opening album.
  assert(!JSON.stringify(now.tabs).includes(q),'Early reveal in chapter gallery: '+q);
  if(['蠟腔騎士長','縫腹之王','父親的婚禮請柬','替人做夢的修女'].includes(q))continue;
  assert(!player.includes(q),'Author reference in chapter build: '+q)
 }
 assert.equal(full.tabs.cast.find(x=>x.name==='瓦倫・灰原').alias,'縫腹之王');
 assert.equal(full.cast.get('lily').alias,'維納斯 · 姊姊');
 assert(!now.cast.get('lily').alias);
 assert(editor.kit.core.includes('function collect342('));
 assert(fs.readFileSync('../App/editor.html','utf8').includes('data-do="review342"'));
 console.log('v3.7.4 gallery passed:',now.rows.length,'chapter records,',full.rows.length,'author records, all details, look changes, links, filters, CGs, movies and editor.');
}
test().catch(e=>{console.error(e);process.exitCode=1});
