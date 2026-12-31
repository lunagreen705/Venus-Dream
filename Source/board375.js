function focusProof375(k){
 const inBook=overlay==='journal337',root=inBook?'.overlay .board375':'.hearing375 .board375';
 const target=app.querySelector(root+' [data-arc-key="'+k+'"]')||app.querySelector(root+' .send375');
 target?.focus({preventScroll:true});
 target?.scrollIntoView({block:'nearest'})
}
// One model for the hearing and the journal. A link is provisional until submitted.
function hearingState375(a){
 const h=arcBook.trials[a.round];
 if(!h)return null;
 const [who,charge,required,weight]=h;
 const held=k=>Number.isInteger(k)&&k>=0&&k<arcBook.exhibits.length&&!!a.exhibits[k];
 const pair=[...new Set(a.pair.filter(held))].slice(0,2);
 const result=pair.length===2?(required.every(k=>pair.includes(k))?'accepted':'mismatch'):pair.length?'partial':'blank';
 return {who,charge,weight,pair,result,delta:result==='accepted'?weight:0,
  round:writing375.rounds[a.round],stamp:a.round+'-'+pair.join('-')}
}
// Read-only projection of the remaining hearing, including evidence already held.
function hearingOutlook375(a){
 const rounds=arcBook.trials.slice(a.round);
 const theory=a.score+rounds.reduce((score,row)=>score+row[3],0);
 const held=a.score+rounds.reduce((score,row)=>score+(row[2].every(k=>a.exhibits[k])?row[3]:0),0);
 return {theory,held,canFlip:held>=hearing373.threshold}
}
function outlookText375(a){
 const {theory,canFlip}=hearingOutlook375(a);
 const signed=n=>n>0?'+'+n:String(n).replace('-','−');
 // Keep the held-evidence calculation private: don't expose missing IDs, pairs, or a per-round score.
 const possible=canFlip?'以手中證物仍有翻盤機會。':'以手中證物已無法翻盤；仍可留下證詞，繼續旅程。';
 return '餘下全數採信的理論最高 '+signed(theory)+'。'+possible
}
function evidence375(x){
 const a=x.arc;
 x.Knowledge.trial_links=a.trialRecord.flatMap(t=>{
  const round=arcBook.trials[t.round];
  if(!round||t.result!=='accepted'||!Array.isArray(t.pair)||t.pair.length!==2||
    !round[2].every(k=>a.exhibits[k]&&t.pair.includes(k)))return [];
  return [{id:writing375.rounds[t.round],proofs:t.pair.map(k=>writing375.evidence[k]),delta:round[3]}]
 });
 x.Knowledge.trial_draft=a.id==='trial'?a.pair.map(k=>writing375.evidence[k]):[]
}
function ink375(text,word){
 const at=text.indexOf(word);
 return at<0?esc(text):esc(text.slice(0,at))+'<mark>'+esc(word)+'</mark>'+esc(text.slice(at+word.length))
}
function score375(a){
 const signed=n=>n>0?'+'+n:String(n).replace('-','−');
 return '<div class="score375" aria-live="polite"><b>公信力 '+signed(a.score)+'</b><meter aria-label="公信力" min="-4" max="6" value="'+a.score+'"></meter>'+
  '<span>翻盤 '+signed(hearing373.threshold)+'</span></div>'
}
function board375(x,sc,inBook=false){
 const a=x.arc,h=hearingState375(a),entry=writing375.board[a.round];
 const hot=has372(x,'inkstone'),list=sc.choices;
 const command=(c,inner,style,add='')=>{
  const i=list.indexOf(c),shortcut=c.key==='submit'?8:c.key==='pass'?7:1+Number(c.key.at(-1));
  return '<button type="button" class="'+style+'" '+(inBook?'data-book375':'data-choice')+'="'+i+'" data-arc-key="'+esc(c.key)+'" data-proof-number="'+shortcut+'" '+add+'><span class="key375">'+shortcut+'</span>'+inner+'</button>'
 };
 const evidence=arcBook.exhibits.map((name,k)=>{
  if(!a.exhibits[k])return '<div class="sealed375">未收錄的證物</div>';
  const on=h.pair.indexOf(k),c=list.find(r=>r.key==='proof'+k);
  const source=hearing373.sources[a.proofSources[k]]||hearing373.sources.legacy;
  const copy='<span><b>'+ink375(name,writing375.evidenceTerms[k])+'</b><small>'+esc(source)+'</small></span>';
  if(!c)return '<div class="idle375">'+copy+'</div>';
  const badge=on<0?'連線':'撤回 '+(on+1);
  return command(c,copy+'<strong>'+badge+'</strong>','proof375','aria-pressed="'+(on>=0)+'"')
 }).join('');
 const chosen=h.pair.map(k=>esc(arcBook.exhibits[k]));
 const draft='<div class="draft375" aria-live="polite"><small>待拍證　'+h.pair.length+'／2</small><span>'+(chosen[0]||'選第一件')+'</span><i aria-hidden="true">↔</i><span>'+(chosen[1]||'選第二件')+'</span></div>';
 const submit=list.find(c=>c.key==='submit'||c.key==='pass');
 const outlook=outlookText375(a);
 const portrait=sc.face?artSpan343('p'+String(sc.face).padStart(3,'0')):'';
 const action=command(submit,'<span>'+esc(submit.text)+'</span>','send375 '+(submit.key==='pass'?'pass375':''));
 return '<section class="board375'+(hot?' ink375':'')+'" aria-label="跨頁手記拍證">'+
  '<header><h2>第 '+(a.round+1)+'／3 輪　'+esc(h.who)+'</h2>'+score375(a)+'</header>'+
  (a.note?'<p class="arcNote">'+esc(a.note)+'</p>':'')+(sc.intro?'<p class="intro375">'+esc(sc.intro)+'</p>':'')+
  '<div class="spread375"><article>'+portrait+'<small>左頁　／　公文與宣稱</small><h3>'+esc(entry.name)+'</h3>'+
  '<blockquote>「'+ink375(h.charge,entry.term)+'」</blockquote><p>'+esc(entry.ask)+'</p>'+
  '<small>採信 +'+h.weight+'　·　錯配或留白不加分。三輪都採信才可翻盤。</small><p class="outlook375" role="status">'+esc(outlook)+'</p>'+draft+
  '<p class="how375">點右頁兩件證物連線。再點已選項可撤回，拍出才會結算。'+(hot?'洗名硯讓異文顯色。':'')+'</p></article>'+
  '<article><small>右頁　／　物證與證詞　'+a.exhibits.filter(Boolean).length+'／6</small><div class="proofs375">'+evidence+'</div></article></div>'+
  '<footer><span aria-live="polite">'+h.pair.length+'／2　'+(submit.key==='pass'?'留白將跳過本輪':'已連線，請核對')+'</span>'+action+'</footer></section>'
}
function trialPage375(x,sc){
 return top()+'<main class="main story journey hearing375"><div class="arcBand"><b>第三部　軍教聯合大審判</b><button class="flat" data-modal="reading">回顧</button></div>'+
  '<div class="dialog">'+board375(x,sc)+'</div></main>'
}
function archive375(x){
 const records=proof337.filter(([key])=>x.Knowledge.linked_proofs.includes(key));
 if(!records.length)return '';
 return '<details class="leaf337"><summary>第一章手記　·　已連線 '+records.length+' 則</summary>'+records.map(([,name,left,right])=>
  '<section class="folio375"><b>'+esc(name)+'</b><p>'+esc(left)+'</p><p>'+esc(right)+'</p></section>').join('')+
  '<p>終審仍須比對到庭的證物。</p></details>'
}
function recordBoard375(x){
 const a=x.arc;
 if(a.id==='trial'&&!a.fight&&!a.cargo?.page)return board375(x,arcScene(x),true);
 if(!a.trialRecord.length)return '';
 return '<h3>跨頁對照紀錄</h3>'+score375(a)+a.trialRecord.map(t=>{
  const entry=writing375.board[t.round];
  if(!entry)return '';
  const proof=t.pair.map(k=>arcBook.exhibits[k]).filter(Boolean).join(' ↔ ');
  return '<section class="folio375"><b>'+esc(entry.name)+'　·　'+esc(hearing373.result[t.result])+'</b><p>'+
   esc(arcBook.trials[t.round][1])+'</p><p>'+esc(proof||'沒有提交證物')+'</p></section>'
 }).join('')
}
