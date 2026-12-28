function evaluateArc350(state,x={}){return resolveRoutes(state,x,canon350.endings)}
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
 '<h3>正式設定索引　·　作者限定</h3><p>依正式原稿核對。展開條目查看角色掌握的線索、時點與代價。四部已串接。下方可試算旅途選擇的結果。</p>'+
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
 '<h3>第二至四部　·　旅程與終局</h3>'+
 table('八大禁品 · 實際規則',content360.relics.goods.map(o=>[o.name,o.id,o.source,o.price===null?'非賣品':o.price+' G',o.effect]),['代碼','取得','價格','效果與代價'])+
 table('七學派奇物 · 實際規則',content360.relics.relics.map(o=>[o.name,o.source,o.effect]),['取得','效果'])+
 table('四季循環',C.seasons,['行動','事件','節慶'])+table('立身路線',C.living,['收益','影響'])+
 table('八件地方故事',content360.journey.tales.map(([name,body,,a,,b,miss],i)=>[name,content360.journey.seasons[Math.floor(i/2)][0],body,content360.journey.continuity.late[i],miss,a,b]),['季節','赴約','遲到','錯過','第一選項','第二選項'])+
 table('清冊期結算',Object.entries(content360.journey.continuity.tax),['結果'])+
 table('六證來源與採信',content360.journey.trials.flatMap(([who,,pair,points])=>pair.map(k=>[content360.journey.exhibits[k],who,content360.journey.exhibits[pair.find(i=>i!==k)],'兩件同輪拍出 +'+points])),['指控方','搭配','採信'])+
 table('734 密信取得途徑',Object.entries(content360.journey.letter734.sources).filter(([k])=>k!=='legacy').map(([k,name])=>[name,['mercy','defeat'].includes(k)?'同時取得白銀冷蠟護心鏡':'不發單挑戰利品','交莫爾公開或私留。調停與暗助須公開才能說服巨騎。']),['戰利品','去向'])+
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
  ['force','強戴神名，傷害自主'],['cult','三季獻名成教，催生胎神'],['block','攔信或禁見旅伴'],['specimen','企圖標本化'],
  ['yes','她親自點頭'],['weir','擊破巨像並毀堰'],['throne','擊破原座殘影'],['settled','同一門生計扎根三季'],
  ['eth','人倫達 65'],['cassius','卡修斯談及替代活栓'],['des','慾望達 80'],['fai','信仰達 80'],['ignore','無視她喝止'],
  ['pol','政治達 40'],['deal','與攝政或北境交易'],['command','參戰奪權'],['blank','持有空欄筆記'],['vessel','接管人工容器']
 ];
 const select=(key,title,items)=>'<label>'+title+' <select data-branch="'+key+'">'+Object.entries(items).map(([k,v])=>'<option value="'+k+'">'+esc(v)+'</option>').join('')+'</select></label>';
 return '<details class="volume350"><summary>推演同意分數與終局門檻</summary><p>選立場、行動與已發生的事，可試算十線和五人去向。此處只驗算條件，不會更改存檔。攔信與標本化會先封死其他路線。</p><div data-arc350>'+
  select('side','遠征',{none:'未北上',war:'參戰',mediate:'調停',aid:'暗助',betray:'背叛'})+
  select('act','抉擇',{release:'讓她自由',stay:'放下告別',replace:'以己代石',close:'關門',burn:'焚簿',return:'壓回巨石',intercept:'攔信',crown:'加冕',rule:'稱王',research:'拆解神格'})+
  choices.map(([id,label])=>'<label style="display:block;margin:5px"><input type="checkbox" style="width:auto" value="'+id+'"> '+esc(label)+'</label>').join('')+
  '<p data-result350 aria-live="polite" style="white-space:pre-line">同意 0／6　·　尚未滿足條件</p></div></details>'
}
function previewRoute374(stance,action,values){
 const has=k=>values.has(k);
 const v={VenusState:{consent_sources:{pact:has('pact')?'respect':null,invitation:has('invite')?'equal':null,milo:has('milo')?'shared':null}},
  Knowledge:{blank_note:has('blank')},hidden:{eth:has('eth')?65:0,des:has('des')?80:0,fai:has('fai')?80:0,pol:has('pol')?40:0}};
 const ctx={stance,action,honestReunion:has('sea'),respectedIdentity:has('rain'),leftRainOpen:has('rain'),acceptedCause:has('fire'),leftFateOpen:has('fire'),
  forcedName:has('force'),createdGod:has('cult'),religionFounded:has('cult'),intercepted:has('block')||action==='intercept',specimen:has('specimen')||action==='research',
  sheAgrees:has('yes'),autonomyIntact:!has('force'),weirDestroyed:has('weir'),colossus:has('weir'),throne:has('throne'),settled:has('settled'),
  cassius:has('cassius'),ignoredStop:has('ignore'),regentDeal:has('deal'),seizedPower:has('command'),vessel:has('vessel')};
 const r=evaluateArc350(v,ctx),row=canon350.endings.find(e=>e.id===r.id);
 const label=row?row.name:r.breakdown.closed?'已歸零，另核對佔有或褻瀆條件':'尚未滿足條件';
 const names={ELN:'艾莉諾',PHL:'菲洛',VER:'薇拉',LUC:'路西恩',LOI:'洛茵'};
 return ['同意 '+r.points+'／6　·　'+label,...Object.entries(r.companions).map(([k,v])=>names[k]+'　'+v),
  row?.tag?content360.journey.continuity.seeds[row.tag].echo:row?'第一大章完結':''].join('\n').trim()
}
function bindArc350(){
 const box=pop.querySelector('[data-arc350]');if(!box)return;
 box.addEventListener('change',()=>{
  const values=new Set(Array.from(box.querySelectorAll('input:checked'),e=>e.value));
  const read=k=>box.querySelector('[data-branch="'+k+'"]').value;
  box.querySelector('[data-result350]').textContent=previewRoute374(read('side'),read('act'),values)
 })
}
