'use strict';
// Read-only projection tests; no build, browser state, game changes, or writes to player saves.
// Optional argument is another verified checkout's Content directory for isolated review.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const content=path.resolve(process.argv[2]||path.join(__dirname,'../Content'));
const arcBook=JSON.parse(fs.readFileSync(path.join(content,'story/journey.json'),'utf8'));
const writing375=JSON.parse(fs.readFileSync(path.join(content,'story/journeyWriting.json'),'utf8'));
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const box=vm.createContext({arcBook,writing375,hearing373:arcBook.hearing,esc,
 has372:()=>false,artSpan343:()=>'',inspect375:()=>{},bookData:{},
 home:false,s:{arc:{id:'trial'}}});
for(const f of ['board375.js','journey375.js','panels340.js'])
 vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),box,{filename:f});
function maxFromPairs(roundIndex,score,exhibits){
 if(roundIndex===arcBook.trials.length)return score;
 const row=arcBook.trials[roundIndex],remaining=arcBook.exhibits.map((_,k)=>k).filter(k=>exhibits[k]);
 let best=maxFromPairs(roundIndex+1,score,exhibits);
 // Try every legal unordered pair, not the helper's formula.
 for(let i=0;i<remaining.length;i++)for(let j=i+1;j<remaining.length;j++){
  const a=remaining[i],b=remaining[j],delta=row[2].includes(a)&&row[2].includes(b)?row[3]:0;
  best=Math.max(best,maxFromPairs(roundIndex+1,score+delta,exhibits));
 }
 return best
}
let scores=[arcBook.hearing.initial],matrix=0;
const equivalence=new Map();
for(let round=0;round<arcBook.trials.length;round++){
 for(const score of scores)for(let mask=0;mask<64;mask++){
  const exhibits=arcBook.exhibits.map((_,k)=>!!(mask&(1<<k)));
  const a={round,score,exhibits,pair:[],proofSources:exhibits.map(v=>v?'legacy':null)};
  const before=JSON.stringify(a);
  const out=box.hearingOutlook375(a),copy=box.outlookText375(a);
  assert.equal(out.held,maxFromPairs(round,score,exhibits));
  assert.equal(out.theory,maxFromPairs(round,score,exhibits.map(()=>true)));
  assert.equal(out.canFlip,out.held>=arcBook.hearing.threshold);
  assert.match(copy,/理論最高/);
  assert.match(copy,out.canFlip?/仍有翻盤機會/:/已無法翻盤/);
  // Equal round, score and feasibility yield the exact same public text: no per-proof hints.
  const key=[round,score,out.canFlip].join('/');
  if(equivalence.has(key))assert.equal(copy,equivalence.get(key));
  else equivalence.set(key,copy);
  const choices=exhibits.flatMap((has,k)=>has?[{key:'proof'+k,text:arcBook.exhibits[k]}]:[])
   .concat({key:'pass',text:'留白，讓錄事翻頁'});
  const html=box.board375({arc:a},{choices});
  assert(html.includes(esc(copy)));
  for(let k=0;k<exhibits.length;k++)if(!exhibits[k]){
   assert(!html.replace(/<[^>]+>/g,'').includes(esc(arcBook.exhibits[k])));
   assert(!html.includes('data-arc-key="proof'+k+'"'))
  }
  assert.equal(JSON.stringify(a),before);
  matrix++;
 }
 scores=[...new Set([...scores,...scores.map(n=>n+arcBook.trials[round][3])])];
}
let a={round:1,score:-4,exhibits:[true,true,true,true,false,false],pair:[]};
let out=box.hearingOutlook375(a);
assert.equal(out.theory,3);assert.equal(out.held,-1);assert.equal(out.canFlip,false);
a={id:'prepare',round:0,score:-4,tasks:3,exhibits:[false,false,false,false,false,false],pair:[]};
let sc={text:'',choices:[{key:'trial',hint:'入庭'}]};
const before=JSON.stringify(a);
box.guide375({arc:a},sc);
assert.match(sc.choices[0].hint,/尚無法翻盤/);
assert.match(sc.choices[0].warning375,/留.*證詞/);
assert.equal(JSON.stringify(a),before);
a={...a,tasks:0};
sc={text:'',choices:[{key:'trial',hint:'入庭'},{key:'prayer'}]};
box.guide375({arc:a},sc);
assert.match(sc.choices[0].warning375,/還有能取得的證物/);
assert.match(box.gameHelp340(),/1–6 固定對應證物/);
box.s={arc:{id:'village'}};assert(box.gameHelp340().includes('後三部操作'));assert(!box.gameHelp340().includes('公審拍證'));
box.s={arc:undefined};assert(!box.gameHelp340().includes('後三部操作'));
console.log('PASS player375:',matrix,'hearing inventories / legal scores, independent brute-force reachability, non-spoiler copy, entry warning and contextual help');
