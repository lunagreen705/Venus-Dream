// Authoring the original story uses the same condition & effect language as local events.
function originalRules335(key){
 const [field,,kind,idx]=key.split(':');return patchDraft[kind][Number(idx)][field]
}
function editOriginal335(cmd,key){
 if(!['variant335','branch335','remove335'].includes(cmd))return false;
 mutate(()=>{
  const a=patchDraft;
  if(cmd==='variant335')a.variants.push({mode:'append',speaker:'',voice:'',text:'',when:[]});
  if(cmd==='branch335')a.branches.push({source:a.labels[0].source,choiceId:a.labels[0].choiceId,text:'',when:[],fx:[],jump:''});
  if(cmd==='remove335'){const [field,i]=key.split(':');a[field].splice(+i,1)}
  keepPatch()
 });return true
}
function patchForm(x){
 const saved=p.patches.find(a=>a.id===x.id);
 // Opening an old project in the editor must not mark it dirty.
 const a=patchDraft=structuredClone(saved||{id:x.id,title:'',speaker:'',text:'',voice:'',labels:[]});
 a.variants??=[];a.branches??=[];
 const dict=Object.fromEntries(x.choiceIds.map((id,i)=>[id,x.labels[i]]));
 for(const l of [...a.labels,...a.branches]){
  l.choiceId=choiceKey360(x.id,l);
  if(l.choiceId)l.source=dict[l.choiceId]
 }
 for(const [choiceId,source] of Object.entries(dict))if(!a.labels.some(l=>l.choiceId===choiceId))a.labels.push({choiceId,source,text:''});
 for(const l of [...a.labels,...a.branches]){l.when??=[];l.fx??=[];l.jump??=''}
 const targets=edition335.routes[x.id]||[];
 const jumps={'':'沿用原作',...Object.fromEntries(targets.map(k=>[k,k+' · '+(kit.catalog.find(n=>n.id===k)?.title||'戰鬥')]))};
 function group(kind,i,body){
  const k=kind+':'+i;
  return '<div class="stack">'+body+'<div>'+btn('remove335','刪除這一項',k,'danger')+'</div></div>'
 }
 function option(l,i,kind){
  const k=':orig:'+kind+':'+i,custom=kind==='branches';
  const body=(custom?select(l,'choiceId',dict,'繼承原作選項',()=>{l.source=dict[l.choiceId]}):'')+input(l,'text',custom?'新增的選項文字':'改寫選項','text',custom?'必填':l.source)+
   (targets.length?select(l,'jump',jumps,'直接跳轉（檢定與返回地圖不改道）'):'')+
   '<div><b>顯示條件</b>'+rules('when'+k)+'</div><div><b>附加結果</b>'+rules('fx'+k)+'</div>';
  if(custom)return group(kind,i,body);
  return '<details data-fold="orig'+i+'"><summary>'+esc(l.source)+(l.text||l.when.length||l.fx.length||l.jump?'　✎':'')+'</summary><div class="stack">'+body+'</div></details>'
 }
 const entries=a.variants.map((v,i)=>group('variants',i,
   '<b>條件版本 '+(i+1)+'</b>'+rules('when:orig:variants:'+i)+
   select(v,'mode',{append:'續寫在段尾',replace:'取代這個版本的正文'},'符合全部條件時')+
   input(v,'speaker','說話者','text','留白沿用')+input(v,'voice','內心獨白','text','留白沿用')+input(v,'text','條件正文','area'))).join('');
 const memories=edition335.mem.filter((m,i)=>m.node===x.id||x.id==='past'+(1+Math.floor(i/3)));
 const help=memories.length?'<details><summary>身世及記憶的觸發位置</summary>'+memories.map(m=>'<p><b>'+esc(m.name)+'</b>　'+esc(m.effect)+'<br>'+esc(m.node)+'　'+esc(m.echo)+'</p>').join('')+'</details>':'';
 return head('ORIGINAL　／　'+x.id,'原作劇情與分歧',btn('resetPatch','還原本段'))+
  '<div class="stack"><div class="note">右側列出條件選項。用「試玩」指定進度，查看實際出現的文字與選項。基本正文留白時保留原作各種情境。條件版本按順序套用。</div>'+
  '<div class="fields">'+input(a,'title','標題','text',x.title)+input(a,'speaker','說話者','text',x.speaker)+'</div>'+
  '<details open><summary>原作範例</summary><p style="white-space:pre-wrap">'+esc(x.text)+'</p>'+btn('copyOriginal','複製原文至編輯欄')+'</details>'+help+
  input(a,'text','基本正文（全情境）','body','留白沿用原作')+input(a,'voice','內心獨白','text',x.voice||'留白沿用原作')+
  '<h3>條件版本</h3>'+entries+btn('variant335','＋ 新增條件版本')+
  '<h3>原有選項</h3><div class="note">展開一列即可加條件和結果。檢定、時間、原有效果和取得物品的前提會保留。若所有選項都被改寫擋住，遊戲會顯示提示並恢復本幕原選項。</div>'+
  a.labels.map((l,i)=>option(l,i,'labels')).join('')+
  '<h3>新增分支</h3><div class="note">選擇一個原作選項作為基礎。遊戲須先符合原本的出現條件，才會加入新分支。西郊部分場景可改接其他段落。</div>'+
  a.branches.map((l,i)=>option(l,i,'branches')).join('')+(x.labels.length?btn('branch335','＋ 新增分支'):'')+'</div>'
}
function testFields335(){
 const loc=sim.node==='pause'?names2(p,'zones'):['lucien','lucien2'].includes(sim.node)?{temple:'大教堂',gate:'西城門 · 石橋下'}:null;
 return (loc?select(sim,'place',loc,'本幕所在地'):'')+select(sim,'guard',{0:'一般',1:'留意',2:'往後移椅子',3:'戒備'},'無名女子的戒心',null,true)+
 (['end','pennyReply','pennyBridge','pennyBell'].includes(sim.node)?select(sim,'finale',Object.fromEntries(['空座之邀','未完成的朝聖','醒來的人','反轉的注視'].map(t=>[t,t])),'終幕結果'):'')
}
