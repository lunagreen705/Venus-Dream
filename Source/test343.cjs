'use strict';
const fs=require('node:fs'),{assert,loadApp}=require('./test335.cjs');
const cards=require('../Content/characters/portraits.json'),plan=require('../Content/author/art.json'),later=cards.filter(r=>!r[1]);
async function test(){
 const e=await loadApp('editor','kit,p,authorPics343,makeGame,inline3,scenes3,builtins3,winPack,plan342,appendix343');
 const g=await loadApp('game','bookData,base,getScene,collect342,tiny342,company343,stageArt343,battleLook343,view(s1){s=s1;home=false;return stage(getScene(s))}');
 const original=JSON.stringify(g.bookData),a=g.collect342(g.bookData,plan,later);
 assert.equal(cards.length,142);assert.equal(later.length,97);
 assert.equal(Object.keys(e.kit.extended343).length,0);
 await e.authorPics343();
 const sources=await e.inline3(e.p);
 const player=fs.readFileSync('../App/game.html','utf8'),web=e.makeGame(e.p,null,sources),review=e.makeGame(e.p,{mode:'gallery342',plan342:plan,appendix343:later},sources);
 const pack=Buffer.from(await(await e.winPack()).arrayBuffer());
 const embedded=src=>new Set([...src.matchAll(/--look-(p[0-9a-z]+):url\(data:image\/png;base64,/g)].map(m=>m[1]));
 const used=require('../Content/story/journey.json').art;const chapter=embedded(web),full=embedded(review);
 const images=new Set(),codes=new Set();
 for(const [i,[no,key,name,ref,opts]] of cards.entries()){
  const row=a.tabs.cast[11+i];
  assert.equal(no,String(12+i).padStart(3,0));
  assert.equal(row.no,no);assert.equal(row.name,name);assert.equal(row.source,ref);
  assert.equal(row.pic,'portrait:p'+no);assert(!row.todo);
  for(const [,suffix]of opts.length?opts:[['','']]){
   const id='p'+no+suffix,path='Assets/Art/'+id+'.png',v='--look-'+id+':url(';
   const bytes=fs.readFileSync('../'+path);assert.equal(bytes.readUInt32BE(16),288);assert.equal(bytes.readUInt32BE(20),288);
   codes.add(id);images.add(bytes.toString('base64'));
   assert(g.tiny342('portrait:'+id).includes('var(--look-'+id+')'));
   assert(full.has(id));
   const shipped=!!key||used.includes(id);assert.equal(chapter.has(id),shipped);assert.equal(player.includes(v+path),shipped);
   assert.equal(pack.includes(Buffer.from(path)),shipped);
   assert.equal((key?e.kit.pics.cast:e.kit.extended343)[id].split(',')[1],bytes.toString('base64'));
   if(key)assert(e.builtins3().some(r=>r.code===id&&r.name.includes(name)));
   if(suffix)assert(row.variants.some(x=>x[1]==='portrait:'+id));
  }
 }
 assert.equal(codes.size,150);assert.equal(images.size,150);
 assert.equal(Object.keys(e.kit.extended343).length,101);
 assert.deepEqual(a.tabs.craft.filter(x=>x.group==='跨部差分'&&x.pic).map(x=>x.pic),['portrait:p067wax','portrait:p065']);
 assert(a.tabs.cast.slice(51,56).every(r=>r.variants.some(x=>x[0]==='交鋒徽記')));
 const check=(node,expected,flags={})=>{
  const s=g.base();s.node=node;Object.assign(s.flags,{registered:true},flags);
  const html=g.view(s);
  assert.deepEqual(Array.from(html.matchAll(/data-portrait343="([^"]+)"/g),x=>x[1]),expected,node);
  assert(!html.includes('undefined')&&!html.includes('NaN'));
 };
 for(const [id,out] of Object.entries({deliver:['p012'],kitchen:['p014'],courier:['p015'],pennyDesk:[],pennyTell:['p012form'],pennyWrite:['p012form'],pennyBridge:['p012wait'],pennyBell:['p012bell'],drill:['p052'],ferry:['p053'],vowEcho336:[],palm336:[],boat336:[],refuge:['p012wait']}))check(id,out);
 check('pennyReply',['p012form'],{pennyFile:true});
 check('pennyReply',['p012pliers'],{pennyPaid:true});
 for(const flag of ['pennyKitchen','pennyPen'])check('pennyReply',['p012wait'],{[flag]:true});
 for(const [no,id] of cards.filter(x=>x[1].startsWith('case_')))check(id,id==='case_giant'?[]:id==='case_blood'?['p048','p035']:['p'+no]);
 for(const [i,f] of g.bookData.foes.filter(f=>f.id!=='bell').entries()){
  const x=g.stageArt343({alias:f.name,guestBase:f.look},{node:'battle',battle:{kind:'duel_'+f.id}});
  if(f.id==='siege337')assert.equal(x.guestBase,'guard338');else{assert.equal(x.guestBase,'p0'+(52+i));assert.equal(x.crest343,f.look)}
  assert.equal(g.battleLook343(f.id,'clerk'),'clerk')
 }
 assert.equal(JSON.stringify(g.bookData),original);
 console.log('PASS 142 character entries, 150 unique PNGs, chapter/author split, 13 neighborhood scenes, penny poses, encounters, editor, HTML and Windows package');
}
test().catch(err=>{console.error(String(err).slice(0,350),String(err.stack).slice(-360));process.exitCode=1});
