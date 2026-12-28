// These display preferences and view positions never enter the story state.
let filter339='all',page339=null;
function menus339(){
 const groups=[['旅人',[['status','角色','生命、屬性與裝備'],['path','職業','成長與專精　K'],['team','同行','旅伴與行蹤　P'],['bonds','人脈','信任與關係']]],
 ['記事',[['log','旅誌','行動紀錄　J'],['reading','回顧','重讀最近的對話'],['calendar','行程','事件與期限'],['locals','眾生往來','族群委託']]],
 ['鑑賞',[['atlas342','美術圖鑑','人物、地點、事件與 CG'],['films342','影片觀賞','動態漫畫與幻象劇場']]],
 ['系統',[['settings','設定','音效、閱讀與難度'],['help','玩法','操作與規則']]]];
 return groups.map(([head,rows])=>'<h3>'+head+'</h3><div class="menu339">'+rows.map(([id,t,n])=>'<button class="flat" data-modal="'+id+'">'+t+'<small>'+n+'</small></button>').join('')+'</div>').join('')+'<button class="flat home339" data-action="home">回主選單</button>'
}
function nav339(){
 if(s.arc)return '<button class="flat" data-modal="journal337">旅途手記</button><button class="flat" data-modal="saves">存讀檔</button><button class="flat" data-modal="settings">設定</button><button class="flat" data-action="home">主選單</button>';
 const ready=proof337.filter(([id,,, ,l,r])=>!s.flags[id]&&l(s)&&r(s)).length;
 return '<button class="flat" data-modal="bag">背包</button><button class="flat gold2" data-modal="journal337">手記'+(ready?'<span class="tally339" aria-label="可連線 '+ready+' 組">'+ready+'</span>':'')+'</button><button class="flat" data-modal="saves">存讀檔</button><button class="flat" data-modal="more339" aria-haspopup="dialog">選單</button>'
}
function clock339(x){
 const a=x.actions,day=11+Math.min(2,Math.floor(a/2)),main=a<windows.gate&&!x.flags.departure,short=short337(x);
 const counter=(title,on)=>'<span class="counter339 '+(on?'':'empty')+'">'+title+' <b>'+Number(on)+'</b></span>';
 return '<div class="clockBar compact337 hud339" aria-label="王都行程"><strong title="'+hours[a]+'">初雪月 '+day+' 日 · '+hours[a].split('・')[1]+'</strong>'+counter('主行動',main)+counter('街巷短時',short)+'<b class="cash339" title="1 G ＝ 1 枚銀格羅申" aria-label="銀幣餘額 '+x.gold+' G">'+x.gold+' G</b></div>'
}
function seal339(x,id){
 const book=id==='library',yard=id==='yard';
 if(!book&&!yard)return null;
 const left=(book?windows.library:windows.orders)-x.actions;
 const done=yard&&x.flags.truce;
 const label=done?'已停兵':left<=0?(book?'已封館':'已出兵'):(book?'封館':'停兵')+' · '+left;
 const tip=done?'已暫緩討伐':left<=0?label:(book?'12 日白晝封館':'12 日暮色是停兵最後時段')+'，剩 '+left+' 次主行動';
 const icon=book?'<circle cx="10" cy="10" r="8" fill="#913d3b" stroke="#edaa86"/><path d="M12 2 8 9l4 1-5 8" stroke="#ffe4bc" fill="none" stroke-width="1.7"/>':'<path d="M4 18V2m0 1 12 1-3 4 3 4-12-1" stroke="#e7bf7e" fill="#915044" stroke-width="1.6"/>';
 return {tip,html:'<small class="seal339 '+(done||left<=0?'past':left===1?'due':'')+'"><svg viewBox="0 0 20 20" aria-hidden="true">'+icon+'</svg>'+label+'</small>'}
}
function mapPin339(x,id,row,urgent){
 const [label,px,py]=row,closed=x.actions>=windows.gate;
 const crew=closed?[]:Object.keys(peers337).filter(k=>!hasMate(x,k)&&siteOf(x,k)===id);
 const seal=seal339(x,id);
 const count=closed?0:getScene({...x,place:id}).choices.filter(c=>!['pause','depart'].includes(c.to)).length;
 const here=x.place===id,hot=urgent.includes(id)&&!closed;
 const hint=[label,closed?(id==='gate'?'準備出城':'已入夜'):count+' 項在地行動',crew.map(k=>companions[k].name).join('、'),seal?.tip,hot?'限時事件':''].filter(Boolean).join('，');
 const pics=crew.map(k=>'<span class="face339" title="'+esc(companions[k].name)+'">'+spriteMarkup(k,true).replace('<div ','<span ').replace('</div>','</span>')+'</span>').join('');
 return '<button class="pin marker339 '+(hot?'urgent ':'')+(!count&&id!=='gate'?'quiet':'')+'" data-place="'+esc(id)+'" style="left:'+px+'%;top:'+py+'%" aria-pressed="'+here+'" aria-label="'+esc(hint)+'" title="'+esc(hint)+'" '+(closed&&id!=='gate'?'disabled':'')+'><span class="name339"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(sigils[id]||sigils.guild)+'"/></svg>'+esc(label)+(count?'<b>'+count+'</b>':'')+'</span>'+(seal?.html||'')+(pics?'<span class="faces339" aria-hidden="true">'+pics+'</span>':'')+'</button>'
}
function city339(sc){
 const here=Object.keys(peers337).filter(k=>s.actions<6&&!hasMate(s,k)&&siteOf(s,k)===s.place);
 const wait=here.length?'<button class="flat visitor339" data-modal="team">'+esc(here.map(k=>companions[k].name).join('、'))+' 在此　›</button>':'';
 return '<main class="main isCity"><section class="comic">'+cityMap(s)+wait+districtHeader340(sc)+choiceMarkup(sc)+quickMeet()+'</div></section><details class="travelNotes cityNotes339"><summary>旅人與行程　·　'+esc(objectives(s))+'</summary>'+notes(s,sc.voice||'')+'<div class="branch337"><button class="flat" data-modal="status">角色與屬性</button><button class="flat" data-modal="team">同行與行蹤</button><button class="flat" data-modal="locals">眾生往來</button></div></details></main>'
}
function board339(x,filter='all'){
 const rows=proof337.map(([id,title,a,b,left,right],i)=>{
  const known=!!x.flags[id],l=known||!!left(x),r=known||!!right(x);
  return {id,title,a,b,i,known,l,r,state:known?'bound':l&&r?'ready':'open'}
 });
 const n=state=>rows.filter(t=>t.state===state).length;
 const filters=[['all','全部'],['ready','可連線'],['open','待考'],['bound','已連線']].map(([id,name])=>'<button class="flat" data-filter339="'+id+'" aria-pressed="'+(id===filter)+'">'+name+' '+(id==='all'?rows.length:n(id))+'</button>').join('');
 const render=({id,title,a,b,i,known,l,r,state})=>{
  const ok=state==='ready',tag='卷 '+(i+1);
  const leaf=(heading,show,txt)=>'<div><small>'+heading+'</small><p>'+(show?'<mark>'+esc(txt)+'</mark>':'<span>此頁尚無記錄</span>')+'</p></div>';
  const text=known?'已連線　'+esc(title):ok?'對照兩頁，記下矛盾':l?'尚缺右頁旁證':r?'尚缺左頁記載':'留空待考';
  return '<article class="sheets337 '+state+'" aria-label="'+tag+'">'+leaf(tag+'　公文／宣稱說法',l,a)+leaf('現場物證／私人證詞',r,b)+'<button class="flat" data-link337="'+id+'" '+(ok?'':'disabled')+'>'+text+'</button></article>'
 };
 const emptyRows=rows.filter(t=>!t.l&&!t.r);
 const extra=filter==='all'&&emptyRows.length?'<details class="unread340"><summary>尚無記錄的卷冊　'+emptyRows.length+'</summary>'+emptyRows.map(render).join('')+'</details>':'';
 const html=rows.filter(t=>filter==='all'?(t.l||t.r):filter===t.state).map(render).join('')+extra;
 const empty={ready:'兩頁都找到線索後，便能在這裡對照。',open:'四卷都有了兩面的記錄。',bound:'還沒記下矛盾。可從「可連線」查看已收齊的兩頁。'};
 return '<section class="board339"><div class="branch337" role="group" aria-label="篩選對照卷">'+filters+'</div><div aria-live="polite">'+(html||'<p>'+empty[filter]+'</p>')+'</div></section>'
}
function filterBoard339(kind){
 if(!['all','open','ready','bound'].includes(kind))return;
 filter339=kind;
 const panel=app.querySelector('.board339');
 if(panel)panel.outerHTML=board339(s,kind);
 app.querySelector('[data-filter339="'+kind+'"]')?.focus({preventScroll:true})
}
function stamp339(x,id){
 if(!['bread','ink','z2_tea'].includes(id))return '';
 const last=qty(x,id)===1;
 return {icon:'<span class="glow337 stamp339" title="似乎還能留作他用" aria-hidden="true">✦</span>',note:'<small class="use339">'+(last?'只剩一份 · ':'')+'似乎還能留作他用</small>'}
}
function cost339(c){
 if(s.node!=='hub')return '';
 const t=c.to==='depart'?'離城':c.short?'短時 ×1':c.cost?'預計主行動 ×'+c.cost:c.time?'主行動 ×'+c.time:c.hint?.startsWith('街巷短時')?'短時委託':'';
 return t?'<span class="tag339 '+(t.includes('短時')?'quiet339':'')+'">'+esc(t)+'</span>':''
}
function choice339(c){
 const m=/^【(交涉|亮刃|留手|壓服|強奪)】/.exec(c.text);
 const label=m?.[1]||(s.node==='battleWin'?(c.flags?.keptBell?'強奪':'留手'):c.to==='battle'?'亮刃':c.settle||s.node==='altar'&&c.to==='bargain'||s.node==='cordon'&&c.roll?.success==='road'?'交涉':c.kind337==='spare'?'留手':'');
 return cost339(c)+(label?'<span class="tag339 '+(['亮刃','強奪'].includes(label)?'red339':'quiet339')+'">'+label+'</span>':'')+esc(m?c.text.slice(m[0].length):c.text)
}
function loot339(b){
 if(b.kind==='drill'||b.kind==='advancedDrill')return '<div class="prize339"><span>'+esc(b.kind==='drill'?lines360.flow337.drill:lines360.flow337.drillReward)+'</span></div>';
 const ids={bell:['hammer337','bone337'],veteranTrial:['core337'],ferry:['hook337','token337'],duel_z2_bell:['reed337'],siege337:['copy337','shell337'],red337:['blue','ore337']}[b.kind]||[];
 const coins=trials[b.kind]?.gold||0;
 if(!ids.length&&!coins)return '';
 return '<div class="prize339"><span>'+(b.kind==='bell'?'戰後擇一':'戰勝可得')+'</span>'+ids.map(id=>'<span title="'+esc(goods[id].detail)+'">'+etch(goods[id].icon)+esc(goods[id].name)+'</span>').join('')+(coins?'<span>'+coins+' G</span>':'')+'</div>'
}

