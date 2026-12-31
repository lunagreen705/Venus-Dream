function choiceKey360(id,entry){
 const ids=edition335.choiceIds[id]||[];
 if(entry.choiceId)return ids.includes(entry.choiceId)?entry.choiceId:undefined;
 return ids[edition335.labels[id]?.indexOf(entry.source)]
}
const defaults2=structuredClone(content360.defaults.defaults2);
// Shared project format. Values remain data even when bundled in a downloadable game.
const V=structuredClone({...content360.defaults.V,flags:{...edition335.flags,...content360.defaults.V.flags}});
Object.assign(V.art,content360.journey.backgrounds);
const looks={...V.ids,lily:'009 無名女子',nun010:'010 洛茵修女',boy011:'011 米洛・空手',bread011:'011 米洛・麵包'};
function extraActor(p,n){
 if(!n.extra||n.extra===n.speaker||n.extra==='hero')return null;
 const a=byId(p.actors,n.extra);
 return {name:a?.name||V.ids[n.extra],look:n.extraLook||a?.base||n.extra};
}
function optionsFor(p,k){
 return ({memory:names2(p,'memories'),present:names2(p,'actors'),done:Object.fromEntries(p.events.map(e=>[e.id,e.title])),flag:V.flags,rel:{...V.friends,...Object.fromEntries(p.actors.map(a=>[a.id,a.name]))},mate:{...names2(p,'actors'),elin:'艾莉諾',philo:'菲洛',vera:'薇拉',lucien:'路西恩'},rep:V.houses,h:V.hidden,attr:V.stats,item:names2(p,'wares'),job:Object.fromEntries(p.careers.map(x=>[x.name,x.name]))})[k];
}
function boolRule(k){return ['tag','flag','memory','present','mate','done','job'].includes(k)}
function vState(s){return s.quill??={tags:{},done:{},bonds:{}}}
function vMatch(s,r){
 const q=vState(s),k=r.key;
 const n=({memory:q.recall?.[k],present:r.type==='present'&&siteOf(s,k)===s.place,tag:q.tags['$'+k],flag:s.flags[k],mate:s.life.team.includes(k),done:q.done[k],job:s.job===k,at:s.actions,gold:s.gold,rel:s.relation[k]??q.bonds[k],rep:s.web.renown[k],h:s.hidden[k],attr:s.attr[k],item:s.pack.bag[k]})[r.type]||0;
 return boolRule(r.type)?!!n===!!r.value:r.op==='='?n===r.value:r.op==='<='?n<=r.value:n>=r.value;
}
const cleanRaster=x=>typeof x==='string'&&/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(x);
function vInspect(p){
 inspect375(p);
 const issues=[],own=(a,k)=>Object.hasOwn(a,k),bad=(msg,id='',warn=false)=>issues.push({msg,id,warn});
 if(!p||p.format!=='venus-studio-2'||!Array.isArray(p.events)||!Array.isArray(p.actors)||!Array.isArray(p.patches))throw Error('請選擇編輯器匯出的專案 JSON。');
 issues.push(...verifyWorld(p),...mediaValidate(p));
 const seen=new Set(),flags=new Set(),requests=[];
 function uniq(id){if(!/^[a-z][a-zA-Z0-9_-]{1,64}$/.test(id)||seen.has(id)||own(Object.prototype,id)||own(V.ids,id)||['hub','end','cancel','narrator'].includes(id))throw Error('識別碼重複或不合法。');seen.add(id)}
 function types(x,strings,arrays=[]){
  if(!x||strings.some(k=>typeof x[k]!=='string')||arrays.some(k=>!Array.isArray(x[k])))throw Error('資料欄位不完整，請使用相同版本的專案。')
 }
 const num=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 function rules(rs,id,fx=false){
  for(const r of rs){
   types(r,['type','key','op']);const k=r.type,o=optionsFor(p,k);
   if(!own(fx?V.effect:V.cond,k)||!['>=','<=','='].includes(r.op)||!num(r.value,-9999,9999)||boolRule(k)&&!num(r.value,0,1))throw Error('規則欄位不合法');
   if(o&&!own(o,r.key))bad('有條件或結果引用已刪除的對象',id);
   if(['secret','tag'].includes(k)&&!r.key.trim())bad('請填入標記或線索名稱',id);
   if(k==='tag'){if(fx&&r.value)flags.add(r.key);else if(!fx&&r.value)requests.push([id,r.key])}
   if(fx&&k==='item'&&!num(r.value,-99,99))bad('物品增減需在 −99 至 99 之間',id);
   if(k==='at'&&!num(r.value,0,6))bad('時段必須在 0 至 6 之間',id);
  }
 }
 types(p,['title','id']);uniq(p.id);
 if(!p.title.trim())bad('專案需要名稱');
 if(!p.events.length&&!p.patches.length)bad('尚無事件或原作改寫','',true);
 for(const a of p.actors){
  types(a,['id','name','bio','base'],['faces']);uniq(a.id);
  if(!a.name.trim()||!own(looks,a.base))bad('請檢查角色名稱與造型',a.id);
  for(const f of a.faces){types(f,['id','name','img']);uniq(f.id);if(!cleanRaster(f.img))throw Error('立繪格式不正確');if(!f.name.trim())bad('差分圖檔或名稱不正確',a.id)}
 }
 for(const e of p.events){
  types(e,['id','title','place'],['nodes','when']);uniq(e.id);
  if(!e.nodes.length)throw Error('事件必須有入口');
  if(!e.title.trim()||!byId(p.zones,e.place)||!num(e.start,0,5)||!num(e.stop,e.start,5))bad('事件名稱、地點或起訖時段有誤',e.id);
  rules(e.when,e.id);if(e.when.some(r=>r.type==='done'&&r.key===e.id&&r.value))bad('事件不能要求先完成自己',e.id);
  const ids=new Set(e.nodes.map(n=>n.id)),edges=new Map(),leads=new Set();
  for(const n of e.nodes){
   types(n,['id','title','text','voice','speaker','art','face','bg'],['choices']);uniq(n.id);
   const a=p.actors.find(x=>x.id===n.speaker);
   if(n.extra!==undefined&&(typeof n.extra!=='string'||n.extra==='hero'||n.extra===n.speaker||(n.extra&&!own(V.ids,n.extra)&&!byId(p.actors,n.extra))))bad('同場人物已不存在',n.id);
   if(n.extraLook!==undefined&&(typeof n.extraLook!=='string'||(n.extraLook&&!n.extra)||(n.extraLook&&!own(looks,n.extraLook))))bad('同場造型已不存在',n.id);
   if(!n.title.trim()||!n.text.trim())bad('場景標題或內文空白',n.id);
   if(!a&&n.speaker!=='narrator'&&!own(V.ids,n.speaker)||n.face&&!a?.faces.some(f=>f.id===n.face))bad('角色或差分已不存在',n.id);
   if(n.bg&&!cleanRaster(n.bg))throw Error('背景圖格式不正確');if(!own(V.art,n.art))bad('場景圖不正確',n.id);
   const targets=new Set();edges.set(n.id,targets);
   if(n.choices.length>9)bad('超過九個選項，後續選項需用滑鼠或觸控操作',n.id,true);
   if(!n.choices.length)bad('請至少安排一個選項',n.id);
   for(const c of n.choices){
    types(c,['text','to','stat','fail','ending','skill'],['when','fx']);
    if(!c.text.trim())bad('選項文字空白',n.id);
    if(!num(c.time,0,6)||c.stat&&(!own(V.stats,c.stat)||!num(c.dc,1,40)))bad('請檢查耗時與檢定難度',n.id);
    rules(c.when,n.id);rules(c.fx,n.id,true);
    for(const target of c.foe?[c.to,c.fail,...(byId(p.foes,c.foe)?.talk?[c.peace]:[])]:c.stat?[c.to,c.fail]:[c.to]){
     if(['hub','end','cancel'].includes(target))leads.add(n.id);
     else if(!ids.has(target))bad('選項缺少有效的下一幕',n.id);
     else targets.add(target);
     if(target==='end'&&!c.ending.trim())bad('請填寫結局名稱',n.id);
     if(target==='cancel'&&(n!==e.nodes[0]||c.fx.length||c.time||c.stat||c.foe))bad('暫離僅限入口，且不能有代價、結果或檢定',n.id);
    }
   }
   if(!n.choices.some(c=>!c.when.length&&!c.time&&!c.fx.some(r=>['item','gold'].includes(r.type)&&r.value<0)))bad('選項可能全被鎖住，遊戲會提供安全離場',n.id,true);
  }
  const reach=new Set([e.nodes[0].id]);for(const id of reach)for(const t of edges.get(id))reach.add(t);
  let changed=true;while(changed){changed=false;for(const [id,ts] of edges)if(!leads.has(id)&&[...ts].some(t=>leads.has(t))){leads.add(id);changed=true}}
  for(const n of e.nodes){if(!reach.has(n.id))bad('沒有分支通往這一幕',n.id,true);if(!leads.has(n.id))bad('此處沒有通往地圖或結局的出口',n.id)}
 }

 for(const e of p.events){
  const linked=e.when.filter(r=>r.type==='done'&&r.value===1).map(r=>r.key);
  const visited=new Set(linked);
  for(const k of visited){
   if(k===e.id&&!linked.includes(k))bad('事件前置條件循環，無法觸發',e.id);
   const other=p.events.find(a=>a.id===k);
   if(!other)continue;
   if(other.start>e.stop)bad('前置事件開始時，此事件已過期',e.id);
   for(const r of other.when)if(r.type==='done'&&r.value)visited.add(r.key)
  }
 }
 const patched=new Set();
 for(const x of p.patches){
  types(x,['id','title','speaker','text','voice'],['labels']);
  if(!/^(?:[a-zA-Z0-9]+|(?:visit|case)_[a-z]+)$/.test(x.id)||patched.has(x.id))throw Error('原作段落代碼不符');patched.add(x.id);

   const checkSource=l=>{
    types(l,['source','text']);
    if(l.when!==undefined){types(l,[],['when']);rules(l.when,x.id)}
    if(l.fx!==undefined){types(l,[],['fx']);rules(l.fx,x.id,true)}
    if(l.jump&&!(edition335.routes[x.id]||[]).includes(l.jump))bad('原作跳轉不適用於本幕',x.id);
    if(!choiceKey360(x.id,l))bad('選項已更名，請在原作頁重新選擇或還原本段',x.id,true)
   };
   for(const l of x.labels)checkSource(l);
   if(x.variants!==undefined){
    types(x,[],['variants']);
    for(const v of x.variants){types(v,['text','mode','speaker','voice'],['when']);rules(v.when,x.id);if(!['append','replace'].includes(v.mode))bad('原作版本模式錯誤',x.id)}
   }
   if(x.branches!==undefined){
    types(x,[],['branches']);
    for(const l of x.branches){checkSource(l);if(!l.text.trim()||!choiceKey360(x.id,l))bad('新分支需要選項文字及原作來源',x.id)}
   }
 }
 for(const [id,k] of requests)if(!flags.has(k))bad('未找到設定「'+k+'」的選項',id,true);
 return issues;
}
// v3. The editable project stores references, never binary payloads.
const mediaKinds={film:'動態漫畫',portrait:'人物立繪',background:'場景',cg:'劇情 CG',bgm:'背景音樂',se:'音效',amb:'環境音',voice:'語音'};
const mediaExt={mp4:'video/mp4',webm:'video/webm',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',mp3:'audio/mpeg',ogg:'audio/ogg',wav:'audio/wav',m4a:'audio/mp4',flac:'audio/flac'};
const cueChoices={
 time:{base:'原圖',dawn:'黎明',day:'白晝',dusk:'暮色',night:'深夜'},
 weather:{clear:'晴',mist:'霧',rain:'雨',snow:'雪'},
 light:{base:'原光',candle:'燭火',moon:'月暈',shadow:'逆光'},
 camera:{still:'固定',push:'緩推',pan:'橫移',pull:'拉遠'},
 transition:{cut:'切換',fade:'淡入',wipe:'揭幕',ink:'墨暈'},
 frame:{full:'整頁',comic:'斜線分格',window:'畫中畫'},
 focus:{center:'中央',left:'左側',right:'右側'}
};
const mediaTracks=['bgm','amb','se','voice'];
const mediaPath=a=>'assets/'+a.id+'.'+a.ext;
const cueDefault=()=>({time:'base',weather:'clear',light:'base',camera:'still',transition:'cut',frame:'full',focus:'center',duration:1600,shake:0,zoom:100,slots:[],tracks:{}});
const trackDefault=k=>({id:'',gain:k==='amb'?25:k==='bgm'?40:75,loop:['bgm','amb'].includes(k),fadeIn:0,fadeOut:0});
function mediaSheet(p){return p.media??={version:3,assets:[],cues:{}}}
function cueRefs(c){
 const r=[[c.film,'film'],[c.background,'background'],[c.cg,'cg'],...(c.slots||[]).map(a=>[a.art,'portrait']),...mediaTracks.map(k=>[c.tracks?.[k]?.id,k])];
 return r.filter(([id])=>id)
}
function mediaValidate(project){
 const m=project.media,issues=[],ids=new Map();
 if(!m)return issues;
 const problem=(msg,warn=false)=>issues.push({msg,warn});
 if(m.version!==3||!Array.isArray(m.assets)||!m.cues||typeof m.cues!=='object'||Array.isArray(m.cues))throw Error('素材表格式錯誤');
 const range=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
 for(const a of m.assets){
  if(!a||typeof a.id!=='string'||!/^a_[a-zA-Z0-9_-]{1,80}$/.test(a.id)||ids.has(a.id)||!Object.hasOwn(mediaKinds,a.kind)||!Object.hasOwn(mediaExt,a.ext)||typeof a.name!=='string'||typeof a.ext!=='string'||typeof a.kind!=='string'||!range(a.bytes,1,64000000)||typeof a.hash!=='string'||!(/^[a-f0-9]{64}$/.test(a.hash)))throw Error('素材編號、雜湊、類型或大小不正確');
  if((a.kind==='film')!==mediaExt[a.ext].startsWith('video/')||mediaTracks.includes(a.kind)!==mediaExt[a.ext].startsWith('audio/'))throw Error('素材分類和格式不一致');
  for(const f of ['source','license','author','pose','face','costume','state','group','variant','owner','tags','file'])if(a[f]!=null&&typeof a[f]!=='string')throw Error('素材備註格式錯誤');
  ids.set(a.id,a);
  if(!a.license?.trim()||!a.source?.trim())problem('來源或授權待補 · '+a.name,true);
 }
 for(const [key,c] of Object.entries(m.cues)){
  if(!/^(orig|ink|battle):[a-zA-Z0-9_-]{1,80}$/.test(key)||!c||typeof c!=='object'||!Array.isArray(c.slots||[])||(c.slots||[]).length>4)throw Error('分鏡資料格式錯誤');
  if(key.startsWith('ink:')&&!project.events.some(e=>e.nodes.some(n=>n.id===key.slice(4))))problem('找不到演出場景 · '+key);
  for(const [k,d] of Object.entries(cueChoices))if(c[k]!=null&&!Object.hasOwn(d,c[k]))throw Error('演出選項不正確 · '+k);
  for(const [k,lo,hi] of [['duration',0,15000],['shake',0,16],['zoom',100,180]])if(c[k]!=null&&!range(c[k],lo,hi))problem(key+' · '+k+' 超出範圍');
  for(const z of c.slots||[])if(!range(z.x,0,100)||!range(z.y,-25,65)||!range(z.scale,25,180))problem(key+' · 站位超出範圍');
  if(c.film&&(!range(c.filmStart??0,0,86400)||!range(c.filmEnd??0,0,86400)||(c.filmEnd&&c.filmEnd<=(c.filmStart||0))||!['','doubt','faith','hunger'].includes(c.filmWhen??'')))problem(key+' · 影片時間或播放條件錯誤');
  for(const [id,kind] of cueRefs(c))if(ids.get(id)?.kind!==kind)problem('遺失或類別不符 · '+key+' / '+id);
  for(const k of mediaTracks){
   const t=c.tracks?.[k];if(!t)continue;
   if(!range(t.gain,0,100)||!range(t.fadeIn,0,15000)||!range(t.fadeOut,0,15000)||typeof t.loop!=='boolean')problem(key+' · 音量或淡入淡出時間有誤');
  }
 }
 return issues;
}
function mediaStyle(el,c,src,preview=false){
 if(!el||!c)return;
 const cfg={...cueDefault(),...c};
 el.classList.add('vStage');
 for(const [k,choices] of Object.entries(cueChoices))el.dataset[k]=Object.hasOwn(choices,cfg[k])?cfg[k]:Object.keys(choices)[0];
 el.style.setProperty('--dur',cfg.duration+'ms');el.style.setProperty('--jolt',cfg.shake+'px');el.style.setProperty('--zoom',String(cfg.zoom/100));
 if(cfg.shake){el.classList.add('vJolt');el.querySelector('.art')?.classList.add('vShock')}
 const art=el.querySelector('.art');
 if(art&&src(cfg.background))Object.assign(art.style,{backgroundImage:'url("'+src(cfg.background)+'")',backgroundSize:'cover',backgroundPosition:'center'});
 const layer=(name)=>{const item=el.ownerDocument.createElement('div');item.className=name;el.append(item);return item};
 layer('vLight');layer('vWeather');
 const row=el.querySelector('.spriteRow');
 if(row&&cfg.slots.length){
  row.classList.add('vPlaced');
  Array.from(row.children).forEach((wrap,i)=>{
   const z=cfg.slots[i];if(!z)return;
   Object.assign(wrap.style,{left:z.x+'%',bottom:z.y+'%',transform:'translateX(-50%) scale('+z.scale/100+')',visibility:z.hide?'hidden':'visible'});
   const a=wrap.querySelector('.pixel,.sprite,img');
   if(a&&src(z.art)){
    const prev=a.querySelector('canvas,svg');if(prev)prev.style.display='none';
    if(a.tagName==='IMG')a.src=src(z.art);
    else Object.assign(a.style,{backgroundImage:'url("'+src(z.art)+'")',backgroundSize:'contain',backgroundPosition:'center bottom',backgroundRepeat:'no-repeat'});
   }
   if(z.flip&&a)a.style.transform='scaleX(-1)';
  });
 }
 if(!cfg.galleryOnly&&src(cfg.cg)){
  const panel=layer('vCG');panel.style.backgroundImage='url("'+src(cfg.cg)+'")';
  if(cfg.frame!=='window')el.classList.add('fullCG')
 }
}
function newMixer(makeAudio,now=()=>performance.now(),frame=fn=>requestAnimationFrame(fn)){
 const active=new Map(),all=new Set();
 function free(o){o.rev++;o.player.pause();o.player.removeAttribute?.('src');all.delete(o)}
 function fade(o,to,ms,done){
  const stamp=++o.rev,begin=now(),v=o.player.volume;
  const step=()=>{if(stamp!==o.rev)return;const n=ms?Math.min(1,(now()-begin)/ms):1;o.player.volume=Math.min(1,Math.max(0,v+(to-v)*n));if(n<1)frame(step);else done?.()};
  step()
 }
 return {
  play(c,src,onFail=()=>{}){
   for(const k of mediaTracks){
    const t=c?.tracks?.[k],prev=active.get(k),url=t?.id&&src(t.id);
    if(prev&&url&&prev.id===t.id&&prev.player.loop&&t.loop&&!prev.player.ended&&!prev.player.paused){
     prev.out=t.fadeOut;fade(prev,t.gain/100,t.fadeIn);continue
    }
    if(prev){active.delete(k);fade(prev,0,prev.out,()=>free(prev))}
    if(!url)continue;
    const player=makeAudio(url),o={player,id:t.id,rev:0,out:t.fadeOut};
    all.add(o);active.set(k,o);player.loop=!!t.loop;player.volume=0;
    player.play().then(()=>{if(active.get(k)===o)fade(o,t.gain/100,t.fadeIn)}).catch(()=>{if(active.get(k)===o){active.delete(k);free(o);onFail(k)}})
   }
  },
  stop(){for(const o of all)free(o);active.clear()}
 }
}

const sections={zones:'地圖',shops:'商店',wares:'物品',foes:'敵人',careers:'職業',memories:'記憶'};
const types2={weapon:'武器',armor:'防具',charm:'飾品',heal:'恢復 HP',sp:'恢復 SP',trade:'商貨',tool:'劇情道具'};
const extras={hit:'命中',damage:'傷害',skillHit:'技能命中',skillDamage:'技能傷害',ac:'護甲',resist:'減傷',wis:'感知檢定',cha:'魅力檢定',int:'智力檢定'};
const helps={shield:'擋下下一擊',heal:'恢復生命',focus:'回復 SP',read:'攻擊優勢',talk:'交涉 +4'};
const byId=(arr,k)=>arr.find(a=>a.id===k);
const toc=arr=>Object.fromEntries(arr.map(a=>[a.id,a.name]));
const names2=(p,k)=>toc(p[k]);
const fixed=(k,id)=>!!byId(defaults2[k],id);
function addProfile(a){
 a.profile??={role:'旅人',recruit:false,min:1,fee:0,requires:'',move:'急救',aid:'heal',amount:6,join:'「一起走吧。」',end:'告別了同行的日子。',plan:Array.from({length:6},()=>({site:'',task:'休息'}))};
 return a
}
function upgrade(x){
 if(!x||!['venus-studio-1','venus-studio-2'].includes(x.format))throw Error('請選擇編輯器的 v1 或 v2 JSON。');
 if(x.format==='venus-studio-1'){Object.assign(x,structuredClone(defaults2));x.format='venus-studio-2'}
 for(const f of defaults2.foes)if(['siege337','red337'].includes(f.id)&&!x.foes.some(k=>k.id===f.id))x.foes.push(structuredClone(f));
 normalizeFoes338(x.foes);
 for(const a of x.actors)addProfile(a);
 for(const e of x.events)for(const n of e.nodes)for(const c of n.choices){c.foe??='';c.peace??='hub'}
 return x
}
function verifyWorld(p){
 const issues=[],validId=k=>typeof k==='string'&&/^[a-zA-Z][a-zA-Z0-9_-]{1,64}$/.test(k)&&!Object.hasOwn(Object.prototype,k);
 const issue=(cat,id,msg,warn=false)=>issues.push({id,cat,msg,warn});
 const safe=t=>typeof t==='string'&&!/[<>"\u0000]/.test(t);
 const checkStr=(o,keys)=>{for(const k of keys)if(typeof o[k]!=='string')throw Error('缺少文字欄位 '+k)};
 function ints(cat,o,ranges,id=o.id){for(const [k,[lo,hi]] of Object.entries(ranges))if(!Number.isInteger(o[k])||o[k]<lo||o[k]>hi)issue(cat,id,(o.name||'設定')+' · '+(fieldTitles[k]||extras[k]||k)+' 請填 '+lo+' 至 '+hi+' 的整數')}
 if(!p||p.format!=='venus-studio-2')throw Error('請載入 v2 專案');
 for(const k of Object.keys(sections)){
  const seen=new Set();if(!Array.isArray(p[k]))throw Error('缺少資料表 '+k);
  for(const x of p[k]){
   if(!validId(x.id)||seen.has(x.id))throw Error(sections[k]+'識別碼重複或不合法');
   seen.add(x.id);
   if(!safe(x.name)||!x.name.trim())issue(k,x.id,'請填名稱，勿含半形雙引號或尖括號');
   if(!fixed(k,x.id)&&!x.id.startsWith('z2_'))throw Error('新增的資料識別碼須以 z2_ 開頭');
  }
  for(const o of defaults2[k])if(!seen.has(o.id))throw Error('缺少原作資料 '+o.name)
 }
 for(const a of p.actors){
  const t=a.profile;
  if(!safe(a.name)||['linen','brother','drill','ferry','bell'].includes(a.id)||Object.hasOwn(Object.prototype,a.id))issue('actors',a.id,'人物名稱或識別碼不合法');
  checkStr(t,['role','move','join','end','requires']);
  if(!Array.isArray(t.plan)||t.plan.length!==6||!Object.hasOwn(helps,t.aid)||typeof t.recruit!=='boolean')throw Error('人物行程或支援格式不符');
  ints('actors',t,{min:[-10,10],fee:[0,9999],amount:[1,30]},a.id);
  if(t.requires&&!byId(p.memories,t.requires))issue('actors',a.id,'招募記憶已不存在');
  if(!safe(t.move)||!safe(t.role)||!safe(t.end))issue('actors',a.id,'職稱、支援名稱與告別文字請避免半形雙引號和尖括號');
  for(const row of t.plan){checkStr(row,['site','task']);if(row.site&&!byId(p.zones,row.site))issue('actors',a.id,'行程包含已移除地點')}
  if(t.recruit&&!t.plan.some(r=>r.site))issue('actors',a.id,'可招募人物沒有出現時段',true)
 }
 for(const m of p.memories){
  if(!byId(p.actors,m.owner)&&!Object.hasOwn(V.friends,m.owner))issue('memories',m.id,'記憶缺少持有人');
  checkStr(m,['line','owner']);
 }
 for(const z of p.zones){
  ints('zones',z,{x:[6,94],y:[8,92]});
  if(!safe(z.desc))issue('zones',z.id,'地點介紹含不支援的符號');
  if(p.zones.some(b=>b!==z&&Math.abs(z.x-b.x)<13&&Math.abs(z.y-b.y)<12))issue('zones',z.id,z.name+' 與其他地標接近，建議調整座標',true)
 }
 const occupied=new Set();
 for(const m of p.shops){
  const base=byId(defaults2.shops,m.id);
  if(!byId(p.zones,m.place)||occupied.has(m.place)||base&&base.place!==m.place)issue('shops',m.id,'店址不存在、重複或變更了原作店址');
  occupied.add(m.place);
  if(!safe(m.say)||!Object.hasOwn({...V.houses,sea:'海'},m.faction))issue('shops',m.id,'請確認商店台詞與勢力');
  ints('shops',m,{discount:[0,99],surcharge:[0,99]});
 }
 for(const g of p.wares){
  if(!safe(g.desc)||!Object.hasOwn(types2,g.kind)||fixed('wares',g.id)&&byId(defaults2.wares,g.id).kind!==g.kind)issue('wares',g.id,'請檢查類型與說明');
  if(!byId(p.shops,g.shop)||g.kind==='trade'&&!byId(p.shops,g.buyer))issue('wares',g.id,'販售或收購商店不存在');
  if(!Array.isArray(g.bids)||g.bids.length!==3||!g.bids.every(v=>Number.isInteger(v)&&v>=1&&v<=9999))issue('wares',g.id,'每日收購價需為 1–9999');
  ints('wares',g,{qty:[1,99],price:[1,9999],power:[1,100],...Object.fromEntries(Object.keys(extras).map(k=>[k,[0,50]]))})
 }
 for(const f of p.foes){
  if(f.breakMax!=null)ints('foes',f,{breakMax:[1,50]});ints('foes',f,{hp:[1,500],ac:[1,35],attack:[0,30],extra:[0,50],gold:[0,9999],talk:[0,40]});
  if(f.origin338!=null&&!Object.hasOwn(origins338,f.origin338))issue('foes',f.id,'請選擇敵人來源。');
  checkStr(f,['line','pattern']);
  if(!/^[斬架重抽]{1,24}$/.test(f.pattern)||!Object.hasOwn(V.art,f.art)||!(Object.hasOwn(V.ids,f.look)||Object.hasOwn(crestNames338,f.look)))issue('foes',f.id,'敵方行動請使用 1 至 24 字的斬、架、重、抽')
 }
 const jobs=new Set();
 for(const j of p.careers){
  ints('careers',j,{cost:[1,3],dice:[1,6],bonus:[0,20]});
  if(!V.jobs.includes(j.template)||!Object.hasOwn(V.stats,j.stat)||jobs.has(j.name)||fixed('careers',j.id)&&(j.name!==byId(defaults2.careers,j.id).name||j.template!==j.name)||Object.hasOwn(Object.prototype,j.name)||!j.name||j.name==='無名朝聖者'||![j.skill,j.art,j.study].every(k=>safe(k)&&k.trim()))issue('careers',j.id,'職業需唯一名稱、合法流派、基礎屬性與招式');
  jobs.add(j.name)
 }
 for(const e of p.events)for(const n of e.nodes)for(const c of n.choices){
  if(c.foe&&(!byId(p.foes,c.foe)||c.stat))issue('events',n.id,'戰鬥需有效對手，且不能同時擲骰');
 }
 return issues
}
const fieldTitles={min:'關係門檻',fee:'費用',amount:'效果量',x:'橫座標',y:'縱座標',price:'售價',qty:'庫存',power:'恢復量',hp:'生命',attack:'命中',extra:'傷害',gold:'銀幣（G）',talk:'交涉難度',cost:'消耗',dice:'骰數',bonus:'加值',discount:'折扣',surcharge:'加價'};


// Adapter for phase 6. Never interpret authored prose as HTML or source.
function customOffers(s,place){
 const q=vState(s);
 return bookData.events.filter(e=>e.place===place&&(e.id!=='knock'||rules350.knockSlots.includes(s.actions))&&s.actions>=e.start&&s.actions<=e.stop&&!q.done[e.id]&&e.when.every(r=>vMatch(s,r)))
}
function vScene(s,orig){
 const q=vState(s),events=bookData.events;classChoices(s,orig);
 if(s.node==='battle'&&s.battle){
  const a=trials[s.battle.kind||'bell'];
  if(a){orig.cast=['hero'];orig.alias=a.name;orig.guestBase=a.look;orig.art=a.art}
 }
 if(s.node==='hub'&&s.flags.registered&&!s.flags.departure&&s.actions<6){
  const list=customOffers(s,s.place);
  orig.choices.splice(-2,0,...list.map(e=>({choiceId:'hub.ink.'+e.id,text:'✦ '+e.title,to:'ink:'+e.nodes[0].id,free:true,hint:(e.id==='knock'?'暮色限定':'地方事件')+lines360.vScene.hub+V.times[e.stop]+'（含）'})));
 }
 if(s.node==='end'&&q.final)return {title:'終幕・'+s.ending,text:q.final,speaker:'敘事',art:'dream',cast:[],choices:[]};
 if(!s.node.startsWith('ink:')){
  // Apply author changes after native conditions and memory echoes.
  return orig;
 }
 const id=s.node.slice(4),e=events.find(a=>a.nodes.some(n=>n.id===id)),n=e?.nodes.find(a=>a.id===id);
 const emergency={text:lines360.vScene.text,to:'hub',free:true};
 if(!n)return {title:'旅程中斷',text:lines360.vScene.text_2,speaker:'敘事',art:'guild',cast:['hero'],choices:[emergency]};
 const actor=bookData.actors.find(a=>a.id===n.speaker),who=actor?.base||n.speaker;
 const out={title:n.title,text:n.text,voice:n.voice,art:n.art,speaker:actor?.name||V.ids[who]||'敘事',cast:who==='narrator'?[]:who==='hero'?['hero']:['hero',who],choices:[],artwork:n.bg,portrait:actor?.faces.find(f=>f.id===n.face)?.img,alias:actor?.name,guestBase:actor?.base};
 if(actor)out.cast=['hero'];
 out.extra=extraActor(bookData,n);
 if(out.extra&&who==='narrator')out.cast=['hero'];
 const dest=k=>['hub','cancel'].includes(k)?'hub':k==='end'?'end':'ink:'+k;
 n.choices.forEach((a,index)=>{
  if(!a.when.every(r=>vMatch(s,r))||s.actions+a.time>6)return;
  const useKey=n.id+'_'+index;
  if(q.used?.[useKey])return;
  const c={choiceId:'ink:'+useKey,text:a.text,time:a.time,to:dest(a.to),ink:{event:e.id,met:actor?.id,alongside:out.extra&&byId(bookData.actors,n.extra)?.id,fx:a.fx,useKey,cancel:a.to==='cancel',ending:a.ending,final:n.text}};
  const bag={};
  for(const r of a.fx){
   if(r.type==='gold')c.gold=(c.gold||0)+r.value;
   if(r.type==='item')bag[r.key]=(bag[r.key]||0)+r.value;
   if(['attr','h'].includes(r.type)||r.type==='rel'&&Object.hasOwn(V.friends,r.key)){
    c[r.type]??={};c[r.type][r.key]=(c[r.type][r.key]||0)+r.value;
   }
  }
  if(s.gold+(c.gold||0)<0||Object.entries(bag).some(([k,v])=>(s.pack.bag[k]||0)+v<0))return;
  c.ink.bag=bag;if(!itemRule2(s,c))return;c.hint=Object.entries(bag).filter(([,v])=>v<0).map(([k,v])=>'消耗'+goods[k].name+' ×'+(-v)).join('、');
  if(a.stat)c.roll={stat:a.stat,dc:a.dc,skill:a.skill||'未受訓',success:dest(a.to),fail:dest(a.fail)};
  if(!a.stat&&!a.foe&&a.to==='end')c.ending=a.ending;
  if(a.foe){c.to='battle';c.hint=lines360.vScene.note+trials['duel_'+a.foe].name+' '+c.hint;c.ink.encounter={event:e.id,foe:a.foe,win:a.to,loss:a.fail,peace:a.peace,ending:a.ending,final:n.text}}
  out.choices.push(c);
 });
 if(!out.choices.length)out.choices.push({...emergency,hint:lines360.vScene.hint,ink:{event:e.id,fx:[],bag:{}}});
 return skin2(s,n,out);
}
function vApply(s,c){
 delete vState(s).battleNote;const a=c.ink||c.originalFx;if(!a)return;
 const q=vState(s);
 for(const id of [a.met,a.alongside])if(id){q.met??={};q.met[id]=true}
 if(a.fx.length||a.encounter){q.used??={};q.used[a.useKey]=true}
 for(const r of a.fx){
  const k=r.key,n=r.value,cap=v=>Math.max(-10,Math.min(10,v));
  if(r.type==='rel'&&!Object.hasOwn(V.friends,k))q.bonds[k]=cap((q.bonds[k]||0)+n);
  if(r.type==='memory')memory2(s,k,!!r.value);if(r.type==='tag')q.tags['$'+k]=!!n;
  if(r.type==='rep')s.web.renown[k]=cap((s.web.renown[k]||0)+n);
  if(r.type==='secret'&&!s.discovered.includes(k))s.discovered.push(k);
 }
 for(const [k,v] of Object.entries(a.bag)){
  const count=(s.pack.bag[k]||0)+v;
  lots350(s,k,v);if(count)s.pack.bag[k]=count;else delete s.pack.bag[k];
  if(v)ledgerEntry(s,goods[k].name+' '+(v>0?'+':'')+v);
 }
 if(c.originalFx)return;
 if(s.node==='end'){s.ending=a.ending;q.final=a.final}
 if(!a.cancel&&['hub','end'].includes(s.node))q.done[a.event]=true;
}
function vStage(sc){
 const extra=sc.artwork?'<div class="art" style="background-image:url('+sc.artwork+');background-size:cover;background-position:center"></div>':'<div class="art"></div>';
 const lineup=sc.cast.slice();
 const speaker=sc.extra&&!sc.alias&&lineup.length>1?lineup.pop():null;
 const alongside=sc.extra?'<div class="spriteWrap">'+spriteMarkup(sc.extra.look)+'<span class="sname">'+esc(sc.extra.name)+'</span></div>':'';
 const focus=speaker?'<div class="spriteWrap focus">'+spriteMarkup(speaker)+'<span class="sname">'+esc(people[speaker])+'</span></div>':'';
 const cast=lineup.map((id,i)=>'<div class="spriteWrap">'+spriteMarkup(id)+'<span class="sname">'+esc(people[id])+'</span></div>').join('');
 const guest=sc.alias?'<div class="spriteWrap focus">'+(sc.portrait?'<img style="object-fit:contain;max-width:100%;height:100%" alt="" src="'+sc.portrait+'">':sc.crest343?artSpan343(sc.guestBase,sc.crest343):spriteMarkup(sc.guestBase||'clerk'))+'<span class="sname">'+esc(sc.alias)+'</span></div>':'';
 return '<section class="stage '+sc.art+'" aria-label="'+esc(sc.title)+'">'+extra+'<div class="stageInfo">'+esc(sc.title)+'<small>'+sceneClock335(s)+'</small></div><div class="spriteRow">'+cast+alongside+focus+guest+'</div></section>';
}
function vPeople(s){
 const q=vState(s);return bookData.actors.filter(a=>Object.hasOwn(q.bonds,a.id)||q.met?.[a.id]).map(a=>'<div class="history">'+esc(a.name)+'　關係 '+(q.bonds[a.id]||0)+'<small>'+esc(a.bio)+'</small></div>').join('');
}
function vStart(seed){
 const s=base();if(!seed||seed.mode==='full'){s.node=content360.systems.entry;return s}
 const e=bookData.events.find(a=>a.id===seed.event);
 s.job=seed.job;s.skills.push(job2(s).study);s.flags.registered=true;s.actions=seed.at;s.gold=seed.gold;s.pack.opening=seed.gold;s.place=seed.place||e?.place||'guild';s.node=['map','duel'].includes(seed.mode)?'hub':seed.node;
 for(const r of seed.rules||[]){
  const k=r.key,q=vState(s),v=r.value;
  if(r.type==='memory')memory2(s,k,!!r.value);if(r.type==='tag')q.tags['$'+k]=!!v;
  if(r.type==='done')q.done[k]=!!v;
  if(r.type==='flag')s.flags[k]=!!v;
  if(r.type==='mate'&&v&&s.life.team.length<2&&!s.life.team.includes(k))s.life.team.push(k);
  if(r.type==='rep')s.web.renown[k]=v;
  if(r.type==='rel'){if(k in V.friends)s.relation[k]=v;else q.bonds[k]=v}
  if(r.type==='item')s.pack.bag[k]=Math.max(0,v);
  if(r.type==='attr')s.attr[k]=v;
  if(r.type==='h')s.hidden[k]=v;
 }
 if(/^journey[234]$/.test(seed.mode))return sampleScene375(preview372(arcPreview(s,Number(seed.mode.at(-1)),seed),seed),seed);
 if(seed.mode==='original')seedOriginal335(s,seed);
 if(seed.mode==='duel'){
  earn(s,6,'測試');s.node='battle';beginTrial(s,'duel_'+seed.foe);
  vState(s).route={event:'test',win:'hub',loss:'hub',peace:'hub'}
 }
 return syncClock(s);
}

function castAlbum(page){
 const plates=[
  ['lily','009','無名女子','不曾醒來的海','「你一直在看我的臉。」'],
  ['nun010','010','洛茵修女','掌心的名字','「我一不小心，答應了兩個人。」'],
  ['boy011','011','米洛','第一聲','「米洛？」<br>一個孩子應了聲「在」。'],
  ['bread011','011','米洛','半塊麵包','「外面那位姊姊。她站了好久。」']
 ];
 const i=Number(page.slice(5))||0;
 const [key,no,name,scene,line]=plates[i];
 const nav=plates.map(([k,n,who],j)=>'<button class="flat" data-modal="plate'+j+'" aria-pressed="'+(j===i)+'">'+(j===3?'半塊麵包':who)+'</button>').join('');
 return '<div class="album"><div class="albumNav">'+nav+'</div><figure><div role="img" aria-label="'+name+'・'+scene+'" class="albumImage340" style="background-image:var(--look-'+key+')"></div><figcaption><small>'+no+'　／　'+scene+'</small><strong>'+name+'</strong>'+line+'</figcaption></figure></div>';
}

const mediaMixer=newMixer(url=>new Audio(url));
let lastMediaKey='',muted3=false;
const seenCG=new Set();
function mediaSource(id){return id&&Object.hasOwn(mediaFiles,id)?mediaFiles[id]:''}
function cueKey(s){return s.node==='battle'?'battle:'+(s.battle?.kind||'bell').replace(/^duel_/,''):s.node.startsWith('ink:')?s.node:'orig:'+s.node}
let restoringIntro=false;let releaseOverlay337=null;
function CleanupTheater(){const fn=releaseOverlay337;releaseOverlay337=null;if(fn)fn();reelOpen=false}
function runCue(){
 const key=!home&&s?cueKey(s):'',cue=bookData.media?.cues?.[key];
 const stage=app.querySelector('.stage');
 if(cue&&stage&&!stage.classList.contains('vStage'))mediaStyle(stage,cue,mediaSource);
 if(cue?.cg&&mediaSource(cue.cg)){
  seenCG.add(cue.cg);
  try{localStorage.setItem('cg3:'+bookData.id+':'+cue.cg,'1')}catch{}
 }
 if(lastMediaKey!==key){
  lastMediaKey=key;
  const resume=()=>{if(!muted3&&lastMediaKey===key)mediaMixer.play(cue,mediaSource,()=>notify('聲音暫停，請用上方的聲音按鈕重新開啟。'))};
  if(!restoringIntro&&stage&&cue?.film&&!prefs.quiet&&!(s.node==='dream1'&&s.WorldState?.intro_played)&&(!cue.filmWhen||s.trait?.[cue.filmWhen])&&showFilm(cue,resume))return;
  resume()
 }
}
function cgBook(){
 const cards=(bookData.media?.assets||[]).filter(a=>a.kind==='cg');
 return '<div class="cgBook">'+(cards.length?cards.map(a=>{
  let seen=a.unlock==='open'||seenCG.has(a.id);
  try{seen=seen||localStorage.getItem('cg3:'+bookData.id+':'+a.id)==='1'}catch{}
  return seen?'<figure><img src="'+mediaSource(a.id)+'" alt="'+esc(a.name)+'"><figcaption>'+esc([a.group,a.name,a.variant].filter(Boolean).join('　／　'))+'</figcaption></figure>':'<p>◇　尚未抵達這段記憶</p>'
 }).join(''):'<p>尚無收錄的畫面。</p>')+'</div>';
}
function mountSound(){mountFeedback340()}

let reelOpen=false;
function showFilm(cue,after,preview=false){
 const src=mediaSource(cue?.film);
 if(!src||reelOpen)return false;
 const box=document.createElement('dialog'),v=document.createElement('video');
 if(typeof box.showModal!=='function'||typeof v.play!=='function')return false;
 const start=cue.filmStart||0,end=cue.filmEnd||0,partial=!!(end||start);
 const btn=(text,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;return b};
 let closed=false,frameId=0,ready=!start;
 function finish(){
  if(closed)return;
  closed=true;releaseOverlay337=null;reelOpen=false;syncBed();
  if(!preview&&!home&&s?.node==="dream1"&&s.WorldState){s.WorldState.intro_played=true;save()}
  cancelAnimationFrame(frameId);v.onended=v.onerror=v.onpause=v.onplaying=v.ontimeupdate=v.onloadedmetadata=v.onseeked=null;
  v.pause();v.removeAttribute('src');v.load();v.remove();
  box.onclose=box.oncancel=null;
  if(box.open)box.close();box.remove();
  if(after&&!prefs.quiet)app.animate?.([{opacity:0},{opacity:1}],{duration:430,easing:'ease-out'});
  after?.()
 }
 function time(){
  if(!closed&&end&&v.currentTime>=end)finish()
 }
 function tick(){
  time();if(!closed&&!v.paused&&end)frameId=requestAnimationFrame(tick)
 }
 function play(){
  if(closed)return;
  v.play()?.catch(()=>{if(!closed){toggle.textContent='▶　點擊播放';box.classList.remove('running')}})
 }
 releaseOverlay337=finish;box.className='cinema';box.setAttribute('aria-label','動態漫畫');
 v.playsInline=true;v.controls=!partial;v.muted=muted3;v.preload='auto';
 v.style.visibility=ready?'visible':'hidden';
 const bar=document.createElement('div'),toggle=btn('▶　播放',()=>v.paused?play():v.pause());
 const sound=btn(v.muted?'開啟聲音':'靜音',()=>{v.muted=!v.muted;sound.textContent=v.muted?'開啟聲音':'靜音'});
 if(partial){
  bar.append(toggle,sound);v.onclick=toggle.onclick
 }
 bar.append(btn(partial?'跳過　›':'關閉　×',finish));box.append(v,bar);
 box.oncancel=e=>{e.preventDefault();finish()};box.onclose=finish;
 v.onended=finish;v.onerror=()=>{finish();notify('影片無法播放，已返回原畫面。')};
 v.onloadedmetadata=()=>{
  if(start>=v.duration)return finish();
  if(start)v.currentTime=start
 };
 v.onseeked=()=>{if(!ready){ready=true;v.style.visibility='visible';play()}};
 v.onplaying=()=>{toggle.textContent='Ⅱ　暫停';box.classList.add('running');cancelAnimationFrame(frameId);tick()};
 v.onpause=()=>{toggle.textContent='▶　繼續';box.classList.remove('running');cancelAnimationFrame(frameId)};
 v.ontimeupdate=time;
 v.disablePictureInPicture=true;
 if(partial)v.onpause=()=>{toggle.textContent='▶　繼續';box.classList.remove('running');cancelAnimationFrame(frameId);time()};
 document.body.append(box);box.showModal();reelOpen=true;
 syncBed();mediaMixer.stop();v.src=src;
 if(ready)play();else v.load();
 return true
}

// Game data compiled from the open project. All authored fields are plain text.
const profile2=id=>byId(bookData.actors,id)?.profile;
const job2=s=>bookData.careers.find(j=>j.name===s.job)||bookData.careers[0];
const store2=key=>bookData.shops.find(m=>m.place===key);
function installWorld(){
 for(const z of bookData.zones){
  places[z.id]=[z.name,z.x,z.y,z.desc];
  sigils[z.id]??=sigils.inn;
 }
 for(const m of bookData.shops)vendors[m.place]={name:m.name,say:m.say,site:places[m.place][0],faction:m.faction,mark:V.houses[m.faction]||'潮汐街船戶'};
 for(const g of bookData.wares){
  const site=byId(bookData.shops,g.shop).place;
  const slot=['weapon','armor','charm'].includes(g.kind);
  const item=goods[g.id]={name:g.name,site,price:g.price,qty:g.qty,detail:g.desc,icon:goods[g.id]?.icon||({weapon:'sword',armor:'armor',charm:'seal',heal:'red',sp:'blue'})[g.kind]||'parcel'};
  if(slot){
   item.slot=g.kind;
   for(const k of Object.keys(extras))if(g[k])item[k]=g[k];
   const bonus=Object.keys(extras).filter(k=>g[k]).map(k=>extras[k]+' +'+g[k]).join('、');
   if(!fixed('wares',g.id)||Object.keys(extras).some(k=>g[k]!==byId(defaults2.wares,g.id)?.[k]))item.detail=bonus+'　'+g.desc;
  }
  if(['heal','sp'].includes(g.kind))item[g.kind]=g.power;
  if(g.kind==='trade'){item.buyer=byId(bookData.shops,g.buyer).place;item.bids=g.bids}
  if(g.kind==='tool')item.tool=true;
 }
 for(const a of bookData.actors){
  const t=a.profile;
  companions[a.id]={name:a.name,role:t.role,move:t.move,aid:helps[t.aid]+(['heal','focus'].includes(t.aid)?' '+t.amount:''),gift:'同行時可呼叫支援',rule:t.recruit?'關係至少 '+t.min+' · '+t.fee+' G'+(t.requires?' · '+byId(bookData.memories,t.requires).name:''):'只在當地活動，不接受招募',join:t.join,end:t.end,exit:t.end};
  people[a.id]=a.name;if(t.recruit||t.plan.some(row=>row.site))ids.push(a.id);
 }
 normalizeFoes338(bookData.foes);
 for(const f of bookData.foes){
  const custom={...f,pattern:[...f.pattern],title:'交鋒・'+f.name};
  if(trials[f.id])Object.assign(trials[f.id],custom);
  trials['duel_'+f.id]=custom;
 }
 const templates=structuredClone(vocations);
 for(const j of bookData.careers){const v=structuredClone(templates[j.template]);v[0]=j.stat;v[1]=j.skill;v[3]=j.art;vocations[j.name]=v}
}
function memory2(s,k,on=true){
 const q=vState(s);q.recall??={};q.journal??=[];
 const m=byId(bookData.memories,k);
 if(!m||!!q.recall[k]===on)return;
 q.recall[k]=on;
 q.journal.push({at:s.actions,id:k,on,owner:m.owner});
}
function recollect(s,k){
 const q=vState(s);
 return bookData.memories.filter(m=>m.owner===k&&(m.id!=='z2_vow'||s.flags.miloKept)&&q.recall?.[m.id]&&m.line).map(m=>m.line).join('\n')
}
function archive2(s,escape){
 const q=vState(s),logs=q.journal||[];
 return '<h3>人物記憶</h3>'+(logs.length?logs.slice().reverse().map(l=>'<div class="history"><small>'+hours[l.at]+' · '+escape(people[l.owner])+'</small>'+ (l.on?'記住':'放下')+'「'+escape(byId(bookData.memories,l.id)?.name)+'」</div>').join(''):'<small>尚無相關記憶。</small>');
}
function joinReason2(s,id){
 const t=profile2(id),q=vState(s);
 if(!t.recruit)return '不接受招募';
 if(hasMate(s,id))return '同行中';
 if(s.node!=='hub'||s.actions>=6||s.flags.departure)return '僅能在籌備期間邀請';
 if(s.life.left[id])return s.life.left[id];
 const [k,task]=routine(s,id);
 if(!k)return task||'不在城內';
 if(k!==s.place)return '前往會合';
 if(s.life.team.length>=2)return '同行已滿';
 if((q.bonds[id]||0)<t.min)return '關係不足';
 if(t.requires&&!q.recall?.[t.requires])return '需要共同記憶';
 if(s.gold<t.fee&&!q.paid?.[id])return '銀幣不足';
 return ''
}
function meet2(s,k){
 const q=vState(s),t=profile2(k);q.met??={};q.met[k]=true;q.paid??={};
 if(t.fee&&!q.paid[k]){s.gold-=t.fee;ledgerEntry(s,'邀請'+people[k],-t.fee)}
 q.paid[k]=true;
}
function late2(s,c){
 if(!c.ink?.encounter)return;
 const q=vState(s);q.route=c.ink.encounter;
}
function settle2(s,outcome){
 const q=vState(s),a=q.route;
 const k=outcome==='peace'?a.peace:outcome==='win'?a.win:a.loss;
 if(s.hp===0)s.hp=1;
 s.node=['hub','end'].includes(k)?k:'ink:'+k;
 if(k==='end'){s.ending=a.ending;q.final=a.final}
 if(k==='hub'||k==='end')q.done[a.event]=true;
 q.battleNote={node:s.node,text:s.path.fights.at(-1).summary};delete q.route;
 return syncClock(s)
}
function skin2(s,n,sc){
 const line=recollect(s,n.speaker);
 if(line)sc.text+='\n\n'+line;
 const q=vState(s);
 if(q.battleNote?.node===s.node)sc.voice=[q.battleNote.text,sc.voice].filter(Boolean).join('\n');
 return sc
}
function itemRule2(s,c){
 for(const [k,n] of Object.entries(c.ink.bag)){
  if(goods[k].slot&&((s.pack.bag[k]||0)+n>1||n<0&&worn(s,k)))return false;
 }
 return true;
}
function classChoices(s,sc){
 if(s.node!=='guild')return;
 for(const j of bookData.careers){
  let c=sc.choices.find(c=>c.job===j.name);
  if(!c){
   const template=content360.actors.registration[j.id]?.[j.name];
   const text=template?edition335.labels.guild[edition335.choiceIds.guild.indexOf(template)]:'登記為'+j.name;
   c={choiceId:template||'guild.'+j.id,job:j.name,text,to:'guild2',attr:{[j.stat]:1}};sc.choices.push(c)
  }
  c.attr={[j.stat]:1};c.skill=j.study;c.hint=j.skill+' · '+j.cost+lines360.classChoices.note+j.art+({法師:lines360.classChoices.法師,神官:lines360.classChoices.神官,渡夢人:lines360.classChoices.渡夢人}[j.name]||'');
 }
}
function mapLinks(s,escape){
 const buttons=bookData.zones.map(z=>'<button class="flat" data-place="'+z.id+'" '+(s.place===z.id?'disabled':'')+'>'+escape(z.name)+(customOffers(s,z.id).length?' ✦':'')+'</button>');
 return '<details style="margin:8px 0"><summary style="cursor:pointer">所有地點 · '+buttons.length+'　✦ 有地方事件</summary><div class="sizes" style="display:flex;flex-wrap:wrap">'+buttons.join('')+'</div></details>'
}

// Chapter I. Mastery and encounters, shared by the story and interface.
const vocations=structuredClone(content360.systems.vocations);
const thresholds=structuredClone(content360.systems.thresholds);
function apprenticeship(s){
 if(!s.path)s.path={xp:0,track:null,record:[],fights:[]};
 return s.path;
}
const rankOf=s=>thresholds.filter(n=>n<=(s.path?.xp||0)).length;
const specialty=s=>Number.isInteger(s.path?.track)?vocations[s.job]?.[5+s.path.track]?.[0]||'':'';
function trainAs(s,i){
 if(!vocations[s.job]||s.battle||s.ending||![0,1].includes(i)||rankOf(s)<2||s.path.track!==null)return s;
 const x=structuredClone(s);x.path.track=i;return x;
}
function earn(s,amount,note){
 if(!vocations[s.job]||!amount)return 0;
 const p=apprenticeship(s),was=rankOf(s),delta=Math.min(10-p.xp,amount);
 if(!delta)return 0;
 p.xp+=delta;p.record.push({note,delta});
 if(was<3&&rankOf(s)>=3){s.maxhp+=3;if(s.hp>0)s.hp+=3}
 if(was<4&&rankOf(s)>=4){s.maxsp++;s.sp++}
 return delta;
}
const trials=structuredClone(content360.systems.trials);
function combatScene(s,sc){
 const n=s.node,t=trials[n];
 if(n==='guild')for(const c of sc.choices){const j=vocations[c.job];if(j)c.hint=j[1]+' · '+j[2]}
 const frame=(a,text,choices)=>({title:a.title,art:a.art,cast:['hero',a===trials.drill?'drill':a===trials.veteranTrial||a===trials.advancedDrill?a.look:'ferry'],speaker:'敘事',text,choices});
 if(n==='drill'||n==='ferry'){
  const drill=n==='drill';
  return frame(t,t.intro,[{text:drill?lines360.combatScene.drill:lines360.combatScene.drill_2,to:'battle',time:1,trial:n,flags:{[n]:true},hint:drill?lines360.combatScene.drill_3:lines360.combatScene.drill_4},...(drill?[]:[{text:lines360.combatScene.drill_5,to:'report',time:1,settle:true,flags:{ferry:true},gold:t.gold,hint:lines360.combatScene.drill_6}]),{text:lines360.combatScene.drill_7,to:'hub',free:true}]);
 }
 if(n==='battle'&&s.battle?.kind?.startsWith('duel_')){const a=trials[s.battle.kind];return {...frame(a,a.line,[]),cast:['hero',a.look]}}if(n==='battle'&&s.battle?.kind&&s.battle.kind!=='bell'){const enemy=trials[s.battle.kind];return frame(enemy,enemy.line,[])}
 if(n==='report'){
  const r=s.path.fights.at(-1),a=trials[r.kind];
  return frame(a,r.outcome==='leave'?lines360.combatScene.report:a[r.outcome],[{text:lines360.combatScene.report_2,to:'hub',free:true}]);
 }
 return sc;
}
function reportTrial(s,kind,outcome,turn,lines){
 const a=trials[kind],clear=outcome==='win'||outcome==='peace',gold=outcome==='win'?a.gold:0;
 const xp=earn(s,clear?4:outcome==='loss'?2:0,a.name);
 const result={win:'擊敗',loss:'落敗',peace:'和解',leave:'撤離'}[outcome];
 const summary=a.name+' · '+result+(turn?' · '+turn+' 回合':'')+(xp?lines360.reportTrial.note+xp:'')+(gold?' · +'+gold+' G':'');
 s.path.fights.push({kind,outcome,summary,lines});
 if(isDrill337(kind)){s.hp=s.maxhp;s.sp=s.maxsp}
 if(kind==='ferry'&&outcome==='loss')s.hp=Math.max(1,s.hp);
 if(kind==='ferry'&&outcome==='peace')s.discovered.push(lines360.reportTrial.ferry);
}
// Goods are identified by stable keys. Equipped items remain in the pack.
const vendors=structuredClone(content360.systems.vendors);
const sockets=structuredClone(content360.systems.sockets);
function stock(name,site,price,qty,icon,detail,effect={}){
 return {name,site,price,qty,icon,detail,...effect};
}
const goods=structuredClone(content360.systems.goods);
const gearList=Object.keys(sockets);
const marketOpen=s=>s.node==='hub'&&s.flags.registered&&!s.flags.departure&&s.actions<6;
function initPack(s){
 if(!s.pack)s.pack={bag:{},worn:{},sold:{},bought:{},book:[],opening:s.gold};
 return s.pack;
}
function gear(s,k){
 let total=0;
 for(const id of Object.values(s.pack?.worn||{}))total+=goods[id]?.[k]||0;
 return total;
}
const qty=(s,id)=>s.pack?.bag[id]||0;
const worn=(s,id)=>s.pack?.worn[goods[id].slot]===id;
const units=s=>Object.values(s.pack.bag).reduce((a,b)=>a+b,0);
const today=(s,id)=>s.day+'-'+id;
const till=(s,id)=>goods[id].slot?id:today(s,id);
const supply=(s,id)=>goods[id].qty-(s.pack.bought[till(s,id)]||0);
const ordersLeft=(s,id)=>2-(s.pack.sold[today(s,id)]||0);
function favor(s,k){
 const f=vendors[k].faction;
 return (f==='sea'?s.web.locals[f]:s.web.renown[f])||0;
}
function price(s,id){
 const g=goods[id],f=favor(s,g.site);
 const e=content360.systems.economy,shortage=s.day===e.shortageDay&&(g.slot==='armor'||g.heal)?e.shortage:0;
 const m=store2(g.site),reduction=f>=e.favor?m.discount:f<0?-m.surcharge:0;
 return Math.max(e.minimum,g.price+shortage-reduction-(g.site==='z2_port'&&s.flags.boatFavor?1:0));
}
function offer(s,id){
 const g=goods[id];
 if(g.buyer)return g.bids[s.day-1];
 const e=content360.systems.economy;
 return Math.max(e.minimum,Math.floor(g.price*e.resale));
}
function ledgerEntry(s,title,delta=0){
 s.pack.book.push({at:s.actions,title,delta,balance:s.gold});
}
function take(s,id){
 if(qty(s,id)<1||worn(s,id))throw Error('物品不可用');
 lots350(s,id,-1);if(--s.pack.bag[id]===0)delete s.pack.bag[id];
}
function give(s,id,cost){lots350(s,id,1,cost);s.pack.bag[id]=qty(s,id)+1}
function allowed(s,op,id){
 if(!Object.hasOwn(goods,id))return '未知物品';
 const g=goods[id];
 if(op==='sell'&&loot337[id])return '保留物證';
 if(op==='buy'||op==='sell'){
  if(!marketOpen(s)||!Object.hasOwn(vendors,s.place))return '店鋪未開';
  if(op==='buy'){
   if(s.place!==g.site)return '此處未出售';
   if(g.slot&&qty(s,id))return '已持有';
   if(supply(s,id)<1)return '售罄';
   if(s.gold<price(s,id))return '差 '+(price(s,id)-s.gold)+' G';
   return '';
  }
  if(!qty(s,id))return '未持有';
  if(worn(s,id))return '請先卸下';
  if(g.buyer&&g.buyer!==s.place)return '送往'+vendors[g.buyer].site;
  if(g.buyer&&ordersLeft(s,id)<=0)return '今日收滿';
  if(trade350(id)&&margin350(s,id)>remaining350(s))return '今日跑商額度僅餘 '+remaining350(s)+' G';
  return '';
 }
 if(!qty(s,id))return '未持有';
 if(op==='equip'||op==='remove'){
  if(!g.slot||worn(s,id)!==(op==='remove'))return '無法操作';
  if(!['hub','depart','road','side','altar','cordon','silence','breach'].includes(s.node))return '請在地圖或戰前換裝';
  return '';
 }
 if(op!=='use'||!(g.heal||g.sp))return '事件使用';
 if(!['hub','battle','depart','road','altar','side','silence','cordon','breach'].includes(s.node))return '此時無法使用';
 if(s.battle&&s.battle.potionTurn===s.battle.turn)return '本回合已用';
 if(g.heal&&s.hp>=s.maxhp)return '生命已滿';
 if(g.sp&&s.sp>=s.maxsp&&!(id==='blue'&&(s.energy337||0)<4))return '技能已滿';
 return '';
}
// Validate against the live state, never accept a price or quantity from UI.
function transact(state,op,id){
 const reason=allowed(state,op,id);if(reason)throw Error(reason);
 const s=structuredClone(state),p=s.pack,g=goods[id];
 let msg='',delta=0;
 if(op==='buy'){
  delta=-price(s,id);give(s,id,-delta);const key=till(s,id);p.bought[key]=(p.bought[key]||0)+1;
  msg=vendors[s.place].name+' · 買入'+g.name;
 }else if(op==='sell'){
  if(trade350(id))(p.dailyProfit??={})[s.day]=profit350(s)+margin350(s,id);
  delta=offer(s,id);take(s,id);const key=today(s,id);
  if(g.buyer)p.sold[key]=(p.sold[key]||0)+1;
  else if(g.slot)p.bought[id]=0;
  msg=vendors[s.place].name+' · 售出'+g.name;
 }else if(op==='equip'){
  p.worn[g.slot]=id;msg='裝備'+g.name;
 }else if(op==='remove'){
  delete p.worn[g.slot];msg='卸下'+g.name;
 }else{
  take(s,id);const k=g.heal?'hp':'sp',n=Math.min(g.heal||g.sp,s['max'+k]-s[k]);
  s[k]+=n;msg='使用'+g.name+' · '+k.toUpperCase()+' +'+n;
  if(s.battle)s.battle.potionTurn=s.battle.turn;
  if(id==='blue'){s.energy337=Math.min(4,(s.energy337||0)+2);if(s.battle)s.battle.energy=s.energy337}
  if(id==='bread'&&s.battle){journal337(s);s.ItemLedger.black_rye_bread.consumed_in_combat++}
 }
 s.gold+=delta;ledgerEntry(s,msg,delta);return journal337(s);
}
function settlePack(s,c,prev){
 initPack(s);
 if(c.spend){take(s,c.spend);ledgerEntry(s,'用掉'+goods[c.spend].name)}
 if(c.gold)ledgerEntry(s,c.text,s.gold-prev.gold);
 if(c.flags?.worked){give(s,'ink');ledgerEntry(s,lines360.settlePack.note)}
 if(c.flags?.courier){give(s,'salt');ledgerEntry(s,lines360.settlePack.note_2)}
 if(c.flags?.soup){give(s,'bread');ledgerEntry(s,lines360.settlePack.note_3)}
 if(c.flags?.saltGift){s.web.locals.gob=Math.min(10,(s.web.locals.gob||0)+1);ledgerEntry(s,lines360.settlePack.note_4)}
 if(c.flags?.breadGift){
  const b=s.web.bonds.goblin;b.trust=Math.min(10,b.trust+1);b.guard=Math.max(0,b.guard-1);
  s.web.log.push({at:s.actions,key:'goblin',text:lines360.settlePack.text});
 }
}
function goodsScene(s,sc){
 const n=s.node;
 const add=(id,text,to,flags)=>{if(qty(s,id))sc.choices.push({text,to,flags,spend:id,hint:'消耗 '+goods[id].name+' ×1'})};
 if(n==='road'||n==='cordon')add('rope',lines360.goodsScene.road,'side',{hooked:true,slipped:true});
 if(n==='silence')add('oil',lines360.goodsScene.silence,'refuge',{lit:true,rescued:true});
 if(n==='altar')add('bread',lines360.goodsScene.altar,'bargain',{breadGift:true});
 if(n==='side'&&s.flags.hooked)sc.text=lines360.goodsScene.side+sc.text;
 if(n==='refuge'&&s.flags.lit)sc.text=lines360.goodsScene.refuge+sc.text;
 if(n==='bargain'&&s.flags.breadGift)sc.text=lines360.goodsScene.bargain+sc.text;
 if(n==='deliver'&&qty(s,'salt')){
  const base=sc.choices.find(x=>x.flags?.delivered);
  if(base)sc.choices.push({...base,text:lines360.goodsScene.deliver,spend:'salt',hint:lines360.goodsScene.deliver_2,flags:{...base.flags,saltGift:true}});
 }
 if(n==='after'&&s.flags.saltGift)sc.text+=lines360.goodsScene.after;

 if(n==='side'&&qty(s,'ink')&&!s.flags.inkCopy)sc.choices.push({text:lines360.goodsScene.side_2,spend:'ink',to:'altar',flags:{inkCopy:true},discover:lines360.goodsScene.side_3,hint:lines360.goodsScene.side_4});
 if(n==='return'&&s.flags.inkCopy&&!s.flags.deposited){
  sc.text+=lines360.goodsScene.return;
 }
 append360(s,sc,'goods');
 if(n==='after'&&s.flags.deposited)sc.text+=lines360.goodsScene.after_2;
 if(n==='depart')sc.text+=lines360.goodsScene.depart+(units(s)?lines360.goodsScene.depart_2+units(s)+lines360.goodsScene.depart_3:lines360.goodsScene.depart_4);
 return sc;
}


// Compact line illustrations sized to the inventory, independent of the sprite atlas.
const engravings={
 sword:'M14 24 31 5l5-1-1 6-18 17M9 20l12 12M13 27l-8 8m-2-3 5 5M18 22 31 9',
 axe:'M6 35 31 6M4 33l4 4M14 14l9-10q4 7 13 9l-9 11q-3-9-13-10ZM30 13l-5 5',
 staff:'M8 35 24 19m-13 18 17-17M18 12Q19 1 30 4L25 9l6 6 6-4q-1 13-12 10zM14 27l4 4',
 armor:'M13 5 4 10l2 10 5-3v17l9 3 9-3V17l5 3 2-10-9-5Q20 17 13 5ZM11 22l9 4 9-4m-18 6 9 4 9-4M20 13v10',
 seal:'M20 3 33 11 35 24 20 37 5 24 7 11ZM20 10l8 10-8 10-8-10ZM20 10v20M12 20h16',
 lens:'M22 23 34 35l3-4-12-11M28 16a12 12 0 1 1-24 0 12 12 0 1 1 24 0M9 16q0-7 7-7',
 red:'M14 5h12v4h-2v6q19 15 2 20H14Q-3 30 16 15V9h-2ZM16 9h8M10 23q5-4 10 0t10 0M13 27v2',
 blue:'M15 4h10v5H15zM17 9v6L7 24l13 13 13-13-10-9V9M11 21l17 7M20 18v14',
 bread:'M4 24Q22-4 33 9q11 15-18 25Q4 37 4 24ZM11 17l7 5m0-11 6 6m1-10 5 5M9 29q14-2 22-11',
 rope:'M20 5a14 14 0 1 0 14 14A11 11 0 1 0 12 23a8 8 0 1 0 9-11q-8 4-3 10t11 4l7 9M6 28l-2 8 6-3',
 lamp:'M16 9q-2-11 4-7 6-4 4 7M8 13l8-5h8l8 5H8Zm3 0 2 18h14l2-18M9 35h22M20 17q-7 9 0 12 7-3 0-12Z',
 parcel:'M5 12 20 5l15 7v17l-15 7-15-7ZM5 12l15 8 15-8M20 20v16M12 9l16 8v14M28 9l-16 8v14',
 ink:'M9 35V24l4-4h11l4 4v11ZM11 19v-4h13v4M20 27 34 5Q22 4 19 14m8 3 7-2 2-10M9 29h19',
 page:'M8 4h16l8 8v24H8ZM24 4v8h8M14 17h12m-12 6h12m-12 6h8'
};
function etch(icon){
 return '<svg class="etch '+icon+'" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+engravings[icon]+'"/></svg>';
}
const inventoryTabs={bag:'背包',kit:'裝備',shop:'商店',relics:'要物',cash:'帳本'};
function relics(s){
 const f=s.flags;
 return [
 [f.portraitExamined&&!f.portrait,'肖像速寫',lines360.relics.portraitExamined],
 [f.miloAccepted&&!f.miloKept&&!f.Loin_PrepaidDeath,lines360.relics.miloAccepted,lines360.relics.miloAccepted_2],
 [f.bellLime,lines360.relics.bellLime,lines360.relics.bellLime_2],
 [f.registered,'公會木牌',s.job+lines360.relics.registered],
 [f.writ,lines360.relics.writ,lines360.relics.writ_2],
 [hasPrayer335(s),lines360.relics.note,lines360.relics.note_2],
 [f.copy,lines360.relics.copy,lines360.relics.copy_2],
 [f.rubbing,'封蠟拓片',lines360.relics.rubbing],
 [f.coin,'無面銅幣',lines360.relics.coin],
 [f.C3_ClaimReceipt,lines360.relics.C3_ClaimReceipt,lines360.relics.C3_ClaimReceipt_2],
 [f.portrait,'異常肖像',lines360.relics.portrait],
 [f.soup&&!f.delivered&&!s.flags.chapel,'湯罐',lines360.relics.soup],
 [f.delivered,'刻鐘木匙',lines360.relics.delivered],
 [f.inkCopy&&!f.deposited,'姓名副本',lines360.relics.inkCopy],
 [f.ledger,'朝聖名冊',lines360.relics.ledger],
 [f.keptBell,'黃銅鐘',f.promise?lines360.relics.promise:lines360.relics.promise_2],
 [f.scrap&&!f.matched,lines360.relics.scrap,lines360.relics.scrap_2],
 [f.bandage&&!s.life.used.linen,lines360.relics.bandage,lines360.relics.bandage_2]
 ].filter(r=>r[0]);
}
function cardItem(icon,title,sub,detail,controls='',extra='',stamp={}){
 return '<article class="wares '+extra+'"><div class="crest">'+etch(icon)+(stamp.icon||'')+'</div><div class="stockText"><small>'+sub+'</small><strong>'+title+'</strong>'+(stamp.note||'')+'<div>'+detail+'</div></div>'+controls+'</article>';
}
const wareType=g=>sockets[g.slot]||(g.buyer?'貨物':g.tool?'探索用品':'消耗品');
function operation(s,op,id,label){
 const why=allowed(s,op,id);
 return '<button class="flat tradeAction" data-op="'+op+'" data-sku="'+id+'" aria-label="'+goods[id].name+' · '+(why||label)+'" '+(why?'disabled':'')+'>'+(why||label)+'</button>';
}
function comparison(s,g){
 const old=goods[s.pack.worn[g.slot]];
 if(!old||old===g)return '';
 return '<div class="swap">將換下 '+old.name+' · '+old.detail+'</div>';
}
const stockStatNames={hit:'命中',damage:'傷害',skillHit:'技能命中',skillDamage:'技能傷害',ac:'護甲',resist:'減傷',cha:'魅力',wis:'感知',int:'智力'};
function effects(s){
 return Object.keys(stockStatNames).filter(k=>gear(s,k)).map(k=>stockStatNames[k]+' +'+gear(s,k)).join('　')||'未裝備加成';
}
function shopLocation(s){
 return marketOpen(s)&&vendors[s.place]?vendors[s.place].name:'王都商店';
}
function supplyButton(s){
 if(!marketOpen(s))return '';
 return '<button class="flat counter" data-modal="shop">'+shopLocation(s)+'　'+s.gold+' G　›</button>';
}
function inventory(s,tab,esc,hours,mode='buy'){
 const p=s.pack,owned=Object.keys(p.bag),open=marketOpen(s),local=vendors[s.place],funds=s.gold;
 const nav='<div class="packTabs">'+Object.entries(inventoryTabs).map(([id,name])=>'<button class="flat" aria-pressed="'+(tab===id)+'" data-modal="'+id+'">'+name+'</button>').join('')+'</div>';
 const head='<div class="packHead"><b>'+funds+' G</b><span>'+units(s)+' 件</span><span>HP '+s.hp+'/'+s.maxhp+'</span><span>SP '+s.sp+'/'+s.maxsp+'</span></div>';
 let html='';
 const grid=rows=>'<div class="stockGrid">'+rows.join('')+'</div>';
 function mine(id){
  const g=goods[id];let controls='';
  if(g.slot)controls=worn(s,id)?operation(s,'remove',id,'卸下'):operation(s,'equip',id,'裝備');
  else if(g.heal||g.sp)controls=operation(s,'use',id,'使用');
  else if(g.buyer&&open)controls='<button class="flat" data-travel="'+g.buyer+'">到店 · '+offer(s,id)+' G</button>';
  return cardItem(g.icon,g.name,wareType(g)+' × '+qty(s,id)+(worn(s,id)?'　已裝備':''),g.detail+(g.slot?comparison(s,g):''),controls,worn(s,id)?'inUse':'',stamp339(s,id));
 }
 if(tab==='bag'){
  html='<p>'+(s.battle?'每回合可用一次補給，不耗行動。戰鬥中無法換裝。':'點選物品使用或換裝。探索用品在場景選項中消耗，重要物品另存於「要物」。')+'</p>';
  if(!owned.length)html+='<div class="bare">'+etch('parcel')+'<strong>行囊還空著</strong><p>'+(open?'到補給所看看，或替書記謄寫失物簿，領取工錢與烏賊墨。':'在王都籌備期間可到店採買。')+'</p>'+(open?'<button class="flat" data-modal="shop">逛逛王都商店 ›</button>':'')+'</div>';
  for(const [title,filter] of [['補給與探索',g=>g.heal||g.sp||g.tool],['商貨',g=>g.buyer],['隨身裝備',g=>g.slot]]){
   const a=owned.filter(id=>filter(goods[id]));if(a.length)html+='<h3>'+title+'</h3>'+grid(a.map(mine));
  }
 }else if(tab==='kit'){
  html='<div class="outfit">'+gearList.map(k=>{
   const id=p.worn[k],g=goods[id];return '<section>'+etch(g?.icon||({weapon:'sword',armor:'armor',charm:'seal'})[k])+'<small>'+sockets[k]+'</small><strong>'+(g?g.name:'空置')+'</strong>'+(g?operation(s,'remove',id,'卸下'):'')+'</section>';
  }).join('')+'</div><div class="equipBuff">'+effects(s)+'</div><p>換下的物品會留在背包。檢定加成只在擲骰時生效，裝備不改變基礎屬性。</p>';
  const spare=owned.filter(id=>goods[id].slot&&!worn(s,id));html+=spare.length?grid(spare.map(mine)):(open?'<button class="flat" data-travel="yard">前往灰砧武具鋪 ›</button>':'沒有其他裝備。');
 }else if(tab==='relics'){
  const r=relics(s);html='<p>由劇情保管，不能出售。其他發現可在旅誌查看。</p>'+grid(r.map(([,t,d])=>cardItem('page',esc(t),'故事物品',esc(d))))+(r.length?'':'尚未取得。');
 }else if(tab==='cash'){
  const plus=p.book.reduce((a,b)=>a+Math.max(0,b.delta),0);
  html=waybill338(s)+'<div class="equipBuff">期初 '+p.opening+' G　收入 +'+plus+' G　支出 −'+(p.opening+plus-funds)+' G</div><p>從這個版本開始記帳，包含報酬、採買、使用與受贈紀錄。</p>';
  html+=p.book.slice().reverse().map(row=>'<div class="cashRow"><div><small>'+hours[row.at]+' · 餘額 '+row.balance+' G</small>'+esc(row.title)+'</div><b class="'+(row.delta>0?'profit':'')+'">'+(row.delta?(row.delta>0?'+':'')+row.delta+' G':'—')+'</b></div>').join('')||'<p>還沒有收支。</p>';
 }else if(tab==='shop'){
  if(!open)html='<p>商店只在王都地圖開放，第三日入夜打烊。出城後仍能使用背包。</p>';
  else{
   html='<div class="shops">'+Object.entries(vendors).map(([k,v])=>'<button class="flat" data-travel="'+k+'" aria-pressed="'+(s.place===k)+'"><strong>'+v.name+'</strong><small>'+v.site+'</small></button>').join('')+'</div>';
   if(local){
    const f=favor(s,s.place);
    html+='<div class="saleNotice">'+local.say+'<small>'+local.mark+' · '+(f>=2?'熟客每件最多省 '+store2(s.place).discount+' G':f<0?'戒備加價 '+store2(s.place).surcharge+' G':'平價')+'　'+(s.day===3?'出兵日，防具與生命補給漲 1 G':'移動及交易不扣時段')+'</small></div>';
    const sell=owned.filter(id=>!goods[id].buyer||goods[id].buyer===s.place);
    html+='<div class="shelfSwitch"><button class="flat" data-shelf="buy" aria-pressed="'+(mode==='buy')+'">買入</button><button class="flat" data-shelf="sell" aria-pressed="'+(mode==='sell')+'">售出 · '+sell.length+'</button></div>';
    if(mode==='sell'&&!sell.length)html+='<p>目前沒有可在這裡出售的物品。商貨請交給指定店家。</p>';
    if(mode==='sell'&&sell.length)html+=grid(sell.map(id=>{
     const g=goods[id];return cardItem(g.icon,g.name,'持有 '+qty(s,id)+' · 每件 '+offer(s,id)+' G',g.buyer?'今日還收 '+ordersLeft(s,id)+' 件'+(trade350(id)?' · 淨利 '+margin350(s,id)+' G · 今日額度剩 '+remaining350(s)+' G':''):'一般物品 · 售價低於買價',operation(s,'sell',id,'賣出 +'+offer(s,id)+' G'),'',stamp339(s,id));
    }));
    if(mode==='buy')html+=grid(Object.keys(goods).filter(id=>goods[id].site===s.place).map(id=>{
     const g=goods[id];
     return cardItem(g.icon,g.name+'　'+price(s,id)+' G',wareType(g)+' · 庫存 '+supply(s,id)+' · 持有 '+qty(s,id),g.detail+(trade350(id)?' · 每日可賺 '+rules350.trade.dailyProfit+' G，尚餘 '+remaining350(s)+' G。超額可留待明日。':'')+(g.buyer?'<div class="swap">'+vendors[g.buyer].site+' 今日收購 '+offer(s,id)+' G · 還收 '+ordersLeft(s,id)+' 件</div>':g.slot?comparison(s,g):''),g.slot&&qty(s,id)?(worn(s,id)?'<button class="flat" disabled>已裝備</button>':operation(s,'equip',id,'已持有 · 裝備')):operation(s,'buy',id,'買入'),'',stamp339(s,id));
    }));
   }else html+='<p>附近沒有店鋪。點上方店名直接移動，不耗時段。</p>';
   html+='<h3>商路行情</h3><p>非裝備商品每日補貨。每種商貨每天最多交兩件，下一個白晝重計。下列是第一日至第三日的收購價。</p>';
   for(const [id,g] of Object.entries(goods))if(g.buyer)html+='<div class="routeBid"><span>'+g.name+' · '+vendors[g.site].site+' → '+vendors[g.buyer].site+'</span><b>'+g.bids.map((v,i)=>i+1===s.day?'<em>'+v+'</em>':v).join(' / ')+' G</b></div>';
  }
 }
 return '<div class="packBook"><div class="packNav340">'+head+nav+'</div>'+html+'</div>';
}


// A watch advances only on a paid action. Reading a schedule never runs it.
const companions=structuredClone(content360.actors.companions);
const ids=Object.keys(companions);
function initCompany(s){
 if(!s.life)s.life={team:[],left:{},diary:[],work:{},used:{},outbound:[],pair:''};
 return s.life;
}
const hasMate=(s,id)=>!!s.life?.team.includes(id);
const settled=(s,id)=>id==='elin'?s.flags.truce:id==='philo'?s.flags.copy||s.web.visits.philo===1:true;
function routine(s,id,at=s.actions){if(id==='vera'&&(s.flags.Vera_SelfSave||s.web?.visits?.vera===-1))return [null,lines360.routine.vera];if(profile2(id)){const h=profile2(id).plan[at];return h?[h.site||null,h.task||'休息']:[null,'已離開']}
 if(id==='elin'&&at>=4&&s.flags.truce)return [null,'橋頭留守'];
 if(id==='lucien'&&s.flags.delivered)return ['temple',lines360.routine.lucien];
 return rules350.routines[id]?.[at]||[null,'已離開'];
}
function siteOf(s,id){
 if(!companions[id]||id==='vera'&&(s.flags.Vera_SelfSave||s.web?.visits?.vera===-1))return null;
 return hasMate(s,id)?s.place:routine(s,id)[0];
}
function entry(s,id,text){
 const x={at:s.actions,id,text};s.life.diary.push(x);
 s.news.push({at:x.at,message:companions[id].name+' · '+text});
}
function remember(s,id,text){
 s.web.log.push({at:s.actions,key:id,text});entry(s,id,text);
}
function inviteReason(s,id){if(profile2(id))return joinReason2(s,id);
 const l=s.life,b=s.web.bonds[id];
 if(s.node!=='hub'||s.actions>=6||s.flags.departure)return lines360.inviteReason.departure;
 if(l.left[id])return l.left[id];
 if(hasMate(s,id))return '同行中';
 const site=siteOf(s,id);
 if(!site)return routine(s,id)[1];
 if(!s.flags[id+'Met'])return lines360.inviteReason.note;
 if(b.guard>=3||s.web.visits[id]===-1)return lines360.inviteReason.note_2;
 if(b.trust<1)return lines360.inviteReason.note_3;
 if(l.team.length>=2)return lines360.inviteReason.note_4;
 if(site!==s.place)return '前往會合';
 return '';
}
function rearrange(s,id,action){
 if(!Object.hasOwn(companions,id)||s.node!=='hub'||s.actions>=6||s.flags.departure)return s;
 const join=action==='join';
 if(join?inviteReason(s,id):action!=='part'||!hasMate(s,id))return s;
 const x=structuredClone(s),l=x.life;
 if(join){l.team.push(id);if(profile2(id))meet2(x,id)}else l.team=l.team.filter(k=>k!==id);
 remember(x,id,join?companions[id].join:'暫別。若行程允許，可以再會合。');
 return x;
}
function leaveParty(s,id,why,line){
 if(!hasMate(s,id))return;
 s.life.team=s.life.team.filter(k=>k!==id);s.life.left[id]=why;
 remember(s,id,line||companions[id].exit);
}
function liveWatch(s,c,prev){
 const l=initCompany(s),w=l.work,f=s.flags;
 for(const id of [...l.team]){
  if(s.web.visits[id]===-1||s.web.bonds[id].guard>=3&&!(id==='lucien'&&!f.lucienBreak)){
   leaveParty(s,id,'信任破裂',id==='vera'||id==='lucien'?null:lines360.liveWatch.vera);continue;
  }
  if(id==='lucien'&&f.lucienBreak)leaveParty(s,id,'祭壇格殺');
  if(id==='elin'&&f.keptBell&&!f.promise&&f.victory)leaveParty(s,id,'拒絕掠奪',lines360.liveWatch.elin);
 }
 if(c.time)for(let a=prev.actions+1;a<=s.actions;a++){
  if(a===1&&!hasMate(s,'elin'))entry(s,'elin',lines360.liveWatch.note);
  if(a===2){
   if(!hasMate(s,'philo')){
    w.cache=!f.copy&&s.web.visits.philo!==-1;
    entry(s,'philo',w.cache?lines360.liveWatch.note_2:lines360.liveWatch.note_3);
   }else entry(s,'philo',lines360.liveWatch.note_4);
  }
  if(a===3&&w.cache&&!hasMate(s,'vera')&&s.web.visits.vera!==-1&&!f.scrap){
   w.handoff=true;entry(s,'vera',lines360.liveWatch.scrap);
  }
  if(a===3&&!hasMate(s,'lucien')&&!f.delivered){
   w.dressing=true;entry(s,'lucien',lines360.liveWatch.delivered);
  }
  if(a===4){
   for(const id of ['elin','philo']){
    if(hasMate(s,id)&&!settled(s,id))leaveParty(s,id,id==='elin'?'歸隊執勤':'北上送稿');
    else if(hasMate(s,id))entry(s,id,id==='elin'?lines360.liveWatch.elin_2:lines360.liveWatch.elin_3);
    else entry(s,id,routine(s,id)[1]+'。');
   }
   if(!hasMate(s,'vera')&&!f.merchantMet&&s.web.visits.vera!==-1){
    w.tip=true;entry(s,'vera',lines360.liveWatch.merchantMet);
   }
  }
  if(a===5&&!hasMate(s,'elin')&&w.dressing&&!f.truce&&s.web.visits.elin!==-1){
   w.stretcher=true;entry(s,'elin',lines360.liveWatch.truce);
  }
  if(a===5&&w.tip&&!f.merchantMet)entry(s,'vera',lines360.liveWatch.merchantMet_2);
  if(a===6&&!hasMate(s,'lucien')&&f.soup&&!f.delivered)entry(s,'lucien',lines360.liveWatch.soup);
 }
 if(c.flags?.departure){
  l.outbound=[...l.team];l.pair=[...l.team].sort().join('+');
  for(const id of l.team)remember(s,id,lines360.liveWatch.note_5);
 }
 if(c.flags?.mateHelp){
  const id=c.flags.mateHelp,b=s.web.bonds[id];b.warm=Math.min(10,b.warm+1);
  remember(s,id,c.text);
 }
 if(c.ending){
  l.finished=[...l.team];for(const id of l.team)remember(s,id,companions[id].end);
  l.team=[];
 }
}
const exchanges=structuredClone(content360.systems.exchanges);
function withParty(s,sc){
 const n=s.node,l=s.life,f=s.flags;
 if(!l||n==='hub')return sc;
 const inTeam=id=>l.team.includes(id);
 function option(id,text,to,flags={}){
  if(inTeam(id))sc.choices.push({text,to,flags:{...flags,mateHelp:id},hint:companions[id].name+lines360.withParty.note});
 }
 if(n==='vera'&&s.place==='market')sc.text=lines360.withParty.vera+sc.text;
 if(n==='lucien'&&s.place==='gate')sc.text=lines360.withParty.lucien+sc.text;
 append360(s,sc,'party');
 if(n==='after'&&f.matched)sc.text=lines360.withParty.after+sc.text;
 if(n==='silence'&&l.work.stretcher&&f.bandage)sc.choices.push({text:lines360.withParty.silence,to:'refuge',flags:{rescued:true},discover:lines360.withParty.silence_2});
 if(n==='depart')sc.text+='\n'+(l.team.length?lines360.withParty.depart+l.team.map(id=>companions[id].name).join('、')+'。':lines360.withParty.depart_2);
 if(['road','cordon','silence'].includes(n)&&exchanges[l.pair]&&((n==='road'&&['early','hold'].includes(f.departure))||n!=='road'))sc.text=exchanges[l.pair]+'\n'+sc.text;
 if(['road','silence','breach','altar','battle','bargain','side'].includes(n)&&l.team.length){
  sc.cast=[...new Set([sc.cast[0],...l.team,...sc.cast.slice(1)])];
 }
 if(n==='road')option('philo',lines360.withParty.road,'side',{inscription:true});
 if(n==='side'&&f.inscription)sc.text=lines360.withParty.side+sc.text;
 if(n==='silence')option('vera',lines360.withParty.silence_3,'refuge',{rescued:true});
 if(n==='cordon')option('vera',lines360.withParty.cordon,'side',{slipped:true});
 if(n==='breach')option('lucien',lines360.withParty.breach,'bargain',{medic:true});
 if(n==='altar'){
  option('elin',lines360.withParty.altar,'bargain',{sworn:true});
  if(f.scrap)sc.choices.push({text:lines360.withParty.scrap,to:'bargain',flags:{answered:true}});
  if(inTeam('lucien'))for(const c of sc.choices)if(c.flags?.firstAggression)c.hint=lines360.withParty.altar_2;
 }
 if(n==='bargain'){
  if(f.sworn)sc.text=lines360.withParty.sworn+sc.text;
  if(f.answered)sc.text=lines360.withParty.answered+sc.text;
  if(f.medic)sc.text=lines360.withParty.medic+sc.text;
 }
 if(n==='after'){

  sc.choices=sc.choices.filter(c=>!c.flags?.confidant||!['拒絕掠奪',lines360.withParty.after_2,'信任破裂'].includes(l.left[c.flags.confidant]));
  if(inTeam('philo')&&s.actions>=4&&sc.speaker==='菲洛的信'){
   sc.speaker='菲洛';sc.cast=['hero','philo'];sc.text=sc.text.replace(/酒保遞來一封信[^」]*」/,lines360.withParty.after_3);
  }
  for(const c of sc.choices)if(c.flags?.confidant==='philo'&&inTeam('philo'))c.text=c.text.replace(lines360.withParty.after_4,lines360.withParty.after_5);
  for(const id of l.team){
   const b=s.web.bonds[id];
   if(!cut336(s,id)&&!profile2(id)&&b.trust>0&&b.guard<3&&!sc.choices.some(c=>c.flags?.confidant===id))sc.choices.push({text:'留下'+companions[id].name+lines360.withParty.after_6,to:'lastDream',flags:{confidant:id},rel:{[id]:1},hint:lines360.withParty.after_7});
  }
 }
 if(n==='end'&&l.finished?.length)sc.text+='\n\n'+l.finished.map(id=>companions[id].end).join('\n');
 return sc;
}
function aids(s){
 const l=s.life;
 if(!l||!s.battle)return [];
 const out=l.team.filter(id=>!l.used[id]&&(id!=='lucien'||s.hp<s.maxhp)).map(id=>['help-'+id,companions[id].name+' · '+companions[id].move,companions[id].aid+' · 一次，不耗回合']);
 if(s.flags.bandage&&!l.used.linen&&s.hp<s.maxhp)out.push(['help-linen','使用西門紗布','恢復 6 HP · 一次，不耗回合']);
 return out;
}
function giveAid(s,act){
 const item=aids(s).find(row=>row[0]===act);if(!item)return s;
 const id=act.slice(5),b=s.battle,l=s.life;
 l.used[id]=true;
 const t=profile2(id);
 if(t){
  if(t.aid==='shield'){b.shield=true;b.shielder=people[id]}
  if(t.aid==='read')b.observe=true;
  if(t.aid==='heal')s.hp=Math.min(s.maxhp,s.hp+t.amount);
  if(t.aid==='focus')s.sp=Math.min(s.maxsp,s.sp+t.amount);
  if(t.aid==='talk')b.interpret=true;
 }
 if(id==='elin')b.shield=true;
 if(id==='philo')b.interpret=true;
 if(id==='vera'){b.observe=true;s.sp=Math.min(s.maxsp,s.sp+1)}
 if(id==='lucien'||id==='linen')s.hp=Math.min(s.maxhp,s.hp+(id==='linen'?6:10));
 b.log=item[1]+'。'+item[2];s.last=null;
 if(id!=='linen')remember(s,id,item[1]+'。'+companions[id].aid);
 return s;
}
function partyLine(s){
 const l=s.life,tip=l.diary.at(-1);
 return '<div class="partyLine"><button class="flat" data-modal="team">同行 '+l.team.length+'/2　'+(l.team.map(k=>companions[k].name).join('、')||'尋找旅伴')+' ›</button><span>'+(s.node==='battle'?lines360.partyLine.battle:s.flags.departure?lines360.partyLine.departure:s.actions===6?lines360.partyLine.departure_2:tip&&tip.at===s.actions?companions[tip.id].name+' · '+tip.text:lines360.partyLine.departure_3)+'</span></div>';
}
function companyBook(s,places,hours,portrait,esc){
 const l=s.life,active=s.node==='hub'&&s.actions<6&&!s.flags.departure;
 const ready=s.flags.registered&&!s.flags.departure&&s.actions<6;
 const cards=ids.map(id=>{
  const p=companions[id],b=profile2(id)?{trust:vState(s).bonds[id]||0,guard:0}:s.web.bonds[id],on=hasMate(s,id),[k,what]=routine(s,id),why=inviteReason(s,id);
  const status=l.finished?.includes(id)?'已同行歸來':l.left[id]||(on?'同行中':s.flags.departure?'留在城中或另有去向':!s.flags.registered?'尚未出發':(k?places[k][0]+' · ':'')+what);
  const where=active&&!on&&!l.left[id]&&k&&s.place!==k?'<button class="flat" data-place="'+k+'">前往'+places[k][0]+' ›</button>':'';
  const action=active&&(on||!why)?'<button class="flat" data-mate="'+id+'" data-order="'+(on?'part':'join')+'">'+(on?'暫別':'邀請同行')+'</button>':where;
  const plan=ready&&!on&&!l.left[id]?'<div class="itinerary">'+[0,1,2,3,4,5].map(a=>{
   const [dest,doing]=routine(s,id,a);
   return '<span class="'+(a===s.actions?'now':a<s.actions?'past':'')+'">'+(dest?places[dest][0].replace('渡鴉','').replace('騎士','').replace('橋頭',''):doing.slice(0,2))+'</span>';
  }).join('')+'</div>':'';
  return '<section class="leaf '+(on?'accompany':'')+'"><div class="who"><div class="portrait">'+portrait(id,true)+'</div><div><small>'+p.role+' · '+esc(status)+'</small><strong>'+p.name+'</strong><small>信任 '+b.trust+'　戒心 '+b.guard+'</small></div></div>'+plan+'<p>'+p.rule+'</p><div class="memory">'+p.gift+'<br>戰鬥 · '+p.aid+'</div><div class="orders">'+action+'<small>'+(active&&!on?esc(why):on&&ready&&!settled(s,id)?'第三日將離隊':'')+'</small></div></section>';
 }).join('');
 return archive2(s,esc)+'<p>在王都地圖與熟人會合，信任至少 1、戒心低於 3 可邀請。至多兩人，出城後固定。同行可在回城時談心。<br>六格依序為三日的白晝、暮色，顯示未同行時的預定去向。</p><div class="leaves">'+cards+'</div><h3>旅伴記事</h3>'+l.diary.slice().reverse().map(d=>'<div class="history"><small>'+hours[d.at]+' · '+companions[d.id].name+'</small>'+esc(d.text)+'</div>').join('');
}



// Each entry refers to a local community, never an entire ancestry.
// faction = [name, desk, appointment, privilege, mandate, internal dispute]
const houses=structuredClone(content360.world.houses);
// ancestry, community, venue, title, encounter, community action, rival action, sponsor, rival, letter, consequence
const streets=structuredClone(content360.world.streets);
const faces=structuredClone(content360.actors.faces);

const visits=structuredClone(content360.world.visits);
const ties=structuredClone(content360.actors.ties);
function weave(s){
 if(s.web)return s.web;
 const w=s.web={bonds:{},renown:{},locals:{},posts:{},cases:{},visits:{},log:[]};
 for(const id in faces){
  const n=s.relation[id]||0;
  w.bonds[id]={trust:n,warm:Math.max(0,n),guard:Math.max(0,-n),seen:!!(n||s.flags[id+'Met']||id==='clerk'&&s.flags.registered||id==='lily'&&s.history.length||id==='brother'&&s.flags.delivered||id==='goblin'&&s.flags.spared)};
 }
 for(const a of bookData.actors)w.bonds[a.id]={trust:0,guard:0,warm:0,seen:false};if(s.flags.registered)w.renown.guild=1;
 if(s.flags.delivered){w.locals.gob=2;w.bonds.brother.trust=2;w.bonds.brother.warm=2}
 if(s.flags.archive){w.locals.elf=1;w.renown.moon=1}
 if(s.flags.truce)w.renown.crown=2;
 if(s.flags.soup)w.renown.church=s.flags.delivered?2:1;
 return w;
}
const value=(a,k)=>a[k]||0;
const eligible=(w,id)=>!w.posts[id]&&value(w.renown,id)>=2;
const licensed=(w,id)=>w.posts[id]&&value(w.renown,id)>=0;
function available(s,k){
 const w=weave(s);
 return Object.keys(visits).filter(id=>s.actions>=2&&s.actions<4&&s.flags[id+'Met']&&!w.visits[id]&&
 k===siteOf(s,id));
}
function leads(s,k){
 const w=weave(s),out=[];
 if(s.actions>=6)return out;
 const offer=(to,text,hint)=>out.push({choiceId:'hub.'+to,to,text,hint,cost:1});
 for(const id of available(s,k))offer('visit_'+id,faces[id][0]+' · '+visits[id][1],lines360.leads.note+(w.bonds[id].trust<1?lines360.leads.note_2:'私下談談'));
 for(const [id,h] of Object.entries(houses))if(h[1]===k&&eligible(w,id))offer('post_'+id,lines360.leads.note_3+h[2],h[3]);
 for(const [id,r] of Object.entries(streets))if(r[2]===k&&!w.cases[id]&&short337(s))offer('case_'+id,r[3],r[0]+' · '+r[1]);
 return out;
}
function threadScene(s){
 const kind=index360.get(s.node)?.kind;
 if(kind!=='thread'&&kind!=='work')return;
 if(kind==='thread')weave(s);
 return render360(s,kind)
}
function record(s,c,before,scene){
 const w=weave(s),f=c.flags||{},e=c.effect||{},node=before.node;
 const cap=n=>Math.max(-10,Math.min(10,n));
 const bump=(a,k,n)=>a[k]=cap(value(a,k)+n);
 const log=(key,text)=>w.log.push({at:before.actions,key,text});
 function bond(k,t,a,g,why){
  const b=w.bonds[k];b.seen=true;b.trust=cap(b.trust+t);b.warm=Math.max(0,cap(b.warm+a));b.guard=Math.max(0,cap(b.guard+g));
  log(k,why);
 }
 const rep=(k,n)=>bump(w.renown,k,n);
 const local=(k,n)=>bump(w.locals,k,n);
 for(const id of scene.cast)if(w.bonds[id]&&!c.free)w.bonds[id].seen=true;
 if(f.keptBell&&!f.promise)bond('lily',-1,0,1,lines360.record.keptBell);

 if(node==='dream1'||node==='dream2')bond('lily',0,c.trait==='faith'||c.trait==='boundary'?1:0,c.trait==='hunger'?1:0,c.text);
 for(const [id,n] of Object.entries(c.rel||{}))bond(id,Math.sign(n),Math.max(0,n),n<0?2:0,c.text);
 if(f.confidant)bond(f.confidant,1,1,-1,lines360.record.confidant);
 const frame={...before,selected:c,next:s};
 for(const rule of content360.effects.relationships){
  if(!read360(rule.when,frame))continue;
  for(const [house,n] of Object.entries(rule.renown))rep(house,n);
  for(const [community,n] of Object.entries(rule.local))local(community,n);
  const b=rule.bond;
  if(b)bond(b.actor,b.trust,b.warm,b.guard,b.line?lines360.record[b.line]:c.text)
 }
 if(node==='merchant')bond('merchant',f.portrait?2:0,1,s.flags.portraitExamined?2:0,c.text);
 if(f.referral){
  const k=f.referral,r=streets[k];local(k,-1);rep(r[7],1);
  log('case_'+k,r[1]+lines360.record.referral+houses[r[7]][0]+lines360.record.referral_2);
 }
 if(f.dreamSide)bond('lily',f.dreamCup?1:0,1,f.dreamFace?1:0,c.text);
 if(e.local){
  const [id,n]=e.local,r=streets[id];w.cases[id]=n;local(id,2*n);
  rep(r[n>0?7:8],2);rep(r[n>0?8:7],-1);
  log('case_'+id,(n>0?r[5]:r[6])+'　'+houses[r[n>0?7:8]][0]+' +2 ／ '+houses[r[n>0?8:7]][0]+' −1');
 }
 if(e.visit){
  const [id,n]=e.visit;w.visits[id]=n;
  const delta=content360.effects.visit[n>0?'positive':'negative'];
  bond(id,delta.trust,delta.warmth,delta.guard,visits[id][n>0?6:7]);
  bump(s.relation,id,delta.relation);rep(visits[id][5],delta.renown);local(ties[id],delta.local);
 }
 if(e.post){w.posts[e.post]=true;log('post_'+e.post,'受任為'+houses[e.post][2]+'。')}
 if(s.node==='battle'&&!c.trial&&!c.ink&&!c.settle)bond('goblin',-2,0,3,lines360.record.battle);
 if(s.node==='bargain')bond('goblin',1,1,-1,c.text);
 if(f.rescued||f.family){local('gob',1);bond('goblin',2,1,-1,c.text)}
 if(f.keptBell||f.bellLeft||f.pact){
  const n=f.keptBell&&!f.promise?-2:1;local('gob',n);bond('goblin',n,1,n<0?3:0,c.text);
 }
 if((node==='return'||node==='witness')&&s.node==='after'){
  rep('guild',f.concealed?-1:f.anonymous?2:1);
  bond('clerk',f.concealed?-1:1,0,f.concealed?1:0,c.text);
  if(f.published||f.anonymous){rep('crown',2);rep('north',-1);local('gob',-2)}
  if(f.sealed){rep('north',1);local('gob',1)}
  if(w.visits.elin===1)bond('elin',f.concealed?-3:1,0,f.concealed?3:0,f.concealed?lines360.record.concealed:lines360.record.concealed_2);
 }
 if(node==='refuge')bond('brother',1,1,0,lines360.record.refuge);
 const shifts=Object.keys(houses).filter(k=>value(w.renown,k)!==value(before.web.renown,k)).map(k=>{
  const diff=value(w.renown,k)-value(before.web.renown,k);
  const change=w.posts[k]&&licensed(w,k)!==licensed(before.web,k)?(licensed(w,k)?'復職':'停權'):eligible(w,k)&&!eligible(before.web,k)?'可受任':'';
  return houses[k][0]+(diff>0?' +':' ')+diff+(change?' · '+change:'');
 });
 if(shifts.length&&!e.local)log('public',shifts.join(' ／ '));
 if(c.ending)bond('lily',0,c.trait==='boundary'?1:0,c.trait==='power'?2:0,c.text);
}

// An introduction is only good in the neighborhood that witnessed the favor.
function colorScene(s,sc){
 const w=weave(s),v=w.visits,f=s.flags,n=s.node;
 const add=(text,to,flags,more={})=>sc.choices.push({text,to,flags,...more});
 if(n==='hub')return sc;

 if(n==='altar'&&value(w.locals,'gob')<0)for(const c of sc.choices)if(c.roll)c.roll={...c.roll,dc:c.roll.dc+2};
 if(n==='merchant'&&value(w.locals,'sea')>=2){
  const offer=sc.choices.find(c=>c.gold===-9);
  if(offer){offer.gold=-6;offer.text=lines360.colorScene.merchant;sc.text+=lines360.colorScene.merchant_2}
 }
 if(n==='orders'&&v.elin<0)sc.text=lines360.colorScene.orders+sc.text;



 if(n==='altar'&&v.lucien<0)sc.choices=sc.choices.filter(c=>c.choiceId!=='altar.06');
 if(n==='road'&&v.lucien<0)sc.choices=sc.choices.filter(c=>!c.flags?.prayed);

 append360(s,sc,'color');
 if(n==='altar'&&value(w.locals,'gob')<0)sc.text+=lines360.colorScene.altar_2;
 if(n==='bargain'&&f.neighbor)sc.text=lines360.colorScene.bargain+sc.text;
 if(n==='return'){
  if(v.elin>0)sc.text+=lines360.colorScene.return;
 }
 if(n==='after'){
  night336(s,sc);
  if(v.vera>0&&sc.speaker==='薇拉')sc.text=sc.text.replace(lines360.colorScene.after,lines360.colorScene.after_2);
  if(f.referral)sc.text=lines360.colorScene.referral+streets[f.referral][1]+lines360.colorScene.referral_2+sc.text;
  const letters=Object.keys(w.cases).map(id=>streets[id][w.cases[id]>0?9:10]);
  for(const id in v)if(v[id]<0)letters.push(visits[id][7]);
  if(letters.length)sc.text+=lines360.colorScene.after_3+letters.join('\n');
  for(const id in v)if(!cut336(s,id)&&v[id]>0&&w.bonds[id].trust>=2&&w.bonds[id].warm>=2&&w.bonds[id].guard<3){
   const label=id==='philo'&&s.actions>=4&&!s.life?.team.includes('philo')?lines360.colorScene.philo:'找'+faces[id][0]+'談談';
   add(label+lines360.colorScene.after_4,'lastDream',{confidant:id},{rel:{[id]:1},hint:lines360.colorScene.after_5});
  }
 }
 if(n==='lastDream'&&(!f.pact||f.keptBell||f.pactAnswer350)){
  if(w.bonds.lily.guard>=2)sc.text+=lines360.colorScene.lastDream;
  if(w.bonds.lily.guard>=2)sc.choices=sc.choices.filter(c=>c.ending!=='空座之邀');
  if(f.confidant)sc.text=({elin:lines360.colorScene.elin,philo:lines360.colorScene.philo_2,lucien:lines360.colorScene.lucien,vera:lines360.colorScene.vera})[f.confidant]+'\n'+sc.text+'\n「你跟'+faces[f.confidant][0]+lines360.colorScene.confidant;
  sc.text+=f.soldRain?lines360.colorScene.soldRain:lines360.colorScene.soldRain_2;
 }
 if(n==='end'&&f.sharedRain)sc.text+=lines360.colorScene.end;
 return sc;
}
function watchwords(s){
 const w=weave(s),m=w.log.at(-1);
 if(!m)return lines360.watchwords.note;
 return (faces[m.key]?.[0]||streets[m.key.slice(5)]?.[1]||houses[m.key.slice(5)]?.[0]||'王都')+' · '+m.text;
}
function folio(s,tab,esc,places,portrait,hours){
 const w=weave(s),here=s.node==='hub'&&s.actions<6;
 const tabs={bonds:'人物',locals:'族群',renown:'勢力',track:'往來'};
 const sign=n=>n>0?'+'+n:String(n);
 const jump=(k,label)=>here?'<button class="flat" data-place="'+k+'">'+label+' ›</button>':'';
 const nav='<div class="tabs2">'+Object.entries(tabs).map(([k,t])=>'<button class="flat" aria-pressed="'+(tab===k)+'" data-modal="'+k+'">'+t+'</button>').join('')+'</div>';
 const card=(name,tag,desc,body,foot='',icon='')=>'<section class="leaf"><div class="who">'+icon+'<div><small>'+tag+'</small><strong>'+name+'</strong></div></div><p>'+desc+'</p>'+body+foot+'</section>';
 const bars=(pairs)=>'<div class="pips">'+pairs.map(([k,n])=>'<span>'+k+' <b class="'+(n<0?'loss':'')+'">'+sign(n)+'</b></span>').join('')+'</div>';
 const latest=k=>{const m=w.log.findLast(x=>x.key===k);return m?'<div class="memory">'+esc(m.text)+'</div>':''};
 if(tab==='bonds')return nav+'<p>實際同行，或再訪後信任和親近皆達 2、戒心低於 3，可在回城後談心。行程以「同行」為準。第二日白晝和暮色可再訪。信任不足 1 可找當地人引介。</p><div class="leaves">'+Object.entries(faces).map(([k,[name,role,loc,bio]])=>{
  const b=w.bonds[k],site=siteOf(s,k),open=site&&available(s,site).includes(k);
  const status=b.guard>=3?'防備':b.trust>=2?'信賴':b.warm>=2?'親近':b.seen?'相識':'尚未結識';
  return card(name,role+' · '+status,(k==='vera'&&s.flags.Vera_SelfSave?'割帳後失去行蹤':loc)+(b.seen?'<br>'+bio:''),b.seen?bars([['信任',b.trust],['親近',b.warm],['戒心',b.guard]])+latest(k):'',open?jump(site,'再訪 · '+places[site][0])+(b.trust<1?'<small>引介 · '+streets[ties[k]][1]+'</small>':''):'',!['lily','brother'].includes(k)?'<div class="portrait">'+portrait(k,true)+'</div>':'');
 }).join('')+'</div>';
 if(tab==='renown')return nav+'<p>聲望達 +2 可到指定地點受任，每次花 1 時段。職務可兼任，聲望為負時暫停權限。私人交情另計。</p>'+Object.entries(houses).map(([k,[name,site,job,perk,task,split]])=>{
  const status=w.posts[k]?(licensed(w,k)?'在職':'停權'):eligible(w,k)?'可受任':k==='guild'&&s.flags.registered?'登記會員':'未受任';
  const src=Object.values(streets).filter(r=>r[7]===k).map(r=>r[1]).join('、');
  return card(name,status+' · 聲望 '+sign(value(w.renown,k)),split,'<div class="memory">'+job+' · '+perk+'<br>引薦人脈 · '+src+'</div>',!w.posts[k]?jump(site,places[site][0]):'');
 }).join('');
 if(tab==='locals')return nav+'<p>只記當地人的評價。亡者仍有生前的族群。每件事花 1 街巷短時，查看和離開免費。幫過的社群評價達 +2，可請他們為結案報告作保。選擇會讓一方推薦你，也可能得罪另一方。</p><div class="leaves">'+Object.entries(streets).map(([k,[race,group,site,title,,,,x,y]])=>card(group,race+' · '+places[site][0]+' · '+sign(value(w.locals,k)),title, w.cases[k]?latest('case_'+k):'<div class="memory">'+houses[x][0]+' ／ '+houses[y][0]+'</div>',!w.cases[k]?jump(site,'前往'+places[site][0]):'<small>已了結</small>')).join('')+'</div>';
 return nav+(w.log.slice().reverse().map(m=>'<div class="history"><small>'+hours[m.at]+' · '+(faces[m.key]?.[0]||streets[m.key.slice(5)]?.[1]||houses[m.key.slice(5)]?.[0]||'勢力聲望')+'</small>'+esc(m.text)+'</div>').join('')||'<p>往來簿還是空的。</p>');
}


// Window end is exclusive. Multi-step errands must have enough watches left.
const hours=structuredClone(content360.world.hours);
const lastWatch=hours.length-1;
const windows=structuredClone({...content360.world.windows,gate:lastWatch});
const canDream=s=>read360(content360.systems.canDream,s);
const canTrade=s=>read360(content360.systems.canTrade,s);
const trustedByElin=s=>read360(content360.systems.trustedByElin,s);

function agenda(s){
 const f=s.flags,a=s.actions,atInn=a>=windows.library;
 const rows=[];
 function add(id,title,place,until,done,detail,miss,steps=1,ready=true){
  const remaining=until-a;
  const state=done?'完成':remaining<steps?'錯過':f.departure?'離城':!ready?'待機':remaining===steps?'限時':'可行動';
  rows.push({id,title,place,until,state,detail:state==='錯過'?miss:detail});
 }
 add('book',lines360.agenda.note,'library',windows.library,f.copy,
  f.copy?lines360.agenda.copy:f.archive?lines360.agenda.archive:lines360.agenda.archive_2,
  a<2?lines360.agenda.note_2:lines360.agenda.note_3,f.archive?1:2);
 add('philo',lines360.agenda.note_4,atInn?'inn':'library',windows.orders,f.philoMet,
  f.philoMet?lines360.agenda.philoMet:atInn?lines360.agenda.philoMet_2:lines360.agenda.philoMet_3,lines360.agenda.philoMet_4);
 add('truce','暫緩討伐','yard',windows.orders,f.truce,
  f.truce?lines360.agenda.truce:!f.elinMet?lines360.agenda.elinMet:trustedByElin(s)?lines360.agenda.elinMet_2:lines360.agenda.elinMet_3,
  a<4?lines360.agenda.note_5:lines360.agenda.note_6,f.elinMet?1:2);
 add('merchant','肖像畫商','market',windows.merchant,f.merchantMet,
  f.merchantMet?lines360.agenda.merchantMet:a<1?lines360.agenda.merchantMet_2:canTrade(s)?lines360.agenda.merchantMet_3:lines360.agenda.merchantMet_4,
  a<5?lines360.agenda.note_7:lines360.agenda.note_8,a>=1&&!canTrade(s)?2:1,a>=1&&canTrade(s));
 add('soup',lines360.agenda.note_9,f.soup?'gate':'temple',windows.gate,f.delivered,
  f.delivered?lines360.agenda.delivered:f.soup?lines360.agenda.soup:lines360.agenda.soup_2,
  f.soup?lines360.agenda.soup_3:lines360.agenda.soup_4,f.soup?1:2);
 if(canDream(s)||f.dreamSide)add('dream','閣樓的夢','inn',windows.gate,f.dreamSide,
  f.dreamSide?lines360.agenda.dreamSide:lines360.agenda.dreamSide_2,lines360.agenda.dreamSide_3,1,a%2===1);
 return rows;
}

// Show consequences before the first commitment, including lost prerequisites.
function warnings(s){
 const a=s.actions,f=s.flags;
 if(a>=lastWatch||f.departure||!f.registered)return [];
 const lines=[];
 if(a===0&&!f.archive)lines.push(lines360.warnings.archive);
 if(a===1)lines.push(lines360.warnings.note);
 if(a===2&&!f.elinMet)lines.push(lines360.warnings.elinMet);
 if(a===3){
  if(!s.quill?.done?.vow&&bookData.events.some(e=>e.id==='vow'))lines.push(lines360.warnings.vow);
  if(!f.truce)lines.push(f.elinMet?lines360.warnings.elinMet_2:lines360.warnings.elinMet_3);
  if(!f.philoMet)lines.push(lines360.warnings.philoMet);
 }
 if(a===3&&!f.merchantMet&&!canTrade(s))lines.push(lines360.warnings.merchantMet);
 if(a===4&&!f.soup)lines.push(lines360.warnings.soup);
 if(a===4&&!f.merchantMet&&canTrade(s))lines.push(lines360.warnings.merchantMet_2);
 if(a===5){
  lines.push(f.truce?lines360.warnings.truce:lines360.warnings.truce_2);
  if(f.soup&&!f.delivered)lines.push(lines360.warnings.soup_2);
  if(canDream(s)&&!f.dreamSide)lines.push(lines360.warnings.dreamSide);
 }
 return lines;
}

function eventChanges(before,after){
 if(!before.flags.registered||before.flags.departure)return [];
 if(after.flags.departure){
  const left=agenda(before).filter(e=>!['完成','錯過'].includes(e.state)).map(e=>e.title);
  return left.length?[{at:after.actions,message:lines360.eventChanges.message+left.join('、')}]:[];
 }
 const prior=new Map(agenda(before).map(e=>[e.id,e.state]));
 return agenda(after).filter(e=>prior.get(e.id)!==e.state&&['完成','錯過'].includes(e.state))
  .map(e=>({at:after.actions,message:e.title+' · '+e.state+'。'+e.detail}));
}



// World time is measured only in completed preparations. Looking around is free.

const places=structuredClone(content360.world.places);
function syncClock(s){
 s.actions=Number.isInteger(s.actions)?Math.min(windows.gate,Math.max(0,s.actions)):0;
 s.day=Math.min(3,1+Math.floor(s.actions/2)); s.slot=s.actions===6?2:s.actions%2;
 if(!Object.hasOwn(places,s.place)) s.place='guild';
 if(s.node==='hub'&&s.actions===6)s.place='gate';
 if(!Array.isArray(s.news))s.news=[];
 if(s.node==='hub'&&!s.news.length)addNews(s,headlines(s));
 return s;
}
function patrol(s){return read360(content360.systems.patrol,s)}
const situations=structuredClone(content360.world.situations);
function headlines(s){return read360(content360.world.headlines[s.actions],s)}
function addNews(s,message){
 s.news.push({at:s.actions,message});
}
function cityScenes(s){return render360(s,'city')}

function adaptScene(s,sc){return variants360(s,sc)}
function visitPlace(s,key){
 if(s.node!=='hub'||s.actions>=windows.gate||!Object.hasOwn(places,key))return s;
 return {...s,place:key};
}
function chronicle(s,c,before){
 s.news.push(...eventChanges(before,s));
 if(c.time)addNews(s,headlines(s));
 if(c.flags?.soup)addNews(s,lines360.chronicle.note);
 if(c.flags?.departure)addNews(s,'離城。'+situations[c.flags.departure]);
 if(c.flags?.stoodDown)addNews(s,lines360.chronicle.note_2);
 if(c.flags?.family)addNews(s,lines360.chronicle.note_3);
 if(c.flags?.rescued)addNews(s,lines360.chronicle.note_4);
 if(c.flags?.missing)addNews(s,lines360.chronicle.note_5);
}

const stats=structuredClone(content360.systems.stats);
const hiddenNames=structuredClone(content360.systems.hiddenNames);
const people=structuredClone(content360.actors.people);

const base=()=>{const s={...structuredClone(content360.systems.initial),hidden:{...R337.base}};weave(s);initCompany(s);initPack(s);apprenticeship(s);return journal337(s)};
const mod=n=>Math.floor((n-content360.systems.checks.base)/content360.systems.checks.step);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const h=(s,k)=>s.hidden[k], f=(s,k)=>!!s.flags[k], a=(s,k)=>s.attr[k];
function persona(s){
 const {minimum,traits,default:fallback}=content360.systems.personality;
 let best=-Infinity,name=fallback;
 for(const t of traits){
  const score=s.trait[t.trait]||0;
  if(score<minimum||score<=best)continue;
  if(t.value&&!operate360(t.comparison,s.hidden[t.value],R337.gates[t.trait]))continue;
  best=score;name=t.name
 }
 return name
}
function voice(s,context){
 const key=persona(s),v=content360.actors.voices;
 const line=v[context]?.[key]||v.lookup[key]?.[context]||v.default[context];
 return read360(line,s)
}
function identity(s){
 if(s.flags.chapel&&s.flags.keptBell&&s.hidden.fai>=R337.gates.faith&&s.hidden.eth<=45)return lines360.identity.chapel;
 if(s.flags.chapel&&s.hidden.pol>=26&&s.flags.published)return lines360.identity.chapel_2;
 if(s.flags.chapel&&s.hidden.eth>=66&&s.relation.elin>=2)return lines360.identity.chapel_3;
 if(s.flags.chapel&&s.flags.archive&&s.attr.int>=14)return lines360.identity.chapel_4;
 if(s.flags.chapel&&s.flags.pact)return lines360.identity.chapel_5;
 if(s.flags.chapel)return lines360.identity.chapel_6;
 if(s.flags.registered)return s.job;
 return lines360.identity.note;
}
function sceneClock335(s){
 if([...fires337,'dream1','dream2','past1','past2','past3','wake'].includes(s.node))return lines360.sceneClock335.note;
 if(['pennyReply','pennyBridge','pennyBell'].includes(s.node))return lines360.sceneClock335.note_2;
 if(s.node.startsWith('penny'))return lines360.sceneClock335.note_3;
 return (s.flags.departure?lines360.sceneClock335.departure:'')+hours[s.actions]
}
const objectives=s=>s.node.startsWith('past')?lines360.objectives.note:s.node.startsWith('penny')?lines360.objectives.note_2+pennySummary335(s.flags):s.ending?lines360.objectives.note_3:!f(s,'registered')?lines360.objectives.note_4:f(s,'chapel')?(s.node==='return'?lines360.objectives.return:lines360.objectives.return_2):s.flags.departure?lines360.objectives.departure:s.actions>=6?lines360.objectives.departure_2:lines360.objectives.departure_3;
// Resolve data first. Native encounter systems decorate a fresh scene, then the
// author's project overrides only the choices that actually survived the gates.
function getScene(s){
 if(s.arc)return arcScene(s);
 if(s.push337){
  // Keep the current location until the player resolves a near miss.
  const {push337,...before}=s;
  const {art,artwork}=getScene(before);
  return {...extra337(s),art,artwork}
 }
 const orig=extraScene335(s)||combatScene(s,goodsScene(s,plainScene(s)));
 if(s.node==='return')for(const c of orig.choices){
  const f=c.flags;
  if(c.to==='after'&&c.gold===money338.report&&(f?.published||f?.concealed||f?.anonymous||f?.sealed)&&!f.matched&&!f.referral&&!f.deposited&&!f.audited)c.standardReport=true
 }
 const scene=vScene(s,orig);
 const result=[decorate335,tell336,flow337,teach338,chapterScene350,patchScene335]
  .reduce((current,apply)=>apply(s,current),scene);
 return localStage(s,result)
}
function plainScene(s){
const special=threadScene(s);if(special)return special;const city=cityScenes(s);if(city){if(s.node==="hub")city.voice=voice(s,"hub");return withParty(s,colorScene(s,city))}
const current=render360(s,'main')||render360(s,'main',content360.systems.initial.node);
return withParty(s,colorScene(s,adaptScene(s,current)));
}

const increment=(obj,delta,lo,hi)=>{for(const [k,v] of Object.entries(delta||{}))obj[k]=clamp((obj[k]||0)+v,lo,hi)};
function chooseCore337(s,c,rng,raw){
 const before=s,scene=getScene(s),source=scene.title,at=s.actions;s=syncClock(structuredClone(s));
 if(c.gold<0&&s.gold+c.gold<0)throw Error('Insufficient gold');
 apprenticeship(s);
 if(c.kind337==='advanced'&&(c.trial!=='drill'||!c.short||!short337(before)))return before;
 if((c.trial||c.settle)&&(before.flags[c.trial||'ferry']||before.node!==({red337:'redNotice337',siege337:'cordon'}[c.trial]||c.trial||'ferry')))return before;
 s.last=null;
 const bounds=content360.systems.bounds;
 increment(s.hidden,c.h,...bounds.hidden);
 if(c.trait)s.trait[c.trait]=(s.trait[c.trait]||0)+1;
 increment(s.relation,c.rel,...bounds.relation);
 const prevCon=s.attr.con;increment(s.attr,c.attr,...bounds.attr);
 if(s.attr.con>prevCon){s.maxhp+=(s.attr.con-prevCon)*bounds.constitutionHP;s.hp=Math.min(s.maxhp,s.hp+(s.attr.con-prevCon)*bounds.constitutionHP)}
 Object.assign(s.flags,c.flags||{});
 if(c.skill&&!s.skills.includes(c.skill))s.skills.push(c.skill);
 if(c.job)s.job=c.job;
 if(c.gold)s.gold=Math.max(0,s.gold+c.gold);
 if(c.time){if(at+c.time>lastWatch)throw Error("Time exceeded");s.actions+=c.time;syncClock(s)}
 if(c.rest){s.hp=s.maxhp;s.sp=s.maxsp;}
 if(c.discover&&!s.discovered.includes(c.discover))s.discovered.push(c.discover);
 let to=c.to;
 if(c.roll){
  to=raw.margin>=0?c.roll.success:c.roll.fail;
  s.last=raw;if(before.node==='merchant'&&raw.margin>=0)s.flags.portraitExamined=true;
 }
 if(c.ending)s.ending=c.ending;
 if(before.node==='dream1')s.WorldState.intro_played=true;
 if(!c.free)s.history.push({at,place:before.place,time:c.time||0,scene:source,text:c.text,person:persona(s),result:s.last});
 s.node=to;vApply(s,c);record(s,c,before,scene);syncClock(s);chronicle(s,c,before);liveWatch(s,c,before);settlePack(s,c,before);
 if(to==='battle'){late2(s,c);beginTrial(s,c.ink?.encounter?'duel_'+c.ink.encounter.foe:c.settle?'ferry':c.trial==='drill'&&c.kind337==='advanced'?'advancedDrill':c.trial)}
 else if(c.settle)reportTrial(s,'ferry','peace',0,[lines360.chooseCore337.note]);
 else if(c.time&&!c.rest)earn(s,bounds.actionXP,source);
 return completed335(s,c,before,scene);
}

// A fixed city plan, engraved once. The pins are native HTML buttons.
function cityPlate(){
 let seed=87;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 let blocks='',woods='',walls='';
 for(let y=14;y<450;y+=15)for(let x=8;x<880;x+=17){
  const X=x+rand()*10,Y=y+rand()*7;
  if(((X-445)/355)**2+((Y-224)/188)**2>1){
   if(rand()>.38)woods+='<use href="#pine" x="'+X.toFixed()+'" y="'+Y.toFixed()+'"/>';
  }else if(rand()>.14)blocks+='<use href="#roof" transform="translate('+X.toFixed()+' '+Y.toFixed()+') rotate('+(rand()*48-24).toFixed()+')"/>';
 }
 for(let i=0;i<38;i++){
  const angle=i*2*Math.PI/38;
  walls+='<circle cx="'+(445+362*Math.cos(angle)).toFixed()+'" cy="'+(224+196*Math.sin(angle)).toFixed()+'" r="6" fill="#544433" stroke="#b99c70" stroke-width="2"/>';
 }
 return `<svg class="plate" viewBox="0 0 900 450" preserveAspectRatio="none" aria-hidden="true">
 <defs>
 <pattern id="paper" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5L5 0" stroke="#c8ab80" opacity=".1"/></pattern>
 <pattern id="water" width="26" height="9" patternUnits="userSpaceOnUse"><path d="M1 4q5 -3 12 0t12 0" fill="none" stroke="#aebbbb" opacity=".38"/></pattern>
 <g id="roof" stroke="#b89d73" stroke-width=".9"><path d="M0 0v9h12V0l-3 -5H3Z" fill="#443629"/><path d="M0 0h12M3 -5l3 5v9m-3 -7v4m6 -4v4" fill="none"/></g>
 <path id="pine" stroke="#958660" fill="#232421" d="M4 9v5m0 -16L-2 10H10Z"/>
 <path id="river" d="M464 -30Q382 123 519 183T615 342Q560 414 680 477"/>
 <path id="roads" d="M-10 239Q151 193 413 208L732 126 938 100M155 498Q246 302 413 208L212 92M260 350Q411 292 657 337L726 122M412 207L485 75 753 130M211 96L478 73M140 224L259 354M413 208L653 337"/>
 </defs>
 <rect width="900" height="450" fill="#26241f"/><rect width="900" height="450" fill="url(#paper)"/>
 <g opacity=".55">${woods}</g>
 <ellipse cx="445" cy="224" rx="362" ry="196" fill="#48392c" stroke="#a68b66" stroke-width="10"/>
 <ellipse cx="445" cy="224" rx="362" ry="196" fill="url(#paper)" stroke="#302721" stroke-width="5"/>
 <g opacity=".72">${blocks}</g>${walls}
 <use href="#river" stroke="#be9e73" stroke-width="58" fill="none"/><use href="#river" stroke="#293a3b" stroke-width="54" fill="none"/><use href="#river" stroke="url(#water)" stroke-width="54" fill="none"/>
 <use href="#roads" stroke="#372b22" stroke-width="13" fill="none"/><use href="#roads" stroke="#ae9366" stroke-width="8" fill="none"/><use href="#roads" stroke="#5b4731" stroke-width="5" fill="none"/>
 <g transform="translate(64 65)" stroke="#cfb389" fill="none"><circle r="23"/><circle r="18"/><path d="M0 -32L6 -5 30 0 6 5 0 30 -6 5 -30 0 -6 -5Z" fill="#6c4740"/><path d="M0 -32V30M-30 0H30"/><text y="-36" fill="#dbc9a9" text-anchor="middle" font-size="14">N</text></g>
 <path fill="none" stroke="#d4b787" opacity=".5" d="M8 8h884v434H8Z M13 13h874v424H13Z"/>
 </svg>`;
}
const plate=cityPlate();
const sigils={
 guild:'M4 4h16v16H4zM8 9h8m-8 4h6m-6 4h4',
 temple:'M12 2v19M5 8h14M7 21h10',
 yard:'M4 3l14 15m-4 0 5-5m-2 4 4 4M20 3 6 18m4 0-5-5m2 4-4 4',
 inn:'M5 6h12v15H5zM17 9h4v8h-4M8 10v7m5-7v7M6 3h10',
 gate:'M2 3v17h6v-6q4-8 8 0v6h6V3h-4v4h-4V3h-4v4H6V3Z',
 library:'M2 4q5-2 10 2 5-4 10-2v15q-5-2-10 2-5-4-10-2zM12 6v15',
 market:'M2 10l4-7h12l4 7q-2 4-5 0-5 4-10 0-3 4-5 0M5 13v8h14v-8M10 21v-6h4v6'
};
function clockBar(s){return clock339(s)}
function cityMap(s){
 const urgent=agenda(s).filter(e=>e.state==='限時').map(e=>e.place);
 const key=s.place,a=s.actions,d=district(s,key);
 const pins=Object.entries(places).map(([id,row])=>mapPin339(s,id,row,urgent)).join('');
 return `<div class="mapFrame"><section class="panel city" aria-label="王都地圖">
 ${clockBar(s)}
 <div class="plan t${a%2} ${a===6?'night':''}">${plate}${pins}</div>
 <div class="mapLegend"><span>移動不耗時 · 數字為在地行動</span><span>封館／停兵旁標示剩餘主行動</span><button class="flat" data-modal="calendar">事件與行程</button></div>
 <div class="dispatch" aria-live="polite"><b>城報</b><span>${headlines(s)}</span></div>
 </section>
 ${warningBar(s)}
 </div><div class="actionsFrame"><article class="panel district streetView" aria-live="polite"><h2>${places[key][0]}</h2><span>${places[key][3]}</span>${d.note?'<p>'+d.note+'</p>':''}${s.flags.soup&&!s.flags.delivered&&a<6?'<p>待辦 · 到西城門送湯</p>':''}</article>`;
}

function warningBar(s){
 const lines=warnings(s);
 return lines.length?'<div class="deadline" role="status"><b>行動之前</b><span>'+lines.join(' ')+'</span></div>':'';
}
const active=e=>e.state==='限時'||e.state==='可行動';
function eventRow(s,e,mini=false){
 const location=places[e.place][0],now=active(e)&&s.node==='hub';
 const tag=now?'button':'div';
 const status=e.state==='限時'?'最後機會':e.state;
 return '<'+tag+' class="entry '+(e.state==='限時'?'urgent':e.state==='完成'?'done':'')+'"'+(now?' data-place="'+e.place+'"':'')+'>'+
 '<span><strong>'+e.title+'</strong><small>'+status+'</small></span>'+
 (mini?'':'<p>'+e.detail+'</p>')+
 (now?'<em>'+location+(s.place===e.place?' · 所在地':'　›')+'</em>':'')+
 (!mini&&e.state!=='完成'&&e.state!=='錯過'?'<em>'+hours[e.until]+' 前完成</em>':'')+'</'+tag+'>';
}
function notes(s,voice){
 if(s.node!=='hub')return '';
 const rows=agenda(s).filter(active).sort((a,b)=>a.until-b.until);
 return '<section class="panel side tasks"><div class="sidehead"><h2>王都動向</h2><small>'+s.gold+' G</small></div><p class="mapHint">'+situations[patrol(s)]+'</p>'+
 rows.map(e=>eventRow(s,e,true)).join('')+'<button class="flat agenda" data-modal="calendar">查看全部事件與行程　›</button>'+
 '<div class="voice">'+voice+'</div></section>';
}
function schedule(s,encode){
 const rows=agenda(s);
 const steps=['公會受理西郊委託','畫商抵達橋頭','古籍館封館','騎士整裝，北上船隻即將離港',s.flags.truce?'騎士在橋頭待命':'騎士出兵，北上船隻離港','畫商收攤',s.flags.truce?'守約至入夜，須出城':'騎士破門，須出城'];
 return '<p>'+situations[patrol(s)]+'</p>'+warningBar(s)+'<h3>三日行程</h3>'+hours.map((h,i)=>{
  const action=s.history.find(x=>x.time&&x.at===i);
  const mark=i===s.actions?'現在':i<s.actions?'已過':'';
  return '<div class="history watch '+(i===s.actions?'current':'')+'"><span>'+h+' '+mark+'</span><div>'+steps[i]+(action?'<small>'+encode(action.text)+'</small>':'')+'</div></div>';
 }).join('')+'<h3>事件手記</h3><p>點選可行動的事件，直接移往該地。標記「最後機會」的事，晚一個時段就來不及了。</p>'+
 rows.map(e=>eventRow(s,e)).join('');
}

installWorld();install337();
const STORAGE='venus-event-'+bookData.id+'-'+release,app=document.querySelector('#app'),toast=document.querySelector('#toast');
let shopMode='buy',s=null,home=true,overlay=null,timer;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const saveProblems337=new Map();
const objectSave337=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
function protectSave337(key,why){
 saveProblems337.set(key,why);
 if(typeof localStorage.protect337==='function')localStorage.protect337(key,why)
}
const saveProblem337=key=>saveProblems337.get(key)||(typeof localStorage.problem337==='function'?localStorage.problem337(key):null);
function saveLabel337(key){
 if(key===STORAGE)return '自動進度';
 if(key.startsWith(STORAGE+'-manual-'))return '手動欄位 '+key.slice((STORAGE+'-manual-').length);
 if(key===STORAGE+'-v3-meta_profile.json')return '永久圖鑑';
 if(key.startsWith(STORAGE+'-v3-'))return '時點快照 '+key.slice((STORAGE+'-v3-').length);
 return key
}
function recoveryPanel337(){
 const items=new Map([...(typeof localStorage.recovery337==='function'?localStorage.recovery337():[]),...saveProblems337]);
 return items.size?'<div class="history" role="status"><strong>部分儲存資料已隔離，本次不覆寫</strong><p>仍可讀取其他可用存檔。請備份原檔後再處理。</p>'+[...items].map(([k,v])=>'<p>'+esc(saveLabel337(k))+' · '+esc(v)+'</p>').join('')+'</div>':''
}
function restoreState337(value){
 if(!objectSave337(value)||value.version!==1||typeof value.node!=='string'||
    !['attr','hidden','flags','relation','trait'].every(k=>objectSave337(value[k]))||
    !['history','skills','discovered'].every(k=>Array.isArray(value[k]))||
    !Number.isFinite(value.gold)||!Number.isInteger(value.actions))throw Error('進度格式有誤');
 const x=migrate335(structuredClone(value));
 syncClock(x);weave(x);initCompany(x);initPack(x);apprenticeship(x);getScene(x);
 return x
}
function readProtected337(key,validate){
 if(saveProblem337(key))return null;
 let raw;
 try{raw=localStorage.getItem(key)}
 catch{protectSave337(key,'讀取失敗；本次停用寫入');return null}
 if(raw===null)return null;
 try{const v=JSON.parse(raw);validate(v);return v}
 catch{protectSave337(key,'格式或進度有誤；保留原資料');return null}
}
readProtected337(STORAGE,value=>{s=restoreState337(value)});
scanStorage337();
const ptext=t=>esc(t).split('\n').map(p=>'<p>'+p+'</p>').join('');
const save=()=>{try{return write337(s)}catch{return false}};
function notify(m){
 clearTimeout(timer);const host=app.querySelector('.feedback340')||toast;
 toast.textContent='';toast.className='toast';host.textContent=m;
 timer=setTimeout(()=>{host.textContent=''},2300)
}

function top(){
 const start='<button class="flat" data-modal="saves">讀檔</button><button class="flat" data-modal="help">玩法</button><button class="flat" data-modal="settings">設定</button>';
 return '<header class="top'+(home?'':' travel339')+'"><div class="brand"><div class="mark"><span>♄</span></div><div><h1>維納斯之夢</h1><small>SOMNIUM VENERIS</small></div></div><nav class="toolbar" aria-label="遊戲選單">'+(home?start:nav339())+'</nav></header>'
}
function meter(value,max,cl=''){return '<div class="meter '+cl+'"><i style="width:'+Math.max(0,Math.min(100,value/max*100))+'%"></i></div>'}
function cover(){if(testSeed?.mode==='gallery342')return reviewHome342();return top()+'<main class="cover"><section class="coverArt dream" aria-label="哥德式夢境海岸"><div class="art"></div><div class="coverStamp">「我並不害怕她不存在。<br>我害怕有一天，不再想知道她是否存在。」</div></section><section class="coverText"><div class="subtitle">SOMNIUM VENERIS</div><h1>維納斯之夢</h1><h2>凡人的嚮往　<small>v3.7.5</small></h2><p class="intro">他不曾被選為勇者。<br>只是在夢中見過一個女人，<br>往後的人生便有了一個無法忽視的問題。<br><br>去尋找她。或者，看看自己會變成什麼。</p><div class="choices">'+(s?'<button class="choice primary" data-action="continue"><span class="num">Ⅰ</span><span class="ct">繼續旅程<small class="check">'+esc(getScene(s).title)+'</small></span></button>':'')+'<button class="choice '+(!s?'primary':'')+'" data-action="new"><span class="num">'+(s?'Ⅱ':'Ⅰ')+'</span><span class="ct">新的朝聖</span></button>' + menu342() + '</div>'+recoveryPanel337()+'<p class="footnote">'+esc(bookData.title)+'｜序章至第四部｜自動本機存檔<br>包含宗教異端、心理獵奇及病態關係等虛構題材。</p></section></main>'}
const spriteIndex={hero:0,elin:1,philo:2,vera:3,lucien:4,clerk:5,goblin:6,merchant:7,lily:0,nun010:0,boy011:0,bread011:0,drill:0,ferry:0};
function spriteMarkup(id,portrait=false){if(bySkin343.has(id))return artSpan343(id);if(Object.hasOwn(crestNames338,id))return badge338(id);const a=byId(bookData.actors,id);if(a)id=a.base;return '<div class="pixel '+(portrait?'mini':'')+'" style="--sx:'+((spriteIndex[id]%4)/3*100)+'%;--sy:'+((spriteIndex[id]>=4)?100:0)+'%" data-sprite="'+esc(id)+'" aria-label="'+esc(a?.name||people[id]||looks[id]||id)+'"><canvas width="40" height="64"></canvas></div>'}
function stage(scene){scene=stageArt343(scene,s);if(fires337.includes(s.node))return hearth337(scene);if(scene.alias||scene.artwork||scene.extra)return vStage(scene);return '<section class="stage '+scene.art+plateTime(s,scene.art)+'" aria-label="'+esc(scene.title)+'"><div class="art"></div>'+sceneProps(cueKey(s),scene.art,bookData.media?.cues?.[cueKey(s)],s)+'<div class="stageInfo">'+esc(scene.title)+'<small>'+sceneClock335(s)+'</small></div><div class="spriteRow">'+scene.cast.map((id,i)=>'<div class="spriteWrap '+(i===scene.cast.length-1?'focus':'')+'">'+spriteMarkup(id)+'<span class="sname">'+esc(people[id]||name343(id)||id)+'</span></div>').join('')+'</div>'+(scene.caption?'<div class="sceneCaption">'+esc(scene.caption)+'</div>':'')+'</section>'}
function rollMarkup(){let r=s.last;return r?'<div class="roll" role="status"><span class="dice">'+r.roll+'</span><b>'+esc(r.result)+'</b> · '+esc(r.label)+'　'+(r.dice?r.dice.join('、')+(r.dice.length>2?' 取高二':'')+' → ':'')+r.roll+(r.bonus>=0?' + ':' − ')+Math.abs(r.bonus)+' = '+r.total+' / DC '+r.dc+'</div>':''}
function skillDetail(x){
 const style=specialty(x),body=vocations[x.job]?.[2]||'';
 if(style==='餘燼')return '命中灼燒 2 回合，每回合 4 點';
 if(style==='施恩')return '命中恢復 6 HP';
 if(style==='挽歌')return '命中追加 3 點，敵方攻擊檢定 −5、後續交涉 +3';
 return body;
}
// Extend the built-in 40 × 64 stage renderer for the two local encounters.
function trialSprite(ctx,id){
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
 const edge='#17131b',dark='#4a3026',oak='#81503a',lit='#c68b55',brass='#e1b971',rust='#7f3233',glow='#fbe0a2';
 rect(4,56,32,3,'#100c1290');
 if(id==='drill'){
  rect(16,25,7,30,edge);rect(18,33,3,19,oak);rect(10,50,19,5,dark);rect(6,54,28,3,edge);rect(8,54,24,1,lit);
  rect(8,18,24,19,edge);rect(10,19,20,16,dark);rect(12,21,16,12,oak);
  for(let i=0;i<4;i++)rect(12+i*4,21,1,12,lit);
  rect(10,19,20,2,brass);rect(11,33,18,2,rust);rect(13,35,14,2,dark);
  rect(15,22,10,10,dark);rect(16,23,8,8,brass);rect(17,24,6,6,rust);rect(19,26,2,2,glow);
  for(let x of [5,28]){rect(x,19,7,10,edge);rect(x+1,20,5,7,oak);rect(x+1,20,5,2,lit);rect(x+2,23,3,2,brass)}
  rect(29,26,5,13,edge);rect(30,27,3,10,oak);rect(3,23,6,6,edge);rect(4,24,4,3,brass);
  rect(6,5,2,18,edge);rect(5,6,2,17,lit);rect(6,4,1,17,brass);rect(2,21,10,2,dark);rect(2,21,10,1,lit);
  rect(13,7,14,12,edge);rect(15,7,10,10,oak);rect(16,10,8,6,lit);rect(16,11,2,2,edge);rect(22,11,2,2,edge);
  rect(18,15,4,1,dark);rect(12,7,16,2,rust);rect(14,5,12,2,dark);rect(16,3,8,2,oak);rect(17,3,5,1,lit);
 }else{
  const coat='#334342',sea='#58716a',pale='#8ba596',salt='#ccd0ad',rag='#28262d';
  rect(11,43,7,13,edge);rect(23,41,6,15,edge);rect(12,48,3,6,coat);rect(24,48,3,6,sea);rect(8,54,8,3,edge);
  rect(10,21,20,26,edge);rect(8,33,24,15,edge);rect(10,32,20,14,rag);rect(12,21,16,18,coat);
  for(let i=0;i<5;i++){rect(11+i*4,33,2,13+i%3*2,coat);rect(13+i*4,39,1,9+i%2*3,sea)}
  rect(11,27,2,9,sea);rect(18,23,2,22,rag);rect(20,24,1,21,sea);rect(11,32,18,2,oak);rect(15,32,3,3,lit);
  rect(6,21,8,14,edge);rect(7,22,6,11,coat);rect(6,24,1,6,sea);rect(7,33,4,5,pale);
  rect(26,20,8,13,edge);rect(27,21,5,11,coat);rect(30,22,2,8,sea);
  rect(32,6,3,49,edge);rect(33,7,1,47,lit);rect(30,41,7,15,edge);rect(31,42,5,12,oak);rect(32,43,1,10,lit);
  rect(30,30,6,4,sea);rect(31,30,4,2,pale);
  rect(10,11,16,14,edge);rect(13,13,11,9,sea);rect(12,14,9,6,pale);rect(14,20,8,3,coat);
  rect(12,16,3,2,rag);rect(18,16,3,2,rag);rect(13,16,1,1,salt);rect(19,16,1,1,salt);rect(15,20,4,1,edge);
  rect(22,13,3,9,rag);rect(24,12,2,14,edge);rect(9,13,2,12,rag);rect(6,12,23,2,edge);rect(8,11,19,2,oak);
  rect(11,9,13,2,dark);rect(13,7,9,2,oak);rect(16,6,4,1,lit);rect(9,12,9,1,lit);
  for(const [x,y] of [[7,40],[25,51],[29,49],[10,26],[34,36]])rect(x,y,1,3,pale);
 }
}

function lessons(){
 const j=vocations[s.job],lv=rankOf(s),p=s.path;
 if(!j)return '<p>到冒險者公會登記後，就能開始累積職業經驗。</p>'+Object.entries(vocations).map(([k,v])=>'<div class="history"><b>'+k+' · '+v[1]+'</b><small>'+stats[v[0]]+' · '+v[2]+'</small></div>').join('');
 const available=lv>=2&&p.track===null&&!s.battle&&!s.ending;
 const progress=lv===4?'本章已滿級':p.xp+' / '+thresholds[lv]+' 經驗';
 return '<section class="sealHead"><strong>'+s.job+'　Lv. '+lv+'</strong><span>'+progress+'</span></section>'+meter(p.xp,thresholds[lv]||10,'sp')+
 '<p>每完成一次花費時段的非休息行動獲得 2 經驗。實戰勝利或和解獲得 4，落敗獲得 2，撤離不計。</p>'+
 '<div class="lesson"><b>Ⅰ　'+j[1]+' · '+stats[j[0]]+'</b><small>'+job2(s).cost+' SP · 基礎 '+(3*job2(s).dice+job2(s).bonus)+' 點傷害'+'</small></div>'+
 '<h3>Ⅱ　專精 · '+(specialty(s)|| (lv<2?'2 經驗解鎖':s.battle?'戰後選擇':s.ending?'本章結束':'二選一，本次旅程固定'))+'</h3><div class="paths">'+[0,1].map(i=>'<button class="lesson '+(p.track===i?'chosen':'')+'" data-learn="'+i+'" '+(available?'':'disabled')+'><b>'+j[i+5][0]+(p.track===i?' ✓':available?' ›':'')+'</b><small>'+j[i+5][1]+'</small></button>').join('')+'</div>'+
 '<div class="lesson"><b>Ⅲ　'+j[3]+' · '+'能量滿 4 格即可施放</b><small>6 經驗時生命上限 +3，不耗 SP。'+j[4]+'</small></div>'+
 '<div class="lesson"><b>Ⅳ　熟練 · '+(lv===4?'已達成':'10 經驗')+'</b><small>技能資源上限 +1，普通攻擊與職業技能傷害 +1。</small></div>'+
 (marketOpen(s)?'<h3>普通演練免費 · 進階試煉與船夫各用一格短時</h3><div class="paths">'+[['yard','drill','騎士駐地 · 劍偶'],['market','ferry','橋頭市集 · 船夫']].map(([k,id,n])=>'<button class="flat" data-place="'+k+'" '+(s.flags[id]?'disabled':'')+'>'+n+(s.flags[id]?' · 已結束':' ›')+'</button>').join('')+'</div>':'')+
 '<h3>戰鬥紀錄</h3>'+[...(s.battle?[{summary:'進行中 · '+trials[s.battle.kind||'bell'].name,lines:s.battle.lines||[]}]:[]),...p.fights.slice().reverse()].map(f=>'<details class="lesson"><summary>'+esc(f.summary)+'</summary>'+f.lines.map(l=>'<small>'+esc(l)+'</small>').join('')+'</details>').join('')+(p.fights.length||s.battle?'':'<p>尚未交手。</p>')+
 (p.record.length?'<h3>經驗來源</h3>'+p.record.map(x=>'<div class="history">'+esc(x.note)+'　+'+x.delta+'</div>').join(''):'');
}
function trainingLink(){
 if(!vocations[s.job])return '';
 const available=rankOf(s)>=2&&s.path.track===null&&!s.battle&&!s.ending;
 return '<button class="flat pathLink '+(available?'gold2':'')+'" data-modal="path">'+s.job+' · Lv. '+rankOf(s)+'　'+(available?'選擇專精':specialty(s)||'職業養成')+' ›</button>';
}
function resultStrip(){
 const r=s.path?.fights?.at(-1);
 if(!r||!['report','battleWin','battleLoss','bargain'].includes(s.node)||s.node==='bargain'&&!s.flags.ceasefire)return '';
 return '<div class="afterDuel">'+esc(r.summary)+(isDrill337(r.kind)?' · 已休整':'')+trainingLink()+'</div>';
}
function choiceMarkup(scene){if(s.node==='battle')return battleMarkup();if(s.node==='end'&&!scene.choices.length)return '<div class="panel side"><h2 style="font-size:23px;color:var(--gold);margin:0 0 10px">'+esc(s.ending)+'</h2><p style="margin:0 0 15px;line-height:1.8">最終身分：'+esc(identity(s))+'<br>人格傾向：'+esc(persona(s))+'<br>發現秘密：'+s.discovered.length+' 項</p>'+(arcReady(s)?'<button class="choice primary" data-arc-start="1"><span class="num">1</span><span class="ct">前往灰堰村　·　第二部</span></button>':'')+'<button class="choice primary" data-modal="log"><span class="num">Ⅰ</span><span class="ct">回顧本次旅程</span></button><button class="choice" data-action="new"><span class="num">Ⅱ</span><span class="ct">另一次朝聖</span></button></div>';return '<div class="'+(s.node==='hub'?'routeOptions':'choices')+'">'+scene.choices.map((c,i)=>'<button class="choice" data-choice="'+i+'"><span class="num">'+(i+1)+'</span><span class="ct">'+choice339(c)+optionHint(c)+(c.roll?'<small class="check">'+esc(stats[c.roll.stat])+' 2d6・DC '+c.roll.dc+(gear(s,c.roll.stat)?' · 裝備 +'+gear(s,c.roll.stat):'')+'</small>':'')+'</span><span class="endmark">›</span></button>').join('')+'</div>'}
function side(voice){return '<aside class="aside">'+(s.node==='hub'?'<section class="panel side news2"><div class="sidehead"><h2>眾生往來</h2><button class="flat" data-modal="locals">族群委託 ›</button></div><div class="journal">'+esc(watchwords(s))+'</div><button class="flat agenda" data-modal="renown">勢力聲望與受任　›</button></section>':'')+notes(s,voice)+'<section class="panel side"><div class="sidehead"><h2>旅人</h2><button class="flat" data-modal="bag">行囊 '+units(s)+' 件</button></div><div class="char"><div class="portrait">'+spriteMarkup('hero',true)+'</div><div><strong>無名之人</strong><p>'+esc(s.job)+'</p><div class="identity">'+esc(identity(s))+'</div></div></div>' +(s.node==='hub'||resultStrip()?'':trainingLink())+ '<div class="meterlabel"><span>生命</span><b>'+s.hp+'/'+s.maxhp+'</b></div>'+meter(s.hp,s.maxhp)+'<div class="meterlabel"><span>技能資源</span><b>'+s.sp+'/'+s.maxsp+'</b></div>'+meter(s.sp,s.maxsp,'sp')+'<div class="statgrid">'+Object.entries(stats).map(([k,n])=>'<div class="stat"><small>'+n+'</small><b>'+s.attr[k]+'</b><small>'+((mod(s.attr[k])>=0?'+':'')+mod(s.attr[k]))+'</small></div>').join('')+'</div><div class="metaLine"><span>銀幣</span><b>'+s.gold+' G</b><span>護甲 AC</span><b>'+(13+gear(s,'ac')+Math.max(0,mod(s.attr.dex)))+'</b></div><div class="gearRead">'+effects(s)+'</div></section><section class="panel side"><div class="sidehead"><h2>當前目標</h2><small>第 '+Math.min(3,s.day)+' 日</small></div><p class="objective">'+esc(objectives(s))+'</p>'+(s.flags.registered&&!s.flags.departure&&!s.flags.chapel?'<div class="meterlabel"><span>籌備次數</span><b>'+s.actions+'/6</b></div>'+meter(s.actions,6):'')+'</section><section class="panel side"><div class="sidehead"><h2>人格觀察</h2><small>旅誌片段</small></div><span class="tag">'+esc(persona(s))+'</span><p class="journal" style="margin:10px 0 0">'+esc(s.node==='end'||s.flags.chapel?'有些話，他已不再用最初的方式說出口。':s.history.length<4?'一個看似正常的異常者。':'每一次交談，皆在悄悄改變他觀看世界的方式。')+'</p></section><section class="panel side"><div class="sidehead"><h2>線索</h2><small>'+s.discovered.length+' 項秘密</small></div><div class="journal">'+clues335(s)+diary335(s)+'</div></section></aside>'}
function play(){let sc=getScene(s);return top()+city339(sc)}
function modal(which){let title='',content='';if(['atlas342','films342'].includes(which)){title=which==='films342'?'影片觀賞':'美術圖鑑';content=content342(which)}else if(which==='more339'){title='旅途選單';content=menus339()}else if(/^plate[0-3]$/.test(which)){title='人物圖鑑';content=castAlbum(which)}else if(which==='cg3'){title='記憶鑑賞';content=cgBook()}else if(which==='journal337'){title='朝聖者手記';content=journalPage337(s)}else if(which==='path'){title='職業養成';content=lessons()}else if(Object.hasOwn(inventoryTabs,which)){title='旅人的行囊';content=inventory(s,which,esc,hours,shopMode)}else if(which==='saves'){title='旅程存檔';content=shelves()}else if(which==='settings'){title='遊戲設定';content=volumePanel340()+choicePanel341()+bedPanel()+(!home&&s?'<h3>戰鬥難度</h3>'+difficultyBar337(s):'')+settings()}else if(which==='reading'){title='對話回顧';content=revisit()}else if(which==='check'){title=pending.title;content='<p>'+esc(pending.desc)+'</p><div class="sizes"><button class="flat" data-action="close">返回</button><button class="flat gold2" data-action="accept">'+pending.btn+'</button></div>'}else if(which==='team'){title='旅伴與行蹤';content=companyBook(s,places,hours,spriteMarkup,esc)}else if(['bonds','renown','locals','track'].includes(which)){title='眾生往來';content=folio(s,which,esc,places,spriteMarkup,hours)}else if(which==='calendar'){title='王都行程';content=schedule(s,esc)}else if(which==='help'){title='遊戲規則';content=gameHelp340()}else if(which==='log'){title='朝聖者旅誌';content=diary335(s)+'<button class="flat" data-modal="reading">對話回顧 ›</button><p>身分：'+esc(identity(s))+'　人格：'+esc(persona(s))+'</p><h3>城報與事件</h3>'+s.news.slice().reverse().map(x=>'<div class="history"><small>'+hours[x.at]+'</small>'+esc(x.message)+'</div>').join('')+'<h3>已發現的秘密</h3><p>'+esc(s.discovered.join('、')||'尚未發現')+'</p><h3>行動紀錄</h3>'+s.history.slice().reverse().map(x=>'<div class="history"><small>'+(hours[x.at]?hours[x.at]+' · ':'')+esc(x.scene)+(x.result?' · '+esc(x.result.result):'')+'</small>'+esc(x.text)+'<small>'+esc(x.person)+'</small></div>').join('')}else if(which==='status'){title='角色檔案';content='<p>身分：'+esc(identity(s))+'<br>戰鬥職業：'+esc(s.job)+'<br>人格：'+esc(persona(s))+'</p><h3>專業技能</h3><p>'+esc(s.skills.join('、')||'未取得熟練')+'</p><h3>初次印象與交情</h3>'+vPeople(s)+''+Object.entries(s.relation).map(([k,v])=>'<div class="history">'+esc(people[k])+'　'+(v>=3?'留下深刻印象':v>0?'開始建立關係':v<0?'存在戒心':'尚未深入了解')+'</div>').join('')+diary335(s)+'<h3>物品與線索</h3><p>'+esc([s.flags.portraitExamined?'肖像速寫':null,s.flags.portraitMemory?'記得畫框紋樣':null,s.flags.archive?'鐘眼符號':null,s.flags.inkCopy&&!s.flags.deposited?'姓名副本':null,s.flags.deposited?'姓名副本已交存':null,s.flags.portrait?'異常肖像':null,s.flags.ledger?'朝聖名冊':null,hasPrayer335(s)?'祈禱文':null,s.flags.coin?'無面銅幣':null,s.flags.keptBell?'黃銅鐘':null,s.flags.soup&&!s.flags.delivered&&!s.flags.chapel?'一罐湯':null,s.flags.delivered?'刻鐘的木匙':null,s.flags.writ?'討伐令底稿':null,s.flags.rubbing?'封蠟拓片':null,s.flags.copy?'豁免令拓印':null].filter(Boolean).join('、')||'尚無特殊物品')+'</p>'}else if(which==='new'){title='展開另一場夢？';content='<p>新旅程會替換自動進度。三個手動存檔會保留。</p><button class="choice primary" data-action="confirmnew">開始新的朝聖</button><button class="choice" data-action="close">保留現在的旅程</button>'}
 return '<div class="overlay" role="dialog" aria-modal="true" aria-label="'+title+'"><div class="modal" data-pane340="'+esc(which)+'">'+paneTitle340(which,title)+content+'</div></div>'}
const prefKey=STORAGE+'-ui',slotKey=i=>STORAGE+'-manual-'+i;
function readLocal(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function writeLocal(key,x){if(saveProblem337(key))return false;try{localStorage.setItem(key,JSON.stringify(x));return true}catch{
 if(!saveProblem337(key))protectSave337(key,'寫入未確認；本次停用重試');
 return false
}}
let prefs={size:17,quiet:false,contrast:false,...readLocal(prefKey)},pending=null,origin=null,former=null;
for(let i=1;i<=3;i++)slotData(i);
function applyPrefs(){
 const root=document.documentElement;
 root.style.setProperty('--reading',prefs.size+'px');
 root.classList.toggle('calm',prefs.quiet);
 root.classList.toggle('inkPlus',prefs.contrast);
}
function settings(){
 return '<p class="sample">雪下了一夜。清晨，門外那個人還在等你叫出他的名字。</p><h3>閱讀字級</h3><div class="sizes">'+[16,17,19,21,23].map(n=>'<button class="flat" data-size="'+n+'" aria-pressed="'+(prefs.size===n)+'">'+n+'</button>').join('')+'</div>'+
 [['full339','對話預設顯示全文'],['contrast','提高文字對比'],['quiet','減少動畫']].map(([k,t])=>'<button class="flat optionRow" data-pref="'+k+'" aria-pressed="'+!!prefs[k]+'">'+t+'<span>'+(prefs[k]?'開啟':'關閉')+'</span></button>').join('')+
 '<h3>快捷鍵</h3><p>'+(!home&&s?.arc?'數字 1–9 選擇行動，N／J 開旅途手記，S 存讀檔，Page Up／Down 翻頁，Esc 返回。'+(['prepare','trial'].includes(s.arc.id)?'公審中，1–6 固定對應證物，再按已選證物撤回；7 留白，8 拍出。':'')+'':'數字 1–9 選擇行動，K 看職業，B 開背包，M 逛商店，J 讀旅誌，N 開手記，Page Up／Down 翻頁，P 看同行，S 存讀檔，Esc 返回。')+'每次決策仍由你選。</p><button class="flat" data-modal="help">遊戲規則</button>';
}
function slotData(i){return readProtected337(slotKey(i),v=>{if(!objectSave337(v))throw Error('欄位格式有誤');restoreState337(v.state)})}
function shelves(){
 let html='<p>行動後自動保存。手動存檔獨立保留，讀取會取代目前的自動進度。'+(testSeed?'編輯器試玩不寫入正式進度。':release==='desktop32'?'桌面版儲存在 Project/saves.json。':'單檔版使用此瀏覽器的本機儲存，與桌面版分開。')+'</p>';
 for(let i=0;i<=3;i++){
  const record=i?slotData(i):s?{state:s}:null,x=record?.state,key=i?slotKey(i):STORAGE;
  const label=i?'手動存檔 '+i:'自動進度';
  const problem=saveProblem337(key);
  if(problem){
   html+='<article class="shelf"><small>'+label+'</small><strong>已隔離 · 禁止覆寫</strong><p>'+esc(problem)+'</p>'+
    (!i&&s?'<button class="flat" data-load="0">繼續本次未儲存旅程</button>':'')+'</article>';
   continue
  }
  html+='<article class="shelf"><small>'+label+'　'+(record?.date?esc(record.date):'')+'</small><strong>'+(x?esc((x.arc?.date||hours[x.actions])+' · '+getScene(restoreState337(x)).title):'空白欄位')+'</strong>'+(x?'<p>'+esc(x.job)+'　'+x.gold+' G　'+esc((x.life?.team||[]).map(k=>companions[k]?.name||k).join('、')||'獨行')+'</p>':'')+'<div>'+
   (i&&s&&!home?'<button class="flat" data-write="'+i+'">'+(x?'覆寫':'儲存')+'</button>':'')+
   (x&&(i||home)?'<button class="flat" data-load="'+i+'">'+(i?'讀取':'繼續旅程')+'</button>':'')+'</div></article>';
 }
 return html+recoveryPanel337();
}
function revisit(){return '<p>保留最近 60 段已選擇的對話。回顧不改變進度。</p>'+((s.reading||[]).slice().reverse().map(x=>'<article class="history"><small>'+esc(hours[x.at]+' · '+x.title+' / '+x.who)+'</small><div class="readback">'+ptext(x.text)+'</div><b>› '+esc(x.answer)+'</b></article>').join('')||'<p>尚無對話紀錄。</p>')}
function promptBox(title,desc,btn,fn,trigger=null){
 const focus=document.activeElement?.dataset;
 pending={title,desc,btn,fn,back:overlay,y:app.querySelector('.modal')?.scrollTop||0,target:trigger||(focus?.op?{op:focus.op,sku:focus.sku}:null)};openBook('check');
}
function openBook(key,keep=false){
 if(!overlay){origin=document.activeElement;if(key!=='check')stack340.length=0}
 toast.textContent='';
 const box=app.querySelector('.modal'),y=keep&&box?box.scrollTop:0;
 overlay=key;render();
 const pane=app.querySelector('.modal');pane.scrollTop=y;
 pane.querySelector('.close').focus({preventScroll:true});
}
function closeBook(){
 const prev=overlay==='check'&&pending;pending=null;
 if(prev?.back){openBook(prev.back);restore339(prev.y,prev.target);return}
 stack340.length=0;
 overlay=null;render();origin?.focus?.({preventScroll:true});origin=null;
}
function render(){
 const old=app.querySelector('.overlay');
 if(old)old.remove();
 if(!old||former!==s||home!==app.classList.contains('atHome')){
  app.classList.toggle('atHome',home);app.innerHTML=home?cover():play();former=s;runCue();
 }
 if(overlay)app.insertAdjacentHTML('beforeend',modal(overlay));
 if(['atlas342','films342'].includes(overlay))hydrate342(app.querySelector('.gallery342'));
 for(const el of app.children)el.inert=!!overlay&&!el.classList.contains('overlay');
 syncBed();
 document.querySelectorAll('[data-sprite]:not([data-drawn])').forEach(el=>{drawSprite(el.querySelector('canvas'),el.dataset.sprite);el.dataset.drawn='1'});
}
function aim(sel,force=false){
 const el=app.querySelector(sel);if(!el)return;
 const rect=el.getBoundingClientRect();
 if(force||rect.top<0||rect.top>innerHeight*.64)el.scrollIntoView({block:'start'});
 el.setAttribute('tabindex','-1');el.focus({preventScroll:true});
}
function commit(x){
 const prev=s; s=x;const stored=save();render();if(stored&&rankOf(x)>rankOf(prev))notify('職業升至 Lv. '+rankOf(x)+(rankOf(x)===2?' · 按 K 選擇專精':''));
 if(s.node==='hub'){if(window.innerWidth>969)window.scrollTo(0,0);else districtFocus340()}
 else if(s.node==='battle'&&prev?.node==='battle')aim('.battleStatus');
 else if(s.node==='battle')aim('.battleStatus',true);
 else if(window.scrollY>0)aim('.dialog',true);
 if(!stored)notify('進度或附屬資料未能完整儲存，請查看旅程存檔中的隔離紀錄。');
 return stored;
}
function decideUX(i,verified=false){
 const sc=getScene(s),c=sc.choices[i];if(!c)return;
 const consequence=c.warning375||((c.spend&&qty(s,c.spend)===1&&['ink','bread','z2_tea'].includes(c.spend)||c.ink?.bag?.bread===-1&&qty(s,'bread')===1)?'這會用掉最後一份物品。':s.node==='battleWin'&&c.flags?.keptBell?'守鐘人將死亡，無法再作證。':c.flags?.soldRain?'這段童年記憶會從之後的對話中消失。':c.effect?.visit?.[1]===-1?'這會傷害私交，同行者可能立即離開。':c.flags?.firstAggression?'你將主動開戰。'+(c.hint||''):c.ending?'這會結束本章。':c.time&&s.actions===5?'這會用完最後一個時段，接下來只能出城。':'');
 if(!verified&&consequence)return promptBox('確定這個選擇？',c.text+'　'+consequence,'確定選擇',()=>decideUX(i,true));
 const prev=persona(s),oldRank=rankOf(s),x=choose(s,c);
 if(!c.free&&!c.silent&&!c.key?.startsWith('back')&&s.node!=='hub'&&sc.text)x.reading=[...(s.reading||[]),{at:s.actions,title:sc.title,who:sc.speaker,text:sc.text,answer:c.text}].slice(-60);
 if(!commit(x)||oldRank<rankOf(x))return;
 if(sc.journeyKey?.startsWith('p3.trial.')&&c.key.startsWith('proof'))focusProof375(c.key);
 if(c.flags?.soup||c.flags?.worked||c.flags?.courier)notify(x.pack.book.at(-1).title);
 else if(c.time&&x.life.diary.at(-1)?.at===x.actions)notify(x.life.diary.at(-1).text);
 else if(c.effect)notify(watchwords(s));else if(persona(s)!==prev)notify('人格印象已改變 · '+persona(s));else if(c.discover)notify('秘密已發現 · '+c.discover);
}
function quickMeet(){
 if(s.actions>=6)return '';
 return '<div class="localDesk"><button class="flat" data-nav="map">返回地圖 ↑</button><button class="flat" data-modal="calendar">查看時限</button></div>'+supplyButton(s)+trainingLink()+mapLinks(s,esc);
}
function start(){CleanupTheater();s=base();s.node=content360.systems.entry;s.run337=Date.now();home=false;overlay=null;if(!save())notify('無法自動存檔。');render();window.scrollTo(0,0)}
app.addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t||t.disabled)return;const d=t.dataset;if(overlay&&!t.closest('.overlay'))return;
 if(t.closest('.gallery342')&&['atlas342','films342'].includes(overlay))return handle342(t);
 if(d.modal==='atlas342'||d.modal==='films342'){
  if(overlay==='atlas342'||overlay==='films342')return swap342(d.modal);
  back342={};reset342(d.modal==='films342'?'film':'cast')
 }
 if(d.master340)return switchSound340();
 if(d.bed)return sampleBed(d.bed);
 if(d.sample340)return;
 if(d.voice341)return selectChoice341(d.voice341);
 if(d.return340)return parent340();
 if(d.battle)recent340=d.battle;
 if(d.page339&&!overlay){if(t.getAttribute('aria-disabled')!=='true')turn339(d.page339);return}
 if(d.filter339&&overlay==='journal337')return filterBoard339(d.filter339);
 if(d.action==='close')return closeBook();
 if(d.action==='accept'){const fn=pending.fn;pending=null;overlay=null;app.querySelector('.overlay')?.remove();fn();return}
 if(d.diff337&&s&&overlay==='settings'){s=difficulty337(s,d.diff337);if(!save())notify('難度未能保存');if(s.arc)render();openBook('settings',true);return}
 if(d.book375!==undefined&&overlay==='journal337'&&s?.arc?.id==='trial'){
  const i=Number(d.book375),c=getScene(s).choices[i];
  if(!c||c.key!==d.arcKey)return;
  if(c.key.startsWith('proof')){
   s=choose(s,c);if(!save())notify('手記未能保存');
   openBook('journal337',true);focusProof375(c.key);return
  }
  if(c.key==='pass'||c.key==='submit'){
   if(c.key==='submit'){overlay=null;stack340.length=0;origin=null}
   return decideUX(i)
  }
  return
 }
 if(d.link337&&s&&overlay==='journal337'){
  const next=link337(s,d.link337);if(next===s)return;
  s=next;const ok=save();openBook('journal337',true);
  app.querySelector('[data-filter339="'+filter339+'"]')?.focus({preventScroll:true});
  notify(ok?'已記下 · '+proof337.find(row=>row[0]===d.link337)[1]:'手記未能保存');return
 }
 if(d.back337&&s&&overlay==='journal337')return turnBack337(d.back337);
 if(d.size||d.pref){
  if(d.size)prefs.size=Number(d.size);else prefs[d.pref]=!prefs[d.pref];
  applyPrefs();if(page339){if(d.pref==='full339'){page339.full=!!prefs.full339;turn339()}layout339()}if(!writeLocal(prefKey,prefs))notify('本次設定無法保留。');
  openBook('settings',true);app.querySelector(d.size?'[data-size="'+d.size+'"]':'[data-pref="'+d.pref+'"]').focus({preventScroll:true});return;
 }
 if(d.write){
  const storeNow=()=>{const ok=writeLocal(slotKey(d.write),{state:s,date:new Date().toLocaleString('zh-TW')});openBook('saves',true);notify(ok?'已儲存至欄位 '+d.write:'儲存失敗，請檢查瀏覽器空間。')};
  const previous=slotData(d.write);
  if(saveProblem337(slotKey(d.write)))return notify('此欄位已隔離，保留原資料，不可覆寫。');
  if(previous)promptBox('覆寫存檔 '+d.write+'？','將替換此欄原有進度。','覆寫',storeNow);else storeNow();return;
 }
 if(d.load){
  const x=d.load==='0'?s:slotData(d.load)?.state;
  if(!x)return notify('找不到這份存檔。');
  const resume=()=>{let restored;try{restored=restoreState337(x)}catch{return notify('進度無法還原，原存檔保持不變。')}CleanupTheater();s=restored;home=false;overlay=null;restoringIntro=true;try{render()}finally{restoringIntro=false}window.scrollTo(0,0);if(!save())notify('無法更新自動進度。')};
  if(d.load!=='0'&&s)promptBox('讀取存檔 '+d.load+'？','目前自動進度會被取代，手動欄位保持不變。','讀取',resume);else resume();return;
 }
 if(d.shelf&&overlay==='shop'){shopMode=d.shelf;openBook('shop');shelfFocus340();return}
 if(d.travel&&marketOpen(s)&&Object.hasOwn(vendors,d.travel)){
  shopMode=overlay==='bag'?'sell':'buy';s=visitPlace(s,d.travel);if(!save())notify('無法寫入存檔。');openBook('shop');shelfFocus340();return;
 }
 if(d.op&&Object.hasOwn(inventoryTabs,overlay)){
  const key=overlay,op=d.op,id=d.sku,why=allowed(s,op,id);
  if(why)return notify(why);
  const y=app.querySelector('.modal').scrollTop;
  const apply=()=>{
   const x=transact(s,op,id);s=x;
   const ok=save(),log=x.pack.book.at(-1);
   if(op==='use'&&s.battle){overlay=null;render();aim('.battleStatus')}
   else{openBook(key);restore339(y,{op,sku:id})}
   notify(ok?log.title+(log.delta?'　'+(log.delta>0?'+':'')+log.delta+' G':''):'無法寫入存檔。');
  };
  if(['use','sell'].includes(op)&&['bread','ink','z2_tea'].includes(id)&&qty(s,id)===1)return promptBox('最後一份'+goods[id].name+'，仍要'+(op==='sell'?'出售':'使用')+'嗎？',({bread:'這塊麵包還可以分給別人。',ink:'調查時可能還需要這瓶墨。',z2_tea:'這杯茶還可以留給別人暖手。'}[id])+(op==='sell'?' 賣出將獲得 '+offer(s,id)+' G。':''),op==='sell'?'確定賣出':'確定使用',apply,{op,sku:id});
  if(op==='sell'&&goods[id].slot)return promptBox('出售裝備？',goods[id].name+' 將換得 '+offer(s,id)+' G。重新購買須按店價付款。','賣出',apply,{op,sku:id});
  apply();return;
 }
 if(d.mate){
  const x=rearrange(s,d.mate,d.order);if(x!==s){s=x;const ok=save();app.querySelector('.overlay')?.remove();render();app.querySelector('.close')?.focus({preventScroll:true});notify(ok?s.life.diary.at(-1).text:'無法儲存。')}return;
 }
 if(d.learn!==undefined&&overlay==='path'){
  const i=Number(d.learn),x=trainAs(s,i);if(x===s)return;
  return promptBox('選定「'+specialty(x)+'」？',vocations[s.job][5+i][1]+'。本次旅程無法改選。','確定專精',()=>{s=x;const ok=save();openBook('path');notify(ok?'已習得 · '+specialty(s):'無法儲存專精')});
 }
 if(d.place&&s.node==='hub'){
  stack340.length=0;
  const jump=!t.classList.contains('pin');overlay=null;s=visitPlace(s,d.place);if(!save())notify('無法寫入存檔。');render();
  if(jump||matchMedia('(max-width:969px)').matches)districtFocus340();
  else app.querySelector('.pin[aria-pressed=true]')?.focus({preventScroll:true});return;
 }
 if(d.nav)return backToMap340();
 if(d.modal==='journal337')filter339='all';if(d.modal==='shop')shopMode='buy';if(d.modal)return toPane340(d.modal,t);
 if(d.action==='new'){if(s)openBook('new');else start()}
 else if(d.action==='confirmnew')start();
 else if(d.action==='continue'){home=false;restoringIntro=true;try{render()}finally{restoringIntro=false}window.scrollTo(0,0)}
 else if(d.action==='home'){stack340.length=0;overlay=null;origin=null;home=true;render();window.scrollTo(0,0)}
 else if(d.arcStart&&arcReady(s)&&!getScene(s).choices.length)return commit(beginArc(s));
 else if(d.choice!==undefined)decideUX(+d.choice);
 else if(d.battle==='kill')return promptBox('確定格殺？','這次選擇無法挽回。','格殺',()=>commit(battle(s,'kill')));
 else if(d.battle==='retreat')return promptBox('確定退出戰鬥？',s.battle.kind?.startsWith('duel_')?'依撤離分支繼續，不獲得報酬。':isDrill337(s.battle.kind)?lines360.flow337.drillExit:s.battle.kind==='ferry'?'時段已消耗，無法重開，也無法取得報酬。':'將進入戰敗支線，劇情繼續。','退出戰鬥',()=>commit(battle(s,'retreat')));
 else if(d.battle)commit(battle(s,d.battle));
});
document.addEventListener('keydown',e=>{if(reelOpen)return;
 if(['atlas342','films342'].includes(overlay)){
  if(e.key==='Escape'&&view342?.detail!=null){e.preventDefault();play340('back');up342();return}
  if(['ArrowLeft','ArrowRight'].includes(e.key)&&view342?.detail!=null&&!view342.history.length&&!app.querySelector('.zoomed342')){
   e.preventDefault();const b=app.querySelector('[data-move342="'+(e.key==='ArrowLeft'?-1:1)+'"]');if(b&&!b.disabled)b.click();return
  }
 }
 if(e.key==='Escape'&&overlay){e.preventDefault();play340('back');if(stack340.length&&overlay!=='check')parent340();else closeBook();return}
 if(e.key==='Tab'&&overlay)return contain340(e);
 if(!home&&(!overlay||overlay==='journal337')&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&/^[1-9]$/.test(e.key)){
  const board=app.querySelector((overlay?'.overlay':'.hearing375')+' .board375');
  if(board){e.preventDefault();if(!e.repeat)board.querySelector('[data-proof-number="'+e.key+'"]')?.click();return}
 }
 if(e.repeat||overlay||e.altKey||e.ctrlKey||e.metaKey)return;
 if(!home&&['PageUp','PageDown'].includes(e.key)&&page339&&!page339.full&&page339.pages.length>1){
  const up=e.key==='PageUp';
  if(up?page339.i>0:page339.i<page339.pages.length-1){e.preventDefault();play340('paper');turn339(up?'prev':'next')}return
 }
 const book=(s?.arc?{n:'journal337',j:'journal337',s:'saves'}:{n:'journal337',k:'path',b:'bag',m:'shop',j:'log',p:'team',s:'saves'})[e.key.toLowerCase()];
 if(book==='journal337')filter339='all';if(book==='shop')shopMode='buy';if(book&&(!home||book==='saves')){e.preventDefault();play340(book==='journal337'||book==='log'?'paper':'tap');openBook(book);return}
 if(home||!/^[1-9]$/.test(e.key))return;
 e.preventDefault();app.querySelectorAll('[data-choice],[data-battle],[data-arc-start]')[Number(e.key)-1]?.click();
});
applyPrefs();mountSound();

