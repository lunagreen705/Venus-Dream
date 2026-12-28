// Resource, wounds, enemy preparations and interrupts are saved between rounds.
const fieldFoes372={11:{name:'暗巷巡兵',hp:40,poise:[4]},12:{name:'白銀百夫長',hp:61,poise:[6]}};
const encounterSpec=n=>fieldFoes372[n]||(n===10?{name:'夜巡催債團',hp:54,poise:[5]}:arcBook.bosses[n-1]);
// Fire against the wax knight includes the two points for melting the seal.
const artForce374=[0,8,5,7,5,8,6,6,8,5,4,4,5];
const encounterLoot=n=>n===10?'債券與維斯塔暗信':arcBook.spoils[n-1];
function scaleEncounter(b,mode){
 const row=encounterSpec(b.n),easy=mode==='story';
 const hp=Math.ceil(row.hp*(easy?.55:1)),cap=row.poise[b.line||0]-(easy?1:0);
 b.healthRatio??=b.max?b.hp/b.max:1;
 b.poiseRatio??=b.cap?b.poise/b.cap:1;
 b.hp=Math.ceil(hp*b.healthRatio-1e-9);
 b.poise=Math.ceil(cap*b.poiseRatio-1e-9);
 b.max=hp;b.cap=cap;b.easy=easy
}
function startEncounter(x,n,next){
 const a=x.arc,life=x.maxhp+32+4*(n>=10?2:n-1)-Math.min(10,a.stress);
 const b=a.fight={n,next,life,full:life,turn:1,energy:a.rewards.includes(1)?3:2,meds:(a.crisis?1:2)+Number(a.allies.includes("border_militia")),
  will:x.WorldState.difficulty==='story'?50:0,shield:n===8?(a.tags?30:50):0,runes:n===8?3:0,
  warmth:n===9&&x.VenusState.venus_consent>=4,log:''};
 const p=init372(x);
 if(p.hurt){b.life=Math.max(1,b.life-p.hurt);p.hurt=0}
 if(p.ward){b.ward=2;p.ward=false}
 scaleEncounter(b,x.WorldState.difficulty)
}
function forecast(b){
 const {turn:t,n,hp,max}=b,low=hp<=max/2,even=t%2===0;
 const [name,power,effect]=[
  [],even?['硬拉原魂',14,'fear']:['兩聲哭喊',6],
  ['殘沫迷霧',8,'blind'],low?['排斥暴走 · 連擊與流血',16,'bleed']:['陶臂碾壓',9],
  b.line?['銀槍 · 禁療與剝籍',13,'mark']:['唱詩 · 除籍恐懼',12,'fear'],
  hp<=max*.25?['孤注狂攻',22]:low?(even?['寒蠟重劈',20,'chill']:['冰水滲漏',10,'chill']):['盾牆反擊',11,'counter'],
  low?['灰原血誓 · 流血與封印',15,'seal']:['冰霜橫斬',12,'chill'],
  even?['鐵蹄踏碎 · 擊退',26,'push']:['寒馬蓄力',4],
  t%3===0?['本名鐵網 · 拘束與回盾',15,'net']:['萬魂捶擊',13],
  low?['無名抹除 · 每回合須破勢 4',32,'erase']:['平等收割 · 穿透格擋',13,'true'],even?['查封重槌',13]:['繳械',6,'push'],['巡兵的短棍',7],even?['軍令點名',15,'fear']:['劍格痛擊',10]
 ][n];
 return {name,hit:Math.ceil(power*(b.easy?.6:1)),effect}
}
// The old 'rune' command remains a full combat action. Only a spellcaster reads the oath.
function runeCaster372(x){
 if(x.job==='法師')return 'hero';
 if(hasMate(x,'philo')&&present374(x,'philo'))return 'philo';
 return 'field'
}
function encounterScene(x,sc,add){
 const a=x.arc,b=a.fight,n=b.n,intent=forecast(b),has=k=>a.rewards.includes(k);
 const face=[0,109,110,150,111,'067wax',61,112,113,108,142,0,55][n];
 const tip=['','引魂燈可以拉開纏在一起的兩道影子。','趁霧還薄，揚起石灰。留手需壓到兩成生命。','鐘擺指向排斥點，奧術能穿透厚陶甲。',b.line?'前排銀槍會在傷口上留下禁療的印。':'先破後排唱詩班的詠唱，再攻前排。','火能融蠟。剩下兩成生命時可用刀背壓服。','血誓會封住一項招式。','寒馬骨甲抵擋四成物理傷害，繫索能截斷衝鋒。','先用解咒拆去三座古誓柱，再打碎護盾。','無名抹除時，回岸或奧義能把她帶回來。','打落火把，保住債券和暗信。','逼退巡兵，回到原路。','百夫長的點名會引起恐懼。'][n];
 const desc={blind:'致盲 · 普攻落空',chill:'寒冷 · 破勢 −1',push:'擊退 · 封鎖普攻',net:'鐵網 · 先掙脫',seal:'封印 · 一式失效'};
 Object.assign(sc,{face,title:encounterSpec(n).name,speaker:'第 '+b.turn+' 回合　·　'+intent.name+'　'+intent.hit+' 傷害',
  text:[b.log,desc[b.status],b.mark?'禁療與受擊增傷 · '+b.mark+' 回合':'',b.fear?'恐懼 · 傷害 −20% · '+b.fear+' 回合':'',b.bleed?.length?'流血 '+b.bleed.length+' 層':'',tip].filter(Boolean).join('\n')});
 if(b.runes&&runeCaster372(x)==='field')sc.text+='\n柱後的法師舉起受傷的手。「替我擋住它。我還能念。」';
 if(n===9&&b.warmth)sc.text+='\n維納斯 · 灶火餘溫　驅散恐懼，下一次親自出手必定暴擊。';
 if(b.feigned){
  sc.speaker='七小時後';sc.title='車輪從身旁滾過';
  add('wake372','等腳步遠去，再撐著地面起來',()=>{delete b.feigned;b.turn++;b.log='錯過一個回合。趕緊包紮。'},'生命 1 · 失去一次行動');return sc
 }
 if(!b.life){
  sc.speaker='退回上一道門';sc.text='有一隻手抓住你的衣領，硬把你拖回了門內。'+b.log;
  add('retry','整隊重戰',()=>startEncounter(x,n,b.next),'可在設定切換敘事巡禮');return sc
 }
 const move=(k,title,help)=>add(k,title,rng=>encounterTurn(x,k,rng),help,true);
 if([2,5].includes(n)&&b.hp*5<=b.max)move('mercy','刀背壓服',n===2?'封存編號帳本':'取出 734 密信，留下體面');
 if(b.status==='net'){move('free','扯開鐵網','解除拘束 · 回復 2 資源');return sc}
 combatMenu372(x,sc,move);
 if(b.runes){
  const who=runeCaster372(x);
  const action={hero:'以法師的咒式解讀古誓',philo:'替菲洛托住環杖，讓她念出古誓',field:'掩護受傷的法師，請他解開古誓'}[who];
  move('rune',action,'拆除 1 柱 · 破勢 4 · '+(who==='field'?'掩護占用本回合，招式不回復資源':'回復 1 資源'))
 }
 if(b.status!=='push'&&b.sealed!=='cut')move('cut','試探斬擊','破勢 2 · 回復 2 資源');
 const names=['','引魂燈','石灰反制','奧術破綻','反詠','火曜餘燼','火曜餘燼','繫索箭','斷潮槳與引魂燈','回岸','撥落火把','撥開短棍','截住軍令'];
 if(b.energy>=2&&b.sealed!=='art')move('art',names[n],'消耗 2 資源 · 破勢 '+artForce374[n]);
 move('guard','重盾格擋','回復 3 資源 · 破勢 2 · 減傷八成');
 if(b.will>=100)move('burst','奧義　·　逆潮','耗盡奧義 · 破勢 12');
 if(b.mark||b.fear||b.bleed?.length)move('clean','淨化傷勢','解除禁療、流血與恐懼 · 破勢 3');
 const helpers={elin:['艾莉諾 · 反架','重盾擋下意圖 · 破勢 5'],philo:['菲洛 · 破綻','破勢 6 · 解開一座符柱'],vera:['薇拉 · 石灰','打斷並致盲 · 破勢 4'],lucien:['路西恩 · 包紮','淨化印記，回復 20 生命'],lorin:['洛茵 · 回岸','回滿資源 · 破勢 5']};
 for(const id of x.life?.team||[]){
  if(!helpers[id]||!present374(x,id)||b.called?.includes(id))continue;
  const [name,hint]=helpers[id];move(id,name,hint+' · 每戰一次')
 }
 if(b.meds&&!b.mark&&b.life<b.full)move('heal','包紮傷口　× '+b.meds,'恢復 32 生命 · 回復 1 資源');
 return sc
}
function encounterTurn(x,k,rng){
 const a=x.arc,b=a.fight,n=b.n,has=m=>a.rewards.includes(m);
 const intent=forecast(b),status=b.status,skill=k==='art',guard=k==='guard',mercy=k==='mercy',burst=k==='burst';
 const turn=b.turn;
 const p=init372(x),bag=p.bag;
 let bonus=combatUse372(x,k);
 if(n===9&&b.warmth&&!b.hearthLit){
  b.hearthLit=true;b.fear=0;
  bonus+='維納斯攏起灶火，恐懼散了。'
 }
 delete b.healthRatio;delete b.poiseRatio;
 const support={elin:[10,5,1],vera:[10,4,1],philo:[12,6,1],lucien:[0,3,1],lorin:[12,5,6]};
 const helper=Object.hasOwn(support,k);
 if(helper)(b.called??=[]).push(k);
 if(k==='lucien'){b.life=Math.min(b.full,b.life+20);b.mark=b.fear=0;b.bleed=[]}
 if(k==='philo'&&b.runes)b.runes--;
 if(k==='vera')b.dust=2;
 let [damage,force,en]=({...support,powder:[0,1,0],silver:[0,0,0],ember:[20,5,0],cut:[14,2,2],art:[23,artForce374[n],-2],guard:[4,2,3],burst:[42,12,0],heal:[0,0,1],clean:[0,3,2],free:[0,0,2],rune:[0,4,1],mercy:[0,0,0]})[k];
 b.status=b.sealed=null;
 if(k==='clean'){b.fear=b.mark=0;b.bleed=[]}
 if(k==='heal'){b.meds--;b.life=Math.min(b.full,b.life+32)}
 if(k==='rune'){
  const who=runeCaster372(x);
  if(who==='field')en=0;
  b.runes--;
  bonus+=({hero:'你念完最後一字，',philo:'菲洛在杖環上敲出古音，',field:'你撐住鐵網，法師唸完了古誓，'})[who]+'一座符柱沿刻痕裂開。'
 }
 if(guard&&has(5))force+=2;
 if(k==='cut'&&x.job==='盜賊')damage+=4;
 if(k==='cut'&&x.job==='戰士')force++;
 if(x.job==='遊俠'&&n===7&&skill)force+=4;
 if(x.job==='法師'&&[2,3,8].includes(n)&&skill)damage+=5;
 if(x.job==='神官'&&[1,4,6].includes(n)&&skill)force+=3;
 if(x.job==='渡夢人'&&[1,6,8].includes(n)&&skill)force+=2;
 if(x.job==='吟遊詩人'&&n===4&&k==='cut')force+=3;
 if(damage)damage+=Math.floor((Math.max(...Object.values(x.attr))-10)/2)+(a.edge||0);
 if(skill&&p.clay&&[3,8].includes(n))force+=2;
 if(skill&&bag.inkstone&&(x.job==='法師'||n===3))force++;
 if(!b.melted&&!burst&&!skill&&[3,7].includes(n))damage=Math.ceil(damage*(n===7?.6:.65));
 // The red-clay fragment bypasses 30% of the armor loss. It adds nothing against bare targets.
 if(skill&&!b.melted&&[3,7,12].includes(n)){
  const armor=loss=>Math.ceil(damage*(1-loss*(has(3) ? 0.7 : 1)));
  if(p.clay)bonus+='黑陶刃穿透護甲。';
  else if(n===12)damage=armor(.4);
  else if(n===3&&x.job!=='法師'&&!b.exposed||n===7&&x.job!=='遊俠'&&!b.exposed)damage=armor(.2)
 }
 if(n===12&&!skill&&!b.melted&&!burst)damage=Math.ceil(damage*.6);
 if(b.fear){damage=Math.ceil(damage*.8);b.fear--}
 if(b.mark)b.mark--;
 if(b.exposed){force++;damage=Math.ceil(damage*1.25);b.exposed--}
 if(k==='philo'||skill&&[1,3,6,8].includes(n))b.exposed=2;
 if(status==='chill')force=Math.max(0,force-1);
 if(has(2)&&turn===1)force++;
 if(n===3&&(a.pendulum||bag.pendulum)&&damage&&!b.clockStruck){b.clockStruck=true;force=Math.max(force,b.cap)}
 if(!bag.lens&&k==='cut'&&(status==='blind'||n===2&&rng()<.2)){damage=force=0}
 const breakNow=force>=b.poise;
 if(breakNow){
  b.poise=b.cap;
  if(n===4&&!b.line){b.line=1;b.poise=b.cap}
  damage=Math.ceil(damage*(has(6)?1.75:1.5));en++;
 }else b.poise-=force;
 const hearthStrike=b.warmth&&damage&&!guard&&!helper;
 if(hearthStrike){
  damage*=2;b.warmth=false;bonus+='灶火餘溫，這一擊暴擊。'
 }
 if(bag.prism&&[4,9].includes(n)&&(breakNow||hearthStrike))damage=Math.ceil(damage*1.25);
 if((n===4&&!b.line)||b.runes)damage=0;
 const block=Math.min(damage,b.shield);b.shield-=block;damage-=block;
 if([2,5].includes(n)&&b.hp>b.max*.2&&!burst&&damage>=b.hp)damage=b.hp-Math.max(1,Math.floor(b.max*.2));
 b.hp=Math.max(0,b.hp-damage);
 if(mercy||!b.hp){
  if(fieldFoes372[n]){
   a.id=b.next;delete a.fight;record372(x,'巡兵退到橋下。你把翻倒的湯碗扶了起來。');return
  }
  if(n===2)a.privacy=mercy;
  if(n===5){a.letter=true;a.letterFrom=mercy?'mercy':'defeat';a.letterUse='held';a.secret734='none';(a.fates??={}).ANT_04=mercy?'subdued_734':'fallen_734'}
  if(n===6){a.pact=true;a.kingFate='defeated'}
  if(n===8)a.args.colossus=true;
  if(n===9)a.args.throne=true;
  if(n===10)a.bonds=true;
  a.rewards.push(n);a.id=b.next;delete a.fight;
  a.note=(mercy?'刀背壓服，':'擊破，')+'取得'+encounterLoot(n)+'。'+bonus;
  a.journal.push(encounterSpec(n).name+'　'+a.note);return
 }
 const effect=intent.effect;
 // The second phase tests this turn's force, even if a low-force move empties the bar.
 const obscured=effect!=='erase'&&b.dust&&rng()>=.3;
 if(b.dust)b.dust--;
 const quiet=b.silence>0&&(['fear','net','mark','seal'].includes(effect)||n===4&&!b.line);
 const safe=bag.needles||b.ward>0;
 if(b.silence)b.silence--;
 if(b.ward)b.ward--;
 if(quiet)bonus+='喚名聲中斷。';
 const stopped=effect==='erase'?force>=4:quiet||obscured||k==='clean'||['vera','elin','lucien'].includes(k)||breakNow||has(2)&&turn===1||skill&&(n===2||n===7&&effect==='push');
 if(effect==='erase')bonus+='無名抹除 · 本回合破勢 '+force+'／4。';
 let hit=stopped?0:intent.hit;
 if(b.mark&&hit)hit=Math.ceil(hit*1.35);
 if(hit&&effect!=='true'){
  hit=Math.max(1,hit-(a.armor||0));
  if(guard)hit=Math.ceil(hit*.2)
 }
 if(!stopped&&!guard&&effect&&!(safe&&['fear','hypnosis','tide'].includes(effect))&&!(bag.lens&&effect==='blind')&&!(has(6)&&rng()<.5)){
  if(effect==='seal'||effect==='bleed')b.bleed=[...(b.bleed||[]),3].slice(-3);
  if(effect==='fear'&&!has(1))b.fear=p.whisper?3:2;
  if(effect==='mark')b.mark=2;
  if(effect==='seal')b.sealed=rng()<.5?'art':'cut';
  if(effect==='net')b.shield+=12;
  if(effect==='blind')en--;
  if(effect==='counter'&&k==='cut')hit+=3;
  if(!(effect==='chill'&&has(5)||effect==='fear'&&has(1)))b.status=effect
 }
 if(b.bleed?.length){hit+=b.bleed.length*3;b.bleed=b.bleed.map(t=>t-1).filter(t=>t>0)}
 b.life=Math.max(0,b.life-hit);b.energy=Math.min(b.fear?5:6,Math.max(0,b.energy+en));
 b.will=Math.min(100,(burst?0:b.will+23)+(guard&&has(7)?30:0));
 b.log=bonus+(stopped?'截斷意圖。':'')+'造成 '+damage+' 傷害'+(block?'，削盾 '+block:'')+'，承受 '+hit+'。';b.turn++;
 survive372(x)
}
