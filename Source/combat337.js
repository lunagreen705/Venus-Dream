const loot337={
 charm337:['木雕護符','charm','說服 +1。'],core337:['強化發條核心','charm','裝備後，首擊直接破勢。'],hook337:['潮蝕船鉤','weapon','對亡者傷害 +30%。'],token337:['735 河道封鎖舊船牌',null,'封河的年份和船名刻在背面。'],
 reed337:['銅鈴竹節','charm','開戰時回復 1 SP。'],hammer337:['舊鐘錘','charm','破勢值提高 25%。'],bone337:['骨血小鐘','weapon','攻擊傷害 +3。'],shell337:['先鋒護甲','armor','減傷 3。'],ore337:['強化素材',null,'礦場帶回的精煉鐵。'],copy337:['無紅蠟的密令副本',null,'軍方副署指向賽維爾。']
};
function install337(){
 for(const [id,[name,slot,detail]] of Object.entries(loot337)){
  goods[id]={name,slot,tool:!slot,detail,site:'',qty:0,price:0,icon:slot==='weapon'?'sword':slot==='armor'?'armor':'seal'};
 }
 goods.bone337.damage=3;goods.shell337.resist=3;
 for(const [id,aid] of Object.entries({elin:'格擋並反震 2 破勢',philo:'解讀破綻，破勢 +1',vera:'致盲與破勢 2',lucien:'回復 10 HP，保命一次',lorin:'恢復 1 SP，安定心神'}))if(companions[id])companions[id].aid=aid;
 for(const a of bookData.foes)if(['siege337','red337'].includes(a.id))trials[a.id]={...trials['duel_'+a.id],win:a.id==='red337'?'衛兵合力推回鐵門。書記把賞金與醒夢露放到你掌心。':'你衝過弓手的封鎖。',loss:'你退回安全的地方，重新包紮傷口。'};
}
function prize337(s,k){
 if(!goods[k]||qty(s,k)>0)return;
 give(s,k);ledgerEntry(s,'取得'+goods[k].name);if(!s.discovered.includes(goods[k].name))s.discovered.push(goods[k].name)
}
function difficulty337(s,mode){
 if(!['iron_blood','story'].includes(mode)||mode===s.WorldState?.difficulty)return s;
 const x=structuredClone(s);journal337(x);x.WorldState.difficulty=mode;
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
 return {move,name:({重:'蓄力重擊',斬:'揮擊',架:'架盾',抽:'施法・震盪'})[move],damage:move==='架'?0:(move==='重'?8:4)+(a.extra||0),detail:({重:'格擋可反震 2 破勢',斬:'可用格擋回復 SP',架:'本回合只防禦',抽:'未防禦時損失 1 SP'})[move]}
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
 let n=(special?3*j.dice+j.bonus+gear(s,'skillDamage'):4)+hit.bonus+gear(s,'damage')+(rankOf(s)>=4?1:0);
 if(special&&j.template==='盜賊'&&b.observe)n+=4;
 if(style==='割喉'&&b.enemy*2<=b.maxEnemy)n+=4;
 if(style==='挽歌'&&special)n+=3;
 if(style==='獵手'&&b.mark)n+=3;
 if(b.expose)n+=1;
 if(undead337(b)&&worn(s,'hook337'))n=Math.ceil(n*1.3);
 if(intention(b).move==='架'&&!(special&&(j.template==='遊俠'||arcane338(s,b,'skill')))&&!b.observe)n-=3;
 n=resist338(b,n);
 return Math.max(1,n)
}
function battle(state,act,rng=Math.random){
 if(!state.battle||state.node!=='battle')return state;
 const s=structuredClone(state),b=s.battle,k=b.kind||'bell',a=trials[k],j=job2(s),role=j.template,style=specialty(s);
 const plan=intention(b),cap=cap337(b),special=act==='skill',guard=act==='guard',art=act==='art',sp=n=>s.sp=Math.min(s.maxsp,Math.max(0,s.sp+n));
 const power=n=>{s.energy337=b.energy=clamp((b.energy||0)+n,0,4)};
 if(nature338(b)==='echo')delete b.fear;
 b.lines??=[];b.maxEnemy??=a.hp;b.energy??=0;
 function note(t){b.log=t;b.lines.push('第 '+b.turn+' 回 · '+t);b.lines=b.lines.slice(-30)}
 function finish(mode){
  const win=['subdued','kill','win'].includes(mode),out=win?'win':mode==='negotiated'?'peace':mode;
  const direct=routes337[k],credit=win?a.gold:0;
  if(k!=='bell'&&direct&&['subdued','kill','negotiated'].includes(mode))recordRoute337(s,k,mode);
  if(win&&k==='drill')prize337(s,'core337');
  if(k==='ferry'){
   if(win){prize337(s,'hook337');prize337(s,'token337')}
   if(out==='peace'){s.flags.ferryPeace=true;s.discovered.push('小名迴圈')}
  }
  if(k==='duel_z2_bell'){
   if(win){prize337(s,'reed337');s.flags.shoeMark=true;s.discovered.push('濕童鞋・鞋跟暗記')}
   if(out==='peace')s.flags.boatFavor=true
  }
  if(win&&k==='siege337'){s.flags.command337=true;prize337(s,'copy337');prize337(s,'shell337');s.hidden.rep=Math.min(100,s.hidden.rep+5)}
  if(win&&k==='red337'){give(s,'blue');prize337(s,'ore337')}
  if(mode==='kill')s.hidden.rep=Math.min(100,s.hidden.rep+2);
  reportTrial(s,k,out,b.turn,b.lines);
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
  note(act==='subdued'?'收刀，放他離開。':'順勢格殺。');return finish(act)
 }
 let line='',dmg=0,br=0,safe=false,weak=false,assist=false;
 if(b.push){
  if(!['spend','pass'].includes(act)||act==='spend'&&!s.sp)return state;
  delete b.push;
  if(act==='spend'){sp(-1);s.last.result='孤注一擲';s.last.bonus+=s.last.dc-s.last.total;s.last.total=s.last.dc;s.last.margin=0;note('你再說一次。對方收起兵器。');return finish('negotiated')}
  line='交涉失敗。'
 }else{
  s.last=null;
  if(act==='retreat'){note('離開戰場。');return finish('leave')}
  if(act==='talk'&&a.talk){
   const r=draw337(s,{roll:{...attackInfo(s,'talk'),skill:'說服'}},rng);s.last=r;b.observe=false;b.song=0;
   if(r.margin>=0){note('對方收手。');return finish('negotiated')}
   if(r.margin>=-2&&s.sp){b.push=true;b.log='還差 '+(-r.margin)+' 點。是否花費 1 SP？';return s}line='交涉失敗。'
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
  }else if(act==='observe'){line='看清破綻。';b.observe=true;safe=style==='巧步';power(1)}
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
 if(weak338(s,b,act))line+='克制亡者，破勢翻倍。';
 if(arcane338(s,b,act))line+='符文穿透機關。';
 const broken=b.poise+br>=cap;
 b.poise=broken?0:b.poise+br;
 if(broken){if(nature338(b)==='echo')b.expose=true;safe=true;sp(1+Number(special&&worn(s,'staff')));power(2);line+='破勢，暈眩。'}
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
  if((broken||b.enemy*5<=b.maxEnemy)&&['bell','duel_z2_bell','siege337'].includes(k)){
   note(line+'對方已無力還擊。');if(k==='bell')return finish('win');
   b.finalChoice=true;return s
  }
  if(!b.enemy){note(line);return finish('kill')}
 };
 let end=endReady();if(end)return end;
 if(assist&&!broken){note(line);return s}
 let loss=plan.damage;
 if(s.WorldState.difficulty==='story')loss=Math.ceil(loss*rules350.story.damage/100);
 if(b.shield&&loss&&!safe){loss=0;delete b.shield;line+='盾牌擋下攻擊。'}
 if(safe)loss=0;
 if(weak)loss=Math.floor(loss/2);
 if(guard)loss=worn(s,'mail')?0:Math.floor(loss/2)-(style==='鐵壁'?3:0);
 loss=Math.max(0,loss-gear(s,'resist')-(style==='誓約'&&s.hp*2<s.maxhp?3:0));
 if(loss&&plan.move==='抽'&&!guard&&!b.calm)sp(-1);
 if(loss>=s.hp&&b.rescue){loss=s.hp-1;delete b.rescue;line+='路西恩替你擋下致命一擊。'}
 if(loss>0&&worn(s,'thorn')){hurt(3);sp(1)}
 s.hp=Math.max(0,s.hp-loss);line+=loss?'失去 '+loss+' HP。':'沒有受傷。';
 end=endReady();if(end)return end;
 note(line);if(!s.hp)return finish('loss');b.turn++;return s
}
