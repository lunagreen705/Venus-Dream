const fs=require('fs'),r=f=>fs.readFileSync(f,'utf8'),w=(f,s)=>fs.writeFileSync('../App/'+f,s);
fs.mkdirSync('../App',{recursive:true});
const html=r('baseEditor.txt'),a=html.indexOf('<script>const kit='),b=html.indexOf(';\nfunction makeGame(',a);
// The editor and runtime use exactly the same project defaults and validation functions.
const engine=r('core.js'),sharedEnd=engine.indexOf('// Adapter for phase 6.');
if(a<0||b<0||sharedEnd<0)throw Error('缺少編輯器或共用專案格式的分界');
let kit=JSON.parse(html.slice(a+18,b));
const {loadContent,portable360}=require('./content360.cjs');
const {content,presentation,author,edition,catalog:library}=loadContent();
kit.catalog=library;
const packed342=obj=>JSON.stringify(obj).replaceAll('<','\\u003c');
const header=r('routes.js')+'\nconst content360='+packed342(content)+';\nconst lines360=content360.dialogue;\nconst rules350=content360.chapter;\nconst edition335='+packed342(edition)+';\n'+r('backdrops.js')+'\n'+r('writing375.js')+'\n';
// Embed the same, validated samples in desktop, editor trials and portable HTML.
const foley={};
for(const k of ['room','air','street','river','book','yard','tap','back','paper','walk','touch1','touch2']){
 const wav=fs.readFileSync('../Assets/Audio/fx_'+k+'.wav');
 const loop=['room','air','street','river','book','yard'].includes(k);
 if(wav.toString('ascii',0,4)!=='RIFF'||wav.toString('ascii',8,16)!=='WAVEfmt '||
    wav.readUInt16LE(20)!==1||wav.readUInt16LE(22)!==1||wav.readUInt16LE(34)!==16||
    wav.readUInt32LE(24)!==(loop?12000:24000)||wav.toString('ascii',36,40)!=='data'||
    wav.readUInt32LE(40)!==wav.length-44)throw Error('Invalid PCM '+k);
 foley[k]=wav.subarray(44).toString('base64')
}
const choices='const localFoley='+packed342(foley)+';\n'+r('ambience.js')+'\nconst choiceBank341='+packed342(presentation.choices)+';\n'+r('choices341.js')+'\n';
const all343=presentation.portraits;
const project360=JSON.parse(r('../Project/project.json'));
const chapter343=all343.filter(x=>x[1]),appendix343=all343.filter(x=>!x[1]);
const skinFile343=all343.flatMap(([n,k,,,alts])=>(alts.length?alts:[['','']]).map(([,ext])=>[k,'p'+n+ext]));
for(const [,id] of skinFile343)if(!fs.existsSync('../Assets/Art/'+id+'.png'))throw Error('Missing '+id);
const base343='const chapter343='+packed342(chapter343)+';\n'+r('portraits343.js')+'\n';
const desktop343=':root{'+skinFile343.filter(x=>x[0]).concat(content.journey.art.map(k=>[true,k])).map(([,id])=>'--look-'+id+':url(Assets/Art/'+id+'.png)').join(';')+'}';
const gallery=base343+'const register342='+packed342(presentation.album)+',originals342='+packed342(kit.catalog.map(({id,title,art,speaker,cast})=>({id,title,art,speaker,cast})))+';\n'+r('gallery342.js')+'\n';
const planner=base343+'const appendix343='+packed342(appendix343)+';\nconst plan342='+packed342(author.art)+';\n'+r('review342.js')+'\n';
kit.core=header+r("runtime360.js")+"\n"+gallery+r('chapter350.js')+'\n'+r('common338.js')+'\n'+r('world338.js')+'\n'+r('ledger337.js')+'\n'+r('combat337.js')+'\n'+r('canon336.js')+'\n'+r('story335.js')+'\n'+r('ux339.js')+'\n'+choices+r('feedback340.js')+'\n'+r('panels340.js')+'\n'+r('relics372.js')+'\n'+r('continuity374.js')+'\n'+r('campaign.js')+'\n'+r('journey375.js')+'\n'+r('board375.js')+'\n'+r('encounters.js')+'\n'+engine+'\n'+r('reading337.js')+'\n'+r('hearth337.js');
const player=require('./direct.cjs')(kit,r);
const {core,css,catalog}=kit;
// Reuse the actual scene constructors. Only bundled engine source is compiled here,
// never project text. Only the editor receives these example pages.
const reference375=new Function('bookData',core.slice(0,core.indexOf('const STORAGE='))+
 '\nreturn {inspect375,vStart,getScene}')( {...project360,journeyPatches:undefined} );
