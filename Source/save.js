let diskBusy=false,unsaved=false,changeNo=0;
async function saveProject(){
 if(diskBusy)return;
 if(desk3().open&&d3.dirty)return notice3('請先套用本幕或儲存素材資料。');
 diskBusy=true;const rev=changeNo;
 try{
 const q=clone(p);
 inspect375(q);
 const invalid=mediaValidate(q).find(x=>!x.warn);
 if(invalid)throw Error(invalid.msg);
 $('saved').textContent='寫入中…';
 const same=async()=>{if(await (await getFile('Project/project.json')).text()!==original)throw Error('專案已由另一個視窗或程式修改。請先做作者備份，再重新開啟。')};
 await same();
 async function put(name,blob,hash){
   const check=await fetch(name);
   if(check.ok){
    if(await hash3(await check.blob())!==hash)throw Error('素材與磁碟內容不同，請重開或以新素材匯入。'+name);
    return
   }
   if(check.status!==404||!(await fetch(name,{method:'POST',body:blob})).ok)throw Error('素材寫入失敗 '+name)
 }
 for(const a of q.media?.assets||[]){
  const file=disk(a.id,a.ext),blob=bank3.get(a.hash);
  if(!blob)throw Error('素材遺失，請重新連結 '+a.name);
  await put(file,blob,a.hash)
 }
 await inlineImages(q,async s=>{
  if(!cleanRaster(s))throw Error('圖片格式錯誤');
  const ext=s.slice(11,s.indexOf(';')),b=new Blob([byte3(s)],{type:'image/'+ext});
  const hash=await hash3(b),file=disk('a_'+hash,ext);
  await put(file,b,hash);return file
 });
 await same();
 const json=JSON.stringify(q,null,2);
 if(!(await fetch('Project/project.json',{method:'POST',body:json})).ok)throw Error('寫入失敗，請確認資料夾可寫入且未鎖定');
 original=json;unsaved=changeNo!==rev;
 $('saved').textContent=unsaved?'另有未儲存修改':'已寫入 Project/project.json';
 if(pop.open)pop.close();say('已儲存到硬碟，重開遊戲即可讀取')
 }catch(e){$('saved').textContent='未寫入硬碟';alert(e.message)}finally{diskBusy=false}
}
addEventListener('beforeunload',e=>{if(unsaved||diskBusy||d3.dirty){e.preventDefault();e.returnValue=true}});
async function winPack(){
 if(diskBusy)return;
 if(check().some(x=>!x.warn))return inspect();
 if(unsaved){await saveProject();if(unsaved)return}
 const entries=[];
 async function include(file,name=file){entries.push([name,new Uint8Array(await (await getFile(file)).arrayBuffer())])}
 await include('player.exe','維納斯之夢.exe');await include('App/game.html');
 const text=await(await getFile('Project/project.json')).text();
 if(text!==original)throw Error('專案已變更，請重新開啟後再發布。');
 entries.push(['Project/project.json',text]);
 const q=JSON.parse(text);
 const paths=new Set(['sprites','atlas',...Object.keys(kit.pics.cast)].map(k=>'Assets/Art/'+k+'.png'));
 for(const a of q.media?.assets||[])paths.add(disk(a.id,a.ext));
 await inlineImages(q,async path=>{if(/^Assets\/Images\/a_[a-z0-9_-]+\.(png|jpeg|webp)$/i.test(path))paths.add(path);return path});
 for(const path of paths)await include(path);
 entries.push(['開始遊戲.txt','請完整解壓至可寫入的資料夾，再開啟「維納斯之夢.exe」。需要 Windows x64 與 Microsoft Edge 或 Chrome。Project 內 saves.json 儲存目前進度與手動存檔，meta_profile.json 保存圖鑑，run_snapshot_*.json 保存各時點。移機請整組備份。']);
 entries.push(['素材來源.txt',[
  ...(q.media?.assets||[]).map(a=>[a.name,a.author,a.source,a.license].join('　')),
  '維納斯之夢製作組 · 銅版畫場景由 ImageGen 依本作美術與設定製作，事件道具由程式繪製。',
  '環境音、指腹輕叩、移動與翻頁等音效由 Sound 生成，經剪輯及混音後內嵌於遊戲。'
 ].join('\r\n')]);
 for(const sub of ['Images','Audio','Video'])if(![...paths].some(x=>x.startsWith('Assets/'+sub+'/')))entries.push(['Assets/'+sub+'/','']);
 return zip3(entries)
}
