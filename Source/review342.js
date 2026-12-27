// Only the editor and the standalone production index carry the extended book notes.
async function reviewArt342(){
 const snapshot=clone(p),seed={mode:'gallery342',plan342,appendix343};
 show('美術總覽','<p>正在整理目前專案的圖像和演出…</p><div id="review342"></div>');
 const target=pop.querySelector('#review342');
 await authorPics343();
 const output=makeGame(snapshot,seed,await inline3(snapshot));
 if(!target?.isConnected)return;
 pop.className='playing';
 pop.innerHTML='<div class="bar"><h3>美術總覽　／　含後續章節</h3>'+btn('close','回編輯器 ×')+'</div><iframe title="美術總覽" sandbox="allow-scripts"></iframe>';
 openPreview335(pop.querySelector('iframe'),output)
}
