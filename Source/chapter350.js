// Shared by the game and editor previews. Rebuild first-chapter evidence before applying later decisions.
function chapterScene350(s,sc){return variants360(s,sc,'chapter')}
function afterChoice350(s,c,old){
 applyEffects360(content360.effects.afterChoice[old.node],s,c,old)
}
function journal350(s){
 const f=s.flags,k=s.Knowledge,w=s.WorldState,l=s.ItemLedger;
 const ledger=s.VenusState??={};
 const sources={};
 for(const rule of content360.effects.consent)if(read360(rule.when,s))sources[rule.key]=rule.name;
 // Derived, never incremented on repaint, save, rewind or cross-run unlocks.
 Object.assign(ledger,{venus_detachment_stage:w.venus_detachment_stage,venus_consent:Object.keys(sources).length,
  consent_sources:sources,ch1_ending:k.ch1_ending,ext_flags:k.flags.filter(x=>x.startsWith('Ext_'))});
 k.seal_source=f.orderSealSource||null;
 k.cold_wax=!!f.coldWaxRecognized;
 k.escort_explained=!!f.lorinProfession;
 k.blank_note=!!(f.endAwake&&f.time_rift);
 l.trade_profit=profit350(s);
 s.Arc1_Meta={part:1,calendar:'742-初雪月-'+(10+s.day),difficulty:w.difficulty,ending_id:k.ch1_ending==='milo_dawn'?'milo_dawn':null};
 s.PartyAndCast={
  companions:Object.fromEntries(Object.entries(peers337).map(([id,code])=>[code,{tier:k.tiers[id],in_party:hasMate(s,id),left:s.life?.left?.[id]||null}])),
  antagonists:s.PartyAndCast?.antagonists||{},npcs_key:k.flags.filter(x=>x.startsWith('NPC_')),
  carry_flags:k.flags.filter(x=>!x.startsWith('Ext_'))
 };
 // null means the first arc has not been resolved. Only Milo's standalone ending closes it here.
 s.Arc2_WorldSeed={eligible:s.Arc1_Meta.ending_id===null?null:false,world_state_tag:null,active_crises:[],companion_fronts:{}};
 s.rulesVersion=350;
 if(s.arc)syncArc(s);
 return s
}
function upgrade350(s){
 if(s.rulesVersion>=350)return;
 const f=s.flags;
 const unknown=[];
 if(s.ending&&f.pact&&!f.pactAnswer350)unknown.push('pact');
 if(s.ending&&!f.sharedRain&&['空座之邀','反轉的注視'].includes(s.ending)&&!f.inviteAnswer350)unknown.push('invitation');
 if(f.breadHanded&&f.miloKept)f.miloBread350=true;
 else if(f.miloShared&&!f.miloBread350)unknown.push('milo');
 if(unknown.length)(s.VenusState??={}).unverified=unknown;
 // Correct only a proven false settlement. No inference from loot on its own.
 const fight=s.path?.fights?.filter(x=>x.kind==='ferry').at(-1);
 const pending=s.battle?.kind==='ferry'&&s.last?.margin<0;
 if(s.WorldState?.encounters?.ferryman==='negotiated'&&(pending||['kill','subdued'].includes(fight?.mode))){
  delete s.WorldState.encounters.ferryman;delete f.Encounter_ferryman_Negotiated;delete f.ferryPeace;
  s.discovered=s.discovered.filter(x=>x!=='小名迴圈');
  if(!pending)recordRoute337(s,'ferry',fight.mode)
 }
 if(s.battle&&s.WorldState?.difficulty==='story')scaleBattle350(s.battle,true);
}
const storyHP350=hp=>Math.ceil(hp*rules350.story.hp/100);
function scaleBattle350(b,story){
 const full=trials[b.kind||'bell'].hp,max=story?storyHP350(full):full;
 const ratio=b.shareHP??b.enemy/(b.maxEnemy||full);
 b.story350=story;b.shareHP=ratio;b.maxEnemy=max;
 b.enemy=ratio===0?0:Math.min(max,Math.max(1,Math.ceil(ratio*max-1e-9)));
 b.poise=Math.min(b.poise||0,cap337(b)-1)
}
function trade350(id){return rules350.trade.goods.includes(id)}
function profit350(s){return s.pack?.dailyProfit?.[s.day]||0}
function remaining350(s){return Math.max(0,rules350.trade.dailyProfit-profit350(s))}
function margin350(s,id){
 const cost=s.pack?.costs?.[id]?.[0]??goods[id].price;
 return Math.max(0,offer(s,id)-cost)
}
function lots350(s,id,amount,cost){
 if(!trade350(id)||!amount)return;
 const p=s.pack;
 const lots=((p.costs??={})[id]??=Array(qty(s,id)).fill(goods[id].price));
 if(amount<0)lots.splice(0,-amount);
 else for(let i=0;i<amount;i++)lots.push(cost??goods[id].price)
}

function witnessNotes350(s){
 const k=s.Knowledge,lines=[];
 if(k?.seal_source)lines.push((k.seal_source==='training'?lines360.witnessNotes350.note:lines360.witnessNotes350.note_2)+lines360.witnessNotes350.note_3);
 if(k?.cold_wax)lines.push(lines360.witnessNotes350.note_4);
 if(k?.escort_explained)lines.push(lines360.witnessNotes350.note_5);
 if(k?.blank_note)lines.push(lines360.witnessNotes350.note_6);
 return lines.length?'<details class="leaf337"><summary>我聽見的話　·　'+lines.length+'</summary>'+lines.map(t=>'<p>'+esc(t)+'</p>').join('')+'</details>':''
}
