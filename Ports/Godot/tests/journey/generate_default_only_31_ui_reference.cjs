 'use strict';
// Original JS source actual unique + failed-wax + ten historical paths.
// All paths originate from real vStart, no source-state probes/seeds.
// Test-only native RNG seed values are exact observed binary64 samples.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const args=process.argv.slice(2);assert.equal(args.length,15,'REPO SUCCESS FAILED DIRECT OUT TEN_ORIGINAL_CORE_FIXTURES...');
const root=path.resolve(args[0]),read=p=>fs.readFileSync(path.join(root,p)),sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const clean=v=>JSON.parse(JSON.stringify(v)),digest=v=>sha(canon(clean(v))),groups=s=>Object.fromEntries(Object.entries(clean(s)).map(([k,v])=>[k,digest(v)]));
const bits=v=>{const b=Buffer.alloc(8);b.writeDoubleLE(v);return b.toString('hex')};
const nativeSamples={merchant:{seed:6,values:[0.9089486598968506,0.9816778302192688]},waxSuccess:{seed:116,values:[0.942351758480072,0.9059207439422607]},waxFail:{seed:134,values:[0.15543179214000702,0.11661675572395325]}};
const success=JSON.parse(fs.readFileSync(args[1])),failed=JSON.parse(fs.readFileSync(args[2])),direct=JSON.parse(fs.readFileSync(args[3])),olds=args.slice(5).map(f=>JSON.parse(fs.readFileSync(f)));
const source=success.source;for(const f of [failed,direct,...olds])assert.deepEqual(f.source,source);
assert.equal(sha(read('App/venus.json')),source.snapshotSha256);assert.equal(sha(read('App/game.html')),source.gameSha256);
for(const f of [success,failed,direct,...olds])assert(!f.synthetic&&!f.probes&&!f.encounterProbes);
const signed=n=>n>0?'+'+n:String(n).replace('-','−');
const selector=(s,c)=>s.arc?.fight?{kind:'encounter-key',key:c.key,encounterId:s.arc.fight.n,turn:s.arc.fight.turn}:{kind:'choice',choiceId:c.choiceId,...(c.stamp375===undefined?{}:{stamp375:c.stamp375})};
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

function mustBlock(s,c,mode){
 const a=s.arc;
 if(c.key==='field372'||a.final&&/^back/.test(c.key))return true;
 if(a.part===2&&a.id==='tale'&&mode!=='early-narrow-v1'&&(a.tale===0&&c.key==='second'||a.tale===5&&c.key==='first'))return true;
 if(a.part===2&&a.id==='feast'&&a.season===3&&c.key==='collector'&&mode!=='collector-narrow-v1')return true;
 if(mode!=='late-narrow-v1'&&(a.id==='wax'&&c.key==='duel'||a.id==='palace'&&c.key==='cellar'||a.id==='horse'&&c.key==='charge'))return true;
 return false;
}
function view(g,s,book,mode){
 const sc=g.getScene(s),a=s.arc;
 return {node:a.id,titleSha256:sha(sc.title),speakerSha256:sha(sc.speaker),textSha256:sha(sc.text),noteSha256:sha(a.note),
 options:sc.choices.map((c,i)=>{
   let shortcut=i<9?i+1:0;
   if(a.id==='trial')shortcut=c.key==='pass'?7:c.key==='submit'?8:1+Number(c.key.at(-1));
   return {selector:selector(s,c),labelSha256:sha(c.text),hintSha256:sha(c.hint||''),warningSha256:sha(c.warning375||''),available:!c.disabled,mustBlock:mustBlock(s,c,mode),shortcut}
 }),board:board(g,s,book),battle:battle(s),final:finalPanel(g,s,book,sc)};
}
function sample(row){
 const n=row.n??row.rngCalls??(row.rng||[]).length;
 if(!n)return {seed:null,values:[]};
 assert.equal(n,2,JSON.stringify(row.selector));
 if(row.selector.choiceId==='merchant.02')return nativeSamples.merchant;
 assert.equal(row.selector.choiceId,'p3.wax/check');
 return row.rng?.[0]===0?nativeSamples.waxFail:nativeSamples.waxSuccess;
}

