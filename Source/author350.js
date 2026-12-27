// These tables and the what-if evaluator belong only to the editor.
function evaluateArc350(state,x={}){
 const first=state.VenusState||{},a=first.consent_sources||{};
 let points=Number(a.pact==='respect')+Number(['stop','equal'].includes(a.invitation))+Number(a.milo==='shared');
 points+=Number(!!x.honestReunion)+Number(!!(x.respectedIdentity&&x.leftRainOpen))+Number(!!(x.acceptedCause&&x.leftFateOpen));
 if(x.forcedName||x.createdGod)points-=2;
 const closed=x.intercepted||x.bannedFriends||x.specimen;
 points=closed?0:Math.min(6,Math.max(0,points));
 const H={...state.hidden,...x.hidden},war=['war','mediate'].includes(x.stance);
 const notTaken=x.weirDestroyed===false,action=x.action;
 const endings={
  mortal:x.settled&&(action==='farewell'||action==='stay'),
  sacrifice:['mediate','save'].includes(x.stance)&&action==='replace'&&(H.eth>=65||x.cassius),
  mutual_fall:points>=4&&['betray','aid'].includes(x.stance)&&notTaken&&action==='close'&&x.sheAgrees,
  pure_love:points>=4&&x.weirDestroyed&&x.autonomyIntact&&x.sheAgrees&&(x.colossus||x.throne)&&action==='release',
  godslayer:x.throne&&action==='burn',
  salvation:war&&notTaken&&action==='return',
  possession:H.des>=80&&(x.intercepted||x.bannedFriends)&&points<4,
  fanaticism:(H.fai>=80||x.religionFounded)&&action==='crown'&&x.ignoredStop,
  power:H.pol>=40&&(x.seizedPower||x.regentDeal||x.northDeal)&&action==='rule',
  desecration:state.Knowledge?.blank_note&&x.vessel&&x.specimen&&action==='research'
 };
 const early=first.ch1_ending==='milo_dawn';
 const id=early?'milo_dawn':closed?(endings.desecration?'desecration':endings.possession?'possession':null):Object.keys(endings).find(k=>endings[k])||null;
 const row=canon350.endings.find(r=>r.id===id);
 const tag=row?.tag??null;
 const seed={eligible:id===null?null:!!tag,world_state_tag:tag,active_crises:[],companion_fronts:{}};
 if(id==='pure_love'){
  seed.active_crises=['aurelia_revanchism','vista_debt_default','elf_living_oath_due','red_clay_resonance'];
  seed.companion_fronts={ELN:'west_aurelia',PHL:'east_forest',VER:'south_sea',LUC:'west_holy_see',LOI:'red_wastes'}
 }
 const ext=new Set(first.ext_flags||[]);
 if(x.throne&&!early)for(const k of ['Ext_OriginalThrone_Awake','Ext_Saintess_Echo','Ext_NorthThrone_Voice'])ext.add(k);
 return {id,points:early?first.venus_consent:points,companions:row?.companions||{},ext_flags:[...ext],Arc2_WorldSeed:seed}
}
function audit350(p){
 const out=[];
 const event=id=>p.events.find(e=>e.id===id);
 const node=(id,key)=>event(id)?.nodes?.find(n=>n.id===key);
 const review=(ok,why)=>{if(!ok)out.push(why)};
 if(p.id==='tideStudio'){
  review(event('vow')?.start===0&&event('vow')?.stop===3&&node('vow','lamp')?.text.includes('左手'),'洛茵初遇須在 11–12 日，初遇攤開左手。');
  review(event('knock')?.start===1&&event('knock')?.stop===5&&event('knock')?.when?.some(r=>r.type==='tag'&&r.key==='替米洛開門'),'米洛須先答應代守，11–13 日暮色開放。');
  review(node('knock','night')?.choices.some(c=>c.to==='bread'&&c.fx.some(t=>t.type==='item'&&t.key==='bread'&&t.value===-1)),'分食必須消耗一塊黑麥麵包。');
  review(node('knock','quiet')?.choices.some(c=>c.ending==='三人份的天明')&&node('knock','quiet')?.choices.some(c=>c.to==='hub'&&c.time===1),'分食後須能結局或耗一格繼續旅程。');
  review(p.careers.some(c=>c.name==='渡夢人'),'渡夢人職業辨析缺少對應的登記職業。');
  for(const [id,price,bids] of [['linenRoll',4,[7,6,5]],['salt',3,[4,5,7]],['ink',3,[4,7,5]]]){
   const g=p.wares.find(x=>x.id===id);
   review(g?.price===price&&g.qty===1&&JSON.stringify(g.bids)===JSON.stringify(bids),id+' 的基價、每日限購或三日收購價偏離下冊第 36 頁。')
  }
  const guard=p.foes.find(x=>x.id==='siege337');
  review(guard?.look==='guard338'&&guard.origin338==='person','白銀騎士先鋒須採人類分類與紅蠟白盾。');
  for(const [id,value] of Object.entries(edition335.rules337.gates))
   review((p.rules337||edition335.rules337).gates?.[id]===value,id+' 門檻應為 '+value+'。')
 }
 return out
}
function canonPanel350(){
 const C=canon350;
 const table=(title,data,columns)=>'<details class="volume350"><summary>'+esc(title)+'　·　'+data.length+'</summary>'+data.map(([key,...cells])=>'<section><b>'+esc(key)+'</b>'+cells.map((c,i)=>'<p><small>'+esc(columns[i]||'')+'</small> '+esc(c)+'</p>').join('')+'</section>').join('')+'</details>';
 const bosses=C.bosses.map(b=>[b.name,'HP '+b.hp+'　破勢 '+b.poise.join('＋'),'HP '+Math.ceil(b.hp*rules350.story.hp/100)+'　破勢 '+b.poise.map(t=>Math.max(1,t-rules350.story.bossBreak)).join('＋'),b.tactics,b.rewards]);
 const ends=C.endings.map(e=>[e.name,e.rule,e.tag||'第一大章完結',...Object.values(e.companions)]);
 return '<style>.volume350{border-bottom:1px solid #90785355;padding:6px 0}.volume350 summary{cursor:pointer;font-weight:600;padding:5px}.volume350 section{padding:12px 15px;margin:6px 0;background:#88704412;border-left:2px solid #a58b57}.volume350 small{font-weight:bold;opacity:.85}.volume350 p{margin:6px 0;line-height:1.75}</style>'+
 '<h3>正式設定索引　·　作者限定</h3><p>依正式原稿核對。展開條目查看角色掌握的線索、時點與代價。第一章已開放，後續資料供編排與規則驗證。</p>'+
 table('四層敘事',C.layers,['分工','落點','演出'])+
 table('上冊 v9　五大勢力',C.powers,['公開立場','實際追求'])+
 table('十八組織',C.orders,['工作與利益','身分'])+
 table('五色封蠟',C.seals,['特徵','效力','證據'])+
 table('十二國軍制',C.armies,['紋章','編制','破勢對策'])+
 table('中冊 v6　001',C.hero,['實裝依據'])+
 table('九段記憶',C.memory,['首次回扣','跨部影響'])+
 table('009 的知情界線',C.witness,['可寫','尚不能斷定'])+
 table('009 解鎖順序',C.venus,['判準'])+
 table('反派與灰區人物',C.villains,['語感','動機與破綻'])+
 table('定名配角與渡口群像',C.cast,['條目'])+
 table('下冊 v6　跨部旗標',C.flags,['第一章條件','後續影響'])+
 '<h3>後續系統　·　尚未開放遊玩</h3>'+
 table('四季循環',C.seasons,['行動','事件','節慶'])+table('立身路線',C.living,['收益','影響'])+
 table('軍教審判',C.trial,['指控','鐵證','結果'])+table('北境遠征',C.march,['官道','地下線'])+
 table('狀態詞條',C.status,['時長','規則'])+table('後三部頭目',bosses,['血與鐵','敘事巡禮','意圖','破局與戰利品'])+
 '<h3>同意帳本與終局　·　作者推演</h3><p>'+esc(C.consent)+'</p>'+
 arcTools350()+table('十條人生路線與五位旅伴',ends,['判定','繼承','艾莉諾','菲洛','薇拉','路西恩','洛茵'])+
 table('第二大章繼承',C.seeds,['續行','開局'])+table('五位旅伴前線',C.fronts,['區域','衝突'])
}

