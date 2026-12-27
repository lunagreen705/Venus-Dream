const ping=()=>fetch('ping',{cache:'no-store'}).catch(()=>{});
setInterval(ping,18000);
const disk=(id,ext)=>{
 if(!/^a_[A-Za-z0-9_-]{1,80}$/.test(id)||! /^(png|jpg|jpeg|webp|mp4|webm|mp3|wav|flac|ogg|m4a)$/.test(ext))throw Error('素材檔名不符');
 return 'Assets/'+(/^(png|jpe?g|webp)$/.test(ext)?'Images':/^(mp4|webm)$/.test(ext)?'Video':'Audio')+'/'+id+'.'+ext
};
async function getFile(name){
 const r=await fetch(name,{cache:'no-store'});
 if(!r.ok)throw Error('找不到 '+name);
 return r
}
const asData=b=>new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(Error('圖片讀取失敗'));r.readAsDataURL(b)});
async function inlineImages(q,fn){
 for(const a of q.actors)for(const f of a.faces||[])if(f.img)f.img=await fn(f.img);
 for(const e of q.events)for(const n of e.nodes)if(n.bg)n.bg=await fn(n.bg)
}
let original=await (await getFile('Project/project.json')).text();
const project=JSON.parse(original.replace(/^\uFEFF/,''));
await inlineImages(project,async str=>{
 if(!str.startsWith('Assets/'))return str;
 if(!/^Assets\/Images\/a_[a-z0-9_-]+\.(png|jpeg|webp)$/i.test(str))throw Error('圖檔路徑錯誤');
 return asData(await (await getFile(str)).blob())
});

// Upgrade only the exact legacy split, leaving custom cuts intact.
{
 const first=project.media?.cues?.['orig:dream1'],second=project.media?.cues?.['orig:dream2'];
 if(first?.film==='a_dreamfilm'&&first.cg==='a_dream19'&&first.filmEnd===16.72&&second?.film==='a_dreamfilm'&&second.filmStart===16.75&&second.filmEnd===22.4&&second.filmWhen==='doubt'){
  first.galleryOnly=true;first.filmEnd=22.4;
  if(first.tracks?.bgm?.fadeIn===240)first.tracks.bgm.fadeIn=1900;
  for(const k of ['film','filmWhen','filmStart','filmEnd'])delete second[k]
 }
}
