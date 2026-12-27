// P36–40. A recollection is selected once. Echoes have no stat effects.
const endKeys335=structuredClone(content360.systems.endKeys335);
const hasPrayer335=s=>!!s.flags.prayer&&!s.flags.prayerGiven&&s.web?.visits?.lucien!==-1;
const storyIndex335=Object.fromEntries(edition335.add.map(row=>[row.id,row]));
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
 if(f.miloAccepted||f.miloReturned||f.Loin_PrepaidDeath&&f.chapel)body+='<h3>借一晚的夢</h3><p>'+(f.miloKept?(f.miloShared?lines360.diary335.miloShared:lines360.diary335.miloShared_2):f.miloReturned?lines360.diary335.miloReturned:f.Loin_PrepaidDeath?lines360.diary335.Loin_PrepaidDeath:lines360.diary335.Loin_PrepaidDeath_2)+'</p>';
 if(f.palmSeen)body+='<p>洛茵左手的墨洗不掉了。她在掌紋間反覆寫著同一個名字。</p>';
 if(f.ashesSeen)body+='<p>閣樓的帳冊燒得一頁也沒剩。薇拉已經離開。</p>';
 if(f.pennyCase)body+='<h3>兩枚銅子的委託</h3><p>'+esc(pennySummary335(f))+'</p>';
 return body?'<h3>那個冬天</h3>'+body:''
}
function clues335(s){
 const f=s.flags;
 return [...new Set([f.archive&&lines360.clues335.archive,hasPrayer335(s)&&lines360.clues335.archive_2,f.portrait&&'異常肖像',f.portraitExamined&&'肖像速寫',f.portraitMemory&&lines360.clues335.portrait,f.coin&&'無面銅幣',f.ledger&&'朝聖名冊',f.inkCopy&&!f.deposited&&'姓名副本',f.deposited&&lines360.clues335.ledger,f.writ&&lines360.clues335.inkCopy,f.copy&&lines360.clues335.deposited,f.rubbing&&'封蠟拓片',f.keptBell&&lines360.clues335.writ,...s.discovered].filter(Boolean))].map(t=>'<p>'+esc(t)+'</p>').join('')||lines360.clues335.note
}
function pennySummary335(f){
 let note=f.killedKeeper?(f.pennyFile?lines360.pennySummary335.pennyFile:f.pennyKitchen?lines360.pennySummary335.pennyKitchen:f.pennyPaid?lines360.pennySummary335.pennyPaid:f.pennyPen?lines360.pennySummary335.pennyPen:lines360.pennySummary335.pennyPen_2):f.pennyFile?(f.pennySigned?lines360.pennySummary335.pennySigned:f.pennyClosed?lines360.pennySummary335.pennyClosed:lines360.pennySummary335.pennyClosed_2):f.pennyKitchen?lines360.pennySummary335.pennyKitchen_2:f.pennyPaid?lines360.pennySummary335.pennyPaid:f.pennyPen?lines360.pennySummary335.pennyPen_3:lines360.pennySummary335.pennyPen_4;
 if(f.bellReturned)note+=lines360.pennySummary335.bellReturned;else if(f.pennyDue)note+=lines360.pennySummary335.pennyDue;else if(f.pennyRefused)note+=lines360.pennySummary335.pennyRefused;
 return note
}
function extraScene335(s){return render360(s,'extra')}
function decorate335(s,sc){
 const f=s.flags;
 if(s.node==='end'&&f.pennyCase&&!vState(s).final){
  if(f.pennyClosed)sc.text+=lines360.decorate335.pennyClosed+pennySummary335(f)
 }
 append360(s,sc,'epilogue');
 if(s.node==='after'&&f.pennyCase)sc.text=pennySummary335(f)+'\n\n'+sc.text;
 for(const m of memories335(s))sc.text+='\n\n'+m.echo;
 return sc
}
function completed335(s,c,before,scene){
 const f=s.flags;
 if(c.ending&&Object.hasOwn(endKeys335,c.ending))f[endKeys335[c.ending]]=true;
 applyEffects360(content360.effects.onScene,s,c,before);
 for(const m of memories335(before))f['seen_'+m.key]=true;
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
 const matchesSource=(l,c)=>l.choiceId?l.choiceId===c.choiceId:l.source===c.text;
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
  const i=p.labels.findIndex(l=>matchesSource(l,c));
  if(i<0)options.push(c);else apply(c,p.labels[i],i)
 }
 (p.branches||[]).forEach((x,i)=>{
  const c=sc.choices.find(c=>matchesSource(x,c));if(c&&x.text.trim())apply(c,x,'b'+i)
 });
 if(options.length)sc.choices=options;
 else if(sc.choices.length)sc.voice=(sc.voice||'')+'　〔改寫條件擋住所有選項，已恢復本幕原選項。〕';
 return sc
}
