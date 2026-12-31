'use strict';
// One real source G2→G3 journey through Salvation; only choice IDs and
// text/state hashes. No native player state or test sample is injected.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const variant=process.argv[4]||'salvation';assert(['salvation','sacrifice','mortal','power','possession','fanaticism','pure_love','mutual_fall','godslayer'].includes(variant));
const root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]),read=p=>fs.readFileSync(path.join(root,p)),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const digest=v=>sha(canon(JSON.parse(JSON.stringify(v))));
const selector=(s,c)=>s.arc.fight?{kind:'encounter-key',key:c.key,encounterId:s.arc.fight.n,turn:s.arc.fight.turn}:{kind:'choice',choiceId:c.choiceId,...(c.stamp375===undefined?{}:{stamp375:c.stamp375})};
const signed=n=>n>0?'+'+n:String(n).replace('-','−');
const prefix={4:['art','guard','art','art'],8:['rune','rune','rune','art','guard','burst','art','art','art'],9:['art','guard','art','art','guard','burst','art','art']};
const late={breakout:['squad'],wax:['check','rain'],rain:['king'],king:['deal'],deal:['regent'],north:['mediate'],crossing:['safe'],palace:['letter'],letter:['horse'],horse:['gate'],gate:['giant'],cassius:['hearth'],hearth:['answer'],answer:['open'],choice:['return','replace','control'],control:['rule','intercept','crown'],final:[]};
const middle={ledger:['sea'],sea:['call'],call:['capital'],report:['wedding'],wedding:['sword'],sword:['mirror'],mirror:['prepare'],prepare:['lime','clay','box','trial']};
function supported(s,c,g){
 const a=s.arc,original=s.VenusState.ch1_ending==='pilgrimage',context1=s.VenusState.ch1_ending==='reversed'&&a.flipped&&a.score===6;
 if(a.fight)return prefix[a.fight.n][a.fight.turn-1]===c.key;
 if(a.id==='trial')return true;
 if(a.id==='north')return c.key==='mediate'||(context1&&c.key==='aid');
 if(a.id==='choice'){
  if(c.key==='control')return original&&a.flipped&&a.score===6&&a.args.regentDeal;
  if(c.key==='throne')return context1&&a.args.stance==='mediate'&&!a.args.throne;
  const proposals={replace:{action:'replace'},return:{action:'return'},close:{action:'close'},release:{action:'release',weirDestroyed:true},burn:{action:'burn'}};
  if(!proposals[c.key])return false;
  const id=g.resolveRoutes(s,{...a.args,...proposals[c.key]},g.arcBook.routes).id;
  return original&&((c.key==='return'&&id==='salvation'&&a.flipped&&a.score===6)||(c.key==='replace'&&id==='sacrifice'&&a.score===-4&&!a.flipped))||
   context1&&((c.key==='release'&&id==='pure_love'&&a.args.stance==='mediate')||(c.key==='close'&&id==='mutual_fall'&&a.args.stance==='aid')||(c.key==='burn'&&id==='godslayer'&&a.args.stance==='mediate'&&a.args.throne&&a.rewards.includes(9)));
 }
 if(a.id==='control'){
  if(!original||!a.flipped||a.score!==6||!a.args.regentDeal)return false;
  return c.key==='rule'||c.key==='intercept'&&s.hidden.des>=80||c.key==='crown'&&s.hidden.fai>=80;
 }
 if(a.id==='call'&&c.key==='farewell')return a.work.family===4&&a.tax==='ledger'&&!!a.args.settled&&!!a.args.honestReunion;
 if(a.id in late)return late[a.id].includes(c.key);
 if(a.id==='feast'&&a.season===3)return ['barter','ledger'].includes(c.key);
 if(a.id in middle)return middle[a.id].includes(c.key);
 return !(c.key==='field372'||a.id==='tale'&&(a.tale===0&&c.key==='second'||a.tale===5&&c.key==='first'))
}
function board(g,s,book){
 const a=s.arc;
 if(a.fight||!['prepare','trial','breakout'].includes(a.id))return null;
 const src=book.content.journey,h=src.hearing,b=book.content.journeyWriting.board[a.round],held=a.exhibits.filter(Boolean).length;
 let summary='',info='',outlook='',draft='';
 if(a.id==='trial'){
  const row=src.trials[a.round];
  summary='第 '+(a.round+1)+'／'+src.trials.length+' 輪　｜　公信力 '+signed(a.score)+'　｜　翻盤 '+signed(h.threshold)+'　｜　持有 '+held+'／6';
  info=b.name+'\n'+b.ask+'\n關鍵詞：'+b.term+'\n採信 +'+row[3]+'　·　錯配或留白不加分。三輪都採信才可翻盤。';
  outlook=g.outlookText375(a);
  const pair=a.pair.map(i=>src.exhibits[i]);
  draft='待拍證　'+pair.length+'／2　'+(pair[0]||'選第一件')+' ↔ '+(pair[1]||'選第二件')+'\n點右頁兩件證物連線。再點已選項可撤回，拍出才會結算。'+(a.cargo.bag.inkstone?'洗名硯讓異文顯色。':'');
 }else{
  summary=(a.id==='breakout'?'已完成 '+a.round+'／3 輪　｜　':'')+'公信力 '+signed(a.score)+'　｜　翻盤 '+signed(h.threshold)+'　｜　持有 '+held+'／6';
  if(a.id==='prepare')summary+='　｜　尚可奔走 '+(h.limit-(a.tasks||0))+' 次';
 }
 const slots=src.exhibits.map((label,i)=>{
  if(!a.exhibits[i])return sha((i+1)+'. 未收錄的證物');
  let line=(i+1)+'. '+label+'\n'+h.sources[a.proofSources[i]];
  if(a.id==='trial'){
   const selected=a.pair.indexOf(i)+1;
   if(selected>0)line+='　·　已連線 '+selected;
   else if(a.pair.length>=2)line+='　·　待拍證已滿';
  }
  return sha(line)
 });
 const records=a.trialRecord.map(r=>src.trials[r.round][0]+'　'+h.result[r.result]+'　+'+r.delta+(r.pair.length?'　'+r.pair.map(i=>src.exhibits[i]).join('、'):''));
 return {summarySha:sha(summary),caseSha:sha(info),outlookSha:sha(outlook),draftSha:sha(draft),slots,recordSha:sha(records.length?'終審紀錄\n'+records.join('\n'):'')};
}
function battle(s){
 const b=s.arc.fight;if(!b)return null;
 const player='旅人　'+b.life+' / '+b.full+'\n資源 '+b.energy+' / '+(b.fear?5:6)+'　奧義 '+b.will+'%　包紮 '+b.meds;
 const enemy='對手　'+b.hp+' / '+b.max+'\n破勢 '+b.poise+' / '+b.cap+(b.n===8?'　盾 '+b.shield+'　柱 '+b.runes:'');
 return {playerSha:sha(player),enemySha:sha(enemy),life:b.life,full:b.full,hp:b.hp,max:b.max,logSha:sha(b.log),encounterId:b.n,turn:b.turn};
}
function finalPanel(g,s,book,sc){
 if(!s.arc.final)return null;
 const names={ELN:'艾莉諾',PHL:'菲洛',VER:'薇拉',LUC:'路西恩',LOI:'洛茵'};
 const fates=['ELN','PHL','VER','LUC','LOI'].map(code=>sha(names[code]+'　'+sc.after[code]));
 const summary='終局已收錄　｜　'+(s.arc.round===0?'公審未開始（公信力初值 '+signed(s.arc.score)+'）':'公信力 '+signed(s.arc.score))+'　｜　維納斯的同意 '+s.VenusState.venus_consent+'／6';
 const outlook=(sc.outlook?'北境之後\n'+sc.outlook+'\n':'')+(s.Arc2_WorldSeed.eligible?'後續故事具備延續資格；下一部尚未驗收，暫不開放。':'');
 return {summarySha:sha(summary),fates,outlookSha:sha(outlook)};
}
function view(g,s,book){
 const sc=g.getScene(s);
 return {titleSha256:sha(sc.title),speakerSha256:sha(sc.speaker),textSha256:sha(sc.text),noteSha256:sha(s.arc.note),
  options:sc.choices.map((c,i)=>({selector:selector(s,c),labelSha256:sha(c.text),hintSha256:sha(c.hint||''),warningSha256:sha(c.warning375||''),available:!c.disabled,supported:supported(s,c,g),shortcut:s.arc.id==='trial'?(c.key==='pass'?7:c.key==='submit'?8:1+Number(c.key.at(-1))):i<9?i+1:0})),
  board:board(g,s,book),battle:battle(s),final:finalPanel(g,s,book,sc)}
}
(async()=>{
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(k=>'Project/'+k);for(const k of allowed)virtual.set(k,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
 const g=await loadApp('game','vStart,getScene,choose,visitPlace,bookData,content360,arcReady,beginArc,outlookText375,resolveRoutes,arcBook');
 const book=JSON.parse(read('App/venus.json'));assert.deepEqual(g.bookData,book.project);assert.deepEqual(g.content360,book.content);
 const pick=(s,key)=>{
  const c=g.getScene(s).choices.find(c=>c.choiceId===key||c.key===key);assert(c&&!c.disabled,[s.arc?.id||s.node,key].join(':'));
  let calls=0;const next=g.choose(s,c,()=>{calls++;return .93});assert(calls===0);return {next,c}
 };
 const prologue=['fire337.01','bowl337.01','spoon337.01','dream1.01','dream2.01','past1.01','past2.01','past3.01','wake.01'];let terminal=g.vStart();
 for(const id of prologue)terminal=pick(terminal,id).next;
 const choose=choiceId=>({kind:'choice',choiceId}),visit=placeId=>({kind:'visit',placeId});
 let commands=[choose('guild.01'),choose('guild2.01'),visit('temple'),choose('hub.temple.lucien'),choose('lucien.01'),choose('lucien2.01'),
  visit('yard'),choose('hub.yard.elin'),choose('elin.01'),choose('elin2.01'),visit('temple'),choose('hub.visit_lucien'),choose('visit_lucien.01'),
  visit('yard'),choose('hub.yard.orders'),choose('orders.02'),choose('hub.03'),choose('depart.02'),choose('hub.03'),choose('depart.01'),choose('road.01'),choose('altar.06'),choose('symbol.01'),
  choose('bargain.01'),choose('resolve.01'),choose('return.02'),choose('pennyDesk.02'),choose('after.01'),choose('lastDream.02')];
 const context1=['pure_love','mutual_fall','godslayer'].includes(variant);
 if(context1){
  const changes={'guild2.01':'guild2.02','lucien.01':'lucien.02','lucien2.01':'lucien2.02','elin.01':'elin.02','elin2.01':'elin2.02','road.01':'road.04','symbol.01':'symbol.02','resolve.01':'resolve.02','lastDream.02':'lastDream.04'};
  commands=commands.map(c=>c.kind==='choice'&&changes[c.choiceId]?choose(changes[c.choiceId]):c);
 }
 for(const command of commands)terminal=command.kind==='visit'?g.visitPlace(terminal,command.placeId):pick(terminal,command.choiceId).next;
 assert(g.arcReady(terminal)&&g.getScene(terminal).choices.length===0&&terminal.flags.Lucien_ForeheadTestimony&&terminal.flags.truce);
 const start=g.beginArc(terminal);assert(start.arc.id==='out'&&!start.arc.sample);
 const positive=['salvation','power','possession','fanaticism','pure_love','mutual_fall','godslayer'].includes(variant);
 const mortal=variant==='mortal';
 const seasonAndHearing=(positive?('p2.out/cart family '+(variant==='possession'?'want ':'')+'day day feast work family day day feast work family day day feast work family neighbor day day feast barter sea call capital wedding sword mirror prepare lime clay box trial proof0 proof1 submit proof2 proof3 submit proof4 proof5 submit'):mortal?'p2.out/cart family day day feast work family day day feast work family day day feast work family day day feast ledger sea call farewell':'p2.out/cart family day day feast work family day day feast work family day day feast work family day day feast ledger sea call capital wedding sword mirror prepare trial pass pass pass').split(' ');
 let s=start,steps=[],warnings=0,blockedOptions=0,boards=0,battles=0;
 function step(key){
  const before=view(g,s,book),r=pick(s,key);assert(supported(s,r.c,g),key);
  warnings+=r.c.warning375?1:0;blockedOptions+=before.options.filter(o=>!o.supported).length;boards+=before.board?1:0;battles+=before.battle?1:0;
  steps.push({selector:selector(s,r.c),key,actualWarning:!!r.c.warning375,view:before,afterSha:digest(r.next)});
  s=r.next;
 }
 for(const key of seasonAndHearing)step(key);
 if(!mortal){
  assert.equal(steps.length,positive?(variant==='possession'?43:42):32);assert.equal(s.arc.id,'breakout');assert.equal(s.arc.flipped,positive);assert.equal(s.arc.score,positive?6:-4);
  for(const key of ['squad',...prefix[4],'check','rain','king','deal','regent',variant==='mutual_fall'?'aid':'mediate','safe','safe','safe','letter','horse','gate','giant',...prefix[8],'hearth','answer','open',...(['power','possession','fanaticism'].includes(variant)?['control',{power:'rule',possession:'intercept',fanaticism:'crown'}[variant]]:variant==='godslayer'?['throne',...prefix[9],'burn']:[{salvation:'return',sacrifice:'replace',pure_love:'release',mutual_fall:'close'}[variant]])])step(key);
 }
 assert.equal(steps.length,{salvation:73,sacrifice:63,mortal:24,power:74,possession:75,fanaticism:74,pure_love:73,mutual_fall:73,godslayer:82}[variant]);assert.equal(battles,mortal?0:variant==='godslayer'?21:13);
 assert.equal(s.arc.final,variant);assert.equal(s.Arc1_Meta.ending_id,variant);assert.equal(s.Arc2_WorldSeed.eligible,positive&&variant!=='mutual_fall');assert.equal(s.Arc2_WorldSeed.world_state_tag,variant==='salvation'?'throne_battle_within':['power','possession','fanaticism'].includes(variant)?'dominion_backlash':variant==='pure_love'?'mortal_venus_post_weir':variant==='godslayer'?'godless_first_spring':null);assert.equal(s.VenusState.venus_consent,mortal?1:variant==='possession'?0:context1?4:3);
 const final=view(g,s,book);assert(final.options.every(o=>!o.supported));
 fs.writeFileSync(out,JSON.stringify({format:'venus-live-g3-late-ui-hash-proof',variant,source:{gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json'))},prologue,commands,terminalSha:digest(terminal),entrySha:digest(start),steps,warnings,blockedOptions,boards,battles,endpoint:{stateSha:digest(s),view:final,part:s.arc.part,score:s.arc.score,consent:s.VenusState.venus_consent,ending:s.Arc1_Meta.ending_id,eligible:s.Arc2_WorldSeed.eligible,tag:s.Arc2_WorldSeed.world_state_tag}})+'\n');
 console.log('PASS actual JS late UI reference',commands.length,'G2 commands,',steps.length,'journey actions incl',battles,'combat turns,',warnings,'warnings,',blockedOptions,'unsupported choices,',boards,'hearing panels, original '+variant+' end.');
 }finally{global.fetch=original;virtual.clear()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
