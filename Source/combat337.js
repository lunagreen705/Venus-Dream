const loot337=structuredClone(content360.systems.loot337);
const isDrill337=kind=>['drill','advancedDrill','veteranTrial'].includes(kind);
function install337(){
 // Inherit the project's dummy stats. Reserve the bounty for the final round.
 const dummy=trials.drill;
 for(const id of ['advancedDrill','veteranTrial']){
  const round=trials[id];
  const art=Object.hasOwn(arcBook.backgrounds,round.art)?round.art:dummy.art;
  trials[id]={...dummy,...round,art,talk:0}
 }
 dummy.gold=0;
 trials.advancedDrill.gold=0;
 for(const [id,[name,slot,detail]] of Object.entries(loot337)){
  goods[id]={name,slot,tool:!slot,detail,site:'',qty:0,price:0,icon:slot==='weapon'?'sword':slot==='armor'?'armor':'seal'};
 }
 goods.bone337.damage=3;goods.shell337.resist=3;
 for(const [id,aid] of Object.entries({elin:lines360.install337.elin,philo:lines360.install337.philo,vera:lines360.install337.vera,lucien:lines360.install337.lucien,lorin:lines360.install337.lorin}))if(companions[id])companions[id].aid=aid;
 for(const a of bookData.foes)if(['siege337','red337'].includes(a.id))trials[a.id]={...trials['duel_'+a.id],win:a.id==='red337'?lines360.install337.red337:lines360.install337.red337_2,loss:lines360.install337.loss};
}
function prize337(s,k){
 if(!goods[k]||qty(s,k)>0)return;
 give(s,k);ledgerEntry(s,'取得'+goods[k].name);if(!s.discovered.includes(goods[k].name))s.discovered.push(goods[k].name)
}
function difficulty337(s,mode){
 if(!['iron_blood','story'].includes(mode)||mode===s.WorldState?.difficulty)return s;
 const x=structuredClone(s);journal337(x);x.WorldState.difficulty=mode;
 if(x.arc?.fight)scaleEncounter(x.arc.fight,mode);
 if(x.battle){
  scaleBattle350(x.battle,mode==='story')
 }
 return x
}
function beginTrial(s,key='bell'){
 const a=trials[key],story350=s.WorldState?.difficulty==='story',max=story350?storyHP350(a.hp):a.hp;
 if(story350)s.energy337=Math.max(s.energy337||0,rules350.story.openingEnergy);
 s.battle={kind:key,story350,enemy:max,maxEnemy:max,turn:1,log:a.line,observe:specialty(s)==='斥候'||worn(s,'lens'),poise:0,energy:s.energy337||0,lines:[]};
 if(worn(s,'reed337'))s.sp=Math.min(s.maxsp,s.sp+1);
 for(const id of ids)delete s.life.used[id]
}
function intention(b){
 const a=trials[b.kind||'bell'],move=a.pattern[(b.turn-1)%a.pattern.length]||'斬';
 return {move,name:({重:'蓄力重擊',斬:'揮擊',架:'架盾',抽:lines360.intention.抽})[move],damage:move==='架'?0:(move==='重'?8:4)+(a.extra||0),detail:({重:lines360.intention.重,斬:lines360.intention.斬,架:lines360.intention.架,抽:lines360.intention.抽_2})[move]}
}
const cap337=b=>Math.max(1,(trials[b.kind].breakMax||4)-(b.story350&&rules350.story.bosses.includes(b.kind)?rules350.story.bossBreak:0));
const undead337=dead338;
function attackInfo(s,act){
 const b=s.battle,a=trials[b.kind],v=vocations[s.job]||vocations.戰士;
 const stat=act==='talk'?'cha':act==='skill'?v[0]:['盜賊','遊俠'].includes(s.job)?'dex':'str';
 if(act==='talk')return {stat,bonus:mod(s.attr.cha)+gear(s,'cha')+(s.skills.includes('說服')?2:0)+(b.interpret?2:0)+(b.lyric||0)+(b.song||0)+(specialty(s)==='使節'?3:0)+(b.observe?2:0)+(worn(s,'charm337')?1:0),
  dc:b.kind==='bell'&&(hasPrayer335(s)||s.flags.archive||s.flags.delivered||s.flags.bellLime)?Math.min(7,a.talk):a.talk,adv:!!(s.flags.forged_manuscript&&b.kind==='bell'||worn(s,'z2_oar')&&undead337(b)||s.job==='渡夢人'&&undead337(b))};
 return {stat,bonus:mod(s.attr[stat]),adv:!!b.observe,dc:0}
}
function damage337(s,special){
 const b=s.battle,j=job2(s),style=specialty(s),hit=attackInfo(s,special?'skill':'attack');
 const rule=content360.systems.damage;
 let n=(special?rule.skillDie*j.dice+j.bonus+gear(s,'skillDamage'):rule.basic)+hit.bonus+gear(s,'damage')+(rankOf(s)>=rule.veteranRank?rule.veteran:0);
 if(special&&j.template==='盜賊'&&b.observe)n+=rule.thief;
 if(style==='割喉'&&b.enemy*2<=b.maxEnemy)n+=rule.throat;
 if(style==='挽歌'&&special)n+=rule.elegy;
 if(style==='獵手'&&b.mark)n+=rule.hunter;
 if(b.expose)n+=rule.exposed;
 if(undead337(b)&&worn(s,'hook337'))n=Math.ceil(n*rule.hook);
 if(intention(b).move==='架'&&!(special&&(j.template==='遊俠'||arcane338(s,b,'skill')))&&!b.observe)n-=rule.block;
 n=resist338(b,n);
 return Math.max(rule.floor,n)
}
function battle(state,act,rng=Math.random){
 if(!state.battle||state.node!=='battle')return state;
 const s=structuredClone(state),b=s.battle,k=b.kind||'bell',a=trials[k],j=job2(s),role=j.template,style=specialty(s);
 const plan=intention(b),cap=cap337(b),special=act==='skill',guard=act==='guard',art=act==='art',sp=n=>s.sp=Math.min(s.maxsp,Math.max(0,s.sp+n));
 const power=n=>{s.energy337=b.energy=clamp((b.energy||0)+n,0,4)};
 if(nature338(b)==='echo')delete b.fear;
 b.lines??=[];b.maxEnemy??=a.hp;b.energy??=0;
 function note(t){b.log=t;b.lines.push('第 '+b.turn+lines360.battle.note+t);b.lines=b.lines.slice(-30)}
 function finish(mode){
  if((k==='advancedDrill'||k==='veteranTrial')&&!s.hp)mode='loss';
  const win=['subdued','kill','win'].includes(mode),out=win?'win':mode==='negotiated'?'peace':mode;
  const direct=routes337[k],credit=win?a.gold:0;
  if(k!=='bell'&&direct&&['subdued','kill','negotiated'].includes(mode))recordRoute337(s,k,mode);
  if(win&&k==='advancedDrill'){
   s.flags.advancedDrillCleared=true;
   beginTrial(s,'veteranTrial');
   s.battle.lines=[...b.lines,lines360.flow337.drillNext];
   s.battle.log=lines360.flow337.drillNext;
   s.battle.firstRoundTurns=b.turn;
   return journal337(derive336(s))
  }
  if(win&&k==='veteranTrial'&&s.flags.advancedDrillCleared){
   s.flags.veteranTrialCleared=true;prize337(s,'core337')
  }
  if(k==='ferry'){
   if(win){prize337(s,'hook337');prize337(s,'token337')}
   if(out==='peace'){s.flags.ferryPeace=true;s.discovered.push('小名迴圈')}
  }
  if(k==='duel_z2_bell'){
   if(win){prize337(s,'reed337');s.flags.shoeMark=true;s.discovered.push(lines360.battle.duel_z2_bell)}
   if(out==='peace')s.flags.boatFavor=true
  }
  if(win&&k==='siege337'){s.flags.command337=true;prize337(s,'copy337');prize337(s,'shell337');s.hidden.rep=Math.min(100,s.hidden.rep+5)}
  if(win&&k==='red337'){give(s,'blue');prize337(s,'ore337')}
  if(mode==='kill')s.hidden.rep=Math.min(100,s.hidden.rep+2);
  reportTrial(s,k,out,b.turn+(b.firstRoundTurns||0),b.lines);
  const r=s.path.fights.at(-1);r.mode=mode;r.loot=credit;
  s.history.push({at:s.actions,place:s.place,scene:'戰鬥紀錄',text:r.summary,person:persona(s),result:s.last});
  if(credit){s.gold+=credit;ledgerEntry(s,a.name,credit)}
  s.hp=Math.max(1,s.hp);s.battle=null;
  if(k.startsWith('duel_'))settle2(s,out);
  else if(k==='siege337')s.node=win?'side':'breach';
  else if(k!=='bell')s.node='report';
  else if(win){s.node='battleWin';s.flags.victory=true}
  else if(out==='peace'){s.node='bargain';s.flags.ceasefire=true;recordRoute337(s,k,'negotiated')}
  else{s.node='battleLoss';s.flags[out==='leave'?'retreated':'defeated']=true}
  return journal337(derive336(s))
 }
 if(b.finalChoice){
  if(!['subdued','kill'].includes(act))return state;
  note(act==='subdued'?lines360.battle.note_2:lines360.battle.note_3);return finish(act)
 }
 let line='',dmg=0,br=0,safe=false,weak=false,assist=false;
 if(b.push){
  if(!['spend','pass'].includes(act)||act==='spend'&&!s.sp)return state;
  delete b.push;
  if(act==='spend'){sp(-1);s.last.result='孤注一擲';s.last.bonus+=s.last.dc-s.last.total;s.last.total=s.last.dc;s.last.margin=0;note(lines360.battle.note_4);return finish('negotiated')}
  line=lines360.battle.note_5
 }else{
  s.last=null;
  if(act==='retreat'){note(lines360.battle.note_6);return finish('leave')}
  if(act==='talk'&&a.talk){
   const r=draw337(s,{roll:{...attackInfo(s,'talk'),skill:'說服'}},rng);s.last=r;b.observe=false;b.song=0;
   if(r.margin>=0){note(lines360.battle.note_7);return finish('negotiated')}
   if(r.margin>=-2&&s.sp){b.push=true;b.log='還差 '+(-r.margin)+lines360.battle.note_8;return s}line=lines360.battle.note_5
  }else if(act.startsWith('help-')){
   if(!aids(s).some(t=>t[0]===act))return state;
   const mate=act.slice(5);giveAid(s,act);line=b.log;assist=true;
   if(mate==='elin'){br=2+Number(s.Knowledge?.tiers.elin>=2)}
   if(mate==='vera'){br=2;b.blind=true;if(s.web.visits.vera===1)power(1)}
   if(mate==='philo'){b.expose=true;b.observe=true}
   if(mate==='lorin'){if(s.Knowledge?.tiers.lorin>=2)power(1);b.calm=true}
   if(mate==='lucien'){delete b.bleed;delete b.fear;b.rescue=true}
  }else if(art){
   if(b.energy<4)return state;
   power(-4);line=vocations[s.job][3]+'。';safe=true;br=break338(s,b,act);dmg=role==='戰士'?12:8;
   if(role==='神官')s.hp=Math.min(s.maxhp,s.hp+9);
   if(role==='吟遊詩人')b.song=6;
   if(role==='盜賊')b.observe=true;
   if(role==='遊俠'){b.mark=true;b.bound338=true}
   if(ferryman338(s)&&undead337(b)&&b.poise+br>=cap)dmg=b.enemy
  }else if(guard){
   line='舉盾。';sp(1);power(1);br=(plan.move==='重'?2:0)+(worn(s,'mail')?1:0)
  }else if(act==='observe'){line=lines360.battle.note_9;b.observe=true;safe=style==='巧步';power(1)}
  else if(act==='attack'||special){
   if(special&&s.sp<j.cost)return state;
   if(special)sp(-j.cost);
   if(!special&&style==='引流')sp(1);
   power(!special&&worn(s,'sword')?2:1);
   dmg=damage337(s,special);
   br=break338(s,b,act);
   b.struck=true;
   if(special){
    if(role==='法師')b.fire=2;
    if(role==='神官')s.hp=Math.min(s.maxhp,s.hp+(style==='施恩'?6:3));
    if(role==='吟遊詩人'){weak=true;b.lyric=3}
    if(role==='遊俠')b.mark=true;
    if(ferryman338(s))b.expose=true
   }
   line=(special?vocations[s.job][1]:'普通攻擊')+'。';b.observe=false
  }else return state
 }
 if(weak338(s,b,act))line+=lines360.battle.note_10;
 if(arcane338(s,b,act))line+=lines360.battle.note_11;
 const broken=b.poise+br>=cap;
 b.poise=broken?0:b.poise+br;
 if(broken){if(nature338(b)==='echo')b.expose=true;safe=true;sp(1+Number(special&&worn(s,'staff')));power(2);line+=lines360.battle.note_12}
 if(dmg&&(broken||b.blind)){
  dmg=Math.ceil(dmg*(special&&role==='盜賊'?1.8:1.5));if(style==='劍鬥士')dmg+=5;
  if(worn(s,'axe')){dmg=Math.ceil(dmg*1.5);b.bleedEnemy=2}
  if(worn(s,'brooch'))dmg+=2
 }
 if(!assist){
  if(b.fire){dmg+=style==='餘燼'?4:2;b.fire--}
  if(b.bleedEnemy){dmg+=2;b.bleedEnemy--}
  if(b.blind){safe=true;delete b.blind}
 }
 const hurt=n=>{if(n){delete b.shareHP;b.enemy=Math.max(0,b.enemy-n);line+='造成 '+n+' 傷害。'}};
 hurt(dmg);
 const endReady=()=>{
  if(k==='veteranTrial'&&(broken||b.enemy*5<=b.maxEnemy)){
   note(line+lines360.flow337.drillStop);return finish('subdued')
  }
  if((broken||b.enemy*5<=b.maxEnemy)&&['bell','duel_z2_bell','siege337'].includes(k)){
   note(line+lines360.battle.note_13);if(k==='bell')return finish('win');
   b.finalChoice=true;return s
  }
  if(!b.enemy){note(line);return finish('kill')}
 };
 let end=endReady();if(end)return end;
 if(assist&&!broken){note(line);return s}
 let loss=plan.damage;
 if(s.WorldState.difficulty==='story')loss=Math.ceil(loss*rules350.story.damage/100);
 if(b.shield&&loss&&!safe){loss=0;delete b.shield;line+=lines360.battle.note_14}
 if(safe)loss=0;
 if(weak)loss=Math.floor(loss/2);
 if(guard)loss=worn(s,'mail')?0:Math.floor(loss/2)-(style==='鐵壁'?3:0);
 loss=Math.max(0,loss-gear(s,'resist')-(style==='誓約'&&s.hp*2<s.maxhp?3:0));
 if(loss&&plan.move==='抽'&&!guard&&!b.calm)sp(-1);
 if(loss>=s.hp&&b.rescue){loss=s.hp-1;delete b.rescue;line+=lines360.battle.note_15}
 if(loss>0&&worn(s,'thorn')){hurt(3);sp(1)}
 s.hp=Math.max(0,s.hp-loss);line+=loss?'失去 '+loss+' HP。':lines360.battle.note_16;
 end=endReady();if(end)return end;
 note(line);if(!s.hp)return finish('loss');b.turn++;return s
}
