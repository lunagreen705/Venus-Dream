'use strict';
// Exact source oracle for the actual tenth native host path and independent
// pressure / failed-perception controls. Stores selectors and hashes only.
// The fixed test seeds below were observed with native Godot randf(); they
// never appear in production code and JS receives those exact sampled doubles.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {generate}=require('./generate_desecration_reference.cjs');
const root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]),read=p=>fs.readFileSync(path.join(root,p)),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const digest=v=>sha(canon(JSON.parse(JSON.stringify(v))));
const selector=(s,c)=>s.arc.fight?{kind:'encounter-key',key:c.key,encounterId:s.arc.fight.n,turn:s.arc.fight.turn}:{kind:'choice',choiceId:c.choiceId,...(c.stamp375===undefined?{}:{stamp375:c.stamp375})};
const samples={merchant:{seed:6,values:[0.9089486598968506,0.9816778302192688]},wax:{seed:116,values:[0.942351758480072,0.9059207439422607]},failedWax:{seed:134,values:[0.15543179214000702,0.11661675572395325]},spend:{seed:56,values:[0.4944334030151367,0.35596877336502075]},pass:{seed:8,values:[0.4226594865322113,0.6154126524925232]}};
const drawBits=v=>{const b=Buffer.alloc(8);b.writeDoubleLE(v);return b.toString("hex")};
for(const v of Object.values(samples))v.encodedDraws=v.values.map(drawBits);
const signed=n=>n>0?'+'+n:String(n).replace('-','−');
const prefix={4:['art','guard','art','art'],8:['rune','rune','rune','art','guard','burst','art','art','art'],9:['art','guard','art','art','guard','burst','art','art']};
const late={breakout:['squad'],wax:['check','rain'],rain:['king'],king:['deal'],deal:['regent'],north:['mediate'],crossing:['safe'],palace:['letter'],letter:['horse'],horse:['gate'],gate:['giant'],cassius:['hearth'],hearth:['answer'],answer:['open'],choice:['return','replace','control'],control:['rule','intercept','crown'],final:[]};
const middle={ledger:['sea'],sea:['call'],call:['capital'],report:['wedding'],wedding:['sword'],sword:['mirror'],mirror:['prepare'],prepare:['lime','clay','box','trial']};
function supported(s,c,g){
 const a=s.arc;
 if(a.fight)return prefix[a.fight.n][a.fight.turn-1]===c.key;
 if(a.id==='trial')return true;
 if(a.id==='wax')return c.key==='check'&&!a.checked||c.key==='rain'&&!!a.spot;
 if(a.id==='choice')return c.key==='control'&&!!a.args.regentDeal;
 if(a.id==='control')return c.key==='research'&&!!a.args.vessel&&!!s.Knowledge.blank_note&&g.resolveRoutes(s,{...a.args,action:'research',specimen:true,autonomyIntact:false},g.arcBook.routes).id==='desecration';
 if(a.id==='north')return c.key==='mediate';
 if(a.id==='call'&&c.key==='farewell')return a.work.family===4&&a.tax==='ledger'&&!!a.args.settled&&!!a.args.honestReunion;
 if(a.id==='prepare'&&c.key==='clay')return !s.life.left.philo&&s.web.visits.philo!==-1;
 if(a.id==='prepare'&&c.key==='box')return !s.flags.writ;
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

const g2Sel=c=>c.push337?{kind:'push',action:c.push337}:c.choiceId?{kind:'choice',choiceId:c.choiceId}:null;
function g2View(g,s,book,requested){
 const sc=g.getScene(s),choice=sc.choices.find(c=>JSON.stringify(g2Sel(c))===JSON.stringify(requested));
 let body=sc.text,selectedLabel=choice?.text||null,proof=null;
 if(requested?.kind==='visit'){
  const place=book.project.zones.find(z=>z.id===requested.placeId);
  selectedLabel=place?.name||book.content.world.places[requested.placeId][0];
 }
 if(s.node==='bargain'){
  const row=book.content.systems.proofs.find(r=>r[0]==='time_rift');
  const linked=!!s.flags.time_rift;
  const evidence='公文／宣稱說法：'+row[2]+'\n現場物證／私人證詞：'+row[3];
  body+='\n\n'+(linked?'已連線　':'')+row[1]+'\n'+evidence;
  proof={linked,titleSha:sha(row[1]),leftSha:sha(row[2]),rightSha:sha(row[3]),evidenceSha:sha(evidence)};
  if(requested?.kind==='source-link')selectedLabel=row[1]+'｜對照兩頁，記下矛盾';
 }
 return {titleSha:sha(sc.title),speakerSha:sha(sc.speaker),bodySha:sha(body),selectedLabelSha:selectedLabel===null?null:sha(selectedLabel),proof,options:sc.choices.map(c=>({selector:g2Sel(c),labelSha:sha(c.text),available:!c.disabled})).filter(c=>c.selector!==null)};
}
(async()=>{
 const reference=await generate(root,false,{merchant:samples.merchant.values,wax:samples.wax.values});
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 const {api}=require(path.join(root,'Source/test372.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(k=>'Project/'+k);for(const k of allowed)virtual.set(k,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
  const book=JSON.parse(read('App/venus.json'));
  const g=await loadApp('game',api+',bookData,link337,outlookText375,resolveRoutes,arcBook');
  assert.deepEqual(g.content360,book.content);assert.deepEqual(g.bookData,book.project);
  function apply(s,sel,draws=[]){
   if(sel.kind==='visit')return g.visitPlace(s,sel.placeId);
   if(sel.kind==='source-link')return g.link337(s,sel.id);
   const c=g.getScene(s).choices.find(c=>JSON.stringify(s.arc?selector(s,c):g2Sel(c))===JSON.stringify(sel));
   assert(c&&!c.disabled,JSON.stringify(sel)+' '+(s.arc?.id||s.node));
   let i=0;const next=g.choose(s,c,()=>{assert(i<draws.length,'Unexpected source draw');return draws[i++]});
   assert.equal(i,draws.length);assert.notEqual(next,s);return next;
  }
  let s=g.vStart(),prologueViews=[];
  for(const id of reference.prologue){
   const sel={kind:'choice',choiceId:id};prologueViews.push(g2View(g,s,book,sel));s=apply(s,sel);
  }
  const guildSha=digest(s),previous=[];
  for(const row of reference.previous){
   const before=g2View(g,s,book,row.selector);s=apply(s,row.selector,row.rng);
   assert.equal(digest(s),row.afterSha);
   previous.push({...row,encodedDraws:row.rng.map(drawBits),view:before});
  }
  assert.equal(digest(s),reference.terminal.sha);
  const terminal=g2View(g,s,book,null);
  s=g.beginArc(s);assert.equal(digest(s),reference.entry.afterSha);
  let steps=[],failedWax=null,counts={warnings:0,blocks:0,boards:0,battles:0};
  for(const row of [...reference.steps,...reference.later]){
   const before=view(g,s,book),selected=before.options.find(o=>JSON.stringify(o.selector)===JSON.stringify(row.selector));
   assert(selected&&selected.available&&selected.supported,JSON.stringify(row.selector));
   const sourceChoice=g.getScene(s).choices.find(c=>JSON.stringify(selector(s,c))===JSON.stringify(row.selector));
   const draws=row.rng||[];
   if(row.selector.choiceId==='p3.wax/check'){
    const failed=apply(s,row.selector,samples.failedWax.values);
    assert(failed.arc.checked&&!failed.arc.spot);
    const after=view(g,failed,book);
    assert(after.options.every(o=>!o.supported));
    failedWax={selector:row.selector,seed:samples.failedWax.seed,draws:samples.failedWax.values,encodedDraws:samples.failedWax.encodedDraws,beforeSha:digest(s),afterSha:digest(failed),view:after};
    assert.equal(failedWax.afterSha,reference.failedWax.afterSha);
   }
   s=apply(s,row.selector,draws);assert.equal(digest(s),row.afterSha);
   const actualWarning=!!sourceChoice.warning375;
   counts.warnings+=actualWarning?1:0;counts.blocks+=before.options.filter(o=>!o.available||!o.supported).length;counts.boards+=before.board?1:0;counts.battles+=before.battle?1:0;
   steps.push({selector:row.selector,view:before,actualWarning,draws,encodedDraws:draws.map(drawBits),afterSha:row.afterSha});
  }
  assert.equal(s.arc.final,'desecration');assert.equal(s.VenusState.venus_consent,0);
  const final=view(g,s,book);assert(final.options.every(o=>!o.supported));
  const pushCases=[];
  for(const action of ['spend','pass']){
   let q=g.vStart(),commands=[];
   for(const id of reference.prologue)q=apply(q,{kind:'choice',choiceId:id});
   for(const row of reference.previous){
    if(row.selector.choiceId==='merchant.02'){
     const before=g2View(g,q,book,row.selector),rng=samples[action].values;
     q=apply(q,row.selector,rng);assert(q.push337);
     commands.push({selector:row.selector,draws:rng,encodedDraws:rng.map(drawBits),before,afterSha:digest(q)});
     break;
    }
    q=apply(q,row.selector,row.rng);
    commands.push({selector:row.selector,draws:row.rng,encodedDraws:row.rng.map(drawBits),afterSha:digest(q)});
   }
   const sel={kind:'push',action},before=g2View(g,q,book,sel);q=apply(q,sel);assert(!q.push337);
   assert.equal(q.node,action==='spend'?'merchant2':'merchantFail');
   commands.push({selector:sel,draws:[],encodedDraws:[],before,afterSha:digest(q)});
   pushCases.push({action,seed:samples[action].seed,commands,after:g2View(g,q,book,null),sp:q.sp});
  }
  fs.writeFileSync(out,JSON.stringify({format:'venus-g3-desecration-actual-ui-hash-proof',schemaVersion:1,source:reference.source,prologue:reference.prologue,prologueViews,guildSha,previous,terminal:{...reference.terminal,view:terminal},entry:reference.entry,steps,counts,samples,failedWax,pushCases,endpoint:{...reference.endpoint,stateSha:digest(s),view:final}})+'\n');
  console.log('PASS actual tenth UI source oracle:',previous.length,'G2 commands,',steps.length,'journey actions;',counts.battles,'combat panels;',counts.boards,'no-held hearing panels;',counts.warnings,'warning choices;',counts.blocks,'blocked source alternatives; four exact source RNG samples, failed wax, two separate pending push paths.');
 }finally{global.fetch=original;virtual.clear()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
