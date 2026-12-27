// 下冊 v6 第 41–46、52 頁。書中事件與讀者所知分開，存檔中的舊欄位仍是舊事件編輯器的介面。
const R337=bookData.rules337||edition335.rules337;
const fires337=['fire337','bowl337','spoon337','cloth337','salt337'];
const routes337={bell:'bellkeeper',ferry:'ferryman',drill:'drill',duel_z2_bell:'patrol',siege337:'siege',red337:'red'};
const peers337={elin:'ELN',philo:'PHL',vera:'VER',lucien:'LUC',lorin:'LOI'};
const endings337={'空座之邀':'invite','未完成的朝聖':'pilgrimage','醒來的人':'awake','反轉的注視':'reversed','三人份的天明':'milo_dawn'};
const proof337=[
 ['order_forgery','軍令篡改鐵證','未蓋紅蠟的討伐軍令','法官原稿還寫著「保全證人」。',s=>s.flags.sawOrder||s.flags.command337,s=>s.flags.writ],
 ['forged_manuscript','洗名偽造鐵證','佚名的古稿，封面標著三百年前。','菲洛的環杖暗記標出三十年前才有的精靈新詞。',s=>s.flags.archive||s.flags.copy||s.flags.sawManuscript,s=>s.flags.Philo_Neologism],
 ['prayer_forgery','改禱滅口鐵證','印行的禱詞寫著「降臨」。','無封蠟的「別來」與鐘口生石灰蝕痕。',s=>s.flags.printPrayer,s=>hasPrayer335(s)&&s.web.visits.lucien===1&&s.flags.bellLime],
 ['time_rift','時間裂縫筆記','尚未到來的日期與畫背封存徽記。','守鐘人記得，昨天畫裡還沒有那隻手。',s=>s.flags.canvasSeal,s=>s.flags.portraitChanged]
];
function relation337(s){
 const f=s.flags,v=s.web?.visits||{},a={};
 for(const k of Object.keys(peers337)){
  const meet=k==='lorin'?f.miloAccepted||f.lorinMet350||f.palmSeen:!!f[k+'Met'];
  const pledge={elin:v.elin===1&&f.truce&&!f.concealed,philo:f.Philo_Neologism,vera:v.vera===1,lucien:v.lucien===1&&hasPrayer335(s),lorin:f.miloShared||f.teaLorin}[k];
  a[k]=pledge?2:meet?1:0
 }
 return a
}
function visibleCard337(s,code,i){
 const f=s.flags;
 const v=s.web?.visits||{},cases=s.web?.cases||{};
 // Witness cards carry actual evidence. Meeting someone alone cannot reveal a late confession.
 const checks={
  ELN:{4:f.writ&&f.sawOrder,5:f.sawBlankRoll350||v.elin===1,6:f.seen_snowDoor||f.seen_inkLine,7:cases.dwarf===1||!!cases.human,8:f.copy&&f.truce,9:s.life?.work?.stretcher&&f.bandage},
  PHL:{4:v.philo===1,5:s.actions>=2&&f.philoMet,7:f.philoLime350,8:f.copy||s.life?.work?.handoff,9:f.Philo_Neologism},
  VER:{3:f.Vera_SelfSave||hasMate(s,'elin')&&hasMate(s,'vera'),4:false,5:f.Vera_SelfSave,7:f.Vera_SelfSave||f.coldWaxRecognized,8:!!cases.fae,9:f.veraCordon350},
  LUC:{2:v.lucien===1,4:v.lucien===1&&hasPrayer335(s),5:!!cases.dead,6:f.lucienLime350,7:!!f.heardWhisper,9:f.Loin_PrepaidDeath||hasMate(s,'lorin')&&hasMate(s,'lucien'),10:f.seen_thanksOnly},
  LOI:{2:f.lorinKey350||f.miloAccepted,5:false}
 };
 if(Object.hasOwn(checks[code]||{},i))return !!checks[code][i];
 if(code!=='LOI')return true;
 if(i===4)return !!f.lorinProfession;
 if(i===7)return !!(f.Loin_PrepaidDeath&&f.palmSeen);
 if(i===8)return !!(f.boatFavor||f.watchTold);
 if(i===9)return !!(f.sawShoes&&f.boatAsked);
 if(i===10)return !!(f.miloShared&&f.watchTold);
 return true
}
function journal337(s){
 const f=s.flags,w=s.WorldState??={},k=s.Knowledge??={},l=s.ItemLedger??={};
 w.encounters??={};w.difficulty??=R337.difficulty;w.shortUsed??=[];
 Object.assign(w,{day:s.day,slot:['day','dusk','night'][s.slot],short_slot_left:+short337(s),truce_signed:!!f.truce_signed||!!f.truce,
  library_sealed:s.actions>=2,milo_guarded:!!f.miloKept,soup_delivered:!!f.delivered,vera_sent_piano_copy:!!s.life?.work?.handoff,
  north_throne_rumor:!!f.northRumor,venus_detachment_stage:f.registered||['guild','guild2'].includes(s.node)?1:0});
 street338(s);
 const tiers=relation337(s),cards=[];
 for(const [id,code] of Object.entries(peers337)){
  const limit=tiers[id]*5;
  for(let i=1;i<=10;i++){
   const witnessed=code==='LOI'&&[7,8,9,10].includes(i)&&limit>0;
   if((i<=limit||witnessed)&&visibleCard337(s,code,i))cards.push(code+'_'+String(i).padStart(2,'0'))
  }
 }
 if(f.registered||['guild','guild2'].includes(s.node))for(let i=1;i<=10;i++)cards.push('V09_'+String(i).padStart(2,'0'));
 Object.assign(k,{seen_painting_hand:!!(f.sawHand||f.portraitExamined||f.portrait),read_drawer_original:!!f.writ,known_lime_marks:!!f.bellLime,
  saved_last_page:!!f.copy,vera_coin_owned:!!f.coin,private_prayer_kept:hasPrayer335(s)&&s.web?.visits?.lucien===1,
  flags:Object.keys(f).filter(x=>!!f[x]&&/^(?:C3_|Elinor_|Philo_|Vera_|Lucien_|Loin_|Encounter_|street_|Ext_|NightMarket_|Giant_|Clay_)/.test(x)).sort(),
  linked_proofs:proof337.filter(r=>f[r[0]]).map(r=>r[0]),venus_whisper_heard:!!f.heardWhisper,ch1_ending:endings337[s.ending]||null,tiers,cards});
 l.black_rye_bread={owned:qty(s,'bread'),consumed_in_combat:l.black_rye_bread?.consumed_in_combat||0,shared_milo:!!(f.breadHanded||f.miloShared)};
 l.squid_ink={owned:qty(s,'ink'),used_for_roster:!!(f.inkSpent||f.inkCopy||f.deposited)};
 l.ginger_tea={owned:qty(s,'z2_tea'),given:!!f.teaLorin};
 const bought=id=>s.pack?.bought?.[today(s,id)]||0;
 l.daily_trade_bought={linen_roll:bought('linenRoll'),sea_salt:bought('salt'),squid_ink:bought('ink')};
 return journal350(s)
}
function short337(s){return s.actions<6&&!s.flags.departure&&!s.WorldState?.shortUsed?.includes(s.actions)}
function link337(s,id){
 const row=proof337.find(r=>r[0]===id);
 if(!row||s.flags[id]||!row[4](s)||!row[5](s))return s;
 const x=structuredClone(s);x.flags[id]=true;x.discovered.push(row[1]);return journal337(x)
}
function migrate337(s){
 if(!s.rulesVersion){
  for(const [k,n] of [['des',22],['fai',23]])if(Number.isFinite(s.hidden?.[k]))s.hidden[k]=Math.max(0,s.hidden[k]-n);
  if(s.life?.left?.lucien==='因你先拔劍而離開')s.flags.lucienBreak=true;
  if(s.battle){s.battle.energy??=0;s.battle.poise??=0;s.battle.maxEnemy??=Math.max(s.battle.enemy,trials[s.battle.kind||'bell']?.hp||1)}
 }
 upgrade350(s);return journal337(derive336(s))
}
function recordRoute337(s,k,mode){
 const id=routes337[k];if(!id)return;
 const w=s.WorldState??={};w.encounters??={};
 if(w.encounters[id])return;
 w.encounters[id]=mode;
 const suffix={negotiated:'Negotiated',subdued:'Subdue',kill:'Kill',kill_take_bell:'Kill'}[mode];
 if(suffix)s.flags['Encounter_'+id+'_'+suffix]=true;
}
function complete337(s,c,old){
 const n=old.node,f=s.flags;
 if(c.short){if(!short337(old))return old;const w=s.WorldState??={};(w.shortUsed??=[]).push(old.actions)}
 if(c.flags?.bellReturned&&qty(s,'bone337')){
  if(worn(s,'bone337'))delete s.pack.worn.weapon;
  take(s,'bone337');ledgerEntry(s,'把小鐘歸還給守鐘人的弟弟')
 }
 if(n==='merchant')f.sawHand=true;
 if(n==='elin'||n==='orders')f.sawOrder=true;
 if(n==='philo'||n==='visit_philo')f.sawManuscript=true;
 if(n==='lucien'||n==='visit_lucien')f.printPrayer=true;
 if(n==='portraitReveal'||n==='portraitSketch')f.portraitChanged=true;
 if(n==='ink:night'&&s.node==='ink:bread')f.breadHanded=true;
 if(c.spend==='ink')f.inkSpent=true;
 if(c.giveTea){f.teaLorin=true;remember(s,'lorin','她捧著茶，慢慢把兩隻手都攏了上去。')}
 if(c.roll&&s.last&&s.last.dice===undefined)s.last=null;
 if(c.trial==='siege337'||c.trial==='red337')s.flags[c.trial]=true;
 if(n==='cordon'&&!['battle','breach'].includes(s.node)||c.flags?.departure&&f.truce)recordRoute337(s,'siege337','negotiated');
 if(n==='redNotice337'&&f.redClosed&&!f.red337)recordRoute337(s,'red337','negotiated');
 if(n==='drill'&&c.kind337==='spare'){
  recordRoute337(s,'drill','negotiated');prize337(s,'charm337');earn(s,4,'木匠的謝意');
  s.discovered.push('軍工舊聞・劍偶的臉是木匠親手刻的。')
 }
 if(n==='ferry'&&c.settle&&s.node==='report'&&s.last?.margin>=0){recordRoute337(s,'ferry','negotiated');s.discovered.push('小名迴圈');f.ferryPeace=true}
 if(s.node==='ink:song'&&!s.WorldState?.encounters?.patrol){
  recordRoute337(s,'duel_z2_bell','negotiated');f.boatFavor=true;earn(s,4,'兩張船票')
 }
 if(n==='battleWin'){
  if(c.flags?.keptBell){
   recordRoute337(s,'bell','kill_take_bell');f.lucienBreak=true;f.killedKeeper=true;
   if(hasMate(s,'lucien'))leaveParty(s,'lucien','祭壇格殺','他放下藥箱，回身跪在石階上。');
   prize337(s,'bone337');s.hidden.rep=Math.min(100,s.hidden.rep+3)
  }else{
   recordRoute337(s,'bell','subdued');f.sparedKeeper=true;prize337(s,'hammer337');
   if(hasMate(s,'lucien')){s.web.bonds.lucien.guard=Math.min(10,s.web.bonds.lucien.guard+1);remember(s,'lucien','「下回，能不能早一點收手？」')}
  }
 }
 if(s.node==='bargain'&&!s.WorldState?.encounters?.bellkeeper){
  recordRoute337(s,'bell','negotiated');if(!s.path.fights.some(t=>t.kind==='bell'&&t.outcome==='peace'))earn(s,4,'守鐘人的口述')
 }
 afterChoice350(s,c,old);
 if(s.flags.endAwake&&s.flags.time_rift&&!s.discovered.includes('時間裂縫・末欄留空'))s.discovered.push('時間裂縫・末欄留空');
 return journal337(derive336(s))
}
function draw337(s,c,rng){
 const r=c.roll,tag={orders:'order_forgery',merchant:'time_rift',altar:'forged_manuscript',anger:'prayer_forgery',cordon:'order_forgery'}[s.node];
 const adv=r.adv||!!s.flags[tag]||s.node==='ink:shore'&&worn(s,'z2_oar');
 const dice=Array.from({length:adv?3:2},()=>Math.min(6,1+Math.floor(rng()*6)));
 const roll=[...dice].sort((a,b)=>b-a).slice(0,2).reduce((a,b)=>a+b,0);
 const bonus=r.bonus??(mod(s.attr[r.stat])+gear(s,r.stat)+(s.skills.includes(r.skill)?2:0)+(worn(s,'charm337')&&r.skill==='說服'?1:0));
 const total=roll+bonus,dc=r.dc,margin=total-dc;
 return {dice,roll,bonus,total,dc,margin,result:margin>=5?'特殊成功':margin>=0?'成功':'失敗',label:stats[r.stat]+'・'+r.skill}
}
function pressure337(s,c,raw){
 const x=structuredClone(s);x.push337={choice:c,raw};x.last=raw;return x
}
function choose(s,c,rng=Math.random){
 if(s.push337){
  if(!['spend','pass'].includes(c.push337)||c.push337==='spend'&&!s.sp)return s;
  const old=structuredClone(s),{choice,raw}=old.push337;delete old.push337;
  if(c.push337==='spend'){old.sp--;raw.margin=0;raw.bonus+=raw.dc-raw.total;raw.total=raw.dc;raw.result='孤注一擲'}
  return complete337(chooseCore337(old,choice,rng,raw),choice,old)
 }
 if(c.short&&!short337(s))return s;
 let raw;
 if(c.roll){
  raw=draw337(s,c,rng);
  if(raw.margin<0&&raw.margin>=-2&&s.sp>0)return pressure337(s,c,raw)
 }
 const x=chooseCore337(s,c,rng,raw);if(x===s)return s;
 return complete337(x,c,s)
}
function extra337(s){
 const n=s.node,f=s.flags;
 if(s.push337){
  const r=s.push337.raw;
  return {title:'檢定・孤注一擲',speaker:r.label,art:'guild',cast:['hero'],text:'還差 '+(-r.margin)+' 點。你可以多花一點力氣，試著把話說完。',choices:[...(s.sp?[{text:'用 1 SP 補足差額。',push337:'spend',to:n}]:[]),{text:'接受這次結果。',push337:'pass',to:n}]}
 }
 if(!fires337.includes(n)&&n!=='redNotice337')return;
 const {labels,...ref}=storyIndex335[n],choices=[];
 const line=(i,to,flags={},ext={})=>choices.push({text:labels[i],flags,to,...ext});
 if(n==='fire337'){line(0,'bowl337',{warmed337:true});line(1,'bowl337',{coals337:true})}
 else if(n==='bowl337')for(const [i,t] of fires337.slice(2).entries())line(i,t,{[t]:true});
 else if(n==='redNotice337'){
  line(0,'hub',{redClosed:true},{free:true});
  if(short337(s))line(1,'battle',{redClosed:true},{short:true,trial:'red337',hint:'街巷短時 · 醒夢露與強化素材'});
  line(2,'hub',{},{free:true})
 }else line(0,'dream1');
 return {...ref,cast:[...ref.cast],choices}
}
function flow337(s,sc){
 const n=s.node,f=s.flags,team=s.life?.team||[],room=short337(s);
 const add=line=>sc.text+='\n'+line;
 const use=c=>{delete c.cost;delete c.time;delete c.free;c.short=true;c.hint='街巷短時 ×1'+(c.hint?' · '+c.hint:'')};
 if(n==='hub'&&s.actions<6){
  sc.choices=sc.choices.filter(c=>{
   if(!R337.shortSites.some(id=>c.to?.startsWith(id)))return true;
   if(!room)return false;
   delete c.cost;delete c.free;c.hint='街巷短時 · 決定時才扣除';return true
  });
  if(s.place==='guild'&&!f.redClosed)sc.choices.splice(-2,0,{text:'公會紅單・西郊礦坑',to:'redNotice337',hint:room?'避戰免費／應戰耗短時':'可交給衛兵'});
  if(s.place==='market'&&room&&!f.merchantMet&&s.actions>0&&s.actions<5&&!canTrade(s))sc.choices.splice(-2,0,{text:'替賣鹽的攤主問路，記下畫商的攤位。',to:'hub',flags:{marketTip337:true},short:true,hint:'街巷短時 ×1'});
  if(hasMate(s,'lorin')&&s.slot===1&&qty(s,'z2_tea')&&!f.teaLorin)sc.choices.splice(-2,0,{text:'雨落在袖口。把一杯薑糖茶留給洛茵暖手。',to:'hub',giveTea:true,spend:'z2_tea',hint:'消耗薑糖茶 ×1'});
  for(const c of sc.choices)if(c.to==='drill'){delete c.cost;c.hint='免費演練 · 收手或拆解'}
  if(!room)sc.voice=(sc.voice||'')+'　這半日的街巷短時已用完。';
 }
 if(n.startsWith('case_')||['merchant','merchant2','merchantFail','ferry'].includes(n)){
  for(const c of sc.choices)if(c.time)use(c);
  if(!room)sc.choices=[{text:'這半日的短時已用完，先回地圖。',to:'hub',free:true}];
 }
 if(n==='ferry')for(const c of sc.choices)if(c.settle){
  delete c.gold;c.hint='街巷短時 ×1 · 交涉成功得小名迴圈';c.roll={stat:'cha',skill:'說服',dc:trials.ferry.talk,success:'report',fail:'battle',adv:s.job==='渡夢人'||worn(s,'z2_oar')};
 }
 if(n==='drill'){
  sc.choices[0].time=0;sc.choices[0].hint='【亮刃】強化發條核心與賞金';
  sc.choices.splice(1,0,{text:'避開木偶的臉，移劍收手。',to:'hub',flags:{drill:true},kind337:'spare',hint:'【留手】木雕護符 · 4 經驗'});
 }
 if(n==='philo')add('「古稿落款三百年前，譯者那一行卻空著。十二日一早封館，今晚就得把末頁搶出來。」');
 if(n==='lucien')add('施粥棚旁貼著一份聖座印行的禱詞。末行兩個大字是「降臨」。');
 if(n==='visit_lucien')add(rules350.choices.privatePrayer);
 if(n==='visit_philo'||n==='folio')add('她讓你看環杖內圈的字。「這個詞，譯社三十年前才造出來。」');
 if(n==='ink:shore'||n==='ink:sister'){
  const j=sc.choices.findIndex(c=>c.to==='battle');
  if(j>=0){
   const m=structuredClone(sc.choices[j]);delete m.ink.encounter;m.to='ink:song';m.roll={stat:'cha',skill:'說服',dc:trials.duel_z2_bell.talk,success:'ink:song',fail:'ink:drift',adv:worn(s,'z2_oar')||s.job==='渡夢人'};
   m.text='【交涉】問清楚兩張票的去向。';m.hint='成功獲船戶人情';m.ink.useKey+='_talk';sc.choices.push(m);
   if(n==='ink:shore'&&s.gold>=4)sc.choices.push({...m,ink:{...m.ink,useKey:m.ink.useKey+'_pay'},text:'付兩張船票的渡錢。',gold:-4,roll:null})
  }
 }
 if(n==='cordon'&&!f.siege337&&trials.siege337)sc.choices.push({text:'【亮刃】突破先鋒和弓手封鎖。',hint:'軍方密令副本與護具',to:'battle',trial:'siege337'});
 if(n==='battleWin'){
  const data=storyIndex335.battleWin||edition335.finish337;
  sc.text=data.text;sc.title=data.title;
  sc.choices.forEach((c,i)=>{c.text=data.labels[i];c.hint=i?'無法挽回 · 強奪小鐘並失去見證人':'留活口 · 舊鐘錘 · 旅伴留隊'});
 }
 if(n==='bargain'&&f.sparedKeeper){
  sc.text='守鐘人按住腕上的傷口。「她也會夢見你。但每次醒來，她都忘了你的名字。」他將小鐘放在石階上。';
  add('他將舊鐘錘推給你。'+(hasMate(s,'lucien')?'路西恩一面包紮，一面低聲說：「下回，能不能早一點收手？」':'')+(hasMate(s,'elin')?'艾莉諾放下盾。「至少還來得及問他。」':''));
 }
 if(n==='pennyWrite'&&f.killedKeeper){
  sc.text=sc.text.replace('「字可以寫小一點。要給他留個地方簽名。」','「字可以寫小一點。這一行，我想空著。」');
  sc.choices[0].text='請書記收下委託單，留空簽名欄。';
  sc.choices[1].text='請施粥棚的廚房替弟弟留一碗湯。'
 }
 if(n==='pennyReply'&&f.killedKeeper){
  sc.text='隔天清早，孩子正坐在公會的窗臺上。\n'+(f.pennyFile?'書記把蓋好章的存根遞給他。那一行還空著。孩子用手指摸了摸紙上的凹痕。':f.pennyKitchen?'一碗湯擱在他手邊，碗沿還冒著熱氣。「等它涼一點，我就喝。」':f.pennyPaid?'他用新鉗子把燈芯扶正，撥亮了櫃檯上那盞燈。':'他把畫了鐘的紙折起來，自己寫上了今天的日期。')
 }
 if(n==='resolve'&&f.killedKeeper)add('銅鐘不響了。繫鐘的細線斷在那人攤開的手心。');
 if(n==='end'&&f.endAwake&&f.time_rift)add('手記上，你並排寫下畫框的日期和「昨天還沒有手」。最後一欄，你留著沒填。');
 if(n==='report'&&s.path.fights.at(-1)?.kind==='ferry'&&f.ferryPeace)add('門裡的聲音說：「前兩次我還會叫他進屋。第三次，我怕他永遠在趕回家的路。」');
 for(const c of sc.choices){
  if(c.flags?.firstAggression)c.hint='【亮刃】先動武會失去路西恩作證資格。壓服可留隊，格殺決裂。';
  if(c.roll){
   c.roll={...c.roll};
   const r=c.roll;
   if(!n.startsWith('ink:')&&n!=='ferry')r.dc=R337.dc[n]??(r.dc>=14?11:r.dc>=11?9:7);
   if(n==='altar'&&(f.delivered||hasPrayer335(s)||f.archive||f.order_forgery||f.bellLime))r.dc=7;
   if((n==='road'&&s.job==='遊俠')||(n==='merchant'&&s.job==='神官')){c.to=r.success;c.hint='職業專長 · 免檢定';if(n==='merchant')c.flags={...c.flags,portraitExamined:true};delete c.roll}
  }
  if(n==='rubbing'&&hasMate(s,'philo')&&c.time){delete c.time;c.hint='菲洛同行 · 免費解讀'}
 }
 return sc
}
