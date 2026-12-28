'use strict';
const fs=require('node:fs'),path=require('node:path');
const {portable360}=require('./portable360.js');
const root=path.resolve(__dirname,'../Content');
const json=name=>JSON.parse(fs.readFileSync(path.join(root,name+'.json'),'utf8'));
function loadContent(){
 const manifest=json('manifest');
 const collect=group=>Object.fromEntries(Object.entries(manifest[group]).map(([k,name])=>[k,json(name)]));
 const content=collect('content'),presentation=collect('presentation');
 const catalog=validate(content);
 // The adapter looks up short scene fragments by their permanent key.
 for(const file of fs.readdirSync(__dirname).filter(f=>f.endsWith('.js'))){
  const script=fs.readFileSync(path.join(__dirname,file),'utf8');
  for(const [,section,key] of script.matchAll(/\blines360\.(\w+)\.([\p{L}\p{N}_]+)/gu)){
   if(typeof content.dialogue[section]?.[key]!=='string')throw Error(file+' 找不到台詞 '+section+'.'+key)
  }
 }
 const edition={...content.edition,
  add:content.edition.add.map(id=>catalog.find(r=>r.id===id)),
  labels:Object.fromEntries(catalog.map(r=>[r.id,r.labels])),
  choiceIds:Object.fromEntries(catalog.map(r=>[r.id,r.choiceIds]))
 };
 const author=collect('author'),j=content.journey;
 j.routes=author.canon.endings.map(({id,name,tag,companions})=>{
  if(!j.epilogues[id])throw Error('缺少終局 '+id);
  if(Object.keys(companions).length!==5||!['ELN','PHL','VER','LUC','LOI'].every(k=>companions[k]))throw Error('旅伴去向缺漏 '+id);
  if(tag&&!j.continuity.seeds[tag]?.crises?.length)throw Error('缺少終局繼承 '+id);
  return {id,name:name.split('. ')[1].split('(')[0],tag,companions}
 });
 j.bosses=author.canon.bosses.map(({name,hp,poise})=>({name:name.split('（')[0],hp,poise}));
 return {content,presentation,catalog,edition,author}
}
function validate(data){
 const {scenes,systems}=data;
 const ids=new Set(),keys=new Set(),catalog=[];
 const check=(test,msg)=>{if(!test)throw Error('Content / '+msg)};
 const field=data.relics;
 check(field.goods.length===8&&field.relics.length===7,'八禁品及七學派奇物');
 const items=[...field.goods,...field.relics];
 check(new Set(items.map(o=>o.id)).size===15&&items.every(o=>/^[a-z][a-z_]+$/.test(o.id)&&o.name&&o.effect&&o.source&&[1,2,3,4].includes(o.part)),'旅程物品欄');
 const keys372='bm_suture_pill bm_acid_ink bm_quicklime bm_memory_wine bm_clay_shard bm_shadow_coin bm_silver_patch bm_fake_wax prism inkstone lantern needles tube pendulum lens'.split(' ');
 check(keys372.every((key,i)=>(i<8?field.goods:field.relics).some(row=>row.id===key)),'旅程物品代碼對應');
 check('red violet cold grey black'.split(' ').every(key=>field.seals.some(row=>row[0]===key&&row[1]&&row[2])),'封蠟代碼對應');
 check(field.goods.every(o=>o.id==='bm_shadow_coin'?o.price===null:Number.isInteger(o.price)&&o.price>0),'禁品定價');
 check(field.seals.length===5&&new Set(field.seals.map(r=>r[0])).size===5,'封蠟辨識');
 const j=data.journey,spec=data.journeyWriting;
 check(spec.schema===1&&new Set(spec.nodes.map(n=>n.id)).size===spec.nodes.length,'旅程鍵重複');
 for(const row of spec.nodes){
  check(['story','tale','field','trial','final'].includes(row.mode)&&[2,3,4].includes(row.part),'旅程類型 '+row.id);
  check(row.id.startsWith('p'+row.part+'.'+row.node)&&typeof row.trigger==='string'&&row.trigger&&row.name,'旅程節點 '+row.id);
  check(new Set(row.choices).size===row.choices.length&&row.choices.every(k=>/^[a-zA-Z][a-zA-Z0-9_]*$/.test(k)),'旅程選項 '+row.id)
 }
 for(const [keys,size] of [[spec.seasons,4],[spec.tales,8],[spec.rounds,3],[spec.evidence,6]])check(keys.length===size&&new Set(keys).size===size,'旅程索引');
 check(data.systems.proofs.every(([key,name])=>spec.conditions.link[1][key]===name)&&spec.rounds.every(k=>spec.conditions.ruling[1][k]),'手記條件索引');
 check(spec.board.length===3&&spec.board.every((r,i)=>j.trials[i][1].includes(r.term))&&spec.evidenceTerms.length===6&&spec.evidenceTerms.every((k,i)=>j.exhibits[i].includes(k)),'跨頁對照詞');
 check(j.seasons.length===4&&j.tales.length===8&&j.tales.every(r=>r.length===8),'四季地方故事');
 check(j.continuity.late.length===j.tales.length&&j.continuity.late.every(Boolean),'四季遲到演出');
 check(['ledger','cache','barter','night','collector','coinPass'].every(k=>j.continuity.tax[k]),'清冊結算');
 check(j.trials.length===3&&j.trials.every(r=>r[2].length===2&&r[2].every(k=>j.exhibits[k])),'公審證物');
 check(j.exhibits.length===6&&new Set(j.exhibits).size===6&&j.trials.every((r,i)=>r[2][0]===2*i&&r[2][1]===2*i+1&&r[3]===[3,3,4][i]),'三輪採證與分數');
 check(j.hearing.initial===-4&&j.hearing.threshold===4&&j.hearing.limit===3&&j.letter734.dc===8,'公審與護心鏡門檻');
 check('prayerKept bellWall page name prayer lime clay order box writ neighbor night coinPass marrow legacy sample'.split(' ').every(k=>j.hearing.sources[k]),'證物來源缺漏');
 check(new Set(j.art).size===j.art.length&&Object.keys(j.backgrounds).every(k=>j.art.includes('bg_'+k)),'場景資產');
 for(const key of j.art)check(/^(?:p\d{3}[a-z]*|bg_[a-z0-9_]+)$/.test(key)&&fs.existsSync(path.resolve(root,'../Assets/Art',key+'.png')),'缺少圖片 '+key);
 const contexts=new Set(['place','places','hours','situations','short','rain','headlines','hasPrayer335','patrol','trusted','final','siegeTrial','witness','siteArt','canTrade','canDream']);
 const operators=new Set(['!','===','<','>','>=','<=','+','-','includes','%','&&','||']);
 function expression(v,loc){
  if(!v||typeof v!=='object')return;
  for(const [k,a] of Object.entries(v)){
   if(k.startsWith('$')){
    check(Object.keys(v).length===1,loc+' 混用表達式與欄位');
    switch(k){
     case '$get':check(typeof a==='string'&&/^[\w.]+$/.test(a),loc+' 無效路徑');break;
     case '$context':check(contexts.has(a)||/^(voice|licensed|site|window|gate)\.\w+$/.test(a),loc+' 未定義查詢 '+a);break;
     case '$op':check(Array.isArray(a)&&operators.has(a[0])&&a.length===(a[0]==='!'?2:3),loc+' 無效運算 '+a);break;
     case '$index':case '$if':check(Array.isArray(a)&&a.length===(k==='$if'?3:2),loc+' 無效 '+k);break;
     case '$spread':break;
     default:throw Error(loc+' 未支援 '+k)
    }
   }
   expression(a,loc+'.'+k)
  }
 }
 for(const row of scenes){
  check(typeof row.id==='string'&&row.id&&!ids.has(row.id),'場景重複或缺少編號 '+row.id);
  ids.add(row.id);
  check(['main','city','extra','thread','work'].includes(row.kind)&&Array.isArray(row.choices),row.id+' 場景格式');
  expression(row,row.id)
 }
 function target(v,loc){
  if(v?.$if){target(v.$if[1],loc);target(v.$if[2],loc);return}
  check(ids.has(v),loc+' 無效目的地 '+v)
 }
 function register(id,key){
  check(typeof key==='string'&&key.startsWith(id+'.')&&!keys.has(key),id+' 選項編號缺漏或重複 '+key);
  keys.add(key)
 }
 for(const {id,choices,editor,...fields} of scenes){
  for(const c of choices){
   register(id,c.choiceId);
   if(c.provide){check(['district','witness'].includes(c.provide),id+' 選項來源');continue}
   check(c.text!==undefined,id+' 選項文字');
   if(c.stage)check(['color','party','goods','interlude','epilogue','siege'].includes(c.stage),id+' 選項階段');
   target(c.to,c.choiceId);
   if(c.roll)for(const k of ['success','fail','partial'])if(c.roll[k]!=null)target(c.roll[k],c.choiceId)
  }
  if(!editor)continue;
  const item={id};
  for(const k of ['title','speaker','text','art','voice','cast'])item[k]=editor[k]??fields[k]??'';
  const options=editor.options.map(o=>{
   if(typeof o==='string')return choices.find(c=>c.choiceId===o);
   register(id,o.choiceId);return o
  });
  check(options.every(o=>typeof o?.text==='string'),id+' 編輯器選項不存在');
  item.labels=options.map(o=>o.text);item.choiceIds=options.map(o=>o.choiceId);
  catalog.push(item)
 }
 for(const id of data.edition.add)check(catalog.some(row=>row.id===id),id+' 編輯器幕次');
 for(const group of Object.values(data.world.district.routes))for(const c of group){
  if(c.note)continue;
  register('hub',c.choiceId);
  check(ids.has(c.to)||['drill','ferry'].includes(c.to),c.choiceId+' 地圖目的地')
 }
 for(const [id,list] of Object.entries(data.variants.scenes))for(const rule of list){
  check(ids.has(id)||id.startsWith('ink:'),id+' 變體場景');
  if(rule.choice){
   check(keys.has(rule.choice),rule.choice+' 變體選項');
   const labels=rule.labelId?.$if?.slice(1)||[rule.labelId];
   for(const label of labels)check(catalog.find(r=>r.id===id)?.choiceIds.includes(label),id+' 變體標籤 '+label)
  }
  for(const k of rule.append||[])check(data.chapter.choices[k],id+' 補充台詞 '+k);
  for(const c of rule.offer||[]){
   register(id,c.choiceId);target(c.to,c.choiceId);
   check(data.chapter.choices[c.line],id+' 選項台詞 '+c.line)
  }
 }
 for(const step of data.effects.onScene)if(step.redirect)target(step.redirect,'劇情後果');
 for(const {bond} of data.effects.relationships)if(bond?.line)check(data.dialogue.record[bond.line],'關係記錄 '+bond.line);
 target(systems.entry,'遊戲起點');
 target(systems.initial.node,'初始場景');
 for(const k of ['systems','world','actors','variants','effects'])expression(data[k],k);
 for(const k of ['normal','advantage','keep','sides','step'])check(Number.isSafeInteger(systems.checks[k])&&systems.checks[k]>0,'檢定參數 '+k);
 check(systems.checks.keep<=Math.min(systems.checks.normal,systems.checks.advantage),'檢定保留顆數');
 return catalog
}
module.exports={loadContent,validate,portable360};
