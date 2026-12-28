// Optional episodes share the journey's save/rewind boundary. No new data in old project files.
const field372=content360.relics;
const item372=Object.fromEntries([...field372.goods,...field372.relics].map(it=>[it.id,it]));
function loadout372(x){
 const bag={};
 if(x.flags.coin)bag.bm_shadow_coin=1;
 if(qty(x,'lens')||Object.values(x.pack?.worn||{}).includes('lens'))bag.lens=1;
 if(x.arc.pendulum)bag.pendulum=1;
 if(['kill','subdued'].includes(x.WorldState?.encounters?.red))bag.bm_quicklime=1;
 return {bag,heard:{},guard:1,tick:0}
}
function has372(x,id){
 if(id==='pendulum'&&x.arc.pendulum)return true;
 return !!(x.arc.cargo||loadout372(x)).bag[id]
}
function init372(x){
 return x.arc.cargo??=loadout372(x)
}
function preview372(x,seed){
 if(!x.arc?.sample||!seed?.fieldKit)return x;
 const p=init372(x);
 for(const it of Object.values(item372))if(seed.fieldKit===it.id||seed.fieldKit==='all')p.bag[it.id]=it.id==='bm_silver_patch'?3:1;
 arcAnchor(x,x.arc.part);
 return journal337(x)
}
function ledger372(x){
 const a=x.arc,p=init372(x);
 if(a.pendulum)p.bag.pendulum=1;
 x.ItemLedger.field_items={...p.bag};
 x.ItemLedger.field_marks={etched:!!p.scar,sleepless:!!p.insomnia,resistance:p.whisper?-1:0,clay_weapon:!!p.clay};
 x.ItemLedger.faceless_coin={owned:Number(!!p.bag.bm_shadow_coin),currency:false};
 x.Knowledge.vera_coin_owned=!!p.bag.bm_shadow_coin
}
function fieldList372(x){
 const p=x.arc.cargo||loadout372(x);
 return Object.entries(p.bag).filter(([,n])=>n>0).map(([id,n])=>item372[id]?.name+(n>1?' × '+n:'')).join('、')||'行囊空著。'
}
function notes372(x){
 const a=x.arc,p=a.cargo||loadout372(x);
 const marks=[p.scar&&'手指蝕疤',p.clay&&'黑陶嵌刃',p.whisper&&'低語 · 精神抗性 −1',p.insomnia&&'失眠 · 感知 −1',p.wine&&'借來的熟練 +2',p.hurt&&'幻痛 · 下戰起始生命 −'+p.hurt].filter(Boolean);
 let html='<h3>隨身物與代價</h3><p>'+esc(fieldList372(x))+'</p>'+(marks.length?'<p>'+esc(marks.join('　'))+'</p>':'');
 if(p.bag.needles)html+='<h3>活人削憶儀 · 無眠修會抄本</h3><p>'+esc(field372.scenes.needles)+'</p>';
 if(p.bag.inkstone){
  const clues=[[x.flags.writ||a.exhibits[4],'保全證人','討伐'],[a.exhibits[0],'別來','降臨'],[a.exhibits[2],'三十年新詞','三百年前的佚名文獻']];
  html+='<h3>洗名硯 · 紙背異文</h3>'+clues.filter(c=>c[0]).map(([,l,r])=>'<p>原跡　<mark>'+l+'</mark>　謄本　<del>'+r+'</del></p>').join('')
 }
 return html
}
function record372(x,text){
 x.arc.note=text;x.arc.journal.push(text)
}
function entry372(x,add){
 const a=x.arc;
 if(['village','report','prepare','north','crossing','palace','night'].includes(a.id))
  add('field372','走進暗巷，清點行囊',()=>{init372(x).page='home'},'市集、學派奇物與門牌委託',true)
}
// Day notices are derived from actual passage, never from opening a menu or loading a save.
function age372(x,days){
 const p=init372(x);
 p.tick+=days;
 if(!p.whisper&&p.bag.bm_clay_shard&&p.tick-(p.clayAt||0)>3){
  p.whisper=true;
  record372(x,'夜裡，包裹裡有嬰兒用老人的嗓子問你幾時回家。精神抗性 −1。')
 }
}
function after372(x,old,c,rng){
 const a=x.arc,prev=old.arc;
 if(!a||a.final||prev.fight||prev.cargo?.page||c.key.startsWith('back'))return;
 const p=init372(x);
 const main=prev.id==='village'&&a.main<prev.main||prev.id==='prepare'&&a.tasks> (prev.tasks||0)||prev.id==='crossing';
 if(prev.part!==a.part||prev.season!==a.season||main)age372(x,prev.id==='crossing'||prev.part!==a.part||prev.season!==a.season?4:1);
 if(main&&p.wine)sober372(x,rng)
}
function sober372(x,rng){
 const p=init372(x);p.wine=false;
 if(rng()<.5){
  x.hp=Math.max(1,x.hp-4);p.hurt=(p.hurt||0)+4;
  record372(x,'陌生人的傷口在肋骨下面醒了。生命 −4，傷勢保留到下次交鋒。')
 }else record372(x,'〔錯記〕我家門前有一棵梨樹。你把那一行圈起來。你家門前從沒種過樹。')
}
function fieldScene372(x,sc,add){
 const a=x.arc,p=a.cargo,bag=p.bag,part=a.part,line=field372.scenes;
 const give=k=>{bag[k]=(bag[k]||0)+1};
 const use=k=>{if(!--bag[k])delete bag[k]};
 const say=(title,body)=>Object.assign(sc,{speaker:'暗巷　·　'+x.gold+' G',title,text:body});
 const log=t=>record372(x,t);
 const act=(id,name,fn,hint='')=>add(id,name,fn,hint,true);
 const page=(id,label,hint='')=>act('field_'+id,label,()=>{p.page=id},hint);
 const close=()=>{delete p.page};
 const finish=(key,msg)=>{p.heard[key]=true;p.page='home';log(msg)};
 const guardFight=(why,elite=false)=>{
  p.heard.patrol=true;close();
  startEncounter(x,elite?12:11,a.id);
  a.fight.log=why;
 };
 const pageId=p.page;
 if(pageId==='home'){
  say('燈下的門牌',line.alley+'\n\n'+fieldList372(x));
  page('market','詢價，查看禁品的用法與反噬');
  page('schools','循著記號去找學派舊物');
  if(!p.heard.door)page(p.spoken?'door':'stranger','替送湯的人認門','完成後不再重複');
  if(!p.heard.file)page('file','比對兩份口糧簿','封蠟鑑識與偽造檢定');
  if(part>=3&&!p.heard.patrol)page('patrol','替運糧車過哨','先查看巡隊，再決定是否冒險');
  if(bag.bm_clay_shard&&!p.clay)act('setClay','將黑陶嵌進武器',()=>{p.clay=true;log('陶片嵌入武器。招式可穿甲，對人造生命破勢 +2。')},'陶片仍隨身，久帶有代價');
  if(bag.bm_memory_wine&&!p.wine&&(!p.heard.door||!p.heard.file))act('sip','借一口陌生人的熟練',()=>{use('bm_memory_wine');p.wine=true;log('你記得怎樣看紙上的浮水印。先查門或比對口糧簿，下一次檢定 +2。')},'限一次檢定或一個主行動，之後可能幻痛或錯記');
  if(bag.bm_silver_patch>=3&&!p.insomnia&&a.part===2&&a.id==='village'&&a.main)act('threeDays','連貼三日守在夢門外',rng=>{delete bag.bm_silver_patch;a.main--;if(p.wine)sober372(x,rng);p.insomnia=true;p.ward=true;age372(x,3);log('三夜過去，沒人叫你的名字。你在水裡看見一雙通紅的眼睛。下戰前兩回合免受干涉，感知 −1。')},'耗 3 張及 1 主行動，留下失眠代價');
  act('leave372','收好門牌，回原處',close);
  return sc
 }
 if(pageId==='market'){
  say('暗巷的價目',field372.goods.filter(it=>part>=it.part).map(it=>it.name+'　'+(it.price===null?'非賣品':it.price+' G')+'　'+it.source+'\n'+it.effect).join('\n\n'));
  for(const it of field372.goods){
   if(it.price===null||it.part>part||x.gold<it.price||bag[it.id]&&it.id!=='bm_silver_patch'||bag[it.id]>=3)continue;
   act('buy_'+it.id,'買下'+it.name+'　−'+it.price+' G',()=>{
    x.gold-=it.price;give(it.id);if(it.id==='bm_clay_shard')p.clayAt=p.tick;
    log(it.name+'　−'+it.price+' G。'+it.effect)
   },it.source)
  }
  if(!bag.bm_shadow_coin&&part===4&&x.flags.NightMarket_Passage)
   act('northCoin','沿著接回的紅線，到門牌下取信物',()=>{give('bm_shadow_coin');log('門牌後面塞著一枚無面銅幣。你回過頭，街口已經沒人了。')},'北境暗網 · 非賣品，搜身時有風險');
  else if(!bag.bm_shadow_coin&&x.flags.veraMet&&!x.flags.Vera_SelfSave&&!x.life?.left?.vera&&x.web?.visits?.vera!==-1)
   act('veraCoin','請薇拉捎一枚無面信物',()=>{give('bm_shadow_coin');log('信封上沒有落款，裡面是一枚磨掉面孔的銅幣。「別拿它付酒錢。」')},'非賣品 · 可通夜集。失去薇拉時另需紅線和門牌才能經雪線');
 }
 if(pageId==='schools'){
  say('借來的本事',field372.relics.filter(it=>it.part<=part).map(it=>(bag[it.id]?'◆ ':'◇ ')+it.name+'　'+it.source+'\n'+it.effect).join('\n\n'));
  const offer=(key,where,story)=>{
   if(bag[key])return;
   const cost=part===2;
   if(cost&&!a.short)return;
   act('learn_'+key,where,()=>{
    if(cost)a.short--;
    give(key);if(key==='inkstone')p.scar=true;
    log(story+'　取得'+item372[key].name+'。')
   },item372[key].effect+(cost?' · 耗一短時':''))
  };
  if(part===2&&a.id==='village'&&a.short){
   offer('tube','到譯社替人聽門','枯木貼上門板。裡面的人吸了一口氣，才敢應聲。');
   offer('needles','替無眠修會整理解剖院的舊匣',line.needles)
  }
  if(part===3){
   offer('inkstone','到奧古斯都的密室翻看硯底','手指邊緣白了一線。紙上被洗掉的字慢慢浮出。');
   offer('prism','在驗蹟庭收回被沒入的稜鏡','一束光穿過證人席上方，露出極細的拉魂線。')
  }
  if(part===4)offer('lantern','去黑鐵攻城工坊領燈','鐵匠把燈芯剪短。「多一寸火，燒的就是你自己的骨頭。」')
 }
 const roll=(rng,dc,adv=false)=>{
  const dice=Array.from({length:adv?3:2},()=>1+Math.floor(rng()*6)).sort((l,r)=>r-l);
  const bonus=mod(x.attr.wis)+(bag.lens?1:0)+(p.wine?2:0)-(p.insomnia?1:0);
  const total=dice[0]+dice[1]+bonus;
  log('調查　'+dice.join('、')+(adv?' 取高二':'')+'　合計 '+total+'／難度 '+dc+'。');
  if(p.wine)sober372(x,rng);
  return total>=dc
 };
 if(pageId==='stranger'){
  say('門牌翻過來了',line.stranger);
  for(const [k,s] of [['name','「你的全名是？」'],['street','「你走哪條門牌？」'],['tonight','「今晚該怎麼喊你？」']])
   act(k,s,()=>{p.guard=k==='name'?1:0;p.spoken=true;p.page='door';log(p.guard?'他把紙摺進袖裡。':'他鬆開了手指。「跟我走。」戒心 −1。')})
 }
 if(pageId==='door'){
  say('湯要送到哪裡',line.door);
  const answer=ok=>{
   if(ok){
    x.gold+=4;finish('door','左門後有活人的喘息，右邊只有空腔的回聲。她兩邊都敲了門。跑腿錢 +4 G。')
   }else{
    finish('door','跑腿的人拉你躲進車底。拐角處有人拿起了弩。');
    if(!bag.tube){close();startEncounter(x,11,a.id);a.fight.log='暗巷伏擊。'}
   }
  };
  if(bag.tube)act('listen372','貼上樹心筒辨認呼吸',()=>answer(true),'免檢定 · 避開伏擊');
  if(bag.bm_memory_wine&&!p.wine)act('password','喝一口殘沫，借用舊住客的暗號',rng=>{use('bm_memory_wine');answer(true);sober372(x,rng)},'耗一瓶，退酒會有代價');
  act('ear','把耳朵貼在門板上',rng=>answer(roll(rng,8+p.guard)), '感知調查 · 難度 '+(8+p.guard)+(bag.tube?'':' · 失敗遭伏擊'))
 }
 if(pageId==='file'){
  const f=x.flags;
  const clues={red:x.job==='戰士'||f.orderSealSource,violet:f.rubbing,cold:f.coldWaxRecognized||(hasMate(x,'vera')&&present374(x,'vera')),grey:f.sealed||f.audited||x.web?.posts?.guild,black:a.part===4&&a.day>=2};
  say('給她留一碗',line.file+'\n選一枚有把握的封印補上缺頁。一次機會。');
  const stamp=pass=>{
   if(pass){x.gold+=6;finish('file','她把一張新抄的糧票塞進碗底。「下個月，我還來這裡領嗎？」抄寫費 +6 G。')}
   else finish('file','書記把碗還給她，當著你的面劃掉了那個名字。')
  };
  for(const [k,mark,name] of field372.seals)act('seal_'+k,name+'　·　'+mark,rng=>stamp(roll(rng,9,!!clues[k])),(clues[k]?'有線索 · 3d6 取高二':'2d6')+' · 調查 9');
  if(bag.bm_acid_ink)act('wash','用強酸洗去原印',()=>{
   use('bm_acid_ink');p.scar=true;stamp(true);
   log('指尖留下灰白蝕疤。'+((hasMate(x,'philo')&&present374(x,'philo'))?'菲洛聞了一下，立即拉你去沖水。「月曜庫裡才有這味道。」':''))
  },'耗一瓶，免檢定 · 永久蝕疤')
 }
 if(pageId==='patrol'){
  const elite=part===4;
  const witness=!elite&&a.id==='report'&&hasMate(x,'elin')&&!x.life?.left?.elin&&x.web?.visits?.elin!==-1;
  say(elite?'白銀百夫長':'低階巡隊',line.checkpoint+(witness?'\n艾莉諾正在核對印記，她認得御前紅蠟。':'')+(bag.bm_shadow_coin?'\n搜出無面銅幣將以通魔罪開戰。':''));
  const pass=text=>{a.stress=Math.max(0,a.stress-1);finish('patrol',text+'　搭車歇腳，疲憊 −1。')};
  if(bag.bm_fake_wax)act('wax','出示偽造的御前止戈紅蠟',()=>{
   use('bm_fake_wax');
   if(elite)guardFight('百夫長掰斷蠟封，拔出了劍。',true);
   else if(witness)guardFight('艾莉諾用拇指碰了一下斷劍的缺口。「收起來。這是假的。」巡兵已經聽見了。');
   else pass('帶隊的年輕人不敢碰那方印，讓開了路。')
  },elite?'百夫長認得假印，將開戰':witness?'艾莉諾認得假印，將與巡兵開戰':'消耗一次，喝退巡隊');
  if(bag.bm_suture_pill)act('pulse','服縫心丸，讓覆核庭驗血',()=>{
   use('bm_suture_pill');pass('銀針驗不出脈搏。七小時後，運糧的人敲開了棺板。沒有真正恨你的人鎖棺，通往彼方的門仍然關著。')
  },'消耗一丸 · 以假死通行');
  act('inspect','留下來接受搜身',()=>bag.bm_shadow_coin?guardFight('巡兵把無面的那一邊舉給同伴看。「通魔。」',elite):pass('巡兵數過碗，又數了一遍人。把碗摞起來，少了一個。'),bag.bm_shadow_coin?'將開戰':'接受檢查')
 }
 page('home','退回巷口');act('leave372','回到旅程',close);
 return sc
}
function combatMenu372(x,sc,move){
 const a=x.arc,p=a.cargo||loadout372(x),b=a.fight,t=[];
 if(b.silence)t.push('封喉 '+b.silence+' 回合');
 if(b.ward)t.push('防夢 '+b.ward+' 回合');
 if(p.bag.prism&&[4,9].includes(b.n))t.push('稜鏡顯露拉魂線 · 暴傷 +25%');
 if(p.bag.lens)t.push('透鏡 · 抵禦反光致盲');
 if(p.bag.bm_suture_pill)t.push('縫心丸 · 遇致命傷自動耗用');
 if(p.whisper)t.push('黑陶低語 · 精神抗性 −1');
 if(t.length)sc.text+='\n'+t.join('　');
 if(p.bag.bm_quicklime&&!b.silence)move('powder','投擲生石灰封喉粉','沉默三回合 · 破勢 +1'+((hasMate(x,'lucien')&&present374(x,'lucien'))?' · 路西恩信任 −2、戒心 +2':''));
 if(p.bag.bm_silver_patch&&!b.ward)move('silver','貼上水曜防夢銀貼','兩回合免疫恐懼與精神干涉');
 if(p.bag.lantern&&!b.melted&&b.life>3)move('ember','點燃骨髓餘燼提燈','生命 −3 · 熔解重甲並攻擊')
}
function combatUse372(x,k){
 const a=x.arc,b=a.fight,p=init372(x);
 let note='';
 const consume=id=>{if(!--p.bag[id])delete p.bag[id]};
 if(k==='powder'){
  consume('bm_quicklime');b.silence=3;note='石灰封喉。';
  if((hasMate(x,'lucien')&&present374(x,'lucien'))){
   const l=x.web.bonds.lucien;l.trust-=2;l.guard+=2;
   note+='路西恩俯身乾嘔。「七三二年……後來，七三五年又來了一次。」信任 −2，戒心 +2。';
   a.journal.push(note)
  }
 }
 if(k==='silver'){consume('bm_silver_patch');b.ward=2;b.fear=0;note='銀貼貼住眉骨。'}
 if(k==='ember'){b.life-=3;b.melted=true;note='餘燼熔開了重甲。'}
 return note
}
function survive372(x){
 const b=x.arc.fight,p=x.arc.cargo;
 if(!b.life&&p?.bag.bm_suture_pill){
  delete p.bag.bm_suture_pill;b.life=1;b.feigned=true;
  b.log='縫心丸讓心跳停了七小時。敵人從你身旁走過。醒來時只剩 1 點生命。';
  x.arc.journal.push(b.log)
 }
}