function arcTools350(){
 const choices=[
  ['pact','立約時尊重她的決定'],['invite','伸手後停下或平等邀約'],['milo','代守米洛並分食，沒有失約'],
  ['sea','海邊誠實作答'],['rain','尊重身分與雨巷留白'],['fire','承接灶火真相，不替她決定'],
  ['force','強戴神名或創教催生胎神'],['block','攔信或禁見旅伴'],['specimen','企圖標本化'],
  ['yes','她親自點頭'],['weir','擊破巨像並毀堰'],['aid','暗助立場且棄毀鐵堰']
 ];
 return '<details class="volume350"><summary>推演同意分數與終局門檻</summary><p>僅供試算，不會更改專案或玩家紀錄。這裡單獨比較純愛和相互墮落，其他條件見十線表。</p><div data-arc350>'+choices.map(([id,label])=>'<label style="display:block;margin:5px"><input type="checkbox" style="width:auto" value="'+id+'"> '+esc(label)+'</label>').join('')+'<p><strong data-result350 aria-live="polite">同意 0／6　·　尚未滿足兩條路線的條件</strong></p></div></details>'
}
function bindArc350(){
 const box=pop.querySelector('[data-arc350]');if(!box)return;
 box.addEventListener('change',()=>{
  const values=new Set(Array.from(box.querySelectorAll('input:checked'),e=>e.value)),has=k=>values.has(k);
  const v={VenusState:{consent_sources:{pact:has('pact')?'respect':null,invitation:has('invite')?'equal':null,milo:has('milo')?'shared':null}}};
  const ctx={honestReunion:has('sea'),respectedIdentity:has('rain'),leftRainOpen:has('rain'),acceptedCause:has('fire'),leftFateOpen:has('fire'),
   forcedName:has('force'),intercepted:has('block'),specimen:has('specimen'),sheAgrees:has('yes'),autonomyIntact:!has('block')&&!has('force')&&!has('specimen'),
   weirDestroyed:has('weir'),colossus:has('weir'),stance:has('aid')?'aid':null,action:has('weir')?'release':'close'};
  const r=evaluateArc350(v,ctx);
  let label=canon350.endings.find(e=>e.id===r.id)?.name||'尚未滿足兩條路線的條件';
  if(has('weir')&&has('aid'))label='毀堰與棄毀互斥，請擇一';
  else if(has('block')||has('specimen'))label='觸及歸零紅線，另核對佔有或褻瀆條件';
  box.querySelector('[data-result350]').textContent='同意 '+r.points+'／6　·　'+label
 })
}
