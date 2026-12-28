// 下冊 v6 第 41–46、52 頁。書中事件與讀者所知分開，存檔中的舊欄位仍是舊事件編輯器的介面。
const R337=bookData.rules337||edition335.rules337;
const fires337=structuredClone(content360.systems.fires337);
const routes337=structuredClone(content360.systems.routes337);
const peers337=structuredClone(content360.systems.peers337);
const endings337=structuredClone(content360.systems.endings337);
const proof337=content360.systems.proofs.map(([id,name,left,right,a,b])=>[id,name,left,right,s=>read360(a,s),s=>read360(b,s)]);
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
  LUC:{2:f.lucienSourceHeard??(v.lucien===1),4:v.lucien===1&&hasPrayer335(s),5:!!cases.dead,6:f.lucienLime350,7:!!f.heardWhisper,9:f.Loin_PrepaidDeath||hasMate(s,'lorin')&&hasMate(s,'lucien'),10:f.seen_thanksOnly},
  LOI:{2:f.lorinKey350||f.miloAccepted,5:false}
 };
 if(Object.hasOwn(checks[code]||{},i))return !!checks[code][i];
 if(code!=='LOI')return true;
 if(i===4)return !!f.lorinProfession;
 if(i===7)return !!(f.Loin_PrepaidDeath&&f.palmSeen);
 if(i===8)return !!f.boatFavor;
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
  take(s,'bone337');ledgerEntry(s,lines360.complete337.note)
 }
 applyEffects360(content360.effects.onRecord,s,c,old);
 if(c.giveTea){f.teaLorin=true;remember(s,'lorin',lines360.complete337.teaLorin)}
 if(c.roll&&s.last&&s.last.dice===undefined)s.last=null;
 if(c.trial==='siege337'||c.trial==='red337')s.flags[c.trial]=true;
 if(n==='cordon'&&!['battle','breach'].includes(s.node)||c.flags?.departure&&f.truce)recordRoute337(s,'siege337','negotiated');
 if(n==='redNotice337'&&f.redClosed&&!f.red337)recordRoute337(s,'red337','negotiated');
 if(n==='drill'&&c.kind337==='spare'){
  recordRoute337(s,'drill','negotiated');prize337(s,'charm337');earn(s,4,lines360.complete337.drill);
  s.discovered.push(lines360.complete337.drill_2)
 }
 if(n==='ferry'&&c.settle&&s.node==='report'&&s.last?.margin>=0){recordRoute337(s,'ferry','negotiated');s.discovered.push('小名迴圈');f.ferryPeace=true}
 if(s.node==='ink:song'&&!s.WorldState?.encounters?.patrol){
  recordRoute337(s,'duel_z2_bell','negotiated');f.boatFavor=true;earn(s,4,'兩張船票')
 }
 if(n==='battleWin'){
  if(c.flags?.keptBell){
   recordRoute337(s,'bell','kill_take_bell');f.lucienBreak=true;f.killedKeeper=true;
   if(hasMate(s,'lucien'))leaveParty(s,'lucien','祭壇格殺',lines360.complete337.battleWin);
   prize337(s,'bone337');s.hidden.rep=Math.min(100,s.hidden.rep+3)
  }else{
   recordRoute337(s,'bell','subdued');f.sparedKeeper=true;prize337(s,'hammer337');
   if(hasMate(s,'lucien')){s.web.bonds.lucien.guard=Math.min(10,s.web.bonds.lucien.guard+1);remember(s,'lucien',lines360.complete337.battleWin_2)}
  }
 }
 if(s.node==='bargain'&&!s.WorldState?.encounters?.bellkeeper){
  recordRoute337(s,'bell','negotiated');if(!s.path.fights.some(t=>t.kind==='bell'&&t.outcome==='peace'))earn(s,4,lines360.complete337.bell)
 }
 afterChoice350(s,c,old);
 if(s.flags.endAwake&&s.flags.time_rift&&!s.discovered.includes(lines360.complete337.endAwake))s.discovered.push(lines360.complete337.endAwake);
 return journal337(derive336(s))
}
function draw337(s,c,rng){
 const r=c.roll,rule=content360.systems.checks,tag=rule.advantageFlags[s.node];
 const adv=r.adv||!!s.flags[tag]||s.node==='ink:shore'&&worn(s,'z2_oar');
 const dice=Array.from({length:adv?rule.advantage:rule.normal},()=>Math.min(rule.sides,1+Math.floor(rng()*rule.sides)));
 const roll=[...dice].sort((a,b)=>b-a).slice(0,rule.keep).reduce((a,b)=>a+b,0);
 const bonus=r.bonus??(mod(s.attr[r.stat])+gear(s,r.stat)+(s.skills.includes(r.skill)?rule.trained:0)+(worn(s,'charm337')&&r.skill==='說服'?1:0));
 const total=roll+bonus,dc=r.dc,margin=total-dc;
 return {dice,roll,bonus,total,dc,margin,result:margin>=rule.special?'特殊成功':margin>=0?'成功':'失敗',label:stats[r.stat]+'・'+r.skill}
}
function pressure337(s,c,raw){
 const x=structuredClone(s);x.push337={choice:c,raw};x.last=raw;return x
}
function choose(s,c,rng=Math.random){
 if(s.arc)return advanceArc(s,c,rng);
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
  if(raw.margin<0&&raw.margin>=-content360.systems.checks.pushMargin&&s.sp>0)return pressure337(s,c,raw)
 }
 const x=chooseCore337(s,c,rng,raw);if(x===s)return s;
 return complete337(x,c,s)
}
function extra337(s){
 const n=s.node,f=s.flags;
 if(s.push337){
  const r=s.push337.raw;
  return {title:lines360.extra337.title,speaker:r.label,art:'guild',cast:['hero'],text:'還差 '+(-r.margin)+lines360.extra337.note,choices:[...(s.sp?[{text:lines360.extra337.choices,push337:'spend',to:n}]:[]),{text:lines360.extra337.choices_2,push337:'pass',to:n}]}
 }
}
function flow337(s,sc){
 const n=s.node,f=s.flags,team=s.life?.team||[],room=short337(s);
 const add=line=>sc.text+='\n'+line;
 const use=c=>{delete c.cost;delete c.time;delete c.free;c.short=true;c.hint=lines360.flow337.note+(c.hint?' · '+c.hint:'')};
 if(n==='hub'&&s.actions<6){
  sc.choices=sc.choices.filter(c=>{
   if(!R337.shortSites.some(id=>c.to?.startsWith(id)))return true;
   if(!room)return false;
   delete c.cost;delete c.free;c.hint=lines360.flow337.hub;return true
  });
  if(s.place==='guild'&&!f.redClosed)sc.choices.splice(-2,0,{text:lines360.flow337.guild,to:'redNotice337',hint:room?lines360.flow337.guild_2:lines360.flow337.guild_3});
  if(s.place==='market'&&room&&!f.merchantMet&&s.actions>0&&s.actions<5&&!canTrade(s))sc.choices.splice(-2,0,{text:lines360.flow337.market,to:'hub',flags:{marketTip337:true},short:true,hint:lines360.flow337.note});
  if(hasMate(s,'lorin')&&s.slot===1&&qty(s,'z2_tea')&&!f.teaLorin)sc.choices.splice(-2,0,{text:lines360.flow337.teaLorin,to:'hub',giveTea:true,spend:'z2_tea',hint:lines360.flow337.teaLorin_2});
  for(const c of sc.choices)if(c.to==='drill'){delete c.cost;c.hint=lines360.flow337.hub_2}
  if(!room)sc.voice=(sc.voice||'')+lines360.flow337.hub_3;
 }
 if(n.startsWith('case_')||['merchant','merchant2','merchantFail','ferry'].includes(n)){
  for(const c of sc.choices)if(c.time)use(c);
  if(!room)sc.choices=[{text:lines360.flow337.text,to:'hub',free:true}];
 }
 if(n==='ferry')for(const c of sc.choices)if(c.settle){
  delete c.gold;c.hint=lines360.flow337.ferry;c.roll={stat:'cha',skill:'說服',dc:trials.ferry.talk,success:'report',fail:'battle',adv:s.job==='渡夢人'||worn(s,'z2_oar')};
 }
 if(n==='drill'){
  sc.choices[0].time=0;sc.choices[0].hint=lines360.flow337.drill;
  sc.choices.splice(1,0,{text:lines360.flow337.drill_2,to:'hub',flags:{drill:true},kind337:'spare',hint:lines360.flow337.drill_3});
  add(lines360.flow337.drillRule);
  if(room)sc.choices.splice(2,0,{text:lines360.flow337.advancedDrill,to:'battle',trial:'drill',kind337:'advanced',flags:{drill:true},short:true,hint:lines360.flow337.note+' · '+lines360.flow337.drillReward});
  else add(lines360.flow337.drillLocked);
 }
 if(n==='philo'&&s.actions<windows.library) add(lines360.flow337.philo);
 if(n==='lucien')add(lines360.flow337.lucien);
 if(n==='visit_lucien')add(rules350.choices.privatePrayer);
 if(n==='visit_philo'||n==='folio')add(lines360.flow337.visit_philo);
 if(n==='ink:shore'||n==='ink:sister'){
  const j=sc.choices.findIndex(c=>c.to==='battle');
  if(j>=0){
   const m=structuredClone(sc.choices[j]);delete m.ink.encounter;m.to='ink:song';m.roll={stat:'cha',skill:'說服',dc:trials.duel_z2_bell.talk,success:'ink:song',fail:'ink:drift',adv:worn(s,'z2_oar')||s.job==='渡夢人'};
   m.text=lines360.flow337.note_2;m.hint=lines360.flow337.note_3;m.ink.useKey+='_talk';sc.choices.push(m);
   if(n==='ink:shore'&&s.gold>=4)sc.choices.push({...m,ink:{...m.ink,useKey:m.ink.useKey+'_pay'},text:lines360.flow337.text_2,gold:-4,roll:null})
  }
 }
 append360(s,sc,'siege');
 if(n==='bargain'&&f.sparedKeeper){
  sc.text=lines360.flow337.bargain;
  add(lines360.flow337.bargain_2+(hasMate(s,'lucien')?lines360.flow337.bargain_3:'')+(hasMate(s,'elin')?lines360.flow337.bargain_4:''));
 }
 if(n==='pennyWrite'&&f.killedKeeper){
  sc.text=sc.text.replace(lines360.flow337.pennyWrite,lines360.flow337.pennyWrite_2);
  sc.choices[0].text=lines360.flow337.pennyWrite_3;
  sc.choices[1].text=lines360.flow337.pennyWrite_4
 }
 if(n==='pennyReply'&&f.killedKeeper){
  sc.text=lines360.flow337.pennyReply+(f.pennyFile?lines360.flow337.pennyFile:f.pennyKitchen?lines360.flow337.pennyKitchen:f.pennyPaid?lines360.flow337.pennyPaid:lines360.flow337.pennyPaid_2)
 }
 if(n==='resolve'&&f.killedKeeper)add(lines360.flow337.resolve);
 if(n==='end'&&f.endAwake&&f.time_rift)add(lines360.flow337.end);
 if(n==='report'&&s.path.fights.at(-1)?.kind==='ferry'&&f.ferryPeace)add(lines360.flow337.report);
 for(const c of sc.choices){
  if(c.flags?.firstAggression)c.hint=lines360.flow337.note_4;
  if(c.roll){
   c.roll={...c.roll};
   const r=c.roll;
   if(!n.startsWith('ink:')&&n!=='ferry')r.dc=R337.dc[n]??(r.dc>=14?11:r.dc>=11?9:7);
   if(n==='altar'&&(f.delivered||hasPrayer335(s)||f.archive||f.order_forgery||f.bellLime))r.dc=7;
   if((n==='road'&&s.job==='遊俠')||(n==='merchant'&&s.job==='神官')){c.to=r.success;c.hint=lines360.flow337.road;if(n==='merchant')c.flags={...c.flags,portraitExamined:true};delete c.roll}
  }
  if(n==='rubbing'&&hasMate(s,'philo')&&c.time){delete c.time;c.hint=lines360.flow337.rubbing}
 }
 return sc
}
