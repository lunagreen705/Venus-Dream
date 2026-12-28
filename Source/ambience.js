// The exported game carries mono PCM so the first tap never waits on a file request.
// All transitions use the audio clock. The loops share the UI context, not its volume.
const placesAudio={home:'room',gate:'air',town:'street',bridge:'river',library:'book',yard:'yard',market:'street',mine:'mine',canal:'canal'};
const bedNames={room:'清晨窗邊',air:'城門風聲',street:'王都街巷',river:'橋下流水',book:'古籍翻頁',yard:'木劍演練',mine:'廢礦落石',canal:'石階滴水'};
const bedBuffers=new Map();
let currentBed=null,fadingBed=null,audition='',sampleTimer=null;
function fxPCM(key){
 const bytes=atob(localFoley[key]),pcm=new Float32Array(bytes.length/2);
 for(let i=0;i<pcm.length;i++){
  const word=bytes.charCodeAt(i*2)|(bytes.charCodeAt(i*2+1)<<8);
  pcm[i]=(word<<16>>16)/32768
 }
 return pcm
}
function ambienceLevel(){
 const n=Number(prefs.ambience??32);
 return Number.isFinite(n)?Math.round(Math.max(0,Math.min(n,100))):32
}
function naturalBed(){
 if(home||!s||s.arc)return '';
 const cue=bookData.media?.cues?.[cueKey(s)];
 if(cue?.tracks?.amb?.id||cue?.background||cue?.cg)return '';
 if(s.node==='hub')return Object.hasOwn(placesAudio,s.place)?placesAudio[s.place]:'street';
 const stage=app.querySelector('.story .stage');
 if(!stage||stage.querySelector('.art')?.style?.backgroundImage)return '';
 const site=Object.keys(placesAudio).find(k=>stage.classList.contains(k));
 return placesAudio[site]||''
}
function stopBed(entry,seconds=0){
 if(!entry)return;
 const {source,bus,ctx}=entry,now=ctx.currentTime;
 if(seconds&&ctx.state==='running'){
  bus.gain.cancelScheduledValues(now);
  bus.gain.setValueAtTime(bus.gain.value,now);
  bus.gain.linearRampToValueAtTime(0,now+seconds);
  source.stop(now+seconds+.02)
 }else{
  try{source.stop()}catch{}
  source.disconnect();bus.disconnect()
 }
}
function setBed(id,immediate=false){
 const ctx=context340,level=ambienceLevel()/100;
 if(muted3||!level||document.hidden||reelOpen||!ctx||ctx.state==='closed'){id='';immediate=true}
 if(currentBed&&currentBed.ctx===ctx&&currentBed.id===id){
  const param=currentBed.bus.gain;
  if(level!==currentBed.level){
   param.cancelScheduledValues(ctx.currentTime);
   param.setTargetAtTime(level,ctx.currentTime,.025);currentBed.level=level
  }
  return
 }
 if(currentBed||immediate){
  stopBed(fadingBed);
  fadingBed=immediate?null:currentBed;
  stopBed(currentBed,immediate?0:.38);
  currentBed=null
 }
 if(!id||!Object.hasOwn(bedNames,id))return;
 if(!bedBuffers.has(id)){
  const pcm=fxPCM(id),buffer=ctx.createBuffer(1,pcm.length,12000);
  buffer.getChannelData(0).set(pcm);bedBuffers.set(id,buffer)
 }
 const bus=ctx.createGain(),source=ctx.createBufferSource();
 source.buffer=bedBuffers.get(id);source.loop=true;
 source.connect(bus);bus.connect(ctx.destination);
 bus.gain.setValueAtTime(0,ctx.currentTime);
 bus.gain.linearRampToValueAtTime(level,ctx.currentTime+(audition ? .1 : .48));
 const entry={source,bus,id,ctx,level};
 source.onended=()=>{
  source.disconnect();bus.disconnect();
  if(fadingBed===entry)fadingBed=null;
  if(currentBed===entry)currentBed=null
 };
 source.start();currentBed=entry
}
function resetAudition(){
 clearTimeout(sampleTimer);sampleTimer=null;audition=''
}
function syncBed(){
 if(overlay!=='settings'||muted3||!ambienceLevel()||document.hidden||reelOpen)resetAudition();
 try{setBed(audition||naturalBed())}catch{fxWarn340()}
}
function bedPanel(){
 const buttons=Object.entries(bedNames).map(([id,label])=>'<button type="button" class="flat" data-bed="'+id+'" aria-pressed="'+(audition===id)+'" '+(muted3||!ambienceLevel()?'disabled':'')+'>'+label+'</button>').join('');
 return '<section class="volume340 voices341 ambience" aria-label="場景環境音"><div><label for="bedLevel">場景環境音</label><output id="bedValue" for="bedLevel">'+ambienceLevel()+'%</output></div>'+
  '<input id="bedLevel" type="range" min="0" max="100" step="1" value="'+ambienceLevel()+'">'+
  '<div class="styles341" role="group" aria-label="試聽環境音">'+buttons+'</div><small id="bedHint" role="status">'+bedHint()+'</small></section>'
}
function bedHint(){
 if(muted3)return '目前已全部靜音。';
 if(!ambienceLevel())return '環境音已關閉。調高音量即可試聽。';
 return audition?'試聽中 · '+bedNames[audition]+'　再按一次停止。':'點選試聽 6 秒，結束後回到原場景。調到 0 可關閉環境音。'
}
function updateBedPanel(){
 const out=app.querySelector('#bedValue');
 if(!out)return;
 out.textContent=ambienceLevel()+'%';
 app.querySelector('#bedHint').textContent=bedHint();
 for(const b of app.querySelectorAll('[data-bed]')){
  b.disabled=muted3||!ambienceLevel();b.setAttribute('aria-pressed',String(b.dataset.bed===audition))
 }
}
function sampleBed(id){
 if(muted3||!ambienceLevel()||!Object.hasOwn(bedNames,id))return;
 const stop=audition===id;
 resetAudition();
 if(!stop){
  if(!unlock340())return;
  audition=id;
  sampleTimer=setTimeout(()=>{resetAudition();syncBed();updateBedPanel()},6000)
 }
 syncBed();updateBedPanel()
}
function slideBed(ev){
 prefs.ambience=+ev.target.value;
 if(ambienceLevel()&&!muted3)unlock340();
 syncBed();updateBedPanel();
 if(ev.type==='change')storePrefs340()
}
