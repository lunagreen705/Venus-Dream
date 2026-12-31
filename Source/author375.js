// Editor only. A blank form lives outside the project until the first edit.
let draft375=null;
const selected375=new Map();
const rows375=scene=>(p.journeyPatches?.rows||[]).filter(r=>r.scene===scene);
const common375=scene=>rows375(scene).find(r=>!r.when.length);
const condition375=(kind='flag')=>({kind,key:Object.keys(writing375.conditions[kind][1])[0],op:Object.keys(operators375(kind))[0],...(kind==='number'?{value:0}:{})});
function keep375(){
 const store=p.journeyPatches??={schema:1,rows:[]},r=clone(draft375);
 for(const [k,v] of Object.entries(r.choices)){
  for(const t of Object.keys(v))if(!v[t].trim())delete v[t];
  if(!Object.keys(v).length)delete r.choices[k]
 }
 for(const k of Object.keys(r.fields))if(!r.fields[k].trim())delete r.fields[k];
 const i=store.rows.findIndex(z=>z.id===r.id);
 if(r.when.length||Object.keys(r.fields).length||Object.keys(r.choices).length){
  if(i<0)store.rows.push(r);else store.rows[i]=r
 }else if(i>=0)store.rows.splice(i,1);
 if(!store.rows.length)delete p.journeyPatches
}
function index375(match,item){
 const html=[2,3,4].map(part=>{
  const list=writing375.nodes.filter(n=>n.part===part&&match(n.name,n.trigger,n.id,kit.examples375[n.id].text,...n.choices,JSON.stringify(rows375(n.id))));
  return list.length?'<div class="part375">第'+part+'部　'+list.length+' 幕</div>'+list.map(n=>item(n,n.name,'',rows375(n.id).length?'✎':'◇')).join(''):''
 }).join('');
 return html||'<div class="muted">沒有符合的段落。</div>'
}
function conditions375(r){
 const kinds=Object.fromEntries(Object.entries(writing375.conditions).map(([k,v])=>[k,v[0]]));
 return r.when.map((c,i)=>{
  const change=()=>{
   const kind=c.kind;
   for(const k of Object.keys(c))delete c[k];
   Object.assign(c,condition375(kind));keep375()
  };
  return '<div class="cond375">'+select(c,'kind',kinds,'條件類型',change)+select(c,'key',writing375.conditions[c.kind][1],'判斷項目',keep375)+
   select(c,'op',operators375(c.kind),'判定',keep375)+(c.kind==='number'?input(c,'value','數值','number','',keep375):'')+
   btn('removeCond375','移除條件',i,'tiny',r.when.length===1)+'</div>'
 }).join('')+btn('addCond375','＋ 同時符合','','small',r.when.length>=8)
}
function writingForm375(){
 const def=nodes375.get(sel),ex=kit.examples375[sel],rows=rows375(sel),variants=rows.filter(r=>r.when.length);
 const active=variants.find(r=>r.id===selected375.get(sel));
 draft375=clone(active||common375(sel)||{id:'base.'+sel,scene:sel,when:[],fields:{},choices:{}});
 const r=draft375,fields=r.fields,extra=fields375(def).includes('intro');
 const tabs=btn('pick375','通用版','',active?'small':'wine')+variants.map((v,i)=>btn('pick375','條件版 '+(i+1),v.id,v===active?'wine':'small')).join('')+btn('new375','＋ 條件版');
 let body=head('第 '+def.part+' 部　／　'+def.id,def.name,btn('test','▷ 試玩本幕','','wine'))+
  '<div class="stack"><div class="note">出現時機　'+esc(def.trigger)+'</div><div class="links">'+tabs+'</div>'+
  '<small>通用版先套用，再取由左到右第一個全部符合的條件版。留空沿用上一層。切換版本可預覽文案，試玩依實際條件判定。</small>';
 if(active)body+='<section class="rules375">'+conditions375(r)+btn('raise375','提前比對','', 'small',variants[0]===active)+'</section>';
 body+='<details data-fold="example375"><summary>查閱原作範例與觸發條件</summary><p>'+esc(def.trigger)+'</p><strong>'+esc(ex.title)+'　·　'+esc(ex.speaker)+'</strong><p class="prose375">'+esc(ex.text)+'</p></details>';
 if(!extra)body+='<div class="fields">'+input(fields,'title','標題','text',ex.title,keep375)+input(fields,'speaker','說話者','text',ex.speaker,keep375)+'</div>';
 body+=extra?input(fields,'intro','補充引言','area','顯示在原文之前，保留固定證詞、終幕與規則。',keep375):
  input(fields,'text','段落內文','body',ex.text,keep375)+'<div class="links">'+btn('retain375','保留原文於前')+'<small>用 {原文} 帶入實際前情。直接填寫會取代整段文字。</small></div>';
 if(def.choices.length)body+='<h3>選項與回應</h3><small>只有原條件成立的選項才會顯示。改名不改變費用、判定、去向和結局。</small>';
 for(const k of def.choices){
  const opts=r.choices[k]??={},label=ex.choices[k]||writing375.optional[k]||k;
  const reply=def.mode==='tale'?input(opts,'reply','選擇後回應','area',content360.journey.tales[def.tale][k==='first'?3:5],keep375):'';
  body+='<details data-fold="option375-'+k+'"><summary>'+esc(label)+'</summary><small>'+esc(sel+'/'+k)+'</small>'+
   input(opts,'label','選項文字','text',label,keep375)+input(opts,'hint','補充提示','text','原有費用與效果保留',keep375)+reply+'</details>'
 }
 return body+btn('clear375',active?'刪除此條件版':'還原通用版','','small danger',!active&&!common375(sel))+'</div>'
}
function preview375(){
 const ex=kit.examples375[sel],n=nodes375.get(sel),r=draft375;
 const composed=compose375([common375(sel),r.when.length?r:null].filter(Boolean)),f=composed.fields;
 const current=(f.intro?f.intro+'\n\n':'')+prose375(f.text,ex.text);
 const list=n.choices.map(k=>{
  const o=composed.choices[k]||{};
  return '<li>'+esc(o.label||ex.choices[k]||writing375.optional[k]||k)+(o.hint?'<small>'+esc(o.hint)+'</small>':'')+(o.reply?'<p>'+esc(o.reply)+'</p>':'')+'</li>'
 }).join('');
 return '<section class="paper375"><small>'+esc(sel)+'</small><h2>'+esc(f.title||ex.title)+'</h2><b>'+esc(f.speaker||ex.speaker)+'</b><p class="prose375">'+esc(current)+'</p>'+(list?'<ol>'+list+'</ol>':'')+'</section><small>此處列出全部可改寫選項。試玩使用未儲存草稿，範例前情與實際存檔分離。</small>'
}
function edit375(cmd,key){
 if(tab!=='journey'||!cmd.endsWith('375'))return false;
 const r=draft375,stack=p.journeyPatches?.rows||[];
 if(cmd==='pick375'){selected375.set(sel,key);draw(true);return true}
 if(cmd==='clear375'&&!confirm('只還原目前這一版？其他版本會保留。'))return true;
 mutate(()=>{
  if(cmd==='new375'){
   const row={id:'edit.'+id(),scene:sel,fields:{},choices:{},when:[condition375()]};
   (p.journeyPatches??={schema:1,rows:[]}).rows.push(row);selected375.set(sel,row.id)
  }else if(cmd==='clear375'){
   const i=stack.findIndex(z=>z.id===r.id);if(i>=0)stack.splice(i,1);
   if(!stack.length)delete p.journeyPatches;
   selected375.delete(sel)
  }else if(cmd==='raise375'){
   const i=stack.findIndex(z=>z.id===r.id),j=stack.findLastIndex((v,n)=>n<i&&v.scene===sel&&v.when.length);
   if(i>=0&&j>=0)[stack[i],stack[j]]=[stack[j],stack[i]]
  }else{
   if(cmd==='addCond375'&&r.when.length<8)r.when.push(condition375());
   if(cmd==='removeCond375'&&r.when.length>1)r.when.splice(+key,1);
   if(cmd==='retain375'&&!r.fields.text?.includes('{原文}'))r.fields.text='{原文}\n\n'+(r.fields.text||'');
   keep375()
  }
 });
 return true
}
function mergeWriting375(out,part,counts,decideOrder){
 if(!Object.hasOwn(part,'journeyPatches'))return;
 inspect375(part);
 const former=out.journeyPatches?.rows||[],incoming=part.journeyPatches.rows;
 const rows=former.map(r=>clone(r)),diff={added:0,same:0};
 for(const r of incoming){
  const prev=rows.find(z=>z.id===r.id);
  if(!prev){rows.push(clone(r));diff.added++}
  else if(JSON.stringify(prev)===JSON.stringify(r))diff.same++;
  else throw Error('旅程改寫衝突，保留原專案。'+r.scene)
 }
 // Conditional rows are priority-ordered: first matching row wins. Compare
 // proposed within-scene order, not unrelated scenes or unconditional rows.
 for(const scene of new Set(incoming.filter(r=>r.when.length).map(r=>r.scene))){
  const ids=group=>group.filter(r=>r.scene===scene&&r.when.length).map(r=>r.id);
  const old=ids(former),added=ids(incoming);
  const receive=[...old,...added.filter(id=>!old.includes(id))];
  const deliver=[...added,...old.filter(id=>!added.includes(id))];
  if(JSON.stringify(receive)===JSON.stringify(deliver))continue;
  const choice=typeof decideOrder==='function'?decideOrder({scene,receive,deliver}):null;
  if(!['receive','deliver'].includes(choice))throw Error('旅程條件優先順序衝突，未合併。'+scene);
  const order=choice==='receive'?receive:deliver,byId=new Map(rows.map(r=>[r.id,r]));
  let index=0;
  for(let i=0;i<rows.length;i++)
   if(rows[i].scene===scene&&rows[i].when.length)rows[i]=byId.get(order[index++])
 }
 const candidate={...out,journeyPatches:{schema:1,rows}};
 inspect375(candidate);
 out.journeyPatches=candidate.journeyPatches;
 counts.added+=diff.added;counts.same+=diff.same
}
