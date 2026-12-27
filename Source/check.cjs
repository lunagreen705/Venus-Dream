'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const nodes=new Map();
const code=name=>{const x=fs.readFileSync(__dirname+"/build/"+name+".html","utf8");return x.slice(x.indexOf("<script>")+8,x.lastIndexOf("</script>"))};
function stub(){
 return {style:{setProperty(){}},dataset:{},classList:{add(){},toggle(){},contains(){return false}},children:[],append(el){this.children.push(el)},querySelectorAll(){return []},querySelector(){return null},addEventListener(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},scrollTop:0,innerHTML:''}
}
const document={body:stub(),documentElement:stub(),querySelectorAll:()=>[],querySelector:k=>document.getElementById(k),getElementById(k){if(!nodes.has(k))nodes.set(k,stub());return nodes.get(k)},addEventListener(){},createElement:stub};
const store=new Map(),local={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
const realFetch=fetch;
Object.assign(global,{document,localStorage:local,addEventListener(){},alert(m){throw Error(m)},confirm:()=>true,setInterval(){},window:{scrollTo(){}},requestAnimationFrame(){},Audio:class{play(){return Promise.resolve()}pause(){}},FileReader:class{async readAsDataURL(b){this.result='data:'+b.type+';base64,'+Buffer.from(await b.arrayBuffer()).toString('base64');this.onload()}}});
async function test(){
 for(let port of [19834,19835]){
 const origin='http://127.0.0.1:'+port;
 global.fetch=(url,opt)=>realFetch(origin+'/test/'+url,{...opt,headers:{Origin:origin,...opt?.headers}});
 let html=await(await fetch('')).text();
 let source=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
 function run(exports){return new Function('return '+source.replace('})().catch(e=>{console.error(e);alert("啟動失敗',';return {'+exports+'}})().catch(e=>{console.error(e);alert("啟動失敗'))()}
 const clip=await fetch('Assets/Video/a_dreamfilm.mp4',{headers:{Range:'bytes=1-64'}});assert.equal(clip.status,206);assert.equal((await clip.arrayBuffer()).byteLength,64);
 if(port===19834){
 let a=await run('p,kit,audit3,check,bank3,saveProject,dirty,bundle3,hash3,winPack,makeGame,vTrack,vSounds,vScreenIssues');assert.deepEqual(a.check(),[]);assert.deepEqual(a.audit3(a.p),[]);
 const perf=a.p.theatre['orig:vera'];assert(perf.enabled);assert.equal(a.vScreenIssues(a.p).length,0);assert.equal(a.vTrack(perf).list.length,17);assert(Math.abs(a.vTrack(perf).total-43.09)<.001);assert(a.vSounds(perf).every(Number.isFinite));
 const bad=structuredClone(a.p);bad.theatre['orig:vera'].shots[0].d=-1;assert(a.vScreenIssues(bad).length);
 perf.shots[1].text="本地編輯驗證";a.dirty();
 fs.writeFileSync('sandbox/web.zip',Buffer.from(await (await a.bundle3(a.p,false)).arrayBuffer()));
 a.p.title="編輯器試寫";a.dirty();let blob=new Blob([fs.readFileSync("../Assets/Art/lily.png")],{type:'image/png'});const hash=await a.hash3(blob);a.bank3.set(hash,blob);
 a.p.media.assets.push({id:'a_new',kind:'portrait',bytes:blob.size,hash,ext:'png',name:'試寫',source:'test',license:'test'});await a.saveProject();
 assert.equal(JSON.parse(fs.readFileSync('sandbox/Project/project.json')).title,a.p.title);assert(fs.existsSync("sandbox/Project/previous.json"));assert(fs.existsSync("sandbox/Assets/Images/a_new.png"));
 fs.writeFileSync('sandbox/export.zip',Buffer.from(await (await a.winPack()).arrayBuffer()));let b=await run('p,check');assert.equal(b.p.title,a.p.title);assert.equal(b.p.theatre['orig:vera'].shots[1].text,'本地編輯驗證');assert.deepEqual(b.check(),[]);console.log('editor save, add PNG, reopen, backup PASS');
 }else{
 global.XMLHttpRequest=class{open(m,url){this.url=url}send(body){this.status=+require('child_process').execFileSync('curl',['-s','-H','Origin: '+origin,'-X','POST','--data-binary','@-','-o','/dev/null','-w','%{http_code}',origin+'/test/'+this.url],{input:body})}};
 const g=await run('bookData,start,getScene,choose,vStart,vEligible,prefs,get(){return s?.node},go(){s=choose(s,getScene(s).choices[0],()=>.9);save();render()}');assert.equal(g.bookData.title,"編輯器試寫");g.start();assert.equal(g.get(),'dream1');g.go();g.go();g.go();g.go();g.go();assert.equal(g.get(),'wake');let h=await run('get(){return s?.node}');assert.equal(h.get(),'wake');console.log('game open, choices, save, resume PASS');
 const inn=g.vStart({mode:'map',place:'inn',job:'戰士',at:0,gold:15,rules:[]});
 const x=g.choose(inn,g.getScene(inn).choices.find(c=>c.to==='vera'));
 assert.equal(x.node,'vera');const allowed=patch=>g.vEligible('orig:vera',{...x,...patch});
 assert(allowed({}));for(const patch of [{place:'market'},{theatreSeen:{'orig:vera':true}},{flags:{veraMet:true}}])assert(!allowed(patch));
 for(const k of ['quiet','noTheatre']){g.prefs[k]=true;assert(!allowed({}));g.prefs[k]=false}
 const sc=g.getScene(x);assert.equal(sc.choices.length,4);
 for(const [i,bump] of [1,2,-1].entries()){
 const y=g.choose(x,sc.choices[i]);assert.equal(y.node,'vera2');assert.equal(y.relation.vera-x.relation.vera,bump);assert.equal(y.actions,x.actions);assert.equal(y.gold,x.gold);
 assert.equal(g.getScene(y).text.includes('肖像'),i===1);
 }
 assert.equal(g.choose(x,sc.choices[3]).node,'hub');
 console.log('theatre gating, editing, foley, web bundle, all replies, map and game consequences PASS')
 }
 }
}
test().catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1})
