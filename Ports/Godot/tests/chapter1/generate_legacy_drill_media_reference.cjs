'use strict';
// Actual authorized original source rendering and source state replay for
// the next explicitly reviewed default-only runtime scope. No author source
// snapshot, prose, full state or raw assets in JSON output.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v);
const digest=v=>sha(canon(JSON.parse(JSON.stringify(v))));
const spriteIndex={hero:0,elin:1,philo:2,vera:3,lucien:4,clerk:5,goblin:6,merchant:7};
const atlas={inn:[0,0],guild:[1,0],chapel:[0,1],dream:[1,1]};
const beds={home:'room',gate:'air',town:'street',bridge:'river',library:'book',yard:'yard',market:'street',mine:'mine',canal:'canal'};
const existingBeds=['room','air','street','river','book','yard'];
async function generate(repo,outdir,inputs){
 const root=path.resolve(repo),read=x=>fs.readFileSync(path.join(root,x)),book=JSON.parse(read('App/venus.json')),manifest=book.presentation.mediaManifest,entries=new Map(manifest.assets.map(x=>[x.id,x]));
 const gamePin=sha(read('App/game.html')),snapshotPin=sha(read('App/venus.json'));
 const {loadApp,virtual}=require(path.join(root,'Source/test335.cjs')),{api}=require(path.join(root,'Source/test372.cjs')),{safeSaveFiles,stateProjection}=require(path.join(root,'Source/exportParity.cjs'));
 virtual.clear();const allowed=safeSaveFiles().map(x=>'Project/'+x);for(const x of allowed)virtual.set(x,'{}');
 const original=global.fetch;global.fetch=async(file,opts)=>{const n=String(file);if(n.startsWith('Project/')&&n!=='Project/project.json')assert(allowed.includes(n)&&virtual.has(n));return original(file,opts)};
 try{
  const g=await loadApp('game',api+',bookData,transact,allowed,link337,stageArt343,drawSprite,trialSprite');
  assert.deepEqual(g.content360,book.content);assert.deepEqual(g.bookData,book.project);
  let s=g.vStart();const assets={},vectors={},chapterFrames={},journeyFrames={},contexts={},unsupported={},cases=[],inputPins={},procedural={};
  function asset(id,kind){
   if(!id)return true;const a=entries.get(id);
   if(!a||a.usage!=='runtime-existing'||a.privatePlayerEligible!==true||a.kind!==kind||a.formalApproval!=='not-recorded'||a.rightsStatus!=='needs-review')return false;
   assert.equal(a.path,'Assets/Art/'+id+'.png');const raw=read(a.path);assert.equal(raw.length,a.bytes);assert.equal(sha(raw),a.sha256);assert.equal(crypto.createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex'),a.gitBlobSha1);
   assets[id]={id,path:a.path,kind,sha256:a.sha256,gitBlobSha1:a.gitBlobSha1,bytes:a.bytes};return true;
  }
  function vector(raw){
   const h=sha(raw),view=raw.match(/\bviewBox="([^"]+)"/);if(!view)return {sourceMarkupSha256:h,portable:false};
   const fields=view[1].trim().split(/\s+/).map(Number);if(fields.length!==4||!fields.every(Number.isFinite)||fields[2]<=0||fields[3]<=0)return {sourceMarkupSha256:h,portable:false};
   const opening=raw.match(/^<svg\b[^>]*>/)?.[0];if(!opening)return {sourceMarkupSha256:h,portable:false};
   const extra=(/\bxmlns=/.test(opening)?'':' xmlns="http://www.w3.org/2000/svg"')+(/\bwidth="/.test(opening)?'':' width="'+fields[2]+'"')+(/\bheight="/.test(opening)?'':' height="'+fields[3]+'"');
   const portable=raw.replace(opening,opening.slice(0,-1)+extra+'>');
   const id='svg_'+h,filename=id+'.svg',spec={id,sourceMarkupSha256:h,portableSha256:sha(portable),viewBox:fields,role:raw.includes('class="embers337"')?'hearth':raw.includes('data-prop=')?'source-prop':'source-svg'};
   if(!vectors[id]){vectors[id]={...spec,filename};fs.writeFileSync(path.join(outdir,'vectors',filename),portable,{flag:'wx'});}else assert.equal(vectors[id].portableSha256,spec.portableSha256);
   return {...spec,portable:true};
  }
  function take(sel,rolls=null){
   const old=s;
   if(sel.kind==='visit'){s=g.visitPlace(s,sel.placeId);assert.notEqual(s,old);return 0}
   if(sel.kind==='source-link'){s=g.link337(s,sel.id);assert.notEqual(s,old);return 0}
   if(sel.kind==='transact'){assert(!g.allowed(s,sel.op,sel.itemId));s=g.transact(s,sel.op,sel.itemId);assert.notEqual(s,old);return 0}
   if(sel.kind==='battle'){
    let n=0;const next=g.battle(s,sel.commandId,()=>{n++;return .42});assert.notEqual(next,s);assert.equal(n,0);s=next;return n;
   }
   const choices=g.getScene(s).choices;
   if(sel.kind==='dynamic'){
    assert(sel.key===null);const matches=choices.filter(x=>(x.key??null)===sel.key&&x.to===sel.to);const c=matches[sel.occurrence];assert(c&&!c.disabled&&!c.choiceId);let n=0;const next=g.choose(s,c,()=>{n++;return .42});assert.notEqual(next,s);assert.equal(n,0);s=next;return n;
   }
   if(sel.kind==='encounter-key'){assert(s.arc.fight);assert.equal(s.arc.fight.n,sel.encounterId);assert.equal(s.arc.fight.turn,sel.turn)}
   assert(['choice','encounter-key'].includes(sel.kind),'Unreviewed source selector '+sel.kind);
   const c=choices.find(x=>sel.kind==='encounter-key'?x.key===sel.key:x.choiceId===sel.choiceId);assert(c&&!c.disabled,sel.choiceId??sel.key);
   if('stamp375'in sel)assert.deepEqual(c.stamp375,sel.stamp375);
   let n=0;s=g.choose(s,c,()=>{if(rolls!==null)assert(n<rolls.length);return rolls===null?(n++,.93):rolls[n++]});
   assert.notEqual(s,old);if(rolls!==null)assert.equal(n,rolls.length);return n;
  }
  function cueKey(){return s.node==='battle'?'battle:'+String(s.battle?.kind||'bell').replace(/^duel_/,''):s.node.startsWith('ink:')?s.node:'orig:'+s.node}
  function context(phase,pin,hasStage,classes,override){
   const key=cueKey(),cue=book.project.media.cues[key]||{};let naturalBed='';
   const site=Object.keys(beds).find(k=>classes.includes(k))||'';
   if(!s.arc&&!cue.tracks?.amb?.id&&!cue.background&&!cue.cg){
    if(s.node==='hub')naturalBed=Object.hasOwn(beds,s.place)?beds[s.place]:'street';
    else if(hasStage&&!override)naturalBed=beds[site]||'';
   }
   const row={phase,node:s.node,stateSha256:pin,cueKey:key,sourceStagePresent:hasStage,sourceStageClasses:classes,sourceStageSite:site,hasArtOverride:override,naturalBed,naturalBedEligible:!naturalBed||existingBeds.includes(naturalBed),originalBgmId:cue.tracks?.bgm?.id||'',sourceFilmId:cue.film||'',sourceGalleryOnly:!!cue.galleryOnly};
   if(contexts[pin])assert.deepEqual(contexts[pin],row);else contexts[pin]=row;
  }
  function mark(row,reason){row.unported.push(reason);unsupported[reason]=(unsupported[reason]||0)+1}
  function chapter(phase){
   const pin=digest(phase==='prologue'?stateProjection(s):s),before=digest(s),renderState=structuredClone(s),html=g.view(renderState),sc=g.getScene(renderState);
   assert.equal(digest(s),before,'Original replay state changed while rendering independent source view');assert.equal(renderState.node,s.node);
   const sections=Array.from(html.matchAll(/<section class="stage(?: [^"]*)?"[^>]*>[\s\S]*?<\/section>/g),m=>m[0]);assert(sections.length<=1);
   const row={phase,node:s.node,stateSha256:pin,runtimeArt:sc.art??'',sourceStagePresent:sections.length===1,background:null,portraits:[],vectors:[],unported:[],sourceCueKey:cueKey()};
   if(!sections.length){mark(row,s.node==='hub'?'source-city-map-not-a-story-stage':'source-no-story-stage');context(phase,pin,false,[],false)}
   else{
    const markup=sections[0],classes=markup.match(/^<section class="([^"]+)"/)[1].split(' ');row.stageClasses=classes;row.sourceStageMarkupSha256=sha(markup);
    const custom=/<div class="art"[^>]*style=.*?background-image/.test(markup);context(phase,pin,true,classes,custom);
    if(classes.includes('hearth337')){
     row.vectors=Array.from(markup.matchAll(/<svg\b[\s\S]*?<\/svg>/g),m=>vector(m[0]));assert(row.vectors.length===1&&row.vectors[0].role==='hearth');
    }else{
     if(custom)mark(row,'explicit-source-artwork');
     else if(Object.hasOwn(book.content.journey.backgrounds,sc.art)){
      const id=manifest.references.backgrounds[sc.art];assert.equal(id,'bg_'+sc.art);
      if(asset(id,'background'))row.background={id,grid:[1,1],cell:[0,0],stretch:'cover'};else mark(row,'non-existing-or-candidate-background:'+id);
     }else if(Object.hasOwn(atlas,sc.art)){
      assert(asset('atlas','atlas'));row.background={id:'atlas',grid:[2,2],cell:atlas[sc.art],stretch:'scale'};
     }else mark(row,'unverified-source-background:'+sc.art);
     for(const attr of markup.matchAll(/data-(sprite|portrait343)="([^"]+)"/g)){
      const [_,kind,id]=attr;
      if(kind==='portrait343'){
       if(asset(id,'portrait'))row.portraits.push({sourceId:id,id,grid:[1,1],cell:[0,0],filter:'nearest'});else mark(row,'non-existing-or-candidate-portrait:'+id);
      }else if(Object.hasOwn(spriteIndex,id)){
       assert(asset('sprites','sprite-sheet'));const n=spriteIndex[id];row.portraits.push({sourceId:id,id:'sprites',grid:[4,2],cell:[n%4,Math.floor(n/4)],filter:'nearest'});
      }else if(['lily','nun010','boy011','bread011'].includes(id)){
       assert(asset(id,'portrait'));row.portraits.push({sourceId:id,id,grid:[1,1],cell:[0,0],filter:'linear'});
       }else if(id==='drill'){
       // The actual original drawSprite routes drill to its procedural
       // trialSprite (never the hero atlas). Render that exact supplied
       // source drawing via Canvas2D in private technical QA only.
       if(!procedural[id]){
        const {createCanvas}=require('@napi-rs/canvas'),one=createCanvas(40,64),two=createCanvas(40,64);
        g.drawSprite(one,id);g.drawSprite(two,id);
        const px=Buffer.from(one.getContext('2d').getImageData(0,0,40,64).data),px2=Buffer.from(two.getContext('2d').getImageData(0,0,40,64).data);
        const png=one.toBuffer('image/png');assert.deepEqual(px,px2);assert.deepEqual(png,two.toBuffer('image/png'));
        const drawSourceSha256=sha(g.trialSprite.toString());const name='original-procedural-drill-'+drawSourceSha256+'.png';
        fs.writeFileSync(path.join(outdir,name),png,{flag:'wx'});
        procedural[id]={id:'original-procedural-drill-'+drawSourceSha256,sourceDrawFunctionSha256:drawSourceSha256,originalSourceRgbaSha256:sha(px),technicalPngSha256:sha(png),width:40,height:64,filename:name,sourceDerivedOnly:true,privateCandidateEligible:true,formalReleaseApproved:false,externalShareAllowed:false};
       }
       row.portraits.push({sourceId:'drill',id:procedural[id].id,grid:[1,1],cell:[0,0],filter:'nearest',sourceDerivedOnly:true});
      }else mark(row,'original-procedural-or-unknown-sprite:'+id);
     }
     for(const attr of markup.matchAll(/data-crest="([^"]+)"/g)){
      if(attr[1]==='dummy338'&&/<span[^>]*class="pixel actor342"[^>]*data-portrait343="p052"[^>]*data-crest="dummy338"[^>]*background-image:var\(--look-p052\)/.test(markup)){
       // Actual artSpan343 portrait has only nonvisual crest metadata; no
       // CSS [data-crest] selector and no crest338 SVG child in this span.
       const css=read('App/game.html').toString().split('<script>')[0];
       assert(!/\[data-crest(?:\s*=|\])/.test(css));
       assert(!/<div[^>]*class="[^"]*crest338[^"]*"[^>]*data-crest="dummy338"/.test(markup));
       const portrait=row.portraits.find(x=>x.id==='p052');assert(portrait);portrait.sourceCrestMetadata='dummy338';
      }else mark(row,'original-crest-overlay:'+attr[1]);
     }
     if(/<img\b/.test(markup))mark(row,'original-custom-guest-image');
     row.vectors=Array.from(markup.matchAll(/<svg\b[\s\S]*?<\/svg>/g),m=>vector(m[0]));
     for(const x of row.vectors)if(!x.portable)mark(row,'original-vector-unportable:'+x.sourceMarkupSha256);
     const cue=book.project.media.cues[row.sourceCueKey];if(cue?.background||cue?.slots?.length||cue?.cg&&!cue.galleryOnly)mark(row,'explicit-source-cue-art-override');
     if(cue)row.sourceCue={galleryOnly:!!cue.galleryOnly,hasFilm:!!cue.film,hasCg:!!cue.cg};
    }
   }
   if(chapterFrames[pin])assert.deepEqual(chapterFrames[pin],row);else chapterFrames[pin]=row;
   return pin;
  }
  function journey(){
   const pin=digest(s),renderState=structuredClone(s),html=g.view(renderState),sc=g.getScene(renderState);assert.equal(digest(s),pin,"Original replay state changed while rendering independent source view");assert.equal(typeof sc.art,"string");
   const board=typeof sc.journeyKey==='string'&&sc.journeyKey.startsWith('p3.trial.');
   const hasStage=/<section class="stage(?: [^"]*)?"/.test(html);assert(!hasStage,'Original arc renderer unexpectedly has story stage');
   context('journey',pin,hasStage,[],false);
   const background=board?'':manifest.references.backgrounds[sc.art];assert(board||background==='bg_'+sc.art);
   if(board)assert(/class="main story journey hearing375"/.test(html));else assert(html.includes('class="arcImage" style="background-image:var(--look-'+background+')"'),'actual source arc image markup differs');
   const portrait=sc.face?'p'+String(sc.face).padStart(3,'0'):'';if(portrait){assert(/^p\d{3}[a-z]*$/.test(portrait));assert(html.includes('data-portrait343="'+portrait+'"'),'actual source portrait markup differs');}
   const row={stateSha256:pin,journeyKey:sc.journeyKey??'',node:s.arc.id,encounterId:s.arc.fight?.n??null,turn:s.arc.fight?.turn??null,sourceArt:sc.art,sourceFace:sc.face??null,hearingBoard:board,backgroundId:background,portraitId:portrait,unported:[]};
   if(!asset(background,'background'))mark(row,'unverified-original-journey-background:'+background);
   if(!asset(portrait,'portrait'))mark(row,'unverified-original-journey-portrait:'+portrait);
   if(journeyFrames[pin])assert.deepEqual(journeyFrames[pin],row);else journeyFrames[pin]=row;
   return pin;
  }
  function replayStep(step){
   const n=take(step.selector,step.rng??null);assert.equal(n,step.n??step.rngCalls);assert.equal(digest(s),step.afterSha,'original source state replay differs');
  }
  function runCase(c,key,old=false){
   s=g.vStart();const pathG1=[],pathG2=[],pathG3=[],probes=[];
   for(const id of c.prologue){pathG1.push(chapter('prologue'));assert.equal(take({kind:'choice',choiceId:id}),0)}
   assert.deepEqual(Object.fromEntries(Object.entries(s).map(([k,v])=>[k,digest(v)])),c.guildGroups);
   for(const step of old?c.previous:c.steps){pathG2.push(chapter('chapter1'));replayStep(step)}
   assert.equal(digest(s),c.terminal.sha);pathG2.push(chapter('chapter1'));
   s=g.beginArc(s);assert.equal(digest(s),c.entry.afterSha);
   for(const step of old?[...c.steps,...(c.later||[])]:c.later){
    pathG3.push(journey());
    if(c.failedWax&&digest(s)===c.failedWax.initialSha){const oldState=s;const n=take(c.failedWax.selector,c.failedWax.rng);assert.equal(n,2);assert.equal(digest(s),c.failedWax.afterSha);probes.push(journey());s=oldState;assert.equal(digest(s),c.failedWax.initialSha)}
    replayStep(step);
   }
   pathG3.push(journey());assert.equal(digest(s),old?[...c.steps,...(c.later||[])].at(-1).afterSha:c.tail.sha);
   assert.equal(s.arc.final,old?c.endpoint.id:c.tail.ending);
   if(c.failedWax)assert.equal(probes.length,1);
   cases.push({key,ending:s.arc.final,chapterFrames:pathG2,prologueFrames:pathG1,journeyFrames:pathG3,branchFrames:probes});
  }
  for(const [key,file] of inputs){
   const bytes=fs.readFileSync(file),fixture=JSON.parse(bytes);inputPins[key]=sha(bytes);assert.equal(fixture.source.snapshotSha256,snapshotPin);assert.equal(fixture.source.gameSha256,gamePin);
   assert.equal(fixture.format,'venus-g2c-drill-flow');
   const groups=state=>Object.fromEntries(Object.keys(state).sort().map(k=>[k,digest(state[k])]));
   const choice=choiceId=>({kind:'choice',choiceId}),dyn=(to,occurrence)=>({kind:'dynamic',key:null,to,occurrence});
   for(const c of fixture.contexts){
    if(c.mode!=='iron_blood')continue; // source shipped ordinary default only
    s=g.vStart();const pro=[];
    for(const id of c.prologueChoices){pro.push(chapter('prologue'));assert.equal(take(choice(id)),0)}
    const base=[];
    base.push(chapter('chapter1'));take(choice('guild.01'));base.push(chapter('chapter1'));take(choice('guild2.01'));assert.deepEqual(groups(s),c.registered);
    base.push(chapter('chapter1'));take({kind:'visit',placeId:'yard'});assert.deepEqual(groups(s),c.start);base.push(chapter('chapter1'));
    const start=s;take(choice('hub.yard.drill'));assert.deepEqual(groups(s),c.intro);const intro=s;const introPin=chapter('chapter1');
    take(dyn('hub',1));assert.deepEqual(groups(s),c.cancel);const cancelPin=chapter('chapter1');
    take(choice('hub.yard.drill'));assert.deepEqual(groups(s),c.reentry);const reentry=chapter('chapter1');
    cases.push({key:key+'/'+c.style+'/cancel-reentry',prologueFrames:pro,chapterFrames:[...base,introPin,cancelPin,reentry],journeyFrames:[],branchFrames:[]});
    for(const route of c.cases){
     s=intro;const steps=[...base,introPin];take(dyn('battle',0));assert.deepEqual(groups(s),route.battleStart);
     for(const st of route.steps){steps.push(chapter('chapter1'));assert.equal(take({kind:'battle',commandId:st.cmd}),0);assert.deepEqual(groups(s),st.after)}
     assert.equal(s.node,'report');assert.equal(s.path.fights.at(-1).outcome,route.outcome);steps.push(chapter('chapter1'));
     take(dyn('hub',0));assert.deepEqual(groups(s),route.returned);steps.push(chapter('chapter1'));assert.equal(s.node,'hub');assert.equal(s.place,'yard');
     cases.push({key:key+'/'+c.style+'/'+route.name,prologueFrames:pro,chapterFrames:steps,journeyFrames:[],branchFrames:[],outcome:route.outcome});
    }
    s=start;
   }
  }
  const counts={cases:cases.length,g1Unique:Object.values(chapterFrames).filter(x=>x.phase==='prologue').length,g2Unique:Object.values(chapterFrames).filter(x=>x.phase==='chapter1').length,g2Supported:Object.values(chapterFrames).filter(x=>x.phase==='chapter1'&&(x.unported.length===0||x.node==='hub'&&x.unported.length===1)).length,g3Unique:Object.keys(journeyFrames).length,g3Supported:Object.values(journeyFrames).filter(x=>x.unported.length===0).length,originalPng:Object.keys(assets).length,derivedSvg:Object.keys(vectors).length};
  return {format:'venus-original-legacy-warrior-drill-media-source-reference',schemaVersion:1,source:{snapshotSha256:snapshotPin,gameSha256:gamePin},inputPins,counts,cases,chapterFrames,journeyFrames,sourceAudioContexts:contexts,assets,vectors,procedural,unsupported};
 }finally{global.fetch=original;virtual.clear()}
}
if(require.main===module){const args=process.argv.slice(2),repo=args.shift(),out=args.shift(),inputs=args.map(x=>{let i=x.indexOf('=');assert(i>0);return [x.slice(0,i),x.slice(i+1)]});fs.mkdirSync(path.join(out,'vectors'),{recursive:true});generate(repo,out,inputs).then(x=>process.stdout.write(JSON.stringify(x)+'\n')).catch(e=>{console.error(e.stack.slice(0,1200));process.exitCode=1})}
module.exports={generate};
