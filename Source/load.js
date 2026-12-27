kit.sample=project;kit.mediaFiles={};
const pic=async k=>asData(await(await getFile('Assets/Art/'+k+'.png')).blob());
kit.pics={atlas:await pic('atlas'),sprites:await pic('sprites'),cast:{}};
for(let k of ['lily','nun010','boy011','bread011'])kit.pics.cast[k]=await pic(k);
const missing=[];
for(const a of project.media?.assets||[]){
 const name=disk(a.id,a.ext);
 const res=await fetch(name);
 if(!res.ok){missing.push(name);continue}
 const sourceBlob=await res.blob();
 const blob=sourceBlob.type==='application/octet-stream'||!sourceBlob.type?sourceBlob.slice(0,sourceBlob.size,mediaExt[a.ext]):sourceBlob;
 a.bytes=blob.size;a.hash=await hash3(blob);
 bank3.set(a.hash,blob)
}
if(missing.length)alert('請在素材庫重新連結下列檔案。\n'+missing.join('\n'));

// Load chapter art with the project. The rest is read only for the author gallery.
async function loadPortraits343(rows,out){
 const keys=rows.flatMap(([no,,,src,alts])=>(alts.length?alts:[['','']]).map(([,suffix])=>'p'+no+suffix));
 for(let i=0;i<keys.length;i+=6){
  const part=keys.slice(i,i+6).filter(k=>!out[k]);
  const files=await Promise.all(part.map(pic));
  part.forEach((k,j)=>{out[k]=files[j]});
 }
}
await loadPortraits343(chapter343,kit.pics.cast);
for(const id of content360.journey.art)kit.pics.cast[id]=await pic(id);
kit.extended343={};
async function authorPics343(){await loadPortraits343(appendix343,kit.extended343)}
