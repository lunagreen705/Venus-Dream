// Resource, wounds, enemy preparations and interrupts are saved between rounds.
const encounterSpec=n=>n===10?{name:'夜巡催債團',hp:54,poise:[5]}:arcBook.bosses[n-1];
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
 const a=x.arc,life=x.maxhp+32+4*(n===10?2:n-1)-Math.min(10,a.stress);
 const b=a.fight={n,next,life,full:life,turn:1,energy:a.rewards.includes(1)?3:2,meds:(a.crisis?1:2)+Number(a.allies.includes("border_militia")),
  will:x.WorldState.difficulty==='story'?50:0,shield:n===8?(a.tags?30:50):0,runes:n===8?3:0,
  warmth:n===9&&x.VenusState.venus_consent>=4,log:''};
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
  low?['無名抹除 · 每回合須破勢 4',32,'erase']:['平等收割 · 穿透格擋',13,'true'],even?['查封重槌',13]:['繳械',6,'push']
 ][n];
 return {name,hit:Math.ceil(power*(b.easy?.6:1)),effect}
}
function encounterScene(x,sc,add){
 const a=x.arc,b=a.fight,n=b.n,intent=forecast(b),has=k=>a.rewards.includes(k);
 const face=[0,109,110,150,111,'067wax',61,112,113,108,142][n];
 const tip=['','引魂燈可以拉開纏在一起的兩道影子。','趁霧還薄，揚起石灰。留手需壓到兩成生命。','鐘擺指向排斥點，奧術能穿透厚陶甲。',b.line?'前排銀槍會在傷口上留下禁療的印。':'先破後排唱詩班的詠唱，再攻前排。','火能融蠟。剩下兩成生命時可用刀背壓服。','血誓會封住一項招式。','寒馬骨甲抵擋四成物理傷害，繫索能截斷衝鋒。','先用解咒拆去三座古誓柱，再打碎護盾。','無名抹除時，回岸或奧義能把她帶回來。','打落火把，保住債券和暗信。'][n];
 const desc={blind:'致盲 · 普攻落空',chill:'寒冷 · 破勢 −1',push:'擊退 · 封鎖普攻',net:'鐵網 · 先掙脫',seal:'封印 · 一式失效'};
 Object.assign(sc,{face,title:encounterSpec(n).name,speaker:'第 '+b.turn+' 回合　·　'+intent.name+'　'+intent.hit+' 傷害',
  text:[b.log,desc[b.status],b.mark?'禁療與受擊增傷 · '+b.mark+' 回合':'',b.fear?'恐懼 · 傷害 −20% · '+b.fear+' 回合':'',b.bleed?.length?'流血 '+b.bleed.length+' 層':'',tip].filter(Boolean).join('\n')});
 if(!b.life){
  sc.speaker='退回上一道門';sc.text='有一隻手抓住你的衣領，硬把你拖回了門內。'+b.log;
  add('retry','整隊重戰',()=>startEncounter(x,n,b.next),'可在設定切換敘事巡禮');return sc
 }
 const move=(k,title,help)=>add(k,title,rng=>encounterTurn(x,k,rng),help,true);
 if([2,5].includes(n)&&b.hp*5<=b.max)move('mercy','刀背壓服',n===2?'封存編號帳本':'取出 734 密信，留下體面');
 if(b.status==='net'){move('free','扯開鐵網','解除拘束 · 回復 2 資源');return sc}
 if(b.runes)move('rune','解讀古誓，擊碎符柱','拆除 1 柱 · 破勢 4 · 回復 1 資源');
 if(b.status!=='push'&&b.sealed!=='cut')move('cut','試探斬擊','破勢 2 · 回復 2 資源');
 const names=['','引魂燈','石灰反制','奧術破綻','反詠','火曜餘燼','火曜餘燼','繫索箭','斷潮槳與引魂燈','回岸','撥落火把'];
 if(b.energy>=2&&b.sealed!=='art')move('art',names[n],'消耗 2 資源 · 破勢 '+[0,8,5,7,5,6,6,6,8,5,4][n]);
 move('guard','重盾格擋','回復 3 資源 · 破勢 2 · 減傷八成');
 if(b.will>=100)move('burst','奧義　·　逆潮','耗盡奧義 · 破勢 12');
 if(b.mark||b.fear||b.bleed?.length)move('clean','淨化傷勢','解除禁療、流血與恐懼 · 破勢 3');
 const helpers={elin:['艾莉諾 · 反架','重盾擋下意圖 · 破勢 5'],philo:['菲洛 · 破綻','破勢 6 · 解開一座符柱'],vera:['薇拉 · 石灰','打斷並致盲 · 破勢 4'],lucien:['路西恩 · 包紮','淨化印記，回復 20 生命'],lorin:['洛茵 · 回岸','回滿資源 · 破勢 5']};
 for(const id of x.life?.team||[]){
  if(!helpers[id]||x.life.left?.[id]||b.called?.includes(id))continue;
  const [name,hint]=helpers[id];move(id,name,hint+' · 每戰一次')
 }
 if(b.meds&&!b.mark&&b.life<b.full)move('heal','包紮傷口　× '+b.meds,'恢復 32 生命 · 回復 1 資源');
 return sc
}
function encounterTurn(x,k,rng){
 const a=x.arc,b=a.fight,n=b.n,has=m=>a.rewards.includes(m);
 const intent=forecast(b),status=b.status,skill=k==='art',guard=k==='guard',mercy=k==='mercy',burst=k==='burst';
 const turn=b.turn;
 delete b.healthRatio;delete b.poiseRatio;
 const support={elin:[10,5,1],vera:[10,4,1],philo:[12,6,1],lucien:[0,3,1],lorin:[12,5,6]};
 const helper=Object.hasOwn(support,k);
 if(helper)(b.called??=[]).push(k);
 if(k==='lucien'){b.life=Math.min(b.full,b.life+20);b.mark=b.fear=0;b.bleed=[]}
 if(k==='philo'&&b.runes)b.runes--;
 if(k==='vera')b.dust=2;
 let [damage,force,en]=({...support,cut:[14,2,2],art:[23,[0,8,5,7,5,6,6,6,8,5,4][n],-2],guard:[4,2,3],burst:[42,12,0],heal:[0,0,1],clean:[0,3,2],free:[0,0,2],rune:[0,4,1],mercy:[0,0,0]})[k];
 b.status=b.sealed=null;
 if(k==='clean'){b.fear=b.mark=0;b.bleed=[]}
 if(k==='heal'){b.meds--;b.life=Math.min(b.full,b.life+32)}
 if(k==='rune')b.runes--;
 if(guard&&has(5))force+=2;
 if(k==='cut'&&x.job==='盜賊')damage+=4;
 if(k==='cut'&&x.job==='戰士')force++;
 if(x.job==='遊俠'&&n===7&&skill)force+=4;
 if(x.job==='法師'&&[2,3,8].includes(n)&&skill)damage+=5;
 if(x.job==='神官'&&[1,4,6].includes(n)&&skill)force+=3;
 if(x.job==='渡夢人'&&[1,6,8].includes(n)&&skill)force+=2;
 if(x.job==='吟遊詩人'&&n===4&&k==='cut')force+=3;
 if(damage)damage+=Math.floor((Math.max(...Object.values(x.attr))-10)/2)+(a.edge||0);
 if(n===7&&!skill&&!burst)damage=Math.ceil(damage*.6);
 if(n===3&&!skill&&!burst)damage=Math.ceil(damage*.65);
 if(has(3)&&skill)damage+=3;
 if(b.fear){damage=Math.ceil(damage*.8);b.fear--}
 if(b.mark)b.mark--;
 if(b.exposed){force++;damage=Math.ceil(damage*1.25);b.exposed--}
 if(k==='philo'||skill&&[1,3,6,8].includes(n))b.exposed=2;
 if(status==='chill')force=Math.max(0,force-1);
 if(has(2)&&turn===1)force++;
 if(n===3&&a.pendulum&&turn===1)force=b.cap;
 if(k==='cut'&&(status==='blind'||n===2&&rng()<.2)){damage=force=0}
 const breakNow=force>=b.poise;
 if(breakNow){
  b.poise=b.cap;
  if(n===4&&!b.line){b.line=1;b.poise=b.cap}
  damage=Math.ceil(damage*(has(6)?1.75:1.5));en++;
 }else b.poise-=force;
 let bonus='';
 if(b.warmth&&damage&&!guard){
  damage*=2;b.warmth=false;bonus='維納斯以灶火餘溫驅散恐懼，這一擊必定暴擊。'
 }
 if((n===4&&!b.line)||b.runes)damage=0;
 const block=Math.min(damage,b.shield);b.shield-=block;damage-=block;
 if([2,5].includes(n)&&b.hp>b.max*.2&&!burst&&damage>=b.hp)damage=b.hp-Math.max(1,Math.floor(b.max*.2));
 b.hp=Math.max(0,b.hp-damage);
 if(mercy||!b.hp){
  if(n===2)a.privacy=mercy;
  if(n===5){a.letter=true;(a.fates??={}).ANT_04=mercy?'subdued_734':'fallen_734'}
  if(n===6){a.pact=true;a.kingFate='defeated'}
  if(n===8)a.args.colossus=true;
  if(n===9)a.args.throne=true;
  if(n===10)a.bonds=true;
  a.rewards.push(n);a.id=b.next;delete a.fight;
  a.note=(mercy?'刀背壓服，':'擊破，')+'取得'+encounterLoot(n)+'。'+bonus;
  a.journal.push(encounterSpec(n).name+'　'+a.note);return
 }
 const effect=intent.effect;
 const obscured=b.dust&&rng()>=.3;
 if(b.dust)b.dust--;
 const stopped=obscured||k==='clean'||['vera','elin','lucien'].includes(k)||(effect==='erase'?force>=4:breakNow||has(2)&&turn===1||skill&&(n===2||n===7&&effect==='push'));
 let hit=stopped?0:intent.hit;
 if(b.mark&&hit)hit=Math.ceil(hit*1.35);
 if(hit&&effect!=='true'){
  hit=Math.max(1,hit-(a.armor||0));
  if(guard)hit=Math.ceil(hit*.2)
 }
 if(!stopped&&!guard&&effect&&!(has(6)&&rng()<.5)){
  if(effect==='seal'||effect==='bleed')b.bleed=[...(b.bleed||[]),3].slice(-3);
  if(effect==='fear'&&!has(1))b.fear=2;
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
 b.log=bonus+(stopped?'截斷意圖。':'')+'造成 '+damage+' 傷害'+(block?'，削盾 '+block:'')+'，承受 '+hit+'。';b.turn++
}
