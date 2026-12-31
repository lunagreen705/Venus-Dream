'use strict';
// West outskirts. Run the built game and editor with the isolated desktop adapter.
const {assert,loadApp}=require('./test335.cjs');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f));
async function check(){
 const g=await loadApp('game',`app,bookData,getScene,base,choose,visitPlace,battle,vStart,localStage,
  collect342,visual342,migrate335,localFoley,naturalBed,cueKey,bedPanel,
  view(x){s=x;home=false;return stage(getScene(x))}`);
 const e=await loadApp('editor','p,kit,check,scenes3,builtins3,cueView3,stageView,inline3,makeGame,winPack');
 assert.deepEqual(e.check(),[]);
 const picks=(x,...steps)=>steps.reduce((s,k)=>{
  const rows=g.getScene(s).choices;
  const c=typeof k==='number'?rows[k-1]:rows.find(y=>y.choiceId===k||y.to===k);
  assert(c&&!c.disabled,s.node+' → '+k);
  return g.choose(s,c,()=>.99)
 },x);
 const hub=picks(g.base(),1,3,1,2,3,3,1,1);
 const guild=picks(g.visitPlace(hub,'guild'),'redNotice337');
 const mine=picks(guild,'battle'),guard=g.battle(mine,'guard');
 const gate=g.visitPlace(hub,'gate'),scout=picks(gate,'scout'),back=picks(scout,2);
 assert(!back.flags.scout);
 const visited=picks(picks(back,'scout'),1);
 assert(visited.flags.scout&&visited.flags.shortcut);
 const road=picks(visited,'depart',1);
 assert.match(g.getScene(road).choices.find(c=>c.to==='side').text,/排水渠/);
 const side=picks(road,'side'),kept=picks(side,1),returned=picks(side,2);
 assert(kept.flags.ledger&&!returned.flags.ledger);
 assert(!/鉛盒|名冊|同姓/.test(g.getScene(scout).text));
 const prop=html=>html.match(/data-prop="([^"]+)"/)?.[1];
 let stage='',custom=false;
 g.app.querySelector=q=>q==='.story .stage'?{
  classList:{contains:k=>stage===k},querySelector:()=>({style:{backgroundImage:custom?'url(custom)':''}})
 }:null;
 function see(x,site,sound,token){
  const html=g.view(x);
  stage=g.getScene(x).art;
  assert.equal(stage,site,g.cueKey(x));assert(html.includes('stage '+site));
  assert.equal(prop(html),token);assert.equal(g.naturalBed(),sound);
 }
 see(guild,'guild','');see(road,'forest','','tracks');
 see(kept,'chapel','');see(returned,'chapel','');
 see(picks(kept,'battle'),'chapel','');
 see(guard,'mine','mine');
 const dry=g.vStart({mode:'duel',foe:'red337',job:'戰士',at:0,gold:18,rules:[]});
 see(dry,'mine','mine');
 for(const out of ['win','loss','leave']){
  let x=structuredClone(mine);
  if(out==='loss')x.hp=1;
  for(let i=0;i<20&&x.node==='battle';i++){
   const act=out==='leave'?'retreat':out==='loss'?'attack':x.battle.energy===4?'art':x.sp>=2?'skill':'attack';
   x=g.battle(x,act,()=>0)
  }
  assert.equal(x.node,'report');assert.equal(x.path.fights.at(-1).outcome,out);
  assert.equal(!!x.pack.bag.blue,out==='win');assert.equal(!!x.pack.bag.ore337,out==='win');
  see(x,'mine','mine');const city=picks(x,1);assert.equal(city.node,'hub');
  g.view(city);assert.notEqual(g.naturalBed(),'mine')
 }
 const album=g.collect342(g.bookData,require('../Content/author/art.json')),scenes=e.scenes3(e.p);
 for(const [id,x,site,key,token] of [
  ['E121',mine,'mine','battle:red337'],['E053',scout,'canal','orig:scout'],['E029',side,'canal','orig:side','leadBox']
 ]){
  assert.equal(g.cueKey(x),key);see(x,site,site,token);
  see(g.migrate335(JSON.parse(JSON.stringify(x))),site,site,token);
  const row=album.events.get(key),sc=scenes.find(t=>t.key===key);
  assert.equal(row.no,id);assert.equal(row.borrow,false);assert.equal(row.pic,'bg:'+site);
  assert.equal(prop(g.visual342(row,true)),token);
  assert.equal(sc.art,site);assert.equal(prop(e.cueView3(sc)),token);
  if(key.startsWith('orig:')){
   const preview=e.stageView({...sc.n,choices:[]},null,sc.n);
   assert(preview.includes('--look-bg_'+site));assert.equal(prop(preview),token)
  }
  const cues=g.bookData.media.cues,old=cues[key];
  for(const cue of [{background:'mine-user'},{cg:'cg-user'},{tracks:{amb:{id:'amb-user'}}}]){
   cues[key]=cue;
   const expected=cue.tracks?token:undefined;
   see(x,site,'',expected);assert.equal(prop(e.cueView3(sc,cue)),expected)
  }
  if(old)cues[key]=old;else delete cues[key];
  custom=true;assert.equal(g.naturalBed(),'');custom=false;
  const own={art:'chapel',artwork:'mine-user.png'};
  assert.equal(g.localStage(x,own),own)
 }
 const html=e.makeGame(e.p,null,await e.inline3(e.p)),zip=Buffer.from(await(await e.winPack()).arrayBuffer());
 const desktop=read('App/game.html').toString();
 for(const [id,site] of [['L015','mine'],['L016','canal']]){
  const place=album.loc.get(site);
  assert.equal(place.no,id);assert.equal(place.state,'原圖');assert.equal(place.pic,'bg:'+site);
  assert(e.builtins3().some(b=>b.code===site));
  const src='Assets/Art/bg_'+site+'.png',png=read(src);
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[1440,720,3]);
  assert(zip.includes(Buffer.from(src))&&zip.includes(png));
  assert(html.includes('--look-bg_'+site+':url(data:image/png;base64,'+png.toString('base64')));
  const pcm=read('Assets/Audio/fx_'+site+'.wav').subarray(44),b64=pcm.toString('base64');
  assert.equal(b64,g.localFoley[site]);assert(g.bedPanel().includes('data-bed="'+site+'"'));
  for(const bundle of [desktop,html,e.kit.core])assert(bundle.includes(b64));
  assert(zip.includes(Buffer.from(b64)));
  let power=0;
  for(let i=0;i<pcm.length;i+=2)power+=(pcm.readInt16LE(i)/32768)**2;
  const db=10*Math.log10(2*power/pcm.length);
  assert(db>-38&&db<-26);assert(Math.abs(pcm.readInt16LE()-pcm.readInt16LE(pcm.length-2))<100);
  console.log(id,site,pcm.length/24000+' s',db.toFixed(1)+' dBFS')
 }
 console.log('PASS 374 west outskirts, 3 events, report outcomes, discovery, reload, sound, overrides, gallery, editor and exports')
}
check().catch(e=>{console.error(e.stack.slice(0,580));process.exitCode=1});
