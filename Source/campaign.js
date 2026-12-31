// All continuation state lives in the run. UI and previews never mutate a save.
const arcBook=content360.journey;
const arcNames={2:'眾生皆有所求',3:'聖徒、異端與劊子手',4:'北境遠征'};
// These records live inside arc so that loading and rewinding use the same facts.
const hearing373=arcBook.hearing,mail373=arcBook.letter734;
function proof373(a,k,source){
 if(!a.exhibits[k]){
  a.exhibits[k]=true;
  (a.proofSources??=[])[k]=source
 }
}
function seal373(a){
 // A v3.7.2 run could only leave wax after a positive check via a duel or silence.
 // Never infer silence at the choice itself, during the duel, or after getting a letter.
 if(a.secret734)return a.secret734;
 const later=a.part===4||['rain','king','deal'].includes(a.id);
 return later&&a.checked&&a.spot&&!a.letter&&!a.rewards.includes(5)&&!a.fates?.ANT_04?'held':'none'
}
function take734(a,source){
 if(a.letter)return;
 a.letter=true;a.letterFrom=source;a.letterUse='held';
 (a.fates??={}).ANT_04='fallen_734';
 if(a.secret734==='held')a.secret734=source==='leverage'?'spent':'released';
 a.journal.push(mail373.sources[source]+'　·　'+(source==='leverage'?mail373.answer:mail373.snow))
}
function sync373(x){
 const a=x.arc;
 a.secret734=seal373(a);
 // All routes into the battlefield, including a thawed v3.7.2 save, observe the same handover.
 if(a.id==='letter'&&!a.letter&&a.secret734!=='held')take734(a,'snow');
 if(a.letter&&!a.letterFrom){
  a.letterFrom=a.rewards.includes(5)?(a.fates?.ANT_04==='subdued_734'?'mercy':'defeat'):a.part===4?'snow':'legacy'
 }
 if(a.letter&&!a.letterUse)a.letterUse=a.roster?'public':a.args.northDeal?'private':'held';
 // Only grant a source that was observed. An old checkmark does not prove how it was earned.
 a.proofSources??=a.exhibits.map(v=>v?'legacy':null);
 a.trialRecord=(Array.isArray(a.trialRecord)?a.trialRecord:[]).filter(t=>t&&Number.isInteger(t.round)&&arcBook.trials[t.round]&&Array.isArray(t.pair)&&Object.hasOwn(hearing373.result,t.result));
 a.pair=[...new Set(a.pair.filter(k=>Number.isInteger(k)&&a.exhibits[k]))].slice(0,2);
 x.Knowledge.trial_sources=[...a.proofSources];
 x.Knowledge.trial_record=structuredClone(a.trialRecord);
 evidence375(x);
 x.Knowledge.wax_734=a.secret734;
 x.ItemLedger.letter_734_source=a.letterFrom||null;
 x.ItemLedger.letter_734_use=a.letterUse||null
}
function journal373(x){
 const a=x.arc,h=hearing373;
 const sources=arcBook.exhibits.flatMap((name,k)=>a.exhibits[k]?['<p>'+esc(name)+'　·　'+esc(h.sources[a.proofSources?.[k]]||h.sources.legacy)+'</p>']:[]);
 const trial=(a.trialRecord||[]).map(row=>{
  const selected=row.pair.map(i=>arcBook.exhibits[i]).join('、');
  return '<p>'+esc(arcBook.trials[row.round][0]+'　'+h.result[row.result]+'　+'+row.delta+(selected?'　'+selected:''))+'</p>'
 });
 const secret=seal373(a);
 const mail=a.letter?('734 密信　'+(mail373.sources[a.letterFrom]||mail373.sources.legacy)+'　·　'+(mail373.uses[a.letterUse]||mail373.uses.legacy)):
  secret==='held'?'護心鏡的裂口　·　已保密，尚未取得信件':'';
 return (sources.length?'<h3>證物來源</h3>'+sources.join(''):'')+(trial.length?'<h3>終審紀錄</h3>'+trial.join(''):'')+(mail?'<h3>霜血舊戰場</h3><p>'+esc(mail)+'</p>':'')
}
function preparePreview373(x,part,seed){
 const a=x.arc;
 const option=seed?.trialKit;
 a.exhibits.fill(option!=='empty'||part!==3);
 if(part===3&&/^no[0-5]$/.test(option))a.exhibits[+option.at(-1)]=false;
 a.proofSources=a.exhibits.map(v=>v?'sample':null);
 if(part!==4)return;
 const key=seed?.mailKit;
 if(key==='held'){a.checked=a.spot=true;a.secret734='held'}
 if(key==='mercy'||key==='defeat'){
  a.checked=a.spot=a.letter=true;a.letterFrom=key;a.letterUse='held';a.rewards.push(5);
  a.fates={ANT_04:key==='mercy'?'subdued_734':'fallen_734'}
 }
}
function localStage(x,sc){
 if(sc.artwork||Object.hasOwn(arcBook.backgrounds,sc.art))return sc;
 const id=x.node;
 // 封館後的兩段對話已由 variants.json 移至酒館。
 if((id==='philo'||id==='philo2')&&sc.art==='inn')return sc;
 // The album and editor use a representative street. A rest stays in the current district.
 if(id==='pause')return {...sc,art:register342.bg[x.place]||'town'};
 let site=scenePlace(id,register342.location);
 if(id.startsWith('ink:')){
  const k=id.slice(4),e=bookData.events.find(e=>e.nodes.some(n=>n.id===k));
  site=register342.location[k]||e?.place
 }
 if(id==='battle')site=fightPlace(cueKey(x).slice(7));
 // The red notice resolves on site. Never change the generic report or chapel fights.
 if(id==='report'&&x.path?.fights?.at(-1)?.kind==='red337')site='mine';
 if(['lucien','lucien2'].includes(id)&&x.place==='gate')site='bridge';
 const art=siteArt(sc.art,site);
 return art===sc.art?sc:{...sc,art}
}
function arcReady(x){
 return x?.node==='end'&&['invite','pilgrimage','awake','reversed'].includes(endings337[x.ending])&&(!x.flags.pennyCase||x.flags.pennyClosed)&&!vState(x).final
}
function arcCopy(x){
 const {anchors,...arc}=x.arc;
 return structuredClone({arc,gold:x.gold,hp:x.hp,hidden:x.hidden,web:x.web,reading:x.reading||[]})
}
function arcAnchor(x,key){x.arc.anchors[key]=arcCopy(x)}
function beginArc(state){
 if(!arcReady(state)||getScene(state).choices.length)return state;
 const x=structuredClone(state),f=x.flags;
 x.node='journey';
 x.arc={part:2,id:'out',season:0,stage:1,date:'742 長夜月',args:{autonomyIntact:true,weirDestroyed:false},
  journal:[],anchors:{},work:{inn:0,craft:0,family:0,cult:0},quests:{},chores:[],rewards:[],stress:0,
  exhibits:[!!f.Lucien_ForeheadTestimony,!!f.bellLime,!!f.Philo_Neologism,false,false,false],
  note:'',allies:[],score:hearing373.initial,round:0,pair:[],trialRecord:[],secret734:'none'};
 x.arc.proofSources=x.arc.exhibits.map((own,i)=>!own?null:i===0?'prayerKept':i===1?'bellWall':f.copy?'page':'name');
 init372(x);arcAnchor(x,2);return journal337(x)
}
// Available through the editor's isolated test seed only, never a menu shortcut.
function arcPreview(x,part,seed){
 x.node='end';x.ending='空座之邀';x.flags.endSeat=true;
 const state=beginArc(journal337(x)),a=state.arc;
 a.sample=true;a.part=part;a.id=({2:'out',3:'report',4:'north'})[part];
 a.date=({2:'742 長夜月',3:'743 初雪月',4:'744 冬'})[part];a.stage=part-1;
 preparePreview373(state,part,seed);a.anchors={};a.note='編輯器試玩樣本，與正式存檔分開。';
 arcAnchor(state,part);return journal337(state)
}
function syncArc(x){
 ledger372(x);sync373(x);
 const a=x.arc;
 if(a.sample)Object.assign(x.VenusState.consent_sources,{pact:'respect',invitation:'stop',milo:'shared'});
 const r=resolveRoutes(x,a.args,arcBook.routes);
 Object.assign(x.Arc1_Meta,{part:a.part,calendar:a.date,ending_id:a.final||null});
 Object.assign(x.WorldState,{venus_detachment_stage:a.stage,part2_settled:!!a.args.settled,cult_devotion:a.work.cult});
 Object.assign(x.VenusState,{venus_detachment_stage:a.stage,venus_consent:r.points,ext_flags:r.ext_flags});
 if(a.final)x.Arc2_WorldSeed=r.Arc2_WorldSeed;
 x.PartyAndCast.endings=a.final?r.companions:{};
 x.VenusState.journey_sources={reunion:!!a.args.honestReunion,identity:!!(a.args.respectedIdentity&&a.args.leftRainOpen),cause:!!(a.args.acceptedCause&&a.args.leftFateOpen)};
 x.ItemLedger.journey_rewards=a.rewards.map(encounterLoot);
 x.WorldState.journey={stance:a.args.stance||null,days:days374(a),public_trust:a.score,new_corpses:a.corpses,cover:a.cover,roster:a.roster||false};
 x.PartyAndCast.antagonists={...a.fates};
 if(a.kingFate)x.PartyAndCast.sewnKing=a.kingFate;
 x.ItemLedger.northern_roster=!!a.roster;
 x.Knowledge.scarlet_message=!!a.scarletMessage;
 x.ItemLedger.blood_pact_442=!!a.pact;
 x.ItemLedger.letter_734=!!a.letter;
 x.ItemLedger.vista_bonds=!!a.bonds;
 x.PartyAndCast.carry_flags.push(...a.rewards.map(n=>n===10?'Vista_Debt_Bonds':'Boss_'+n),...a.allies);
 x.Knowledge.trial_exhibits=arcBook.exhibits.filter((_,i)=>a.exhibits[i]);
 sync374(x,r)
}
// Reconstruct commands on a copy. A stale, forged or unavailable option cannot grant rewards.
function advanceArc(state,choice,rng){
 const x=structuredClone(state),a=x.arc;
 const current=arcScene(x).choices.find(c=>c.key===choice.key&&c.text===choice.text&&c.choiceId===choice.choiceId&&c.stamp375===choice.stamp375);
 if(!current||current.disabled)return state;
 if(a.id!=='trial'||!current.key.startsWith('proof'))a.note='';
 current.run(rng,current);
 if(x.arc===a){
  if(a.id==='ledger'&&!a.tax&&!a.fight){
   const method=state.arc.id==='night'?'night':state.arc.fight?.n===10?'collector':current.key;
   if(b3.tax[method]){a.tax=method;a.journal.push(b3.tax[method])}
  }
  if(state.arc.id==='king'&&a.id==='deal')a.rumor=true
 }
 after372(x,state,current,rng);
 if(!x.arc.fight&&!a.final&&!current.silent&&x.arc===a)a.journal.push(current.text);
 if(x.arc===a&&a.part!==state.arc.part)arcAnchor(x,a.part);
 if(x.arc===a&&state.arc.id==='answer')arcAnchor(x,5);
 return journal337(x)
}
function baseScene375(x){
 const a=x.arc,g=a.args,f=x.flags,h=x.hidden,id=a.id,w=a.work,i=a.season,t=arcBook.tales,season=arcBook.seasons[i];
 const sc={title:'',speaker:'旅途',text:'',choices:[],art:({2:'village',3:'trial',4:'weir'})[a.part],cast:[]};
 const show=(title,text,face='',speaker='旅途',bg='')=>Object.assign(sc,{title,text,face,speaker,art:bg||sc.art});
 const add=(key,text,run,hint='',silent=false)=>sc.choices.push({key,text,run,hint,silent});
 const go=(next,text,fn,hint='')=>add(next,text,rng=>{a.id=next;fn?.(rng)},hint);
 const gain=(k,n)=>h[k]=Math.min(100,(h[k]||0)+n);
 const ally=k=>{if(!a.allies.includes(k))a.allies.push(k)};
 const mark=(k,v)=>{(a.fates??={})[k]=v};
 const road=['war','mediate'].includes(g.stance);
 const march=(p,next,date)=>{a.id=next;a.part=p;a.date=date};
 const fight=(n,next)=>startEncounter(x,n,next);
 const take=(key,text,args)=>{
  const z={...g,...args},r=resolveRoutes(x,z,arcBook.routes);
  if(r.id)add(key,text,()=>{Object.assign(g,args);a.id='final';a.final=r.id})
 };
 const available=k=>present374(x,k);
 if(a.fight)return encounterScene(x,sc,add);
 if(a.cargo?.page)return fieldScene372(x,sc,add);
 if(id==='final'){
  const r=arcBook.routes.find(o=>o.id===a.final),[intro,shot]=arcBook.epilogues[r.id];
  let opening=intro;
  const home=b3.home[settled374(a)];
  if(r.id==='mortal'&&home)opening=home+'\n\n'+intro.split('\n\n')[1];
  if(r.id==='sacrifice'&&!g.cassius)opening='你自己試了試閘裡的鐵環。尺寸正好。一旁的老人解開了妹妹腕上的繩結。\n\n'+intro.split('\n\n')[1];
  if(r.id==='salvation'&&g.peacefulReturn)opening=arcBook.peacefulReturn.intro;
  show('終曲　·　'+r.name,opening+'\n\n'+shot,({mortal:149,desecration:153})[r.id],'餘生',r.id==='mortal'?'village':'z2_port');
  sc.after=r.companions;
  sc.outlook=r.tag?b3.seeds[r.tag].echo:'';
  for(const [k,b] of Object.entries(a.anchors).reverse())add('back'+k,k==='5'?'回到主堰抉擇':'回到第'+k+'部　'+arcNames[k],()=>{
   Object.assign(x,structuredClone(b));x.arc.anchors=Object.fromEntries(Object.entries(a.anchors).filter(([n])=>+n<=+k))
  },'回溯將替換自動存檔，保留圖鑑和手動存檔。',true);
  return sc
 }
 switch(id){
 case 'out':
  show('離開王都','橋頭市集的車轍裡有碎冰。車夫抬起油布，讓你把行李塞到籠子底下。「過了這座橋，公文上就找不到你的住處了。」\n\n你回頭看了一眼。'+({invite:'那把空椅子還在等人。',pilgrimage:'路還沒有走完。',awake:'醒來後留下的空欄，正好夾進行囊。',reversed:'橋另一頭，有人先移開了視線。'})[x.VenusState.ch1_ending],0,'車夫','market');
  if(x.gold>=15){go('work','搭車去灰堰村',()=>x.gold-=15,'40 日 · 15 G');sc.choices.at(-1).local375='cart'}
  go('work','沿路替商隊守夜',()=>{a.stress++;a.note='五十天裡，你學會隔著手套分辨磨損的鉚釘。'},'50 日 · 免車資');sc.choices.at(-1).local375='escort';
  break;
 case 'work':{
  const news=['紅絲劇團把西郊的鐘聲演成勝仗。','兩國商隊帶來了蓋著不同國璽的同一張戰報。','送皮革的人說，鐵堰工錢早從冬糧裡扣了。','第一批戴罪士兵將在初雪後開拔。'];
  show('灰堰村　·　'+season[0],season[2]+'\n\n旅店、手藝或家業，任一項累積三季，封倉後就能留下來。村長把空白的那一行轉向你。「這一季，打算怎麼過？」',97,'雙刻門柱的老木匠');
  const job=(k,label,desc,act)=>add(k,label+'　·　'+w[k]+' 季',rng=>{
   w[k]++;a.id='village';a.chores=[];a.main=2;a.short=2;act(rng);
   g.settled=Math.max(w.inn,w.craft,w.family)>=3
  },desc);
  job('inn','開一間旅店','12–18 G · 收聽行商戰報',rng=>{const n=12+Math.floor(rng()*7);x.gold+=n;a.note='入帳 '+n+' G。'+news[i];a.journal.push(news[i])});
  job('craft','替商隊修補裝備','10 G · 永久強化一件裝備',()=>{x.gold+=10;a.id='forge'});
  job('family','與家人重刻門柱','壓力歸零 · 人倫 +5',()=>{gain('eth',5);a.stress=0;a.note='第二個名字比你的高了一截。刻字的人說，墊腳的磚還沒撤。'});
  job('cult','把夢寫成新教義','25–40 G · 信仰 +6 · 三季獻名成教',rng=>{
   const n=25+Math.floor(rng()*16);x.gold+=n;gain('fai',6);
   a.note='香資 '+n+' G。紙上又添一個名字。';
   if(w.cult===3){g.createdGod=g.religionFounded=true;a.id='god'}
  });
  break
 }
 case 'forge':
  show('第七枚暗鉚','新靴只走了半里，鞋底就張了嘴。軍需處照著死去師傅的記號打了六枚鉚釘，藏在內裡的第七枚卻省掉了。');
  go('village','把暗鉚敲回護腕',()=>a.armor=(a.armor||0)+1,'後續交鋒每擊減傷 1');
  add('edge','取銼刀磨出一線新鋒',()=>{a.edge=(a.edge||0)+2;a.id='village'},'後續交鋒出手傷害 +2');break;
 case 'god':
  show('潮間帶的第一聲啼哭','泥裡多了一行光腳印。第一個捐錢救親的人拿著康復證來找你。「那一條戒律，可以收回嗎？她好了，想跟我回家。」');
  go('village','塗掉紙上那一條',()=>gain('eth',5),'潮間帶已記住獻名 · 同意 −2');
  add('command','把康復證釘上新祭壇',()=>{gain('fai',20);a.id='village'},'信仰 +20 · 獻名的代價仍在');break;
 case 'village':{
  show('等回音的人',season[2]+'\n\n'+(a.main?'來得晚，便有人先替你把話說了。季末沒去的地方只會留下便條。':'村口的長桌已經搬出來了。還能在附近走走。'),0,season[1]+'之前');
  if(a.main){
   for(const j of [2*i,2*i+1])if(!a.quests[j])add('tale'+j,t[j][0],()=>{a.tale=j;a.late=a.main===1;a.main--;a.id='tale'},'主行動'+(a.main===1?' · 晚到':''));
   add('day','去軍需處代班',()=>{a.main--;x.gold+=8;a.stress++;gain('pol',10);a.note='你替缺勤的書記簽了名。他的錢袋還掛在桌腳。'},'主行動 · 8 G · 政治 +10')
  }
  const chore=(k,label,fn,hint)=>{if(a.short&&!a.chores.includes(k))add(k,label,()=>{a.short--;a.chores.push(k);fn()},'短時 · '+hint)};
  chore('neighbor',['替空椅添湯','隨施濟所往渡船送藥','摸索井壁的暗格','去無籍夜集換糧'][i],()=>{
   gain('eth',5);a.note=['碗沿一圈細白的海鹽，嚐起來是甜的。',available('lucien')?'路西恩替你挪出半張板凳，繃帶在膝頭曬著。':'施濟所的藥箱上蓋著一張乾毛巾。','暗格裡的糧票還能抵一次稅。','老兵端來湯，自己先喝一口，湯從喉嚨漏回碗裡。莫爾把骨髓抄本捲好，託你帶去王都。'][i];
   if(i===1){a.note+=spring374(x);a.journal.push(a.note)}
   if(i===2)a.cache=true;if(i===3){proof373(a,5,'neighbor');a.barter=true}
  },'人倫 +5');
  chore('want','抄下她在夢裡說過的每一句',()=>{gain('des',25);a.note='字越寫越小。你怕忘記，連她停下來呼吸的地方也圈了起來。'},'慾望 +25');
  chore('rest','回灶邊歇一晚',()=>{a.stress=0;a.note='醒來時衣服已經乾了。'},'清除疲憊');
  if(!a.main)go('feast','赴'+season[1]+'的約',()=>{
   if(i===0)a.stage=2;a.date=season[0].slice(0,4)+' '+season[1];
   for(const j of [2*i,2*i+1])if(!a.quests[j]){a.quests[j]='missed';a.journal.push(t[j][0]+'　·　未赴約　'+t[j][6])}
  },a.short?'結束本季，剩餘短時不保留':'結束本季');
  break
 }
 case 'tale':{
  const j=a.tale,[title,body,c1,r1,c2,r2]=t[j];
  const letter=tale374(x,j);
  const scene=a.late?'來遲一步。'+b3.late[j]:body;
  show(title,letter+(letter?'\n\n':'')+scene+(j===5?b3.follow.kiln:''),t[j][7],'灰堰村與鄰鎮');
  for(const [key,label,answer] of [['first',c1,r1],['second',c2,r2]])add(key,label,(_rng,played)=>{
   const result=played.reply375||answer;
   a.quests[j]=(a.late?'late-':'')+key;a.journal.push(title+(a.late?'　·　遲到':'　·　赴約')+'　'+result);a.note=result;
   if(key==='first')gain('eth',a.late?1:3);else{gain('pol',5);x.gold+=j===2?12:j===4?15:0}
   if(j===0&&key==='first')ally('border_respect');
   if(j===0&&key==='second')fight(1,'village');
   else if(j===5&&key==='first')fight(2,'kiln');
   else a.id='village'
  });
  break
 }
 case 'kiln':
  show('陶片裡的敲門聲',a.privacy?'編號帳本封好了。櫃底傳來一陣急促的叩門聲，左一下，右兩下。':'帳本被血沾濕，家屬的名字都露了出來。櫃底，兩隻陶手正試著把同一枚扣子扣好。',150);
  go('doll','拾起空胚測律鐘擺',()=>a.pendulum=true,'對人偶首擊破勢');break;
 case 'doll':
  show('一副身體，兩種步子','鐘擺向左，陶偶卻向右跪下。膝上的釉裂開，一張印著七曜紋章的訂單從裡頭滑出來。'+b3.follow.order,150);
  add('strike','隔開陶偶與窖裡的人',()=>fight(3,'village'));break;
 case 'feast':{
  const lines=['空椅前的碗還熱著。屋主隔一會就添一勺，說怕有人回來只喝得到油皮。你在門閂上摸到一層海鹽。','船頭空位多了半塊黑麥麵包。'+(x.VenusState.ch1_ending==='reversed'?'茶攤邊，一角灰斗篷很快轉過去。':'')+(!available('lorin')?b3.echo.alone:f.Loin_PrepaidDeath?b3.echo.scar:f.miloShared?b3.echo.loaf:'洛茵把麵包分了，船靠岸時，最小的一塊還在她手裡。'),'井水裡閃過兩個下雨的冬夜。一夜，她伸手去端粥，燙紅了手指才笑。另一夜，炭熄了，她學你捧著碗，小口小口吹著粥。','九十一日的第一張稅單要八枚，最後一張要十枚。兩方的紅蠟都封在同一塊倉門板上。'];
  show(season[1],lines[i]+(i===3&&x.VenusState.ch1_ending==='reversed'?'茶館裡那位借用別人名字的灰衣客，在你轉頭前收起了杯子。':''),[144,0,0,142][i],season[0],i===1?'z2_port':'village');
  if(i<3)go('work','等下一季的第一封信',()=>{a.stage=2;a.date=arcBook.seasons[++a.season][0]});
  else{
   if(x.gold>=18)go('ledger','分付兩方稅吏',()=>x.gold-=18,'8 + 10 G');
   if(a.cache)add('cache','從洗井日的暗格取出糧票',()=>{a.cache=false;a.id='ledger'});
   if(a.barter)add('barter','交上夜集換來的糧袋',()=>a.id='ledger');
   add('collector','亮刃打退夜巡催債團',()=>fight(10,'ledger'),'爭奪債券與維斯塔暗信');
   if(has372(x,'bm_shadow_coin'))add('coinPass','向無聲出示無面銅幣，走夜集換糧',()=>{a.id='ledger';proof373(a,5,'coinPass');a.note='無聲替你在木牌上刻了一道痕。'},'安全通行 · 帶走莫爾的抄本');
   go('night','沿地窖的梯子下去，找人換糧',null,'留一筆人情債')
  }break
 }
 case 'night':
  show('沒有門牌的街','白骨木匠正給人刻門牌。老兵熬了一鍋湯，流浪兒用指頭替他堵住喉頭的洞。莫爾蘸著自己骨縫裡滲出的髓液，在糧單背面謄了三個蠟印。',145,'無籍夜集');
  go('ledger','替街坊把抄本帶到王都抵糧債',()=>{proof373(a,5,'night');a.stress++});break;
 case 'ledger':
  show('從七三五年起','兩本糧冊貼在一起，一行字透過紙背顯了出來。留燈日坐在空碗前的那個人，早在七三五年便被劃掉了。\n\n同一支筆在紙尾寫下急訊。艾莉諾因西郊鐘聲一案遭到拘押。聯審庭要追查禱文竄改和異端煽動。隨信附來你的證詞，字句竟與原稿不同。',144);
  go('sea','把糧冊闔上，睡前再聽一回潮聲');break;
 case 'sea':{
  const known=Object.values(a.quests).some(v=>v!=='missed');
  const memory=memory374(f);
  show('海邊空出的一個位置','她往旁邊挪了挪。「你這一年過得怎樣？」'+(w.family?'她看看你手上的木刺。「門柱上還刻了誰？」':'')+(g.createdGod?'看見獻名冊，她收回了手。':'')+'\n\n'+arcBook.reunion[memory],0,'維納斯','z2_port');
  go('call',g.createdGod?'坦白告訴她，你用夢收了多少名字':w.family?'坦白說出自己已愛上誰，和誰一起刻了門柱':known?'從親手做過的那件小事說起':'說自己沒趕上，只讀到便條',()=>{g.honestReunion=true;a.note=known||w.family||g.createdGod?'她聽完才把空位上那一把細沙拂掉。':b3.follow.blank});
  add('quiet','今晚先不談這些',()=>{a.id='call';a.note='她點點頭，也就沒有接著問。'});break
 }
 case 'call':
  show('回信','詔書要你回王都出庭。桌上另有一張未署名的租約。'+(g.settled?'門外有人替你把柴都劈好了。':'房東還記不住你換過幾回工。'));
  if(g.settled)take('farewell','寫下告別，留下來守這間屋',{action:'farewell'});
  add('capital','揣好傳票，急騎十八日回王都',()=>march(3,'report','743 初雪月'));break;
 case 'report':
  if(w.inn&&!a.lodger){
   show('最後一間客房','軍需官一手握著徵用令，一手敲桌。留燈夜給你添過湯的舊客站在門邊，雪在他眉毛上結了霜。手上只剩一把鑰匙。',144,'邊境旅店','village');
   add('lodger','請舊客進門，自己睡在櫃檯',()=>{a.lodger='guest';a.guest=true;ally('guest_safe');a.note='臨別時，他拿一盒丁香冷蠟替你補了靴底。'});
   add('officer','把鑰匙交給軍需官，換一張通行狀',()=>{a.lodger='officer';gain('pol',10);a.note='清早你在棚下找到一隻碗。碗底還有一層薄冰。'},'政治 +10');
   break
  }
  show('報告多了一個字','你留下的西郊報告旁添了一個「必」字。馬拉基已將「必降臨」印滿王都。教堂石階下，有人拿著你的畫像替陌生人訂婚。'+(f.C3_ClaimBoughtOut?'王室的買斷書壓在舊債卷上。':f.C3_ClaimReceipt?'緋鱗託人捎話，三百年的收執聯千萬別交給軍需處。':''),82,'封蠟司','temple');
  go('wedding','沿紅線找到祭壇',()=>a.stage=3);
  if(!a.scarletMessage)go('scarlet',arcBook.scarlet.visit);
  break;
 case 'scarlet':{
  const m=arcBook.scarlet;
  show(m.title,m.request+'\n\n'+m.message,31,m.speaker,'market');
  add('carryMessage',m.accept,()=>{a.scarletMessage=true;a.note=m.message;a.id='report'});
  go('report',m.decline);break
 }
 case 'wedding':
  show('替身','婚儀上的姑娘咬著紅繩，嘴角滲血。維納斯從人群中走出。她只看了一眼，石壇便裂成兩半。你和同行的人鬆了一口氣，笑出聲來。她卻盯著你們挨在一起的肩。',143,'夢中婚姻教團','temple');
  go('sword','解下姑娘的紅繩，送她回家',()=>{gain('eth',5);a.date='744 融冰月'});
  add('saint','以聖徒的名義接收散落的香資',()=>{x.gold+=20;gain('fai',25);a.id='sword';a.date='744 融冰月'},'信仰 +25 · 20 G');break;
 case 'sword':
  show('沒有法定證人',(f.Elinor_WitnessVoid?'賽維爾抽走你簽過名的那一頁，從釘孔慢慢撕開。「無籍者不得在軍法庭作保。」':'書記翻到證人欄，提起筆，又蘸了一回墨。')+'\n\n馬拉基問，誰能為她作證？席上的人只說了個「不」。艾莉諾的劍當庭折成兩段。書記削去紋章，勾掉撫卹，唯獨留下軍籍本名。他在後面寫下「戴罪先鋒營」。',67,'賽維爾');
  if(f.Elinor_WitnessVoid)go('apple','拿著登記回條，趕在四十八小時內去牢房',()=>ally('ally_saved_aide'));
  else go('mirror','撿起斷劍，送到先鋒營',undefined,'連坐名冊已行刑');break;
 case 'apple':
  show('雪從鐵窗吹進來','那張簽過名的回條讓連坐令晚走了兩天。副官一瘸一拐跨過門檻。獄窗外一隻手伸進來，捧著一顆大得塞不過欄杆的紅蘋果。',125,'副官','village');
  go('mirror','把蘋果切開，窗裡窗外各一半');break;
 case 'mirror':{
  const candidates=Object.keys(peers337).filter(k=>available(k)&&(x.relation[k]>0||x.flags[k+'Met']||hasMate(x,k)||k==='elin'&&a.allies.includes('ally_saved_aide')));
  const k=candidates.sort((b,c)=>(x.relation[c]||0)-(x.relation[b]||0))[0];
  const gesture={elin:a.allies.includes('ally_saved_aide')?'隔著欄杆遞來半顆蘋果':'用拇指擦掉斷劍上的水',vera:'拋了拋半把鑰匙',philo:'把茶杯挪到稿紙以外',lucien:'往湯裡又添了一勺水',lorin:'將空碗翻扣在桌角'};
  show('她學來的動作',(w.family&&g.honestReunion?'「那個人，在你家門前也能刻下名字？」她伸出自己的手指，像在找一把小刀。':'')+'她學著'+(companions[k]?.name||'旅店老闆')+'的樣子，'+(gesture[k]||'替你拉開椅子')+'。動作分毫不差，手卻在抖。\n\n「七三五年的冬天，我每天黃昏都得去黑海邊。十萬個聲音，一個一個地喊。我聽完了，擦乾腳踝，回來替你添炭、數米。你怎麼從來沒問過？」'+(f.Loin_PrepaidDeath||f.miloKept?'\n\n'+b3.echo[memory374(f)]:''),0,'維納斯','z2_port');
  go('prepare','「不用學誰。妳自己想坐哪裡？」',()=>{g.respectedIdentity=true;a.date='744 長晝月'});
  add('imitate','央她再做一次剛才那個動作',()=>{gain('des',30);a.id='prepare';a.date='744 長晝月'},'慾望 +30');break
 }
 case 'prepare':{
  show('開庭前的三次奔走','錄事把兩頁證物簿攤在窗下。「左邊是他們要念的。你得從右邊找出兩件能互相作證的東西。」\n\n'+(f.writ?'你讀過法官的底稿，知道該找哪只鐵櫃。':'鐵櫃沉進水裡以前，巴爾托斯先把鑰匙塞給了船夫。'),89,'巴爾托斯');
  const task=(key,label,fn)=>{
   const free=key==='box'&&f.writ,left=hearing373.limit-(a.tasks||0);
   if(free||left>0)add(key,label,()=>{if(!free)a.tasks=(a.tasks||0)+1;fn()},free?'已有底稿 · 不耗次數':'奔走 · 剩 '+left+' 次')
  };
  if(!a.exhibits[0]&&available('lucien')&&!f.prayerGiven&&!f.lucienBreak&&!f.firstAggression)task('prayer','徵得路西恩允許，聽他重背額頭的禱文',()=>{proof373(a,0,'prayer');a.note='他把額頭抵上你的手背。「別來。只有這兩個字。」'});
  if(!a.exhibits[1])task('lime','回西郊拓下銅鐘內壁的年款',()=>{proof373(a,1,'lime');a.note='七三二年的刻痕吃進石灰裡。'});
  if(!a.exhibits[3]||!a.exhibits[2]&&available('philo'))task('clay','到譯社對讀七九號的左手信和環杖刻記',()=>{proof373(a,3,'clay');if(available('philo'))proof373(a,2,'clay');a.note='左手的筆勢往回勾。'+(a.exhibits[2]?'杖上同一個詞，才刻了三十年。':'信裡的詞還沒有人能定年。')});
  if(!a.exhibits[4])task('box',f.writ?'循法官底稿撈起沉水鐵櫃':'找船夫打撈巴爾托斯的鐵櫃',()=>{proof373(a,4,f.writ?'writ':'box');a.note='保全證人。原稿在水底泡得發白，這四個字卻極清楚。'});
  if(!a.exhibits[5])task('marrow','去門前接莫爾的三封蠟抄本',()=>{proof373(a,5,'marrow');a.note='髓墨還沒乾。他伸出手，要你替他把紙按住。'});
  if(!a.exhibits[3]&&a.rewards.includes(3))add('order','用陶窖的秘密訂單調出七九號的左手信',()=>{proof373(a,3,'order');a.note='訂單的封條與陶偶的落款同號。'},'持有訂單 · 不耗次數');
  go('trial','帶現有證物入庭',undefined,'公信力 −4 起算 · +4 翻盤');break
 }
 case 'trial':{
  const [who,charge,,weight,reveal,face]=arcBook.trials[a.round];
  show('第'+(a.round+1)+'輪　·　'+who,'左頁　「'+charge+'」\n\n右頁　'+(a.pair.map(k=>arcBook.exhibits[k]).join(' ／ ')||'選兩件證物相互印證。'),face,'軍教聯合大審判');
  const submit=()=>{
   const {pair:chosen,result,delta}=hearingState375(a);
   const win=result==='accepted';
   a.score+=delta;
   a.trialRecord.push({round:a.round,pair:chosen,result,delta});
   let line=a.round===1&&!available('philo')?hearing373.withoutPhilo:reveal;
   if(!a.round){
    if(!available('lucien'))line=b3.trial.noWitness;
    else if(f.Lucien_ForeheadTestimony)line=b3.trial.names+line;
    if(win&&available('lorin')){ally('ally_lantern');line+='\n\n'+b3.trial.candle}
   }
   a.note=win?'公信力 +'+weight+'。'+line:hearing373[result];
   // The earlier testimony and the later door transcript corroborate each other.
   // They never replace the two exhibits specified for an individual charge.
   if(win&&a.round===2&&a.trialRecord.some(r=>r.round===0&&r.result==='accepted'))a.note+='\n\n'+(available('lucien')?hearing373.joint:b3.trial.copies);
   a.journal.push(who+'　'+a.note);a.pair=[];a.round++;
   if(a.round===arcBook.trials.length){
    a.id='breakout';a.flipped=a.score>=hearing373.threshold;
    mark('ANT_01',a.flipped?'challenged':'regent');mark('ANT_02',a.flipped?'disgraced':'retained')
   }
  };
  arcBook.exhibits.forEach((v,k)=>{if(a.exhibits[k]&&(a.pair.length<2||a.pair.includes(k)))add('proof'+k,(a.pair.includes(k)?'撤回　':'')+v,()=>{a.pair=a.pair.includes(k)?a.pair.filter(n=>n!==k):a.pair.concat(k)},hearing373.sources[a.proofSources[k]],true)});
  if(a.pair.length===2)add('submit','拍出這兩件鐵證',submit);
  else add('pass','留白，讓錄事翻頁',submit,'此輪不再補證');break
 }
 case 'breakout':
  show(a.flipped?'十八席同時發問':'封存的右頁',a.flipped?'議事席上，第一個倒下的是洛德維希的椅子。處刑騎士奉命清場，唱詩班在盾牆後吸氣。':'控狀照原樣蓋上紅蠟。處刑騎士堵住證人席唯一的出口。有人把長凳倒過來，替你擋住第一槍。',111);
  if(available('vera')&&a.allies.includes('ally_saved_aide'))sc.text+='\n\n'+b3.trial.escape;
  add('squad','打斷唱詩，帶證人破圍',()=>fight(4,'wax'));break;
 case 'wax':
  show('護心鏡下','西郊的鐘響了。賽維爾胸前的銀片跳了一下，一滴黑水沿著盔甲落在靴尖。', '067wax','賽維爾');
  if(!a.checked){
   const clue=f.coldWaxRecognized||a.guest||!!f.orderSealSource||!!f.order_forgery;
   add('check',clue?'循著線索查看護心鏡':'聽清護甲裡第二個心跳',rng=>{
    const roll=clue?null:2+Math.floor(6*rng())+Math.floor(6*rng());
    a.checked=true;a.spot=!!clue||roll>=mail373.dc;
    a.note=clue?(a.guest||f.coldWaxRecognized?mail373.scent:mail373.clue):'感知 '+roll+' ／ '+mail373.dc+'　'+(a.spot?mail373.seen:'鐘聲蓋過了呼吸。')
   },clue?'線索免檢':'感知 2d6 · DC 8')
  }else{
   if(a.spot)add('duel','指向裂口，與他單挑',()=>fight(5,'rain'),'剩餘生命兩成以下可留手');
   go('rain',a.spot?'壓下這個秘密，留到北境':'跟上撤退的證人',()=>{
    if(a.spot){a.secret734='held';a.note=mail373.promise}
   },a.spot?'保留護心鏡的破綻。到北境可用它逼他交信。':'')
  }break;
 case 'rain':
  show('雨巷','「妳還記得我的名字嗎？」\n\n她伸手接屋簷的水。等掌心盛滿，她才露出一點笑。「呵呵，不一定。」雨水從她的指縫一線一線流下去。',0,'維納斯','market');
  go('king','把傘往她那邊挪一點，讓問題留在雨裡',()=>{g.leftRainOpen=true;a.date='744 封倉日'});
  add('force','逼她把本名說完',()=>{g.forcedName=true;g.autonomyIntact=false;gain('des',30);a.id='king';a.date='744 封倉日'},'慾望 +30 · 傷害自主權');break;
 case 'king':
  show('冰室第七日','御醫的藥單少開了一日。亨利克四世死後，三方驗屍的火漆封了冰室七天。門開時，攝政的行軍令早已出了城。\n\n'+(available('vera')?b3.trial.message:b3.trial.warning)+b3.trial.rumor+'\n\n'+b3.trial.wagon,76,'王室冰室');
  go('deal','查封七曜的運貨車，接管人工容器',()=>{g.vessel=true;mark('ANT_03','fled')},x.Knowledge.blank_note?'空欄筆記有了對照物':'留下七曜的印記');
  add('free','割開繫帶，把裡面的人放走',()=>{a.id='deal';gain('eth',10);mark('ANT_03','disarmed')});break;
 case 'deal':
  show('借來的軍印','洛德維希遞出一張空白調令。「軍糧和人命都得有人簽收。你敢不敢把名字寫在我下面？」',77,'洛德維希');
  add('regent',arcBook.expedition.regent,()=>{g.regentDeal=true;a.pledge='regent';gain('pol',40);march(4,'north','744 冬')},'政治 +40');
  add('refuse',arcBook.expedition.refuse,()=>{a.pledge='vanguard';march(4,'north','744 冬')});break;
 case 'north':{
  const guide=snow374(x),canSnow=guide!=='shut';
  show('霜橋冷約','觀星石從中間裂開。艾莉諾的先鋒營押在最前，後頭是'+(available('lucien')?'路西恩搭起的':'一頂')+'無旗救護帳。\n\n'+b3.north[guide],canSnow?85:0,'北上之前','village');
  if(g.settled)take('stay','放下行囊，回灰堰村',{action:'stay'});
  if(canSnow&&a.pledge)sc.text+='\n\n'+arcBook.expedition.promises[a.pledge];
  for(const k of ['war','mediate','aid','betray']){
   const publicWay=['war','mediate'].includes(k);
   if(publicWay||canSnow)add(k,arcBook.expedition[k],()=>{
    g.stance=k;a.id='crossing';
    if(w.craft){ally('border_militia');a.note='黑鐵民兵把帶著第七枚暗鉚的藥匣遞上來。交鋒多一份傷藥。'}a.day=0;a.corpses=30;a.cover=3;
    if(publicWay&&a.allies.includes('ally_saved_aide')){a.corpses-=20;a.note=(a.note||'')+'副官駕著糧車趕到，把地形圖塞進你手裡。新屍倒數 −20%。'}
    if(!publicWay)ally(guide==='post'?'night_market_guide':'ally_snowline')
   },publicWay?'聯軍官道 35 日 · 阻止十萬新屍':'地下雪線 12 日 · 保留三格隱蔽度')
  }break
 }
 case 'crossing':{
  const rows=road?[
   ['凍土上的第一面旗','督戰隊要人踩過薄冰。旗手把長靴裡的家書掏出來，交給還沒領到鞋的同鄉。','拆下糧車側板鋪橋','吹響強攻號'],
   ['無旗救護帳','士兵喘著氣把軍牌遞給你。「上面還有我娘的住址。你記得住嗎？」','背熟地址，扯斷軍籍名牌','保全軍籍，放督戰隊進帳'],
   ['觀星石北側','雪下埋著一排銅齒。前鋒每跨過去一人，就有一齒朝上翻。軍令末尾寫著「補足十萬」。艾莉諾把半截劍抵在那四個字上。「他們要的是我們的屍首。」','拔掉先鋒營的路標','放任後隊追上來']
  ]:[
   ['無聲的燈','清道夫挨盞查看礦燈裡的油。無聲攤開手掌，火苗在掌心後面繼續燒。','用披風遮燈','放火燒掉追兵的貨棧'],
   ['凍河裡的人','哨騎就在上游。落水的人不敢喊，只把軍牌敲得一聲比一聲輕。','潛入水中，扯掉名牌救人','撞開閘門救下整船人'],
   ['黑蠟封口','一匹寒馬停在礦洞前，呼出的白霧從肋骨兩側漏出。','屏息等騎兵走遠','吹響繳來的哨子誘敵']
  ];
  const [title,body,slow,fast]=rows[a.day];
  const orders=a.day===0?arcBook.expedition.orders[g.stance]+'\n\n':'';
  const ward=road&&a.day===1?(available('lucien')?b3.north.ward:'')+(available('lorin')?b3.north.light:''):'';
  show(title,orders+(ward?ward+'\n\n':'')+body,0,road?'聯軍官道':'極夜雪線','village');
  for(const fastWay of [false,true])add(fastWay?'rush':'safe',fastWay?fast:slow,()=>{
   if(!fastWay&&a.day===1){a.tags=true;if(road&&available('lucien'))ally('ally_ward');if(road&&available('lorin'))ally('ally_lantern')}
   if(fastWay){gain('pol',10);if(road)a.corpses=Math.min(100,a.corpses+35);else a.cover--}
   else{a.stress++;gain('eth',5)}
   a.day++;
   if(road?a.corpses>=100:a.cover===0)a.id='crisis';
   else if(a.day===3)a.id='palace'
  },fastWay?(road?'新屍 +35%':'隱蔽 −1')+' · 政治 +10':a.day===1?'主堰護盾 −40%':'疲憊 +1 · 人倫 +5');break
 }
 case 'crisis':
  show(road?'十萬張嘴一齊喊名':'雪地上有第四行腳印',road?'活栓提前裂開了。剛蓋上白布的兵全都坐起來，伸手討昨晚欠下的餉。'+(a.day<3?b3.north.map:''):'清道夫已經等在洞口。無聲割斷了退路的繩橋，把你推進冰室。',0,'危機','village');
  go('palace','丟下輜重，冒險穿過封鎖',()=>{a.stress+=4;a.crisis=true;a.day=3},'後續交鋒少一份傷藥');break;
 case 'palace':
  show('王座空著','黑蠟順著扶手往上爬。有人報了自己的名字，王座便用那人的聲音問：「下一位呢？」\n\n冰窖門後有一道馬尾線，穿過一位老人縫死的腹部。',61,'極北冰宮');
  go('cellar','舉燈下到冰窖');
  go('letter','把門封好，立刻趕去死亡谷');break;
 case 'cellar':
  show('縫腹之王','老人握著斷劍。縫線裡那張契書每展開一寸，他就彎下去一寸。'+(f.C3_ClaimBoughtOut?'王室早已買斷了赤鱗旅舍的舊債。':''),61,'瓦倫・灰原');
  if(f.C3_ClaimReceipt)go('letter','遞出赤鱗旅舍三百年收執聯',()=>{a.pact=true;a.note='他點點頭，親手割線。四四二年的灰原血契仍有體溫。';a.kingFate='released'},'和平解封 · 442 血契');
  if(a.scarletMessage)add('relay',arcBook.scarlet.deliver,()=>{
   a.pact=true;a.kingFate='released';a.note=arcBook.scarlet.message+arcBook.scarlet.release;a.id='letter'
  },'和平解封 · 442 血契');
  add('kingFight','接下他的斷劍',()=>fight(6,'letter'));break;
 case 'letter':{
  const m=mail373,held=!a.letter&&seal373(a)==='held';
  const scene=held?m.opening:!a.letter?m.snow:a.letterFrom==='leverage'?m.answer:m[a.letterFrom]||m.legacy;
  show(held?'裂開的護心鏡':'七三四年的密信',scene+'\n\n'+(held?'':m.paper+'\n\n')+arcBook.expedition.roster,held?'067wax':68,held?'賽維爾':'莫爾・無籍','village');
  // Deciding whether to press the knight and deciding who gets the letter are independent.
  if(held)add('press734',m.ask,()=>take734(a,'leverage'),'先取得密信，再決定交給誰。無單挑戰利品。',true);
  const send=publish=>{
   if(!a.letter){
    take734(a,'snow');
    if(held)a.note=m.snow+'\n'+m.paper
   }
   a.letterUse=publish?'public':'private';
   if(publish){a.roster=true;mark('ANT_05','witnessed')}
   else{g.northDeal=true;gain('pol',40)}
   a.id='horse'
  };
  add('horse',held?'不以此相逼，等他吐出信後交給莫爾':'交給莫爾，讓他衝入中軍帳',()=>send(true),a.pact?'血契與名冊同時公開，聯軍失去開戰法理':'在兩軍面前公開密信');
  add('private',held?'等他自己交信，再私留換取北境權柄':'收起信，拿它換北境的權柄',()=>send(false),'政治 +40');break
 }
 case 'horse':
  show('死亡谷的黑鐵',(a.roster?'戰團長把馬勒在名冊前。':'戰團長勒住寒馬。你把信往懷裡藏深了一點。')+(a.pact&&a.roster?'四四二年血契傳到最後一列，聯軍旗幟一面一面降了下來。':'骨甲下的寒馬還在刨地。')+'他問，誰肯簽字，讓這些死人明天也能領到口糧？',112,'北境復仇派','village');
  if(g.stance==='war'&&a.pact&&a.roster&&!g.seizedPower)add('takeCommand','憑血契撤下軍旗，接管聯軍指揮權',()=>{g.seizedPower=true;gain('pol',25);a.note='負責點名的人把軍印塞進了你掌心。'},'政治 +25');
  if(a.roster&&['mediate','aid'].includes(g.stance))go('gate','和莫爾一起在名冊底下簽字',()=>{ally('cavalry');a.note='巨騎轉身，為抬名冊的人開道。'});
  add('charge','舉盾接住衝鋒',()=>fight(7,'gate'));break;
 case 'gate':
  show('十二座攔魂鐵堰','每一顆鉚釘都在念名字。銅皮底下，有十萬隻手在朝不同方向扳同一根槓桿。'+(a.tags?'你撕下軍牌的那個位置，鐵網少了一格。':'')+frontier374(x),113,'主堰核心');
  add('giant','走到鐵網下面',()=>fight(8,'cassius'));break;
 case 'cassius':
  show('釘眉之人',arcBook.expedition.cassius,65,'卡修斯・灰鎖');
  go('hearth','問他，活栓還能不能換人',()=>{g.cassius=true;a.stage=4;mark('ANT_06','confessed')});
  add('listen','先聽完那夜離開巨石的腳步聲',()=>{a.stage=4;mark('ANT_06','confessed');a.id='hearth'});break;
 case 'hearth':
  show('最後一把炭','「那晚你在夢裡叫了一聲，維納斯。」她伸出手，像多年前那樣試著靠近火。\n\n「我離開了壓住生死的石頭。我一直聽得見外頭敲門。我還是回屋替你煮了飯。」你終於記起，最幸福的冬天，窗外的雪為什麼下了那麼久。'+hearthMemory374(f),0,'維納斯','village');
  go('answer','承認那個冬天也有自己的份',()=>g.acceptedCause=true);
  add('absolve','「讓我只記得屋裡的事。」',()=>{gain('des',25);a.id='answer'},'慾望 +25');break;
 case 'answer':
  show('名字之前','「在你開口以前，我叫什麼？」她問完自己也笑了。天色發白，兩個人的影子在石頭上分了開來。',0,'維納斯','z2_port');
  for(const yes of [true,false])add(yes?'open':'bind',yes?'留著這個問題，聽她自己決定':'堅持當年的相遇早有定數',()=>{
   g.leftFateOpen=yes;a.date='745 初春';a.id='choice';
   const r=resolveRoutes(x,g,arcBook.routes);
   g.sheAgrees=r.points>=4&&g.autonomyIntact;
   a.note=g.sheAgrees?'她自己點了頭。「如果能選，我願意和你一起走。」':'她把掌心收了回去。「我還沒有答應。」';
  });break;
 case 'choice':
  show('巨石與門','天快亮了。門這一邊放著她還沒拆的信，另一邊是等著開閘的人。'+(g.throne?'冷座已裂，殘火在總簿的紙邊走。':'黑海深處，一隻手正要把她接回去。'),0,'主堰核心');
  take('replace','以己代石，接下活栓',{action:'replace'});
  take('close','和她關上門，不再理會窗外',{action:'close'});
  take('return','命她回到神座壓住巨石',{action:'return'});
  if(road&&g.weirDestroyed===false)go('askReturn',arcBook.peacefulReturn.ask);
  if(g.sheAgrees)take('release','毀掉十二鐵堰，讓她自由選自己的生活',{action:'release',weirDestroyed:true});
  if(!g.throne)add('throne','逆潮迎戰原初神座殘影',()=>fight(9,'choice'),'終戰 · 可焚毀食名總簿');
  else take('burn','擊碎神座，焚盡洗禮總簿',{action:'burn'});
  go('control','查看桌上的信件與權印',null,'其他抉擇與尚缺的條件');break;
 case 'askReturn':{
  const p=arcBook.peacefulReturn;
  const willing=g.sheAgrees&&g.autonomyIntact&&g.leftFateOpen;
  show(p.title,willing?p.yes:p.no,0,'維納斯');
  if(willing)take('acceptReturn',p.accept,{action:'return',peacefulReturn:true});
  go('choice',p.back);break
 }
 case 'control':
  show('有人替她作主','「停下。」她看著伸向信堆的手。「先聽我把話說完。」\n\n'+[
   h.des<80?'攔信需慾望 80。':'',h.fai<80&&!g.religionFounded?'加冕需信仰 80 或創教。':'',
   h.pol<40||!(g.northDeal||g.regentDeal||g.seizedPower)?'稱王需政治 40 與權力交易。':'',
   !x.Knowledge.blank_note||!g.vessel?'研究需〈醒來的人〉空欄筆記及接管容器。':''
  ].join(''),0,'維納斯');
  if(h.des>=80)take('intercept','攔下書信，禁止旅伴來訪',{intercepted:true,autonomyIntact:false});
  take('crown','無視她的制止，加冕新聖座',{action:'crown',ignoredStop:true,autonomyIntact:false});
  take('rule','收編容器，奪取王權',{action:'rule',autonomyIntact:false});
  take('research','把她交給學會，拆解研究神格',{action:'research',specimen:true,autonomyIntact:false});
  go('choice','鬆開手，回到巨石前');break;
 default:throw Error('旅程節點不存在 '+id)
 }
 entry372(x,add);
 return sc
}
function arcProgress(a){
 if(a.fight)return '交鋒　·　第 '+a.fight.turn+' 回合';
 if(a.final)return '終局已收錄';
 if(a.part===2&&a.id==='village')return '主行動 '+a.main+' ／ 2　短時 '+a.short+' ／ 2';
 if(a.part===3&&(a.round||a.id==='trial'||a.id==='prepare'))return '公信力 '+a.score+'　翻盤需 +4';
 if(a.day!=null){
  const d=a.crisis?3:Math.min(a.day,3);
  return ['war','mediate'].includes(a.args.stance)?'官道 '+[1,12,24,35][d]+' 日　新屍 '+a.corpses+'%':'雪線 '+[1,5,9,12][d]+' 日　隱蔽 '+a.cover+' ／ 3'
 }
 return arcNames[a.part]
}
function arcJournal(x){
 const a=x.arc,h=x.hidden,v=x.VenusState;
 return '<div class="book337"><h3>'+arcNames[a.part]+'　·　'+a.date+'</h3><p>'+esc(x.ending)+'　／　'+esc(arcProgress(a))+'</p><p>人倫 '+h.eth+'　政治 '+h.pol+'　信仰 '+h.fai+'　慾望 '+h.des+'　疲憊 '+a.stress+'</p><p>維納斯的同意 '+v.venus_consent+' ／ 6　·　'+(a.args.autonomyIntact?'自主仍在':'自主受損')+'　·　'+(a.args.settled?'已扎根':'未扎根')+'</p><h3>證物與信物</h3><p>'+esc([...a.rewards.map(n=>encounterLoot(n)),x.flags.C3_ClaimReceipt?'赤鱗收執聯':'',a.scarletMessage?arcBook.scarlet.token:'',x.Knowledge.blank_note?'空欄筆記':'',a.pact?'442 血契':''].filter(Boolean).join('　／　')||'尚無')+'</p>'+recordBoard375(x)+archive375(x)+journal374(x)+journal373(x)+notes372(x)+'<h3>旅途記錄</h3>'+a.journal.slice().reverse().map(m=>'<p>'+esc(m)+'</p>').join('')+chronicle337()+'</div>'
}
function arcPage(sc){
 const a=s.arc,b=a.fight;
 if(sc.journeyKey?.startsWith('p3.trial.'))return trialPage375(s,sc);
 const portrait=sc.face?artSpan343('p'+String(sc.face).padStart(3,'0')):'';
 const stats=b?'<div class="arcDuel"><div>旅人　'+b.life+' / '+b.full+meter(b.life,b.full)+'資源 '+b.energy+' / '+(b.fear?5:6)+'　奧義 '+b.will+'%</div><div>對手　'+b.hp+' / '+b.max+meter(b.hp,b.max)+'破勢 '+b.poise+' / '+b.cap+(b.n===8?'　盾 '+b.shield+'　柱 '+b.runes:'')+'</div></div>':'';
 const controls=sc.choices.map((c,i)=>'<button class="choice" data-choice="'+i+'" data-arc-key="'+esc(c.key)+'"><span class="num">'+(i+1)+'</span><span class="ct">'+esc(c.text)+(c.hint?'<small>'+esc(c.hint)+'</small>':'')+'</span><span class="endmark">›</span></button>').join('');
 const peers={ELN:'艾莉諾',PHL:'菲洛',VER:'薇拉',LUC:'路西恩',LOI:'洛茵'};
 const after=sc.after?'<section class="panel arcFates"><h3>五人後日談</h3>'+Object.entries(sc.after).map(([k,v])=>'<p><b>'+peers[k]+'</b>　'+esc(v)+'</p>').join('')+(sc.outlook?'<h3>北境之後</h3><p>'+esc(sc.outlook)+'</p>':'')+'</section>':'';
 return top()+'<main class="main story journey"><div class="arcBand"><b>第'+('〇一二三四'[a.part])+'部　'+a.date+'</b><span>'+arcProgress(a)+'</span><b>'+s.gold+' G</b></div><section class="comic"><div class="sceneColumn"><div class="arcImage" style="background-image:var(--look-bg_'+sc.art+')">'+portrait+'<h2>'+esc(sc.title)+'</h2></div>'+stats+'<article class="panel dialog" aria-live="polite"><div class="speaker">'+esc(sc.speaker)+'<button class="flat recap" data-modal="reading">回顧</button></div>'+(a.note?'<div class="arcNote">'+esc(a.note)+'</div>':'')+'<div class="arcText">'+esc(sc.text)+'</div></article>'+after+'</div><div class="decisionColumn"><section class="responses"><div class="responseTitle"><strong>'+(a.final?'回溯旅途':b?'戰鬥指令':'你的選擇')+'</strong><i></i></div><div class="choices">'+controls+'</div>'+(a.final?'<button class="flat" data-action="home">回主選單</button>':'')+'</section></div></section></main>'
}
