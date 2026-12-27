const defaults2={"zones":[{"id":"guild","name":"冒險公會","x":46,"y":46,"desc":"羽毛筆刮著紙。有人在懸賞單背後，寫下了另一個價錢。"},{"id":"yard","name":"騎士駐地","x":23,"y":21,"desc":"練習用的木劍一柄柄倒插在沙桶裡，像是給小孩子立的墓碑。"},{"id":"library","name":"古籍館","x":54,"y":17,"desc":"窗子太高，光只照得到書架上沒人借的那一排。"},{"id":"temple","name":"大教堂","x":82,"y":28,"desc":"有人把所有蠟燭剪成一樣高。最矮的那根仍在燃燒。"},{"id":"inn","name":"渡鴉酒館","x":30,"y":78,"desc":"吧檯上有半杯酒。每個人都說是別人留下的。"},{"id":"market","name":"橋頭市集","x":72,"y":75,"desc":"一列小攤沿河堤擺開。攤主用壓畫的石頭替客人秤鹽。"},{"id":"gate","name":"西城門","x":13,"y":51,"desc":"門洞裡的風帶著冷香。西郊的路上，車轍裡積了一層薄霜。"}],"shops":[{"id":"shop_guild","place":"guild","name":"渡鴉補給所","say":"「想省下繩子的錢？也成。到時候我收兩倍的打撈費。」","faction":"guild","discount":1,"surcharge":1},{"id":"shop_yard","place":"yard","name":"灰砧武具鋪","say":"牆上掛著一排缺口的劍。老闆說，那些是有人活著帶回來的。","faction":"crown","discount":1,"surcharge":1},{"id":"shop_temple","place":"temple","name":"白燭藥房","say":"「一瓶喝的，一瓶留給倒在路旁的人。若是你倒下，就盼別人也買了兩瓶。」","faction":"church","discount":1,"surcharge":1},{"id":"shop_market","place":"market","name":"河岸行商","say":"「壓價傷感情。想省錢的話，幫船戶說兩句公道話吧。」","faction":"sea","discount":1,"surcharge":1}],"wares":[{"id":"sword","name":"練習短劍","price":7,"qty":1,"desc":"普攻額外回復 1 格能量。","shop":"shop_yard","kind":"weapon","power":1,"hit":0,"damage":0,"skillHit":0,"skillDamage":0,"ac":0,"resist":0,"wis":0,"cha":0,"int":0,"buyer":"","bids":[2,3,4]},{"id":"axe","name":"黑鐵手斧","price":12,"qty":1,"desc":"命中致盲或破勢目標時追加流血與 50% 暴傷。","shop":"shop_yard","kind":"weapon","power":1,"hit":0,"damage":2,"skillHit":0,"skillDamage":0,"ac":0,"resist":0,"wis":0,"cha":0,"int":0,"buyer":"","bids":[2,3,4]},{"id":"staff","name":"空心銀杖","price":11,"qty":1,"desc":"技能打破敵勢時多恢復 1 SP。","shop":"shop_temple","kind":"weapon","power":1,"hit":0,"damage":0,"skillHit":0,"skillDamage":1,"ac":0,"resist":0,"wis":0,"cha":0,"int":0,"buyer":"","bids":[2,3,4]},{"id":"leather","name":"鹽鞣皮甲","price":8,"qty":1,"desc":"每次受傷減免 2 點。","shop":"shop_yard","kind":"armor","power":1,"hit":0,"damage":0,"skillHit":0,"skillDamage":0,"ac":0,"resist":2,"wis":0,"cha":0,"int":0,"buyer":"","bids":[2,3,4]},{"id":"mail","name":"鉚釘鎖甲","price":16,"qty":1,"desc":"格擋減傷效果加倍，反震 1 點破勢。","shop":"shop_yard","kind":"armor","power":1,"hit":0,"damage":0,"skillHit":0,"skillDamage":0,"ac":0,"resist":0,"wis":0,"cha":0,"int":0,"buyer":"","bids":[2,3,4]},{"id":"brooch","name":"見證人胸針","price":8,"qty":1,"desc":"交涉 +1，對破勢目標增傷。","shop":"shop_guild","kind":"charm","power":1,"hit":0,"damage":0,"skillHit":0,"skillDamage":0,"ac":0,"resist":0,"wis":0,"cha":1,"int":0,"buyer":"","bids":[2,3,4]},{"id":"lens","name":"七曜透鏡","price":7,"qty":1,"desc":"調查 +1，開戰看出弱點。","shop":"shop_market","kind":"charm","power":1,"hit":0,"damage":0,"skillHit":0,"skillDamage":0,"ac":0,"resist":0,"wis":1,"cha":0,"int":1,"buyer":"","bids":[2,3,4]},{"id":"thorn","name":"荊棘指環","price":10,"qty":1,"desc":"受擊反傷 3、回復 1 SP。","shop":"shop_temple","kind":"charm","power":1,"hit":0,"damage":0,"skillHit":0,"skillDamage":0,"ac":0,"resist":0,"wis":0,"cha":0,"int":0,"buyer":"","bids":[2,3,4]},{"id":"red","name":"緋紅藥水","price":4,"qty":3,"desc":"恢復 12 HP。","shop":"shop_temple","kind":"heal","power":12,"hit":0,"damage":0,"skillHit":0,"skillDamage":0,"ac":0,"resist":0,"wis":0,"cha":0,"int":0,"buyer":"","bids":[2,3,4]},{"id":"blue","name":"醒夢露","price":4,"qty":2,"desc":"提純潮間帶露。回復 2 SP 與半槽能量。藥箋提醒，過量會混淆夢與醒。","shop":"shop_temple","kind":"sp","power":2,"hit":0,"damage":0,"skillHit":0,"skillDamage":0,"ac":0,"resist":0,"wis":0,"cha":0,"int":0,"buyer":"","bids":[2,3,4]},{"id":"bread","name":"黑麥麵包","price":2,"qty":3,"desc":"回復 4 HP，也能分給米洛或守鐘人。","shop":"shop_guild","kind":"heal","power":4,"hit":0,"damage":0,"skillHit":0,"skillDamage":0,"ac":0,"resist":0,"wis":0,"cha":0,"int":0,"buyer":"","bids":[2,3,4]},{"id":"rope","name":"帶鉤麻繩","price":4,"qty":2,"desc":"森林或包圍時攀進後窗，免檢定。","shop":"shop_guild","kind":"tool","power":1,"hit":0,"damage":0,"skillHit":0,"skillDamage":0,"ac":0,"resist":0,"wis":0,"cha":0,"int":0,"buyer":"","bids":[2,3,4]},{"id":"oil","name":"一盞鯨油燈","price":5,"qty":1,"desc":"第三日入夜，在空殿循血跡尋人。","shop":"shop_market","kind":"tool","power":1,"hit":0,"damage":0,"skillHit":0,"skillDamage":0,"ac":0,"resist":0,"wis":0,"cha":0,"int":0,"buyer":"","bids":[2,3,4]},{"id":"salt","name":"粗海鹽","price":3,"qty":1,"desc":"藥房收購。可留到軍隊出發後再賣。","shop":"shop_market","kind":"trade","power":1,"hit":0,"damage":0,"skillHit":0,"skillDamage":0,"ac":0,"resist":0,"wis":0,"cha":0,"int":0,"buyer":"shop_temple","bids":[4,5,7]},{"id":"linenRoll","name":"亞麻布卷","price":4,"qty":1,"desc":"武具鋪收購，用來縫製甲襯。","shop":"shop_guild","kind":"trade","power":1,"hit":0,"damage":0,"skillHit":0,"skillDamage":0,"ac":0,"resist":0,"wis":0,"cha":0,"int":0,"buyer":"shop_yard","bids":[7,6,5]},{"id":"ink","name":"烏賊墨","price":3,"qty":1,"desc":"公會收購。進入後窗還可抄下名冊。","shop":"shop_market","kind":"trade","power":1,"hit":0,"damage":0,"skillHit":0,"skillDamage":0,"ac":0,"resist":0,"wis":0,"cha":0,"int":0,"buyer":"shop_guild","bids":[4,7,5]}],"foes":[{"id":"drill","name":"發條劍偶","hp":18,"ac":10,"attack":4,"extra":0,"talk":0,"pattern":"重架斬","line":"木劍離地三寸，鋸屑從木偶的袖口簌簌落下。","art":"guild","look":"dummy338","gold":5,"breakMax":3,"origin338":"craft"},{"id":"ferry","name":"溺亡船夫阿渡","hp":26,"ac":11,"attack":4,"extra":0,"talk":7,"pattern":"斬架重抽","line":"船槳朝你橫掃過來。門裡的女人死死抵住門閂。","art":"inn","look":"boat338","gold":6,"breakMax":4,"origin338":"spirit"},{"id":"bell","name":"守鐘人","hp":34,"ac":12,"attack":4,"extra":0,"talk":10,"pattern":"斬抽重架斬重","line":"守鐘人攥緊短杖。","art":"chapel","look":"goblin","gold":0,"breakMax":5,"origin338":"person"},{"id":"siege337","name":"白銀騎士先鋒","hp":36,"breakMax":6,"ac":12,"attack":4,"extra":1,"talk":0,"pattern":"斬重架抽","look":"guard338","line":"白盾上斜劃一道紅蠟。盾牆壓向拱門，後排的箭已搭上了弦。","art":"chapel","gold":10,"origin338":"person"},{"id":"red337","name":"礦坑的還屍兵","hp":30,"breakMax":5,"ac":12,"attack":4,"extra":1,"talk":0,"pattern":"斬重架抽","look":"mine338","line":"那具穿著七三五年舊軍衣的殘骸還在撬門。斷斧落下來，它連自己的手也一併砍了。","art":"chapel","gold":14,"origin338":"returned"}],"careers":[{"id":"job_0","name":"戰士","template":"戰士","stat":"str","skill":"破勢斬","art":"城垛反擊","cost":1,"dice":2,"bonus":0,"study":"劍術"},{"id":"job_1","name":"法師","template":"法師","stat":"int","skill":"奧術爆發","art":"凍結時刻","cost":1,"dice":2,"bonus":0,"study":"奧秘"},{"id":"job_2","name":"盜賊","template":"盜賊","stat":"dex","skill":"精準偷襲","art":"煙幕","cost":1,"dice":2,"bonus":0,"study":"巧手"},{"id":"job_3","name":"神官","template":"神官","stat":"wis","skill":"祝聖擊","art":"告解","cost":1,"dice":2,"bonus":0,"study":"宗教"},{"id":"job_4","name":"吟遊詩人","template":"吟遊詩人","stat":"cha","skill":"不協和音","art":"止戈曲","cost":1,"dice":2,"bonus":0,"study":"說服"},{"id":"job_5","name":"遊俠","template":"遊俠","stat":"dex","skill":"追獵射擊","art":"繫索箭","cost":1,"dice":2,"bonus":0,"study":"生存"}],"memories":[]};
// Shared project format. Values remain data even when bundled in a downloadable game.
const V={
 art:{inn:'渡鴉酒館',guild:'冒險公會',chapel:'禮拜堂',dream:'夢中海岸'},
 ids:{hero:'朝聖者',lily:'無名女子',vera:'薇拉',elin:'艾莉諾',philo:'菲洛',lucien:'路西恩',clerk:'公會書記',goblin:'守鐘人',merchant:'畫商'},
 friends:{lily:'無名女子',vera:'薇拉',elin:'艾莉諾',philo:'菲洛',lucien:'路西恩'},
 towns:{guild:'冒險公會',yard:'騎士駐地',library:'古籍館',temple:'大教堂',inn:'渡鴉酒館',market:'橋頭市集',gate:'西城門'},
 houses:{guild:'冒險者公會',church:'光明教廷',crown:'拉特爾王國',north:'北境魔族',moon:'七曜學會'},
 stats:{str:'力量',dex:'敏捷',con:'體質',int:'智力',wis:'感知',cha:'魅力'},
 hidden:{pol:'政治',des:'慾望',rep:'名聲',rel:'人際',fai:'信仰',eth:'人倫'},
 items:{bread:'黑麥麵包',red:'緋紅藥水',blue:'醒夢露',rope:'帶鉤麻繩',oil:'鯨油燈',salt:'粗海鹽',linenRoll:'亞麻布卷',ink:'烏賊墨'},
 times:['第一日・白晝','第一日・暮色','第二日・白晝','第二日・暮色','第三日・白晝','第三日・暮色'],
 jobs:['戰士','法師','盜賊','神官','吟遊詩人','遊俠'],
 flags:{...edition335.flags,worked:'謄寫失物簿',archive:'取得鐘眼符號',prayer:'持有私禱原件',truce:'成功停兵',delivered:'已送湯',soup:'已領湯',portrait:'持有肖像',copy:'豁免令拓印',shortcut:'知道捷徑',elinMet:'已見艾莉諾',philoMet:'已見菲洛',veraMet:'已見薇拉',lucienMet:'已見路西恩',ferry:'已處理渡船',drill:'已參加演練'},
 cond:{memory:'人物記憶',present:'人物在場',tag:'劇情標記',done:'完成事件',flag:'原作進度',gold:'銀幣（G）',at:'時段',rel:'人物關係',rep:'勢力聲望',h:'隱藏數值',attr:'角色屬性',item:'背包數量',job:'職業',mate:'同行者'},
 effect:{memory:'人物記憶',tag:'劇情標記',rel:'人物關係',gold:'銀幣（G）',rep:'勢力聲望',h:'隱藏數值',attr:'角色屬性',item:'背包物品',secret:'發現線索'}
};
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
    if(!edition335.labels[x.id]?.includes(l.source))bad('選項已更名，請在原作頁重新選擇或還原本段',x.id,true)
   };
   for(const l of x.labels)checkSource(l);
   if(x.variants!==undefined){
    types(x,[],['variants']);
    for(const v of x.variants){types(v,['text','mode','speaker','voice'],['when']);rules(v.when,x.id);if(!['append','replace'].includes(v.mode))bad('原作版本模式錯誤',x.id)}
   }
   if(x.branches!==undefined){
    types(x,[],['branches']);
    for(const l of x.branches){checkSource(l);if(!l.text.trim()||!edition335.labels[x.id]?.includes(l.source))bad('新分支需要選項文字及原作來源',x.id)}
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
  orig.choices.splice(-2,0,...list.map(e=>({text:'✦ '+e.title,to:'ink:'+e.nodes[0].id,free:true,hint:(e.id==='knock'?'暮色限定':'地方事件')+' · 截止於'+V.times[e.stop]+'（含）'})));
 }
 if(s.node==='end'&&q.final)return {title:'終幕・'+s.ending,text:q.final,speaker:'敘事',art:'dream',cast:[],choices:[]};
 if(!s.node.startsWith('ink:')){
  // Apply author changes after native conditions and memory echoes.
  return orig;
 }
 const id=s.node.slice(4),e=events.find(a=>a.nodes.some(n=>n.id===id)),n=e?.nodes.find(a=>a.id===id);
 const emergency={text:'返回王都地圖',to:'hub',free:true};
 if(!n)return {title:'旅程中斷',text:'這段事件已從專案移除。',speaker:'敘事',art:'guild',cast:['hero'],choices:[emergency]};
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
  const c={text:a.text,time:a.time,to:dest(a.to),ink:{event:e.id,met:actor?.id,alongside:out.extra&&byId(bookData.actors,n.extra)?.id,fx:a.fx,useKey,cancel:a.to==='cancel',ending:a.ending,final:n.text}};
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
  if(a.foe){c.to='battle';c.hint='交戰 · '+trials['duel_'+a.foe].name+' '+c.hint;c.ink.encounter={event:e.id,foe:a.foe,win:a.to,loss:a.fail,peace:a.peace,ending:a.ending,final:n.text}}
  out.choices.push(c);
 });
 if(!out.choices.length)out.choices.push({...emergency,hint:'目前沒有可用選項，離場並結束事件',ink:{event:e.id,fx:[],bag:{}}});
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
 const s=base();if(!seed||seed.mode==='full'){s.node='fire337';return s}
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
  closed=true;releaseOverlay337=null;reelOpen=false;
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
 mediaMixer.stop();v.src=src;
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
  if(!c){c={job:j.name,text:'登記為'+j.name,to:'guild2',attr:{[j.stat]:1}};sc.choices.push(c)}
  c.attr={[j.stat]:1};c.skill=j.study;c.hint=j.skill+' · '+j.cost+' SP · 固定傷害 · '+j.art+({法師:' · 取殘骨餘溫',神官:' · 借守夜微願',渡夢人:' · 以餘溫引路'}[j.name]||'');
 }
}
function mapLinks(s,escape){
 const buttons=bookData.zones.map(z=>'<button class="flat" data-place="'+z.id+'" '+(s.place===z.id?'disabled':'')+'>'+escape(z.name)+(customOffers(s,z.id).length?' ✦':'')+'</button>');
 return '<details style="margin:8px 0"><summary style="cursor:pointer">所有地點 · '+buttons.length+'　✦ 有地方事件</summary><div class="sizes" style="display:flex;flex-wrap:wrap">'+buttons.join('')+'</div></details>'
}

