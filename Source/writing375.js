// Shared contract for desktop, preview, project JSON and portable export.
// Conditions only select prose. The engine still creates all executable commands.
const writing375=content360.journeyWriting;
const nodes375=new Map(writing375.nodes.map(r=>[r.id,r]));
const object375=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const fields375=r=>r.mode==='story'||r.mode==='tale'?['title','speaker','text']:['intro'];
function operators375(kind){
 return kind==='number'?{'≥':'至少','≤':'至多','=':'等於'}:
  kind==='visit'?{early:'赴約',late:'遲到',missed:'錯過'}:{yes:'符合',no:'不符合'}
}
function inspect375(p){
 const patch=p.journeyPatches;
 if(patch===undefined)return;
 const require=(ok,msg)=>{if(!ok)throw Error('後三部改寫 · '+msg)};
 const shape=(obj,keys)=>object375(obj)&&Object.keys(obj).every(k=>keys.includes(k));
 const valid=(v,n)=>typeof v==='string'&&v.length<=n&&!v.includes('\0');
 require(shape(patch,['schema','rows'])&&patch.schema===1&&Array.isArray(patch.rows)&&patch.rows.length<=1000,'不支援的版本或結構');
 const ids=new Set(),defaults=new Set();
 for(const row of patch.rows){
  require(shape(row,['id','scene','when','fields','choices'])&&nodes375.has(row.scene),'未知的旅程鍵或欄位');
  const def=nodes375.get(row.scene),name=def.name+' · ';
  require(valid(row.id,100)&&/^[a-zA-Z0-9_.-]+$/.test(row.id)&&!ids.has(row.id),name+'識別碼無效或重複');ids.add(row.id);
  require(Array.isArray(row.when)&&row.when.length<=8,name+'每版最多八個條件');
  if(!row.when.length){require(!defaults.has(row.scene),name+'僅可有一個通用版');defaults.add(row.scene)}
  require(shape(row.fields,fields375(def)),name+'不可修改此欄位');
  for(const [key,v] of Object.entries(row.fields)){
   require(valid(v,['text','intro'].includes(key)?5000:90),name+'文字過長或格式不符');
   if(key==='text')require(v.split('{原文}').length<=2,name+'原文只可插入一次')
  }
  require(shape(row.choices,def.choices),name+'選項鍵不屬於本幕');
  for(const o of Object.values(row.choices)){
   require(shape(o,def.mode==='tale'?['label','hint','reply']:['label','hint'])&&Object.values(o).every(v=>valid(v,420)),name+'選項欄位或長度不符')
  }
  const seen=new Map();
  for(const c of row.when){
   require(shape(c,['kind','key','op','value'])&&Object.hasOwn(writing375.conditions,c.kind),name+'未知條件');
   require(typeof c.key==='string'&&Object.hasOwn(writing375.conditions[c.kind][1],c.key)&&typeof c.op==='string'&&Object.hasOwn(operators375(c.kind),c.op),name+'未知條件鍵或運算');
   require(c.kind==='number'?Number.isInteger(c.value)&&Math.abs(c.value)<=9999:c.value===undefined,name+'條件數值不符');
   const slot=c.kind+'/'+c.key,bounds=seen.get(slot)||{lo:-Infinity,hi:Infinity};
   if(c.kind==='number'){
    if(c.op!=='≤')bounds.lo=Math.max(bounds.lo,c.value);
    if(c.op!=='≥')bounds.hi=Math.min(bounds.hi,c.value);
    require(bounds.lo<=bounds.hi,name+'數值條件無法同時符合')
   }else{
    require(!bounds.op||bounds.op===c.op,name+'相同項目判定互斥');
    bounds.op=c.op;
    if(c.op==='yes'&&['start','season','route'].includes(c.kind)){
     require(!seen.has(c.kind)||seen.get(c.kind)===c.key,name+'同一時間只能有一項成立');
     seen.set(c.kind,c.key)
    }
   }
   seen.set(slot,bounds)
  }
 }
}
function testCondition375(x,c){
 const a=x.arc,g=a.args,k=c.key;
 if(c.kind==='number'){
  const value=({gold:x.gold,consent:x.VenusState.venus_consent,score:a.score,stress:a.stress})[k]??x.hidden[k];
  return Number.isFinite(value)&&(c.op==='≥'?value>=c.value:c.op==='≤'?value<=c.value:value===c.value)
 }
 if(c.kind==='visit'){
  const result=a.quests[writing375.tales.indexOf(k)];
  return !!result&&c.op===(result==='missed'?'missed':result.startsWith('late-')?'late':'early')
 }
 const fact={settled:g.settled,createdGod:g.createdGod,honestReunion:g.honestReunion,saved:a.allies.includes('ally_saved_aide'),
  flipped:a.flipped,secret:seal373(a)==='held',letter:a.letter,public:a.roster,pact:a.pact,tags:a.tags,agrees:g.sheAgrees,throne:g.throne};
 const value=({flag:()=>x.flags[k],start:()=>x.VenusState.ch1_ending===k,mate:()=>present374(x,k),
  season:()=>a.part===2&&writing375.seasons[a.season]===k,job:()=>a.work[k]>0,proof:()=>a.exhibits[writing375.evidence.indexOf(k)],
  link:()=>x.Knowledge.linked_proofs.includes(k),ruling:()=>x.Knowledge.trial_links.some(t=>t.id===k),
  route:()=>g.stance===k,fact:()=>fact[k]})[c.kind]();
 return !!value===(c.op==='yes')
}
// Inherit per field. An empty override never erases the game's own text.
function compose375(rows){
 const fields={},choices={};
 const apply=(out,from)=>{for(const [k,v] of Object.entries(from))if(v.trim())out[k]=v};
 for(const r of rows){
  apply(fields,r.fields);
  for(const [key,values] of Object.entries(r.choices))apply(choices[key]??={},values)
 }
 return {fields,choices}
}
function prose375(template,original){
 return template?template.replace('{原文}',()=>original):original
}
