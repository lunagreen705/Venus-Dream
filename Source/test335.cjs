'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const nodes=new Map();
function stub(){
 return {style:{setProperty(){}},dataset:{},classList:{add(){},toggle(){},contains(){return false}},children:[],append(el){this.children.push(el)},querySelectorAll(){return []},querySelector(){return null},addEventListener(type,fn){this[type]=fn},scrollIntoView(){},contains(){return false},showModal(){this.open=true},close(){this.open=false},scrollTop:0,innerHTML:''}
}
const document={body:stub(),documentElement:stub(),querySelectorAll:()=>[],querySelector:k=>document.getElementById(k),getElementById(k){if(!nodes.has(k))nodes.set(k,stub());return nodes.get(k)},addEventListener(){},createElement:stub};
const store=new Map(),local={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};

Object.assign(global,{document,localStorage:local,addEventListener(){},alert(m){throw Error(m)},confirm:()=>true,setInterval(){},window:{scrollTo(){}},requestAnimationFrame(){},Audio:class{play(){return Promise.resolve()}pause(){}},FileReader:class{async readAsDataURL(b){this.result='data:'+b.type+';base64,'+Buffer.from(await b.arrayBuffer()).toString('base64');this.onload()}}});

// Node 24, run from Source after build.cjs. Use the two real App scripts with an in-memory desktop adapter.
const virtual=new Map(),root=require('node:path').resolve(__dirname,'..');
global.fetch=async(file,{method='GET',body}={})=>{
 if(file==='player.exe')file='維納斯之夢.exe';
 if(method==='POST'){virtual.set(file,body);return new Response('ok')}
 if(virtual.has(file))return new Response(virtual.get(file));
 const path=require('node:path').resolve(root,file);
 if(!path.startsWith(root+require('node:path').sep)||!fs.existsSync(path))return new Response(null,{status:404});
 const type=path.endsWith('.png')?'image/png':path.endsWith('.mp4')?'video/mp4':'application/octet-stream';
 return new Response(fs.readFileSync(path),{headers:{'content-type':type}})
};
global.XMLHttpRequest=class{open(m,url){this.url=url}send(body){virtual.set(this.url,body);this.status=200}};
function loadApp(name,keys){
 const html=fs.readFileSync(root+'/App/'+name+'.html','utf8'),js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
 const i=js.lastIndexOf('})().catch(e=>');
 assert(i>0);return new Function('return '+js.slice(0,i)+';return {'+keys+'}})()')()
}
async function test(){
 const gameKeys='bookData,choose,base,persona,getScene,vStart,visitPlace,attackInfo,beginTrial,migrate335,clues335,diary335,hasPrayer335,STORAGE,slotKey,slotData,save,render,choiceMarkup,read(){return s},set(x){s=x;home=false},vEligible,edition335,storyIndex335,memories335,identity,scenePage';
 const g=await loadApp('game',gameKeys);
 const editorKeys='p,kit,check,vInspect,audit,audit3,winPack,makeGame,mediaPath,inline3,saveProject,dirty,action,testOptions,patchForm,keepPatch,draw,vTrack,selectPatch(id){tab="patches";sel=id;draw();return patchDraft},draft(){return patchDraft},seed(){return sim}';
 const studio=await loadApp('editor',editorKeys);
 assert.deepEqual(studio.check(),[]);assert.deepEqual(studio.audit3(studio.p),[]);
 const builtins=studio.audit(studio.p);assert.deepEqual(builtins.list,[]);console.log('PASS editor audit',builtins);
 assert.equal(studio.vTrack(studio.p.theatre['orig:vera']).list.length,17);
 assert(fs.readFileSync(root+'/App/game.html','utf8').includes(studio.kit.core));
 const engine=new Function('bookData',studio.kit.core.split('const STORAGE=')[0]+';return {base,getScene,choose,vStart,persona}')(studio.p);
 const {base,getScene:sc,choose,persona}=g;
 function take(s,index,roll=.95){
  const a=sc(s).choices;
  const c=typeof index==='number'?a[index]:typeof index==='string'?a.find(c=>c.to===index):a.find(index);
  assert(c,s.node+' -> '+index+' ['+a.map(c=>c.text)+']');return choose(s,c,()=>roll)
 }
 function path(seq){return Array.from(seq).reduce((s,i)=>take(s,+i-1),base())}
 function at(node,flags={},more={}){const s=base();s.node=node;Object.assign(s.flags,{registered:true},flags);Object.assign(s,more);return s}
 assert.deepEqual(base().hidden,{pol:15,des:70,rep:5,rel:35,fai:72,eth:55});
 const histories=new Set();
 for(let i=0;i<729;i++){
  const seq=i.toString(3).padStart(6,'0').split('').map(x=>+x+1).join('');
  const s=path(seq);assert.equal(s.node,'guild');assert(!s.flags.book);assert.equal(s.gold,18);assert.equal(s.actions,0);
  assert.equal(s.hp,28);assert.equal(s.sp,3);assert.deepEqual(s.attr,base().attr);assert.deepEqual(s.relation,base().relation);
  assert.equal(sc(s).choices.length,7);
  const memories=g.edition335.mem.filter(m=>s.flags[m.key]);assert.equal(memories.length,3);
  histories.add(memories.map(x=>x.key).join('/'));assert(!/北境|往北|魔族情報/.test(sc(s).voice));
 }
 assert.equal(histories.size,27);
 const a=path('131233'),b=path('132233');
 assert.equal(a.hidden.rel,49);assert.equal(a.trait.connection,3);assert.equal(persona(a),'有牽掛的信徒');assert.match(sc(a).voice,/暫時別填/);
 assert.equal(b.hidden.eth,64);assert.equal(b.trait.boundary,2);assert.equal(persona(b),'自守的異端');assert.match(sc(b).voice,/留空吧/);
 const ranger=take(a,5);assert.equal(ranger.attr.dex,12);assert.equal(ranger.hp,28);
 assert.equal(take(a,6).job,'渡夢人');
 for(const m of g.edition335.mem){
  const s=at(m.node);s.web.bonds.lily.guard=2;assert(!sc(s).text.includes(m.echo));
  s.flags[m.key]=true;assert(sc(s).text.includes(m.echo),m.name);
  const c=sc(s).choices[0];assert(c);const t=take(s,0);assert(t.flags['seen_'+m.key]);assert(g.diary335(t).includes(m.name));
 }
 assert(!sc(at('lastDream',{warmBowl:true})).text.includes('熱的那只杯子'));
 console.log('PASS 729 openings, 27 memory groups, P37 x2, 9 callbacks, 7 jobs, shared editor engine');
 // Possession and plot continuity.
 const reach=take(take(a,0),0);assert.equal(reach.node,'hub');
 const moved=(s,place,id)=>take(g.visitPlace(s,place),id);
 const prayer=take(take(moved(reach,'temple','lucien'),0),0);
 assert(g.hasPrayer335(prayer));
 const pre=take(take(moved(prayer,'yard','elin'),1),0);
 const lost=take(moved(pre,'temple','visit_lucien'),c=>c.effect?.visit?.[1]===-1);
 assert(!lost.flags.prayer&&lost.flags.prayerRead&&lost.flags.prayerGiven);
 const e=lost;
 assert.equal(e.relation.elin,1);
 const orders=moved(e,'yard','orders');assert(sc(orders).choices[0].roll);assert(!g.clues335(e).includes('禱文'));
 for(const s of [prayer,lost]){
  const holder=s===prayer;
  const menu=id=>sc({...s,node:id}).choices.map(x=>x.text).join('|');
  assert.equal(menu('orders').includes('私禱原件'),holder);
  assert.equal(menu('altar').includes('私人祈禱文'),holder);
  assert.equal(menu('road').includes('祈禱文'),holder);
  const battle=structuredClone(s);g.beginTrial(battle);assert.equal(g.attackInfo(battle,'talk').dc,holder?7:10)
 }
 for(const key of ['writ','copy'])assert(!sc({...orders,flags:{...orders.flags,[key]:true}}).choices[0].roll);
 const merchant=at('merchant',{}, {actions:1}),fail=take(merchant,1,0),pass=take(merchant,1),buy=take(merchant,0);
 assert.equal(fail.node,'merchantFail');assert(!fail.flags.portraitExamined);
 assert.equal(pass.node,'merchant2');assert(pass.flags.portraitExamined&&!pass.flags.portrait);
 assert.equal(buy.gold,9);assert(buy.flags.portrait);
 merchant.web.locals.sea=2;assert.equal(take(merchant,0).gold,12);
 for(const [state,target] of [[fail,''],[pass,'portraitSketch'],[buy,'portraitReveal']]){
  const altar=take(state,0);altar.node='altar';
  const opt=sc(altar).choices.filter(x=>x.to.startsWith('portrait'));assert.equal(opt.length,target?1:0);
  if(target){assert.equal(opt[0].to,target);assert.equal(sc(take(altar,target)).choices[0].text.includes('收起肖像'),target==='portraitReveal')}
 }
 const vera=take(moved(reach,'inn','vera'),1);assert.match(sc(vera).text,/借你看/);
 const free=take(vera,0),coin=take(vera,1);assert(!free.flags.coin&&free.flags.shortcut);assert(coin.flags.coin&&coin.gold===14);
 assert.equal(sc({...vera,gold:3}).choices.length,1);
 const empty=at('lastDream'),rain=take(empty,c=>c.flags?.sharedRain);
 assert.match(sc(rain).text,/濕腳印/);assert(!sc(rain).text.includes('放進你的掌心'));
 assert(!/銅幣|旅伴/.test(sc(take(empty,1)).text));coin.node='lastDream';coin.life.team=['vera'];assert.match(sc(take(coin,1)).text,/無面銅幣.*旅伴/);
 assert(!sc(at('lastDream',{soldRain:true})).choices.some(x=>x.flags?.sharedRain));
 const guarded=at('lastDream');guarded.web.bonds.lily.guard=2;assert(!sc(guarded).choices.some(x=>x.ending==='空座之邀'));
 assert.equal(sc(at('lastDream')).choices.some(x=>x.ending==='反轉的注視'),false);
 const reverse=at('lastDream');reverse.hidden.pol=24;assert(sc(reverse).choices.some(x=>x.ending==='反轉的注視'));
 console.log('PASS prayer handover via city and truce, DC 7/10, merchant x4, coin, endings and guard gates');
 // Traverse actual routes to the desk. The ordinary reward must settle exactly once.
 let main=take(reach,'depart');for(const to of ['road','altar','bargain','resolve','return'])main=take(main,to);
 assert(main.flags.sawAltar);assert(!main.flags.keptBell);
 let cases=0;
 const encounters=[
  [take(at('refuge'),0),'五十'],[take(at('altar'),0),'黃花'],
  [take(at('breach',{delivered:true}),c=>c.flags?.family),'耳朵'],
  [take(at('silence'),'echo'),'還要長多少']
 ];
 for(const [visit,detail] of encounters){
  for(let index=0;index<4;index++)for(let route=0;route<4;route++)for(const bell of visit.flags.missing?['none']:['none','yes','no']){
   const initial={...main,flags:{...visit.flags,chapel:true,keptBell:bell!=='none'},actions:6};
   let s=take(initial,index);assert.equal(s.node,'pennyDesk');assert.equal(s.gold,initial.gold+12);
   if(index===1)assert.match(sc(s).text,/封好/);
   assert.equal(take(s,1).node,'after');
   s=take(s,0);assert(sc(s).text.includes(detail),detail);
   if(visit.flags.delivered)assert(sc(s).text.indexOf('帶話')<sc(s).text.indexOf(detail));
   s=take(s,bell==='no'?1:0);if(bell==='no')assert.match(sc(s).text,/另填/);
   s=take(s,route);assert.equal(s.node,'after');
   assert.equal(s.actions,6);assert.equal(s.gold,initial.gold+12);
   s=take(s,'lastDream');assert.equal(!!s.flags.keptBell,bell!=='none');
   s=take(s,0);assert.equal(s.node,'end');assert.equal(s.ending,'空座之邀');
   g.set(s);assert(g.choiceMarkup(sc(s)).includes('data-choice="0"'));
   s=take(s,'pennyReply');
   const text=sc(s).text;
   if(!route)assert.match(text,visit.flags.missing?/未遇本人/:/尚欠一枚/);
   if(route===1)assert.match(text,visit.flags.delivered?/木匙/:/小鉗子/);
   if(route===2)assert.match(text,/只收哥哥/);
   if(route===3)assert.match(text,/板車/);
   if(!route&&!visit.flags.missing){s=take(s,'pennyBridge');assert(s.flags.pennySigned);assert.match(sc(s).text,/七個日期/)}
   if(bell==='yes'){s=take(s,'pennyBell');assert(!s.flags.keptBell&&s.flags.bellReturned)}
   s=take(s,'end');assert.equal(sc(s).choices.length,0);assert(s.flags.pennyClosed);
   if(bell==='no')assert(s.flags.pennyRefused&&s.flags.keptBell);
   assert.equal(s.ending,'空座之邀');assert.equal(s.actions,6);assert.equal(s.gold,initial.gold+12);
   assert.equal(s.pack.book.filter(x=>x.delta===12).length,1);
   cases++
  }
 }
 const extra=structuredClone(main);
 extra.flags.inkCopy=true;extra.life.work.handoff=true;extra.web.posts.guild=true;extra.web.renown.guild=5;
 extra.web.cases.gob=1;extra.web.locals.gob=2;
 for(const [flag,inc] of [['matched',12],['deposited',16],['audited',18],['referral',12]]){
  const s=take(flag==='referral'?take(extra,'witness'):extra,c=>!!c.flags?.[flag]);
  assert.equal(s.node,'after');assert.equal(s.gold,extra.gold+inc);assert(!s.flags.pennyOffered)
 }
 const milo=at('end',{pennyCase:true});milo.quill={final:'另一個結局'};assert.equal(sc(milo).text,'另一個結局');assert.equal(sc(milo).choices.length,0);
 console.log('PASS '+cases+' penny paths, four special reports, branch skips, unchanged time and gold, separate early ending');
 // Desktop automatic and manual saves, including migrated 3.3.4 states.
 g.set(path('1312'));assert(g.save());let reopened=await loadApp('game',gameKeys);
 assert.equal(reopened.read().node,'past3');assert(reopened.read().flags.snowDoor);
 const old=at('hub',{book:true,prayer:true,portraitExamined:true,portraitMemory:true,notes:true});
 delete old.canon335;old.web.visits.lucien=-1;old.pack.book.push({title:'交易帳本',delta:0});
 const saved=JSON.stringify(old);
 const resumeMap={[g.STORAGE]:saved,[g.slotKey(1)]:JSON.stringify({state:old,date:'v3.3.4'})};
 virtual.set('Project/saves.json',JSON.stringify(resumeMap));
 reopened=await loadApp('game',gameKeys);
 function checkOld(x){
  assert(!x.flags.book&&!x.flags.portraitExamined&&!x.flags.prayer&&x.flags.notes&&x.flags.prayerRead);
  assert.equal(x.pack.book.at(-1).title,'交易帳本');assert.deepEqual(x.hidden,old.hidden);
  assert(!g.edition335.mem.some(m=>x.flags[m.key]));assert(!g.clues335(x).includes('古代抄本'))
 }
 checkOld(reopened.read());
 delete resumeMap[g.STORAGE];virtual.set('Project/saves.json',JSON.stringify(resumeMap));
 reopened=await loadApp('game',gameKeys);assert(!reopened.read());
 const button={dataset:{load:'1'},closest:()=>true};document.getElementById('#app').click({target:{closest:()=>button}});
 checkOld(reopened.read());assert.equal(reopened.slotData(1).state.flags.book,true);
 assert.equal(g.migrate335(at('wake')).node,'past1');
 assert.equal(g.migrate335(at('portraitReveal',{portraitMemory:true})).node,'altar');
 const cont=take(take(take(take(take(take(main,1),0),0),0),0),0);
 assert(cont.ending&&cont.flags.pennyCase);
 g.set(cont);g.save();reopened=await loadApp('game',gameKeys);assert.equal(take(reopened.read(),0).node,'pennyReply');
 console.log('PASS automatic save, manual load, old opening and items, pending coda');
 // All original scenes can be addressed by the editor. No writes reach the player's disk.
 const seed={mode:'original',job:'戰士',at:0,gold:18,rules:[],guard:0,place:'guild'};
 for(const row of studio.kit.catalog){
  studio.selectPatch(row.id);
  const init=engine.vStart({...seed,node:row.id}),out=engine.getScene(init);
  assert.equal(init.node,row.id);assert(out.title,row.id);
  assert(out.choices.length||row.id==='end',row.id);
  assert(row.id==='dream1'||out.title!==sc(base()).title||row.id==='dream2',row.id+' fell through');
 }
 assert.equal(studio.kit.catalog.find(x=>x.id==='guild').labels.length,7);
 assert(studio.kit.catalog.find(x=>x.id==='lastDream').labels.some(t=>t.includes('這次換妳來')));
 assert.equal(studio.p.patches.length,0);
 studio.selectPatch('road');studio.testOptions();assert.equal(studio.seed().mode,'original');
 assert.equal(studio.seed().node,'road');
 studio.action('variant335','');studio.action('addRule','when:orig:variants:0');
 const flag={type:'flag',key:'snowDoor',op:'=',value:1};
 let draft=studio.draft();Object.assign(draft.variants[0],{text:'門後還有人。',when:[flag]});
 draft.labels[0].text='走到門邊。';draft.labels[0].when=[{...flag,value:0}];
 studio.keepPatch();studio.action('branch335','');studio.action('addRule','fx:orig:branches:0');
 draft=studio.draft();Object.assign(draft.branches[0],{text:'等他開門。',when:[flag],jump:'side',fx:[
  {type:'gold',key:'',op:'>=',value:-2},{type:'h',key:'rel',op:'>=',value:4},
  {type:'tag',key:'寫下來',op:'>=',value:1},{type:'item',key:'ink',op:'>=',value:1}
 ]});studio.keepPatch();assert.deepEqual(studio.check(),[]);
 const road=engine.vStart({...seed,node:'road',rules:[flag]});
 const psc=engine.getScene(road);assert(psc.text.includes('門後還有人。'));
 const custom=psc.choices.find(c=>c.text==='等他開門。');assert(custom);assert(!psc.choices.some(c=>c.text==='走到門邊。'));
 const branch=engine.choose(road,custom);assert.equal(branch.node,'side');assert.equal(branch.hidden.rel,39);
 assert.equal(branch.gold,16);assert(branch.quill.tags['$寫下來']);assert.equal(branch.pack.bag.ink,(road.pack.bag.ink||0)+1);
 const no=engine.getScene(engine.vStart({...seed,node:'road'}));assert(!no.text.includes('門後還有人。'));assert(no.choices.some(c=>c.text==='走到門邊。'));
 const before=structuredClone(studio.p);before.patches[0].branches[0].jump='fake';assert(studio.vInspect(before).some(x=>!x.warn));
 const blank=structuredClone(studio.p);blank.patches[0].branches[0].text='';assert(studio.vInspect(blank).some(x=>!x.warn));
 studio.dirty();await studio.saveProject();assert(virtual.has('Project/project.json'));
 const fresh=await loadApp('editor',editorKeys);
 assert.deepEqual(fresh.check(),[]);assert.equal(fresh.p.patches[0].branches[0].jump,'side');
 const built=await loadApp('game',gameKeys);assert(built.getScene(road).choices.some(x=>x.text==='等他開門。'));
 const mock=await fresh.inline3(fresh.p);
 const page=fresh.makeGame(fresh.p,{...seed,node:'road',rules:[flag]},mock);
 const script=page.slice(page.indexOf('<script>')+8,page.lastIndexOf('</script>'));
 new Function(script)();assert(document.getElementById('#app').innerHTML.includes('等他開門。'));
 const publication=await fresh.winPack();assert(publication.size>1000000);
 const bytes=Buffer.from(await publication.arrayBuffer());assert.equal(bytes.readUInt32LE(0),0x04034b50);
 assert(bytes.includes(Buffer.from('App/game.html'))&&bytes.includes(Buffer.from('Project/project.json')));
 console.log('PASS '+studio.kit.catalog.length+' originals, conditional prose / gates / effects / jumps, saved project, preview and Windows export');
}
module.exports={assert,loadApp,virtual};
if(require.main===module)test().catch(e=>{console.error(e.stack.slice(0,1400));process.exitCode=1})
