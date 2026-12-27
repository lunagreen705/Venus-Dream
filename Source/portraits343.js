// Stable identifiers survive project edits and changes of display order.
// Only chapter portraits are shipped in player builds.
const byRole343=new Map(chapter343.map(r=>[r[1],r]));
const bySkin343=new Map(chapter343.flatMap(([no,key,name,src,alts])=>(alts.length?alts:[['','']]).map(([label,suffix])=>['p'+no+suffix,{name,label,key}])));
const foes343={drill:['dummy338','p052'],ferry:['boat338','p053'],z2_bell:['patrol338','p054'],siege337:['guard338','p055'],red337:['mine338','p056']};
function battleLook343(id,look){
 const d=Object.hasOwn(foes343,id)&&foes343[id];
 // 055 的基礎造型保留在圖鑑。軍令現場使用上冊第 67 頁的先鋒營徽記。
 if(id==='siege337'&&look==='guard338')return look;
 return d&&d[0]===look?d[1]:look
}
// Do not put witnesses on stage when the dialogue only mentions them.
function company343(id,old,flags={}){
 if(id==='drill'||id==='ferry')return old.map(k=>k===id?foes343[k][1]:k);
 if(id==='pennyBridge')return [...old,'goblin','p012wait'];
 if(id==='pennyReply')return [...old,flags.pennyFile?'p012form':flags.pennyPaid&&!flags.pennyKitchen?'p012pliers':'p012wait'];
 const fixed={deliver:'p012',refuge:'p012wait',kitchen:'p014',courier:'p015',pennyTell:'p012form',pennyWrite:'p012form',pennyBell:'p012bell'};
 let code=Object.hasOwn(fixed,id)?fixed[id]:null;
 if(id?.startsWith('case_')&&byRole343.has(id)&&id!=='case_giant')code='p'+byRole343.get(id)[0];
 if(!code)return old;
 return id==='case_blood'?[...old,'p048',code]:[...old,code]
}
function name343(k){return bySkin343.get(k)?.name||''}
function artSpan343(code,crest=''){
 if(!/^p\d{3}[a-z]*$/.test(code))return '';
 return '<span class="pixel actor342" data-portrait343="'+code+'" '+(crest?'data-crest="'+esc(crest)+'" ':'')+'style="background-image:var(--look-'+code+');background-size:contain;background-position:center bottom;background-repeat:no-repeat" aria-hidden="true"></span>'
}
function stageArt343(sc,s){
 if(s.node==='battle'&&sc.alias&&!sc.portrait){
  const id=cueKey(s).slice(7),look=battleLook343(id,sc.guestBase);
  if(look!==sc.guestBase)return {...sc,guestBase:look,crest343:sc.guestBase};
 }
 if(sc.alias||sc.extra||sc.artwork||s.node.startsWith('ink:'))return sc;
 const cast=company343(s.node,sc.cast,s.flags);
 return cast===sc.cast?sc:{...sc,cast}
}
function assign343(a,row){
 const [no,k,name,ref,alts]=row,prev=a.pic;
 a.pic='portrait:p'+no;a.state='立繪';a.todo=false;a.filter='可觀賞';
 a.variants=alts.map(([label,suffix])=>[label,'portrait:p'+no+suffix]);
 if(no==='055')a.desc='先鋒營以紅蠟劃去空白盾。基礎立繪供造型參考，交鋒採正式徽記，人物盾面差分待製。';
 if(prev&&a.group==='交鋒'){
  a.variants=[['人物立繪',a.pic],[prev.startsWith('look:')&&Object.hasOwn(crestNames338,prev.slice(5))?'交鋒徽記':'專案造型',prev]];
 }
 return a
}
