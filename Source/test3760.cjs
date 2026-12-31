'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const key='venus-event-p-test-desktop32',profile=key+'-v3-meta_profile.json',snap=key+'-v3-d0';
const snapFile='Project/run_snapshot_1_day.json',mainFile='Project/saves.json',profileFile='Project/meta_profile.json';
async function desktop(files,fail=new Set(),readFail=new Set()){
 const writes=[];
 const fetch=async name=>{
  if(readFail.has(name))throw Error('isolated I/O error');
  return files.has(name)?new Response(files.get(name)):new Response(null,{status:404})
 };
 class Request{open(method,name){this.name=name}send(body){
  writes.push(this.name);this.status=fail.has(this.name)?500:200;
  if(this.status===200)files.set(this.name,body)
 }}
 const AsyncFunction=Object.getPrototypeOf(async()=>{}).constructor;
 const storage=await new AsyncFunction('project','fetch','XMLHttpRequest','disk',
  read('game.js')+'\nreturn localStorage')({id:'p-test'},fetch,Request,()=>null);
 return {storage,writes}
}
async function recovery(){
 const goodProfile=JSON.stringify({[profile]:{ends:['end'],streets:[],routes:[],cards:[]}});
 const broken='{ incomplete';
 const good=JSON.stringify({[key]:JSON.stringify({gold:9}),[key+'-manual-1']:'{"state":{"gold":12}}'});
 let files=new Map([[mainFile,good],[snapFile,broken],[profileFile,goodProfile]]);
 let {storage,writes}=await desktop(files);
 assert.equal(JSON.parse(storage.getItem(key)).gold,9);
 assert.equal(JSON.parse(storage.getItem(key+'-manual-1')).state.gold,12);
 assert.equal(storage.getItem(snap),null);assert.match(storage.problem337(snap),/格式/);
 const report=storage.put337({[key]:'{"gold":10}',[snap]:'{"gold":10}'});
 assert.deepEqual(report.written,[key]);assert.deepEqual(report.skipped,[snap]);
 assert.equal(files.get(snapFile),broken);assert(!writes.includes(snapFile));
 assert.equal(JSON.parse(JSON.parse(files.get(mainFile))[key]).gold,10);
 assert.equal(JSON.parse(JSON.parse(files.get(mainFile))[key+'-manual-1']).state.gold,12);
 assert.match(storage.recovery337().map(e=>e.join(' ')).join(' '),/run_snapshot_1_day.json/);
 const reopened=await desktop(files);assert.equal(JSON.parse(reopened.storage.getItem(key)).gold,10);
 assert.equal(reopened.storage.problem337(snap),storage.problem337(snap));

 // An intact auxiliary file remains readable when the whole main container is damaged.
 files=new Map([[mainFile,broken],[snapFile,JSON.stringify({[snap]:{gold:3}})]]);
 ({storage,writes}=await desktop(files));assert.equal(JSON.parse(storage.getItem(snap)).gold,3);
 const blocked=storage.put337({[key]:'{"gold":1}',[snap]:'{"gold":9}'});
 assert.deepEqual(blocked.written,[]);assert.equal(files.get(mainFile),broken);assert.deepEqual(writes,[]);

 // Malformed slot inside a valid container is preserved during good slot writes.
 const badManual='{ broken JSON',manual=key+'-manual-2';
 files=new Map([[mainFile,JSON.stringify({[key]:'{"gold":12}',[manual]:badManual})]]);
 ({storage}=await desktop(files));storage.protect337(manual,'壞欄位');
 assert.throws(()=>storage.setItem(manual,'{}'),/未寫入/);
 storage.setItem(key+'-manual-1','{"state":{"gold":14}}');
 assert.equal(JSON.parse(files.get(mainFile))[manual],badManual);

 // Failed optional write cannot prevent primary state saving or erase legacy inline state.
 const inline='{"gold":4}';
 files=new Map([[mainFile,JSON.stringify({[key]:'{"gold":3}',[snap]:inline})]]);
 ({storage,writes}=await desktop(files,new Set([snapFile])));
 const partial=storage.put337({[key]:'{"gold":8}',[snap]:'{"gold":8}'});
 assert.deepEqual(partial.failed,[snap]);assert.deepEqual(partial.written,[key]);
 assert.equal(JSON.parse(files.get(mainFile))[snap],inline);
 assert.match(storage.problem337(snap),/寫入未確認/);
 storage.setItem(key,'{"gold":9}');assert.equal(writes.filter(x=>x===snapFile).length,1);

 // A successful earlier write is not rolled back on later main failure.
 files=new Map([[mainFile,good]]);
 ({storage}=await desktop(files,new Set([mainFile])));
 const lateFailure=storage.put337({[key]:'{"gold":10}',[snap]:'{"gold":10}'});
 assert.deepEqual(lateFailure.written,[snap]);assert.deepEqual(lateFailure.failed,[key]);
 assert.equal(JSON.parse(files.get(snapFile))[snap].gold,10);assert.equal(files.get(mainFile),good);
 assert.equal(JSON.parse(storage.getItem(key)).gold,9);

 // Network/transport failure vs corrupt JSON are distinct, and absent is ordinary.
 files=new Map([[mainFile,good]]);
 ({storage}=await desktop(files,new Set(),new Set([snapFile])));
 assert.match(storage.problem337(snap),/讀取失敗|無法讀取/);
 assert.equal(storage.problem337(profile),undefined);

 // Healthy inline migrations remain compatible.
 files=new Map([[mainFile,JSON.stringify({[key]:'{"gold":3}',[snap]:inline})]]);
 ({storage}=await desktop(files));storage.setItem(key,'{"gold":4}');
 assert.equal(JSON.parse(files.get(snapFile))[snap].gold,4);assert(!Object.hasOwn(JSON.parse(files.get(mainFile)),snap));
 console.log('PASS 3760 desktop independent files, raw data protection, partial success, failed/absent reads, legacy migration')
}
function browserRecovery(){
 // Exercise the actual common recovery helpers/write337 with an in-memory Web
 // Storage, and identity stubs only for unrelated world migration/scene code.
 const code=read('core.js'),reading=read('reading337.js');
 const helpers=code.slice(code.indexOf('const saveProblems337='),code.indexOf('const ptext='));
 const persist=reading.slice(reading.indexOf('function slot337('),reading.indexOf('function turnBack337('));
 const state={version:1,node:'hub',attr:{},hidden:{},flags:{},relation:{},trait:{},history:[],skills:[],discovered:[],actions:0,gold:5,
  run337:10,Knowledge:{flags:[],cards:[]},WorldState:{difficulty:'story'}};
 const keys={auto:'local-test',meta:'local-test-v3-meta_profile.json',d0:'local-test-v3-d0'};
 const disk=new Map([[keys.auto,JSON.stringify(state)],[keys.meta,'{bad'],
  [keys.d0,JSON.stringify({broken:true})]]);
 let failKey=null;
 const local={getItem(k){return disk.get(k)??null},setItem(k,v){if(failKey===k)throw Error('quota');disk.set(k,v)}};
 const codePrefix='const STORAGE="local-test",arcBook={routes:[]};let s=null;const esc=String;const migrate335=x=>x,syncClock=()=>{},weave=()=>{},initCompany=()=>{},initPack=()=>{},apprenticeship=()=>{},getScene=()=>{},journal337=()=>{};';
 const g=new Function('localStorage',codePrefix+helpers+persist+'\nreturn {write337,book337,saveProblem337,recoveryPanel337,s}')(local);
 assert.equal(g.s.gold,5);
 assert.match(g.saveProblem337(keys.meta),/格式/);
 assert.match(g.saveProblem337(keys.d0),/格式/);
 const next={...state,gold:9};
 assert.equal(g.write337(next),true);
 assert.equal(JSON.parse(disk.get(keys.auto)).gold,9);
 assert.equal(disk.get(keys.meta),'{bad');assert.equal(disk.get(keys.d0),JSON.stringify({broken:true}));
 assert.match(g.recoveryPanel337(),/永久圖鑑/);
 assert.match(g.recoveryPanel337(),/時點快照 d0/);
 failKey=keys.auto;
 assert.equal(g.write337({...state,gold:11}),false);
 assert.equal(JSON.parse(disk.get(keys.auto)).gold,9);
 assert.match(g.recoveryPanel337(),/未確認：自動進度/);
 failKey=null;
 assert.equal(g.write337({...state,gold:13}),false,'failed storage key stays protected for this session');
 assert.equal(JSON.parse(disk.get(keys.auto)).gold,9);
 console.log('PASS 3760 browser common raw value protection, valid automatic progress, quota failure and warning')
}
function order(){
 const writing=JSON.parse(read('../Content/story/journeyWriting.json'));
 const code=read('writing375.js')+'\n'+read('author375.js')+'\nreturn {mergeWriting375,compose375,inspect375}';
 const {mergeWriting375,compose375,inspect375}=new Function('content360','clone',code)({journeyWriting:writing},structuredClone);
 const scene='p2.out';
 const row=(id,title,sceneId=scene,threshold=10)=>({id,scene:sceneId,when:[{kind:'number',key:'gold',op:'≥',value:threshold}],fields:{title},choices:{}});
 const a=row('first','先'),b=row('second','後'),c=row('third','新');
 const pack=rows=>({journeyPatches:{schema:1,rows}}),count=()=>({added:0,same:0});
 inspect375(pack([a,b]));
 const out=pack([a,b]),before=JSON.stringify(out);let counts=count(),called=0;
 assert.throws(()=>mergeWriting375(out,pack([b,a]),counts),/順序衝突/);
 assert.equal(JSON.stringify(out),before);assert.deepEqual(counts,count());
 assert.throws(()=>mergeWriting375(out,pack([b,a]),counts,d=>{called++;assert.deepEqual(d.receive,['first','second']);assert.deepEqual(d.deliver,['second','first']);return null}),/未合併/);
 assert.equal(called,1);assert.equal(JSON.stringify(out),before);
 mergeWriting375(out,pack([b,a]),counts,()=> 'deliver');
 assert.deepEqual(out.journeyPatches.rows.map(r=>r.id),['second','first']);
 assert.equal(compose375([out.journeyPatches.rows.find(r=>r.when.every(w=>20>=w.value))]).fields.title,'後');
 counts=count();
 mergeWriting375(out,pack([c]),counts,()=> 'receive');
 assert.deepEqual(out.journeyPatches.rows.map(r=>r.id),['second','first','third']);
 assert.equal(counts.added,1);
 const independent=row('other','另幕','p2.work.winter');
 mergeWriting375(out,pack([independent]),count(),()=>{throw Error('不同幕不需詢問排序')});
 assert(out.journeyPatches.rows.some(r=>r.id==='other'));
 console.log('PASS 3760 same-scene priority choice, cancel atomicity, different scenes and first-match text')
}
recovery().then(()=>{browserRecovery();order()}).catch(e=>{console.error(e);process.exitCode=1});
