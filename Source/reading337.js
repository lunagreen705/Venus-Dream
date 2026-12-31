// 視窗與存檔共用同一個桌面配接器。索引和快照各自有鍵，回溯僅替換行程。
function slot337(key){return STORAGE+'-v3-'+key}
function book337(key,def){
 const v=readProtected337(slot337(key),value=>{
  if(key==='meta_profile.json'){
   if(!objectSave337(value)||!['ends','streets','routes','cards'].every(k=>Array.isArray(value[k])&&value[k].every(t=>typeof t==='string')))
    throw Error('圖鑑格式有誤')
  }else restoreState337(value)
 });
 return v??def
}
const profile337=()=>book337('meta_profile.json',{ends:[],streets:[],routes:[],cards:[]});
function scanStorage337(){
 book337('meta_profile.json',null);
 for(const key of ['before','d0','d1','d2','d3','d4','d5'])book337(key,null)
}
function write337(x){
 // Check all legacy/independent snapshots before the adapter relocates any
 // inline keys. A corrupt inactive snapshot must not become an empty/new one.
 scanStorage337();
 journal337(x);
 const p=profile337();
 const add=(k,v)=>{if(v&&!p[k].includes(v))p[k].push(v)};
 if(x.arc?.final){
  add('ends',arcBook.routes.find(r=>r.id===x.arc.final).name);
  if(x.WorldState.difficulty==='iron_blood')p.iron_blood=true
 }
 if(x.node==='end'){
  add('ends',x.ending);
  if(x.WorldState.difficulty==='iron_blood'&&x.Knowledge.ch1_ending)p.iron_blood=true
 }
 for(const t of x.Knowledge.flags){
  if(t.startsWith('street_'))add('streets',t);
  if(t.startsWith('Encounter_'))add('routes',t)
 }
 for(const t of x.Knowledge.cards)add('cards',t);
 const batch={};
 const profileKey=slot337('meta_profile.json');
 if(!saveProblem337(profileKey))batch[profileKey]=JSON.stringify(p);
 const name=x.node==='wake'?'before':x.node==='hub'&&x.actions<6&&!x.flags.departure?'d'+x.actions:'';
 if(name&&!x.push337){
  const old=book337(name,null),key=slot337(name);
  if(!saveProblem337(key)&&(name==='before'||!old||old.run337!==x.run337))batch[key]=JSON.stringify(x)
 }
 if(saveProblem337(STORAGE))return false;
 batch[STORAGE]=JSON.stringify(x);
 let report;
 if(typeof localStorage.put337==='function'){
  report=localStorage.put337(batch);
  if(!report)return true; // preserve compatibility with existing adapters
 }else{
  report={written:[],failed:[],skipped:[]};
  for(const [key,v] of Object.entries(batch)){
   try{localStorage.setItem(key,v);report.written.push(key)}
   catch{protectSave337(key,'寫入失敗；本次停用重試');report.failed.push(key)}
  }
 }
 if(report.failed.length||report.skipped.length){
  // A later write can fail after an earlier independent file already succeeded.
  // Keep that distinction visible; no claim that an entire save was rolled back.
  const key='本次寫入結果';
  saveProblems337.set(key,'已寫入：'+(report.written.map(saveLabel337).join('、')||'無')+
   '；未確認：'+([...report.failed,...report.skipped].map(saveLabel337).join('、')||'無'));
  return false
 }
 saveProblems337.delete('本次寫入結果');
 return true
}
function turnBack337(key){
 if(!profile337().ends.length||!/^(?:before|d[0-5])$/.test(key))return;
 const old=book337(key,null);if(!old?.flags)return;
 promptBox('回到這一刻？','行囊、金錢、證物與同行者將回到此時。已收錄的圖鑑與手動存檔會保留。','回溯',()=>{
  s=restoreState337(old);s.run337=Date.now();home=false;overlay=null;restoringIntro=true;
  try{if(!save())notify('無法寫入進度。');render()}finally{restoringIntro=false}
 })
}
function chronicle337(){
 const p=profile337(),links=[];
 if(p.ends.length)for(const k of ['before','d0','d1','d2','d3','d4','d5']){
  const x=book337(k,null);
  if(x)links.push('<button class="flat" data-back337="'+k+'">'+(k==='before'?'離家前':esc(hours[x.actions]))+' · '+x.gold+' G</button>');
  else if(saveProblem337(slot337(k)))links.push('<button class="flat" disabled>'+esc(k==='before'?'離家前':k)+' · 已隔離</button>')
 }
 const desc={bellkeeper:'守鐘人',patrol:'巡守',ferryman:'阿渡',siege:'白銀騎士',drill:'劍偶',red:'紅單'},out={Kill:'強奪',Negotiated:'文解',Subdue:'壓服'};
 return '<h3>時序分歧樹</h3><p>'+esc(p.ends.join(' · ')||'完成任一結局後可回溯。')+'</p><div class="branch337">'+links.join('')+'</div><p>'+(p.iron_blood?'血與鐵徽記　·　':'')+'歷次旅程　街巷便條 '+p.streets.length+' / 26　·　遭遇 '+p.routes.length+'　·　人物頁 '+p.cards.length+'</p><div class="branch337">'+p.routes.map(t=>{const [,r,k]=t.split('_');return '<span>'+esc(desc[r])+' · '+esc(out[k])+'</span>'}).join('')+'</div><details><summary>留存的街巷便條</summary>'+p.streets.map(t=>{const [,id,k]=t.split('_'),row=streets[id];return row?'<p>'+esc(row[3]+'　'+row[k==='a'?9:10])+'</p>':''}).join('')+'</details>'+recoveryPanel337()
}
function journalPage337(s){
 if(s.arc)return arcJournal(s);
 const f=s.flags,k=relation337(s),words={'權力的觀察者':'誰下令？現在出錢的又是誰？','自守的異端':'對方沒答應的事，誰替他答應了？','孤絕的朝聖者':'怎樣能一個人辦完，不欠下人情？','有牽掛的信徒':'走得太久，留座的人會不會白等？','無饜的追尋者':'若停留一天，會錯過她嗎？','虔誠的狂信者':'眼前的偶然，能證明她來過嗎？','懷疑的朝聖者':'誰能獨立證實第二份證詞？'};
 const plates=board339(s,filter339);
 const strands=Object.entries(peers337).map(([id,code])=>{
  const current=k[id],cut=id!=='lorin'&&cut336(s,id);
  if(!current)return '';
  const rows=edition335.cards337[code].filter(([key])=>s.Knowledge.cards.includes(key));
  return '<details class="leaf337"><summary>'+esc(people[id]||'洛茵')+'　'+(cut?'已離隊':current===2?'託付':'初遇')+' · 已記下 '+rows.length+' 則</summary>'+rows.map(([n,line])=>'<div class="history"><small>'+n+'</small><p>'+esc(line)+'</p></div>').join('')+'</details>'
 }).join('');
 const main=persona(s);
 return '<div class="book337"><p>「'+esc(words[main]||'想在醒著的時候見她一面。')+'」</p><h3>古籍對照板</h3>'+witnessNotes350(s)+plates+'<details class="leaf337"><summary>聲望與心理批註　·　'+esc(main)+'</summary><p>'+esc(watchwords(s))+'</p><div class="branch337"><button class="flat" data-modal="renown">勢力聲望與受任</button><button class="flat" data-modal="bonds">人脈與私交</button></div></details><h3>相遇的人</h3>'+(f.registered?'<p>009　無名女子　·　只記得杯緣與灶火。'+(f.chapel?'石像沒有動。你認得那道聲音。':'')+'</p>':'')+strands+'<details class="leaf337"><summary>手記與物證</summary>'+s.discovered.map(t=>'<p>'+esc(t)+'</p>').join('')+'</details>'+notebook338(s)+chronicle337()+'</div>'
}
function difficultyBar337(s){
 return '<div class="branch337">'+[['story','敘事巡禮 · 生命 55%／傷害 60% · 頭目破勢 −1 · 開戰奧義至少 50%'],['iron_blood','血與鐵 · 原值']].map(([key,label])=>'<button data-diff337="'+key+'" class="flat" aria-pressed="'+(s.WorldState?.difficulty===key)+'">'+label+'</button>').join('')+'</div>'
}
function battleMarkup(){
 const b=s.battle,a=trials[b.kind],plan=intention(b),cost=job2(s).cost,j=vocations[s.job],p=cap337(b),max=b.maxEnemy||a.hp;
 let rows=[];
 if(b.finalChoice)rows=[['subdued','刀背壓服','留活口，收下戰利品'],['kill','順勢格殺','威名上升，無法回頭']];
 else if(b.push)rows=[['spend','孤注一擲','花費 1 SP 補足差額',s.sp<1],['pass','接受結果','承受本輪攻擊']];
 else{
  rows=[['attack','普通攻擊','必中 · 基礎 '+damage337(s,false)+' 點　破勢 '+break338(s,b,'attack')],['skill',j[1],cost+' SP · 基礎 '+damage337(s,true)+' 點　破勢 '+break338(s,b,'skill'),s.sp<cost],['guard','格擋','回復 1 SP，重擊反震 2'],['observe','觀察','看破架盾，交涉 +2'],['art',j[3],'滿槽施放 · 破勢 '+break338(s,b,'art'),b.energy<4]];
  if(a.talk){const t=attackInfo(s,'talk');rows.push(['talk',b.kind==='ferry'?'喚他阿渡':'嘗試停戰',(t.adv?'3d6 取高二':'2d6')+' · DC '+t.dc])}
  rows.push(...aids(s),['retreat','撤退','放棄戰利品'])
 }
 const btn=rows.map(([id,name,hint,no],i)=>'<button class="choice" data-battle="'+esc(id)+'" '+(no?'disabled':'')+'><span class="num">'+(i+1)+'</span><span class="ct">'+(id==='talk'?'<span class="tag339 quiet339">交涉</span>':id==='kill'?'<span class="tag339 red339">不可挽回</span>':'')+esc(name)+'<small class="check">'+esc(hint)+'</small></span></button>').join('');
 return '<section class="battleStatus duel"><div><b>'+esc(s.job)+'　'+s.hp+'/'+s.maxhp+'</b>'+meter(s.hp,s.maxhp)+'<small>SP '+s.sp+'/'+s.maxsp+'　能量 '+b.energy+'/4</small>'+meter(b.energy,4,'sp')+'</div><div><b>'+esc(a.name)+'　'+b.enemy+'/'+max+'</b>'+meter(b.enemy,max)+'<small>破勢　'+b.poise+' / '+p+'</small>'+meter(b.poise,p,'sp')+'</div><div class="forecast '+(plan.move==='重'?'danger':'')+'">第 '+b.turn+' 回　'+(b.finalChoice?'命懸一線':plan.name+' · '+plan.detail)+'</div><div class="recapLine" role="status">'+esc(b.log)+'</div></section>'+'<div class="belt"><button class="flat" data-modal="bag">補給</button><button class="flat" data-modal="settings">'+(s.WorldState.difficulty==='story'?'敘事巡禮':'血與鐵')+'</button></div><div class="orders">'+btn+'</div>'
}
