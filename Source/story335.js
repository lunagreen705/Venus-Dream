// P36–40. A recollection is selected once. Echoes have no stat effects.
const storyIndex335=Object.fromEntries(edition335.add.map(x=>[x.id,x]));
const endKeys335={'空座之邀':'endSeat','未完成的朝聖':'endPilgrim','醒來的人':'endAwake','反轉的注視':'endGaze'};
const hasPrayer335=s=>!!s.flags.prayer&&!s.flags.prayerGiven&&s.web?.visits?.lucien!==-1;
function migrate335(s){
 const f=s.flags;
 if(f.book){delete f.book;s.oldOpening=true}
 if(f.prayer)f.prayerRead=true;
 if(f.deposited)delete f.inkCopy;
 if(s.web?.visits?.lucien===-1||f.prayerGiven){f.prayerGiven=true;delete f.prayer}
 if(f.portraitMemory||s.node==='merchantFail')delete f.portraitExamined;
 if(s.node==='portraitReveal'&&!f.portrait)s.node=f.portraitExamined?'portraitSketch':'altar';
 if(Object.hasOwn(endKeys335,s.ending))f[endKeys335[s.ending]]=true;
 if(s.node==='wake'&&!edition335.mem.some(m=>f[m.key]))s.node='past1';
 if(!s.canon335&&f.registered)s.oldOpening=true;
 s.canon335=true;
 if(s.flags.portraitExamined)s.flags.canvasSeal=true;
 return migrate337(s)
}
function memories335(s){
 return edition335.mem.filter(m=>s.flags[m.key]&&m.node===s.node&&
  (m.key!=='warmBowl'||s.web.bonds.lily.guard>=2)&&
  (m.key!=='cabinLatch'||bookData.events.some(e=>e.id==='knock'&&e.nodes.some(n=>n.id==='night')))&&
  (m.key!=='dreamWatch'||bookData.events.some(e=>e.id==='vow'&&e.nodes.some(n=>n.id==='key'))))
}
function diary335(s){
 const f=s.flags,items=edition335.mem.filter(m=>f[m.key]);
 let body=items.map(m=>'<p><b>'+esc(m.name)+'</b>　'+esc(m.answer)+(f['seen_'+m.key]?'<br><small>再度想起　'+esc(m.echo)+'</small>':'')+'</p>').join('');
 if(s.oldOpening)body+='<p>本旅程始於舊版。舊對話保留當時的記錄，未選的往事不補算。</p>';
 if(f.miloAccepted||f.miloReturned||f.Loin_PrepaidDeath&&f.chapel)body+='<h3>借一晚的夢</h3><p>'+(f.miloKept?(f.miloShared?'米洛留下的半塊麵包分成了三份。':'這一夜，有人陪著米洛。'):f.miloReturned?'你把信封退還給了洛茵。':f.Loin_PrepaidDeath?'酒館那一夜，你沒有到場。':'你答應代守。渡鴉酒館仍有一盞燈等你。')+'</p>';
 if(f.palmSeen)body+='<p>洛茵左手的墨洗不掉了。她在掌紋間反覆寫著同一個名字。</p>';
 if(f.ashesSeen)body+='<p>閣樓的帳冊燒得一頁也沒剩。薇拉已經離開。</p>';
 if(f.pennyCase)body+='<h3>兩枚銅子的委託</h3><p>'+esc(pennySummary335(f))+'</p>';
 return body?'<h3>那個冬天</h3>'+body:''
}
function clues335(s){
 const f=s.flags;
 return [...new Set([f.archive&&'鐘與眼睛的符號',hasPrayer335(s)&&'無名聖女的禱文',f.portrait&&'異常肖像',f.portraitExamined&&'肖像速寫',f.portraitMemory&&'畫框的紋樣',f.coin&&'無面銅幣',f.ledger&&'朝聖名冊',f.inkCopy&&!f.deposited&&'姓名副本',f.deposited&&'姓名副本已交存',f.writ&&'討伐令底稿',f.copy&&'豁免令拓印',f.rubbing&&'封蠟拓片',f.keptBell&&'守鐘人的黃銅鐘',...s.discovered].filter(Boolean))].map(t=>'<p>'+esc(t)+'</p>').join('')||'尚未取得線索。'
}
function pennySummary335(f){
 let note=f.killedKeeper?(f.pennyFile?'委託已留檔，簽名欄空著。':f.pennyKitchen?'廚房替弟弟留了一碗湯。':f.pennyPaid?'兩枚銅子已清帳。':f.pennyPen?'孩子自己收起委託單。':'弟弟捏著畫了鐘的委託單。'):f.pennyFile?(f.pennySigned?'本人簽回「尚欠一枚」。':f.pennyClosed?'未遇本人。明天再找。':'正式立案，不得押送。'):f.pennyKitchen?'廚房代為帶話。':f.pennyPaid?'兩枚銅子已清帳。':f.pennyPen?'孩子自己搭上板車。':'弟弟要討回兩枚銅子。';
 if(f.bellReturned)note+='黃銅鐘已歸還。';else if(f.pennyDue)note+='約定翌晨還鐘。';else if(f.pennyRefused)note+='弟弟另案追鐘。';
 return note
}
function extraScene335(s){
 const id=s.node,f=s.flags,ref=storyIndex335[id];if(!ref||id==='end')return;
 const {labels,...sc}=ref;sc.cast=[...ref.cast];sc.choices=[];
 const link=(i,to,flags={},other={})=>sc.choices.push({text:labels[i],to,flags,...other});
 if(id.startsWith('past')){
  const t=Number(id.slice(-1));
  edition335.mem.slice(3*t-3,3*t).forEach((m,i)=>link(i,t===3?'wake':'past'+(t+1),{[m.key]:true},{h:{...m.h},trait:m.trait}));
 }else if(id==='portraitSketch'){
  link(0,'bargain',{portraitChanged:true},{discover:'會生長的畫'})
 }else if(id==='pennyDesk'){
  if(f.sealed)sc.text+='\n書記把封好的舊案收進抽屜，另取了一張新紙。';
  link(0,'pennyTell',{pennyCase:true});link(1,'after',{pennySkipped:true})
 }else if(id==='pennyTell'){
  const words=[];
  if(f.delivered)words.push('「上回的湯，」他認出了你，「你替我帶話了嗎？」',f.family?'「帶了。他聽見了。」':'你搖搖頭。「那你等等，這回我自己說。」');
  words.push(sc.text);
  if(f.rescued)words.push('你提起橋下那兩雙眼睛。孩子捂住臉。「他叫我數到五十。我數到二十就睜開眼，他還在穿鞋。」\n「後來呢？」\n「我又閉上了呀。」');
  else if(f.killedKeeper)words.push('你告訴他，哥哥不會再回來了。孩子把委託單壓平，手一直按著哥哥的名字。');
  else if(f.sawAltar)words.push('「他正拿塊布擦石座。」\n「什麼顏色？」\n「邊上繡了朵黃花。」\n他捏緊筆，添了一小格。「還有我一條枕巾。」');
  else if(f.sawBreach)words.push('你說破門時，門板上的木閂擦過了哥哥的耳朵。孩子往前挪了半步，把自己的耳朵湊過來。「比給我看。哪裡？」');
  else if(f.sawPrint||f.missing)words.push('你只說牆上有個小小的血手印。他踮起腳來，比著你說的高度。\n「我怕你認錯人。」\n「我只是想知道，還要長多少。」');
  else words.push('你想了想，告訴他：「這一段我沒看清。」');
  if(f.keptBell){
   words.push('他最後才指了指你腰間的鐘。「那一件，哪天還？」');
   link(1,'pennyWrite',{pennyDue:true});link(2,'pennyWrite',{pennyRefused:true})
  }else link(0,'pennyWrite');
  sc.text=words.join('\n')
 }else if(id==='pennyWrite'){
  if(f.pennyRefused)sc.text='他去對面窗口另填了一張追討銅鐘的單子。回來時，手裡還捏著第一張。\n'+sc.text;
  if(f.sealed)sc.text+='\n書記指指空白的紙。「舊證詞仍然封存。這一件只寫他自己說的話。」';
  ['pennyFile','pennyKitchen','pennyPaid','pennyPen'].forEach((k,i)=>link(i,'after',{[k]:true}))
 }else if(id==='pennyReply'||id==='pennyBridge'){
  let bridge=false;
  if(id==='pennyReply'){
   if(f.pennyFile){
    bridge=!f.killedKeeper&&!f.missing&&!!(f.rescued||f.sawAltar||f.sawBreach);
    sc.text+=bridge?'\n送件人照約定沒押人回來，只帶回委託單。哥哥在「不得押送」下面歪歪斜斜簽了四個字。「尚欠一枚」。\n孩子把紙折進懷裡。「走吧，給你看他怎麼還。」':'\n退件上只有「未遇本人」。孩子把紙翻過來，畫了條繞過水窪的路。\n「這條是明天的。」';
   }else if(f.pennyKitchen)sc.text+=(f.delivered?'\n你把刻著鐘的木匙穿過罐耳，請廚房認著這個記號送湯。':'\n你在湯罐上畫了把小鉗子，請廚房照這個記號帶話。')+'\n跟著空罐回來的有一枚銅子。孩子把它翻了又翻。「這是誰還的呢？」';
   else if(f.pennyPaid)sc.text+='\n昨天替哥哥清了帳，今天他已買到鉗子。他在尋牛的告示旁貼了一張招工單。\n「徵一人扶梯子。要會吹口哨。只收哥哥。」';
   else sc.text+='\n你昨天放回羽毛筆，他就自己爬上跑腿人的板車。今早車子又從這裡出發。\n「求人辦事得付錢。跟著走，免費。」他給你挪了一個位子。';
  }
  if(bridge)link(0,'pennyBridge',{pennySigned:true});
  else if(f.keptBell&&f.pennyDue)link(id==='pennyBridge'?0:1,'pennyBell',{keptBell:false,bellReturned:true,promise:false});
  else link(id==='pennyBridge'?1:2,'end',{pennyClosed:true})
 }else if(id==='pennyBell')link(0,'end',{pennyClosed:true});
 return sc
}
function decorate335(s,sc){
 const f=s.flags;
 if(s.node==='end'&&f.pennyCase&&!vState(s).final){
  if(!f.pennyClosed)sc.choices.push({text:'翌晨，去看那張畫了鐘的委託單。',to:'pennyReply'});
  else sc.text+='\n\n〈兩枚銅子的委託〉　'+pennySummary335(f)
 }
 if(s.node==='after'&&f.pennyCase)sc.text=pennySummary335(f)+'\n\n'+sc.text;
 for(const m of memories335(s))sc.text+='\n\n'+m.echo;
 return sc
}
function completed335(s,c,before,scene){
 const f=s.flags;
 if(c.ending&&Object.hasOwn(endKeys335,c.ending))f[endKeys335[c.ending]]=true;
 if(before.node==='altar')f.sawAltar=true;
 if(before.node==='breach')f.sawBreach=true;
 if(before.node==='silence')f.sawPrint=true;
 if(before.node==='refuge')f.rescued=true;
 if(c.flags?.prayer)f.prayerRead=true;
 if(c.flags?.deposited)delete f.inkCopy;
 if(c.effect?.visit?.[0]==='lucien'&&c.effect.visit[1]<0){delete f.prayer;f.prayerRead=true;f.prayerGiven=true}
 for(const m of memories335(before))f['seen_'+m.key]=true;
 if(before.node==='return'&&s.node==='after'&&c.standardReport&&!f.pennyOffered){
  f.pennyOffered=true;s.node='pennyDesk'
 }
 return completed336(s,c,before)
}
function seedOriginal335(s,seed){
 const f=s.flags;
 if([...fires337,'dream1','dream2','past1','past2','past3','wake','guild','guild2'].includes(s.node)){
  s.skills=[];s.job='無名朝聖者';delete f.registered;s.actions=0
 }
 if(s.node.startsWith('visit_')){
  const k=s.node.slice(6);
  s.actions=seed.at===3?3:2;
  s.place=k==='philo'?'inn':visits[k][0];
  f[k+'Met']=true;
  s.web.bonds[k].trust=Math.max(1,s.web.bonds[k].trust);
  if(k==='lucien'&&!f.prayerGiven)f.prayer=f.prayerRead=true
 }
 if(s.node.startsWith('case_'))s.place=streets[s.node.slice(5)][2];
 if(s.node==='portraitSketch')f.portraitExamined=true;
 if(s.node==='portraitReveal')f.portrait=true;
 if(s.node.startsWith('penny')||['return','after','lastDream','end'].includes(s.node))f.chapel=true;
 if(s.node.startsWith('penny')&&s.node!=='pennyDesk')f.pennyCase=true;
 if(['pennyReply','pennyBridge','pennyBell','end'].includes(s.node)){
  s.ending=Object.keys(endKeys335).find(k=>f[endKeys335[k]])||seed.finale||'空座之邀';
  f[endKeys335[s.ending]]=true
 }
 if(s.node==='pennyReply'&&!['pennyFile','pennyPaid','pennyKitchen','pennyPen'].some(k=>f[k]))f.pennyFile=true;
 if(s.node==='pennyBridge')f.pennyFile=f.pennySigned=true;
 if(s.node==='pennyBell'){f.bellReturned=true;delete f.keptBell}
 if(f.prayerGiven)delete f.prayer;
 if(f.deposited)delete f.inkCopy;
 if(f.portraitMemory)delete f.portraitExamined;
 if(seed.guard!=null)s.web.bonds.lily.guard=seed.guard
}
// Branches inherit an existing native option. Only a displayed option can be used.
// Original conditions, rolls, story effects and time costs remain authoritative.
function patchScene335(s,sc){
 if(s.node.startsWith('ink:')||s.node==='end'&&vState(s).final)return sc;
 const p=bookData.patches.find(a=>a.id===s.node);if(!p)return sc;
 const matches=x=>(x.when||[]).every(r=>vMatch(s,r));
 for(const k of ['title','speaker','voice','text'])if(p[k])sc[k]=p[k];
 for(const v of p.variants||[])if(matches(v)){
  if(v.text)sc.text=v.mode==='append'?sc.text+'\n\n'+v.text:v.text;
  if(v.voice)sc.voice=v.voice;if(v.speaker)sc.speaker=v.speaker
 }
 const options=[];
 function apply(c,x,i){
  if(!matches(x))return;
  const a=structuredClone(c);if(x.text)a.text=x.text;
  if(x.jump&&edition335.routes[s.node]?.includes(x.jump)&&!a.roll&&!a.ending&&!a.trial&&!a.free)a.to=x.jump;
  if(x.fx?.length){
   const bag={};
   for(const r of x.fx){
    const k=r.key;
    if(r.type==='gold')a.gold=(a.gold||0)+r.value;
    if(r.type==='item')bag[k]=(bag[k]||0)+r.value;
    if(['attr','h'].includes(r.type)||r.type==='rel'&&Object.hasOwn(V.friends,k)){
     a[r.type]??={};a[r.type][k]=(a[r.type][k]||0)+r.value
    }
   }
   if(s.gold+(a.gold||0)<0||Object.entries(bag).some(([k,v])=>(s.pack.bag[k]||0)+v-(a.spend===k?1:0)<0)||!itemRule2(s,{ink:{bag}}))return;
   a.originalFx={fx:x.fx,bag,useKey:'orig_'+s.node+'_'+i}
  }
  options.push(a)
 }
 for(const c of sc.choices){
  const i=p.labels.findIndex(l=>l.source===c.text);
  if(i<0)options.push(c);else apply(c,p.labels[i],i)
 }
 (p.branches||[]).forEach((x,i)=>{
  const c=sc.choices.find(c=>c.text===x.source);if(c&&x.text.trim())apply(c,x,'b'+i)
 });
 if(options.length)sc.choices=options;
 else if(sc.choices.length)sc.voice=(sc.voice||'')+'　〔改寫條件擋住所有選項，已恢復本幕原選項。〕';
 return sc
}
