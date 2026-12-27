function vImages(urls){
 return Promise.all([urls.atlas,urls.sprites].map(src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error('圖集載入失敗'));im.src=src})))
}
function vLayer(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
function vClock(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function vPlayer(show,urls,opts={}){
 const clock=vTrack(show),box=document.createElement('dialog');
 box.className='ivScreen';box.setAttribute('aria-label','幻象劇場');
 box.innerHTML='<div class="ivHouse"><div class="ivLine"><span>幻 象 劇 場</span><strong></strong><button data-iv="exit">略過　Esc</button></div><div class="ivPicture"><canvas width="1280" height="720"></canvas><div class="ivCaption" aria-live="polite"></div><section class="ivAnswer" hidden></section></div><div class="ivControls"><input data-iv="seek" type="range" min="0" step=".01" value="0" aria-label="播放進度"><button data-iv="play">暫停</button><button data-iv="prev" title="上一鏡">上一鏡</button><button data-iv="next">下一鏡</button><span data-iv="time"></span><button data-iv="step">連播</button><button data-iv="sound">音效</button></div></div>';
 const el=k=>box.querySelector('[data-iv="'+k+'"]'),pic=box.querySelector('canvas'),result=box.querySelector('section'),caption=box.querySelector('.ivCaption');
 box.querySelector('strong').textContent=show.title;
 let ctx=null,clip=null,src=null,draw=null,stamp=0,running=false,closed=false,step=false,muted=!!opts.muted,raf=0,time=Math.min(clock.total-.01,opts.start||0),segment=null;
 let offset=time,still=null;
 function showStill(){
  if(!still||result.hidden)return;
  // The interactive sample returns to the two-shot, with no burned-in line.
  still(result.dataset.reply==='1'?30.12:27.58);
 }
 el('seek').max=clock.total;
 const stop=()=>{if(src){try{src.stop()}catch{}src.disconnect();src=null}};
 function enable(){if(muted||closed)return;try{ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume().catch(()=>{});if(!clip){const wave=vSounds(show);clip=ctx.createBuffer(1,wave.length,24000);clip.copyToChannel(wave,0)}}catch{muted=true}}
 let audioAnchor337=null;
 function sound(){stop();audioAnchor337=null;if(!running||muted||!clip)return;src=ctx.createBufferSource();src.buffer=clip;src.connect(ctx.destination);audioAnchor337=ctx.currentTime-time;src.start(0,time)}
 function paint(){
  if(!draw||closed)return;
  draw(time,!!opts.reduced);el('seek').value=time;el('time').textContent=vClock(time)+' / '+vClock(clock.total);
  const now=clock.at(time);if(segment!==now){segment=now;caption.textContent=[now.c.who,now.c.text].filter(Boolean).join('　')}
 }
 function pause(){running=false;cancelAnimationFrame(raf);stop();el('play').textContent='播放'}
 function end(reason){
  if(closed)return;closed=true;pause();ctx?.close().catch(()=>{});document.removeEventListener('visibilitychange',hide);box.close();box.remove();opts.done?.(reason)
 }
 function fail(err){console.warn(err);end('error')}
 function finish(){
  pause();
  if(!opts.answers){end('end');return}
  box.querySelector('.ivControls').hidden=true;el('exit').textContent='離開';result.hidden=false;result.replaceChildren();result.dataset.reply='';showStill();box.classList.add('ivDecision');pic.onclick=null;result.scrollTop=0;
  const add=(tag,word,fn)=>{const a=document.createElement(tag);a.textContent=word;if(fn)a.onclick=fn;result.append(a)};
  add('small','試演　／　不寫入遊戲進度');add('h2','你是哪一種？');
  opts.answers.forEach(([line,response],i)=>add('button',line,()=>{
    result.dataset.reply=String(i);showStill();
    result.replaceChildren();add('small','渡鴉酒館　／　薇拉');add('p',response);add('button','換個回答',finish);add('button','再看一次',()=>{box.classList.remove('ivDecision');pic.onclick=toggle;result.hidden=true;box.querySelector('.ivControls').hidden=false;el('exit').textContent='看選項';seek(0,true)});add('button','離開',()=>end('end'));result.scrollTop=0;result.querySelector('button')?.focus({preventScroll:true})
  }));result.querySelector('button')?.focus({preventScroll:true})
 }
 function tick(){
  if(!running||closed)return;
  let next=offset+(performance.now()-stamp)*.001;
  if(src&&audioAnchor337!==null&&ctx?.state==='running'){
   next=Math.max(time,ctx.currentTime-audioAnchor337);
   stamp=performance.now();offset=next;
  }
  if(step&&segment&&next>=segment.end&&segment.end<clock.total-.001){time=segment.end-.001;paint();pause();el('play').textContent='續播';return}
  time=Math.min(clock.total,next);
  try{paint()}catch(e){fail(e);return}
  if(time>=clock.total){finish();return}raf=requestAnimationFrame(tick)
 }
 function go(){
  if(closed||!draw)return;cancelAnimationFrame(raf);if(time>=clock.total)time=0;
  if(step&&segment&&segment.end-time<.003&&segment.end<clock.total)time=segment.end+.001;
  paint();running=true;stamp=performance.now();offset=time;el('play').textContent='暫停';sound();raf=requestAnimationFrame(tick)
 }
 function seek(t,play=running){pause();time=Math.max(0,Math.min(clock.total,t));paint();if(play){if(time>=clock.total)return finish();go()}}
 function hide(){if(document.hidden)pause()}
 box.stop337=()=>end('skip');box.onclose=()=>{if(!closed)end('skip')};
 const toggle=()=>{if(running)pause();else{enable();go()}};
 el('play').onclick=toggle;pic.onclick=toggle;el('seek').oninput=e=>seek(+e.target.value);
 el('prev').onclick=()=>seek(clock.list[Math.max(0,clock.list.indexOf(segment)-1)].start);
 el('next').onclick=()=>{if(segment?.end>=clock.total)finish();else if(segment)seek(segment.end+.001)};
 el('step').onclick=()=>{step=!step;el('step').textContent=step?'逐鏡':'連播'};
 const audioLabel=()=>el('sound').textContent=muted?'靜音':'音效開';
 el('sound').onclick=()=>{muted=!muted;enable();sound();audioLabel()};
 if(opts.answers)el('exit').textContent='看選項';else if(opts.preview)el('exit').textContent='結束預覽';
 el('exit').onclick=()=>opts.answers&&result.hidden?finish():end('skip');
 box.oncancel=e=>{e.preventDefault();end('skip')};
 box.onkeydown=e=>{e.stopPropagation();if(e.code==='Space'&&result.hidden){e.preventDefault();if(!e.repeat)toggle()}};
 document.body.append(box);box.showModal();document.addEventListener('visibilitychange',hide);enable();audioLabel();
 vImages(urls).then(([a,b])=>{if(closed)return;draw=theatre(pic,vLayer,a,b,show);
 if(opts.answers){
  const pose=structuredClone(show);for(const shot of pose.shots)shot.text='';
  still=theatre(pic,vLayer,a,b,pose)
 }
 if(!result.hidden){pause();showStill()}else if(!document.hidden)go();else{pause();paint()}}).catch(fail);
 return box
}
const vAnswers=[
 ['「那妳會賣我什麼？」',''],
 ['「妳挺有趣。下次我請妳喝，酒不會放涼。」','她突然笑出聲，把銅幣放在你掌心。「借你看一會兒，想留著就付四枚銀格羅申。」她指著杯口比了個圈。\n「這杯酒我可記住了。有人在舊教堂後面收購沒畫完的肖像。後窗沒上鎖，可以從那裡進去。」\n「回來記得請我。不是為了錢——只是想看看你會不會回來。」'],
 ['「我只需要情報，不需要同行人。」','']
].map(([line,response])=>[line,response||'「消息免費，因為你看起來已經被人騙得差不多了。」\n她把銅幣遞給你端詳。「想買就付四枚銀格羅申。教堂後方有一道不掛鎖的窗。至於門，我勸你別當英雄。」']);
