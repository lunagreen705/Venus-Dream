'use strict';
// Private G1 stage fixture artifact only, not a full game, installer or player
// release. Generate the existing procedure's SVG output anew at package time.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {generate}=require('./exportHearth337.cjs');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const json=d=>Buffer.from(JSON.stringify(d,null,2)+'\n','utf8');
const keys=(o,k)=>assert.deepEqual(Object.keys(o).sort(),[...k].sort());
const FILES=['hearth.json','stage-package.json'];
function checkFixtureShape(d){
 keys(d,['format','schemaVersion','scope','source','coverage','normalization','rendering','scenes']);
 assert.equal(d.format,'venus-g1-hearth-svg');assert.equal(d.schemaVersion,1);
 assert.equal(d.scope,'private-source-derived-static-hearth');
 keys(d.source,['gameSha256','snapshotSha256','projectSha256','hearthSourceSha256','sceneCssSha256']);
 for(const v of Object.values(d.source))assert.match(v,/^[a-f0-9]{64}$/);
 keys(d.coverage,['prefixes','paths','hearthPrefixes','uniqueSourceVectors']);
 keys(d.normalization,['kind','width','height','sourcePrefix','standaloneRoot']);
 keys(d.rendering,['cssRules','whiteListedProcedure','nativeCover','domStageInfoImplemented','cssSepiaImplemented','insetShadowImplemented']);
 assert.equal(d.scenes.length,5);
 for(const row of d.scenes){
  keys(row,['sceneId','sourceSvg','sourceSvgSha256','standaloneSvgSha256','glow','prefixes']);
  assert.match(row.sceneId,/^(?:fire|bowl|spoon|cloth|salt)337$/);
  assert.match(row.sourceSvg,/^<svg class="embers337" viewBox="0 0 800 420"/);
  assert(!/(?:<(?:script|foreignObject|image)\b|(?:xlink:)?href\s*=|\bon[a-z]+\s*=)/i.test(row.sourceSvg),'unexpected external source URI or executable SVG');
  assert.equal(sha(row.sourceSvg),row.sourceSvgSha256);
 }
}
function inside(root,out){
 const rel=path.relative(root,out);
 return rel===''||(!path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep));
}
async function packageStage(repo,output){
 const root=fs.realpathSync(path.resolve(repo));
 const target=path.resolve(output);
 const parent=fs.realpathSync(path.dirname(target)); // chosen parent must already exist
 const out=path.join(parent,path.basename(target));
 assert(!inside(root,out),'Keep generated stage artifacts outside the source checkout');
 assert(!fs.existsSync(out),'Output directory must be new');
 const fixture=await generate(root); // same pinned built JS; never reuse stale fixture
 checkFixtureShape(fixture);
 const fixtureBytes=json(fixture);
 const descriptor={
  format:'venus-g1-stage-artifact',schemaVersion:1,scope:'private-internal-stage-artifact',
  releaseApproved:false,
  source:{snapshotSha256:fixture.source.snapshotSha256,gameSha256:fixture.source.gameSha256},
  files:[{path:'hearth.json',sha256:sha(fixtureBytes),bytes:fixtureBytes.length}]
 };
 const descriptorBytes=json(descriptor);
 // Deliberately write exactly these two files, never snapshot or Assets.
 fs.mkdirSync(out);
 fs.writeFileSync(path.join(out,'hearth.json'),fixtureBytes,{flag:'wx'});
 fs.writeFileSync(path.join(out,'stage-package.json'),descriptorBytes,{flag:'wx'});
 assert.deepEqual(fs.readdirSync(out).sort(),FILES);
 for(const file of FILES)assert(fs.lstatSync(path.join(out,file)).isFile());
 assert.equal(sha(fs.readFileSync(path.join(out,'hearth.json'))),descriptor.files[0].sha256);
 assert.equal(sha(fs.readFileSync(path.join(out,'stage-package.json'))),sha(descriptorBytes));
 return {format:descriptor.format,files:FILES,packageSha256:sha(descriptorBytes),hearthSha256:descriptor.files[0].sha256,source:descriptor.source};
}
async function main(args){
 const options={};
 while(args.length){
  const key=args.shift(),value=args.shift();
  assert(['--repo','--output'].includes(key)&&value&&!value.startsWith('--')&&!Object.hasOwn(options,key),'Use --repo ROOT --output NEW_DIRECTORY');
  options[key]=value;
 }
 assert(options['--repo']&&options['--output'],'Explicit source checkout and new artifact directory required');
 console.log(JSON.stringify(await packageStage(options['--repo'],options['--output'])));
}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error(e.stack||e);process.exitCode=1});
module.exports={packageStage,checkFixtureShape};

