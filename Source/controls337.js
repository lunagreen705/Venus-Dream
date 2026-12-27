function rulesPanel337(){
 const q=p.rules337||edition335.rules337;
 const field=(k,id,label)=>'<label>'+esc(label)+'<input type="number" data-key337="'+esc(k)+'" data-name337="'+esc(id)+'" min="'+(k==='dc'?1:0)+'" max="'+(k==='dc'?40:100)+'" value="'+Number(q[k][id])+'"></label>';
 const group=(key,labels)=>'<div class="grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px">'+Object.entries(labels).map(([id,n])=>field(key,id,n)).join('')+'</div>';
 show('第一章規則 · 下冊 v6','<p>變更後按套用，再儲存專案。初始值影響新旅程，門檻可用原作試玩確認。</p><h3>六項起始值</h3>'+group('base',V.hidden)+'<h3>人格與事件門檻</h3>'+group('gates',{power:'政治 · 權力',boundary:'人倫 · 界線',detached:'人際上限 · 疏離',connection:'人際 · 牽掛',hunger:'慾望 · 追尋',faith:'信仰 · 虔信',merchant:'慾望 · 畫商',loft:'信仰 · 兩只杯子'})+'<h3>原作非戰鬥檢定 · 2d6</h3>'+group('dc',{orders:'停兵',cordon:'撤弓',merchant:'畫背',road:'足跡',altar:'祭壇交涉',anger:'洞悉'})+'<p>船夫、巡守及戰中交涉請在「敵人」修改交涉 DC。原作與自訂事件使用同一套破勢規則。敘事巡禮的生命、傷害、頭目破勢與開場奧義按下冊第 51 頁縮放。</p>'+btn('apply337','套用第一章規則','','gold'))
}
function saveRules337(){
 const q=structuredClone(p.rules337||edition335.rules337);
 for(const item of pop.querySelectorAll('[data-key337]')){
  const key=item.dataset.key337,n=item.valueAsNumber;
  if(!Number.isInteger(n)||n<Number(item.min)||n>Number(item.max)){item.focus();return err('請依欄位上限和下限填寫整數。')}
  q[key][item.dataset.name337]=n
 }
 pop.close();mutate(()=>{p.rules337=q});say('第一章規則已套用。儲存專案後生效。')
}
