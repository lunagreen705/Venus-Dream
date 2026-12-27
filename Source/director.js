// The shot list is an isolated working copy until Apply. It never mutates the text event.
function openIllusionDesk(){
 const issue=vScreenIssues(p).find(x=>!x.warn);if(issue)return err(issue.msg);
 const box=document.createElement('dialog');box.className='ivDesk';box.setAttribute('aria-label','幻象劇場編輯器');
 const scenes=scenes3(p).filter(n=>!['orig:hub','orig:end','orig:dream1','orig:dream2'].includes(n.key)&&!n.key.startsWith('battle:'));
 const actors=Object.keys(coords).map(k=>looks[k]),art=Object.values(V.art);
 const bank=clone(p.theatre||{}),one='orig:vera';
 let key=one,idx=0,time=0,renderer=null,sheets=null,changed=false;
 const valueMap=(a,value)=>Object.entries(a).map(([k,v])=>'<option value="'+esc(k)+'" '+(k==String(value)?'selected':'')+'>'+esc(v)+'</option>').join('');
 function newShow(scene){
  return {enabled:false,title:scene.title,kind:'重大事件',bg:Math.max(0,Object.keys(V.art).indexOf(scene.art)),l:coords[scene.cast[0]?.[1]]??0,r:coords[scene.cast.at(-1)?.[1]]??3,shots:[{d:3,name:'開場',cam:'push',who:'',text:'',sound:'',fx:'',pan:0,left:0,right:0,zoom:1}]}
 }
 box.innerHTML='<div class="ivBar"><span class="ivGem">◆</span><h2>幻象劇場</h2><span class="ivRemark">第七階段　／　特殊演出</span><span id="ivCount"></span><button id="ivApply">套用至專案</button><button id="ivSave" class="gold">套用並存檔</button><button id="ivClose">關閉</button></div>'+
 '<div class="ivPlan"><label>掛接事件<select id="ivEvent"></select></label><label>演出標題<input id="ivTitle" maxlength="26"></label><label>登場理由<select id="ivKind"><option>人物初遇</option><option>重大事件</option><option>章節高潮</option></select></label><label class="ivCheck"><input type="checkbox" id="ivOn"> 啟用首遇演出</label></div>'+
 '<div class="ivBody"><div class="ivCol"><div class="ivSub"><b>分鏡</b><span id="ivTotal"></span></div><div id="ivList"></div><div class="ivBtns"><button id="ivAdd">＋ 新鏡</button><button id="ivCopy">複製</button><button id="ivUp">↑</button><button id="ivDown">↓</button><button id="ivDel">刪除</button></div></div>'+
 '<div class="ivMiddle"><div class="ivSub"><b>即時預覽</b><span id="ivTime"></span></div><canvas id="ivCanvas" width="1024" height="576"></canvas><input type="range" id="ivSeek" min="0" step="0.01" value="0" aria-label="逐鏡定位"><div class="ivBtns"><button id="ivAll" class="gold">▶ 全場試映</button><button id="ivFrom">從此鏡播放</button><button id="ivReset">還原本場</button></div><div class="ivCast"><label>背景<select id="ivBG"></select></label><label>左角<select id="ivL"></select></label><label>右角<select id="ivR"></select></label></div><div id="ivNote"></div><div id="ivStatus" role="status"></div></div>'+
 '<div class="ivSide"><div class="ivSub"><b>鏡頭調度</b><span id="ivNo"></span></div><div id="ivFields"></div><p>調整鏡長時，動作與音效落點一起移動。靴尖、落座與銅幣是酒館專用鏡頭。</p></div></div>';
 document.body.append(box);box.showModal();
 const $v=id=>box.querySelector('#iv'+id),on=(id,fn)=>{$v(id).onclick=fn},status=t=>{$v('Status').textContent=t};
 const scene=()=>scenes.find(n=>n.key===key),show=()=>bank[key],shot=()=>show().shots[idx],count=()=>Object.values(bank).filter(v=>v.enabled).length;
 function dirtyDesk(){changed=true;status('草稿尚未套用');$v('Count').textContent=count()+' 場啟用'}
 function frame(){
  const showTime=vTrack(show());$v('Seek').max=showTime.total;$v('Seek').value=time;
  $v('Time').textContent=time.toFixed(2)+' / '+showTime.total.toFixed(2)+' 秒';$v('Total').textContent=showTime.list.length+' 鏡';
  if(!sheets)return;
  if(!renderer)renderer=theatre($v('Canvas'),vLayer,...sheets,show());
  renderer(time)
 }
 function links(){
  $v('Event').innerHTML=valueMap(Object.fromEntries(scenes.map(s=>[s.key,(bank[s.key]?.enabled?'◆　':'')+s.title+' · '+s.key])),key);
  $v('Count').textContent=count()+' 場啟用'
 }
 function rows(){
  $v('List').innerHTML=vTrack(show()).list.map(({c,d,start},i)=>'<button data-iv-row="'+i+'" aria-pressed="'+(i===idx)+'"><i>'+String(i+1).padStart(2,'0')+'</i><span>'+esc(c.name||vCams[c.cam])+'<small>'+esc(c.text||vCams[c.cam])+'</small></span><em>'+d.toFixed(2)+' s</em></button>').join('');
  $v('Up').disabled=idx===0;$v('Down').disabled=idx===show().shots.length-1;$v('Del').disabled=show().shots.length<=1;$v('Add').disabled=$v('Copy').disabled=show().shots.length>=48
 }
 function fields(){
  const a=shot();
  $v('No').textContent='第 '+(idx+1)+' 鏡';
  $v('Fields').innerHTML=[['name','鏡名',15],['d','長度（秒）',.5,12,.01],['cam','鏡頭與動作',vCams],['who','說話人',8],['text','台詞',30],['fx','附加攝影效果',vFX],['sound','音效',vSnd],['zoom','倍率',.7,1.8,.01],['pan','取景偏移',-240,240,1],['left','左角位移',-180,180,1],['right','右角位移',-180,180,1]].map(([k,label,bound,max,step])=>{
   const v=a[k]??'',name=' data-iv-field="'+k+'"';
   return '<label class="'+(['cam','text','fx','sound','who'].includes(k)?'ivWide':'')+'">'+label+(typeof bound==='object'?'<select'+name+'>'+valueMap(bound,v)+'</select>':max?'<input type="number"'+name+' min="'+bound+'" max="'+max+'" step="'+step+'" value="'+esc(v)+'">':'<input'+name+' value="'+esc(v)+'" maxlength="'+bound+'">')+'</label>'
  }).join('')
 }
 function pick(i,at){
  idx=i;const q=vTrack(show()).list[i];time=at??(q.start+q.d*.55);rows();fields();frame();
  const active=$v('List').children[i];active?.scrollIntoView({block:'nearest'})
 }
 function refresh(){
  const q=show();renderer=null;links();$v('Title').value=q.title;$v('On').checked=q.enabled;$v('Kind').value=q.kind;
  $v('BG').innerHTML=valueMap(art,q.bg);$v('L').innerHTML=valueMap(actors,q.l);$v('R').innerHTML=valueMap(actors,q.r);
  $v('Note').textContent=(key===one?'只在渡鴉酒館初遇薇拉時播放。市集與日常交談不播放。':'僅在第一次進入此節點播放。請留給重要人物或劇情轉折。')+' 讀檔與「減少動畫」會略過。'+(p.media?.cues?.[key]?.film?' 本場已掛影片，劇場優先。':'');pick(0)
 }
 $v('Event').onchange=e=>{key=e.target.value;bank[key]??=key===one?clone(vOriginal):newShow(scene());refresh()};
 $v('On').onchange=e=>{show().enabled=e.target.checked;dirtyDesk();links()};
 $v('Kind').onchange=e=>{show().kind=e.target.value;dirtyDesk()};
 $v('Title').oninput=e=>{show().title=e.target.value;dirtyDesk();frame()};
 for(const [id,k] of [['BG','bg'],['L','l'],['R','r']])$v(id).onchange=e=>{show()[k]=+e.target.value;renderer=null;dirtyDesk();frame()};
 $v('List').onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.ivRow)};
 $v('Seek').oninput=e=>{time=+e.target.value;const t=vTrack(show()),i=t.list.indexOf(t.at(time));if(i!==idx)pick(i,time);else frame()};
 $v('Fields').oninput=e=>{
  const el=e.target,k=el.dataset.ivField;if(!k)return;
  const q=vTrack(show()).list[idx],fraction=(time-q.start)/q.d;
  if(el.type==='number'&&(!el.value||!el.validity.valid))return;
  shot()[k]=el.type==='number'?+el.value:el.value;
  if(k==='d'){time=q.start+fraction*shot().d;renderer=null}
  dirtyDesk();rows();frame()
 };
 $v('Fields').onchange=e=>{if(e.target.type==='number')e.target.value=shot()[e.target.dataset.ivField]};
 function reorder(fn){const arr=show().shots;const i=fn(arr);renderer=null;dirtyDesk();pick(i)}
 on('Add',()=>reorder(a=>{a.splice(idx+1,0,newShow(scene()).shots[0]);return idx+1}));
 on('Copy',()=>reorder(a=>{a.splice(idx+1,0,clone(shot()));return idx+1}));
 on('Del',()=>reorder(a=>{a.splice(idx,1);return Math.min(idx,a.length-1)}));
 for(const [id,n] of [['Up',-1],['Down',1]])on(id,()=>reorder(a=>{[a[idx],a[idx+n]]=[a[idx+n],a[idx]];return idx+n}));
 on('Reset',()=>{if(confirm('將本場還原成預設分鏡？')){bank[key]=key===one?clone(vOriginal):newShow(scene());dirtyDesk();refresh()}});
 function play(start){vPlayer(show(),kit.pics,{preview:true,start,done:why=>{if(why==='error')status('無法載入劇場素材')}})}
 on('All',()=>play(0));on('From',()=>play(vTrack(show()).list[idx].start));
 async function apply(save){
  if(Object.values(bank).some(v=>v.enabled&&!v.title.trim()))return status('請填寫已啟用演出的標題。');
  const errors=vScreenIssues({...p,theatre:bank}).filter(e=>!e.warn);if(errors.length)return status(errors[0].msg);
  if(changed){mutate(()=>{p.theatre=clone(bank)});changed=false}
  status('已套用，可繼續編輯。關閉後按 Ctrl+S 寫入硬碟。');
  if(save){status('寫入中…');await saveProject();status(unsaved?'尚未寫入，請檢查硬碟與專案狀態。':'已寫入 Project/project.json')}
 }
 on('Apply',()=>apply(false));on('Save',()=>apply(true));
 function quit(){if(changed&&!confirm('放棄尚未套用的劇場草稿？'))return;box.close();box.remove()}
 on('Close',quit);box.oncancel=e=>{e.preventDefault();quit()};
 box.onkeydown=e=>{e.stopPropagation();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();apply(true)}};
 bank[key]??=clone(vOriginal);refresh();vImages(kit.pics).then(img=>{if(!box.open)return;sheets=img;frame()}).catch(e=>status(e.message))
}
$('openIllusion').onclick=openIllusionDesk;
function vScreenIssues(project){
 const list=[];
 if(project.theatre===undefined)return list;
 if(project.theatre===null||typeof project.theatre!=='object'||Array.isArray(project.theatre))return [{msg:'幻象劇場資料有誤'}];
 const keys=new Set(scenes3(project).map(x=>x.key));
 for(const [key,v] of Object.entries(project.theatre)){
  const fail=msg=>list.push({msg:'幻象劇場 · '+key+' · '+msg});
  if(!keys.has(key))list.push({msg:'幻象劇場 · '+key+' · 事件已移除，分鏡暫留',warn:true});
  const inRange=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max;
  if(!v||typeof v.title!=='string'||typeof v.enabled!=='boolean'||!['重大事件','章節高潮','人物初遇'].includes(v.kind)||!Number.isInteger(v.bg)||!inRange(v.bg,0,3)||[v.l,v.r].some(id=>!Number.isInteger(id)||!inRange(id,0,7))){fail('請檢查標題、用途、背景及人物。');continue}
  if(!Array.isArray(v.shots)||v.shots.length<1||v.shots.length>48){fail('需有 1 到 48 個鏡頭。');continue}
  v.shots.forEach((c,i)=>{if(!c||!Object.hasOwn(vCams,c.cam)||!Object.hasOwn(vFX,c.fx)||!Object.hasOwn(vSnd,c.sound)||['name','text','who'].some(k=>typeof c[k]!=='string')||!inRange(c.d,.5,12)||!inRange(c.zoom,.7,1.8)||!inRange(c.pan,-240,240)||!inRange(c.left,-180,180)||!inRange(c.right,-180,180))fail('第 '+(i+1)+' 鏡的名稱、時長、位置或攝影設定有誤。')})
 }
 return list
}
