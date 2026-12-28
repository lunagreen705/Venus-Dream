'use strict';
const {assert,loadApp}=require('./test335.cjs');
const fs=require('node:fs');
async function check(){
 const nodes=[];
 window.AudioContext=class{
  state='running';destination={};currentTime=1;
  createBuffer(ch,n,hz){const samples=new Float32Array(n);return {hz,getChannelData:()=>samples}}
  createGain(){
   const gain={value:1,cancelScheduledValues(){},setValueAtTime(v){this.value=v},
    linearRampToValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v}};
   return {gain,connect(dest){this.dest=dest},disconnect(){}}
  }
  createBufferSource(){
   return {connect(bus){this.bus=bus},start(){nodes.push(this)},disconnect(){this.free=true},
    stop(time){this.stopAt=time;if(!time)this.onended?.()}}
  }
 };
 const keys=`app,bookData,getScene,choose,visitPlace,vStart,collect342,visual342,ambienceLevel,bedPanel,slideBed,
 sampleBed,play340,syncBed,selectChoice341,switchSound340,localFoley,voice341,bedNames,
 select(x){s=x;home=!x;overlay=null}, scene(x){s=x;home=false;return stage(getScene(x))},
 preview(on){overlay=on?'settings':null;syncBed()}, film(on){reelOpen=on;syncBed()},
 level(n){prefs.fx340=n;updateGain340()}, live(){return currentBed}, fading(){return fadingBed}`;
 const g=await loadApp('game',keys);
 const start=(node,place,at=0,rules=[])=>g.vStart({mode:'original',node,place,at,rules,job:'戰士',gold:18});
 const step=(x,to)=>{
  const c=g.getScene(x).choices.find(c=>c.to===to);
  assert(c,x.node+' → '+to);return g.choose(x,c,()=>.99)
 };
 const e=await loadApp('editor','p,kit,scenes3,cueView3,fields(node){sim={node,place:node===\'pause\'?\'guild\':\'temple\',guard:0};return testFields335()}');
 assert.match(e.fields('pause'),/古籍館/);assert.match(e.fields('lucien'),/石橋下/);
 const scenes=e.scenes3(e.p),album=g.collect342(g.bookData,require('../Content/author/art.json'));
 const byPlace={gate:'depart case_demon case_gob linen post_north',bridge:'deliver refuge pennyBridge',home:'past1 past2 past3 wake',town:'pause'};
 const prop=v=>v.match(/data-prop="([^"]+)"/)?.[1];
 for(const [place,keys] of Object.entries(byPlace)){
  const rows=album.tabs.event.filter(r=>r.site===place);
  assert.deepEqual(rows.map(r=>r.key).sort(),keys.split(' ').map(k=>'orig:'+k).sort());
  for(const row of rows){
   const id=row.key.slice(5),x=start(id,place);
   assert.equal(row.pic,'bg:'+place);assert.equal(row.borrow,false);
   const scene=g.scene(x);
   if(id!=='pause')assert.equal(g.getScene(x).art,place);
   assert.equal(prop(g.visual342(row)),prop(scene),id);
   if(['linen','post_north'].includes(id))continue;
   const sc=scenes.find(a=>a.key===row.key);
   assert.equal(sc.art,place);assert.equal(prop(e.cueView3(sc)),prop(scene))
  }
 }
 for(const z of g.bookData.zones){
  const hub=g.visitPlace(start('hub',z.id),z.id);
  assert.equal(g.getScene(step(hub,'pause')).art,z.id)
 }
 const hub=start('hub','gate',3,[{type:'rep',key:'north',value:2}]);
 assert.equal(g.getScene(step(hub,'post_north')).art,'gate');
 const healer=step(hub,'lucien');
 assert.equal(g.getScene(healer).art,'bridge');
 assert.equal(g.getScene(step(healer,'lucien2')).art,'bridge');
 assert.equal(g.getScene(start('lucien','temple')).art,'temple');
 hub.life.work.dressing=true;
 const l=step(hub,'linen'),back=step(l,'hub');
 assert.equal(prop(g.scene(l)),'linen2');
 assert(!g.getScene(back).choices.some(c=>c.to==='linen'));
 assert.equal(prop(g.scene(step(back,'depart'))),'linen1');
 const leaving=start('depart','gate',5);
 assert(!prop(g.scene(leaving)));assert(g.scene(leaving).includes('duskPlate'));
 leaving.flags.truce=true;assert.equal(prop(g.scene(leaving)),'column');
 assert(g.scene(start('depart','gate',6)).includes('nightPlate'));
 assert.equal(prop(g.scene(start('pennyBridge','bridge'))),'cobbler');
 assert.equal(prop(g.scene(start('deliver','bridge'))),'soup');
 assert(!prop(g.scene(start('refuge','bridge'))));
 assert.equal(g.ambienceLevel(),32);
 assert.equal((g.bedPanel().match(/data-bed="/g)||[]).length,8);
 const desktop=fs.readFileSync('../App/game.html','utf8');
 for(const [name,base64] of Object.entries(g.localFoley)){
  assert(desktop.includes(base64)&&e.kit.core.includes(base64));
  const wav=fs.readFileSync('../Assets/Audio/fx_'+name+'.wav');
  assert.equal(wav.subarray(44).toString('base64'),base64);
  if(Object.hasOwn(g.bedNames,name)){
   assert.equal(wav.readUInt32LE(24),12000);
   assert(Math.abs(wav.readInt16LE(44)-wav.readInt16LE(wav.length-2))<2200)
  }
 }
 let art='',custom=false;
 g.app.querySelector=sel=>sel==='.story .stage'?{classList:{contains:k=>k===art},querySelector:()=>({style:{backgroundImage:custom?'url(user.png)':''}})}:null;
 const enter=x=>{g.select(x);art=g.getScene(x).art;g.syncBed()};
 g.level(0);enter(start('past1','home'));g.play340();
 const room=g.live();
 assert.equal(room.id,'room');assert.equal(room.source.buffer.hz,12000);
 assert(room.source.loop);assert.equal(room.bus.gain.value,.32);
 enter(start('past2','home'));assert.equal(g.live(),room);
 enter(start('deliver','bridge'));assert.equal(g.live().id,'river');assert.equal(g.fading(),room);
 enter(start('depart','gate'));assert(room.source.free);assert.equal(g.live().id,'air');
 g.preview(true);g.sampleBed('yard');assert.equal(g.live().id,'yard');
 g.sampleBed('yard');assert.equal(g.live().id,'air');
 g.sampleBed('book');g.preview(false);assert.equal(g.live().id,'air');
 g.switchSound340();assert(!g.live()&&!g.fading());
 g.switchSound340();assert.equal(g.live().id,'air');
 g.film(true);assert(!g.live());g.film(false);assert.equal(g.live().id,'air');
 document.hidden=true;g.syncBed();assert(!g.live());document.hidden=false;
 g.bookData.media.cues['orig:depart']={tracks:{amb:{id:'own'}}};
 g.syncBed();assert(!g.live());delete g.bookData.media.cues['orig:depart'];
 custom=true;g.syncBed();assert(!g.live());custom=false;
 const set=n=>g.slideBed({type:'change',target:{value:String(n)}});
 set(0);assert(!g.live());set(42);assert.equal(g.live().bus.gain.value,.42);
 // Both west locations share the mixer's cancellation and priority rules.
 const pit=g.vStart({mode:'duel',foe:'red337',job:'戰士',at:0,gold:18,rules:[]});
 enter(pit);const pitBed=g.live();assert.equal(pitBed.id,'mine');
 g.syncBed();assert.equal(g.live(),pitBed);
 enter(start('scout','gate'));const steps=g.live();assert.equal(steps.id,'canal');
 enter(start('side','gate'));assert.equal(g.live(),steps);
 g.preview(true);g.sampleBed('mine');assert.equal(g.live().id,'mine');
 g.sampleBed('canal');assert.equal(g.live().id,'canal');
 g.switchSound340();assert(!g.live()&&!g.fading());
 g.switchSound340();g.preview(false);assert.equal(g.live().id,'canal');
 document.hidden=true;g.syncBed();assert(!g.live()&&!g.fading());
 document.hidden=false;g.syncBed();assert.equal(g.live().id,'canal');
 g.film(true);assert(!g.live()&&!g.fading());g.film(false);
 assert.equal(g.live().id,'canal');enter(start('road','gate'));assert(!g.live());
 g.level(75);g.selectChoice341('soft');const a=nodes.at(-1);g.play340('choice');
 assert.notEqual(a.buffer,nodes.at(-1).buffer);assert.equal(a.buffer.hz,24000);
 g.select(null);g.syncBed();assert(!g.live());
 const again=await loadApp('game',keys);
 assert.equal(again.voice341(),'soft');assert.equal(again.ambienceLevel(),42);
 console.log('PASS 373 third batch + bridge, 13 events, 8 districts, props, 8 loops, natural controls, previews, transitions, mute, overrides and reload')
}
check().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1})
