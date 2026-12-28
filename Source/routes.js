// Pure, shared by the editor simulation and the playable campaign.
function resolveRoutes(state,x,rows){
 const first=state.VenusState||{},a=first.consent_sources||{};
 const credits=[a.pact==='respect',['stop','equal'].includes(a.invitation),a.milo==='shared',
  !!x.honestReunion,!!(x.respectedIdentity&&x.leftRainOpen),!!(x.acceptedCause&&x.leftFateOpen)];
 const penalty=x.forcedName||x.createdGod?2:0;
 let points=credits.filter(Boolean).length-penalty;
 const closed=!!(x.intercepted||x.bannedFriends||x.specimen);
 const willing=x.sheAgrees&&!x.forcedName&&x.autonomyIntact!==false;
 points=closed?0:Math.min(6,Math.max(0,points));
 const H={...state.hidden,...x.hidden},war=['war','mediate'].includes(x.stance);
 const notTaken=x.weirDestroyed===false,action=x.action;
 const endings={
  mortal:x.settled&&(action==='farewell'||action==='stay'),
  sacrifice:['mediate','save'].includes(x.stance)&&action==='replace'&&(H.eth>=65||x.cassius),
  mutual_fall:points>=4&&['betray','aid'].includes(x.stance)&&notTaken&&action==='close'&&willing,
  pure_love:points>=4&&x.weirDestroyed&&x.autonomyIntact&&willing&&(x.colossus||x.throne)&&action==='release',
  godslayer:x.throne&&action==='burn',
  salvation:war&&notTaken&&action==='return',
  possession:H.des>=80&&(x.intercepted||x.bannedFriends)&&points<4,
  fanaticism:(H.fai>=80||x.religionFounded)&&action==='crown'&&x.ignoredStop,
  power:H.pol>=40&&(x.seizedPower&&x.stance==='war'||x.regentDeal||x.northDeal)&&action==='rule',
  desecration:state.Knowledge?.blank_note&&x.vessel&&x.specimen&&action==='research'
 };
 const early=first.ch1_ending==='milo_dawn';
 const id=early?'milo_dawn':closed?(endings.desecration?'desecration':endings.possession?'possession':null):Object.keys(endings).find(k=>endings[k])||null;
 const row=rows.find(r=>r.id===id);
 const tag=row?.tag??null;
 const seed={eligible:id===null?null:!!tag,world_state_tag:tag,active_crises:[],companion_fronts:{}};
 if(tag){
  const world=content360.journey.continuity.seeds[tag];
  seed.active_crises=[...world.crises];
  seed.companion_fronts={...world.fronts}
 }
 const ext=new Set(first.ext_flags||[]);
 if((x.throne||id==='pure_love')&&!early)for(const k of ['Ext_OriginalThrone_Awake','Ext_Saintess_Echo','Ext_NorthThrone_Voice'])ext.add(k);
 return {id,breakdown:{credits,penalty,closed},points:early?first.venus_consent:points,companions:row?.companions||{},ext_flags:[...ext],Arc2_WorldSeed:seed}
}
