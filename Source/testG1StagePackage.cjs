'use strict';
// Explicit, private test workspace; creates synthetic negative package fixtures
// for the native host test. No actual author snapshot is written or copied.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {packageStage,checkFixtureShape}=require('./packageG1Stage.cjs');
function inside(root,out){
 const rel=path.relative(root,out);
 return rel===''||(!path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep));
}
async function run(repo,output){
 const root=fs.realpathSync(path.resolve(repo)), target=path.resolve(output);
 const work=path.join(fs.realpathSync(path.dirname(target)),path.basename(target));
 assert(!inside(root,work)&&!fs.existsSync(work),'Provide a new test workspace outside the source checkout');
 fs.mkdirSync(work);
 const a=path.join(work,'package-a'),b=path.join(work,'package-b');
 const first=await packageStage(root,a),second=await packageStage(root,b);
 assert.deepEqual(first,second,'stage package is not deterministic');
 const allowed=['hearth.json','stage-package.json'];
 for(const dir of [a,b]){
  assert.deepEqual(fs.readdirSync(dir).sort(),allowed);
  const descriptor=JSON.parse(fs.readFileSync(path.join(dir,'stage-package.json')));
  assert.deepEqual(Object.keys(descriptor).sort(),['files','format','releaseApproved','schemaVersion','scope','source']);
  assert.deepEqual(Object.keys(descriptor.source).sort(),['gameSha256','snapshotSha256']);
  assert.equal(descriptor.releaseApproved,false);
  assert.equal(descriptor.files[0].path,'hearth.json');
  checkFixtureShape(JSON.parse(fs.readFileSync(path.join(dir,'hearth.json'))));
 }
 for(const f of allowed)assert.deepEqual(fs.readFileSync(path.join(a,f)),fs.readFileSync(path.join(b,f)));
 await assert.rejects(packageStage(root,a),/new/);
 const forbidden=path.join(root,'.venus-test-never-write-stage-artifact');
 assert(!fs.existsSync(forbidden),'test sentinel already exists in source');
 await assert.rejects(packageStage(root,forbidden),/outside/);
 assert(!fs.existsSync(forbidden),'package wrote into source checkout');
 // Same-size tampered vector, plus synthetic extra file and linked fixture.
 const tampered=path.join(work,'tampered'),extra=path.join(work,'extra'),linked=path.join(work,'linked');
 fs.cpSync(a,tampered,{recursive:true,errorOnExist:true,force:false});
 const hf=path.join(tampered,'hearth.json'),raw=fs.readFileSync(hf,'utf8'),changed=raw.replace('#965439','#000000');
 assert(changed!==raw&&Buffer.byteLength(changed)===Buffer.byteLength(raw));
 fs.writeFileSync(hf,changed);
 fs.cpSync(a,extra,{recursive:true,errorOnExist:true,force:false});
 fs.writeFileSync(path.join(extra,'author-snapshot.json'),'{"synthetic_extra_file":true}\n',{flag:'wx'});
 fs.mkdirSync(linked);
 fs.copyFileSync(path.join(a,'stage-package.json'),path.join(linked,'stage-package.json'),fs.constants.COPYFILE_EXCL);
 fs.symlinkSync(path.join(a,'hearth.json'),path.join(linked,'hearth.json'),'file');
 fs.mkdirSync(path.join(work,'empty-assets'));
 console.log('PASS deterministic private stage artifact, exact two-file allowlist, no source writes, synthetic native refusal fixtures');
 console.log(JSON.stringify(first));
 return first;
}
if(require.main===module){
 const args=process.argv.slice(2);
 if(args.length!==4||args[0]!=='--repo'||args[2]!=='--output')throw Error('Use --repo ROOT --output NEW_TEST_WORKSPACE');
 run(args[1],args[3]).catch(e=>{console.error(e.stack||e);process.exitCode=1});
}
module.exports={run};