function g2View(g,s,book,requested){
 const sc=g.getScene(s),choice=sc.choices.find(c=>c.choiceId===requested.choiceId);
 let body=sc.text,label=choice?.text||null,proof=null;
 if(requested.kind==='visit'){
  const z=book.project.zones.find(z=>z.id===requested.placeId);
  label=z?.name||book.content.world.places[requested.placeId][0];
 }
 if(s.node==='bargain'&&s.flags.canvasSeal&&s.flags.portraitChanged){
  const r=book.content.systems.proofs.find(r=>r[0]==='time_rift'),linked=!!s.flags.time_rift,evidence='公文／宣稱說法：'+r[2]+'\n現場物證／私人證詞：'+r[3];
  body+='\n\n'+(linked?'已連線　':'')+r[1]+'\n'+evidence;proof={linked,headingSha:sha(r[1]),evidenceSha:sha(evidence)};
  if(requested.kind==='source-link')label=r[1]+'｜對照兩頁，記下矛盾';
 }
 return {titleSha:sha(sc.title),speakerSha:sha(sc.speaker),bodySha:sha(body),selectedLabelSha:label===null?null:sha(label),proof,choices:sc.choices.filter(c=>c.choiceId).map(c=>({choiceId:c.choiceId,labelSha:sha(c.text),available:!c.disabled}))};
}
function wax(s){const a=s.arc;return {checked:!!a.checked,spot:!!a.spot,secret:a.secret734||'none',letter:!!a.letter,letterFrom:a.letterFrom||null,letterUse:a.letterUse||null}}
(async()=>{
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs')),{api}=require(path.join(root,'Source/test372.cjs'));
 const {safeSaveFiles}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(k=>'Project/'+k);for(const k of allowed)virtual.set(k,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
  const book=JSON.parse(read('App/venus.json'));const g=await loadApp('game',api+',bookData,link337,outlookText375,resolveRoutes,arcBook');
  assert.deepEqual(g.content360,book.content);assert.deepEqual(g.bookData,book.project);
  function apply(s,sel,values=[]){
   if(sel.kind==='visit')return g.visitPlace(s,sel.placeId);
   if(sel.kind==='source-link')return g.link337(s,sel.id);
   const c=g.getScene(s).choices.find(c=>JSON.stringify(selector(s,c))===JSON.stringify(sel));assert(c&&!c.disabled,JSON.stringify(sel)+' '+(s.arc?.id||s.node));
   let i=0;const next=g.choose(s,c,()=>{assert(i<values.length,'Unexpected actual source draw');return values[i++]});
   assert.equal(i,values.length);assert.notEqual(next,s);return next;
  }
  const defs=[];
  for(const x of olds){
   const steps=[...(x.steps||[]),...(x.later||[])];const end=x.endpoint.ending||x.endpoint.id;
   defs.push({id:'old/'+end,origin:'original',prologue:x.prologue,guildGroups:x.guildGroups,previous:x.previous,terminal:x.terminal,entry:x.entry,steps,tailSha:steps.at(-1).afterSha,ending:end,consent:x.endpoint.consent,eligible:x.endpoint.eligible});
  }
  for(const [kind,p] of [['direct',direct],['success',success],['failed',failed]])for(const x of p.cases){
   defs.push({id:kind+'/'+x.id,origin:x.origin,prologue:x.prologue,guildGroups:x.guildGroups,previous:x.steps,terminal:x.terminal,entry:x.entry,steps:x.later,tailSha:x.tail.sha,ending:x.tail.ending,consent:x.tail.consent,eligible:x.tail.eligible});
  }
  const origins={},sourceEntries={},cases=[];let commands=0,draws=0,combat=0,warnings=0,boards=0,waxChecks=0,failedChecks=0;
  for(const d of defs){
   const id=digest([d.prologue,d.previous.map(r=>r.selector),d.terminal.sha]);
   if(!origins[id]){
    let s=g.vStart(),prologueRows=[];
    for(const choiceId of d.prologue){
     const sel={kind:'choice',choiceId},before=g2View(g,s,book,sel);s=apply(s,sel);prologueRows.push({selector:sel,view:before});
    }
    assert.deepEqual(groups(s),d.guildGroups);
    const guildSha=digest(s),previous=[];
    for(const row of d.previous){
     const before=digest(s),ui=g2View(g,s,book,row.selector),sam=sample(row);
     s=apply(s,row.selector,sam.values);assert.equal(digest(s),row.afterSha,d.id+'/'+JSON.stringify(row.selector));
     previous.push({selector:row.selector,view:ui,afterSha:row.afterSha,seed:sam.seed,encodedDraws:sam.values.map(bits),noOp:before===row.afterSha});
    }
    assert.equal(digest(s),d.terminal.sha);assert(g.arcReady(s));
    const routes=d.origin==='original'?['original-ten']:d.origin==='signed_witness'?['mortal','sacrifice']:['mortal','desecration'];
    s=g.beginArc(s);assert.equal(digest(s),d.entry.afterSha);
    origins[id]={class:d.origin,provedRoutes:routes,prologue:prologueRows,guildSha,previous,terminalSha:d.terminal.sha,entrySha:d.entry.afterSha};
    sourceEntries[id]=s;
   }else assert.equal(origins[id].class,d.origin);
   let s=structuredClone(sourceEntries[id]),steps=[];
   for(const row of d.steps){
    const before=view(g,s,book,'default'),selected=before.options.find(x=>JSON.stringify(x.selector)===JSON.stringify(row.selector));assert(selected&&selected.available&&!selected.mustBlock,d.id+'/'+JSON.stringify(row.selector));
    const sam=sample(row),actualWarning=!!g.getScene(s).choices.find(c=>JSON.stringify(selector(s,c))===JSON.stringify(row.selector)).warning375;
    s=apply(s,row.selector,sam.values);assert.equal(digest(s),row.afterSha,d.id+'/'+JSON.stringify(row.selector));
    const w=wax(s);if(row.selector.choiceId==='p3.wax/check'){assert(w.checked);waxChecks++;if(!w.spot)failedChecks++}
    steps.push({selector:row.selector,view:before,actualWarning,seed:sam.seed,encodedDraws:sam.values.map(bits),afterSha:row.afterSha,wax:w});
    commands++;draws+=sam.values.length;combat+=before.battle?1:0;warnings+=actualWarning?1:0;boards+=before.board?1:0;
   }
   assert.equal(digest(s),d.tailSha);assert.equal(s.arc.final,d.ending);assert.equal(s.VenusState.venus_consent,d.consent);assert.equal(s.Arc2_WorldSeed.eligible,d.eligible);
   cases.push({id:d.id,origin:id,steps,tail:{stateSha:d.tailSha,ending:d.ending,consent:d.consent,eligible:d.eligible,tag:s.Arc2_WorldSeed.world_state_tag,view:view(g,s,book,'default')}});
  }
  fs.writeFileSync(args[4],JSON.stringify({format:'venus-g3-default-only-31-actual-ui-hash-proof',schemaVersion:1,source,inputFixtureSha256:[args[1],args[2],args[3],...args.slice(5)].map(f=>sha(fs.readFileSync(f))),origins,cases,counts:{commands,draws,combat,warnings,boards,waxChecks,failedChecks}})+'\n');
  console.log('PASS actual default-only 31 source UI oracle:',cases.length,'complete actual paths (10 historical +7 direct +7 unique success +7 failed);',commands,'original journey commands;',combat,'combat turns;',draws,'actual native-equivalent source bit draws;',waxChecks,'wax checks incl',failedChecks,'real failed checks; source scope and 31 actual ending hashes exact.');
 }finally{global.fetch=original;virtual.clear()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
