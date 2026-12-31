// Keep a nested view's return point outside the saved narrative.
const stack340=[];
let lastShot340=null,recent340='';
function paneTitle340(which,title){
 const up=which!=='check'&&stack340.length?'<button class="flat" data-return340="1">‹ 返回</button>':'';
 const jump=which==='atlas342'?'<button class="flat switch342" data-modal="films342">▷ 影片觀賞</button>':which==='films342'?'<button class="flat switch342" data-modal="atlas342">美術圖鑑</button>':'';
 return '<div class="paneTitle340">'+up+'<h2>'+esc(title)+'</h2>'+jump+'<div class="feedback340" aria-live="polite" role="status"></div><button class="flat close" data-action="close" aria-label="關閉">關閉</button></div>'
}
function toPane340(key,t){
 const social=['bonds','locals','renown','track'];
 if(overlay&&overlay!==key&&!(social.includes(key)&&social.includes(overlay))&&!Object.hasOwn(inventoryTabs,overlay)&&!(/^plate/.test(overlay)&&/^plate/.test(key))){
  const pane=app.querySelector('.modal');
  stack340.push({key:overlay,y:pane?.scrollTop||0,at:Array.from(pane?.querySelectorAll('button')||[]).indexOf(t),open:Array.from(pane?.querySelectorAll('details')||[]).map(d=>d.open),filter:filter339});
  if(stack340.length>10)stack340.shift()
 }
 openBook(key);
 if(Object.hasOwn(inventoryTabs,key))app.querySelector('.packTabs [aria-pressed=true]')?.focus({preventScroll:true})
}
function parent340(){
 const st=stack340.pop();if(!st)return closeBook();
 filter339=st.filter;openBook(st.key);
 const box=app.querySelector('.modal');if(!box)return;
 Array.from(box.querySelectorAll('details')).forEach((d,i)=>d.open=!!st.open[i]);
 box.scrollTop=st.y;
 box.querySelectorAll('button')[st.at]?.focus({preventScroll:true})
}
function contain340(e){
 const items=Array.from(app.querySelectorAll('.modal :is(button:not(:disabled),input:not(:disabled),select:not(:disabled),summary,a[href])')).filter(a=>a.getClientRects().length);
 if(!items.length)return;
 const i=items.indexOf(document.activeElement);
 if(i<0||e.shiftKey&&i===0||!e.shiftKey&&i===items.length-1){
  e.preventDefault();items[e.shiftKey?items.length-1:0].focus()
 }
}
function shelfFocus340(){
 const shelf=app.querySelector('.shelfSwitch [aria-pressed=true]');
 if(!shelf)return;
 const pane=app.querySelector('.modal');
 if(pane&&pane.clientHeight<640){
  const nav=app.querySelector('.packNav340');if(nav)pane.scrollTop+=Math.max(0,shelf.getBoundingClientRect().top-nav.getBoundingClientRect().bottom-12)
 }
 shelf.focus({preventScroll:true})
}
function battleExtras340(b){
 const note=fieldNote338(b);
 return '<section class="fightExtras340" aria-label="遭遇情報">'+loot339(b)+(note?'<p class="hint338">'+esc(note)+'</p>':'')+'</section>'
}
function districtHeader340(sc){
 return '<div class="districtBar340"><button class="flat" data-nav="map">‹ 地圖</button><span>當地選擇　'+sc.choices.length+'</span>'+(marketOpen(s)?'<button class="flat" data-modal="shop">商店</button>':'')+'</div>'
}
function districtFocus340(){
 const box=app.querySelector('.actionsFrame');if(!box)return;
 if(window.innerWidth<=969){
  const dock=window.innerHeight>480?app.querySelector('.top')?.offsetHeight||60:0;
  window.scrollTo(0,Math.max(0,window.scrollY+box.getBoundingClientRect().top-dock-4));
  box.tabIndex=-1;box.focus({preventScroll:true})
 }else aim('.actionsFrame',true)
}
function backToMap340(){
 window.scrollTo(0,0);
 app.querySelector('.pin[aria-pressed=true]')?.focus({preventScroll:true})
}
function gameHelp340(){
 const rows=[
  ['三日行程','王都每天分白晝與暮色。每半日各有一次主行動與一次街巷短時。點地名移動、逛店、讀手記都不耗時間。地名旁的數字是在地行動數，紅菱形提醒有事件即將到期。'],
  ['封館與出兵','古籍館在 12 日白晝封館。研究古籍與拓印末頁各用一次主行動。12 日暮色是停兵的最後時段，13 日入夜須離城。要看個別事件的先決條件，請開地圖上的「事件與行程」。'],
  ['手記與旅誌','按 N 開手記。找到兩份互相矛盾的線索後，選「可連線」比對並記下鐵證。按 J 看已走過的旅程。長對話可用 Page Up、Page Down 翻頁或展開全文。'],
  ['旅伴與社群','按 P 查旅伴行蹤。拜訪後回到同一地點，符合條件便可邀請，最多兩人。去「選單 → 眾生往來」查看當地委託，每件耗一次街巷短時。聲望與私交會影響之後的選擇。'],
  ['背包與商店','按 B 開背包，M 逛商店。星號標示另有劇情用途的物品。武器、防具、飾品各可裝備一件。補給每回合可使用一次，不耗戰鬥行動。要物不可出售。商店每日白晝補貨，第三日入夜打烊。'],
  ['檢定與戰鬥','一般檢定擲兩顆六面骰，加上屬性修正與適用的熟練加值。達到 DC 即成功，有優勢時擲三骰取高兩顆。部分檢定可花 SP 補足差額。戰鬥先看敵人意圖，依畫面上的破勢上限選擇指令。每位旅伴每場可支援一次。按 K 看職業與專精。'],
  ['操作與聲音','數字 1–9 選行動，S 存讀檔，Esc 返回。行動後會自動儲存。工具列的聲音鍵可將遊戲靜音。在設定中把操作音效調到 0，仍可聽到已啟用的劇情聲音。']
 ];
 if(!home&&s?.arc)rows.unshift(
  ['後三部操作','下列王都行程與快捷鍵供第一章回顧。旅途中 N 或 J 開旅途手記，S 存讀檔。普通場景的 1–9 選擇行動。']);
 if(!home&&['prepare','trial'].includes(s?.arc?.id))rows.splice(1,0,
  ['公審拍證','數字 1–6 固定對應證物，重選已連線的證物可撤回。7 是留白，8 是兩件證物連線後拍出；送件才結算。三輪均採信才能翻盤；未翻盤仍能續行。理論最高分是假設餘下全數採信，另會說明以手中證物是否仍有翻盤機會。']);
 return rows.map(([title,body])=>'<h3>'+title+'</h3><p>'+body+'</p>').join('')
}