function drawSprite(canvas,id){const ctx=canvas.getContext('2d');ctx.clearRect(0,0,40,64);if(id==='drill'||id==='ferry')return trialSprite(ctx,id);const pal={hero:['#29252e','#42404a','#7d706b','#c8a58a','#151219'],elin:['#d2c6a2','#a3946d','#5e6e89','#ead5af','#806342'],vera:['#674b45','#9d482d','#b56a51','#d7ad8f','#501f24'],philo:['#314b49','#567466','#f0e0c8','#ddc7ad','#c8c5ba'],lucien:['#c3b6a4','#e0c9a0','#5e494f','#c4a28c','#29232b'],clerk:['#564946','#94836c','#836d60','#c9a486','#63594e'],goblin:['#4e4434','#77614c','#434536','#80936c','#3f4532'],merchant:['#2b2530','#4e3545','#814251','#9b796b','#1e1a20']};const [coat,light,accent,skin,hair]=pal[id]||pal.hero;let r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};const o='#161318',g=id==='goblin';let oy=g?12:0;function q(x,y,w,h,c){r(x,y+oy,w,h,c)};r(9,58,23,3,'#0e0b115c');q(12,5,16,3,o);q(9,8,22,15,o);q(11,7,18,6,hair);q(10,12,5,10,hair);q(15,12,14,13,skin);q(27,11,4,12,hair);q(13,13,17,3,hair);q(16,18,3,2,'#211924');q(24,18,3,2,'#211924');q(17,18,1,1,'#e8d5c7');q(25,18,1,1,'#e8d5c7');q(20,23,5,1,'#8c5f57');q(17,25,9,5,skin);q(9,29,23,26,o);q(5,32,9,18,o);q(29,32,7,17,o);q(10,29,21,26,coat);q(8,33,6,14,coat);q(30,34,5,12,coat);q(12,31,6,19,light);q(20,30,8,25,coat);q(18,28,4,24,accent);q(9,51,10,7,coat);q(23,51,10,7,coat);q(11,55,8,6,o);q(24,55,8,6,o);if(g){q(4,14,8,5,skin);q(29,14,8,5,skin);q(30,41,5,4,'#b18c4d');q(31,45,3,2,'#ecc36a')}if(id==='elin'){q(8,26,7,8,light);q(27,26,7,8,light);q(14,13,2,18,hair);q(24,33,4,14,'#e2d4af');q(4,37,2,23,'#a89989');q(1,39,8,2,'#aa8a5c')}if(id==='philo'){q(9,12,5,25,hair);q(29,12,5,25,hair);q(5,16,10,3,skin);q(29,16,8,3,skin);q(35,24,2,35,'#a88e67');q(33,21,5,5,'#98927b')}if(id==='vera'){q(10,11,4,18,'#b45c3a');q(27,11,5,11,'#a94d30');q(9,26,22,4,accent);q(14,28,5,9,accent)}if(id==='lucien'){q(18,30,2,19,'#bda16e');q(15,35,8,2,'#bda16e');q(29,39,7,10,'#80614f')}if(id==='merchant'){q(5,7,30,4,o);q(10,2,20,8,coat);q(12,14,16,6,o);q(13,24,20,7,accent)}if(id==='hero'){q(11,7,14,4,hair);q(8,10,9,9,hair);q(13,29,3,3,'#d8c4a1');q(17,30,2,2,'#b9a375')}}
mount342();
if(testSeed?.mode==='gallery342'){
 render();
 if(app.querySelector('.cover')){reset342('cast');openBook('atlas342')}
}else{if(testSeed){s=vStart(testSeed);home=false}render()}
app.classList.add('sprites-ready');
function optionHint(c){
 const cost=c.cost||c.time;
 let tip=[c.to==='battle'?c.hint?.replace(/^【亮刃】/,''):c.kind337==='spare'?c.hint?.replace(/^【留手】/,''):c.hint,c.gold<0?'支付 '+(-c.gold)+' G · 持有 '+s.gold+' G':''].filter(Boolean).join(' · ');
 if(cost&&s.node==='hub')tip='至 '+(hours[s.actions+cost]||hours[6])+(tip?' · '+tip:'');
 else if(cost)tip=(c.cost?'預計 ':'')+cost+' 時段 → '+hours[s.actions+cost]+(tip?' · '+tip:'');
 if(c.short&&s.node==='hub')tip=tip.replace(/^街巷短時 ×1( · )?/,'');
 if(c.free)tip='不耗時'+(tip?' · '+tip:'');
 return tip?'<small class="check">'+esc(tip)+'</small>':'';
}