reference375.inspect375(project360);
const examples375=Object.fromEntries(content.journeyWriting.nodes.map(def=>{
 const state=reference375.vStart({mode:'journey'+def.part,scene375:def.id,at:0,job:'戰士',gold:18});
 const sc=reference375.getScene(state);
 if(sc.journeyKey!==def.id)throw Error('範例場景不符 '+def.id+' / '+sc.journeyKey);
 return [def.id,{title:sc.title,speaker:sc.speaker,text:sc.text,choices:Object.fromEntries(sc.choices.map(c=>[c.choiceId.split('/')[1],c.text]))}]
}));
w('venus.json',JSON.stringify(portable360(content,project360,presentation),null,2)+'\n');
const initial=JSON.stringify(presentation.vera).replaceAll('<','\\u003c');
const upgrade="if(project.id==='tideStudio'&&project.theatre===undefined)project.theatre={'orig:vera':"+initial+"};";
const game=r('baseGame.txt'),wrap=js=>{let s='(async()=>{\n'+r('shared.js')+'\n'+upgrade+'\n'+js+'\n})().catch(e=>{console.error(e);alert("啟動失敗，請完整解壓並由 EXE 開啟。\\n"+e.message)})';new Function(s);return s};
w('game.html',game.slice(0,game.indexOf('<script>')).replaceAll('art/','Assets/Art/').replace('</style>',()=>desktop343+r('theatre.css')+r('scene.css')+r('ux339.css')+r('panels340.css')+r('gallery342.css')+r('campaign.css')+r('board375.css')+'</style>')+'<script>'+wrap(r('game.js')+'\n'+core)+'</script></body></html>');
let js='\n'+engine.slice(0,sharedEnd)+html.slice(b+2,html.lastIndexOf('</script>'));
function patch(x,y){let prev=js;js=js.replace(x,()=>y);if(prev===js)throw Error(x)}
patch(/try\{const data=localStorage.getItem\(storageKey\).*?catch\{loadError=true\}/,'// active project on disk');
patch(/function persist\(\)\{[\s\S]*?function checkpoint/,r('save.js')+'\nfunction dirty(){unsaved=true;changeNo++;$("saved").textContent="未儲存 · Ctrl+S"}\nfunction persist(){dirty()}\nfunction checkpoint');
patch(/case 'save':persist\(\);[^\n]*/,"case 'save':return saveProject();");
patch('儲存 JSON','寫入專案');
patch('JSON 保留演出與素材索引。另用「素材與演出 → 作者備份」保存素材原檔。HTML 是可獨立開啟的完整遊戲。自動儲存只保留本瀏覽器最近一個專案。','Ctrl+S 寫入 Project/project.json，並更新素材資料夾。載入 JSON 之後按儲存會取代目前專案，上一版在 Project/previous.json。');
patch('開啟範例','還原啟動時版本');
patch('Ctrl+S 只保存專案與素材索引','Ctrl+S 寫入專案與素材');
patch(/restore3\(p\);draw\(\);\$\('saved'\).textContent=loadError.*$/m,'restore3(p);draw();$("saved").textContent="桌面版 · Project/project.json";');
patch("const bank3=new Map(),urls3=new Map();","const bank3=new Map(),urls3=new Map();\n"+r('load.js'));
patch("if(desk3().open||pop.open||!(e.ctrlKey||e.metaKey))return;",`if(!(e.ctrlKey||e.metaKey))return;if(e.key.toLowerCase()==='s'&&desk3().open){e.preventDefault();return saveProject()}if(desk3().open||pop.open)return;`);
patch('try{await db3(hash,blob)}catch{volatile++}',"/* Saved to Assets on Ctrl+S. */");
patch("function builtin3(a){return kit.sample.media?.assets?.some(b=>a.hash===b.hash&&a.id===b.id)?kit.mediaFiles[a.id]:''}","function builtin3(a){return ''}");
patch("if(cmd==='media')return openDesk(key);","if(cmd==='winPack')return winPack().then(b=>{if(b)download('維納斯之夢_Windows.zip',b,'application/zip')}).catch(e=>err(e.message));if(cmd==='media')return openDesk(key);");
patch('issues.push(...verifyWorld(p),...mediaValidate(p));','issues.push(...verifyWorld(p),...mediaValidate(p),...vScreenIssues(p));');
patch("if(cmd==='upper338')","if(cmd==='review342')return reviewArt342().catch(e=>err(e.message));if(cmd==='upper338')");
patch("function upgrade(x){","function upgrade(x){if(x?.id==='tideStudio'&&x.theatre===undefined)x.theatre={'orig:vera':"+initial+"};");
patch("const code='(function(){const mediaFiles='","const code='(function(){const theatrePics='+json({atlas:pics.atlas,sprites:pics.sprites})+',mediaFiles='");
patch("if(!(e.ctrlKey||e.metaKey))return;if(e.key.toLowerCase()==='s'&&desk3().open)","if(document.querySelector('dialog.ivDesk[open]')?.open)return;if(!(e.ctrlKey||e.metaKey))return;if(e.key.toLowerCase()==='s'&&desk3().open)");
patch("pop.querySelector('iframe').srcdoc=output;", "if(!pop.open)return;openPreview335(pop.querySelector('iframe'),output);");
js=r('preview335.js')+'\n'+js;
const canon350=author.canon;
for(const [file,expected] of Object.entries(canon350.hashes)){
 const digest=require('node:crypto').createHash('sha256').update(fs.readFileSync('../Canon/'+file)).digest('hex');
 if(digest!==expected)console.warn('正式設定資料有更新，請依篇名重核並重建作者索引：'+file)
}
js=header+portable360.toString()+'\nconst presentation360='+packed342(presentation)+';\n'+planner+'const canon350='+packed342(canon350)+';\n' +r('author375.js')+'\n'+r('author350.js')+'\n'+r('common338.js')+'\n'+r('studio338.js')+'\n'+player+'\n'+r('controls337.js')+'\n'+r('author335.js')+'\n'+js+'\nconst vOriginal='+initial+';\n'+r('director.js');
let shell=html.slice(0,a).replace('data-do="release" class="gold">匯出遊戲','data-do="winPack" class="gold">發布 EXE 包').replace('>存專案<','>儲存到硬碟<');
shell=shell.replace('</style>',()=>r('theatre.css')+r('desk.css')+r('review342.css')+r('author375.css')+'</style>').replace('<button data-do="media"', '<button id="openIllusion" class="mediaKey">幻象劇場</button><button data-do="media"');
w('editor.html',shell+'<script>'+wrap('const kit='+JSON.stringify({core,css,catalog,examples375}).replaceAll('<','\\u003c')+';\n'+js)+'</script></body></html>');
