'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {generate,stateProjection,sha256}=require('./exportParity.cjs');
async function test(){
 const root=path.resolve(process.env.VENUS_PARITY_REPO||path.join(__dirname,'..'));
 const fixture=await generate(root,{referenceLabel:'test-prologue'});
 assert.equal(fixture.schemaVersion,2);
 assert.equal(fixture.coverage.paths,4374);
 assert.equal(fixture.coverage.nodes,6567);
 assert.equal(fixture.coverage.maxDepth,9);
 assert.equal(fixture.coverage.rngCalls,0);
 assert.equal(fixture.coverage.sceneIds.length,12);
 assert.equal(fixture.coverage.choiceIds.length,26);
 assert.equal(fixture.rootIndex,0);
 assert.equal(fixture.nodes[0].state.node,'fire337');
 assert.equal(fixture.source.gameSha256,sha256(fs.readFileSync(path.join(root,'App/game.html'))));
 assert.equal(fixture.source.snapshotSha256,sha256(fs.readFileSync(path.join(root,'App/venus.json'))));
 assert.equal(fixture.source.projectSha256,sha256(fs.readFileSync(path.join(root,'Project/project.json'))));
 const seen=new Set();
 let leaves=0;
 function walk(i){
  assert(Number.isInteger(i)&&i>=0&&i<fixture.nodes.length&&!seen.has(i));
  seen.add(i);
  const row=fixture.nodes[i];
  assert.equal(row.index,i);
  assert.deepEqual(Object.keys(row),['index','state','view','edges']);
  // Strict value allowlist prevents accidental inclusion of private prose,
  // unapproved asset content, runtime timestamps or actual player records.
  assert.deepEqual(row.state,stateProjection(row.state));
  assert.equal(Object.keys(row.state).length,16);
  assert.deepEqual(Object.keys(row.view),['titleSha256','speakerSha256','textSha256','actorIds']);
  for(const k of ['titleSha256','speakerSha256','textSha256'])assert.match(row.view[k],/^[0-9a-f]{64}$/);
  assert(row.view.actorIds.every(id=>/^[A-Za-z0-9_.:/-]+$/.test(id)));
  assert.equal(row.state.node==='guild',row.edges.length===0);
  if(!row.edges.length)leaves++;
  const ids=new Set();
  for(const e of row.edges){
   assert.deepEqual(Object.keys(e),['choiceId','to','rngCalls','textSha256']);
   assert.match(e.textSha256,/^[0-9a-f]{64}$/);assert.equal(e.rngCalls,0);assert(e.to>i);assert(!ids.has(e.choiceId));ids.add(e.choiceId);
   walk(e.to)
  }
 }
 walk(fixture.rootIndex);
 assert.equal(seen.size,fixture.coverage.nodes);assert.equal(leaves,fixture.coverage.paths);
 const once=sha256(JSON.stringify(fixture));
 const twice=sha256(JSON.stringify(await generate(root,{referenceLabel:'test-prologue'})));
 assert.equal(once,twice,'same input must generate byte-identical fixture');
 assert.throws(()=>stateProjection({...fixture.nodes[0].state,flags:{bad:'not a boolean'}}));
 assert.throws(()=>stateProjection({...fixture.nodes[0].state,gold:1.5}));
 console.log('PASS 3762 deterministic 4374 prologue paths / 6567 prefix states, source fingerprints, ordered IDs, hash-only view, state allowlist, zero RNG')
}
test().catch(e=>{console.error(e.stack);process.exitCode=1});
