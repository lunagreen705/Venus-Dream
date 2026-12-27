// The register contains only the current chapter. Future work travels in author seeds only.
const sections342={cast:'人物',place:'地點',event:'事件',cg:'CG',craft:'美術需求',film:'影片'};
const code342={cast:'',place:'L',event:'E',cg:'CG',craft:'A',film:'V'};
const num342=n=>String(n).padStart(3,'0');
let album342=null,view342=null,back342={};
function swap342(key){
 back342[overlay]={view:view342,y:app.querySelector('.modal').scrollTop};
 const prev=back342[key];
 if(prev)view342=prev.view;
 else reset342(key==='films342'?'film':'cast');
 openBook(key);app.querySelector('.modal').scrollTop=prev?.y||0
}
function reviewHome342(){
 return '<main class="cover reviewHome342"><section class="coverArt dream"><div class="art"></div></section><section class="coverText"><div class="subtitle">SOMNIUM VENERIS　／　ART INDEX</div><h1>維納斯之夢</h1><h2>美術總覽　·　作者版</h2><p class="intro">收錄遊戲與三冊設定的美術清單，包含後續章節及結局。001–011 沿用下冊編號。012 起依製作清單編排，群體以代表人物或合照呈現。</p><div class="choices">'+menu342()+'</div></section></main>'
}
function collect342(p=bookData,plan=testSeed?.plan342||{},appendix=testSeed?.appendix343||[]){
 const R=register342,rows=[],tabs=Object.fromEntries(Object.keys(sections342).map(k=>[k,[]]));
 const assets=p.media?.assets||[],cues=p.media?.cues||{},art=a=>assets.find(x=>x.id===a);
 function put(t,name,group,state,desc,source,pic='',more={}){
  const list=tabs[t],no=code342[t]+num342(list.length+1);
  const r={t,id:rows.length,no,name,group,state,desc,source,pic,...more};
  if(!r.filter)r.filter=r.todo?'待補':r.pic||r.play?'可觀賞':'文字';
  list.push(r);rows.push(r);return r
 }
 const cast=new Map(),loc=new Map(),events=new Map();
 const look=k=>k?'look:'+k:'',bg=k=>k?'bg:'+k:'';
 function who(k,name,group,desc,asset,source,extra={}){
  const a=put('cast',name,group,asset?'立繪':'待繪',desc,source,look(asset),{key:k,todo:!asset,variants:[],...extra});
  if(byRole343.has(k)&&(!asset||a.group==='交鋒'))assign343(a,byRole343.get(k));
  cast.set(k,a);return a
 }
 for(const [k,n,g,d,img,ref] of R.cast){
  const actor=p.actors.find(a=>a.id===k);
  const a=who(k,actor?.name||n,g,d,actor?.base||img,ref);
  if(k==='milo')a.variants=[['空手',look('boy011')],['捧麵包',look('bread011')]]
 }
 for(const [id,n,d] of R.cases)who('case_'+id,n,'眾生往來',streets[id][1]+' · '+d,'','case_'+id);
 for(const [i,[id,n,d]] of R.others.entries())who('local'+i,n,'街坊與家屬',d,'','case_'+id);
 who('saltVendor','賣鹽的攤主','王都','橋頭問路和畫攤記號。','','flow337');
 const foeKey=k=>k==='bell'?'goblin':k==='ferry'?'ferry':'foe:'+k;
 for(const f of p.foes){
  if(f.id==='bell')continue;
  const crest=Object.hasOwn(crestNames338,f.look);
  const a=who(foeKey(f.id),f.name,'交鋒',f.pattern+' · '+f.line,f.look,'battle:'+f.id,{state:crest?'徽記代用':'沿用造型',todo:true});
  if(['drill','ferry'].includes(f.id))a.variants.push(['事件像素圖','trial:'+f.id])
 }
 for(const a of p.actors){
  let r=cast.get(a.id);
  if(!r)r=who(a.id,a.name,'專案人物',a.bio,a.base,'actor:'+a.id,{state:'沿用造型',todo:true});
  for(const f of a.faces||[])r.variants.push([f.name,'face:'+f.id]);
 }
 for(const a of assets.filter(a=>a.kind==='portrait')){
  const owner=cast.get(a.owner);
  if(owner){owner.variants.push([a.name,'asset:'+a.id]);owner.todo=false;owner.filter='可觀賞';owner.state='另有立繪'}
 }
 const atBase={inn:'左窗、木桶、矮桌與中央燭光。',guild:'公告牆、懸燈、階梯與深紅長旗。'};
 function place(k,n,g,d,b,ref){
  const dedicated=['temple','market','z2_port','inn','guild','chapel','dream','hearth','map'].includes(k);
  const r=put('place',n,g,dedicated?(['map','hearth'].includes(k)?'程式繪景':'原圖'):b?'借景':'待繪',d,ref,bg(b),{key:k,todo:!dedicated,back:b});
  loc.set(k,r);return r
 }
 for(const z of p.zones){
  const i=['guild','yard','library','temple','inn','market','gate','z2_port'].indexOf(z.id);
  const info=p.shops.filter(x=>x.place===z.id).map(x=>x.name);
  place(z.id,z.name,i<0?'專案地點':'王都八處',[z.desc,atBase[z.id],...info].filter(Boolean).join(' '),R.bg[z.id]||'',i<0?'zone:'+z.id:'下冊 v6・王都八處・'+z.name)
 }
 for(const [k,n,g,d,b] of R.areas)place(k,n,g,d,b,['dream','chapel'].includes(k)?'下冊 v6・場景與演出・'+n:'場景 · '+k);
 const spot=k=>loc.get(k)?.name||'',actorName=k=>cast.get(k)?.name||V.ids[k]||'';
 const labelArt=k=>spot(k)||V.art[k]||'';
 const links=new Map();
 for(const [k,ids] of Object.entries(R.links))for(const id of ids.split(' ')){
  if(!links.has(id))links.set(id,[]);links.get(id).push(k)
 }
 function scene(key,title,group,back,roles,site,info='',extra={}){
  if(['temple','market','z2_port'].includes(site)&&!extra.custom&&!Object.hasOwn(content360.journey.backgrounds,back))back=site;
  const id=key.split(':').slice(1).join(':'),cue=cues[key]||{},city=loc.get(site);
  const cg=art(cue.cg),b=art(cue.background),actual=extra.custom||b&&'asset:'+b.id||bg(back);
  const names=[...new Set([...roles,...(links.get(id)||[])].filter(k=>cast.has(k)))];
  const alt=(cue.slots||[]).filter(o=>o.art&&!o.hide).map(o=>'asset:'+o.art);
  const native=key.startsWith('orig:')&&originals342.find(x=>x.id===id);
  const lineup=native?company343(id,native.cast):roles;
  const looks=alt.length?alt:lineup.map(k=>bySkin343.has(k)?'portrait:'+k:extra.faces?.[k]||cast.get(k)?.pic).filter(Boolean).slice(0,3);
  const isCG=cg?.kind==='cg',borrow=!!(city&&back&&city.key!==back&&!b&&!extra.custom),pic=isCG?'asset:'+cg.id:actual;
  const need=names.filter(k=>cast.get(k).todo);
  const flags=[isCG?'CG':null,cue.film?'短片':null,vReady(p.theatre?.[key])?'劇場':null].filter(Boolean);
  const state=flags.join(' · ')||(borrow?'借景':need.length?'待補角色':pic?'舞台':'文字');
  const desc=[info,R.notes[id],city?'地點 · '+city.name:'',names.length?'相關人物 · '+names.map(actorName).join('、'):'',need.length?'待補造型 · '+need.map(actorName).join('、'):''].filter(Boolean).join('　');
  const r=put('event',title,group,state,desc,key,pic,{key,site,roles:names,back,need,looks:isCG||back==='hearth'?[]:looks,todo:!!(borrow||need.length),borrow,info:extra.info||'',background:b?.name||labelArt(back)});
  events.set(key,r);return r
 }
 const sorted=[...originals342].sort((a,b)=>Number(fires337.includes(b.id))-Number(fires337.includes(a.id)));
 for(const n of sorted){
  const id=n.id,override=p.patches.find(x=>x.id===id),title=override?.title||n.title;
  const social=id.startsWith('case_'),isFire=fires337.includes(id);
  const group=social?'眾生往來':id.startsWith('penny')?'兩枚銅子的委託':id.startsWith('visit_')?'旅伴再訪':n.title.startsWith('序章')?'序章':'第一章';
  const k=id.slice(5),site=social?streets[k][2]:R.location[id];
  const who=[...n.cast,...(social?[id,...R.others.flatMap(([x],i)=>x===k?['local'+i]:[])]:[])];
  const art=isFire?'hearth':id==='visit_philo'?'inn':n.art;
  const nPeers=sorted.filter(z=>z.title===n.title);
  const mark=({merchant:'初遇',merchantFail:'驗畫失敗',merchant2:'取得肖像',anger:'護鐘',altar:'石座',roadFail:'失敗分歧',road:'入林'})[id]||('第'+(nPeers.indexOf(n)+1)+'段');
  const listed=nPeers.length>1&&!override?.title?title+' · '+mark:title;
  scene('orig:'+id,listed,group,art,who,site,social?streets[k][1]:'',{info:override?.speaker||n.speaker})
 }
 for(const e of p.events)for(const n of e.nodes){
  const roles=[...(n.speaker==='narrator'&&!n.extra?[]:['hero']),n.speaker,n.extra].filter(Boolean);
  const faces={};if(n.extraLook)faces[n.extra]=look(n.extraLook);if(n.face)faces[n.speaker]='face:'+n.face;
  scene('ink:'+n.id,e.title+'・'+n.title,'地方事件',n.art,roles,R.location[n.id]||e.place,'接洽 · '+spot(e.place),{faces,custom:n.bg?'scene:'+n.id:''})
 }
 for(const [k,title,art] of R.extras){
  const roles=k==='drill'?['hero','foe:drill']:k==='ferry'?['hero','ferry']:['hub','report'].includes(k)?[]:['hero'];
  scene('orig:'+k,title,'其他事件',art,roles,k==='hub'?'map':R.location[k],k==='report'?'依交鋒對象與結果切換。':'')
 }
 for(const [id,[org,site,title]] of Object.entries(houses))scene('orig:post_'+id,title,'勢力委任',site==='temple'?'chapel':'guild',['hero'],site,org);
 for(const f of p.foes)scene('battle:'+f.id,f.name,'交鋒',f.art,['hero',foeKey(f.id)],({drill:'yard',ferry:'wharf',bell:'chapel',red337:'mine',siege337:'chapel',z2_bell:'z2_port'})[f.id],f.pattern);
 scene('street:tip','替賣鹽的攤主問路','街巷短時','inn',['hero','saltVendor'],'market','畫商攤位的記號。');
 scene('street:tea','雨中的薑糖茶','同行片段','',['hero','lorin'],'','暮色時把薑糖茶留給洛茵。');
 for(const [keys,text] of Object.entries(exchanges)){
  const roles=keys.split('+');
  put('event',roles.map(actorName).join('與'),'同行片段','對話',text,'exchanges · '+keys,'',{roles})
 }
 for(const m of edition335.mem)put('event',m.name,'身世記憶','回憶',m.answer,'memory:'+m.key,'',{key:'memory:'+m.key,roles:['hero'],related:m.node.includes(':')?m.node:'orig:'+m.node});
 for(const [k,title] of Object.keys(endings337).entries())put('event',title,'章末與分歧','結局',k===4?'米洛支線的獨立結局。':'第一章結局分歧。','ending:'+endings337[title],'',{related:k===4?'ink:quiet':'orig:end'});
 function used(id){
  return Object.entries(cues).filter(([,c])=>cueRefs(c).some(([a])=>a===id)).map(([k])=>k)
 }
 for(const a of assets){
  const uses=used(a.id),desc=[a.group,a.variant,a.pose,a.face,a.costume,a.state,actorName(a.owner),a.tags].filter(Boolean).join(' · ');
  if(a.kind==='cg')put('cg',a.name,a.group||'其他','原圖',desc,a.file||a.id,'asset:'+a.id,{uses,key:a.id});
  if(a.kind==='portrait'||a.kind==='background')put('craft',a.name,mediaKinds[a.kind],'專案原圖',desc,a.file||a.id,'asset:'+a.id,{uses});
  if(a.kind==='film')put('film',a.name,'動態漫畫',a.detail||a.ext.toUpperCase(),[a.group,a.variant,a.tags].filter(Boolean).join(' · '),a.file||a.id,'',{uses,play:'film',key:a.id})
 }
 for(const [key,q] of Object.entries(p.theatre||{})){
  if(!q?.shots)continue;
  const ok=vReady(q),art=['inn','guild','chapel','dream'][q.bg];
  const entry=events.get(key);
  let at=0;
  const shots=q.shots.map((c,i)=>{
   const from=at;at+=Number(c.d||0);
   return (c.name||vCams[c.cam]||'分鏡')+'　'+from.toFixed(2)+'–'+at.toFixed(2)+' 秒'+(c.text?'　'+c.text:'')
  });
  put('film',q.title,'幻象劇場',ok?q.shots.length+' 鏡 · '+vTrack(q).total.toFixed(1)+' 秒':'未啟用',q.kind+' · '+(entry?.name||key),key,bg(art),{key,play:ok?'theatre':'',todo:!ok,uses:[key],looks:entry?.looks||[],shots})
 }
 const props=(n,g,d,src,pic,stat,todo)=>put('craft',n,g,stat,d,src,pic,{todo});
 for(const g of p.wares)props(g.name,'裝備與物品',g.desc,'ware:'+g.id,'icon:'+(goods[g.id]?.icon||'parcel'),'圖示',false);
 for(const n of R.relics)props(n,'劇情要物','要物欄已有文字，另列專屬圖稿需求。','relics','','待繪',true);
 for(const [k,n,a,b] of proof337)props(n,'證物對照',a+'　／　'+b,'proof:'+k,'','待繪',true);
 for(const g of p.careers)props(g.name+'・'+g.art,'戰鬥美術','奧義剪影。','下冊 v6・戰鬥美術','','待繪',true);
 for(const [g,n,d,src] of R.plans)props(n,g,d,src,'',g==='插畫提案'?'提案':g==='分鏡待製'?'待分鏡':'待繪',true);
 for(const ch of p.actors)for(const f of ch.faces)props(ch.name+'・'+f.name,'人物差分','專案自訂立繪。',f.id,'face:'+f.id,'原圖',false);
 for(const e of p.events)for(const n of e.nodes)if(n.bg)props(n.title,'自訂背景',e.title,'ink:'+n.id,'scene:'+n.id,'原圖',false);
 const extended=new Map(appendix.map(row=>[row[2],row]));
 for(const [t,g,ref,name,desc,state] of plan.rows||[]){
  const x=put(t,name,g,state,desc,ref,'',{future:true,todo:!['地圖參照','連戲參照'].includes(state)});
  if(t==='place'){
   const k=({'灰堰村':'village','軍教聯合審判席':'trial','主堰核心':'weir'})[name];
   if(k)Object.assign(x,{pic:bg(k),state:'原圖',filter:'可觀賞',todo:false,back:k})
  }
  if(t==='cast'&&extended.has(name)){
   const row=extended.get(name);
   assign343(x,row);
   if(row[5])x.desc=row[5]
  }
  if(t==='craft'&&g==='跨部差分'&&appendix.length){
   const key=name==='賽維爾・胸蠟破裂'?'p067wax':name==='卡修斯・銀釘鎖眉'?'p065':'';
   if(key)Object.assign(x,{pic:'portrait:'+key,state:'立繪',filter:'可觀賞',todo:false})
  }
 }
 for(const r of tabs.cast){
  const alias=plan.aliases?.[r.name]||plan.actorAliases?.[r.key];
  if(typeof alias==='string')r.alias=alias
 }
 const same=new Map();
 function cross(...xs){
  for(const x of xs.filter(Boolean)){if(!same.has(x.id))same.set(x.id,new Set());for(const y of xs)if(y&&y!==x)same.get(x.id).add(y)}
 }
 for(const r of tabs.event){
  if(r.future){
   cross(r,...rows.filter(x=>x.future&&x.source===r.source&&x.t!=='event'));
   for(const x of [...tabs.cast,...tabs.place])if(x.name.length>=2&&r.desc.includes(x.name))cross(r,x);
  }
  for(const c of tabs.craft)if(c.source.split(' / ').some(k=>r.key&&[k,'orig:'+k,'ink:'+k].includes(r.key)))cross(r,c)
 }
 for(const r of tabs.craft){
  if(r.group.includes('分鏡')){if(r.group.includes('畫商')||r.name==='肖像商人')cross(cast.get('merchant'),r);if(r.group.includes('守鐘')||r.name==='守鐘人')cross(cast.get('goblin'),r)}
  if(r.name==='洛茵收掌')cross(cast.get('lorin'),r);
  if(plan.figure&&r.name.startsWith(plan.figure))cross(cast.get('lily'),r);
  if(r.group==='跨部差分')for(const x of tabs.cast)if(x.name.split('・')[0]===r.name.split('・')[0])cross(x,r)
 }
 for(const [name,keys] of plan.connections||[]){
  const r=tabs.event.find(x=>x.future&&x.name===name);
  if(r)for(const k of keys)cross(r,cast.get(k))
 }
 return {rows,tabs,loc,cast,events,same}
}


