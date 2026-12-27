// 精煉三冊 v3.3.6. Keep what happened separate from the willingness of a witness.
function cut336(s,id){
 const f=s.flags,v=s.web?.visits||{},left=s.life?.left?.[id];
 return v[id]===-1||['拒絕掠奪','因你先拔劍而離開','信任破裂','割帳後失去行蹤'].includes(left)||
  (id==='elin'&&((v.elin===1&&f.concealed)||f.elinSeized||left==='歸隊執勤'||(s.actions>=4&&!f.truce&&f.elinMet)))||
  (id==='lucien'&&(f.lucienBreak||f.prayerGiven))||
  (id==='vera'&&f.Vera_SelfSave);
}
function derive336(s){
 const f=s.flags,q=s.quill||{},v=s.web?.visits||{},cases=s.web?.cases||{};
 const paths={
  published:'具名公開',anonymous:'公會名義公開',concealed:'只報結案',
  deposited:'交存姓名副本',matched:'比對琴底副本',referral:'街坊作保',audited:'稽核封存',sealed:'密封'
 };
 const report=Object.keys(paths).find(k=>f[k])||'';
 const done=q.done||{},known=q.recall||{},tag=q.tags||{};
 const accepted=!!(known.z2_vow||tag['$替米洛開門']||f.miloAccepted);
 const kept=!!(f.miloKept||done.knock&&accepted);
 const returned=!!(f.miloReturned||done.vow&&!accepted&&bookData.events.some(e=>e.id==='vow'));
 const passed=!!(f.chapel||report||s.actions>=6||(!accepted&&s.actions>=4));
 const failed=!!(!kept&&(returned||passed)&&bookData.events.some(e=>e.id==='vow')&&bookData.events.some(e=>e.id==='knock'));
 const mark=(k,yes)=>{if(yes)f[k]=true;else delete f[k]};
 mark('miloAccepted',accepted);
 mark('miloReturned',returned);
 mark('miloKept',kept);
 mark('miloMet',kept||f.miloMet||q.met?.milo||s.node==='ink:night'||['ink:bread','ink:sea','ink:quiet'].includes(s.node));
 mark('miloShared',f.miloShared||s.node==='ink:quiet'||s.ending==='三人份的天明'||s.discovered?.includes('三人份的天明'));
 mark('Loin_PrepaidDeath',failed);
 mark('Elinor_WitnessVoid',v.elin===1&&report&&!f.concealed);
 mark('Philo_Neologism',f.copy||v.philo===1);
 mark('Vera_SelfSave',v.vera===-1);
 mark('Lucien_ForeheadTestimony',v.lucien===1&&hasPrayer335(s)&&!f.firstAggression&&!f.lucienBreak);
 if(f.Vera_SelfSave&&s.life){
  s.life.left.vera='割帳後失去行蹤';
  s.life.team=s.life.team.filter(k=>k!=='vera');
 }
 // Every one of the thirteen decisions is tri-state: unresolved, first, second.
 const local={};
 for(const k of Object.keys(streets)){
  const n=cases[k]||0;
  local[k]=n;
  mark('street_'+k+'_a',n===1);mark('street_'+k+'_b',n===-1);
 }
 mark('NightMarket_Passage',local.demon===1&&local.gob===1);
 mark('Philo_ClayEvidence',f.Philo_Neologism&&local.made===1);
 mark('Giant_BorderRecord',local.giant===1);
 mark('Clay_Resignation',local.made===1);
 mark('Elinor_Signed',v.elin===1);
 mark('Philo_NameLost',v.philo===-1);
 mark('Lucien_Transferred',v.lucien===-1||f.prayerGiven);
 const companionsLost={};for(const id of ['elin','philo','vera','lucien'])companionsLost[id]=!!cut336(s,id);
 s.canon336={version:1,report,reportName:paths[report]||'',sponsor:f.referral||'',local,companionsLost,
  milo:kept?(f.miloShared?'shared':'kept'):returned?'returned':failed?(accepted?'unfulfilled':'absent'):accepted?'accepted':'open',
  witness:{signed:!!f.Elinor_Signed,withdrawn:!!(f.Elinor_Signed&&f.concealed),name:v.philo||0,
   folio:!!f.copy,guildCopy:!!s.life?.work?.handoff,prayer:v.lucien||0,
   original:!!hasPrayer335(s),attacked:!!f.firstAggression,bellTrace:!!f.bellLime,canvas:!!f.canvasSeal,
   courtOrder:!!f.writ,missing:!!f.missing,reunited:!!f.rescued},
  ending:s.ending||'',rain:!!f.sharedRain,keptBell:!!f.keptBell,returnedBell:!!f.bellReturned};
 return s
}
function completed336(s,c,before){
 const f=s.flags,from=before.node,v=c.effect?.visit;
 if(from==='ink:night'||s.node==='ink:night')f.miloMet=true;
 if(from==='ink:sea'&&s.node==='ink:quiet')f.miloShared=true;
 if(from==='ink:sister'||s.node==='ink:sister')f.sawShoes=true;
 if((from==='merchant2'||s.node==='merchant2')&&f.portraitExamined)f.canvasSeal=true;
 if(f.victory&&f.keptBell&&!f.promise&&before.life?.team.includes('elin'))f.elinSeized=true;
 if(v?.[0]==='vera'&&v[1]===-1){
  remember(s,'vera','帳頁缺了一角。五分鐘後，閣樓的爐子裡只剩燒黑的紙釘。灰鼠會的人在街口出錢買她的去向。');
 }
 derive336(s);
 if(s.actions===4&&!before.flags.departure&&before.actions<4&&f.Loin_PrepaidDeath)
  addNews(s,'大教堂的抄錄桌旁，洛茵把左手藏進了袖口。');
 if(f.bellLime&&!before.flags.bellLime&&!s.discovered.includes('銅鐘內壁的生石灰蝕痕'))s.discovered.push('銅鐘內壁的生石灰蝕痕');
 return s
}
function interlude336(s){
 const id=s.node,ref=storyIndex335[id];
 if(!['palm336','lime336','vowEcho336','ash336','boat336'].includes(id)||!ref)return;
 const {labels,...r}=ref;
 const to=id==='lime336'?'bargain':'hub';
 const stamp={palm336:'palmSeen',lime336:'bellLime',vowEcho336:'watchTold',ash336:'ashesSeen',boat336:'boatAsked'}[id];
 const sc={...r,cast:[...r.cast],choices:[{text:labels[0],to,flags:{[stamp]:true},hint:'不耗時段'}]};
 if(id==='lime336'&&s.life.team.includes('lucien')){
  sc.cast=['hero','lucien','goblin'];sc.text+='\n路西恩退後半步，右手掩住喉頭。「西郊那股石灰味……十年了還沒散乾淨。」';
 }
 if(id==='lime336'&&s.flags.writ)sc.text+='\n你把底稿上那個「保」字看了一遍。墨落在紙上，比這道傷晚了整整十年。';
 if(id==='palm336'&&s.flags.miloAccepted)sc.text='你摺過的信封還在口袋裡。她看了一眼，沒有問你去過哪裡。\n'+sc.text;
 return sc
}
function wasAtWedding336(s){return s.web.cases.dead===1&&!cut336(s,'lucien')&&s.flags.lucienMet}
function night336(s,sc){
 const f=s.flags,v=s.web.visits;
 if(v.elin===1&&f.concealed){
  sc.speaker='艾莉諾';sc.cast=['hero','elin'];
  sc.text='艾莉諾把傷亡表折成兩半，沿著你的簽名撕開。\n「我今天替你留了一個位子。現在可以收了。」';
  sc.voice='撕開的紙上，你的名字只剩一半。';
 }else{
  const id=({艾莉諾:'elin',菲洛:'philo',菲洛的信:'philo',薇拉:'vera',路西恩:'lucien'})[sc.speaker];
  if(id&&cut336(s,id)){
   sc.speaker='酒保';sc.cast=['hero'];
   sc.text=({elin:s.life.left.elin==='拒絕掠奪'?'「那個佩劍的姑娘說，她得留在西郊照看一個傷患。」酒保撤走了另一副餐具。':'「那位騎士不來了。」酒保收起空杯。',
    philo:'酒保遞來一個空信封。「那位學者只說，不必等她。」',
    lucien:f.firstAggression?'「他留在那邊替人包紮。」酒保把第二根蠟燭收了回去。「這一根，今晚用不上了。」':'「神官說今晚有事。」酒保指著一封未拆的信。「他說，以後你有話想交代，就直接投到聖座的信箱。」',
    vera:'吧檯換了人。你問起薇拉，酒保把欠帳簿轉過來。那一角已經割掉了。'})[id];
  }
 }
 const lines=[];
 if(wasAtWedding336(s))lines.push('路西恩沒在請柬上寫一個字。他把一支白燭放在那張親友席的名牌旁。');
 if(f.rescued)lines.push('窗下有兩個矮小的影子路過。大的一瘸一拐，小的正努力扶著他。');
 if(f.missing)lines.push(f.sealed||f.concealed?'西郊的案卷被束了起來。那枚小手印只有你記得。':'門上貼著新的懸賞。這次，他們要找一名失蹤的守鐘人。');
 if(f.truce)lines.push('窗外的騎士終於從橋頭撤回來。你第一次聽見整隊人馬歸營，沒有一聲凱歌。');
 if(f.delivered)lines.push('一柄洗淨的木匙擱在你的盤子旁。');
 if(f.soup&&!f.delivered)lines.push('你把那罐冷湯擱在桌上。酒保看了一眼，替你拿來兩只碗。');
 if(f.Vera_SelfSave&&!f.ashesSeen)lines.push('薇拉的閣樓門敞著。爐裡全是帳頁的灰。灰鼠會的人在樓下打聽她，誰也沒認出懸賞單上那張臉。');
 if(f.Loin_PrepaidDeath){
  lines.push('酒保遞來洛茵的便條。紙上只有兩行字。\n「那戶人家的燈，天亮才熄。我回來時，門檻上的水已經涼了。」');
  if(!f.palmSeen)lines.push('她在紙角按了一個掌印。掌紋裡，米洛的名字重疊了好幾遍。');
 }else if(f.miloKept&&!f.sawShoes&&!f.watchTold)lines.push('洛茵在便條上添了一行。「早潮又把那雙濕童鞋拍回石階了。」');
 if(lines.length)sc.text=lines.join('\n')+'\n\n'+sc.text;
}

