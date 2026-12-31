'use strict';
// Export only the original runtime's five static SVG fragments. No raster art,
// new asset IDs, title text, player saves, media bytes, room data or network.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const SOURCE='49ace02bb960a073a2d2e272d46f1bde84f2d94f0e4dd872bf80a76dbb170596';
const RAW={
 fire337:'8b5390923d91a38e8e82dbfb7e85ac5aa5d22bb882d68e6e8e2d50e955423d46',
 bowl337:'8d9089f1f993fce0205eb113b9c432efd8d97fe5fe34bcea84231cddc6baf922',
 spoon337:'753b4c7a84921788a3836429671103af06e93f9f48265d5459040a395282bb4d',
 cloth337:'753b4c7a84921788a3836429671103af06e93f9f48265d5459040a395282bb4d',
 salt337:'753b4c7a84921788a3836429671103af06e93f9f48265d5459040a395282bb4d'
};
const GLOW={fire337:'#965439',bowl337:'#eeae68',spoon337:'#be7848',cloth337:'#be7848',salt337:'#be7848'};
const COUNTS={fire337:1,bowl337:2,spoon337:2,cloth337:2,salt337:2};
const PREFIX='<svg class="embers337" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice"';
const ADD_ROOT='<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420"';
function standalone(svg){
 assert(svg.startsWith(PREFIX)&&svg.endsWith('</svg>'),'Unexpected original vector root');
 const tags=new Set(['svg','defs','radialGradient','linearGradient','stop','pattern','path','rect','circle','g','ellipse']);
 for(const match of svg.matchAll(/<\s*\/?\s*([A-Za-z][A-Za-z0-9]*)\b/g))assert(tags.has(match[1]),'Unexpected SVG element '+match[1]);
 assert(!/(?:<!|<\?|(?:xlink:)?href\s*=|\bon[a-zA-Z]+\s*=|\bstyle\s*=)/i.test(svg),'Non-static or external SVG reference');
 for(const match of svg.matchAll(/url\(([^)]*)\)/g))assert(['#hatch','#night','#firelight'].includes(match[1]),'Unknown SVG paint reference');
 return ADD_ROOT+svg.slice(4);
}
function extract(html){
 assert(html.startsWith('<section class="stage hearth337">'),'Runtime did not select hearth stage');
 const parts=html.match(/<svg[\s\S]*?<\/svg>/g);
 assert(parts?.length===1,'Expected exactly one original vector');
 return parts[0]; // intentionally omit existing DOM title/sceneInfo wrapper.
}
function safeSaveFiles(){
 return ['saves.json','meta_profile.json','run_snapshot_before.json',...Array.from({length:6},(_,i)=>'run_snapshot_'+(1+(i>>1))+'_'+(i%2?'dusk':'day')+'.json')];
}
async function generate(repo){
 const root=path.resolve(repo);
 const game=fs.readFileSync(path.join(root,'App/game.html'));
 const snapshot=fs.readFileSync(path.join(root,'App/venus.json'));
 const project=fs.readFileSync(path.join(root,'Project/project.json'));
 const hearth=fs.readFileSync(path.join(root,'Source/hearth337.js'));
 const css=fs.readFileSync(path.join(root,'Source/scene.css'));
 assert.equal(hash(hearth),SOURCE,'Original hearth implementation has changed; new review required');
 assert(game.toString('utf8').includes(hearth.toString('utf8')),'Built game does not carry this hearth source');
 assert(game.toString('utf8').includes(css.toString('utf8')),'Built game does not carry this scene CSS');
 const book=JSON.parse(snapshot.toString('utf8'));
 assert.equal(book.format,'venus-dream');assert.equal(book.schemaVersion,1);assert.equal(book.version,'3.7.5');
 assert.deepEqual(book.project,JSON.parse(project.toString('utf8').replace(/^\uFEFF/,'')),'Rebuild source project and snapshot together');
 assert.deepEqual(book.content.systems.fires337,Object.keys(RAW),'Unexpected original hearth node IDs');
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs'));
 virtual.clear();for(const f of safeSaveFiles())virtual.set('Project/'+f,'{}');
 const fetch0=global.fetch;
 global.fetch=async function(file,options){
  const name=String(file);
  if(name.startsWith('Project/')&&name!=='Project/project.json'){
   assert(safeSaveFiles().some(f=>name==='Project/'+f)&&virtual.has(name),'Unknown Project read refused');
  }
  return fetch0(file,options);
 };
 try{
  const g=await loadApp('game','vStart,getScene,choose,stage,hearth337,fires337,content360,bookData,set(x){s=x;home=false}');
  assert.deepEqual(g.content360,book.content,'Built game and snapshot content differ');
  assert.deepEqual(g.bookData,book.project,'Built game and snapshot project differ');
  assert.deepEqual(g.fires337,Object.keys(RAW));
  const rows=new Map();let prefixes=0,paths=0;
  function walk(s,depth){
   assert(depth<=12,'Unexpected route depth');prefixes++;
   const scene=g.getScene(structuredClone(s));
   if(g.fires337.includes(s.node)){
    g.set(structuredClone(s));
    const raw=extract(g.stage(scene));
    assert.equal(raw,extract(g.hearth337(scene,s.node)),'Direct original hearth function and actual stage differ');
    assert.equal(hash(raw),RAW[s.node],'Exact original vector differs at '+s.node);
    assert(raw.includes('stop-color="'+GLOW[s.node]+'"')&&raw.includes('fill="'+GLOW[s.node]+'"'),'Incorrect node-selected glow');
    const previous=rows.get(s.node);
    if(previous){assert.equal(previous.sourceSvg,raw,'State-dependent unreviewed vector variant');previous.prefixes++}
    else rows.set(s.node,{sceneId:s.node,sourceSvg:raw,sourceSvgSha256:hash(raw),standaloneSvgSha256:hash(standalone(raw)),glow:GLOW[s.node],prefixes:1});
   }
   if(s.node==='guild'){paths++;return}
   for(const choice of scene.choices){
    const input=structuredClone(s),c=g.getScene(input).choices.find(x=>x.choiceId===choice.choiceId);
    assert(c,'Choice not stable');
    let calls=0;const next=g.choose(input,c,()=>{calls++;return .65});
    assert.equal(calls,0,'Unexpected random prologue branch');
    walk(next,depth+1);
   }
  }
  const start=g.vStart();assert.equal(start.node,'fire337');walk(start,0);
  assert.equal(prefixes,6567);assert.equal(paths,4374);assert.equal(rows.size,5);
  for(const [id,count] of Object.entries(COUNTS))assert.equal(rows.get(id).prefixes,count);
  assert.deepEqual(g.bookData,book.project,'Runtime project mutated during isolated traversal');
  const cssRules=css.toString('utf8').split(/\r?\n/).filter(x=>x.startsWith('.story .stage.hearth337'));
  assert.equal(cssRules.length,3);
  return {
   format:'venus-g1-hearth-svg',schemaVersion:1,scope:'private-source-derived-static-hearth',
   source:{gameSha256:hash(game),snapshotSha256:hash(snapshot),projectSha256:hash(project),hearthSourceSha256:hash(hearth),sceneCssSha256:hash(css)},
   coverage:{prefixes,paths,hearthPrefixes:9,uniqueSourceVectors:3},
   normalization:{kind:'svg-root-namespace-width-height/v1',width:800,height:420,sourcePrefix:PREFIX,standaloneRoot:ADD_ROOT},
   rendering:{cssRules,whiteListedProcedure:'hearth337',nativeCover:true,domStageInfoImplemented:false,cssSepiaImplemented:false,insetShadowImplemented:false},
   scenes:Object.keys(RAW).map(id=>rows.get(id))
  };
 }finally{global.fetch=fetch0;virtual.clear()}
}
async function main(args){
 const opts={};
 while(args.length){const k=args.shift(),v=args.shift();assert(['--repo','--output'].includes(k)&&v&&!v.startsWith('--')&&!Object.hasOwn(opts,k),'Use --repo ROOT --output NEW_FILE');opts[k]=v}
 assert(opts['--repo']&&opts['--output'],'Explicit source checkout and new output required');
 const output=await generate(opts['--repo']);
 const bytes=JSON.stringify(output,null,2)+'\n';
 fs.writeFileSync(path.resolve(opts['--output']),bytes,{flag:'wx'});
 console.log(JSON.stringify({format:output.format,coverage:output.coverage,fixtureSha256:hash(bytes),source:output.source}));
}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error(e.stack||e);process.exitCode=1});
module.exports={generate,standalone};