// Browse without writing game state or playing a scene. Source images stay embedded
// once even when the same landscape appears in dozens of thumbnails.
function atlas342(){
 return album342??=collect342()
}
function reset342(t){
 view342={tab:t,term:'',group:'',state:'',detail:null,history:[],variant:0};
 return view342
}
function menu342(){
 const b=(k,g,n,d)=>'<button class="choice" data-modal="'+k+'"><span class="num">'+g+'</span><span class="ct">'+n+'<small class="check">'+d+'</small></span></button>';
 return b('atlas342','✧','美術圖鑑','人物 001 起 · 地點 · 事件 · CG')+b('films342','▷','影片觀賞','動態漫畫 · 幻象劇場')
}
const artPos342={inn:'0 0',guild:'100% 0',chapel:'0 100%',dream:'100% 100%'};
function tiny342(ref){
 const j=ref.indexOf(':'),kind=ref.slice(0,j),k=ref.slice(j+1);
 if(kind==='portrait')return artSpan343(k);
 if(kind==='look'){
  if(Object.hasOwn(crestNames338,k))return badge338(k);
  if(!Object.hasOwn(spriteIndex,k))return '';
  const i=spriteIndex[k],single=['boy011','bread011','lily','nun010'].includes(k);
  const style=single?'background-image:var(--look-'+k+');background-size:contain;background-position:center':'--sx:'+i%4/3*100+'%;--sy:'+(i>=4?100:0)+'%';
  return '<span class="pixel actor342" style="'+style+'" aria-hidden="true"></span>'
 }
 if(kind==='trial')return '<canvas width="40" height="64" data-trial342="'+esc(k)+'"></canvas>';
 if(kind==='icon')return etch(Object.hasOwn(engravings,k)?k:'parcel');
 if(kind==='bg'){
  if(Object.hasOwn(content360.journey.backgrounds,k))return '<span class="art" style="background:var(--look-bg_'+k+') center/cover no-repeat"></span>';
  if(k==='hearth'||k==='map')return '<span data-svg342="'+k+'"></span>';
  if(Object.hasOwn(artPos342,k))return '<span class="art" style="background-position:'+artPos342[k]+'"></span>';
  return ''
 }
 if(['asset','face','scene'].includes(kind))return '<img alt="" data-img342="'+esc(ref)+'">';
 return ''
}
function visual342(row,large=false){
 const pic=large&&row.variants?.[view342.variant]?.[1]||row.pic;
 const group=row.t==='cast'||pic.startsWith('portrait:')?'person':row.t==='craft'&&pic.startsWith('icon:')?'icon':'wide';
 const basePic=tiny342(pic);
 const figures=row.looks?.length?'<span class="players342">'+row.looks.map(tiny342).join('')+'</span>':'';
 const placeholder='<span class="blank342" aria-hidden="true">✧<small>'+esc(row.state)+'</small></span>';
 return '<span class="visual342 '+group+'342'+(large?' large342':'')+'" role="img" aria-label="'+esc(row.name+' · '+row.state)+'">'+(basePic||placeholder)+figures+'</span>'
}
function hydrate342(root){
 if(!root)return;
 for(const el of root.querySelectorAll('[data-img342]')){
  const [kind,k]=el.dataset.img342.split(':');
  const src=kind==='asset'?mediaSource(k):kind==='face'?bookData.actors.flatMap(a=>a.faces).find(a=>a.id===k)?.img:bookData.events.flatMap(e=>e.nodes).find(n=>n.id===k)?.bg;
  const missing=()=>{el.parentNode?.classList.add('missing342');el.remove()};
  el.onerror=missing;if(src)el.src=src;else missing()
 }
 for(const el of root.querySelectorAll('[data-trial342]'))trialSprite(el.getContext('2d'),el.dataset.trial342);
 let uid=0;
 for(const el of root.querySelectorAll('[data-svg342]')){
  const token='art342_'+(++uid)+'_';
  const svg=el.dataset.svg342==='map'?plate:hearth337({title:''},'fire337').match(/<svg[\s\S]*?<\/svg>/)?.[0]||'';
  el.innerHTML=svg.replace(/id="([^"]+)"/g,'id="'+token+'$1"').replace(/url\(#/g,'url(#'+token).replace(/href="#/g,'href="#'+token)
 }
}
function related342(r){
 const a=atlas342(),list=[];
 function add(x){if(x&&r!==x&&!list.includes(x))list.push(x)}
 if(r.t==='event'){
  add(a.loc.get(r.site));for(const id of r.roles||[])add(a.cast.get(id));
  for(const x of [...a.tabs.cg,...a.tabs.film])if(x.uses?.includes(r.key))add(x);
  add(a.events.get(r.related))
 }else if(r.t==='place'||r.t==='cast'){
  if(r.key)for(const x of a.tabs.event)if(r.t==='cast'?x.roles?.includes(r.key):x.site===r.key)add(x);
  if(r.t==='cast')for(const x of a.tabs.craft)if(x.name.startsWith(r.no+' '))add(x)
 }
 for(const x of a.same.get(r.id)||[])add(x);
 for(const k of r.uses||[])add(a.events.get(k));
 if(r.t==='craft'){
  for(const k of r.source.split(' / '))add(a.events.get(k)||a.events.get('orig:'+k)||a.events.get('ink:'+k));
  if(r.group==='人物造型')add(a.tabs.cast.find(x=>r.name.startsWith(x.no+' ')))
 }
 return list
}
function match342(){
 const v=view342,q=v.term.trim().toLocaleLowerCase().split(/\s+/);
 return atlas342().tabs[v.tab].filter(r=>{
  if(v.group&&r.group!==v.group)return false;
  if(v.tab==='cast'&&/^\d{3,}$/.test(q[0])&&q[0]!==r.no)return false;
  if(v.state==='pic'&&!r.pic&&!r.play||v.state==='todo'&&!r.todo||v.state==='future'&&!r.future||v.state==='now'&&r.future)return false;
  const hay=[r.no,r.name,r.alias,r.group,r.desc,r.source,r.state,r.key,r.info,r.background,r.variants?.map(z=>z[0]).join(' '),r.shots?.join(' ')].join(' ').toLocaleLowerCase();
  return q.every(s=>hay.includes(s))
 })
}
function entry342(r){
 const tall=r.t==='cast',cin=r.t==='film',wide=r.t==='cg'||cin;
 const sub=r.t==='event'?(atlas342().loc.get(r.site)?.name||r.group):r.group;
 const note=r.future?'設定 · '+(r.state==='設定稿'?'事件':r.state):r.t==='place'&&r.state==='借景'?'借用'+(atlas342().loc.get(r.back)?.name||'底圖'):r.state;
 if(cin){
  const poster=r.play==='film'?atlas342().tabs.cg.find(x=>r.uses.some(k=>x.uses.includes(k))):null;
  return '<article class="screen342">'+(poster||r.pic?visual342(poster||r):'<div class="screenBlank342">▷</div>')+'<div><small>'+esc(r.no+'　'+r.group)+'</small><h3>'+esc(r.name)+'</h3><p>'+esc(r.state)+'</p><div class="links342">'+(r.play?'<button class="flat gold2" data-play342="'+r.id+'">▶　播放</button>':'')+'<button class="flat" data-entry342="'+r.id+'">'+(r.shots?'查看分鏡':'影片資料')+'</button></div></div></article>'
 }
 const hasPic=!!r.pic;
 return '<button type="button" class="tile342 '+(hasPic?'illustrated342':'type342')+'" data-entry342="'+r.id+'">'+
  (hasPic?visual342(r):'')+'<span class="caption342"><span class="line342"><b>'+r.no+'</b><em'+(r.todo?' class="need342"':'')+'>'+esc(note)+'</em></span><strong>'+esc(r.name)+'</strong><small>'+esc(sub)+(r.variants?.length>1?' · '+r.variants.length+' 款':'')+'</small>'+(!hasPic&&r.desc?'<span class="brief342">'+esc(r.desc)+'</span>':'')+'</span></button>'
}
function result342(){
 const v=view342,rows=match342(),type=v.tab;
 const tip=type==='cast'?(testSeed?.plan342?'含後續設定 · 001–011 沿用下冊，012 起為美術暫編':'001–011 沿用下冊 · 012 起暫編'):null;
 const plan=type==='cg'?'<div class="links342 pending342"><span>待製美術</span>'+['插畫提案','畫商分鏡','守鐘人分鏡','十線終幕構圖'].map(g=>{
   const n=atlas342().tabs.craft.filter(r=>r.group===g).length;
   return n?'<button class="flat" data-plan342="'+esc(g)+'">'+esc(g)+' '+n+'</button>':''
 }).join('')+'</div>':'';
 return '<div class="total342"><span role="status">'+esc(sections342[type])+'　'+rows.length+' / '+atlas342().tabs[type].length+'</span><span>'+(tip||({cast:'點選人物查看造型與相關事件',place:'借景標示目前共用的底圖',event:'舞台預覽含劇情提示',cg:'所有原圖可直接放大',craft:'提案與待製圖稿分列',film:'播放不會改變進度'})[type])+'</span></div>'+plan+
 (type==='cast'&&!v.group&&!v.state&&!v.term&&rows.length>11?'<div class="jump343"><button class="flat" data-start343="12">從 012 開始　›</button><small>點人物看全身立繪，按 ← → 逐一翻閱。'+(testSeed?.plan342?'未載明的服飾與配色為美術提案。':'')+'</small></div>':'')+
 (rows.length?'<div class="grid342 '+type+'List342">'+rows.map(entry342).join('')+'</div>':'<div class="empty342">'+(atlas342().tabs[type].length?'找不到相符項目。<button class="flat" data-reset342="1">顯示全部</button>':'這個專案尚未收錄這類素材。')+'</div>')
}
function sheet342(){
 const a=atlas342(),v=view342,r=a.rows[v.detail];
 if(r)return detail342(r);
 const isFilm=v.tab==='film',groups=[...new Set(a.tabs[v.tab].map(x=>x.group))];
 const nav=isFilm?['',...groups].map(g=>'<button class="flat" data-ch342="'+esc(g)+'" aria-pressed="'+(g===v.group)+'">'+esc(g||'全部')+' <small>'+(g?a.tabs.film.filter(x=>x.group===g).length:a.tabs.film.length)+'</small></button>').join(''):
 Object.entries(sections342).filter(([k])=>k!=='film').map(([k,n])=>'<button class="flat" data-tab342="'+k+'" aria-pressed="'+(k===v.tab)+'">'+n+' <small>'+a.tabs[k].length+'</small></button>').join('');
 const field=(id,name,opts,val)=>'<select data-field342="'+id+'" aria-label="'+name+'">'+opts.map(([k,n])=>'<option value="'+esc(k)+'" '+(val===k?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>';
 return '<div class="bar342"><div class="tabs342" role="group" aria-label="分類">'+nav+'</div><div class="find342">'+
  '<input type="search" data-search342="1" aria-label="搜尋本類" placeholder="搜尋編號、名稱或關鍵字" value="'+esc(v.term)+'">'+
  (isFilm?'':field('group','細分類',[['','所有分類'],...groups.map(k=>[k,k])],v.group)+field('state','美術狀態',[['','所有狀態'],['pic','有圖可看'],['todo','待補美術'],...(testSeed?.plan342?[['now','本章清單'],['future','三冊延伸']]:[])],v.state))+
  '<button class="flat" data-reset342="1">重設</button></div></div><div class="results342">'+result342()+'</div>'
}
function detail342(r){
 const v=view342,list=match342(),index=list.indexOf(r),related=related342(r);
 const move=(x,name)=>'<button class="flat" data-move342="'+x+'" '+(index<0||!list[index+x]?'disabled':'')+'>'+name+'</button>';
 const versions=r.variants?.length?r.variants:[];
 const choices=versions.length?[...(versions.some(x=>x[1]===r.pic)?[]:[['基本造型',r.pic]]),...versions]:[];
 const nav=choices.length>1?'<div class="links342">'+choices.map(([label,ref],i)=>'<button class="flat" data-look342="'+i+'" aria-pressed="'+(i===v.variant)+'">'+esc(label)+'</button>').join('')+'</div>':'';
 const art=choices.length?{...r,variants:choices}:r;
 const hint=r.t==='place'&&r.todo&&r.back?'借用底圖 · '+aName342(r.back):r.t==='event'&&r.background?('舞台參照 · '+r.background+(r.borrow?'（借景）':'')):'';
 const batch=r.t==='place'&&register342.batches[r.key];
 const tag=[r.no,r.group,r.future?'三冊延伸':'',r.state,batch?'補景批次 '+batch:''].filter(Boolean).join('　／　');
 return '<div class="view342"><div class="tools342"><button class="flat" data-up342="1">‹ '+(v.history.length?'返回上一頁':'回到清單')+'</button>'+(index<0?'':move(-1,'上頁')+move(1,'下頁'))+'</div>'+
  '<div class="body342 '+(r.t==='cg'?'folio342':'')+'">'+(r.pic?visual342(art,true):'')+
  '<div class="text342"><small>'+esc(tag)+'</small><h3>'+esc(r.name)+'</h3>'+(r.alias?'<small>'+esc(r.alias)+'</small>':'')+nav+
  (r.play?'<button class="flat gold2" data-play342="'+r.id+'">▶　播放</button>':'')+
  (r.t==='cg'?'<button class="flat" data-zoom342="1" aria-pressed="false">放大原圖</button>':'')+
  (r.key==='foe:drill'?'<p class="inscription343">胸前刻字　「請別刺臉」</p>':'')+
  (r.desc?'<p>'+esc(r.desc)+'</p>':'')+(hint?'<p>'+esc(hint)+'</p>':'')+
  (r.t==='event'&&r.looks?.length?'<small>關聯角色示意，實際出場依分歧而定。</small>':'')+
  (r.shots?'<ol class="shots342">'+r.shots.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>':'')+
  (r.source?'<div class="ref342">'+esc(r.source)+'</div>':'')+'</div></div>'+
  (related.length?'<h4>相關條目</h4><div class="links342">'+related.map(x=>'<button class="flat" data-entry342="'+x.id+'">'+esc(x.no+'　'+x.name)+'</button>').join('')+'</div>':'')+'</div>'
}
function aName342(k){return atlas342().loc.get(k)?.name||V.art[k]||k}
function content342(type){
 if(!view342||(type==='films342')!==(view342.tab==='film'))reset342(type==='films342'?'film':'cast');
 return '<section class="gallery342">'+sheet342()+'</section>'
}
function redraw342(focus,partial=false,y=0){
 const pane=app.querySelector('.modal'),host=pane?.querySelector(partial?'.results342':'.gallery342');
 if(!host)return;
 host.innerHTML=partial?result342():sheet342();hydrate342(host);
 if(focus)host.querySelector(focus)?.focus({preventScroll:true});
 pane.scrollTop=y
}
function up342(){
 const v=view342;
 if(!v||v.detail==null)return false;
 const old=v.history.pop();
 if(old){Object.assign(v,old);redraw342('[data-up342]',false,old.y)}
 else{
  v.detail=null;
  const sel='[data-entry342="'+v.back+'"]';
  redraw342(sel,false,v.y);
  const b=app.querySelector(sel),m=app.querySelector('.modal');
  if(b&&m){
   const z=b.getBoundingClientRect(),p=m.getBoundingClientRect(),top=m.querySelector('.bar342')?.getBoundingClientRect().bottom||p.top;
   if(z.bottom<top+16||z.top>p.bottom-16)m.scrollTop+=z.top-top-12
  }
 }
 return true
}
function watch342(id){
 const r=atlas342().rows[id];if(reelOpen||r?.t!=='film'||!r.play)return;
 const previous=document.activeElement,scene=s;
 const done=()=>{
  previous?.focus?.({preventScroll:true});
  if(!muted3&&!home&&s&&scene===s)mediaMixer.play(bookData.media?.cues?.[cueKey(s)],mediaSource)
 };
 const ok=r.play==='film'?showFilm({film:r.key},done,true):vShow(r.key,done,true);
 if(!ok)notify('這段影片目前無法播放。')
}
function handle342(t){
 const d=t.dataset,v=view342;
 if(d.play342!==undefined)return watch342(+d.play342);
 if(d.plan342){reset342('craft');view342.group=d.plan342;redraw342('.tabs342 [aria-pressed=true]');return}
 if(d.tab342||d.reset342||d.ch342!==undefined){
  const next=d.tab342||v.tab;reset342(next);
  if(d.ch342!==undefined)view342.group=d.ch342;
  redraw342('.tabs342 [aria-pressed=true]');return
 }
 if(d.start343){const start=match342().find(x=>x.no==='012');if(start)handle342({dataset:{entry342:String(start.id)}});return}
 if(d.entry342!==undefined){
  const y=app.querySelector('.modal').scrollTop;
  if(v.detail!=null)v.history.push({detail:v.detail,variant:v.variant,y,back:v.back});
  else{v.y=y;v.back=+d.entry342}
  v.detail=+d.entry342;v.variant=0;redraw342('[data-up342]');return
 }
 if(d.up342)return up342();
 if(d.move342){const i=match342().indexOf(atlas342().rows[v.detail]),next=match342()[i+Number(d.move342)];if(next){v.detail=next.id;v.back=next.id;v.variant=0;redraw342('[data-up342]')}return}
 if(d.look342!==undefined){v.variant=+d.look342;redraw342('[data-look342="'+v.variant+'"]');return}
 if(d.zoom342){
  const big=app.querySelector('.folio342 .visual342').classList.toggle('zoomed342');
  t.setAttribute('aria-pressed',String(big));t.textContent=big?'縮回全圖':'放大原圖'
 }
}
function mount342(){
 app.addEventListener('input',e=>{
  if(e.target.dataset?.search342){view342.term=e.target.value;redraw342('',true)}
 });
 app.addEventListener('change',e=>{
  const k=e.target.dataset?.field342;if(k==='group'||k==='state'){view342[k]=e.target.value;redraw342('',true)}
 })
}