// Read only what fits in the live text column. Use the browser's own CJK line
// breaking; a reader can switch to the unpaginated text at any time.
function split339(text,fits){
 const units=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter('zh-Hant',{granularity:'grapheme'}).segment(text),it=>it.segment):Array.from(text);
 const pages=[];
 for(let i=0;i<units.length;){
  let low=i+1,high=Math.min(i+400,units.length);
  while(low<high){
   const m=Math.ceil((low+high)/2);
   if(fits(units.slice(i,m).join('')))low=m;else high=m-1
  }
  let end=low;
  if(end<units.length){
   for(let k=end;k>i+Math.floor((low-i)*.62);k--){
    if(/[。？！…」』\n]/u.test(units[k-1])&&!/[、，。？！…」』；）]/u.test(units[k])){end=k;break}
   }
   while(end>i+1&&/[、，。？！…」』；）]/u.test(units[end]))end--
  }
  pages.push(units.slice(i,end).join(''));i=end
 }
 return pages
}
function paper339(raw){
 return '<div class="narrative paper339"><div class="text339">'+ptext(raw)+'</div><div hidden class="pager339"><button class="flat" data-page339="prev" aria-label="上一頁">上頁</button><span></span><button class="flat" data-page339="next" aria-label="下一頁">下頁</button><button class="flat" data-page339="full">全文</button></div></div>'
}
function layout339(){
 const o=page339;
 if(!o||!o.node.isConnected||!o.node.clientWidth)return;
 const width=o.node.clientWidth,px=getComputedStyle(o.node).fontSize;
 if(width===o.width&&px===o.px)return;
 const start=o.pages.slice(0,o.i).join('').length;
 o.px=px;o.width=width;
 const probe=document.createElement('div');probe.className='text339 probe339';
 probe.style.width=width+'px';o.node.parentElement.append(probe);
 try{
  const line=parseFloat(getComputedStyle(probe).lineHeight);
  if(!line)return;
  o.pages=split339(o.raw,chunk=>{probe.textContent=chunk.trim();return probe.scrollHeight<=3*line+2});
  if(!o.pages.length)o.pages=[o.raw];
  o.i=0;let offset=0;
  while(o.i<o.pages.length-1&&offset+o.pages[o.i].length<=start)offset+=o.pages[o.i++].length;
 }finally{probe.remove()}
 turn339()
}
function turn339(act){
 const o=page339;if(!o||!o.node.isConnected)return;
 const bar=o.bar,last=o.pages.length-1;
 if(act==='full')o.full=!o.full;
 else if(!o.full&&act)o.i=Math.max(0,Math.min(last,o.i+(act==='prev'?-1:1)));
 const full=o.full||!last;
 o.node.textContent=full?o.raw:o.pages[o.i].trim();
 bar.hidden=!last;
 bar.querySelector('span').textContent=full?'全文':(o.i+1)+' / '+(last+1);
 for(const [key,off] of [['prev',!o.i],['next',o.i===last]]){
  const b=bar.querySelector('[data-page339="'+key+'"]');b.hidden=full;b.setAttribute('aria-disabled',String(off))
 }
 bar.querySelector('[data-page339="full"]').textContent=full?'分頁':'全文';
 if(act&&!full)o.node.closest('.dialog').scrollTop=0
}
function mountReader339(){
 page339?.observer?.disconnect();page339=null;
 const node=app.querySelector('.story .text339');
 if(!node)return;
 const raw=Array.from(node.children,a=>a.textContent).join('\n');
 page339={node,raw,pages:[raw],bar:node.nextElementSibling,i:0,full:!!prefs.full339};
 layout339();
 if(typeof ResizeObserver!=='undefined'){
  page339.observer=new ResizeObserver(layout339);
  page339.observer.observe(node)
 }
}
function restore339(y,target){
 const pane=app.querySelector('.modal');if(!pane)return;
 pane.scrollTop=y;
 if(target)Array.from(pane.querySelectorAll('[data-op]')).find(t=>t.dataset.op===target.op&&t.dataset.sku===target.sku&&!t.disabled)?.focus({preventScroll:true})
}
