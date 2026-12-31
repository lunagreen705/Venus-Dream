inspect375(bookData);
// These ids are independent of captions, array positions and optional commands.
function sceneId375(a){
 if(a.fight)return null;
 if(a.cargo?.page)return 'p'+a.part+'.field.'+a.cargo.page;
 if(a.id==='final')return 'p4.final.'+a.final;
 let name=a.id;
 if(['work','village','feast'].includes(name))name+='.'+writing375.seasons[a.season];
 if(a.id==='tale')name+='.'+writing375.tales[a.tale]+(a.late?'.late':'.early');
 if(a.id==='report'&&a.work.inn&&!a.lodger)name+='.room';
 if(a.id==='trial')name+='.'+writing375.rounds[a.round];
 if(['crossing','crisis'].includes(a.id)){
  const road=['war','mediate'].includes(a.args.stance);
  name+=road?'.road':'.snow';
  if(a.id==='crossing')name+='.'+(road?['bridge','ward','gears']:['lamp','river','wax'])[a.day]
 }
 return 'p'+a.part+'.'+name
}
function arcScene(x){
 const sc=baseScene375(x),a=x.arc,id=sceneId375(a);
 if(!id)return sc;
 const def=nodes375.get(id);
 if(!def)throw Error('旅程缺少場景鍵 '+id);
 sc.journeyKey=id;
 const rows=bookData.journeyPatches?.rows.filter(row=>row.scene===id)||[];
 const common=rows.find(r=>!r.when.length);
 const branch=rows.find(r=>r.when.length&&r.when.every(c=>testCondition375(x,c)));
 const {fields,choices}=compose375([common,branch].filter(Boolean));
 sc.title=fields.title||sc.title;sc.speaker=fields.speaker||sc.speaker;
 sc.intro=fields.intro||'';
 sc.text=(sc.intro?sc.intro+'\n\n':'')+prose375(fields.text,sc.text);
 for(const c of sc.choices){
  let k=c.local375||c.key;
  if(/^tale\d$/.test(k))k='tale_'+writing375.tales[+k.at(-1)];
  if(/^proof\d$/.test(k))k='proof_'+writing375.evidence[+k.at(-1)];
  c.choiceId=id+'/'+k;
  if(def.mode==='trial')c.stamp375=hearingState375(a).stamp;
  const patch=choices[k];
  if(!patch)continue;
  if(patch.label)c.text=patch.label+(a.id==='work'?'　·　'+a.work[k]+' 季':'');
  if(patch.hint)c.hint=[c.hint,patch.hint].filter(Boolean).join('　');
  if(patch.reply)c.reply375=patch.reply
 }
 if(!a.cargo?.page)guide375(x,sc);
 return sc
}
// Only called by vStart's isolated journey test modes and the read-only editor reference build.
function sampleScene375(x,seed){
 const def=nodes375.get(seed.scene375),a=x.arc;
 if(!def||!a?.sample||def.part!==a.part)return x;
 a.id=def.node;
 a.season=def.season??(['kiln','doll'].includes(a.id)?2:['night','ledger','sea','call'].includes(a.id)?3:0);
 a.main=2;a.short=2;
 if(a.part===2)a.date=arcBook.seasons[a.season][0];
 if(def.mode==='tale'){a.tale=def.tale;a.late=def.late;a.main=a.late?0:1}
 if(def.node==='feast')a.main=0;
 if(def.node==='god'){a.work.cult=3;a.args.createdGod=a.args.religionFounded=true}
 if(def.id==='p3.report.room')a.work.inn=1;
 if(def.node==='apple')a.allies.push('ally_saved_aide');
 if(def.round!==undefined){
  a.round=def.round;
  if(a.round)a.note+='直接試此輪時，略過的輪次不加分。'
 }
 if(def.road!==undefined){
  a.args.stance=def.road?'mediate':'aid';a.day=def.day??3;
  a.corpses=a.id==='crisis'&&def.road?100:30;a.cover=a.id==='crisis'&&!def.road?0:3
 }
 if(def.mode==='field'){
  a.id=({2:'village',3:'prepare',4:'north'})[a.part];
  a.cargo.page=def.page
 }
 if(def.ending)a.final=def.ending;
 if(['choice','control','askReturn'].includes(a.id)){
  Object.assign(a.args,{stance:'mediate',colossus:true,cassius:true,acceptedCause:true,leftFateOpen:true,sheAgrees:true});
  a.stage=4
 }
 if(def.ending||a.id==='north')arcAnchor(x,def.part);
 return journal337(x)
}
function guide375(x,sc){
 const a=x.arc;
 if(a.id==='work'){
  for(const c of sc.choices)if(a.work[c.key]===2)
   c.hint+='　·　'+(c.key==='cult'?'本季成教，不能藉此扎根':'本季做滿三季，封倉後可留下')
 }
 if(a.id==='village'){
  const missed=[2*a.season,2*a.season+1].filter(i=>!a.quests[i]).map(i=>arcBook.tales[i][0]);
  const day=sc.choices.find(c=>c.key==='day');
  if(day&&a.main===1&&missed.length){
   const names=missed.map(t=>'〈'+t+'〉').join('、');
   day.hint+='　·　代班後將錯過'+names;
   day.warning375='這是本季最後一次主行動。代班後將錯過'+names+'。'
  }
  if(!a.main&&missed.length)sc.text+='\n\n未赴約　'+missed.join('、')+'。季末可讀便條。'
 }
 if(a.id==='prepare'){
  const left=hearing373.limit-(a.tasks||0);
  const c=sc.choices.find(v=>v.key==='trial');
  const owned=arcBook.exhibits.filter((_,k)=>a.exhibits[k]);
  sc.text+='\n\n手記已收錄　'+(owned.join('、')||'尚無證物')+'。';
  c.hint+='　·　三輪都採信才可翻盤，未翻盤仍能續行';
  c.hint+='　·　持有 '+a.exhibits.filter(Boolean).length+'／6　·　尚可奔走 '+left+' 次';
  const canFlip=hearingOutlook375(a).canFlip;
  const canCollect=sc.choices.some(o=>['prayer','lime','clay','box','marrow','order'].includes(o.key));
  c.hint+='　·　'+(canFlip?'以手中證物仍有翻盤機會':'以目前證物尚無法翻盤');
  if(canCollect)
   c.warning375='還有能取得的證物。入庭後不能回來補證。'+(canFlip?'':'以目前證物尚無法翻盤，但仍可留下證詞、續行。');
  else if(!canFlip)c.warning375='以手中證物已無法翻盤；入庭後無法回頭補證，但仍可留下證詞、續行。'
 }
 if(a.id==='trial'){
  const pass=sc.choices.find(c=>c.key==='pass');
  if(pass)pass.warning375=a.pair.length?'目前只選了一件。留白將放棄本輪，公信力不變。':'留白將放棄本輪，公信力不變。'
 }
 if(a.id==='crossing'){
  const rush=sc.choices.find(c=>c.key==='rush'),road=['war','mediate'].includes(a.args.stance);
  const risk=road?Math.min(100,a.corpses+35):Math.max(0,a.cover-1);
  rush.hint+='　·　'+(road?'新屍將達 '+risk+'%':'隱蔽將餘 '+risk+' 格');
  if(road?risk>=100:risk===0)rush.hint+='，立即陷入危機';
  if(a.day===1)sc.choices.find(c=>c.key==='safe').hint+='　·　疲憊 +1 · 人倫 +5'
 }
 if(a.id==='final')for(const c of sc.choices)c.warning375='回溯會替換自動存檔。圖鑑和手動存檔仍保留。'
}
