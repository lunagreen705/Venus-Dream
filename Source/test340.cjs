'use strict';
const {assert,loadApp}=require('./test335.cjs');
const fs=require('node:fs');
async function run(){
 const events={},plays=[],levels=[];
 document.addEventListener=(key,fn,capture)=>{if(capture)events[key]=fn};
 window.AudioContext=class{
  constructor(){this.state='suspended';this.destination={}}
  createGain(){const gain={value:0};levels.push(gain);return {gain,connect(){}}}
  createBuffer(ch,n,rate){assert.equal(ch,1);assert.equal(rate,24000);const samples=new Float32Array(n);return {getChannelData:()=>samples}}
  createBufferSource(){return {connect(){},disconnect(){},start(){plays.push(this.buffer)},stop(){this.onended?.()}}}
  resume(){this.state='running';return Promise.resolve()}
 };
 const keys='app,samples340,fxLevel340,play340,soundKind340,playing340,gameSoundButton,volumePanel340,modal,gameHelp340,storePrefs340,base,setLevel(n){prefs.fx340=n;updateGain340();storePrefs340()},state(){return [muted3,fxLevel340()]},setGame(){home=false;s=base()}';
 const g=await loadApp('game',keys);
 assert.deepEqual(g.state(),[false,68]);assert.equal(plays.length,0);
 assert.equal(typeof events.click,'function');
 const press=(data,disabled=false,tagName='BUTTON')=>{
  const t={tagName,dataset:data,disabled,getAttribute(){return null},closest(sel){return sel==='button,summary'?this:null}};
  g.app.contains=a=>a===t;events.click({target:t})
 };
 const samples=new Set();
 for(const [key,data] of Object.entries({tap:{modal:'bag'},coin:{op:'buy'},metal:{battle:'skill'},paper:{page339:'next'},back:{action:'close'},seal:{write:'1'},walk:{place:'yard'}})){
  assert.equal(g.soundKind340({dataset:data}),key);
  const count=plays.length;press(data);assert.equal(plays.length,count+1);
  const v=plays.at(-1).getChannelData(0);
  const peak=Math.max(...v.map(Math.abs)),rms=Math.sqrt(v.reduce((s,x)=>s+x*x,0)/v.length);
  assert.equal(v.length,6240);assert(v.every(Number.isFinite)&&peak<1&&peak>.16&&rms>.009,key);
  assert.equal(v.at(-1),0);samples.add(peak)
 }
 assert.equal(samples.size,7);assert(g.playing340.size<=5);assert.equal(levels.length,1);
 press({modal:'settings'});assert.equal(plays[0],plays.at(-1));assert.equal(levels[0].value,.68);
 const before=plays.length;press({battle:'attack'},true);press({master340:'1'});assert.equal(plays.length,before);
 g.gameSoundButton.onclick();assert.equal(levels[0].value,0);assert(!g.playing340.size);
 press({page339:'next'});assert.equal(plays.length,before);
 assert.match(g.volumePanel340(),/解除靜音/);
 const again=await loadApp('game',keys);assert.deepEqual(again.state(),[true,68]);
 again.gameSoundButton.onclick();assert.equal(plays.length,before+1);
 again.setLevel(0);press({op:'buy'});assert.equal(plays.length,before+1);
 assert.deepEqual(again.state(),[false,0]);
 again.setLevel(42);press({});assert.equal(levels.at(-1).value,.42);
 const saved=await loadApp('game',keys);
 assert.deepEqual(saved.state(),[false,42]);
 for(let i=0;i<4;i++)assert.match(saved.modal('plate'+i),/class="albumImage340"/);
 assert.match(saved.gameHelp340(),/街巷短時/);assert.match(saved.modal('settings'),/操作音效/);
 const e=await loadApp('editor','kit,p,inline3,makeGame');
 for(const text of [fs.readFileSync('../App/game.html','utf8'),e.makeGame(e.p,null,await e.inline3(e.p))]){
  for(const piece of ['panels340.css','panels340.js','feedback340.js'])assert(text.includes(fs.readFileSync(piece,'utf8')),piece);
 }
 console.log('PASS 7 distinct UI sounds, gain, disabled & mute, repeat cap, restart, 4 portrait pages, desktop & web parity')
}
run().catch(e=>{console.error(e.message.slice(0,256),e.stack?.split('\n').slice(-2));process.exitCode=1})
