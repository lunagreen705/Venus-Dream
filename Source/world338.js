// World state, the traveller's knowledge and custody are deliberately distinct.
// This file is shared with the studio preview. It contains only chapter I-facing copy.
function street338(s){
 const f=s.flags,w=s.WorldState,l=s.ItemLedger,q=s.web?.cases||{};
 const debt=q.dragon===1?'renewed':q.dragon===-1?'bought_out':'unseen';
 const has=debt==='renewed';
 const mark=(key,on)=>{if(on)f[key]=true;else delete f[key]};
 mark('C3_ClaimRenewed',has);
 mark('C3_ClaimBoughtOut',debt==='bought_out');
 mark('C3_ClaimReceipt',has);
 if(q.fae===1)f.soldRain=true;
 w.red_scale_debt=debt;
 w.rain_contract=f.soldRain?'sold':q.fae===-1?'released':'open';
 w.night_market_priority=!!f.NightMarket_Passage;
 l.red_scale_receipt={owned:Number(has),transferable:false};
 l.faceless_coin={owned:Number(!!f.coin),currency:false};
 l.rain_sale={paid_G:f.soldRain?money338.rain:0};
 l.penny_request={coppers:f.pennyPaid?2:0,debited_G:0};
}
function waybill338(s){
 const rows=['<p>'+currency338+'</p>','<p>商隊告示　王都往東北灰堰村，車資 '+money338.caravan+' G，約四十至五十日。隨隊護衛免票。<br>公會西郊鐘聲案　一般結案報酬 '+money338.report+' G。</p>'];
 if(s.flags.coin)rows.push('<p>無面銅幣是信物，不折作零錢。</p>');
 if(s.flags.pennyCase)rows.push('<p>弟弟的兩枚銅子只記在委託單上，銀幣帳不扣款。</p>');
 return '<details class="leaf337"><summary>商會換算與車資</summary>'+rows.join('')+'</details>'
}
function notebook338(s){
 const f=s.flags,lines=[];
 if(f.C3_ClaimReceipt)lines.push('赤鱗旅舍　公會收執聯還在。沒人肯在「何日歸還」那格替那位欠客落筆。');
 if(f.C3_ClaimBoughtOut)lines.push('赤鱗旅舍　舊債已由王室買斷。註銷章蓋過了日期，我沒有拿到收執聯。');
 if(f.soldRain)lines.push('檐下　收迄一百枚銀格羅申。糖紙上兩雙鞋並排，傘往哪邊斜，我想不起來。');
 else if(f.street_fae_b)lines.push('檐下　契約已解。我還記得母親那隻濕透的鞋。');
 if(f.registered){
  const training={法師:'見習筆記　符文沿著舊骨的餘溫發亮。合上書，燈芯旁還留著一圈白斑。',神官:'施粥棚的紙條　包紮前先把雙手搓熱。守了一夜，換旁人握一會兒。',渡夢人:'引魂燈　燈芯沾著舊日守夜人留下的餘溫。走到岸邊，我的手已經冷了。'};
  if(Object.hasOwn(training,s.job))lines.push(training[s.job])
 }
 if(!lines.length)return '';
 return '<details class="leaf337"><summary>隨身札記　'+lines.length+'</summary>'+lines.map(t=>'<p>'+esc(t)+'</p>').join('')+'</details>'
}
function nature338(b){
 const t=trials[b.kind||'bell'];
 return t?.origin338||originalOrigins338[t?.id||b.kind]||'person'
}
function dead338(b){return ['returned','spirit'].includes(nature338(b))}
function ferryman338(s){return s.job==='渡夢人'||job2(s)?.id==='z2_ferryman'}
function weak338(s,b,act){
 if(!dead338(b))return false;
 if(act==='art')return ferryman338(s);
 if(act!=='skill'&&act!=='attack')return false;
 return worn(s,'z2_oar')||(act==='skill'&&job2(s).template==='神官'&&!ferryman338(s))
}
function arcane338(s,b,act){return act==='skill'&&job2(s).template==='法師'&&nature338(b)==='craft'}
function break338(s,b,act){
 const role=job2(s).template;
 let n=act==='art'?2:1+Number(act==='skill'&&role==='戰士')+Number(!!b.expose);
 if(arcane338(s,b,act))n+=1;
 if(weak338(s,b,act))n*=2;
 if(act!=='art'&&worn(s,'hammer337'))n*=1.25;
 if(act!=='art'&&!b.struck&&worn(s,'core337'))n=cap337(b);
 return n
}
function resist338(b,n){
 const kind=nature338(b);
 if(kind==='beast'&&!b.blind&&!b.bound338&&!b.expose)n-=2;
 if(kind==='echo'&&!b.expose&&b.poise<cap337(b)-1)n=Math.ceil(n/2);
 return n
}
function fieldNote338(b){
 return ({returned:'失控還屍者 · 斷潮槳、祝聖擊或回岸使破勢翻倍，同擊只算一次。',spirit:'仍能應答的亡者 · 斷潮槳、祝聖擊與回岸克制亡者。',craft:'機關造物 · 奧術爆發可穿過架盾，菲洛能指出破綻。',beast:'畸變獸 · 甲殼減傷。致盲或繫索箭可破防。',echo:'無名殘響 · 引魂燈可照出弱點，連續破勢可穿透。',person:''})[nature338(b)]||''
}
function teach338(s,sc){
 if(s.node==='case_dragon'){
  for(const c of sc.choices){
   if(c.effect?.local?.[0]!=='dragon')continue;
   c.hint+=(c.effect.local[1]===1?' · 取得債權收執聯':' · 舊帳註銷，無收執聯')
  }
 }
 if(s.node==='report'&&s.path.fights.at(-1)?.kind==='red337'){
  sc.cast=['hero'];sc.alias=trials.red337.name;sc.guestBase=trials.red337.look
 }
 return sc
}