// Chapter I. Mastery and encounters, shared by the story and interface.
const vocations={
 戰士:['str','破勢斬','命中額外削架 1','城垛反擊','先架盾免傷，敵人出招時反擊 9 點。',['鐵壁','防禦時再減傷 3'],['劍鬥士','對失衡者傷害 +5']],
 法師:['int','奧術爆發','命中灼燒 2 回合，每回合 2 點','凍結時刻','造成 5 點傷害，封住本回合的攻擊。',['餘燼','灼燒每次多 2 點'],['引流','普通攻擊命中恢復 1 SP']],
 盜賊:['dex','精準偷襲','有優勢時命中追加 4 點','煙幕','無傷避開本回合，下次攻擊有優勢。',['割喉','敵人半血以下時傷害 +4'],['巧步','觀察時免傷']],
 神官:['wis','祝聖擊','命中恢復 3 HP','告解','恢復 9 HP，本回合減傷一半。',['施恩','祝聖擊命中再回復 3 HP'],['誓約','生命不足一半時減傷 3']],
 吟遊詩人:['cha','不協和音','命中使敵方本次攻擊檢定 −5、後續交涉 +3','止戈曲','本回合免傷，下一次交涉 +6。',['使節','交涉檢定 +3'],['挽歌','技能命中追加 3 點傷害']],
 遊俠:['dex','追獵射擊','命中標記獵物，後續攻擊命中 +2','繫索箭','必中 6 點、削架 2，標記獵物。',['獵手','對已標記者傷害 +3'],['斥候','開戰即獲攻擊優勢']]
};
const thresholds=[0,2,6,10];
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
const trials={
 drill:{name:'發條劍偶',hp:15,ac:10,pattern:['斬','重','架'],art:'guild',title:'騎士駐地・木頭心臟',intro:'木偶胸口寫著「請別刺臉」。你繞到背後，才看見一個小小的手印。\n「木匠照著他兒子的模樣刻的。」看場的老兵替木偶上緊發條。「知道這件事以後，有幾個人專挑臉打。」',line:'木劍離地三寸，鋸屑從木偶的袖口簌簌落下。',win:'木劍脫手。你聽見木偶胸口輕輕響了一聲，像有人終於鬆了口氣。老兵替你把擦破的手掌裹好。',loss:'老兵扳下銅閘，把你從沙堆裡拎起來。「記住它抬肩的樣子。真刀可不會等我拉閘。」'},
 ferry:{name:'溺亡的船夫',hp:21,ac:11,pattern:['斬','架','重','抽'],art:'inn',title:'橋頭市集・第七趟渡船',intro:'橋墩下，一具浮腫的屍體正拿船槳敲門。每敲一下，嘴裡便吐出半口河水。\n「他一天渡六趟船。第七趟回家。」屋裡有人隔著門說，「請你讓他停下來。我已經替他開過三次門了。」\n門框上還留著他的小名，阿渡。',line:'船槳朝你橫掃過來。門裡的女人死死抵住門閂。',win:'船槳攔腰折斷。女人從門縫裡遞來幾枚濕漉漉的銀錢。你低頭看去，船夫的右手還在泥地裡一下一下地敲。',peace:'你喊了一聲阿渡。他抬起頭來。\n「今晚別敲了，好嗎？」\n船夫在石階上坐下。門裡的人也貼著門坐下來。兩個人隔著一寸厚的木板，聽了許久的水聲。',loss:'槳背砸得你眼前發白。等攤販把你拖上岸時，船夫已經回到那扇門前。'},
 bell:{name:'守鐘人',hp:25,ac:12,pattern:['斬','抽','重','架','斬','重'],line:'守鐘人攥緊短杖。'}
};
function combatScene(s,sc){
 const n=s.node,t=trials[n];
 if(n==='guild')for(const c of sc.choices){const j=vocations[c.job];if(j)c.hint=j[1]+' · '+j[2]}
 const frame=(a,text,choices)=>({title:a.title,art:a.art,cast:['hero',a===trials.drill?'drill':'ferry'],speaker:'敘事',text,choices});
 if(n==='drill'||n==='ferry'){
  const drill=n==='drill';
  return frame(t,t.intro,[{text:drill?'扣上護具，拉下銅閘。':'走到船夫與門之間。',to:'battle',time:1,trial:n,flags:{[n]:true},hint:drill?'演練僅一次 · 用品照常消耗':'可以在戰鬥中叫他的小名'},...(drill?[]:[{text:'隔著欄杆喚他的小名，陪他等到水退。',to:'report',time:1,settle:true,flags:{ferry:true},gold:t.gold,hint:'和平解決 · 4 經驗'}]),{text:'稍後再來。',to:'hub',free:true}]);
 }
 if(n==='battle'&&s.battle?.kind?.startsWith('duel_')){const a=trials[s.battle.kind];return {...frame(a,a.line,[]),cast:['hero',a.look]}}if(n==='battle'&&s.battle?.kind&&s.battle.kind!=='bell'){const enemy=trials[s.battle.kind];return frame(enemy,enemy.line,[])}
 if(n==='report'){
  const r=s.path.fights.at(-1),a=trials[r.kind];
  return frame(a,r.outcome==='leave'?'你退到安全的地方。今天的機會已經過了。':a[r.outcome],[{text:'回到王都地圖。',to:'hub',free:true}]);
 }
 return sc;
}
function reportTrial(s,kind,outcome,turn,lines){
 const a=trials[kind],clear=outcome==='win'||outcome==='peace',gold=outcome==='win'?a.gold:0;
 const xp=earn(s,clear?4:outcome==='loss'?2:0,a.name);
 const result={win:'擊敗',loss:'落敗',peace:'和解',leave:'撤離'}[outcome];
 const summary=a.name+' · '+result+(turn?' · '+turn+' 回合':'')+(xp?' · 經驗 +'+xp:'')+(gold?' · +'+gold+' G':'');
 s.path.fights.push({kind,outcome,summary,lines});
 if(kind==='drill'){s.hp=s.maxhp;s.sp=s.maxsp}
 if(kind==='ferry'&&outcome==='loss')s.hp=Math.max(1,s.hp);
 if(kind==='ferry'&&outcome==='peace')s.discovered.push('船夫的小名叫阿渡');
}
// Goods are identified by stable keys. Equipped items remain in the pack.
const vendors={
 guild:{name:'渡鴉補給所',site:'冒險公會',faction:'guild',mark:'冒險者公會',say:'「想省下繩子的錢？也成。到時候我收兩倍的打撈費。」'},
 yard:{name:'灰砧武具鋪',site:'騎士駐地',faction:'crown',mark:'拉特爾王國',say:'牆上掛著一排缺口的劍。老闆說，那些是有人活著帶回來的。'},
 temple:{name:'白燭藥房',site:'大教堂',faction:'church',mark:'光明教廷',say:'「一瓶喝的，一瓶留給倒在路旁的人。若是你倒下，就盼別人也買了兩瓶。」'},
 market:{name:'河岸行商',site:'橋頭市集',faction:'sea',mark:'潮汐街船戶',say:'「壓價傷感情。想省錢的話，幫船戶說兩句公道話吧。」'}
};
const sockets={weapon:'武器',armor:'防具',charm:'飾品'};
function stock(name,site,price,qty,icon,detail,effect={}){
 return {name,site,price,qty,icon,detail,...effect};
}
const goods={
 sword:stock('練習短劍','yard',7,1,'sword','命中 +1，物理與職業攻擊皆適用。',{slot:'weapon',hit:1}),
 axe:stock('黑鐵手斧','yard',12,1,'axe','每次命中傷害 +2。',{slot:'weapon',damage:2}),
 staff:stock('空心銀杖','temple',11,1,'staff','職業技能命中 +2、傷害 +1。',{slot:'weapon',skillHit:2,skillDamage:1}),
 leather:stock('鹽鞣皮甲','yard',8,1,'armor','護甲等級 AC +1。',{slot:'armor',ac:1}),
 mail:stock('鉚釘鎖甲','yard',16,1,'armor','護甲等級 AC +2。',{slot:'armor',ac:2}),
 brooch:stock('見證人胸針','guild',8,1,'seal','魅力檢定與戰鬥交涉 +2。',{slot:'charm',cha:2}),
 lens:stock('七曜透鏡','market',7,1,'lens','智力及感知檢定 +2。',{slot:'charm',int:2,wis:2}),
 thorn:stock('荊棘指環','temple',10,1,'seal','受擊時減免 1 點傷害。',{slot:'charm',resist:1}),
 red:stock('緋紅藥水','temple',4,3,'red','恢復 10 點生命。',{heal:10}),
 blue:stock('醒夢露','temple',4,2,'blue','恢復 2 點技能資源。',{sp:2}),
 bread:stock('黑麥麵包','guild',2,3,'bread','恢復 4 點生命，也能在祭壇分享。',{heal:4}),
 rope:stock('帶鉤麻繩','guild',4,2,'rope','森林或包圍時攀進後窗，免檢定。',{tool:true}),
 oil:stock('一盞鯨油燈','market',5,1,'lamp','第三日入夜，在空殿循血跡尋人。',{tool:true}),
 salt:stock('粗海鹽','market',3,2,'parcel','藥房收購。可留到軍隊出發後再賣。',{buyer:'temple',bids:[4,5,7]}),
 linenRoll:stock('亞麻布卷','guild',4,2,'parcel','武具鋪收購，用來縫製甲襯。',{buyer:'yard',bids:[7,6,5]}),
 ink:stock('烏賊墨','market',3,2,'ink','公會收購。進入後窗還可抄下名冊。',{buyer:'guild',bids:[4,7,5]})
};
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
 const shortage=s.day===3&&(g.slot==='armor'||g.heal)?1:0;
 const m=store2(g.site),reduction=f>=2?m.discount:f<0?-m.surcharge:0;
 return Math.max(1,g.price+shortage-reduction-(g.site==='z2_port'&&s.flags.boatFavor?1:0));
}
function offer(s,id){
 const g=goods[id];
 if(g.buyer)return g.bids[s.day-1];
 return Math.max(1,Math.floor(g.price*.45));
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
 if(c.flags?.worked){give(s,'ink');ledgerEntry(s,'書記贈送一瓶烏賊墨')}
 if(c.flags?.courier){give(s,'salt');ledgerEntry(s,'車夫分給你一袋粗海鹽')}
 if(c.flags?.soup){give(s,'bread');ledgerEntry(s,'施粥棚領取一塊黑麥麵包')}
 if(c.flags?.saltGift){s.web.locals.gob=Math.min(10,(s.web.locals.gob||0)+1);ledgerEntry(s,'橋下添鹽 · 石橋拾荒戶評價 +1')}
 if(c.flags?.breadGift){
  const b=s.web.bonds.goblin;b.trust=Math.min(10,b.trust+1);b.guard=Math.max(0,b.guard-1);
  s.web.log.push({at:s.actions,key:'goblin',text:'你將麵包分成兩份。他把一份藏給弟弟。'});
 }
}
function goodsScene(s,sc){
 const n=s.node;
 const add=(id,text,to,flags)=>{if(qty(s,id))sc.choices.push({text,to,flags,spend:id,hint:'消耗 '+goods[id].name+' ×1'})};
 if(n==='road'||n==='cordon')add('rope','把繩鉤搭上斷牆，翻進後窗。','side',{hooked:true,slipped:true});
 if(n==='silence')add('oil','點亮鯨油燈，伏地尋找血跡。','refuge',{lit:true,rescued:true});
 if(n==='altar')add('bread','把麵包掰開，先讓他挑一半。','bargain',{breadGift:true});
 if(n==='side'&&s.flags.hooked)sc.text='繩子纏住斷牆上一隻石雕的手。你落地時，聽見身後的石指斷了。\n'+sc.text;
 if(n==='refuge'&&s.flags.lit)sc.text='油燒到最後一滴，河岸的碎石上浮出幾枚暗紅的腳印。\n'+sc.text;
 if(n==='bargain'&&s.flags.breadGift)sc.text='他認真比過長短，挑了大的一半，小心用布包好。「這份是我弟弟的。我們分剩下那塊，好嗎？」\n'+sc.text;
 if(n==='deliver'&&qty(s,'salt')){
  const base=sc.choices.find(x=>x.flags?.delivered);
  if(base)sc.choices.push({...base,text:'留下一袋鹽，讓橋下的人醃魚過冬。',spend:'salt',hint:'消耗粗海鹽 ×1 · 石橋拾荒戶評價額外 +1',flags:{...base.flags,saltGift:true}});
 }
 if(n==='after'&&s.flags.saltGift)sc.text+='\n酒保端來一條鹹魚。魚嘴裡塞著張紙，歪歪扭扭寫著「不欠你的了」。';

 if(n==='side'&&qty(s,'ink')&&!s.flags.inkCopy)sc.choices.push({text:'用烏賊墨謄下姓名，把名冊放回原處。',spend:'ink',to:'altar',flags:{inkCopy:true},discover:'未驚動守鐘人的姓名副本',hint:'消耗烏賊墨 ×1 · 可向公會請領抄錄費'});
 if(n==='return'&&s.flags.inkCopy&&!s.flags.deposited){
  sc.text+='\n「行啊，連紙都省下來了。」書記指著你那張副本。「如果肯讓我封存，我還能補你一筆抄錄費。」';
  sc.choices.push({text:'交存副本，請書記在有人尋親時呈請覆核。',to:'after',flags:{sealed:true,deposited:true},gold:16,h:{eth:3},hint:'報酬 12 G，另加抄錄費 4 G'});
 }
 if(n==='after'&&s.flags.deposited)sc.text+='\n公會已經有人來尋親。書記託酒保告訴你，第一個來問的是個哥布林。';
 if(n==='depart')sc.text+='\n出城後無法買賣。'+(units(s)?'背包裡有 '+units(s)+' 件物品。':'背包裡沒有補給。');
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
 [f.portraitExamined&&!f.portrait,'肖像速寫','你用炭筆勾下的手和徽記。原畫仍在畫商那裡。'],
 [f.miloAccepted&&!f.miloKept&&!f.Loin_PrepaidDeath,'洛茵的空鑰匙','黃銅信物。答應守夢之後，記得到酒館赴約。'],
 [f.bellLime,'小鐘內壁的蝕痕','白痕嵌進銅裡，旁邊有一行七三二年的修補記號。'],
 [f.registered,'公會木牌',s.job+' · 登記憑證'],
 [f.writ,'討伐令底稿','「保全證人。」王室法官的簽押仍在。'],
 [hasPrayer335(s),'私人的禱文','路西恩請你別交給教會。'],
 [f.copy,'豁免令拓印','守鐘者依王約免受刀兵。'],
 [f.rubbing,'封蠟拓片','封條上的鐘與眼。'],
 [f.coin,'無面銅幣','向薇拉花 4 G 取得的信物，不折作銅子。'],
 [f.C3_ClaimReceipt,'赤鱗旅舍・債權收執聯','公會續登了三百年房錢。欠客簽名欄只留了半個王印。'],
 [f.portrait,'異常肖像','一張署著未來日期的肖像。'],
 [f.soup&&!f.delivered&&!s.flags.chapel,'湯罐','西城門的石橋下有個孩子在等。'],
 [f.delivered,'刻鐘木匙','守鐘人的弟弟把它留給你。'],
 [f.inkCopy&&!f.deposited,'姓名副本','你用烏賊墨留下的證據。'],
 [f.ledger,'朝聖名冊','末尾的姓氏與你相同。'],
 [f.keptBell,'黃銅鐘',f.promise?'你答應過會把它送回去。':'拿走後，禮拜堂便沒有鐘聲了。'],
 [f.scrap&&!f.matched,'琴底的鐘譜','留一拍，給對方回答。'],
 [f.bandage&&!s.life.used.linen,'西門的紗布','受傷時從戰鬥選項使用，恢復 6 HP。']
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
const companions={
 elin:{name:'艾莉諾',role:'聖騎士',move:'舉盾',aid:'擋下下一次命中',gift:'在祭壇前替守鐘人作保',rule:'第三日須歸隊。先談妥暫緩討伐，她便能隨你入殿。',join:'「我走在前面。要是哪個不長眼的朝你射箭，至少還有我這面盾。」',exit:'「我答應過你，也答應過手底下那幾個孩子。集合號響了。」她沿著人流逆行，頭也沒回。',end:'艾莉諾把你的名字從傷亡表的空格旁擦掉。她這回終於肯把蘋果留給自己。'},
 philo:{name:'菲洛',role:'精靈學者',move:'解讀鐘律',aid:'本次戰鬥的交涉 +4',gift:'在石階上辨識銘文',rule:'第三日搭船離城。先替她保住署名或取回末頁，她就能託人送稿。',join:'菲洛把最厚的書交給你。「別高興得太早，我的行李還沒拿下來。」',exit:'碼頭的汽笛響了。菲洛從你手裡抽走書袋。「這回得我親自去。別讓他們再把作者寫成佚名。」',end:'菲洛在新稿的第一頁寫下兩個名字。她先寫了自己的，然後把筆遞給你。'},
 vera:{name:'薇拉',role:'情報販子',move:'撒石灰',aid:'下次出手有優勢，恢復 1 SP',gift:'從被封鎖的後窗救人',rule:'不許拿線人換賞金。第三日白晝若仍在城裡，她會去找畫商。',join:'「你知道我一晚收多少嗎？」她翻過酒館門口的木牌。「走吧。趁我還沒想起來。」',exit:'「我賣消息，你賣人。我們的生意做不到一處。」她從帳本割下你的名字。等你趕上樓，帳頁已經燒盡。',end:'薇拉在門口算了好一會兒，最後只收你一杯酒。她在欠帳那欄畫了兩個人。'},
 lucien:{name:'路西恩',role:'神官',move:'包紮',aid:'恢復 10 HP',gift:'破門後護住傷者',rule:'不肯替先拔劍的人祝福。把私禱交給聖座，他也會離開。',join:'他把最後一卷紗布塞進袖口。「我來照料傷者。兩邊都算。」',exit:'路西恩摘下同行的繩結。「我還有我的職責。」他收拾藥箱，走向另一邊。',end:'路西恩把剩下的紗布曬在窗前。風吹過去，像一排很小的白旗。'}
};
const ids=Object.keys(companions);
function initCompany(s){
 if(!s.life)s.life={team:[],left:{},diary:[],work:{},used:{},outbound:[],pair:''};
 return s.life;
}
const hasMate=(s,id)=>!!s.life?.team.includes(id);
const settled=(s,id)=>id==='elin'?s.flags.truce:id==='philo'?s.flags.copy||s.web.visits.philo===1:true;
function routine(s,id,at=s.actions){if(id==='vera'&&(s.flags.Vera_SelfSave||s.web?.visits?.vera===-1))return [null,'割帳後失去行蹤'];if(profile2(id)){const h=profile2(id).plan[at];return h?[h.site||null,h.task||'休息']:[null,'已離開']}
 if(id==='elin'&&at>=4&&s.flags.truce)return [null,'橋頭留守'];
 if(id==='lucien'&&s.flags.delivered)return ['temple','為送湯人點燈'];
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
 if(s.node!=='hub'||s.actions>=6||s.flags.departure)return '只能在王都籌備期間邀請';
 if(l.left[id])return l.left[id];
 if(hasMate(s,id))return '同行中';
 const site=siteOf(s,id);
 if(!site)return routine(s,id)[1];
 if(!s.flags[id+'Met'])return '先到當地拜訪';
 if(b.guard>=3||s.web.visits[id]===-1)return '對方拒絕同行';
 if(b.trust<1)return '信任不足，先試試再訪';
 if(l.team.length>=2)return '已滿兩人，需先暫別一人';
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
   leaveParty(s,id,'信任破裂',id==='vera'||id==='lucien'?null:'「這趟路，請你自己走完。」對方把繩結擱在你手心。');continue;
  }
  if(id==='lucien'&&f.lucienBreak)leaveParty(s,id,'祭壇格殺');
  if(id==='elin'&&f.keptBell&&!f.promise&&f.victory)leaveParty(s,id,'拒絕掠奪','「他已經放下武器了。」她在石階上跪下，解開披風，蓋住他的臉。');
 }
 if(c.time)for(let a=prev.actions+1;a<=s.actions;a++){
  if(a===1&&!hasMate(s,'elin'))entry(s,'elin','有人把軍令抄了兩遍。她收好沒蓋章的那一份。');
  if(a===2){
   if(!hasMate(s,'philo')){
    w.cache=!f.copy&&s.web.visits.philo!==-1;
    entry(s,'philo',w.cache?'封館前，她把一片夾頁塞進酒館的琴底。可到酒館尋找。':'館門被封。她背著書袋住進渡鴉酒館。');
   }else entry(s,'philo','她聽見封館的鐘聲，伸手按住了你肩上的書袋。');
  }
  if(a===3&&w.cache&&!hasMate(s,'vera')&&s.web.visits.vera!==-1&&!f.scrap){
   w.handoff=true;entry(s,'vera','她發現了菲洛的夾頁，悄悄把副本交給公會。回報時可請書記比對。');
  }
  if(a===3&&!hasMate(s,'lucien')&&!f.delivered){
   w.dressing=true;entry(s,'lucien','他到橋下處理擦傷，在西門留下幾卷紗布。');
  }
  if(a===4){
   for(const id of ['elin','philo']){
    if(hasMate(s,id)&&!settled(s,id))leaveParty(s,id,id==='elin'?'歸隊執勤':'北上送稿');
    else if(hasMate(s,id))entry(s,id,id==='elin'?'副官接過兵符。她能陪你越過橋頭。':'她把稿件交給信差，親手撕了船票。');
    else entry(s,id,routine(s,id)[1]+'。');
   }
   if(!hasMate(s,'vera')&&!f.merchantMet&&s.web.visits.vera!==-1){
    w.tip=true;entry(s,'vera','她在市集找到了畫商，留了攤位記號。趁暮色前去一趟。');
   }
  }
  if(a===5&&!hasMate(s,'elin')&&w.dressing&&!f.truce&&s.web.visits.elin!==-1){
   w.stretcher=true;entry(s,'elin','她認出路西恩留在橋邊的白布，派兩名騎士留守後窗。帶著紗布能向他們問路。');
  }
  if(a===5&&w.tip&&!f.merchantMet)entry(s,'vera','畫商收走了最後一張畫。她把記號擦掉了。');
  if(a===6&&!hasMate(s,'lucien')&&f.soup&&!f.delivered)entry(s,'lucien','他去看過橋下的孩子。那罐湯，終究沒能替你送到。');
 }
 if(c.flags?.departure){
  l.outbound=[...l.team];l.pair=[...l.team].sort().join('+');
  for(const id of l.team)remember(s,id,'一起越過西門。');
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
const exchanges={
 'elin+philo':'艾莉諾問她：「歷史上有沒有騎士違抗軍令，最後受封的？」\n「有。」菲洛說。「那本書就是他自己寫的。」',
 'elin+vera':'「我上個月查封過你那間酒館。」\n「記得啊。妳點的燉肉還沒付錢。」艾莉諾走慢了半步。',
 'elin+lucien':'路西恩將一條白布繫在盾上。艾莉諾問：「這樣他們就不會射我？」\n「這樣我比較容易找到妳。」',
 'philo+vera':'「妳藏書那晚把床睡塌了。」薇拉說。\n「那是三百年的歷史。」\n「三百年也得賠。」',
 'lucien+philo':'菲洛問神官：「你們刪掉的那些名字，還有底稿嗎？」\n路西恩指了指自己的額頭。「趁我還記得，妳問吧。」',
 'lucien+vera':'薇拉悄悄將一袋錢塞進藥箱。「捐款不留名。」\n「妳上次也是這麼說的。」\n「那你怎麼還記得？」'
};
function lifeJobs(s,k){
 const w=s.life?.work||{},a=s.actions;
 if(a>=6)return [];
 const out=[];
 if(k==='inn'&&w.cache&&!s.flags.scrap)out.push({text:'翻看琴底的夾頁',to:'scrap',cost:1,hint:'菲洛留下的鐘譜'});
 if(k==='gate'&&w.dressing&&!s.flags.bandage)out.push({text:'取走西門的急救包',to:'linen',cost:1,hint:'路西恩留下的紗布'});
 return out;
}
function workScene(s){
 if(!['scrap','linen'].includes(s.node))return;
 const sheet=s.node==='scrap';
 return {title:sheet?'渡鴉酒館・錯了一拍':'西城門・乾淨的布',speaker:'敘事',cast:['hero'],art:sheet?'inn':'chapel',
 text:sheet?'琴底的紙頁上畫著一隻眼。你照著刻痕敲了三下，樓板下有人回了兩下。紙背寫著「留一拍，給對方回答」。':'西門牆根的木箱躺著兩捲紗布。神官在箱蓋上寫著「一人一捲。另一捲留給你的敵人」。',
 choices:[{text:sheet?'記下節奏，將夾頁塞回去。':'拿走其中一捲。',to:'hub',time:1,flags:sheet?{scrap:true}:{bandage:true},discover:sheet?'少一拍的鐘譜':'西門的紗布'},{text:'先回地圖。',to:'hub',free:true}]};
}

function withParty(s,sc){
 const n=s.node,l=s.life,f=s.flags;
 if(!l||n==='hub')return sc;
 const inTeam=id=>l.team.includes(id);
 function option(id,text,to,flags={}){
  if(inTeam(id))sc.choices.push({text,to,flags:{...flags,mateHelp:id},hint:companions[id].name+' · 同行'});
 }
 if(n==='vera'&&s.place==='market')sc.text='薇拉從攤後探出頭來，塞給你一杯酒。「假裝我們只是來逛街的。」\n'+sc.text;
 if(n==='lucien'&&s.place==='gate')sc.text='橋下最後一個傷者已經走了。你沿著石階下去，看見有人把一具薄棺抬了過來。\n'+sc.text;
 if(n==='return'&&l.work.handoff)sc.choices.push({text:'拿琴底的副本對照筆錄，讓公會保管原件。',to:'after',gold:12,flags:{sealed:true,matched:true},h:{eth:3},discover:'兩份相同的鐘譜'});
 if(n==='after'&&f.matched)sc.text='「這是那個賣酒的送來的。她說，學者總把紙看得太重。」書記對著兩張紙輕敲桌面，最後一拍，他也停了手。\n'+sc.text;
 if(n==='silence'&&l.work.stretcher&&f.bandage)sc.choices.push({text:'用西門的紗布認出救護隊，向留守的騎士問路。',to:'refuge',flags:{rescued:true},discover:'白布下的記號'});
 if(n==='depart')sc.text+='\n'+(l.team.length?'與你出城的有'+l.team.map(id=>companions[id].name).join('、')+'。':'你將獨自出城。');
 if(['road','cordon','silence'].includes(n)&&exchanges[l.pair]&&((n==='road'&&['early','hold'].includes(f.departure))||n!=='road'))sc.text=exchanges[l.pair]+'\n'+sc.text;
 if(['road','silence','breach','altar','battle','bargain','side'].includes(n)&&l.team.length){
  sc.cast=[...new Set([sc.cast[0],...l.team,...sc.cast.slice(1)])];
 }
 if(n==='road')option('philo','讓菲洛念出石階下的銘文。','side',{inscription:true});
 if(n==='side'&&f.inscription)sc.text='「寄存處。」她吹去石粉。「我一直以為這三個字是某位聖人的名字。」\n'+sc.text;
 if(n==='silence')option('vera','請薇拉循後窗的暗記尋人。','refuge',{rescued:true});
 if(n==='cordon')option('vera','跟薇拉鑽過弓手腳下的水渠。','side',{slipped:true});
 if(n==='breach')option('lucien','讓路西恩先給他止血。','bargain',{medic:true});
 if(n==='altar'){
  option('elin','請艾莉諾解劍，以騎士之名作保。','bargain',{sworn:true});
  if(f.scrap)sc.choices.push({text:'照琴底的鐘譜敲門，留出最後一拍。',to:'bargain',flags:{answered:true}});
  if(inTeam('lucien'))for(const c of sc.choices)if(c.flags?.firstAggression)c.hint='先動武失去作證資格，格殺會決裂';
 }
 if(n==='bargain'){
  if(f.sworn)sc.text='艾莉諾將佩劍平放在他膝前。「你替我看著。等我們談完，再還我。」\n'+sc.text;
  if(f.answered)sc.text='缺的那一拍從門裡響起。他將門打開了。\n'+sc.text;
  if(f.medic)sc.text='血跡慢慢停在紗布的邊緣。他怔怔地望著替他包紮的手。\n'+sc.text;
 }
 if(n==='after'){

  sc.choices=sc.choices.filter(c=>!c.flags?.confidant||!['拒絕掠奪','因你先拔劍而離開','信任破裂'].includes(l.left[c.flags.confidant]));
  if(inTeam('philo')&&s.actions>=4&&sc.speaker==='菲洛的信'){
   sc.speaker='菲洛';sc.cast=['hero','philo'];sc.text=sc.text.replace(/酒保遞來一封信[^」]*」/,'菲洛攤開揉皺的船票。「我會記得這一天。我很少有機會親手放棄一個早就選好的明天。」');
  }
  for(const c of sc.choices)if(c.flags?.confidant==='philo'&&inTeam('philo'))c.text=c.text.replace('給菲洛回信','找菲洛談談');
  for(const id of l.team){
   const b=s.web.bonds[id];
   if(!cut336(s,id)&&!profile2(id)&&b.trust>0&&b.guard<3&&!sc.choices.some(c=>c.flags?.confidant===id))sc.choices.push({text:'留下'+companions[id].name+'，說起那個冬天。',to:'lastDream',flags:{confidant:id},rel:{[id]:1},hint:'同行者 · 只選一人'});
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
 return '<div class="partyLine"><button class="flat" data-modal="team">同行 '+l.team.length+'/2　'+(l.team.map(k=>companions[k].name).join('、')||'尋找旅伴')+' ›</button><span>'+(s.node==='battle'?'支援每人一次，不耗回合。':s.flags.departure?'旅程中無法更換同伴。':s.actions===6?'已到離城時刻，隊伍確定。':tip&&tip.at===s.actions?companions[tip.id].name+' · '+tip.text:'邀請、移動與暫別不耗時。')+'</span></div>';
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
const houses={
 guild:['冒險者公會','guild','見習稽核員','結案時可另封證詞並領稽核津貼 6 G','核對委託和失物的去向','書記想留下底稿，出資人只想要一張收據。'],
 crown:['拉特爾王國','yard','隨軍見證人','第三日圍城可令弓手放下弓','保全王室法官要的人證','軍方派想搶在天黑前破門，和平派要求帶回活口。'],
 church:['光明教廷','temple','施濟所執事','破門時能以救護名義叫停交戰','照料傷患與無名死者','慈悲派替陌生人守夢，淨化派要求逐一登記。'],
 moon:['七曜學會','library','月曜抄錄員','在森林辨認回音，免檢定進入後窗','找出可以重現的夢境證據','月曜學者爭論夢中人的同意能否帶到白天。'],
 north:['北境魔族','gate','共存派信使','破門後可請邊民帶路尋找倖存者','替越境的家庭傳遞口信','共存派仍在通信，孤立派主張燒盡通往南方的橋。']
};
// ancestry, community, venue, title, encounter, community action, rival action, sponsor, rival, letter, consequence
const streets={
 human:['人類','西街軍眷','yard','多領的一份餉','老婦把兒子的陣亡證明攤開。背面有昨天的指印。「他昨晚回家了，還說欠隔壁三個月的房錢。」','替家屬申請覆核，讓他自己出庭。','照陣亡名冊銷戶，將遺餉送入救濟箱。','crown','church','老婦寄來庭期，還邀你吃飯。','門板上釘了封條。隔壁的房東替他留了門。'],
 elf:['精靈','灰精靈譯社','library','一封寫了六十年的信','譯者每隔十年才刻一個字。最後一筆落下時，收信人的孫女正來申請焚信。「祖父不想讓人讀到他的乳名。」','交還譯社，請他們當面譯給家屬。','交給教廷，依遺囑焚毀原件。','moon','church','譯者在回信上刻了第一筆。','紙灰裡有半個沒燒完的名字。'],
 demon:['魔族','角魔渡戶','gate','角上的紅線','角魔婦人把紅線從斷角上解下來。城門衛兵說那是北軍的記號。她說，線的另一頭拴著一個在人群裡走丟的孩子。','接好紅線，帶她去找北境接應人。','收走紅線，交給王國查驗來歷。','north','crown','兩根角抵在一起，紅線終於垂了下來。','城門掛起相同的紅線，等另一端的人自己找來。'],
 dwarf:['矮人','銅砧工坊','guild','第七枚鉚釘','老矮人拆開軍靴，指著內側的記號。「這孩子死了三年。軍需處還在用他的名字驗貨。」','讓工坊留存樣靴，請公會追查貨源。','交還軍需處，領取封存費。','guild','crown','工坊寄來一枚刻著真名的鉚釘。','下一批靴子抹掉了所有工匠的名字。'],
 beast:['獸人','狼族車隊','yard','項圈的價錢','狼族車伕把一枚銅圈砸在桌上。巡官要他出示贖身證。「我生來就是自由民。給我開一張，倒成了我真的有過主人。」','請車隊作證，在戶籍寫下自由出生。','替他付清名義上的贖金，讓商隊先走。','crown','guild','車隊捎來一張蓋了王印的出生證。','車隊順利過關。銅圈被掛回了櫃檯。'],
 gob:['哥布林','石橋拾荒戶','gate','不見的門牌','小工匠把兩百枚門牌串成一條項鍊。昨夜巡隊拆了橋下的門。今晚若有人死去，還知道該去哪裡敲門嗎？','替他把門牌釘回石墩。','把門牌上繳，供巡隊清點住戶。','north','crown','石墩背面多了一張去禮拜堂的圖。','巡隊沿著門牌挨家點名。'],
 dragon:['龍族','赤鱗旅舍','inn','三百年的房錢','店主從衣袖抖落幾片龍鱗。帳上最後一位欠客是早已亡國的國王。「他說明天付。你們人類的明天是多久？」','替她向公會續登債權。','替王室買斷帳頁，註銷舊債。','guild','crown','她在帳上把你的名字寫進客人那一欄。','旅舍把國王那間房重新租了出去。'],
 fae:['妖精','檐下妖精','inn','雨中的下午','一隻妖精穿著用糖紙摺的小裙子，數出一百枚銀格羅申。「我想買你小時候的一個下午。你母親也記得，那就還有一份。」','賣給她那個下雨的下午。','扣下糖紙，請神官解除記憶契約。','moon','church','糖紙上畫著兩個人共撐一把傘。你認不出其中任何一人。','妖精退回檐下，把雨聲一顆顆裝回布袋。'],
 giant:['巨人','觀星石匠','library','比王國更老的傷口','巨人的指尖從天窗伸進來，停在一條被當成國境的石縫上。「那是我摔倒時磕的。那年還沒有人替土地取名字。」','替石匠錄下他的證詞。','交還王室測繪官，沿用舊界。','moon','crown','地圖上第一次寫了畫圖人的年齡。','石匠收走了借給學者的星盤。'],
 sea:['海族','潮汐街船戶','market','沉船底下的家','鮫人的索賠書泡得皺巴巴的。沉船壓垮了她的屋頂。打撈人說，水深六十尺的地方不會有街道。','讓公會先賠房屋，再准打撈。','先打撈王國的冬糧。','guild','crown','一條水下街道被添進了索賠簿。','冬糧運上岸時，網裡還掛著半扇窗。'],
 blood:['血族','緋月契約所','market','空腹的簽名','年輕血族指著一份供血契約。供血人三天沒吃飯，正盯著簽約才給的麵包。「他明早後悔怎麼辦？」','請施濟所先供餐，明日再簽。','依照商契當場見證，讓雙方取酬。','church','guild','明早，供血人把價錢翻了一倍。','麵包吃完時，供血人問起了解約的價錢。'],
 dead:['亡者','歸還者互助會','temple','父親的請柬','精靈父親用絲帶綁住鬆脫的下顎。「女兒明天出嫁。神官說死人不能當證婚人。那我坐親友席行嗎？」','請修女在親友席添一把椅子。','將歸還者的行蹤報給巡隊。','church','crown','婚宴散了。那把椅子上留著一枝白花。','巡隊送去一張代為宣讀的賀詞。'],
 made:['人造生命','陶心抄寫房','guild','第九次辭職','陶土少女的手指已經磨平。每當她遞出辭呈，主人就換掉她記得那件事的部分。這次她把辭呈刻在背上。','把她的辭呈寄往北境庇護站。','把刻字拓下來，交給製作者研究。','north','moon','庇護站的回信裡，她第一次用了左手。','新送到的抄寫員有一雙完好的手。']
};
const faces={
 lily:['無名女子','身分未明','夢裡的海','她也有拒絕回答的自由。'],
 elin:['艾莉諾','聖騎士','騎士駐地 · 前兩日','她要把一整隊人活著帶回家。'],
 philo:['菲洛','精靈學者','首日古籍館 · 次日酒館','她願意交換祕密，也會追究署名。'],
 vera:['薇拉','情報販子','渡鴉酒館','她只把第二杯酒當作約定。'],
 lucien:['路西恩','神官','大教堂','他不相信每句私禱都該交給教廷。'],
 clerk:['公會書記','公會職員','冒險公會','他需要一份經得起查驗的報告。'],
 merchant:['畫商','來歷不詳','橋頭市集 · 暮色起至第三日白晝','那幅肖像畫的是尚未到來的一天。'],
 brother:['橋下的弟弟','哥布林','西城門 · 先到教堂取湯','他餓著肚子，還記得給哥哥留一半。'],
 goblin:['守鐘人','哥布林','西郊禮拜堂','他在等一個曾經送湯給他的人。']
};

const visits={
 elin:['yard','一張空白的傷亡表','她正在表上寫自己的名字。「他們說這樣不吉利。可真出了事，誰敢把隊長算進傷亡？」','在下方簽名，答應替她作證。','把表呈給軍官，要求更換指揮。','crown','她把筆一轉。「那就由你來叫我停手。」','她掰斷了那支筆。「下次要告我，當著我的面。」'],
 philo:['library','被擦掉的署名','「我活得夠久，能親眼看著自己的文章成為古代佚名文獻。」她遞來一塊橡皮。「這一頁呢？」','補上菲洛的名字，將副本寄還譯社。','刪去署名，拿去換學會的推薦信。','moon','她把回音的讀法寫在你手心。「這個可以不署名。」','她寄來一頁空白的紙，末尾倒是簽了全名。'],
 vera:['inn','第二杯酒','你回來時，她的杯底還溫著。「今晚我放假。隔桌在談西郊的密道，你可以過去。或者，坐下。」','坐到打烊，讓她挑今晚的酒。','記下她的線人，賣給公會。','guild','她在你袖口縫了一張小路圖。「別讓我白等第三杯。」','她從帳本上割走了寫著你名字的那一角。'],
 lucien:['temple','沒有封蠟的私禱','「那篇禱文末尾有兩個字，你讀過嗎？是『別來』。」他把手掌按在紙上。「他們打算把它改成『降臨』。」','替他保管原文，拒絕交給聖座。','交出私人禱文，接受聖座的推薦。','church','神官在你掌心畫了一個止戰的手勢。','神官依舊為你祝福。他把剩下的信鎖了起來。']
};
const ties={elin:'human',philo:'elf',vera:'dragon',lucien:'dead'};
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
 const offer=(to,text,hint)=>out.push({to,text,hint,cost:1});
 for(const id of available(s,k))offer('visit_'+id,faces[id][0]+' · '+visits[id][1],'再訪 · '+(w.bonds[id].trust<1?'仍有戒心，需社群引介':'私下談談'));
 for(const [id,h] of Object.entries(houses))if(h[1]===k&&eligible(w,id))offer('post_'+id,'受任 · '+h[2],h[3]);
 for(const [id,r] of Object.entries(streets))if(r[2]===k&&!w.cases[id]&&short337(s))offer('case_'+id,r[3],r[0]+' · '+r[1]);
 return out;
}
const back={text:'先告辭，回到地圖。',free:true,to:'hub'};
const decide=(text,effect,hint,other={})=>({text,effect,hint,time:1,to:'hub',...other});
function threadScene(s){
 const [type,id]=s.node.split('_');
 if(type==='witness'){
  const w=weave(s);
  return {title:'王都・證人席',speaker:'公會書記',cast:['hero','clerk'],art:'guild',text:'「請一戶人家按手印就好。每個來作保的人，往後都要跟你一起承擔這份證詞。」',choices:[
   ...Object.keys(w.cases).filter(k=>value(w.locals,k)>=2).map(k=>({text:'請'+streets[k][1]+'作保。',to:'after',flags:{referral:k,sealed:true},gold:12,h:{rep:3,eth:3},hint:houses[streets[k][7]][0]+'聲望 +1 · 社群人情 −1'})),
   {text:'收回證詞，重新填寫。',free:true,to:'return'}]};
 }
 if(!['case','visit','post'].includes(type))return;
 const w=weave(s),site=s.place,art=site==='temple'?'chapel':['inn','market'].includes(site)?'inn':'guild';
 const make=(title,speaker,text,choices,actor)=>({title:'王都・'+title,speaker,text,choices:[...choices,back],art,cast:actor?['hero',actor]:['hero']});
 if(type==='case'){
  const [race,community,,title,story,a,b,x,y]=streets[id];
  const extra=id==='fae'?{gold:money338.rain,flags:{soldRain:true}}:{};
  return make(title,community+' · '+race,story,[
   decide(a,{local:[id,1]},houses[x][0]+'推薦'+(id==='fae'?' · +100 G，永遠失去這段記憶':''),extra),
   decide(b,{local:[id,-1]},houses[y][0]+'酬金 · +5 G',{gold:5})]);
 }
 if(type==='post'){
  const [name,,job,benefit,task,dispute]=houses[id];
  return make(job,name,dispute+'\n「'+task+'。願意接下這份差事，就把你的名字寫在這裡。」\n'+benefit+'。聲望跌至負值時暫停授權。',[
   decide('簽署委任狀，領取印信。',{post:id},'可兼任 · '+job,{discover:job+'印信'})]);
 }
 const [,title,story,a,b,x,yes,no]=visits[id],friend=ties[id],ok=w.bonds[id].trust>=1||value(w.locals,friend)>0;
 const why=ok?story:'對方沒有讓你坐下。'+streets[friend][1]+'的人若肯替你引介，或許還有轉圜的餘地。';
 const paths=[];
 if(ok)paths.push(decide(a,{visit:[id,1]},['見證停兵','辨認回音','取得小路圖','止戰手勢'][Object.keys(visits).indexOf(id)],id==='vera'?{flags:{shortcut:true}}:{}));
 paths.push(decide(b,{visit:[id,-1]},houses[x][0]+'推薦 · +6 G，損害私交',{gold:6}));
 return make(title,faces[id][0],ok?why:why+'\n你依然可以透過門外等候的官員告發對方。',paths,id);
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
 if(f.keptBell&&!f.promise)bond('lily',-1,0,1,'你將鐘帶回了夢裡。');

 if(node==='dream1'||node==='dream2')bond('lily',0,c.trait==='faith'||c.trait==='boundary'?1:0,c.trait==='hunger'?1:0,c.text);
 for(const [id,n] of Object.entries(c.rel||{}))bond(id,Math.sign(n),Math.max(0,n),n<0?2:0,c.text);
 if(f.confidant)bond(f.confidant,1,1,-1,'你把那個冬天的事說了出來。');
 if(f.registered){rep('guild',1);bond('clerk',1,0,0,'接下西郊委託。')}
 if(f.worked||f.writ){rep('guild',1);bond('clerk',1,1,0,c.text)}
 if(f.truce){rep('crown',2);local('human',1)}
 if(f.archive){rep('moon',1);local('elf',1)}
 if(f.copy){rep('moon',1);rep('church',-1)}
 if(f.soup)rep('church',1);
 if(f.delivered){rep('church',1);local('gob',2);bond('brother',2,2,0,'你送來熱湯，他交出木匙。')}
 if(node==='merchant')bond('merchant',f.portrait?2:0,1,s.flags.portraitExamined?2:0,c.text);
 if(f.referral){
  const k=f.referral,r=streets[k];local(k,-1);rep(r[7],1);
  log('case_'+k,r[1]+'替你擔保，'+houses[r[7]][0]+'收下證詞。');
 }
 if(f.dreamSide)bond('lily',f.dreamCup?1:0,1,f.dreamFace?1:0,c.text);
 if(e.local){
  const [id,n]=e.local,r=streets[id];w.cases[id]=n;local(id,2*n);
  rep(r[n>0?7:8],2);rep(r[n>0?8:7],-1);
  log('case_'+id,(n>0?r[5]:r[6])+'　'+houses[r[n>0?7:8]][0]+' +2 ／ '+houses[r[n>0?8:7]][0]+' −1');
 }
 if(e.visit){
  const [id,n]=e.visit;w.visits[id]=n;
  bond(id,3*n,n>0?2:-1,n>0?-1:4,visits[id][n>0?6:7]);
  bump(s.relation,id,3*n);rep(visits[id][5],n>0?-1:2);local(ties[id],n);
 }
 if(e.post){w.posts[e.post]=true;log('post_'+e.post,'受任為'+houses[e.post][2]+'。')}
 if(s.node==='battle'&&!c.trial&&!c.ink&&!c.settle)bond('goblin',-2,0,3,'你們曾經兵刃相見。');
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
  if(w.visits.elin===1)bond('elin',f.concealed?-3:1,0,f.concealed?3:0,f.concealed?'你簽過名，最後卻不肯作證。':'報告裡留有你承諾的證詞。');
 }
 if(node==='refuge')bond('brother',1,1,0,'你在橋下見到兄弟兩人。');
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
 const permit=id=>licensed(w,id);
 if(n==='hub')return sc;

 if(n==='altar'&&value(w.locals,'gob')<0)for(const c of sc.choices)if(c.roll)c.roll={...c.roll,dc:c.roll.dc+2};
 if(n==='merchant'&&value(w.locals,'sea')>=2){
  const offer=sc.choices.find(c=>c.gold===-9);
  if(offer){offer.gold=-6;offer.text='報上潮汐街的門牌，以熟客價買畫。';sc.text+='\n「船戶替你付過三枚了。」'}
 }
 if(n==='orders'&&v.elin<0)sc.text='「你上回要人撤換我。這次帶了什麼？」她把公文接過去。\n'+sc.text;



 if(n==='altar'&&v.lucien<0)sc.choices=sc.choices.filter(c=>!c.text.includes('私人祈禱文'));
 if(n==='road'&&v.lucien<0)sc.choices=sc.choices.filter(c=>!c.flags?.prayed);

 if(n==='return'){
  const willing=Object.keys(w.cases).filter(k=>value(w.locals,k)>=2);
  if(willing.length) add('請街坊作保，讓證人自己決定公開哪些事。','witness',{}, {hint:'選擇一位擔保人 · 12 G'});
 }
 if(n==='cordon'&&(permit('crown')||v.elin>0))add(permit('crown')?'出示隨軍印信，叫弓手撤離。':'叫出艾莉諾的名字，提醒她傷亡表上的簽名。','road',{stoodDown:true},{rel:{elin:1}});
 if(n==='road'&&(permit('moon')||v.philo>0))add('讀出回音的間隔，找到後窗。','side',{decoded:true});
 if(n==='breach'&&(permit('church')||v.lucien>0))add('打出救護手勢，請兩邊先止血。','bargain',{medic:true});
 if(n==='silence'&&(permit('north')||w.cases.gob>0))add(permit('north')?'請北境接應人帶路。':'照石墩背面的路圖尋人。','refuge',{rescued:true},{discover:'橋下的倖存者'});
 if(n==='altar'&&value(w.locals,'gob')>=2&&!f.delivered)add('照橋下的規矩，先敲門，再報上自己的姓名。','bargain',{neighbor:true});
 if(n==='altar'&&value(w.locals,'gob')<0)sc.text+='\n「橋下有人提醒過我，小心你。」他把鐘收進衣領。';
 if(n==='bargain'&&f.neighbor)sc.text='「原來替我們釘門牌的人就是你。」\n'+sc.text;
 if(n==='return'){
  if(permit('guild'))add('用稽核員印信封存證詞，另領津貼。','after',{sealed:true,audited:true},{gold:18,h:{eth:4,rep:2},hint:'共 18 G'});
  if(v.elin>0)sc.text+='\n傷亡表上還有你的簽名。如果只說事情已經結束，艾莉諾就等不到你的證詞。';
 }
 if(n==='after'){
  night336(s,sc);
  if(v.vera>0&&sc.speaker==='薇拉')sc.text=sc.text.replace('還欠我一杯','才請過我一杯');
  if(f.referral)sc.text='公會的傳票有了第二個收件人。'+streets[f.referral][1]+'的人在門外向你點點頭。\n'+sc.text;
  const letters=Object.keys(w.cases).map(id=>streets[id][w.cases[id]>0?9:10]);
  for(const id in v)if(v[id]<0)letters.push(visits[id][7]);
  if(letters.length)sc.text+='\n酒保推來一疊便條。\n'+letters.join('\n');
  for(const id in v)if(!cut336(s,id)&&v[id]>0&&w.bonds[id].trust>=2&&w.bonds[id].warm>=2&&w.bonds[id].guard<3){
   const label=id==='philo'&&s.actions>=4&&!s.life?.team.includes('philo')?'給菲洛回信':'找'+faces[id][0]+'談談';
   add(label+'，告訴對方那個冬天的事。','lastDream',{confidant:id},{rel:{[id]:1},hint:'只剩一晚 · 選一人傾訴'});
  }
 }
 if(n==='lastDream'&&(!f.pact||f.keptBell||f.pactAnswer350)){
  if(w.bonds.lily.guard>=2)sc.text+='\n她將椅子往後移。「今天我不想讓你坐得那麼近。」';
  if(w.bonds.lily.guard>=2)sc.choices=sc.choices.filter(c=>c.ending!=='空座之邀');
  if(f.confidant)sc.text=({elin:'艾莉諾解下佩劍。「這回我只聽，不作證。」',philo:'菲洛收到的第一份私人夢境紀錄，末尾寫著「請別發表」。',lucien:'路西恩將告解室的門打開。「趁還沒進去，我可以用朋友的身分聽。」',vera:'薇拉把店門鎖了，翻過沙漏，然後把它橫放。'})[f.confidant]+'\n'+sc.text+'\n「你跟'+faces[f.confidant][0]+'說的時候，也說那是你最幸福的冬天嗎？」';
  sc.text+=f.soldRain?'\n她問起你母親撐傘的樣子。你張開嘴，卻只嚐到糖紙的甜味。':'\n她問起你母親撐傘的樣子。你記得那天下午，母親把傘全斜向了你。';
  if(!f.soldRain&&w.bonds.lily.guard<2)add('把那個下雨的下午說給她聽。','end',{sharedRain:true},{ending:'空座之邀',rel:{lily:1},trait:'connection'});
 }
 if(n==='end'&&f.sharedRain)sc.text+='\n床前有兩行濕腳印，捱得很近，像是共用一把傘。';
 return sc;
}
function watchwords(s){
 const w=weave(s),m=w.log.at(-1);
 if(!m)return '城裡的人會記得你的選擇。';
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
const hours=['第一日・白晝','第一日・暮色','第二日・白晝','第二日・暮色','第三日・白晝','第三日・暮色','第三日・入夜'];
const lastWatch=hours.length-1;
const windows={library:2,orders:4,merchant:5,gate:lastWatch};
const canDream=s=>hasPrayer335(s)||s.flags.archive||s.hidden.fai>=R337.gates.loft;
const canTrade=s=>s.life?.work.tip||s.flags.marketTip337||s.hidden.des>=R337.gates.merchant||s.flags.archive||s.flags.veraMet;
const trustedByElin=s=>s.relation.elin>=2||s.flags.order_forgery||s.flags.writ||hasPrayer335(s)||s.flags.copy;

function agenda(s){
 const f=s.flags,a=s.actions,atInn=a>=windows.library;
 const rows=[];
 function add(id,title,place,until,done,detail,miss,steps=1,ready=true){
  const remaining=until-a;
  const state=done?'完成':remaining<steps?'錯過':f.departure?'離城':!ready?'待機':remaining===steps?'限時':'可行動';
  rows.push({id,title,place,until,state,detail:state==='錯過'?miss:detail});
 }
 add('book','古籍館的末頁','library',windows.library,f.copy,
  f.copy?'袖口裡藏著豁免令。':f.archive?'趁封館前找菲洛拓印末頁。':'先研究古籍，再拓印末頁。共需兩個時段。',
  a<2?'時間只夠研究古籍，來不及拓印。':'館門已封，末頁被教會帶走。',f.archive?1:2);
 add('philo','鐘與眼的符號',atInn?'inn':'library',windows.orders,f.philoMet,
  f.philoMet?'已記下菲洛畫的符號。':atInn?'菲洛藏在酒館樓上，第三日離城。':'菲洛在古籍館。封館後去酒館找她。','菲洛已離城。可到館門拓下暗紋。');
 add('truce','暫緩討伐','yard',windows.orders,f.truce,
  f.truce?'艾莉諾會守在橋頭。':!f.elinMet?'先拜訪艾莉諾，再請她暫緩出兵。':trustedByElin(s)?'已有足夠的信任或證據。':'可嘗試說服，底稿、豁免令拓印或持有的私禱可免檢定。',
  a<4?'來不及分兩次拜訪，仍可搶先出城。':'騎士已出兵，無法在城內停兵。',f.elinMet?1:2);
 add('merchant','肖像畫商','market',windows.merchant,f.merchantMet,
  f.merchantMet?'攤位只剩空畫框。':a<1?'第一日暮色抵達橋頭。':canTrade(s)?'第三日暮色收攤，可調查或購買。':'向薇拉或菲洛打聽畫商的去處。',
  a<5?'來不及打聽攤位了。':'畫商已經收攤。',a>=1&&!canTrade(s)?2:1,a>=1&&canTrade(s));
 add('soup','石橋下的晚餐',f.soup?'gate':'temple',windows.gate,f.delivered,
  f.delivered?'孩子留下一柄刻了鐘的木匙。':f.soup?'去西城門，把熱湯送到橋下。':'施粥棚缺人，還得留時間送一趟湯。',
  f.soup?'湯已涼了，沒能趕在關門前交給孩子。':'已來不及幫工再送湯。',f.soup?1:2);
 if(canDream(s)||f.dreamSide)add('dream','閣樓的夢','inn',windows.gate,f.dreamSide,
  f.dreamSide?'海上那張桌子，有兩只杯子。':'暮色時，酒館閣樓有一間空房。','你沒有再回到那場夢裡。',1,a%2===1);
 return rows;
}

// Show consequences before the first commitment, including lost prerequisites.
function warnings(s){
 const a=s.actions,f=s.flags;
 if(a>=lastWatch||f.departure||!f.registered)return [];
 const lines=[];
 if(a===0&&!f.archive)lines.push('想拓印末頁，得先趁白晝去古籍館。');
 if(a===1)lines.push('下一時段封館，菲洛轉往酒館。');
 if(a===2&&!f.elinMet)lines.push('想暫緩討伐，這一刻得先拜訪艾莉諾。');
 if(a===3){
  if(!s.quill?.done?.vow&&bookData.events.some(e=>e.id==='vow'))lines.push('大教堂借夢的信封，只等到這個暮色。');
  if(!f.truce)lines.push(f.elinMet?'這是請艾莉諾停兵的最後機會。':'下一時段騎士就會包圍禮拜堂。');
  if(!f.philoMet)lines.push('菲洛即將離城。');
 }
 if(a===3&&!f.merchantMet&&!canTrade(s))lines.push('要趕上畫商，得先找薇拉或菲洛。');
 if(a===4&&!f.soup)lines.push('現在到教堂幫工，還來得及送湯。');
 if(a===4&&!f.merchantMet&&canTrade(s))lines.push('畫商即將收攤。');
 if(a===5){
  lines.push(f.truce?'最後一個時段。騎士會遵守約定。':'再做一件事，騎士就會破門。現在出發仍來得及。');
  if(f.soup&&!f.delivered)lines.push('送湯的最後機會。');
  if(canDream(s)&&!f.dreamSide)lines.push('今晚還能在閣樓入夢。');
 }
 return lines;
}

function eventChanges(before,after){
 if(!before.flags.registered||before.flags.departure)return [];
 if(after.flags.departure){
  const left=agenda(before).filter(e=>!['完成','錯過'].includes(e.state)).map(e=>e.title);
  return left.length?[{at:after.actions,message:'離城時尚未完成 · '+left.join('、')}]:[];
 }
 const prior=new Map(agenda(before).map(e=>[e.id,e.state]));
 return agenda(after).filter(e=>prior.get(e.id)!==e.state&&['完成','錯過'].includes(e.state))
  .map(e=>({at:after.actions,message:e.title+' · '+e.state+'。'+e.detail}));
}



// World time is measured only in completed preparations. Looking around is free.

const places={
 guild:['冒險公會',46,46,'羽毛筆刮著紙。有人在懸賞單背後，寫下了另一個價錢。'],
 yard:['騎士駐地',23,21,'練習用的木劍一柄柄倒插在沙桶裡，像是給小孩子立的墓碑。'],
 library:['古籍館',54,17,'窗子太高，光只照得到書架上沒人借的那一排。'],
 temple:['大教堂',82,28,'有人把所有蠟燭剪成一樣高。最矮的那根仍在燃燒。'],
 inn:['渡鴉酒館',30,78,'吧檯上有半杯酒。每個人都說是別人留下的。'],
 market:['橋頭市集',72,75,'一列小攤沿河堤擺開。攤主用壓畫的石頭替客人秤鹽。'],
 gate:['西城門',13,51,'門洞裡的風帶著冷香。西郊的路上，車轍裡積了一層薄霜。']
};
function syncClock(s){
 s.actions=Number.isInteger(s.actions)?Math.min(windows.gate,Math.max(0,s.actions)):0;
 s.day=Math.min(3,1+Math.floor(s.actions/2)); s.slot=s.actions===6?2:s.actions%2;
 if(!Object.hasOwn(places,s.place)) s.place='guild';
 if(s.node==='hub'&&s.actions===6)s.place='gate';
 if(!Array.isArray(s.news))s.news=[];
 if(s.node==='hub'&&!s.news.length)addNews(s,headlines(s));
 return s;
}
function patrol(s){
 if(s.flags.truce)return 'hold';
 return s.actions<4?'early':s.actions<6?'siege':'late';
}
const situations={
 early:'騎士尚未動身。你能先抵達禮拜堂。',
 hold:'艾莉諾守約，騎士團會在橋邊等你回來。',
 siege:'騎士已包圍正門。趕在入夜前出發，仍能介入。',
 late:'鐘聲停了。騎士已破門，去看看他們留下了什麼。'
};
function headlines(s){
 const a=s.actions,f=s.flags;
 return [
 '西郊的鐘樓已塌了十年。公會限你第三日入夜前動身。',
 '橋頭來了一個賣畫的。城防隊挨家詢問，昨夜誰聽見了鐘。',
 f.copy?'教會封了古籍館。菲洛把最後一頁的拓印縫在你的袖口。':f.archive?'古籍館大門上了封條。幸好你已記下鐘與眼的符號。':'教會查封古籍館。有人看見菲洛帶著一袋書，往酒館去了。',
 f.truce?'一張印著騎士團火漆的字條送到。調查期間，無人可以破門。':'馬廄已經清空。明早，艾莉諾將率領騎士團出發。',
 f.truce?'橋頭多了兩頂帳篷。艾莉諾把劍留在鞘裡。':'艾莉諾已率隊包圍禮拜堂。她給了裡面的人一個白晝。',
 f.truce?'教堂敲響晚禱鐘。橋頭的騎士點起火把，仍然沒有過橋。':'西郊亮起了火把。現在就走還能趕上，做完下一件事，騎士就會破門。',
 f.truce?'夜色越過河岸。橋頭留著一匹備好的馬，在等你。':'一支折斷的短杖隨騎士的馬車回城。西郊一片寂靜。'
 ][a];
}
function addNews(s,message){
 s.news.push({at:s.actions,message});
}
const go=(text,to,extra={})=>({text,to,...extra});
const scene=(title,text,choices,art='guild',person)=>({title:'王都・'+title,text,choices,art,cast:person?['hero',person]:['hero'],speaker:'敘事'});
const finish=(text,extra={})=>go(text,'hub',{time:1,...extra});
const leave=go('暫不決定，回到地圖。','hub',{free:true});
function district(s,key){
 const f=s.flags,a=s.actions,opts=[];
 const visit=(text,to,hint)=>opts.push(go(text,to,{cost:1,hint}));
 let note='';
 if(a===6)return {opts,note:'城門即將落閂。只能前往西郊。'};
 switch(key){
 case 'guild':
   visit('訓練或休整','train','查看各項訓練後再決定');
   if(!f.writ&&a<windows.orders)visit('查閱討伐令的底稿','writ','取得能約束騎士的證據');
   if(!f.worked)visit('替書記謄寫失物簿','copyJob','工錢 5 G，可能發現線索');
   break;
 case 'yard':
   if(a>=windows.orders)note=f.truce?'騎士在橋頭待命。':'騎士團已前往西郊。';
   else if(!f.elinMet&&a<3)visit('拜訪艾莉諾','elin','談談西郊，取得她的信任');
   else if(!f.elinMet)note='集合號已經響了。現在趕不及初訪。';
   else if(!f.truce)visit('請艾莉諾暫緩討伐','orders','信任、底稿、豁免令拓印或持有的私禱可免檢定');
   else note='艾莉諾已承諾等候你的報告。';
   if(!f.spar)visit('借用靶場練習','spar','可選擇鍛鍊力量或敏捷');
   break;
 case 'library':
   if(a>=windows.library)note=s.life?.team.includes('philo')?'館門已封。菲洛在你身旁。':f.philoMet?'館門已封。窗上留著一道指印。':a<4?'封條還沒乾。菲洛暫避渡鴉酒館。':'教會已收走禁書。菲洛離城了。';
   else if(!f.philoMet)visit('找菲洛研究古籍','philo','取得鐘與眼的符號');
   else if(!f.copy)visit('搶救未裝訂的末頁','folio','封館前限定，可取得停兵證據');
   if(a>=windows.library&&!f.rubbing&&!f.archive)visit('拓下封條上的暗紋','rubbing','另尋辨認守鐘人的線索');
   break;
 case 'temple':
   if(!f.lucienMet&&siteOf(s,'lucien')===key)visit('向路西恩請教','lucien','尋找無名聖女的禱文');
   if(!f.soup&&a<=windows.gate-2)visit('到施粥棚幫工','kitchen','一份送往城外的晚餐');
   break;
 case 'market':
   if(f.merchantMet)note='那個攤位只剩一塊空畫框。';
   else if(a===0)note='畫商將在暮色抵達。';
   else if(a>=windows.merchant)note='畫商已離城。';
   else if(canTrade(s))visit('翻看畫商的貨物','merchant','肖像售價 9 G，也可只調查');
   else note='沒有人願意指路。試試找薇拉或菲洛。';
   if(!f.courier)visit('替車夫送一趟貨','courier','工錢 4 G，或打聽運貨路線');
   break;
 case 'inn':
   if(!f.veraMet&&siteOf(s,'vera')===key)visit('與薇拉喝一杯','vera','打聽捷徑或買下銅幣');
   if(a>=windows.library&&a<windows.orders&&!f.philoMet)visit('找躲在樓上的菲洛','philo','她只待到第三日白晝');
   if(!f.dreamSide&&a%2&&canDream(s))visit('在閣樓入夢','dreamSide','恢復生命與技能資源');
   if(!f.dreamSide&&(!canDream(s)||a%2===0))note=a%2?'入夢需要禱文、古籍符號或深厚的信仰。':'暮色時，閣樓的房間才會空出來。';
   break;
 case 'gate':
   if(!f.scout)visit('沿排水渠探路','scout','找到避開正門的入口');
   if(f.soup&&!f.delivered)visit('送湯到城外的石橋','deliver','把湯交給在橋下等候的人');
   note=situations[patrol(s)];break;
 }
 if(key==='market'&&!f.veraMet&&siteOf(s,'vera')===key)visit('在攤位旁找薇拉','vera','她正在盯梢畫商');
 if(key==='gate'&&!f.lucienMet&&siteOf(s,'lucien')===key)visit('在橋下找路西恩','lucien','他正在為傷者換藥');
 opts.push(...lifeJobs(s,key),...leads(s,key));
 if(key==='yard'&&!f.drill)visit('實戰演練・發條劍偶','drill','練習破架 · 結束後回滿 HP、SP');
 if(key==='market'&&!f.ferry&&short337(s))visit('碼頭委託・第七趟渡船','ferry','報酬 6 G · 可交涉');
 return {opts,note:note||(!opts.length?'今天暫時沒有別的事了。':'')};
}
function cityScenes(s){
 const a=s.actions,f=s.flags,place=s.place||'guild',d=district(s,place),p=patrol(s);
 const trusted=trustedByElin(s);
 const direct=f.truce||p==='early';
 const bargainRoll={stat:'cha',skill:'說服',dc:12,success:'accepted',fail:'refused'};
 const news=f.delivered?'橋下那個孩子的碗洗乾淨了，碗底壓著一根黑羽毛。':'';
 const scenes={
 hub:scene(places[place][0],places[place][3],[
 ...d.opts,...(a<6?[go('休息到下一時段','pause',{hint:'恢復 HP 與 SP',cost:1})]:[]),
 go('出發前往西郊','depart',{hint:'確認後離開王都',free:true})]),
 pause:scene('檐下',headlines(s)+'\n一旦歇下來，再起身就是'+hours[a+1]+'了。',[
 finish('讓這段時間過去。',{rest:true}),leave],'inn'),
 writ:scene('紅筆批示','有兩份命令。謄清的那份寫著「討伐」。底稿上，王室法官寫的是「查明鐘聲來源，保全證人」。\n書記看著窗外。「我每天下午都會忘記鎖這個抽屜。」',[
 finish('抄下原文，請書記見證。',{flags:{writ:true},discover:'附有簽押的底稿',h:{pol:3},trait:'power'}),leave],'guild','clerk'),
 copyJob:scene('失物簿','有七個人來找同一口鐘。最後一個人的筆跡小得要命。\n「他說他沒丟鐘。他丟了一個聽他敲鐘的人。」',[
 finish('照原文謄寫，領取 5 G 和烏賊墨。',{flags:{worked:true},gold:5,discover:'第七名失主',h:{eth:2}}),leave],'guild','clerk'),
 orders:scene('出兵以前','艾莉諾把一柄窄刃劍平放在膝上，逐寸擦亮。\n「妳在等誰下令？」\n「我在等你給我一個可以不下令的理由。」'+(trusted?'\n你已經有足以讓她聽下去的東西。':'\n空口說服她得靠些運氣。有討伐令底稿或豁免令拓印就好了。'),[
 trusted?finish(f.writ?'「命令要妳保全證人。」出示底稿。':hasPrayer335(s)?'出示私禱原件，請她等你調查。':f.copy?'出示豁免令拓印，請她等你調查。':'「妳說過，得把自己的命也算進去。」',{flags:{truce:true},rel:{elin:1},discover:'橋頭的約定',trait:'connection'}):
 go('「就給我一個晚上。我自己進去。」','accepted',{roll:bargainRoll}),leave],'guild','elin'),
 accepted:scene('橋頭的約定','「我會把人留在橋上。」她終於抬起頭。「這句話，你最好也記得。」',[finish('與她立約。',{flags:{truce:true},rel:{elin:1},discover:'橋頭的約定'})],'guild','elin'),
 refused:scene('擦亮的劍','「換成你，會拿一隊人的性命賭這句話嗎？」她把布摺好。「找點證據來。或者，走得比我們快些。」',[finish('記下出兵的時辰。',{h:{pol:1}})],'guild','elin'),
 spar:scene('稻草人','木樁上有幾千道劍痕。你忽然很想試試，能不能把劍刺進別人留下的那一道。',[
 finish('反覆刺向同一處。力量 +1，習得劍術。',{flags:{spar:true},attr:{str:1},skill:'劍術'}),
 finish('繞開吊起的沙袋。敏捷 +1，習得潛行。',{flags:{spar:true},attr:{dex:1},skill:'潛行'}),leave]),
 folio:scene('倒印','書頁背面印著一行反字。菲洛舉起鏡子，念給你聽。\n「守鐘者，依王約免受刀兵。」她眨眨眼。「幸好沒人記得廢掉三百年前的法律。」',[
 finish('把拓印藏進袖口。',{flags:{copy:true},discover:'守鐘者的豁免令',h:{pol:4},trait:'power'}),leave],'guild','philo'),
 rubbing:scene('門上之眼','封蠟上是一隻閉起的眼。你隔著紙擦過它，煤灰裡浮出一枚小鐘。',[
 finish('帶走拓片。',{flags:{rubbing:true},discover:'封蠟上的鐘與眼',attr:{wis:1}}),leave]),
 kitchen:scene('多出的一碗','鍋裡還有一碗湯。廚娘遞給你一只有蓋的罐子。\n「西門外那座石橋。要是那孩子不肯出來，擱在橋洞底下就好。」',[
 finish('領一塊黑麥麵包，接下送湯的差事。',{flags:{soup:true},h:{rel:2},trait:'connection',discover:'送往西門的湯罐'}),leave],'chapel'),
 deliver:scene('石橋下','一隻綠色的小手接走了罐子。片刻後，從橋洞裡遞回一柄木匙，柄上刻著一口鐘。\n「我哥哥也餓。你見了他，記得說湯是熱的。」',[
 finish('收好木匙。',{flags:{delivered:true},h:{eth:3},trait:'boundary',discover:'弟弟的木匙'}),leave],'inn'),
 courier:scene('最後一車','車夫拍了拍身旁的空位。「搬完這幾箱鹽，我就繞西牆回家。你要拿工錢，還是想知道我怎麼省下那筆過路費？」',[
 finish('搬鹽，領取 4 G 和一袋粗海鹽。',{gold:4,flags:{courier:true}}),
 finish('跟車認路，收下一袋粗海鹽。',{flags:{courier:true,shortcut:true},discover:'鹽車的小路'}),leave],'inn'),
 scout:scene('水下的石階','你脫掉靴子涉水而行。出口正對著禮拜堂後窗。有人在窗下墊了一塊矮石頭，方便個子不高的傢伙翻進去。',[
 finish('把這條路畫在袖口。',{flags:{scout:true,shortcut:true},skill:'生存',discover:'西牆的排水渠'}),leave],'chapel'),
 depart:scene('城門最後一盞燈',situations[p]+'\n'+(a<6?'還有 '+(6-a)+' 個時段。一旦出城，便不再回城籌備。':'夜哨已響。門衛為你留了一道縫。')+(f.soup&&!f.delivered?'\n手裡的湯罐還沒送到橋下。':''),[
 go('穿過城門，前往禮拜堂。',direct?'road':p==='siege'?'cordon':'silence',{flags:{departure:p}}),
 go('留在城內，查看地圖。','hub',{free:true})],'chapel'),
 cordon:scene('劍尖前的一步','艾莉諾舉起手，弓弦繃緊。拱門裡傳來一聲極輕的咳嗽。\n「你聽見了？」她問。「我要知道裡頭還有沒有別人。」',[
 ...(f.shortcut?[go('沿小路繞過弓手，從後窗進入。','side',{flags:{slipped:true}})]:[]),
 ...(trusted||f.delivered?[go((f.writ||hasPrayer335(s)||f.copy||f.delivered)?'拿出證物，要求騎士退到橋頭。':'請艾莉諾信你一次，讓騎士退到橋頭。','road',{flags:{stoodDown:true},rel:{elin:1}})]:[]),
 go('「放下弓。讓我跟他談。」','road',{roll:{...bargainRoll,success:'road',fail:'breach'}}),
 go('隨騎士破門。','breach',{h:{eth:-2}})],'chapel','elin'),
 breach:scene('破門','門閂飛出去，擦破了守鐘人的耳朵。他舉起短杖，直衝最先跨過門檻的你。身後的騎士一時不敢放箭。',[
 go('架住短杖，設法讓他停手。','battle',{flags:{breach:true}}),
 ...(f.delivered?[go('大喊「你弟弟說，湯是熱的！」','bargain',{flags:{family:true}})]:[])],'chapel','goblin'),
 silence:scene('鐘聲以後','門閂斷成兩截。牆上有一道很低的血手印，從祭壇往後窗去。騎士搜遍了每個角落，只帶走一柄短杖。\n'+(news||'台階上留著半截銅鏈。誰也沒找到守鐘人。'),[
 ...(f.shortcut||f.delivered?[go(f.delivered?'在橋下敲響木匙，等他探頭。':'循後窗的血跡，找到橋下的守鐘人。','refuge',{flags:{rescued:true},discover:'橋下的倖存者'})]:[]),
 go('沿著銅鏈尋找最後的鐘聲。','echo',{flags:{missing:true},discover:'空殿的回音'})],'chapel'),
 refuge:scene('石橋下的兩兄弟','斗篷下露出兩對眼睛。大的那個正把最後一口乾麵包塞給小的。\n「你要那口鐘嗎？」他把受傷的手縮回去。「我們回那座教堂說。別在這裡嚇他。」',[
 go('扶他回到空無一人的禮拜堂。','bargain',{h:{rel:4},trait:'connection'})],'chapel','goblin'),
 echo:scene('石頭記得','你把耳朵貼在冰涼的石階上。底下傳來敲擊聲，三長，兩短。\n聽到第三遍，你才發現是自己的心跳。',[
 go('把斷鏈埋回去，替他掩去腳印。','resolve',{h:{eth:4},trait:'boundary',flags:{erased:true}}),
 go('把聲音記下來，交給公會。','resolve',{h:{pol:4},trait:'power',flags:{echo:true}})],'chapel')
 };
 return scenes[s.node];
}

function adaptScene(s,sc){
 const f=s.flags;
 if(s.node==='road'&&f.shortcut){
  const route=sc.choices.find(c=>c.to==='side'&&!c.roll);
  if(route)route.text=f.scout?'沿排水渠繞到後窗。':'沿著小路繞到後窗。';
 }
 if(s.node==='after'&&s.actions>=4&&!s.life?.team.includes('philo')&&sc.speaker==='菲洛'){
  sc.speaker='菲洛的信';sc.cast=['hero'];sc.text='酒保遞來一封信，信封反面還留著書袋的壓痕。\n「我已經上了往北的船。要是你回到這裡，請你記得，以前你總問夢中人是誰。下次，試著問問她，為何偏偏看見了你。」';
 }
 if(['elin','philo','vera','lucien','merchant'].includes(s.node))sc.choices.push(leave);
 if(s.node==='train')sc.choices[sc.choices.length-1]=leave;
 if(s.node==='philo2'&&s.actions>=2)sc.art='inn';
 if(s.node==='elin'&&s.actions%2){sc.title='城內・騎士的晚餐';sc.text=sc.text.replace('午餐','晚餐');}
 if(s.node==='elin2'&&s.actions%2)sc.title='城內・騎士的晚餐';
 if(s.node==='philo'&&s.actions>=2){sc.art='inn';sc.text='菲洛從酒館閣樓的書袋裡抬頭。「小聲點。他們在樓下查禁書。」\n'+sc.text}
 if(s.node==='road'&&f.departure==='hold')sc.text='橋頭的騎士默默讓路。艾莉諾朝你指了指她還未出鞘的劍。\n'+sc.text;
 if(s.node==='road'&&f.departure==='siege')sc.text='弓手往後退了十步，給你讓出一條小徑。\n'+sc.text;
 if(s.node==='altar'){
  if(f.rubbing)sc.choices.unshift(go('展開封條的拓片，指向那隻眼睛。','symbol',{flags:{recognized:true}}));
  if(f.delivered)sc.choices.unshift(go('亮出木匙。「你弟弟說，湯是熱的。」','bargain',{flags:{family:true},h:{rel:2},trait:'connection'}));
  if(f.worked)sc.choices.unshift(go('「你丟的那個聽眾，找到了嗎？」','bargain',{flags:{listener:true},h:{eth:2}}));
 }
 if(s.node==='bargain'){
  if(f.family)sc.text='他用指尖摸了摸匙柄。「我教他刻的。他把鐘刻得比我好。」\n'+sc.text;
  if(f.listener)sc.text='他捂住嘴。「我明明跟書記說好，要他把那一行劃掉。」\n'+sc.text;
 }
 if(s.node==='return'&&f.missing){
  sc.text='「他們說裡頭沒人。」書記翻開一頁空白的報告。「你也這樣寫嗎？」\n'+sc.text;
  sc.choices[1].text='隱去血手印，將文件密封。';
 }





 if(s.node==='end'&&f.missing)sc.text+='\n很久以後，你依然會在入睡前，把耳朵貼在地板上。';
 return sc;
}
function visitPlace(s,key){
 if(s.node!=='hub'||s.actions>=windows.gate||!Object.hasOwn(places,key))return s;
 return {...s,place:key};
}
function chronicle(s,c,before){
 s.news.push(...eventChanges(before,s));
 if(c.time)addNews(s,headlines(s));
 if(c.flags?.soup)addNews(s,'受託送湯。出發前，在西城門把湯送到橋下。');
 if(c.flags?.departure)addNews(s,'離城。'+situations[c.flags.departure]);
 if(c.flags?.stoodDown)addNews(s,'艾莉諾收劍，命令弓手撤開。');
 if(c.flags?.family)addNews(s,'那柄木匙讓守鐘人放下了戒心。');
 if(c.flags?.rescued)addNews(s,'循線尋回受傷的守鐘人。');
 if(c.flags?.missing)addNews(s,'沒有找到守鐘人。禮拜堂只剩回音。');
}





const stats={str:'力量',dex:'敏捷',con:'體質',int:'智力',wis:'感知',cha:'魅力'};
const hiddenNames={pol:'政治',des:'慾望',rep:'名聲',rel:'人際',fai:'信仰',eth:'人倫'};
const people={drill:'發條劍偶',ferry:'溺亡的船夫',hero:'朝聖者',lily:'無名女子',vera:'薇拉',elin:'艾莉諾',philo:'菲洛',lucien:'路西恩',clerk:'公會書記',goblin:'守鐘人',merchant:'畫商'};

const base=()=>{const s={version:1,canon335:true,place:"guild",news:[],node:'dream1',day:1,slot:0,attr:{str:10,dex:11,con:10,int:13,wis:12,cha:12},hidden:{...R337.base},rulesVersion:350,energy337:0,trait:{},relation:{vera:0,elin:0,philo:0,lucien:0,lily:0},flags:{},training:{},skills:[],job:'無名朝聖者',gold:18,hp:28,maxhp:28,sp:3,maxsp:3,history:[],discovered:[],battle:null,last:null,ending:null,actions:0};weave(s);initCompany(s);initPack(s);apprenticeship(s);return journal337(s)};
const mod=n=>Math.floor((n-10)/2);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const h=(s,k)=>s.hidden[k], f=(s,k)=>!!s.flags[k], a=(s,k)=>s.attr[k];
const n=(text,to,more={})=>({text,to,...more});
const check=(stat,dc,skill,success,fail,partial)=>({stat,dc,skill,success,fail,partial});
const line=(s,variants,base)=>{for(const [cond,txt] of variants)if(cond(s))return txt;return base};
function persona(s){
 const t=s.trait;
 const candidates=[
 ['power','權力的觀察者',s.hidden.pol>=R337.gates.power],
 ['boundary','自守的異端',s.hidden.eth>=R337.gates.boundary],
 ['detached','孤絕的朝聖者',s.hidden.rel<=R337.gates.detached],
 ['connection','有牽掛的信徒',s.hidden.rel>=R337.gates.connection],
 ['hunger','無饜的追尋者',s.hidden.des>=R337.gates.hunger],
 ['faith','虔誠的狂信者',s.hidden.fai>=R337.gates.faith],
 ['doubt','懷疑的朝聖者',true]
 ].filter(([key,_,eligible])=>eligible&&(t[key]||0)>=2).sort((x,y)=>(t[y[0]]||0)-(t[x[0]]||0));
 return candidates[0]?.[1]||'異常的常人';
}
function voice(s,context){
 const p=persona(s);
 const guild={
 '權力的觀察者':'「籍貫填在這裡就好了？對了，誰負責審閱尋人的委託？」',
 '自守的異端':'「死後聯絡人留空吧。我不希望別人替我承擔我自己選擇的麻煩。」',
 '孤絕的朝聖者':'「沒有聯絡人。也沒有要找我的人。」',
 '有牽掛的信徒':'「死後聯絡人……暫時別填。我希望以後不需要您通知任何人。」',
 '無饜的追尋者':'「特長可以寫尋人嗎？連名字都不知道的人，你們找過嗎？」',
 '虔誠的狂信者':'「我還不知道該去哪裡。願神指引我，先從這裡開始。」',
 '懷疑的朝聖者':'「我的資料照實填。請問這裡有核實過的尋人紀錄嗎？」'
 };
 const hub={
 '權力的觀察者':'騎士有她的授權，神官有他的教會。你有一張木牌，以及他們都還不知道的目的。',
 '自守的異端':'不要為了找到她而在每個人的生命裡留下未經同意的缺口。這是你暫時給自己的規矩。',
 '孤絕的朝聖者':'只要在必須說話的時候開口，其餘的時間也可以安靜地活過去。',
 '有牽掛的信徒':s.flags.veraMet?'你竟然有點想知道，今天薇拉有沒有喝到一杯熱酒。這念頭令人意外，又不壞。':'你想起尋牛的那張告示。左耳缺了一角，遠遠地應該就認得出來。',
 '無饜的追尋者':'你開始覺得每一個空閒的上午，都是她還沒有被找到的時間。',
 '虔誠的狂信者':'要是這世上還有她走過的痕跡，便沒有真正無意義的委託。',
 '懷疑的朝聖者':'先找能相互印證的事。夢裡的臉並不是證據，哪怕它是你唯一想看到的東西。'
 };
 if(context==='guild')return guild[p]||'「死後聯絡人嗎？這個欄位可真有冒險者公會的風格。」';
 if(context==='hub')return hub[p]||'你喜歡這種不必向任何人說明去處的日子。今天先把下一程的路費掙到。';
 const lookup={
 '權力的觀察者':{greet:'「在這種地方，名字最好等到有人需要它再說。」',altar:'他想，人們往往把不可替代的東西稱為神。其實權力也是同一回事。',end:'「我得先知道，是誰在替這個故事決定價錢。」'},
 '自守的異端':{greet:'「勞煩了。我的事我自己處理，不必為此替我擔保。」',altar:'有些問題值得他付出一切，但那個「一切」不該包括別人尚未答應交付的東西。',end:'「若是需要誰來決定代價，那個人至少應該是我。」'},
 '孤絕的朝聖者':{greet:'「我是來辦一件私事。別的就不必了。」',altar:'他聽見身後腳步聲。很奇怪，曾幾何時，那些聲音已經不像旅伴，更像隔著牆的噪音。',end:'「你們不用知道。我自己會繼續找。」'},
 '有牽掛的信徒':{greet:'「承蒙照顧。日後有什麼事，記得找我。」',altar:'他想起有人在酒館為他留了半張椅子。想起她之前，竟有片刻先想起了那張椅子。',end:'「我會繼續找。不過下次出門，至少先跟你們說一聲。」'},
 '無饜的追尋者':{greet:'「謝謝。要是你知道哪裡還有更多，我願意另外付錢。」',altar:'他想拿走那座神像、牆上的字、沾在鐘上的灰。任何曾與她有關的東西，都不該被留在這裡。',end:'「已經到這裡了，我不可能把剩下的東西留給別人。」'},
 '虔誠的狂信者':{greet:'「無論如何，多謝你讓我離她又近了一些。」',altar:'他忽然覺得，這些被磨掉的臉不是褻瀆。凡人的手原來也會在某個瞬間，懂得自己不配塑造什麼。',end:'「倘若前方真是深淵，至少我會親自向它證實一件事。」'},
 '懷疑的朝聖者':{greet:'「多謝。順便問一句，你親眼見過，還是聽人說的？」',altar:'相似處過於精確，而矛盾又沒有消失。他感到興奮——一向自以為是答案的夢，原來還可以成為問題。',end:'「我還沒有找到她。幸好，我終於知道了從哪裡開始懷疑。」'}
 };
 return lookup[p]?.[context]||{greet:'「叫我朝聖者吧。名字這東西，等熟了再說。」',altar:'他一直都知道，正常人不會出現在這裡。這個念頭沒有使他難堪，反倒讓他鬆了一口氣。',end:'「總得親眼看一看。來都來了。」'}[context];
}
function identity(s){
 if(s.flags.chapel&&s.flags.keptBell&&s.hidden.fai>=R337.gates.faith&&s.hidden.eth<=45)return '見證者・褻瀆祭司的候選者';
 if(s.flags.chapel&&s.hidden.pol>=26&&s.flags.published)return '見證者・權力的觀察者';
 if(s.flags.chapel&&s.hidden.eth>=66&&s.relation.elin>=2)return '見證者・異端騎士的候選者';
 if(s.flags.chapel&&s.flags.archive&&s.attr.int>=14)return '見證者・夢境研究者';
 if(s.flags.chapel&&s.flags.pact)return '見證者・私人誓約者';
 if(s.flags.chapel)return '聽見鐘聲的人';
 if(s.flags.registered)return s.job;
 return '無名朝聖者';
}
function sceneClock335(s){
 if([...fires337,'dream1','dream2','past1','past2','past3','wake'].includes(s.node))return '初雪月八日 · 序章';
 if(['pennyReply','pennyBridge','pennyBell'].includes(s.node))return '翌晨 · 委託回音';
 if(s.node.startsWith('penny'))return '回到公會 · 不耗時段';
 return (s.flags.departure?'出城時刻 · ':'')+hours[s.actions]
}
const objectives=s=>s.node.startsWith('past')?'回想那個冬天，寫下尋人啟事。':s.node.startsWith('penny')?'兩枚銅子的委託 · '+pennySummary335(s.flags):s.ending?'序章與第一章已結束。重開旅程可探索不同的人格與事件。':!f(s,'registered')?'找出夢中人的身分。前往冒險者公會。':f(s,'chapel')?(s.node==='return'?'回到公會，決定如何處置你的發現。':'夜已深，回到旅館。'):s.flags.departure?'查明鐘聲的來源。':s.actions>=6?'城門即將關閉，前往西郊。':'調查西郊鐘聲。第三日入夜前可隨時出發。';
function getScene(s){if(s.push337)return extra337(s);const orig=extra337(s)||interlude336(s)||extraScene335(s)||combatScene(s,goodsScene(s,plainScene(s)));if(s.node==='return')for(const c of orig.choices){const f=c.flags;if(c.to==='after'&&c.gold===12&&(f?.published||f?.concealed||f?.anonymous||f?.sealed)&&!f.matched&&!f.referral&&!f.deposited&&!f.audited)c.standardReport=true}return patchScene335(s,chapterScene350(s,teach338(s,flow337(s,tell336(s,decorate335(s,vScene(s,orig)))))))}
function plainScene(s){
const special=workScene(s)||threadScene(s);if(special)return special;const city=cityScenes(s);if(city){if(s.node==="hub")city.voice=voice(s,"hub");return withParty(s,colorScene(s,city))}
const scenes={
dream1:{title:'序章・不曾醒來的海',art:'dream',cast:[],speaker:'夢',caption:'第十九次。',text:'海上沒有風。\n女人坐在離海面三寸的階梯上，腳踝以下被白霧吞沒。你曾在夢裡走到她身旁；也曾在某個夢裡，同她住過一整個冬天。\n唯有她的臉，每次醒來都少掉一部分。',choices:[n('「妳是誰？」','dream2',{h:{des:1,fai:1},trait:'hunger'}),n('在她開口前，先看清她的面容。','dream2',{h:{fai:-2,des:1},trait:'doubt'}),n('坐在她身旁，什麼也不問。','dream2',{h:{fai:2,des:-2},trait:'faith'})]},
dream2:{title:'序章・不曾醒來的海',art:'dream',cast:['lily'],speaker:'無名女子',text:s.trait.doubt?'「你一直在看我的臉。上一次，你也在找我臉上的錯誤嗎？」\n她笑了。那個笑容的形狀，你確信自己從未見過，卻在胸口某處引出一陣熟悉的痛。':s.trait.faith?'「坐吧。」\n她把手放在階梯上。你不確定那是否算作邀請，只知道自己並不需要更多。\n過了很久，她才問：「醒來以後，你還有想見的人嗎？」':'「你的問題越來越少了。」\n她轉過臉，像是在對一個已經死去的人說話。\n「第一次，你問我從哪裡來。第二次，你問我會不會走。現在，你只問我是誰。」',choices:[n('「我想在清醒的時候找到妳。」','past1',{h:{des:2,fai:1},trait:'hunger'}),n('「我不知道。也許我從來沒有真正見過妳。」','past1',{h:{fai:-4,des:-1},trait:'doubt'}),n('「如果會，那是我的事。不是妳的責任。」','past1',{h:{eth:4,rel:2},trait:'boundary'})]},
wake:{title:'序章・尋人啟事',art:'inn',cast:['hero'],speaker:'朝聖者',text:"天剛亮。你把沾了墨的紙攤在窗邊，想趁光線好，再替她添上兩筆。\n眼睛的顏色，說話時嘴角的樣子。剛才還記得的。\n你把那張紙翻過來。尋人啟事上，從頭到尾只剩一句。\n「我們一起過了一個冬天。」\n你連她叫什麼都不知道。屋外有人挑著水桶經過，你忽然想，今天可以跟著他走到大路上。",choices:[n('帶上積蓄，天亮就出發。','guild',{flags:{savings:true},h:{des:1},trait:'hunger'}),n('把尋人啟事留在門上，踏上大路。','guild',{flags:{notice:true},h:{fai:-3},trait:'doubt'}),n('給鄰居留一封信，告訴他自己會離開。','guild',{flags:{letter:true},h:{rel:4,eth:2},trait:'connection'})]},
guild:{title:'第一章・凡人的嚮往',art:'guild',cast:['hero','clerk'],speaker:'公會書記',text:"初雪月十一日，王都。\n冒險者公會的木板上，左邊一張尋牛，右邊一張找丈夫。牛的左耳缺了一角。丈夫愛在雨天唱歌，唱到第三句就忘詞。\n兩張都比你寫得詳細。你往旁邊挪了挪，讓人貼上兩張討伐魔王的委託。\n書記沒抬頭。「姓名、籍貫、特長。最後一欄是死後聯絡人，沒有也可以不填。」\n你報上自己的名字。聽起來像是別人的名字。",voice:voice(s,'guild'),choices:[n('登記為戰士・我會用劍。','guild2',{job:'戰士',skill:'劍術',attr:{str:1}}),n('登記為學徒法師・我會讀書。','guild2',{job:'法師',skill:'奧秘',attr:{int:1}}),n('登記為遊蕩者・我擅長找東西。','guild2',{job:'盜賊',skill:'巧手',attr:{dex:1}}),n('登記為修士・我有自己的信仰。','guild2',{job:'神官',skill:'宗教',attr:{wis:1}}),n('登記為吟遊詩人・我比較擅長說話。','guild2',{job:'吟遊詩人',skill:'說服',attr:{cha:1}}),n('登記為遊俠・我習慣獨自旅行。','guild2',{job:'遊俠',skill:'生存',attr:{dex:1}})]},
guild2:{title:'第一章・凡人的嚮往',art:'guild',cast:['hero','clerk'],speaker:'公會書記',text:"書記把公會木牌推給你，又指了指一張褪色的委託。\n「西郊廢棄禮拜堂。鐘樓塌了十年，昨晚又有人聽見鐘聲。跑一趟，把見到的寫下來。十二枚銀格羅申。」\n你心算了一遍。省著點用，足夠再走一段路。\n鐘聲跟她有沒有關係，你一點也不知道。至少眼前這張紙上寫了個你能去的地方。",choices:[n('「有了這筆旅費，我就能繼續找人。這一趟我去。」','hub',{h:{des:2,fai:1},trait:'faith',flags:{registered:true}}),n('「如果查出的事另有人出價，報酬還能再談嗎？」','hub',{h:{pol:6},trait:'power',flags:{registered:true}}),n('「有人失蹤嗎？我需要知道事情的全貌。」','hub',{h:{eth:3,rel:2},trait:'connection',flags:{registered:true}})]},

elin:{title:'城內・騎士的午餐',art:'guild',cast:['hero','elin'],speaker:'艾莉諾',text:"聖騎士的午餐是麵包和兩個蘋果。聽說你在找人，她把較大的一個推給你，抽出一張巡邏用的紙。\n「姓名？」\n你搖頭。\n「那她從哪裡來？我可以問問守門的人。」\n你只好告訴她那個冬天的事。她等了好久，筆尖在紙上洇開一個圓點。\n「夢裡？」她擱下筆。「你肯跑西郊這一趟，就是為了找她？」",choices:[n('「找人。救人也可以，兩件事並不衝突。」','elin2',{h:{rel:4,eth:4},trait:'connection',rel:{elin:2}}),n('「我很清楚這不是正常理由。正因如此，我想親自查證。」','elin2',{h:{fai:-2,eth:2},trait:'doubt',rel:{elin:1},flags:{honestElin:true}}),n('「如果我說是為了王國，妳就會相信嗎？」','elin2',{h:{pol:5,eth:-3},trait:'power',rel:{elin:-1}})]},
elin2:{title:'城內・騎士的午餐',art:'guild',cast:['hero','elin'],speaker:'艾莉諾',text:s.relation.elin>=2?'「那麼至少把自己的命也列進要救的名單。」\n她停頓片刻，似乎覺得自己說得過於親密。於是又板起臉：「不介意的話，我可以教你怎樣握劍。正常人不是靠夢境擋刀的。」':s.flags.honestElin?'「……至少不是那種把信仰掛在嘴上、卻從不肯承認自己害怕的人。」\n她從劍袋取出一段綁帶。「拿去。活著回來再告訴我答案。」':'「不會。」\n她回答得太快，你一時間分不清她是在否定你，還是在否定她自己的王國。\n「不過，既然你沒有說謊，我可以教你怎麼在撤退時活下來。」',choices:[n('接受指導並道謝。','hub',{attr:{str:1,con:1},skill:'劍術',flags:{elinMet:true,knightAdvice:true},time:1,h:{rel:2},trait:'connection'}),n('「我有自己的辦法。不過謝謝妳。」','hub',{flags:{elinMet:true},time:1,h:{rel:-2},trait:'detached'})]},
philo:{title:'城內・歷史不可靠',art:'guild',cast:['hero','philo'],speaker:'菲洛',text:"「兩個人有沒有可能做同一個夢？」\n菲洛把手裡的書闔上。「譬如？」\n你說起那年冬天。兩隻碗，一扇看得見雪的窗。你記得她坐在哪一邊，卻想不起她的臉。\n「假如我問她，窗子在左手還是右手，她會怎麼答？」\n你把雙手翻來覆去地看。精靈把紙往你這邊推了推。\n「先寫下你記得的。要是有一天她也來問，我們就有兩份可以比了。」",choices:[n('寫下夢境筆記交給她，留下幾處空白。','philo2',{h:{pol:5,fai:-2},trait:'power',rel:{philo:1},flags:{notes:true}}),n('「先告訴我妳知道的歷史。研究不是單方面的。」','philo2',{h:{eth:3,pol:2},trait:'boundary',rel:{philo:1}}),n('「如果妳能告訴我她是誰，代價隨妳開。」','philo2',{h:{des:3,eth:-5},trait:'hunger',rel:{philo:2},flags:{researchPact:true}})]},
philo2:{title:'城內・歷史不可靠',art:'guild',cast:['hero','philo'],speaker:'菲洛',text:'菲洛把一截書頁放在你手上，紙像死去的樹皮。\n「西郊的鐘樓總會在它不應該響的時候響起。聽見的人認為自己找到了信仰，實際上是信仰先找到了他們。」\n她給你畫了一個鐘與眼睛的古老符號。\n「別急著叫它神。如果那個詞有意義，就別把它用在一切你無法解釋的東西上。」',choices:[n('研讀禁書節錄，記下符號。','hub',{flags:{philoMet:true,archive:true},attr:{int:1,wis:1},skill:'調查',time:1}),n('「那它也可能比神更好，不是嗎？」','hub',{h:{fai:2,des:1},trait:'faith',flags:{philoMet:true,archive:true},attr:{int:1},time:1})]},
vera:{title:'城內・半杯酒',art:'inn',cast:['hero','vera'],speaker:'薇拉',text:'薇拉端起你的酒杯，先替你喝了一口。\n「不是下毒，只是你一直望著門，像等什麼人。我最討厭有人把酒放涼。」\n她掏出一小枚銅幣，在桌沿轉著。見你不肯說在等誰，她隨口猜了一個最荒唐的。\n「想找魔王的很多，想見魔王的很少。你知道兩者的差別嗎？第一種人會買刀，第二種人會被賣刀的人騙。」',choices:[n('「那妳會賣我什麼？」','vera2',{h:{pol:3,des:2},trait:'power',rel:{vera:1}}),n('「妳挺有趣。下次我請妳喝，酒不會放涼。」','vera2',{h:{rel:5},trait:'connection',rel:{vera:2}}),n('「我只需要情報，不需要同行人。」','vera2',{h:{rel:-5,pol:3},trait:'detached',rel:{vera:-1}})]},
vera2:{title:'城內・半杯酒',art:'inn',cast:['hero','vera'],speaker:'薇拉',text:s.relation.vera>=2?'她突然笑出聲，把銅幣放在你掌心。「借你看一會兒，想留著就付四枚銀格羅申。」她指著杯口比了個圈。\n「這杯酒我可記住了。有人在舊教堂後面收購沒畫完的肖像。後窗沒上鎖，可以從那裡進去。」\n「回來記得請我。不是為了錢——只是想看看你會不會回來。」':'「消息免費，因為你看起來已經被人騙得差不多了。」\n她把銅幣遞給你端詳。「想買就付四枚銀格羅申。教堂後方有一道不掛鎖的窗。至於門，我勸你別當英雄。」',choices:[n('讓她收回銅幣，記下後窗的捷徑。','hub',{flags:{veraMet:true,shortcut:true},attr:{dex:1},skill:'潛行',time:1}),n('付 4 G 買下刻著無面女人的銅幣。','hub',{cond:s.gold>=4,gold:-4,flags:{veraMet:true,coin:true},time:1,h:{des:2},trait:'hunger'})]},
lucien:{title:'城內・神不需要名字',art:'chapel',cast:['hero','lucien'],speaker:'路西恩',text:'神官正在為一個無人認領的棺木祈禱。念到亡者姓名時，他停了一息，然後省略那個位置。\n「沒有名字，也可以被愛。」\n他聽完你的夢，並不驚訝。\n「如果神真的出現在你面前，你打算求祂什麼？」',choices:[n('「不求什麼。我只是想知道祂是否存在。」','lucien2',{h:{fai:3,des:-4},trait:'faith',rel:{lucien:2}}),n('「我不想讓一個完全不知名的人占據我的全部人生。」','lucien2',{h:{fai:-5,eth:3},trait:'boundary',rel:{lucien:1}}),n('「希望祂也有一件非我不可的事。」','lucien2',{h:{des:4,fai:2},trait:'hunger',rel:{lucien:2}}),n('「如果神能呼喚我，其他人也一定願意相信這是真的。」','lucien2',{h:{pol:6,fai:-2},trait:'power',rel:{lucien:1}})]},
lucien2:{title:'城內・神不需要名字',art:'chapel',cast:['hero','lucien'],speaker:'路西恩',text:'他將棺木上的白布重新理平。\n「我不會告訴你這是恩典還是錯誤。兩種說法都太容易了。」\n「舊禮拜堂裡，曾經有過一名不肯承認自己是聖徒的女子。沒有人知道她的名字。信徒卻為她留下了私人的祈禱文。」\n他把一頁紙交給你。「別把它交給教會。至少，等你讀完再說。」',choices:[n('閱讀祈禱文，向他道謝。','hub',{flags:{lucienMet:true,prayer:true},attr:{wis:1},skill:'宗教',time:1}),n('「如果她不願意成為聖徒，還需要我們替她保存這些嗎？」','hub',{flags:{lucienMet:true,prayer:true},attr:{wis:1},h:{eth:4,fai:-1},trait:'boundary',time:1})]},
merchant:{title:'隱藏事件・肖像商人',art:'inn',cast:['hero','merchant'],speaker:'畫商',caption:'一件不應存在的貨物。',text:'畫商的臉藏在一頂寬帽下。他的商品全都背對著街道。\n「別碰別的。你要找的在這裡。」\n他翻過一幅畫。畫裡的男人站在一張高背椅旁，臉與你只有七分相似。女人則從他的背後伸出一隻手，遮住他的眼睛。\n畫布右下角寫著一個尚未到來的日期。',choices:[n('買下肖像，把疑問留到以後。','merchant2',{cond:s.gold>=(s.web?.locals.sea>=2?6:9),gold:-9,flags:{portrait:true},h:{des:3},trait:'hunger'}),n('檢查畫布上的年代與魔力。','merchant2',{roll:check('int',12,'調查','merchant2','merchantFail','merchantFail')}),n('不買，詢問畫中另一個人是誰。','merchant2',{h:{des:-2,fai:-2},trait:'doubt',flags:{portraitQuestion:true}})]},
merchantFail:{title:'隱藏事件・肖像商人',art:'inn',cast:['hero','merchant'],speaker:'畫商',text:'你湊得太近，發現畫布上的黑色已經染到手指。畫商立刻把畫收走。\n「你已經記住了，不是嗎？」\n他說得像是這比買賣本身更危險。',choices:[n('記下畫框的紋樣。','hub',{flags:{merchantMet:true,portraitMemory:true},time:1,attr:{wis:1},discover:'未完成的肖像'})]},
merchant2:{title:'隱藏事件・肖像商人',art:'inn',cast:['hero','merchant'],speaker:'畫商',text:s.flags.portrait?'「你是第一個來買的人嗎？」他自己似乎也不知道。\n你接過畫。畫布沒有重量，倒像從你記憶裡取下了一塊什麼。':s.flags.portraitExamined?'畫框背面有教會封存遺物的徽記。不是魔力偽造；反而是畫布從未被畫過，顏色像在纖維中慢慢長出來。\n你用炭筆在紙背勾出輪廓和徽記。畫商把那行日期擦掉，收回了畫。「現在你已經知道得夠多了。」':'「你問得像一個還相信面孔的人。」\n他沒有回答，只把畫倒扣回去。「等你真的見到她，再來看看自己的問題是不是還一樣。」',choices:[n('離開攤位。','hub',{flags:{merchantMet:true},time:1,discover:'未完成的肖像'})]},
dreamSide:{title:'隱藏夢境・兩只杯子',art:'dream',cast:['lily'],speaker:'無名女子',caption:'她將另一只杯子翻了過來。',text:'一張桌子擱在看不見邊界的海中央。你熟悉桌面的裂紋，卻不記得自己曾在何處見過。 女人坐在桌子另一頭，沒有看你。她面前放著兩只空杯。 「有時候我夢見一個人。他總在問我是誰。」 她捏住杯沿，像是在衡量某件十分平庸而令她困擾的事。 「奇怪的是，我知道他每次醒來都會忘記。」'.replaceAll(' ','\n'),choices:[n('「那妳夢見他的時候，他也有一張臉嗎？」','hub',{flags:{dreamSide:true,dreamFace:true},discover:'第二只杯子',time:1,rest:true,h:{fai:-3,des:2},trait:'doubt'}),n('「倘若妳希望他記得，為什麼不告訴他名字？」','hub',{flags:{dreamSide:true,dreamName:true},discover:'第二只杯子',time:1,rest:true,h:{des:2,pol:2},trait:'power'}),n('替她將另一只杯子倒滿，不再追問。','hub',{flags:{dreamSide:true,dreamCup:true},discover:'第二只杯子',time:1,rest:true,h:{rel:3,des:-3},trait:'connection'})]},
train:{title:'城內・訓練',art:'guild',cast:['hero'],speaker:'朝聖者',text:'你把時間花在可以掌握的東西上。無論夢境是否真實，手裡的劍、書頁上的字、呼吸時胸口的重量都不會為了那張臉而憑空消失。',choices:[n('劍術與體能・力量 +1、體質 +1','hub',{attr:{str:1,con:1},skill:'劍術',time:1}),n('研讀史籍・智力 +1、感知 +1','hub',{attr:{int:1,wis:1},skill:'調查',time:1}),n('潛行與反應・敏捷 +1、感知 +1','hub',{attr:{dex:1,wis:1},skill:'潛行',time:1}),n('表演與談判・魅力 +1','hub',{attr:{cha:1},skill:'說服',time:1}),n('休息・恢復生命與技能資源','hub',{rest:true,time:1}),n('返回','hub')]},
road:{title:'西郊・沒有風的森林',art:'chapel',cast:['hero'],speaker:'敘事',text:'山路上所有鳥都在同一棵樹上停止鳴叫。\n禮拜堂沒有鐘樓，只有一座被藤蔓纏住的拱門。濕泥上有一串腳印：往裡去的深，往外回來的淺。\n你聞到一絲冷香，像夢醒前那個女人的衣領。',choices:[n('從正門進入。','altar'),n('走薇拉提供的捷徑。','side',{cond:f(s,'shortcut')}),n('觀察泥地與鐘聲來源。','side',{roll:check('wis',12,'調查','side','roadFail','roadFail'),cond:a(s,'wis')>=12}),n('輕聲背誦神官交給你的祈禱文。','altar',{cond:hasPrayer335(s),flags:{prayed:true},h:{fai:2},trait:'faith'})]},
roadFail:{title:'西郊・沒有風的森林',art:'chapel',cast:['hero'],speaker:'敘事',text:'你蹲下時，腳印的輪廓慢慢變得清楚。那不是人的腳印，而是有人拿著人的鞋子，一腳一腳地按進泥裡。\n你還沒來得及細想，鐘聲便從正門後面傳來。',choices:[n('循聲而入。','altar',{flags:{footprints:true}})]},
side:{title:'西郊・無名遺物',art:'chapel',cast:['hero'],speaker:'敘事',text:'窗下有一個鉛盒。裡面不是聖物，而是一串極普通的鑰匙，以及一份被剪去右半頁的朝聖名冊。最末一行的姓氏，恰好與你相同。\n你發現自己的手在抖。不是恐懼。',choices:[n('保存名冊。','altar',{flags:{ledger:true},attr:{wis:1},discover:'被剪去的名冊'}),n('默默放回原位。','altar',{h:{eth:4,des:-2},trait:'boundary'})]},
altar:{title:'西郊・無面聖女',art:'chapel',cast:['hero','goblin'],speaker:'守鐘人',caption:'鐘響了。',text:'禮拜堂的神像沒有面容。\n一名披著破斗篷的魔物正在替它擦拭石座，抹布的一角繡著黃花。你認出他是哥布林。他手裡的鐘只有拇指大小，敲一聲卻像整座城在顫抖。\n「你也是來帶走她的嗎？」他沒有舉起武器，只攥緊了那個鐘。\n「她說過，今天有人會來。她沒告訴我是好人還是壞人。」',voice:voice(s,'altar'),choices:[n('「她是誰？你又是怎麼知道我會來的？」','bargain',{h:{des:1},trait:'hunger',roll:check('cha',13,'說服','bargain','anger','bargain')}),n('展示古籍中的鐘與眼睛符號。','symbol',{cond:f(s,'archive'),flags:{recognized:true}}),n('唸出無名聖女的私人祈禱文。','symbol',{cond:hasPrayer335(s),flags:{recognized:true},h:{fai:2},trait:'faith'}),n('「我不是來帶走她的。我想知道她願不願意見我。」','bargain',{cond:h(s,'eth')>=58,roll:check('cha',10,'說服','bargain','anger','bargain'),h:{eth:3,rel:2},trait:'boundary'}),n('展開買來的肖像。','portraitReveal',{cond:f(s,'portrait')}),n('拿出炭筆速寫，描述畫上的手。','portraitSketch',{cond:!f(s,'portrait')&&f(s,'portraitExamined')}),n('拔出武器，要求交出那個鐘。','battle',{h:{eth:-4,des:2},trait:'hunger',flags:{firstAggression:true}})]},
anger:{title:'西郊・無面聖女',art:'chapel',cast:['hero','goblin'],speaker:'守鐘人',text:'「你們每個人都說自己只是想知道。」\n他將那個鐘往胸前一收。鐘聲把碎玻璃震落。\n「上一個也是。最後他把她的名字寫在刀上，說只要殺完所有妨礙他的人，她就會出來。」',choices:[n('收起武器，再詢問他上個朝聖者的事。','bargain',{roll:check('wis',12,'洞悉','bargain','battle','battle'),h:{eth:2},trait:'boundary'}),n('不再交涉。','battle',{h:{eth:-3},trait:'detached'})]},
symbol:{title:'西郊・被遺忘的福音',art:'chapel',cast:['hero','goblin'],speaker:'守鐘人',text:'他盯著你手上的文字，放下了鐘。\n「我一直以為，沒有第二個人還知道這句話。」\n他掀開神像腳下的地毯，露出刻滿名字的石碑。最舊的名字已經磨平，最新的卻連灰塵都沒有。\n「他們都來過。都以為自己是唯一的。」',choices:[n('閱讀石碑並詢問他是否見過夢中人。','bargain',{flags:{pilgrims:true},attr:{int:1},discover:'第一批朝聖者'}),n('「如果他們有資格見她，我也有。」','bargain',{h:{des:3,fai:1},trait:'hunger',flags:{pilgrims:true},discover:'第一批朝聖者'})]},
portraitReveal:{title:'西郊・未完成的肖像',art:'dream',cast:[],speaker:'守鐘人',text:'他看見畫的那一刻退了半步。\n「不對。她昨天還沒有手。」\n你回想畫商攤位上的畫，突然不能確定當時那隻手是否真的存在。\n「別再讓我看了，」他說，「她不是每一次都畫完自己。」',choices:[n('收起肖像，要求他說出全部已知的事情。','bargain',{flags:{portraitChanged:true},discover:'會生長的畫'}),n('讓他再看一眼，觀察畫是否改變。','bargain',{h:{eth:-5,des:2},trait:'hunger',flags:{portraitChanged:true},discover:'會生長的畫'})]},
bargain:{title:'西郊・一個小小的鐘',art:'chapel',cast:['hero','goblin'],speaker:'守鐘人',text:'「我從來沒見過她的臉。」\n守鐘人坐在石階上，說起某個冬天：他快要餓死時，夢裡有個女人替他端來一碗湯。之後他便留在這裡。\n「她也會夢見你。但每次醒來，她都忘了你的名字。」\n他將鐘放在石階上。\n「你要拿就拿吧。只是，拿走以後，這裡就沒有鐘聲了。」',choices:[n('「留下來吧。她若是真的，總不至於只剩一個鐘。」','resolve',{h:{eth:4,fai:2,des:-4},trait:'boundary',flags:{spared:true,bellLeft:true}}),n('「借給我。等找到她，我會親自送回來。」','resolve',{h:{rel:3,eth:2},trait:'connection',flags:{spared:true,keptBell:true,promise:true}}),n('「她忘了名字？那我會讓她記住。」取走鐘。','resolve',{h:{des:4,eth:-5},trait:'hunger',flags:{spared:true,keptBell:true}}),n('「你替我守在此處；日後我會給你一個身分。」','resolve',{cond:h(s,'pol')>=24,h:{pol:5,rel:1},trait:'power',flags:{spared:true,pact:true}})]},
battle:{title:'西郊・鐘聲中的決鬥',art:'chapel',cast:['hero','goblin'],speaker:'守鐘人',text:'鐘在地板上滾動。守鐘人攥著短杖站了起來。\n「我不知道你是第幾個。但今天，我不會再把她讓給一個自稱唯一的人。」',choices:[]},
battleWin:{title:'西郊・沒有掌聲的勝利',art:'chapel',cast:['hero','goblin'],speaker:'敘事',text:'守鐘人跪坐在石階下。短杖斷成兩截；鐘好端端地躺在地上，就像一切只是為了讓你可以拿起它。\n你已經贏了，卻沒能獲得一個答案。\n他抬眼：「你看，你來找她，最後還是和他們一樣。」',choices:[n('放下武器，給他清水。','bargain',{h:{eth:5,rel:3},trait:'connection',rest:false,flags:{victory:true}}),n('撿起鐘，告訴他自己不同。','resolve',{h:{des:3,eth:-5},trait:'hunger',flags:{victory:true,keptBell:true}})]},
battleLoss:{title:'西郊・另一種失敗',art:'chapel',cast:['hero','goblin'],speaker:'守鐘人',text:'你醒來時，身上披著他的舊斗篷。短杖被放得很遠。\n「你說你想見她，不是想死在這裡。」\n你突然意識到，第一個阻止你把世界當作朝聖祭品的人，不是一名騎士。',choices:[n('「……多謝。我們能重新談談嗎？」','bargain',{h:{rel:4,eth:2},trait:'connection',flags:{defeated:true},rest:true}),n('沉默地離開鐘樓。','resolve',{h:{rel:-4,fai:-2},trait:'detached',flags:{defeated:true,bellLeft:true},rest:true})]},
resolve:{title:'西郊・無面之人',art:'dream',cast:['lily'],speaker:'無名女子',caption:'她第一次留下了聲音。',text:(s.flags.dreamFace?'神像沒有臉，你卻想起桌上的兩只空杯。她曾說自己也夢見一個人。\n':s.flags.dreamName?'你想起她指尖摩挲杯沿的聲音，竟與這一聲鐘鳴如此相像。\n':s.flags.dreamCup?'石階上有一只裂了口的杯子。你不由自主地想把它扶正。\n':'')+'教堂忽然安靜了。\n你望向沒有面容的神像。它沒有動，卻有一種被注視的感覺從後頸一直蔓延到指尖。\n「你原來會為這種事停下來。」\n你確信那聲音不是從石頭裡傳出的。那是夢境裡的女人。\n「我想知道，你本來可以做什麼，卻沒有做呢？」',choices:[n('「我在等妳告訴我，我應該怎麼稱呼妳。」','return',{h:{fai:2,des:1},trait:'faith',rel:{lily:2},flags:{chapel:true}}),n('「總有一天，我會想知道妳是不是妳。」','return',{h:{fai:-5,des:-1},trait:'doubt',rel:{lily:1},flags:{chapel:true}}),n('「妳現在也有想問我的問題了。這很公平。」','return',{h:{pol:4,rel:2},trait:'power',rel:{lily:3},flags:{chapel:true}}),n('「我不是每一件事都會答應妳。」','return',{h:{eth:5,rel:1},trait:'boundary',rel:{lily:2},flags:{chapel:true}})]},
return:{title:'王都・如何講述真相',art:'guild',cast:['hero','clerk'],speaker:'公會書記',text:'書記在報告紙上沾了一滴墨。「所以，是魔物，還是什麼異常現象？」\n這本來只是一次無人關心的低階委託。你突然明白，選擇如何描述今天的事情，便決定了第一個版本的歷史。\n「會有人查閱這份報告。照實說就行，但先想想，你想讓誰看見它。」',choices:[n('公開調查結果與自己的姓名。','after',{h:{rep:14,pol:3},flags:{published:true},gold:12,trait:'power'}),n('隱去守鐘人，將文件密封。','after',{h:{rep:2,eth:4},flags:{sealed:true},gold:12,trait:'boundary'}),n('只承認魔物事件已經結束。其他都是私事。','after',{h:{rep:4,rel:-2},flags:{concealed:true},gold:12,trait:'detached'}),n('以公會的名義公開功績，不提自己的名字。','after',{h:{rep:1,pol:5},flags:{anonymous:true},gold:12,trait:'power'})]},
after:{title:'王都・夜裡的座位',art:'inn',cast:['hero',...(s.relation.elin>=2?['elin']:s.relation.vera>=2?['vera']:s.relation.philo>=1?['philo']:['lucien'])],speaker:s.relation.elin>=2?'艾莉諾':s.relation.vera>=2?'薇拉':s.relation.philo>=1?'菲洛':'路西恩',text:s.relation.elin>=2?'「你今天說話的方式……」艾莉諾頓了一下。\n她把你的杯子填滿。「也沒什麼。只是你出發前，還比較像一個在問路的人。」\n「現在，你像一個已經找到方向的人。或者，你已經不在乎自己走到哪裡了。」':s.relation.vera>=2?'薇拉把一杯酒推給你。\n「終於回來了。還欠我一杯，你卻好像先欠了某個女人一輩子。」\n她笑了笑，用指節敲敲你的杯沿。「記得是誰先請你的。」':s.relation.philo>=1?'「你帶回來的不是答案，是一條足以讓答案繼續增殖的矛盾。」\n菲洛望著你，笑容越來越淡。「以前你總問夢中人是誰。現在你開始問，她如何看待你。這個差別值得記錄。」':'「你看起來沒變。但我總覺得，有一個地方先你一步抵達了遠方。」\n路西恩沒有祝福你，只是替你點亮第二根蠟燭。「假如她也開始尋找你，你會讓她找到嗎？」',voice:voice(s,'end'),choices:[n('夜深了，回房間休息。','lastDream')]},
lastDream:{title:'第一章終幕・第三次的空座',art:'dream',cast:['lily'],speaker:'無名女子',text:s.flags.keptBell?'你沒有敲鐘，鐘卻在桌上響了。\n夢裡的女人坐在原來的階梯上。她身旁多了一個空位。\n「你把它帶回來了。」她說，「可我並沒有請你帶任何東西。」\n她看著空位：「那麼，你希望我用什麼交換？」':s.flags.pactAnswer350?'她沒有催你。海水漫過第一級石階。':s.flags.pact?'女人沒有站在海上。她站在一座漆黑的城市上方，向你展示無數沒有臉的人。\n「你替他取了名字嗎？」\n她微笑。「那麼，也替我決定一個吧。不過，別替我決定我應該是誰。」':'夢中的海退去了。\n原來海底是一條長得看不見盡頭的道路。女人站在道路盡頭，她的臉依舊不可回憶。\n「有人說你今天來找我。」\n她像是第一次對你感到好奇：「下次，是不是該輪到我找你？」',choices:[n('伸出手，但不再向前一步。','end',{consent350:'stop',ending:'空座之邀',h:{rel:3,eth:2},trait:'boundary'}),n('「只要妳還在，我會找到妳。」','end',{ending:'未完成的朝聖',h:{fai:2,des:2},trait:'faith'}),n('睜開眼睛，記下夢境中所有的矛盾。','end',{ending:'醒來的人',h:{fai:-5,des:-2},trait:'doubt'}),n('「不。這次換妳來。」','end',{consent350:'equal',ending:'反轉的注視',cond:h(s,'pol')>=24||s.relation.lily>=3,h:{pol:3,des:1},trait:'power'})]},
end:{title:'第一章・終',art:'dream',cast:[],speaker:'旅程紀錄',text:({'空座之邀':s.flags.sharedRain?'你說起傘沿滴下來的雨，一滴一滴，全落在母親那邊的鞋尖上。\n她靜靜聽完，往旁邊挪了半個位子。「下回下雨，我也想去。」\n醒來時，窗外一片晴朗。':'你伸手，卻沒有去握她的手。她低頭看了一會兒，自己把那隻手放進你的掌心。你沒有收攏手指，等她自己鬆開。\n醒來後，你發現手裡只有旅館被褥的一角。這件事比任何神蹟都顯得私人。\n你尚未找到她，但下一次，也許她會認出你。','未完成的朝聖':'你答應了她一件她沒有要求的事。\n醒來後，窗外的人還在為麵包的價錢爭吵。床邊擺著公會木牌。'+(s.flags.coin?'無面銅幣壓在木牌上。':'')+(s.life?.finished?.length?'你默念一遍同行旅伴的名字。':'')+'\n再走一天，你想。也許就能離她近一點。','醒來的人':'你睜開眼。她在消失以前，臉上似乎有一絲不悅。或者那也只是你最新編造的解釋。\n你記下夢境的時間、物件和矛盾。最後一欄留白。\n這次你沒有寫她的名字——你第一次把不知道當成一個真正的答案。','反轉的注視':'她怔了一下。然後笑了，那笑聲既沒有神性，也沒有威嚴。\n「你真是個不禮貌的凡人。」\n翌日清晨，公會收到一封並未署名的委託，內容只有一句：替我找到這個男人。'})[s.ending]||'你仍叫不出她的名字。',voice:'' ,choices:[]}
};
const current=scenes[s.node]||scenes.dream1;return withParty(s,colorScene(s,adaptScene(s,{...current,choices:current.choices.filter(c=>c.cond!==false)})));
}







const increment=(obj,delta,lo,hi)=>{for(const [k,v] of Object.entries(delta||{}))obj[k]=clamp((obj[k]||0)+v,lo,hi)};
function chooseCore337(s,c,rng,raw){
 const before=s,scene=getScene(s),source=scene.title,at=s.actions;s=syncClock(structuredClone(s));
 if(c.gold<0&&s.gold+c.gold<0)throw Error('Insufficient gold');
 apprenticeship(s);
 if((c.trial||c.settle)&&(before.flags[c.trial||'ferry']||before.node!==({red337:'redNotice337',siege337:'cordon'}[c.trial]||c.trial||'ferry')))return before;
 s.last=null;
 increment(s.hidden,c.h,0,100);
 if(c.trait)s.trait[c.trait]=(s.trait[c.trait]||0)+1;
 increment(s.relation,c.rel,-10,10);
 const prevCon=s.attr.con;increment(s.attr,c.attr,1,20);
 if(s.attr.con>prevCon){s.maxhp+=(s.attr.con-prevCon)*2;s.hp=Math.min(s.maxhp,s.hp+(s.attr.con-prevCon)*2)}
 Object.assign(s.flags,c.flags||{});
 if(c.skill&&!s.skills.includes(c.skill))s.skills.push(c.skill);
 if(c.job)s.job=c.job;
 if(c.gold)s.gold=Math.max(0,s.gold+c.gold);
 if(c.time){if(at+c.time>6)throw Error("Time exceeded");s.actions+=c.time;syncClock(s)}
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
 if(to==='battle'){late2(s,c);beginTrial(s,c.ink?.encounter?'duel_'+c.ink.encounter.foe:c.settle?'ferry':c.trial)}
 else if(c.settle)reportTrial(s,'ferry','peace',0,['你在岸上喚出阿渡的名字。']);
 else if(c.time&&!c.rest)earn(s,2,source);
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
 </div><div class="actionsFrame"><article class="panel district" aria-live="polite"><h2>${places[key][0]}</h2><span>${places[key][3]}</span>${d.note?'<p>'+d.note+'</p>':''}${s.flags.soup&&!s.flags.delivered&&a<6?'<p>待辦 · 到西城門送湯</p>':''}</article>`;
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
let shopMode='buy',s=null,home=true,overlay=null,timer;try{let save=JSON.parse(localStorage.getItem(STORAGE));if(save?.version===1&&save.attr&&save.hidden&&save.flags&&save.relation&&save.trait&&Array.isArray(save.history)&&Array.isArray(save.skills)&&Array.isArray(save.discovered)){migrate335(save);syncClock(save);weave(save);initCompany(save);initPack(save);apprenticeship(save);getScene(save);s=save}}catch{}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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
function cover(){if(testSeed?.mode==='gallery342')return reviewHome342();return top()+'<main class="cover"><section class="coverArt dream" aria-label="哥德式夢境海岸"><div class="art"></div><div class="coverStamp">「我並不害怕她不存在。<br>我害怕有一天，不再想知道她是否存在。」</div></section><section class="coverText"><div class="subtitle">SOMNIUM VENERIS</div><h1>維納斯之夢</h1><h2>凡人的嚮往　<small>v3.5.0</small></h2><p class="intro">他不曾被選為勇者。<br>只是在夢中見過一個女人，<br>往後的人生便有了一個無法忽視的問題。<br><br>去尋找她。或者，看看自己會變成什麼。</p><div class="choices">'+(s?'<button class="choice primary" data-action="continue"><span class="num">Ⅰ</span><span class="ct">繼續旅程<small class="check">'+esc(getScene(s).title)+'</small></span></button>':'')+'<button class="choice '+(!s?'primary':'')+'" data-action="new"><span class="num">'+(s?'Ⅱ':'Ⅰ')+'</span><span class="ct">新的朝聖</span></button>' + menu342() + '</div><p class="footnote">'+esc(bookData.title)+'｜序章與第一章｜自動本機存檔<br>包含宗教異端、心理獵奇及病態關係等虛構題材。</p></section></main>'}
const spriteIndex={hero:0,elin:1,philo:2,vera:3,lucien:4,clerk:5,goblin:6,merchant:7,lily:0,nun010:0,boy011:0,bread011:0,drill:0,ferry:0};
function spriteMarkup(id,portrait=false){if(bySkin343.has(id))return artSpan343(id);if(Object.hasOwn(crestNames338,id))return badge338(id);const a=byId(bookData.actors,id);if(a)id=a.base;return '<div class="pixel '+(portrait?'mini':'')+'" style="--sx:'+((spriteIndex[id]%4)/3*100)+'%;--sy:'+((spriteIndex[id]>=4)?100:0)+'%" data-sprite="'+esc(id)+'" aria-label="'+esc(a?.name||people[id]||looks[id]||id)+'"><canvas width="40" height="64"></canvas></div>'}
function stage(scene){scene=stageArt343(scene,s);if(fires337.includes(s.node))return hearth337(scene);if(scene.alias||scene.artwork||scene.extra)return vStage(scene);return '<section class="stage '+scene.art+'" aria-label="'+esc(scene.title)+'"><div class="art"></div><div class="stageInfo">'+esc(scene.title)+'<small>'+sceneClock335(s)+'</small></div><div class="spriteRow">'+scene.cast.map((id,i)=>'<div class="spriteWrap '+(i===scene.cast.length-1?'focus':'')+'">'+spriteMarkup(id)+'<span class="sname">'+esc(people[id]||name343(id)||id)+'</span></div>').join('')+'</div>'+(scene.caption?'<div class="sceneCaption">'+esc(scene.caption)+'</div>':'')+'</section>'}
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
 (marketOpen(s)?'<h3>實戰機會 · 校場免費／船夫用短時</h3><div class="paths">'+[['yard','drill','騎士駐地 · 劍偶'],['market','ferry','橋頭市集 · 船夫']].map(([k,id,n])=>'<button class="flat" data-place="'+k+'" '+(s.flags[id]?'disabled':'')+'>'+n+(s.flags[id]?' · 已結束':' ›')+'</button>').join('')+'</div>':'')+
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
 return '<div class="afterDuel">'+esc(r.summary)+(r.kind==='drill'?' · 已休整':'')+trainingLink()+'</div>';
}
function choiceMarkup(scene){if(s.node==='battle')return battleMarkup();if(s.node==='end'&&!scene.choices.length)return '<div class="panel side"><h2 style="font-size:23px;color:var(--gold);margin:0 0 10px">'+esc(s.ending)+'</h2><p style="margin:0 0 15px;line-height:1.8">最終身分：'+esc(identity(s))+'<br>人格傾向：'+esc(persona(s))+'<br>發現秘密：'+s.discovered.length+' 項</p><button class="choice primary" data-modal="log"><span class="num">Ⅰ</span><span class="ct">回顧本次旅程</span></button><button class="choice" data-action="new"><span class="num">Ⅱ</span><span class="ct">另一次朝聖</span></button></div>';return '<div class="'+(s.node==='hub'?'routeOptions':'choices')+'">'+scene.choices.map((c,i)=>'<button class="choice" data-choice="'+i+'"><span class="num">'+(i+1)+'</span><span class="ct">'+choice339(c)+optionHint(c)+(c.roll?'<small class="check">'+esc(stats[c.roll.stat])+' 2d6・DC '+c.roll.dc+(gear(s,c.roll.stat)?' · 裝備 +'+gear(s,c.roll.stat):'')+'</small>':'')+'</span><span class="endmark">›</span></button>').join('')+'</div>'}
function side(voice){return '<aside class="aside">'+(s.node==='hub'?'<section class="panel side news2"><div class="sidehead"><h2>眾生往來</h2><button class="flat" data-modal="locals">族群委託 ›</button></div><div class="journal">'+esc(watchwords(s))+'</div><button class="flat agenda" data-modal="renown">勢力聲望與受任　›</button></section>':'')+notes(s,voice)+'<section class="panel side"><div class="sidehead"><h2>旅人</h2><button class="flat" data-modal="bag">行囊 '+units(s)+' 件</button></div><div class="char"><div class="portrait">'+spriteMarkup('hero',true)+'</div><div><strong>無名之人</strong><p>'+esc(s.job)+'</p><div class="identity">'+esc(identity(s))+'</div></div></div>' +(s.node==='hub'||resultStrip()?'':trainingLink())+ '<div class="meterlabel"><span>生命</span><b>'+s.hp+'/'+s.maxhp+'</b></div>'+meter(s.hp,s.maxhp)+'<div class="meterlabel"><span>技能資源</span><b>'+s.sp+'/'+s.maxsp+'</b></div>'+meter(s.sp,s.maxsp,'sp')+'<div class="statgrid">'+Object.entries(stats).map(([k,n])=>'<div class="stat"><small>'+n+'</small><b>'+s.attr[k]+'</b><small>'+((mod(s.attr[k])>=0?'+':'')+mod(s.attr[k]))+'</small></div>').join('')+'</div><div class="metaLine"><span>銀幣</span><b>'+s.gold+' G</b><span>護甲 AC</span><b>'+(13+gear(s,'ac')+Math.max(0,mod(s.attr.dex)))+'</b></div><div class="gearRead">'+effects(s)+'</div></section><section class="panel side"><div class="sidehead"><h2>當前目標</h2><small>第 '+Math.min(3,s.day)+' 日</small></div><p class="objective">'+esc(objectives(s))+'</p>'+(s.flags.registered&&!s.flags.departure&&!s.flags.chapel?'<div class="meterlabel"><span>籌備次數</span><b>'+s.actions+'/6</b></div>'+meter(s.actions,6):'')+'</section><section class="panel side"><div class="sidehead"><h2>人格觀察</h2><small>旅誌片段</small></div><span class="tag">'+esc(persona(s))+'</span><p class="journal" style="margin:10px 0 0">'+esc(s.node==='end'||s.flags.chapel?'有些話，他已不再用最初的方式說出口。':s.history.length<4?'一個看似正常的異常者。':'每一次交談，皆在悄悄改變他觀看世界的方式。')+'</p></section><section class="panel side"><div class="sidehead"><h2>線索</h2><small>'+s.discovered.length+' 項秘密</small></div><div class="journal">'+clues335(s)+diary335(s)+'</div></section></aside>'}
function play(){let sc=getScene(s);return top()+city339(sc)}
function modal(which){let title='',content='';if(['atlas342','films342'].includes(which)){title=which==='films342'?'影片觀賞':'美術圖鑑';content=content342(which)}else if(which==='more339'){title='旅途選單';content=menus339()}else if(/^plate[0-3]$/.test(which)){title='人物圖鑑';content=castAlbum(which)}else if(which==='cg3'){title='記憶鑑賞';content=cgBook()}else if(which==='journal337'){title='朝聖者手記';content=journalPage337(s)}else if(which==='path'){title='職業養成';content=lessons()}else if(Object.hasOwn(inventoryTabs,which)){title='旅人的行囊';content=inventory(s,which,esc,hours,shopMode)}else if(which==='saves'){title='旅程存檔';content=shelves()}else if(which==='settings'){title='遊戲設定';content=volumePanel340()+choicePanel341()+(!home&&s?'<h3>戰鬥難度</h3>'+difficultyBar337(s):'')+settings()}else if(which==='reading'){title='對話回顧';content=revisit()}else if(which==='check'){title=pending.title;content='<p>'+esc(pending.desc)+'</p><div class="sizes"><button class="flat" data-action="close">返回</button><button class="flat gold2" data-action="accept">'+pending.btn+'</button></div>'}else if(which==='team'){title='旅伴與行蹤';content=companyBook(s,places,hours,spriteMarkup,esc)}else if(['bonds','renown','locals','track'].includes(which)){title='眾生往來';content=folio(s,which,esc,places,spriteMarkup,hours)}else if(which==='calendar'){title='王都行程';content=schedule(s,esc)}else if(which==='help'){title='遊戲規則';content=gameHelp340()}else if(which==='log'){title='朝聖者旅誌';content=diary335(s)+'<button class="flat" data-modal="reading">對話回顧 ›</button><p>身分：'+esc(identity(s))+'　人格：'+esc(persona(s))+'</p><h3>城報與事件</h3>'+s.news.slice().reverse().map(x=>'<div class="history"><small>'+hours[x.at]+'</small>'+esc(x.message)+'</div>').join('')+'<h3>已發現的秘密</h3><p>'+esc(s.discovered.join('、')||'尚未發現')+'</p><h3>行動紀錄</h3>'+s.history.slice().reverse().map(x=>'<div class="history"><small>'+(hours[x.at]?hours[x.at]+' · ':'')+esc(x.scene)+(x.result?' · '+esc(x.result.result):'')+'</small>'+esc(x.text)+'<small>'+esc(x.person)+'</small></div>').join('')}else if(which==='status'){title='角色檔案';content='<p>身分：'+esc(identity(s))+'<br>戰鬥職業：'+esc(s.job)+'<br>人格：'+esc(persona(s))+'</p><h3>專業技能</h3><p>'+esc(s.skills.join('、')||'未取得熟練')+'</p><h3>初次印象與交情</h3>'+vPeople(s)+''+Object.entries(s.relation).map(([k,v])=>'<div class="history">'+esc(people[k])+'　'+(v>=3?'留下深刻印象':v>0?'開始建立關係':v<0?'存在戒心':'尚未深入了解')+'</div>').join('')+diary335(s)+'<h3>物品與線索</h3><p>'+esc([s.flags.portraitExamined?'肖像速寫':null,s.flags.portraitMemory?'記得畫框紋樣':null,s.flags.archive?'鐘眼符號':null,s.flags.inkCopy&&!s.flags.deposited?'姓名副本':null,s.flags.deposited?'姓名副本已交存':null,s.flags.portrait?'異常肖像':null,s.flags.ledger?'朝聖名冊':null,hasPrayer335(s)?'祈禱文':null,s.flags.coin?'無面銅幣':null,s.flags.keptBell?'黃銅鐘':null,s.flags.soup&&!s.flags.delivered&&!s.flags.chapel?'一罐湯':null,s.flags.delivered?'刻鐘的木匙':null,s.flags.writ?'討伐令底稿':null,s.flags.rubbing?'封蠟拓片':null,s.flags.copy?'豁免令拓印':null].filter(Boolean).join('、')||'尚無特殊物品')+'</p>'}else if(which==='new'){title='展開另一場夢？';content='<p>新旅程會替換自動進度。三個手動存檔會保留。</p><button class="choice primary" data-action="confirmnew">開始新的朝聖</button><button class="choice" data-action="close">保留現在的旅程</button>'}
 return '<div class="overlay" role="dialog" aria-modal="true" aria-label="'+title+'"><div class="modal" data-pane340="'+esc(which)+'">'+paneTitle340(which,title)+content+'</div></div>'}
const prefKey=STORAGE+'-ui',slotKey=i=>STORAGE+'-manual-'+i;
function readLocal(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function writeLocal(key,x){try{localStorage.setItem(key,JSON.stringify(x));return true}catch{return false}}
let prefs={size:17,quiet:false,contrast:false,...readLocal(prefKey)},pending=null,origin=null,former=null;
function applyPrefs(){
 const root=document.documentElement;
 root.style.setProperty('--reading',prefs.size+'px');
 root.classList.toggle('calm',prefs.quiet);
 root.classList.toggle('inkPlus',prefs.contrast);
}
function settings(){
 return '<p class="sample">雪下了一夜。清晨，門外那個人還在等你叫出他的名字。</p><h3>閱讀字級</h3><div class="sizes">'+[16,17,19,21,23].map(n=>'<button class="flat" data-size="'+n+'" aria-pressed="'+(prefs.size===n)+'">'+n+'</button>').join('')+'</div>'+
 [['full339','對話預設顯示全文'],['contrast','提高文字對比'],['quiet','減少動畫']].map(([k,t])=>'<button class="flat optionRow" data-pref="'+k+'" aria-pressed="'+!!prefs[k]+'">'+t+'<span>'+(prefs[k]?'開啟':'關閉')+'</span></button>').join('')+
 '<h3>快捷鍵</h3><p>數字 1–9 選擇行動，K 看職業，B 開背包，M 逛商店，J 讀旅誌，N 開手記，Page Up／Down 翻頁，P 看同行，S 存讀檔，Esc 返回。每次決策仍由你選。</p><button class="flat" data-modal="help">遊戲規則</button>';
}
function slotData(i){return readLocal(slotKey(i))}
function shelves(){
 let html='<p>行動後自動保存。手動存檔獨立保留，讀取會取代目前的自動進度。'+(testSeed?'編輯器試玩不寫入正式進度。':release==='desktop32'?'桌面版儲存在 Project/saves.json。':'單檔版使用此瀏覽器的本機儲存，與桌面版分開。')+'</p>';
 for(let i=0;i<=3;i++){
  const record=i?slotData(i):s?{state:s}:null,x=record?.state;
  const label=i?'手動存檔 '+i:'自動進度';
  html+='<article class="shelf"><small>'+label+'　'+(record?.date?esc(record.date):'')+'</small><strong>'+(x?esc(hours[x.actions]+' · '+getScene(x).title):'空白欄位')+'</strong>'+(x?'<p>'+esc(x.job)+'　'+x.gold+' G　'+esc((x.life?.team||[]).map(k=>companions[k].name).join('、')||'獨行')+'</p>':'')+'<div>'+
   (i&&s&&!home?'<button class="flat" data-write="'+i+'">'+(x?'覆寫':'儲存')+'</button>':'')+
   (x&&(i||home)?'<button class="flat" data-load="'+i+'">'+(i?'讀取':'繼續旅程')+'</button>':'')+'</div></article>';
 }
 return html;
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
 if(!stored)notify('無法寫入存檔，請檢查瀏覽器設定。');
 return stored;
}
function decideUX(i,verified=false){
 const sc=getScene(s),c=sc.choices[i];if(!c)return;
 const consequence=(c.spend&&qty(s,c.spend)===1&&['ink','bread','z2_tea'].includes(c.spend)||c.ink?.bag?.bread===-1&&qty(s,'bread')===1)?'這會用掉最後一份物品。':s.node==='battleWin'&&c.flags?.keptBell?'守鐘人將死亡，無法再作證。':c.flags?.soldRain?'這段童年記憶會從之後的對話中消失。':c.effect?.visit?.[1]===-1?'這會傷害私交，同行者可能立即離開。':c.flags?.firstAggression?'你將主動開戰。'+(c.hint||''):c.ending?'這會結束本章。':c.time&&s.actions===5?'這會用完最後一個時段，接下來只能出城。':'';
 if(!verified&&consequence)return promptBox('確定這個選擇？',c.text+'　'+consequence,'確定選擇',()=>decideUX(i,true));
 const prev=persona(s),oldRank=rankOf(s),x=choose(s,c);
 if(!c.free&&s.node!=='hub'&&sc.text)x.reading=[...(s.reading||[]),{at:s.actions,title:sc.title,who:sc.speaker,text:sc.text,answer:c.text}].slice(-60);
 if(!commit(x)||oldRank<rankOf(x))return;
 if(c.flags?.soup||c.flags?.worked||c.flags?.courier)notify(x.pack.book.at(-1).title);
 else if(c.time&&x.life.diary.at(-1)?.at===x.actions)notify(x.life.diary.at(-1).text);
 else if(c.effect)notify(watchwords(s));else if(persona(s)!==prev)notify('人格印象已改變 · '+persona(s));else if(c.discover)notify('秘密已發現 · '+c.discover);
}
function quickMeet(){
 if(s.actions>=6)return '';
 return '<div class="localDesk"><button class="flat" data-nav="map">返回地圖 ↑</button><button class="flat" data-modal="calendar">查看時限</button></div>'+supplyButton(s)+trainingLink()+mapLinks(s,esc);
}
function start(){CleanupTheater();s=base();s.node='fire337';s.run337=Date.now();home=false;overlay=null;if(!save())notify('無法自動存檔。');render();window.scrollTo(0,0)}
app.addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t||t.disabled)return;const d=t.dataset;if(overlay&&!t.closest('.overlay'))return;
 if(t.closest('.gallery342')&&['atlas342','films342'].includes(overlay))return handle342(t);
 if(d.modal==='atlas342'||d.modal==='films342'){
  if(overlay==='atlas342'||overlay==='films342')return swap342(d.modal);
  back342={};reset342(d.modal==='films342'?'film':'cast')
 }
 if(d.master340)return switchSound340();
 if(d.sample340)return;
 if(d.voice341)return selectChoice341(d.voice341);
 if(d.return340)return parent340();
 if(d.battle)recent340=d.battle;
 if(d.page339&&!overlay){if(t.getAttribute('aria-disabled')!=='true')turn339(d.page339);return}
 if(d.filter339&&overlay==='journal337')return filterBoard339(d.filter339);
 if(d.action==='close')return closeBook();
 if(d.action==='accept'){const fn=pending.fn;pending=null;overlay=null;app.querySelector('.overlay')?.remove();fn();return}
 if(d.diff337&&s&&overlay==='settings'){s=difficulty337(s,d.diff337);if(!save())notify('難度未能保存');openBook('settings',true);return}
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
  if(slotData(d.write))promptBox('覆寫存檔 '+d.write+'？','將替換此欄原有進度。','覆寫',storeNow);else storeNow();return;
 }
 if(d.load){
  const x=d.load==='0'?s:slotData(d.load)?.state;
  if(!x)return notify('找不到這份存檔。');
  const resume=()=>{CleanupTheater();s=migrate335(x);syncClock(s);weave(s);initCompany(s);initPack(s);apprenticeship(s);home=false;overlay=null;restoringIntro=true;try{render()}finally{restoringIntro=false}window.scrollTo(0,0);if(!save())notify('無法更新自動進度。')};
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
 else if(d.choice!==undefined)decideUX(+d.choice);
 else if(d.battle==='kill')return promptBox('確定格殺？','這次選擇無法挽回。','格殺',()=>commit(battle(s,'kill')));
 else if(d.battle==='retreat')return promptBox('確定退出戰鬥？',s.battle.kind?.startsWith('duel_')?'依撤離分支繼續，不獲得報酬。':s.battle.kind==='drill'||s.battle.kind==='ferry'?'時段已消耗，無法重開，也無法取得報酬。':'將進入戰敗支線，劇情繼續。','退出戰鬥',()=>commit(battle(s,'retreat')));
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
 if(e.repeat||overlay||e.altKey||e.ctrlKey||e.metaKey)return;
 if(!home&&['PageUp','PageDown'].includes(e.key)&&page339&&!page339.full&&page339.pages.length>1){
  const up=e.key==='PageUp';
  if(up?page339.i>0:page339.i<page339.pages.length-1){e.preventDefault();play340('paper');turn339(up?'prev':'next')}return
 }
 const book={n:'journal337',k:'path',b:'bag',m:'shop',j:'log',p:'team',s:'saves'}[e.key.toLowerCase()];
 if(book==='journal337')filter339='all';if(book==='shop')shopMode='buy';if(book&&(!home||book==='saves')){e.preventDefault();play340(book==='journal337'||book==='log'?'paper':'tap');openBook(book);return}
 if(home||!/^[1-9]$/.test(e.key))return;
 e.preventDefault();app.querySelectorAll('[data-choice],[data-battle]')[Number(e.key)-1]?.click();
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
