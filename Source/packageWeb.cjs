'use strict';
// Build an isolated static player directory for internal QA only.
// The legacy editor winPack is NOT a safe equivalent; no desktop host is shipped here.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const {loadPlayer,projection,playerAssetRefs,verifyAssets,readFile,sha256}=require('./releasePlayer.cjs');
const packed=x=>JSON.stringify(x).replaceAll('<','\\u003c');
const need=(ok,msg)=>{if(!ok)throw Error('Private web candidate: '+msg)};
const same=(a,b,msg)=>need(a===b,msg);
const exactReplace=(text,old,next,label)=>{
  const at=text.indexOf(old);
  need(at>=0&&text.indexOf(old,at+old.length)===-1,'stale or changed generated '+label);
  return text.slice(0,at)+next+text.slice(at+old.length);
};
const source=(root,file)=>readFile(root,'Source/'+file).toString('utf8');
function stripDesktop(root,game,loaded,player){
  const a=game.indexOf('<script>'), b=game.lastIndexOf('</script>');
  need(a>=0&&b>a&&game.indexOf('<script>',a+8)===-1&&game.slice(b)==='</script></body></html>','unexpected generated game shell');
  const chapter=loaded.presentation.portraits.filter(row=>row[1]);
  const skin=chapter.flatMap(([n,k,,,alts])=>(alts.length?alts:[['','']]).map(([,ext])=>'p'+n+ext));
  const desktopCss=':root{'+skin.concat(loaded.content.journey.art).map(id=>'--look-'+id+':url(Assets/Art/'+id+'.png)').join(';')+'}';
  const template=source(root,'baseGame.txt');
  const cssMods=['theatre.css','scene.css','ux339.css','panels340.css','gallery342.css','campaign.css','board375.css'];
  const shell=template.slice(0,template.indexOf('<script>')).replaceAll('art/','Assets/Art/')
    .replace('</style>',()=>desktopCss+cssMods.map(f=>source(root,f)).join('')+'</style>');
  same(game.slice(0,a),shell,'generated game HTML/CSS is stale; rebuild before packaging');
  const upgrade="if(project.id==='tideStudio'&&project.theatre===undefined)project.theatre={'orig:vera':"+packed(loaded.presentation.vera)+"};";
  const prefix='(async()=>{\n'+source(root,'shared.js')+'\n'+upgrade+'\n'+source(root,'game.js')+'\n';
  const suffix='\n})().catch(e=>{console.error(e);alert("啟動失敗，請完整解壓並由 EXE 開啟。\\n"+e.message)})';
  const script=game.slice(a+8,b);
  need(script.startsWith(prefix)&&script.endsWith(suffix),'generated desktop bootstrap differs');
  let core=script.slice(prefix.length,script.length-suffix.length);
  core=exactReplace(core,'const content360='+packed(loaded.content)+';', 'const content360='+packed(player.content)+';','runtime data');
  core=exactReplace(core,'const edition335='+packed(loaded.edition)+';','const edition335='+packed(player.edition)+';','edition data');
  core=exactReplace(core,'const chapter343='+packed(chapter)+';','const chapter343='+packed(player.presentation.portraits)+';','portrait index');
  const originals=loaded.catalog.map(({id,title,art,speaker,cast})=>({id,title,art,speaker,cast}));
  core=exactReplace(core,'const register342='+packed(loaded.presentation.album)+',originals342='+packed(originals)+';',
      'const register342='+packed(player.presentation.album)+',originals342='+packed(player.catalog)+';','gallery index');
  // The shared core also has one desktop-only help string; use the actual web policy.
  core=exactReplace(core,"(testSeed?'編輯器試玩不寫入正式進度。':release==='desktop32'?'桌面版儲存在 Project/saves.json。':'單檔版使用此瀏覽器的本機儲存，與桌面版分開。')",
    "'本私人網頁使用此候選包的瀏覽器本機儲存，與桌面和 Godot 分開。'",'save help text');
  // The generated core must never include editor/author payload declarations or the desktop I/O adapter.
  need(!/\b(?:const|let|var)\s+(?:canon350|plan342|appendix343|examples375|presentation360|kit)\s*=/u.test(core),
    'unexpected author/editor bundle');
  need(!/\b(?:fetch|XMLHttpRequest)\s*\(/u.test(core)&&!core.includes('Project/project.json')&&!core.includes('Project/saves.json'),
    'runtime contains host read/write calls');
  return {shell,core};
}
function foleyData(core){
  const match=core.match(/(?:^|\n)const localFoley=(\{[^\n]+\});\n/u);
  need(match,'missing compiled foley bank');
  let data;
  try{data=JSON.parse(match[1])}catch{throw Error('Private web candidate: malformed compiled foley bank')}
  return data;
}
function renderWeb(root,game,loaded,player,refs,verified){
  const {shell,core}=stripDesktop(root,game,loaded,player);
  const foley=foleyData(core),keys=Object.keys(foley).sort();
  same(JSON.stringify(keys),JSON.stringify(refs.audioKeys),'generated foley reference table differs from manifest');
  for(const key of keys){
    const f=verified.find(x=>x.id==='fx_'+key&&x.embedded);
    need(f&&foley[key]===f.data.subarray(44).toString('base64'),'stale/unknown embedded foley '+key);
  }
  const external=new Set(verified.filter(x=>!x.embedded).map(x=>x.path));
  // All static CSS resource paths must be within the independently verified exact player asset set.
  for(const m of shell.matchAll(/url\(\s*['"]?(Assets\/[A-Za-z0-9_/.\-]+)['"]?\s*\)/gu))
    need(external.has(m[1]),'unapproved shell asset '+m[1]);
  const mediaFiles=Object.fromEntries(player.project.media.assets.map(x=>{
    const f=verified.find(y=>y.id===x.id&&!y.embedded);
    need(f,'unverified project media '+x.id);
    return [x.id,f.path];
  }));
  // Runtime content AND compiled engine identify this private browser save namespace.
  const payloadHash=sha256(packed(player));
  const fingerprint=sha256(payloadHash+'\n'+sha256(core)+'\n'+sha256(shell)+'\n'+verified.map(a=>a.sha256).join('\n'));
  const release='web375-'+fingerprint.slice(0,24);
  const prefix='venus-private-web-v1:'+player.project.id+':'+release+':';
  // Wrap every key, including gallery marks. Browser storage never reads filesystem or desktop saves.
  const bootstrap='const bookData='+packed(player.project)+',testSeed=null,release='+packed(release)+';\n'+
    'const mediaFiles='+packed(mediaFiles)+',theatrePics={atlas:"Assets/Art/atlas.png",sprites:"Assets/Art/sprites.png"};\n'+
    'const webSavePrefix='+packed(prefix)+';\n'+
    'const localStorage={getItem(key){return window.localStorage.getItem(webSavePrefix+String(key))},'+
    'setItem(key,val){window.localStorage.setItem(webSavePrefix+String(key),String(val))}};\n';
  const script='(()=>{\n'+bootstrap+core+'\n})();';
  need(!/<\/script/iu.test(script),'unsafe embedded closing script tag');
  // Catch syntax mistakes now rather than produce a broken player.
  new Function(script);
  const digest=crypto.createHash('sha256').update(script).digest('base64');
  // Strict static player: allow the exact inline script and local assets, no network write/read endpoint.
  const csp="default-src 'none'; script-src 'sha256-"+digest+"'; style-src 'unsafe-inline' 'self'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
  const meta='<meta http-equiv="Content-Security-Policy" content="'+csp+'">';
  need(shell.includes('<head>'),'game shell missing head');
  const html=shell.replace('<head>','<head>'+meta)+'<script>'+script+'</script></body></html>';
  return {html,payloadHash,fingerprint,saveNamespace:prefix};
}
function destination(root,target) {
  const real=fs.realpathSync(root), absolute=path.resolve(target);
  const parent=fs.realpathSync(path.dirname(absolute)), out=path.join(parent,path.basename(absolute));
  need(out!==real&&!out.startsWith(real+path.sep),'output must be outside the author repository');
  need(!fs.existsSync(out),'output already exists; use a new directory');
  // A dangling symlink at the destination also must not be overwritten.
  try{fs.lstatSync(out);need(false,'output path exists')}catch(e){if(e.code!=='ENOENT')throw e}
  return out;
}
function allFiles(dir,prefix=''){
  const out=[];
  for(const e of fs.readdirSync(dir,{withFileTypes:true})){
    need(!e.isSymbolicLink(),'unexpected symlink in package');
    const rel=prefix+e.name;
    if(e.isDirectory())out.push(...allFiles(path.join(dir,e.name),rel+'/'));
    else {need(e.isFile(),'unexpected entry in package');out.push(rel)}
  }
  return out.sort();
}
function packageWeb(root,target,mode,{rebuild=true}={}){
  need(mode==='internal-candidate','this task does not authorize external/formal/public distribution');
  const out=destination(root,target);
  const loaded=loadPlayer(root);
  const player=projection(loaded);
  const refs=playerAssetRefs(player,loaded.presentation.mediaManifest);
  // Asset verification occurs before generating output or creating any output directory.
  const verified=verifyAssets(root,refs,mode);
  if(rebuild) {
    try{execFileSync(process.execPath,[path.join(root,'build.cjs')],{cwd:root,stdio:'pipe',maxBuffer:8*1024*1024})}
    catch{throw Error('Private web candidate: fresh development build failed (no package written)')}
  }
  const game=readFile(root,'App/game.html').toString('utf8');
  const web=renderWeb(root,game,loaded,player,refs,verified);
  const credits='維納斯之夢 v3.7.5｜私人內部品質驗證版\n素材來源與正式權利須由總監逐項核可。未記錄正式核准的素材不得另行共享或發布。\n'+
       verified.map(f=>f.id+'｜'+f.usage+'｜'+f.rightsStatus+'｜'+f.formalApproval).join('\n')+'\n';
  const instructions='此目錄僅供已授權內部候選品管。請使用隔離環境提供靜態檔，不公開部署，不轉交外部測試者。\n'+
       'index.html 是靜態播放器，未附作者專案、編輯器、開發快照或本機寫入服務。\n'+
       '瀏覽器儲存使用此候選包的獨立命名空間；不是桌面 Project 存檔，也不是 Godot user:// 存檔。\n'+
       '靜態播放器仍需要可玩程式和分支文字；客戶端可檢視其內容，不應把它視為保密機制。\n';
  const contents=new Map([['index.html',Buffer.from(web.html)],['CREDITS.txt',Buffer.from(credits)],['README.txt',Buffer.from(instructions)]]);
  for(const f of verified.filter(x=>!x.embedded))contents.set(f.path,f.data);
  const manifest={
    schemaVersion:1,classification:'internal-candidate-only',externalShareAllowed:false,
    formalReleaseApproved:false,playerPayloadSha256:web.payloadHash,packageFingerprint:web.fingerprint,
    saveNamespace:web.saveNamespace,assets:verified.map(({data,...entry})=>entry),
    files:[...contents].sort(([a],[b])=>a.localeCompare(b,'en')).map(([p,b])=>({path:p,bytes:b.length,sha256:sha256(b)}))
  };
  contents.set('release-manifest.json',Buffer.from(JSON.stringify(manifest,null,2)+'\n'));
  const staging=fs.mkdtempSync(path.join(path.dirname(out),'.venus-web-'));
  try {
    for(const [p,data] of contents){
      need(/^(?:index\.html|README\.txt|CREDITS\.txt|release-manifest\.json|Assets\/(?:Art|Audio|Images|Video)\/[A-Za-z0-9_-]+\.[a-z0-9]+)$/.test(p),'unexpected output path');
      const file=path.join(staging,p);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,data,{flag:'wx'});
    }
    same(JSON.stringify(allFiles(staging)),JSON.stringify([...contents.keys()].sort()),'unexpected packaged files');
    for(const [p,data] of contents)same(sha256(fs.readFileSync(path.join(staging,p))),sha256(data),'package output hash mismatch');
    fs.renameSync(staging,out);
  }catch(e){fs.rmSync(staging,{recursive:true,force:true});throw e}
  return manifest;
}
module.exports={packageWeb,stripDesktop,renderWeb,allFiles};
if(require.main===module){
  const args=process.argv.slice(2);
  if(args.length!==4||args[0]!=='--out'||args[2]!=='--mode'){
    console.error('Usage: node Source/packageWeb.cjs --out NEW_DIRECTORY_OUTSIDE_REPO --mode internal-candidate');
    process.exitCode=1;
  }else{
    try {
      const m=packageWeb(path.resolve(__dirname,'..'),args[1],args[3]);
      console.log('Private internal candidate generated: '+m.files.length+' files; '+m.assets.length+' validated runtime source assets. No external distribution approved.');
    }catch(e){console.error(e.message);process.exitCode=1}
  }
}
