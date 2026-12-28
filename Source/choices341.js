// Choice Foley is local to each player. Never call the story or dice RNG for variations.
// choiceBank341 (embedded at build time) stores little-endian signed mono PCM, 24 kHz.
const choiceNames341={page:'紙頁輕觸',wood:'木扣輕響',hide:'皮革輕按',soft:'指腹輕叩',off:'選項靜音'};
const rotation341=new Map();
let choiceBus341=null;
function voice341(){
 const key=prefs.voice341;
 return typeof key==='string'&&Object.hasOwn(choiceNames341,key)?key:'page'
}
function level341(){
 const n=Number(prefs.level341??72);
 return Number.isFinite(n)?Math.max(0,Math.min(100,Math.round(n))):72
}
function nextChoice341(){
 const k=voice341(),i=rotation341.get(k)||0;
 rotation341.set(k,(i+1)%(k==='soft'?2:choiceBank341[k].length));
 return k+':'+i
}
function decodeChoice341(key){
 const [k,i]=key.split(':');
 if(k==='soft')return fxPCM('touch'+(+i+1));
 const raw=atob(choiceBank341[k][i]);
 const pcm=new Float32Array(raw.length/2);
 for(let j=0;j<pcm.length;j++){
  const n=raw.charCodeAt(j*2)|(raw.charCodeAt(j*2+1)<<8);
  pcm[j]=(n>=32768?n-65536:n)/32768
 }
 return pcm
}
function choiceGain341(){
 return voice341()==='off'?0:level341()/100
}
function connectChoice341(source){
 if(!choiceBus341){
  choiceBus341=context340.createGain();
  choiceBus341.connect(volume340);
  choiceBus341.gain.value=choiceGain341()
 }
 source.connect(choiceBus341)
}
function choiceHint341(){
 if(voice341()==='off')return '只關閉劇情選項聲，其他操作音效照常。';
 if(muted3)return '目前已全部靜音。解除靜音後可試聽。';
 if(!fxLevel340())return '操作音效為 0%，調高後可試聽。';
 if(!level341())return '選項音量為 0%，調高後可試聽。';
 return '點選即可試聽並套用。選項音量會隨操作音量調整。'
}
function choicePanel341(){
 const n=level341(),k=voice341();
 const buttons=Object.entries(choiceNames341).map(([key,name])=>'<button type="button" class="flat" data-voice341="'+key+'" aria-pressed="'+(k===key)+'">'+name+'</button>').join('');
 return '<section class="volume340 voices341" aria-label="劇情選項音效">'+
  '<div><label id="voiceTitle341" for="level341">劇情選項音效</label><output id="choiceLevel341" for="level341">'+(k==='off'?'已關閉':n+'%')+'</output></div>'+
  '<div class="styles341" role="group" aria-labelledby="voiceTitle341" aria-describedby="hint341">'+buttons+'</div>'+
  '<input id="level341" type="range" min="0" max="100" step="1" aria-label="選項音量" value="'+n+'" '+(k==='off'?'disabled':'')+'>'+
  '<small id="hint341" role="status">'+choiceHint341()+'</small></section>'
}
function refreshChoice341(){
 if(choiceBus341)choiceBus341.gain.value=choiceGain341();
 const slider=app.querySelector('#level341');
 if(!slider)return;
 const k=voice341();
 slider.disabled=k==='off';
 app.querySelector('#choiceLevel341').textContent=slider.disabled?'已關閉':level341()+'%';
 app.querySelector('#hint341').textContent=choiceHint341();
 for(const b of app.querySelectorAll('[data-voice341]'))b.setAttribute('aria-pressed',String(k===b.dataset.voice341))
}
function selectChoice341(k){
 if(!Object.hasOwn(choiceNames341,k))return;
 prefs.voice341=k;refreshChoice341();
 play340('choice');storePrefs340()
}
function slideChoice341(ev){
 if(voice341()==='off')return;
 prefs.level341=+ev.target.value;refreshChoice341();
 if(ev.type==='change'){play340('choice');storePrefs340()}
}
