function vReady(show){
 return show?.enabled===true&&['人物初遇','重大事件','章節高潮'].includes(show.kind)&&Array.isArray(show.shots)&&show.shots.length>0&&show.shots.length<=48&&show.shots.every(c=>c&&Object.hasOwn(vCams,c.cam))
}
function vEligible(key,x){
 const q=bookData.theatre?.[key];
 if(!vReady(q)||!x||x.theatreSeen?.[key]||restoringIntro||prefs.quiet||prefs.noTheatre||reelOpen)return false;
 if(key==='orig:vera'&&(x.place!=='inn'||x.flags?.veraMet))return false;
 return !['orig:hub','orig:end','orig:dream1','orig:dream2'].includes(key)&&!key.startsWith('battle:')
}
function vShow(key,after,preview=false){
 const seq=bookData.theatre?.[key];if(reelOpen||!vReady(seq))return false;
 const who=s;
 reelOpen=true;syncBed();mediaMixer.stop();
 const done=reason=>{
  releaseOverlay337=null;reelOpen=false;syncBed();
  if(reason==='error')notify('未能載入演出，已返回原畫面。');
  if(!preview&&s===who&&cueKey(s)===key){
   if(reason!=='error'){s.theatreSeen={...(s.theatreSeen||{}),[key]:true};if(!save())notify('無法記住觀賞紀錄。')}
   if(reason==='end'&&key==='orig:vera'){
    const host=app.querySelector('.narrative'),line=seq.shots.at(-1)?.text;
    if(host&&line){
     const notes=document.createElement('details'),summary=document.createElement('summary'),quote=document.createElement('p');
     summary.textContent='回看原文';summary.style.cursor='pointer';quote.textContent='「'+line+'」';
     notes.append(summary,...Array.from(host.childNodes));host.replaceChildren(quote,notes)
    }
   }
   focusScene()
  }
  after?.()
 };
 try{const dlg=vPlayer(seq,theatrePics,{done,muted:muted3,preview,reduced:prefs.quiet});releaseOverlay337=()=>dlg?.stop337?.();return true}
 catch(error){console.warn(error);done('error');return true}
}
function vShortcut(){
 const q=bookData.theatre?.['orig:vera'];
 return vReady(q)?'<button class="choice" data-action="theatre"><span class="num">◆</span><span class="ct">幻象劇場<small class="check">薇拉　／　'+esc(q.title)+'　·　單獨試映</small></span></button>':''
}
