// Read first-chapter facts without changing recruitment, departure or the original proof.
const b3=content360.journey.continuity;
// Middle volume v6, 001: cross-part recollection. Selection is not a seen flag.
function hearthMemory374(f){
 return f.lastGrain?'\n\n'+b3.hearthRecollections.lastGrain:''
}
function present374(x,k){
 return !x.life?.left?.[k]&&x.web?.visits?.[k]!==-1&&
  !(k==='lucien'&&(x.flags.lucienBreak||x.flags.prayerGiven))&&
  !(k==='vera'&&x.flags.Vera_SelfSave)
}
function snow374(x){
 if(present374(x,'vera'))return 'snow';
 return has372(x,'bm_shadow_coin')&&x.flags.NightMarket_Passage?'post':'shut'
}
function spring374(x){
 const s=b3.spring,f=x.flags;
 return (present374(x,'philo')?s.philo+(f.Philo_Neologism?s.page:''):f.Philo_Neologism?s.copy:'')+
  (present374(x,'vera')?s.vera:s.ash)
}
function tale374(x,j){
 const s=b3.spring,f=x.flags;
 if(j===3)return present374(x,'lucien')?s.lucien+(f.Lucien_ForeheadTestimony?s.prayer:''):s.ward;
 if(j===4&&present374(x,'lorin'))return s.lorin+(f.Loin_PrepaidDeath?s.scar:'');
 if(j===5)return ({1:b3.follow.faeSold,'-1':b3.follow.faeKept})[x.web?.cases?.fae]||'';
 if(j===7)return ({1:'她把那枝白花壓在賓客席名單裡。','-1':'巡隊代讀的賀詞，折了一次又一次。'})[x.web?.cases?.dead]||'';
 return ''
}
function memory374(f){
 return !f.miloKept?'missed':f.miloShared?'shared':f.miloBread350||f.breadHanded?'bread':'kept'
}
function frontier374(x){
 const n=b3.north,here=k=>present374(x,k);
 const lines=[];
 if(['mediate','aid'].includes(x.arc.args.stance))lines.push(n.flag);
 if(here('philo'))lines.push(n.runes+(here('vera')?n.guard:''));
 return lines.length?'\n\n'+lines.join('\n\n'):''
}
function days374(a){
 if(a.day==null)return 0;
 // A crisis can interrupt the second leg. Its escape covers the remaining distance.
 const index=a.crisis?3:a.day;
 return (['war','mediate'].includes(a.args.stance)?[1,12,24,35]:[1,5,9,12])[index]
}
function settled374(a){
 return ['inn','craft','family'].find(k=>a.work[k]>=3)
}
function sync374(x,r){
 const a=x.arc,c=x.PartyAndCast,j=x.WorldState.journey;
 const reaction={
  ELN:a.allies.includes('ally_saved_aide')?'ally_saved_aide':null,
  PHL:a.trialRecord.some(t=>t.round===1&&t.result==='accepted')?
   (present374(x,'philo')?'witnessed_neologism':'transcript_only'):null,
  VER:a.allies.includes('night_market_guide')?'night_market_guide':a.allies.includes('ally_snowline')?
   (present374(x,'vera')?'ally_snowline':'night_market_guide'):null,
  LUC:a.allies.includes('ally_ward')&&['war','mediate'].includes(a.args.stance)&&present374(x,'lucien')?'ally_ward':null,
  LOI:a.allies.includes('ally_lantern')?'ally_lantern':null
 };
 for(const [k,v] of Object.entries(reaction))c.companions[k].journey=v;
 c.carry_flags=[...new Set([...c.carry_flags.filter(k=>!['ally_snowline','ally_ward'].includes(k)),...Object.values(reaction).filter(Boolean)])];
 if(a.final==='sacrifice'){
  c.antagonists.ANT_06='released';
  c.companions.PHL.journey='ally_staff_engraved';c.carry_flags.push('ally_staff_engraved')
 }
 j.season_results={...a.quests};
 j.livelihoods={...a.work};
 j.tax=a.tax||null;
 j.route=a.day==null?null:['war','mediate'].includes(a.args.stance)?'road':'snow';
 if(j.route!=='road')j.new_corpses=null;
 if(j.route!=='snow')j.cover=null;
 j.crisis=!!a.crisis;
 j.tags_removed=!!a.tags;
 j.snow_guide=j.route==='snow'?reaction.VER:null;
 j.milo=memory374(x.flags);
 x.WorldState.north_throne_rumor=!!(x.flags.northRumor||(!a.sample&&(a.part===4||a.id==='deal'||a.id==='king'))||a.rumor);
 x.Knowledge.penny_reply=x.flags.pennyClosed?pennySummary335(x.flags):null;
 x.VenusState.consent_breakdown=r.breakdown;
 x.ItemLedger.vista_letter=!!a.bonds;
 x.ItemLedger.levy_paid=a.tax==='ledger'?18:a.tax?0:null
}
function journal374(x){
 const a=x.arc,j=x.WorldState.journey,p=x.VenusState.consent_breakdown;
 const dates=Object.entries(a.quests).map(([k,v])=>arcBook.tales[k][0]+'　·　'+(v==='missed'?'未赴約':v.startsWith('late-')?'遲到':'赴約'));
 const labels=['立約','邀約','分食','海邊重逢','身分與雨巷','灶火與留白'];
 const lines=[p.credits.map((yes,i)=>labels[i]+(yes?' +1':' +0')).join('　'),p.penalty?'強迫冠名或獻名成教 −2':'',p.closed?'攔信、禁見或標本化，歸零':''];
 const notes=[x.Knowledge.penny_reply,a.tax&&b3.tax[a.tax],j.snow_guide==='night_market_guide'?'雪線由無聲與夜集車夫引路。':'',j.tags_removed?'已扯斷軍牌，巨像初始護盾減四成。':''];
 const section=(title,rows)=>rows.some(Boolean)?'<h3>'+title+'</h3>'+rows.filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join(''):'';
 return section('同意的來由',lines)+section('四季赴約',dates)+section('隨行紀事',notes)
}
