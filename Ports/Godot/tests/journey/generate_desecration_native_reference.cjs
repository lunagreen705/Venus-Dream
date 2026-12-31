'use strict';
// Source-only oracle for the two *actual* native test RNG seeds. Encode the
// observed doubles in JS as exact little-endian hexadecimal strings as well
// as the source JS numeric input; Godot JSON parsing can round a decimal by
// one ULP. No production RNG or runtime state is seeded by this fixture.
const assert=require('node:assert/strict');
const {generate}=require('./generate_desecration_reference.cjs');
const merchant=[0.9089486598968506,0.9816778302192688];
const wax=[0.942351758480072,0.9059207439422607];
const encode=v=>{const b=Buffer.alloc(8);b.writeDoubleLE(v,0);return b.toString('hex')};
async function nativeReference(repo){
 const f=await generate(repo,false,{merchant,wax});
 const rolledG2=f.previous.filter(s=>s.rng?.length);
 const rolledG3=f.later.filter(s=>s.rng?.length);
 assert.equal(rolledG2.length,1);assert.equal(rolledG3.length,1);
 assert.deepEqual(rolledG2[0].rng,merchant);assert.deepEqual(rolledG3[0].rng,wax);
 for(const step of [...f.previous,...f.later])step.rngHex=(step.rng||[]).map(encode);
 f.nativeSampleProof={merchantSeed:6,waxSeed:116,merchantHex:merchant.map(encode),waxHex:wax.map(encode)};
 return f;
}
if(require.main===module)nativeReference(process.argv[2]).then(f=>process.stdout.write(JSON.stringify(f)+'\n')).catch(e=>{console.error(e.stack);process.exitCode=1});
module.exports={nativeReference};
