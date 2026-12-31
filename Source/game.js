// Desktop only. Each project has its own key in every file, including legacy imports.
const release='desktop32', bookData=project,testSeed=null;
const mainKey350='venus-event-'+project.id+'-'+release;
const prefix350=mainKey350+'-v3-';
const files350=new Map([['meta_profile.json','meta_profile.json'],['before','run_snapshot_before.json'],
 ...Array.from({length:6},(_,i)=>['d'+i,'run_snapshot_'+(1+(i>>1))+'_'+(i%2?'dusk':'day')+'.json'])
].map(([key,file])=>[prefix350+key,file]));
const containers350=new Map(),fileProblems350=new Map(),keyProblems350=new Map();
const storageFile350=key=>files350.get(key)||'saves.json';
const problem350=key=>keyProblems350.get(key)||fileProblems350.get(storageFile350(key));
async function readDisk350(file){
 let r;
 try{r=await fetch('Project/'+file,{cache:'no-store'})}
 catch{fileProblems350.set(file,'無法讀取；本次停用寫入');return {}}
 if(r.status===404)return {};
 if(!r.ok){fileProblems350.set(file,'讀取失敗（HTTP '+r.status+'）；本次停用寫入');return {}}
 try{
  const obj=await r.json();
  if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error('存檔格式有誤');
  return obj
 }catch{fileProblems350.set(file,'存檔格式有誤；保留原檔，停用此檔');return {}}
}
for(const file of ['saves.json',...files350.values()])containers350.set(file,await readDisk350(file));
let memory={...containers350.get('saves.json')};
for(const [key,file] of files350){
 const data=containers350.get(file);
 // Do not resurrect a stale inline copy when a separate file is unreadable.
 if(fileProblems350.has(file))delete memory[key];
 else if(Object.hasOwn(data,key))memory[key]=JSON.stringify(data[key])
}
function writeFile350(file,data){
 const req=new XMLHttpRequest();req.open('POST','Project/'+file,false);req.send(JSON.stringify(data));
 if(req.status!==200)throw Error('HTTP '+req.status);
 containers350.set(file,data)
}
const localStorage={
 getItem(k){return Object.hasOwn(memory,k)?memory[k]:null},
 problem337:k=>problem350(k),
 protect337(k,why){keyProblems350.set(k,why)},
 recovery337(){return [...fileProblems350,...keyProblems350]},
 setItem(k,v){
  const report=this.put337({[k]:String(v)});
  if(!report.written.includes(k))throw Error('未寫入 '+k)
 },
 put337(items){
  const report={written:[],failed:[],skipped:[]};
  const next={...memory};
  // A blocked primary container cannot accept a new current run. Do not update
  // its auxiliary files pretending that the new current run was committed.
  if(Object.hasOwn(items,mainKey350)&&problem350(mainKey350)){
   report.skipped.push(...Object.keys(items));
   return report
  }
  for(const [key,value] of Object.entries(items)){
   if(problem350(key))report.skipped.push(key);
   else next[key]=value
  }
  const primary={...containers350.get('saves.json')},migrated=[];
  for(const [key,file] of files350){
   if(!Object.hasOwn(next,key)||problem350(key))continue;
   const current=containers350.get(file);
   // Unrequested legacy keys were read and validated by the common engine
   // before its first save. Never migrate a protected key just because another
   // key is being written.
   try{
    if(!Object.hasOwn(current,key)||next[key]!==JSON.stringify(current[key]))
     writeFile350(file,{...current,[key]:JSON.parse(next[key])});
    memory[key]=next[key];
    if(Object.hasOwn(items,key))report.written.push(key);
    if(Object.hasOwn(primary,key))migrated.push(key)
   }catch{
    fileProblems350.set(file,'寫入未確認；保留該檔，本次停用重試');
    report.failed.push(key)
   }
  }
  // Preserve blocked/failed inline entries and unrelated projects' data.
  for(const key of migrated)delete primary[key];
  const primaryItems=Object.keys(items).filter(k=>!files350.has(k)&&!report.skipped.includes(k));
  for(const key of primaryItems)primary[key]=next[key];
  if(primaryItems.length||migrated.length){
   if(fileProblems350.has('saves.json'))report.skipped.push(...primaryItems);
   else try{
    writeFile350('saves.json',primary);
    for(const key of primaryItems){memory[key]=next[key];report.written.push(key)}
   }catch{
    fileProblems350.set('saves.json','寫入未確認；本次停用重試');
    report.failed.push(...primaryItems);
    // Earlier independent writes may have succeeded. Never report a rollback.
    if(!primaryItems.length)report.failed.push('saves.json')
   }
  }
  return report
 }
};
const mediaFiles=Object.fromEntries((bookData.media?.assets||[]).map(a=>[a.id,disk(a.id,a.ext)]));
const theatrePics={atlas:'Assets/Art/atlas.png',sprites:'Assets/Art/sprites.png'};
