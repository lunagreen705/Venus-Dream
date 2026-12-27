let memory={};
const response=await fetch('Project/saves.json');
if(response.ok)memory=await response.json();else if(response.status!==404)throw Error('存檔讀取失敗');
const localStorage={
 getItem(k){return memory[k]??null},
 setItem(k,v){this.put337({[k]:String(v)})},
 put337(items){
  const next={...memory,...items};
  const req=new XMLHttpRequest();req.open('POST','Project/saves.json',false);req.send(JSON.stringify(next));
  if(req.status!==200)throw Error('存檔失敗');
  memory=next
 }
};
const bookData=project,testSeed=null,release='desktop32';
const mediaFiles=Object.fromEntries((bookData.media?.assets||[]).map(a=>[a.id,disk(a.id,a.ext)]));
const theatrePics={atlas:'Assets/Art/atlas.png',sprites:'Assets/Art/sprites.png'};
