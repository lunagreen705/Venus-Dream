// Small non-musical Foley effects. Render once, then reuse a buffer per action.
// The click bus is independent of scene music, which stops at a scene change.
const taps340=new Map(),playing340=new Set();
let context340=null,volume340=null,lastWarning340=0;
function fxLevel340(){
 const v=Number(prefs.fx340??68);
 return Number.isFinite(v)?Math.max(0,Math.min(100,Math.round(v))):68
}
function samples340(kind,rate=24000){
 if(rate===24000&&['tap','paper','back','walk'].includes(kind))return fxPCM(kind);
 const data=new Float32Array(Math.floor(.26*rate));
 let seed=7831;
 function pulse(t,len,level,hz,noise=0,fall=.1,attack=.001){
  let phase=0,lo=0;
  for(let i=0,j=Math.round(rate*t);i<len*rate&&j<data.length;i++,j++){
   const dt=i/rate,u=dt/len;
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   lo+=.57*(seed/2147483648-1-lo);
   phase+=Math.PI*2*hz*(1-u*fall)/rate;
   const mix=(1-noise)*(Math.sin(phase)+.21*Math.sin(phase*1.81))+noise*lo*1.7;
   data[j]+=level*Math.min(1,dt/attack)*Math.exp(-u*5.6)*Math.min(1,(len-dt)*950)*mix
  }
 }
 const tick=(at,vol,pitch)=>{pulse(at,.052,.34*vol,pitch,.23,.44);pulse(at,.034,.16*vol,pitch*2.29,.28,.26)};
 switch(kind){
  case 'paper':
   pulse(0,.17,.19,0,1,0,.021);pulse(.043,.135,.17,0,1,0,.013);tick(.086,.65,560);break;
  case 'coin':
   tick(0,.6,726);pulse(.012,.152,.18,2140,.035,.003);pulse(.043,.162,.15,2840,.06,.009);pulse(.044,.087,.12,1190,.11,.05);break;
  case 'seal':
   pulse(0,.145,.45,202,.22,.42);tick(.009,.8,620);pulse(.032,.068,.16,390,.21,.4);break;
  case 'metal':
   pulse(0,.12,.23,0,1,0,.014);pulse(.028,.15,.34,216,.26,.62);pulse(.03,.19,.19,1413,.09,.026);tick(.031,.55,2570);break;
  case 'walk':
   pulse(0,.12,.36,310,.42,.55);tick(.01,.72,710);pulse(.066,.082,.23,260,.35,.44);break;
  case 'back':tick(0,.81,465);pulse(.01,.078,.16,292,.08,.36);break;
  default:tick(0,1,820);pulse(.017,.067,.17,386,.12,.33)
 }
 return data
}
function soundKind340(t){
 const d=t.dataset||{};
 if(d.up342)return 'back';
 if(d.entry342!==undefined||d.tab342||d.ch342!==undefined||d.move342||d.look342!==undefined||d.modal==='atlas342'||d.modal==='films342')return 'paper';
 if(d.choice!==undefined)return 'choice';
 if(d.action==='close'||d.action==='home'||d.nav||d.return340)return 'back';
 if(d.op==='buy'||d.op==='sell'||d.action==='accept'&&pending?.target?.op==='sell')return 'coin';
 if(d.battle&&['attack','skill','art','guard','kill','subdued'].includes(d.battle))return 'metal';
 if(d.link337||d.write||d.load||d.action==='accept'||d.action==='new'||d.op)return 'seal';
 if(d.travel||d.place)return 'walk';
 if(d.page339||d.filter339||t.tagName==='SUMMARY'||['journal337','reading','log','calendar','cash','plate0','plate1','plate2','plate3'].includes(d.modal))return 'paper';
 return 'tap'
}
function fxWarn340(){
 if(!muted3&&fxLevel340()&&Date.now()-lastWarning340>8000){
  lastWarning340=Date.now();notify('音效尚未啟動，請檢查瀏覽器聲音權限，再到設定試聽。')
 }
}
function updateGain340(){
 if(volume340)volume340.gain.value=muted3?0:fxLevel340()/100;
 if(muted3||!fxLevel340())for(const source of playing340){try{source.stop()}catch{}}
}
function unlock340(){
 try{
  const Engine=window.AudioContext||window.webkitAudioContext;
  if(!Engine){fxWarn340();return}
  if(!context340||context340.state==='closed'){
   context340=new Engine({latencyHint:'interactive'});
   volume340=context340.createGain();volume340.connect(context340.destination);
   choiceBus341=null;taps340.clear();updateGain340()
  }
  const ctx=context340;
  if(ctx.state!=='running')ctx.resume()?.catch(fxWarn340);
  return ctx
 }catch{fxWarn340()}
}
function play340(kind='tap'){
 const choice=kind==='choice';
 if(muted3)return;
 const audible=fxLevel340()&&(!choice||choiceGain341());
 if(!audible&&!ambienceLevel())return;
 const ctx=unlock340();
 if(!ctx)return;
 if(!home&&currentBed?.ctx!==ctx)syncBed();
 if(!audible)return;
 try{
  const key=choice?nextChoice341():kind;
  if(!taps340.has(key)){
   const wave=choice?decodeChoice341(key):samples340(kind),buf=ctx.createBuffer(1,wave.length,24000);
   buf.getChannelData(0).set(wave);taps340.set(key,buf)
  }
  if(playing340.size>=5){const first=playing340.values().next().value;playing340.delete(first);first.stop()}
  const source=ctx.createBufferSource();
  source.buffer=taps340.get(key);
  if(choice)connectChoice341(source);else source.connect(volume340);
  source.onended=()=>{playing340.delete(source);source.disconnect()};
  playing340.add(source);source.start(0)
 }catch{fxWarn340()}
}
function volumePanel340(){
 const n=fxLevel340();
 return '<section class="volume340" aria-label="介面音效"><div><label for="fx340">操作音效　<output id="vol340" for="fx340">'+n+'%</output></label><button class="flat" data-sample340="1" '+(muted3||n===0?'disabled':'')+'>按鈕試聽</button></div><input id="fx340" type="range" min="0" max="100" step="1" value="'+n+'"><div><small>設為 0 會關閉操作與選項聲。</small><button class="flat" data-master340="1" aria-pressed="'+!muted3+'">'+(muted3?'解除靜音':'全部靜音')+'</button></div></section>'
}
function labelSound340(){
 if(!gameSoundButton)return;
 const el=gameSoundButton;el.textContent=muted3?'已靜音':'聲音開';el.title=muted3?'解除全部靜音':'將遊戲全部靜音';
 el.setAttribute?.('aria-label',el.title);el.setAttribute?.('aria-pressed',String(!muted3))
}
function storePrefs340(){
 prefs.muted340=muted3;
 if(!writeLocal(prefKey,prefs))notify('本次設定無法保留。')
}
function switchSound340(){
 muted3=!muted3;updateGain340();refreshChoice341();storePrefs340();labelSound340();
 if(muted3)mediaMixer.stop();
 else{
  play340();
  if(!home&&s)mediaMixer.play(bookData.media?.cues?.[cueKey(s)],mediaSource)
 }
 syncBed();updateBedPanel();
 const b=app.querySelector('[data-master340]');
 if(b){
  b.textContent=muted3?'解除靜音':'全部靜音';b.setAttribute('aria-pressed',String(!muted3));
  app.querySelector('[data-sample340]').disabled=muted3||!fxLevel340()
 }
}
function mountFeedback340(){
 muted3=!!prefs.muted340;
 const el=document.createElement('button');el.type='button';el.className='flat sound3';el.onclick=switchSound340;
 gameSoundButton=el;labelSound340();document.body.append(el);
 // Capture before render can detach the pressed control. Native button activation
 // via touch, mouse, Enter and shortcut .click() shares this single listener.
 document.addEventListener('click',e=>{
  const t=e.target.closest?.('button,summary');
  if(!t||t.disabled||t===el||t.closest('[inert]')||t.getAttribute('aria-disabled')==='true'||t.dataset.master340||t.dataset.bed||t.dataset.voice341||!app.contains(t)||reelOpen)return;
  play340(soundKind340(t))
 },true);
 function slide(e){
  if(e.target.id==='bedLevel')return slideBed(e);
  if(e.target.id==='level341')return slideChoice341(e);
  if(e.target.id!=='fx340')return;
  prefs.fx340=+e.target.value;updateGain340();refreshChoice341();
  app.querySelector('#vol340').textContent=fxLevel340()+'%';
  app.querySelector('[data-sample340]').disabled=muted3||!fxLevel340();
  if(e.type==='change'){storePrefs340();play340()}
 }
 document.addEventListener('visibilitychange',()=>{syncBed();updateBedPanel()});
 // A direct editor preview starts inside the scene. Its first gesture unlocks the room sound.
 document.addEventListener('pointerdown',()=>{
  if(!home&&!muted3&&ambienceLevel()&&(!context340||context340.state!=='running')&&unlock340())syncBed()
 },{capture:true,passive:true});
 app.addEventListener('input',slide);app.addEventListener('change',slide)
}
