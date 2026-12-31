'use strict';
// One real source G2→G3 journey through the hearing; only choice IDs and
// text/state hashes. No native player state or test sample is injected.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]),read=p=>fs.readFileSync(path.join(root,p)),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const digest=v=>sha(canon(JSON.parse(JSON.stringify(v))));
const selector=c=>({kind:'choice',choiceId:c.choiceId,...(c.stamp375===undefined?{}:{stamp375:c.stamp375})});
const signed=n=>n>0?'+'+n:String(n).replace('-','−');
const middle={breakout:['squad'],ledger:['sea'],sea:['call'],call:['capital'],report:['wedding'],wedding:['sword'],sword:['mirror'],mirror:['prepare'],prepare:['lime','clay','box','trial']};
function supported(s,c){
 const a=s.arc;
 if(a.id==='trial')return true;
 if(a.id==='feast'&&a.season===3)return ['barter','ledger'].includes(c.key);
 if(a.id==="call"&&c.key==="farewell")return a.work.family===4&&a.tax==="ledger"&&!!a.args.settled&&!!a.args.honestReunion;
 if(a.id in middle)return middle[a.id].includes(c.key);
 return !(c.key==='field372'||a.id==='tale'&&(a.tale===0&&c.key==='second'||a.tale===5&&c.key==='first'))
}
function board(g,s,book){
 const a=s.arc;
 if(!['prepare','trial','breakout'].includes(a.id))return null;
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
function view(g,s,book){
 const sc=g.getScene(s);
 return {titleSha256:sha(sc.title),speakerSha256:sha(sc.speaker),textSha256:sha(sc.text),noteSha256:sha(s.arc.note),
  options:sc.choices.map((c,i)=>({selector:selector(c),labelSha256:sha(c.text),hintSha256:sha(c.hint||''),warningSha256:sha(c.warning375||''),available:!c.disabled,supported:supported(s,c),shortcut:s.arc.id==='trial'?(c.key==='pass'?7:c.key==='submit'?8:1+Number(c.key.at(-1))):i<9?i+1:0})),
  board:board(g,s,book)}
}
(async()=>{
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(k=>'Project/'+k);for(const k of allowed)virtual.set(k,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
 const g=await loadApp('game','vStart,getScene,choose,visitPlace,bookData,content360,arcReady,beginArc,outlookText375');
 const book=JSON.parse(read('App/venus.json'));assert.deepEqual(g.bookData,book.project);assert.deepEqual(g.content360,book.content);
 const pick=(s,key)=>{
  const c=g.getScene(s).choices.find(c=>c.choiceId===key||c.key===key);assert(c&&!c.disabled,[s.arc?.id||s.node,key].join(':'));
  let calls=0;const next=g.choose(s,c,()=>{calls++;return .93});assert(calls===0);return {next,c}
 };
 const prologue=['fire337.01','bowl337.01','spoon337.01','dream1.01','dream2.01','past1.01','past2.01','past3.01','wake.01'];let terminal=g.vStart();
 for(const id of prologue)terminal=pick(terminal,id).next;
 const choose=choiceId=>({kind:'choice',choiceId}),visit=placeId=>({kind:'visit',placeId});
 const commands=[choose('guild.01'),choose('guild2.01'),visit('temple'),choose('hub.temple.lucien'),choose('lucien.01'),choose('lucien2.01'),
  visit('yard'),choose('hub.yard.elin'),choose('elin.01'),choose('elin2.01'),visit('temple'),choose('hub.visit_lucien'),choose('visit_lucien.01'),
  visit('yard'),choose('hub.yard.orders'),choose('orders.02'),choose('hub.03'),choose('depart.02'),choose('hub.03'),choose('depart.01'),choose('road.01'),choose('altar.06'),choose('symbol.01'),
  choose('bargain.01'),choose('resolve.01'),choose('return.02'),choose('pennyDesk.02'),choose('after.01'),choose('lastDream.02')];
 for(const command of commands)terminal=command.kind==='visit'?g.visitPlace(terminal,command.placeId):pick(terminal,command.choiceId).next;
 assert(g.arcReady(terminal)&&g.getScene(terminal).choices.length===0&&terminal.flags.Lucien_ForeheadTestimony&&terminal.flags.truce);
 const start=g.beginArc(terminal);assert(start.arc.id==='out'&&!start.arc.sample);
 // Story agent's exact 42-command path plus a true two-click withdrawal
 // round-trip for the first source exhibit. Every stamp is source-generated.
 const seq='p2.out/cart family day day feast work family day day feast work family day day feast work family neighbor day day feast barter sea call capital wedding sword mirror prepare lime clay box trial proof0 proof0 proof0 proof1 submit proof2 proof3 submit proof4 proof5 submit'.split(' ');
 let s=start,steps=[],warnings=0,blockedOptions=0,boards=0;
 for(const key of seq){
  const before=view(g,s,book),r=pick(s,key);assert(supported(s,r.c),key);
  warnings+=r.c.warning375?1:0;blockedOptions+=before.options.filter(o=>!o.supported).length;boards+=before.board?1:0;
  steps.push({selector:selector(r.c),key,actualWarning:!!r.c.warning375,view:before,afterSha:digest(r.next)});
  s=r.next
 }
 assert.equal(s.arc.id,'breakout');assert(s.arc.flipped&&s.arc.score===6);assert.equal(s.arc.trialRecord.length,3);assert.deepEqual(s.arc.proofSources,['prayerKept','lime','clay','clay','box','neighbor']);
 assert.equal(steps.length,44);
 fs.writeFileSync(out,JSON.stringify({format:'venus-live-g3-middle-ui-hash-proof',source:{gameSha256:sha(read('App/game.html')),snapshotSha256:sha(read('App/venus.json'))},prologue,commands,terminalSha:digest(terminal),entrySha:digest(start),steps,warnings,blockedOptions,boards,endpoint:{stateSha:digest(s),board:board(g,s,book),view:view(g,s,book),noteSha:sha(s.arc.note),score:s.arc.score,proofSources:s.arc.proofSources}})+'\n');
 console.log('PASS actual JS middle UI reference',commands.length,'G2 commands,',steps.length,'journey choices (42 source route + 2 withdraw),',warnings,'warnings,',blockedOptions,'unsupported choices,',boards,'board views, score +6.');
 }finally{global.fetch=original;virtual.clear()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