function tell336(s,sc){
 const f=s.flags,n=s.node,w=s.web,party=s.life.team,has=k=>party.includes(k);
 const add=t=>sc.text+='\n'+t;
 if(n==='hub'&&f.registered&&!f.departure&&s.actions<6){
  const offer=(to,text,hint)=>sc.choices.splice(Math.max(0,sc.choices.length-2),0,{to,text,free:true,hint:'不耗時段 · '+hint});
  if(s.place==='temple'&&s.actions===4&&f.Loin_PrepaidDeath&&!f.palmSeen)
   offer('palm336','看一眼洛茵握筆的左手。','抄錄桌旁');
  if(s.place==='inn'&&f.Vera_SelfSave&&!f.ashesSeen)
   offer('ash336','上樓看看薇拉的帳房。','熄火的爐子');
  if(f.miloShared&&f.miloKept&&!f.watchTold&&siteOf(s,'lorin')===s.place)
   offer('vowEcho336','告訴洛茵，那半塊麵包後來分成了三份。','守夢的起點');
 }
 if(n==='hub'&&s.place==='market'&&s.actions<6&&(f.ferryPeace||f.ferry&&!s.WorldState?.encounters?.ferryman)&&has('lorin')&&!f.boatAsked)
  sc.choices.splice(-2,0,{to:'boat336',text:'問洛茵，阿渡為什麼還在敲門。',free:true,hint:'不耗時段 · 第七趟渡船'});
 if(n==='past1')sc.text='夢散去的那一刻，你的嘴唇動了三下。海上的波紋停了半拍。醒來時，你只記得唇邊一點暖。'+'\n\n'+sc.text;
 if(n==='wake')add('你對著鏡子試了幾次。昨天還能學她笑到一半、換氣的那個停頓。今天已經不行了。\n如果再等到第二十次呢？');
 if(n==='guild2')add('書記把抽屜推回去。鑰匙還吊在鎖上。');
 if(n==='writ')add('兩張紙的騎縫原本對得上。「保全證人」那一行，謄清本上只剩一道斜斜的紅筆。');
 if(n==='elin'&&s.actions===1)add('她把一張軍令壓進箭袋。捲起的紙端乾乾淨淨，連一點紅蠟也沒有。');
 if(n==='elin2'&&w.cases.dwarf===1)add('她摸過樣靴上的印子。「我們練了三年劍術，最後害死新兵的卻是一雙不防水的靴子。」');
 if(n==='orders'&&f.writ)add('讀到法官的簽押，她握住劍柄的指節白了。「這道討伐令連法官的印信都沒過。」');
 if(n==='orders'&&f.copy&&s.actions===3)add('她把袖口的反字對向燈。「如果先王真割指立過這條約……那我們今天提劍進西郊，就是在背叛自己宣過誓的旗。」');
 if(n==='orders'&&persona(s)==='權力的觀察者')add('「妳還能交出兵符。」「我走了，這三十個孩子的命交給誰？」');
 if(n==='depart'&&has('elin')&&w.bonds.elin.trust>=2)add('艾莉諾在西門數完車轍，才肯走。「那年也是這條糧道。長官把陣亡除籍的紅印蓋在傷兵額頭上，省一份口糧。人還在喘氣。」');
 if(n==='visit_elin'&&sc.choices.some(c=>c.effect?.visit?.[1]===1)){
  add('第一行已經簽好。她的名字底下，留著一行給見證人。\n「先簽我的名字，因為這條規矩本就該由帶隊的人扛。」');
  if(f.writ||licensed(w,'crown'))add('紙角印著白銀騎士團的擔保緩兵條文。破門可緩四十八小時，候御前覆核。擔保欄寫著指揮官的首級，和全隊的軍籍。');
 }
 if(n==='visit_philo'&&sc.choices.some(c=>c.effect?.visit?.[1]===1)){
  add('「擦掉我名字的人手很穩，用的還是學會專配的去墨藥水。」她側過紙，讓你看見筆尖留下的凹痕。');
  if(w.cases.made===1)add('你記起陶土少女用左手刻下的辭呈。兩張紙上，同一個字的收筆都向左挑。');
 }
 if(n==='visit_lucien'&&w.bonds.lucien.trust>=2)add('「七三二年，我還是個送藥的見習生。老守鐘人把這一頁塞給我。隔了一個月，鐘樓就塌了。」');
 if(n==='lucien')sc.text='他把袍角的藥粉拍掉。乾了的粥漬還在。'+'\n'+sc.text;
 if(n==='merchant'&&has('vera'))add('薇拉收起銅幣。「壓畫賣鹽的那傢伙，袖口沾著教會封存庫的蠟。看畫框背面。」');
 if(n==='case_human'){
  add('覆核單背面列著兩項驗法。燒紅的銀針要試血溫，接下來七天，家屬不准送飯。');
  if(has('elin')||f.elinMet&&!cut336(s,'elin')&&siteOf(s,'elin')==='yard')add('艾莉諾低頭看著他的靴底。「那年我隊裡兩個孩子，穿的也是這一批。」');
 }
 if(n==='case_dead')add('「她叫過我的本名，我也答了。」他把請柬翻過來。「他們說，應了也不能替女兒簽字。」');
 if(n==='case_made')add('她伸出左手比畫最後那一筆。右手還在替主人抄下一封錄用信。');
 if(n==='case_giant')add('測繪官把一卷四四三年的《霜橋冷約》往身後藏了藏。');
 if(n==='case_dragon')add('帳頁下的王印已經裂了。欠款那欄倒一直有人描，墨跡清清楚楚。');
 if(n==='ink:key'&&sc.text.includes('什麼也沒有'))sc.text=sc.text.replace('她伸手往你的掌心一放，什麼也沒有。你卻下意識地接住了。','她解下腰間的黃銅鑰匙，擱在信封上。「它開不了鎖。拿在手裡，門外的人就知道屋裡有人醒著。」');
 if(n==='ink:key'&&f.dreamWatch)add('你用指腹試了試鑰匙的重量。她一看你的手，就把交代到一半的話吞了回去。');
 if(n==='depart'&&s.actions===5&&!has('lorin'))add('洛茵提著防風油燈站在城門洞裡。「城外起霜，冷了記得回頭。」');
 if(n==='depart'&&f.miloAccepted&&!f.miloKept&&!f.Loin_PrepaidDeath)add('信封裡的鑰匙磕著木牌。出了這道門，今夜就趕不回酒館了。');
 if(n==='depart'&&s.actions===2&&s.place==='z2_port'&&!has('lorin'))add('你回頭看了一眼。洛茵還在淺灘上，把河燈裡沾濕的祈願紙一張張攤平。');
 if(n==='ink:night'&&!sc.text.includes('冷海水'))add('「姊姊說，脫了鞋，才不會把冷海水帶進別人屋裡。」');
 if(n==='ink:sister'&&!f.miloKept&&!sc.text.includes('冷海水'))sc.text='洛茵說，米洛曾告訴她，進屋前要脫鞋，免得把冷海水帶進別人家。'+'\n'+sc.text;
 if(n==='ink:song'&&has('lorin'))add('洛茵看著鞋底。「彼方哪有回程票呢。巡守大概只是不忍心讓怕黑的孩子，連回頭看的念想都沒有。」');
 if(n==='bargain'&&!f.bellLime)sc.choices.push({text:'蹲下來，看看小鐘的內壁。',to:'lime336',free:true,hint:'不取走鐘 · 不耗時段'});
 if(n==='resolve'&&has('elin'))add('艾莉諾仍望著門外。「要是祂只肯聽一個人說話，剩下的人呢？」');
 if(n==='after')sc.choices=sc.choices.filter(c=>!c.flags?.confidant||!cut336(s,c.flags.confidant));
 if(n==='end'&&!vState(s).final&&f.endAwake&&s.life.finished?.includes('philo'))add('你想起菲洛說過，兩個人夢見同一片黑海，也許只是闖進了同一間房。');
 return sc
}
