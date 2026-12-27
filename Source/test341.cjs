'use strict';
const fs=require('node:fs');
const {assert,loadApp}=require('./test335.cjs');
async function test(){
 const ev={},played=[],buses=[];
 document.addEventListener=(key,fn,capture)=>{if(capture)ev[key]=fn};
 window.AudioContext=class {
  constructor(){this.destination={};this.state='running'}
  createGain(){const node={gain:{value:0},connect(d){this.dest=d}};buses.push(node);return node}
  createBuffer(n,len,hz){assert.equal(n,1);assert.equal(hz,24000);let w=new Float32Array(len);return {getChannelData(){return w}}}
  createBufferSource(){return {connect(bus){this.bus=bus},start(){played.push(this)},disconnect(){},stop(){this.onended?.()}}}
 };
 const keys='app,voice341,level341,choiceHint341,selectChoice341,slideChoice341,choicePanel341,soundKind340,samples340,modal,playing340,taps340,gameSoundButton,change(data){Object.assign(prefs,data);updateGain340();refreshChoice341();storePrefs340()},closeAudio(){context340.state="closed"}';
 let g=await loadApp('game',keys);
 const press=(dataset,n=1,disabled=false)=>{
  const t={tagName:'BUTTON',dataset,disabled,getAttribute(){return null},closest(selector){return selector==='button,summary'?this:null}};
  g.app.contains=el=>el===t;
  let before=played.length;
  ev.click({target:t});
  if(dataset.voice341&&!disabled){assert.equal(played.length,before);g.selectChoice341(dataset.voice341)}
  assert.equal(played.length-before,n,JSON.stringify(dataset));
  return played.at(-1)
 };
 const voice=(k,n)=>press({voice341:k},n);
 const decide=(n,i=0)=>press({choice:String(i)},n);
 const adjust=(n,count)=>{
  const before=played.length;
  for(const type of ['input','input','change'])g.slideChoice341({type,target:{value:String(n)}});
  assert.equal(played.length-before,count)
 };
 const rms=w=>Math.sqrt(w.reduce((sum,n)=>sum+n*n,0)/2400);
 const defaultRms=rms(g.samples340('tap'));
 assert.equal(g.voice341(),'page');assert.equal(g.level341(),72);
 assert.equal(g.soundKind340({dataset:{choice:'0'}}),'choice');
 assert.match(g.modal('settings'),/劇情選項音效/);
 assert.equal((g.choicePanel341().match(/aria-pressed="true"/g)||[]).length,1);
 assert.equal(played.length,0);
 press({choice:'0'},0,true);
 const seen=new Set();
 for(const k of ['page','wood','hide']){
  const pair=[voice(k,1),decide(1,1)];
  assert.equal(decide(1).buffer,pair[0].buffer);
  assert.equal(decide(1,2).buffer,pair[1].buffer);
  assert.equal(pair[0].bus,buses[1]);assert.equal(buses[1].dest,buses[0]);
  for(const {bus,buffer} of pair){
   const wave=buffer.getChannelData();
   assert.equal(wave.length,3240);assert(wave.every(Number.isFinite));
   assert(wave[0]===0&&wave.at(-1)===0);
   assert(Math.max(...wave.map(Math.abs))<.4);
   assert(rms(wave)*bus.gain.value<defaultRms*.72&&rms(wave)>.032);
   assert.equal(bus.gain.value,.72);
   seen.add(Buffer.from(wave.buffer).toString('base64'))
  }
 }
 assert.equal(seen.size,6);assert.equal(g.taps340.size,6);assert(g.playing340.size<=5);
 voice('off',0);decide(0);assert.equal(buses[1].gain.value,0);
 assert.equal(press({op:'buy'}).bus,buses[0]);assert.equal(press({battle:'attack'}).bus,buses[0]);
 g=await loadApp('game',keys);
 assert.equal(g.voice341(),'off');decide(0);assert.match(g.choicePanel341(),/disabled/);
 voice('hide',1);adjust(43,1);assert.equal(decide(1).bus.gain.value,.43);
 g=await loadApp('game',keys);
 assert.equal(g.level341(),43);assert.equal(g.voice341(),'hide');
 adjust(0,0);voice('page',0);decide(0);press({modal:'journal337'},1);adjust(37,1);
 g.gameSoundButton.onclick();voice('wood',0);decide(0);press({},0);
 assert.match(g.choiceHint341(),/全部靜音/);g.gameSoundButton.onclick();
 g.change({fx340:0});voice('page',0);decide(0);press({},0);
 assert.match(g.choiceHint341(),/操作音效/);
 g.change({fx340:68,voice341:'toString',level341:'invalid'});
 assert.equal(g.voice341(),'page');assert.equal(g.level341(),72);
 const old=decide().bus;g.closeAudio();
 const fresh=decide().bus;assert.notEqual(old,fresh);assert.equal(fresh.gain.value,.72);
 const e=await loadApp('editor','kit,p,makeGame,inline3');
 const json=JSON.stringify(JSON.parse(fs.readFileSync('../Content/presentation/choices.json','utf8')));
 for(const game of [fs.readFileSync('../App/game.html','utf8'),e.kit.core,e.makeGame(e.p,null,await e.inline3(e.p))]){
  assert(game.includes('const choiceBank341='+json+';'));
  assert(game.includes(fs.readFileSync('choices341.js','utf8')));
  assert.equal(game.split('function selectChoice341(').length,2)
 }
 console.log('PASS choice Foley: 6 softer samples, single click, paired variations, settings, mute, reload, bus isolation, desktop/editor/HTML parity')
}
test().catch(e=>{console.error(e.stack.slice(0,500));process.exitCode=1})
