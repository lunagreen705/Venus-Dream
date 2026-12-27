// Desktop only. Each project has its own key in every file, including legacy imports.
const release='desktop32', bookData=project,testSeed=null;
const prefix350='venus-event-'+project.id+'-'+release+'-v3-';
const files350=new Map([['meta_profile.json','meta_profile.json'],['before','run_snapshot_before.json'],
 ...Array.from({length:6},(_,i)=>['d'+i,'run_snapshot_'+(1+(i>>1))+'_'+(i%2?'dusk':'day')+'.json'])
].map(([key,file])=>[prefix350+key,file]));
async function readDisk350(file){
 const r=await fetch('Project/'+file);
 if(r.status===404)return {};
 if(!r.ok)throw Error('無法讀取 '+file);
 const obj=await r.json();
 if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error('存檔格式有誤 '+file);
 return obj
}
const containers350=new Map();
for(const file of ['saves.json',...files350.values()])containers350.set(file,await readDisk350(file));
let memory={...containers350.get('saves.json')};
for(const [key,file] of files350){
 const data=containers350.get(file);
 if(Object.hasOwn(data,key))memory[key]=JSON.stringify(data[key])
}
const localStorage={
 getItem(k){return memory[k]??null},
 setItem(k,v){this.put337({[k]:String(v)})},
 put337(items){
  const next={...memory,...items},changed=new Map();
  for(const [key,file] of files350){
   if(!Object.hasOwn(next,key))continue;
   const current=containers350.get(file);
   if(!Object.hasOwn(current,key)||next[key]!==JSON.stringify(current[key]))
    changed.set(file,{...current,[key]:JSON.parse(next[key])})
  }
  // Commit timepoints and permanent progress before dropping old inline keys.
  changed.set('saves.json',Object.fromEntries(Object.entries(next).filter(([k])=>!files350.has(k))));
  for(const [file,data] of changed){
   const req=new XMLHttpRequest();req.open('POST','Project/'+file,false);req.send(JSON.stringify(data));
   if(req.status!==200)throw Error('無法寫入 '+file);
   containers350.set(file,data)
  }
  memory=next
 }
};
const mediaFiles=Object.fromEntries((bookData.media?.assets||[]).map(a=>[a.id,disk(a.id,a.ext)]));
const theatrePics={atlas:'Assets/Art/atlas.png',sprites:'Assets/Art/sprites.png'};
