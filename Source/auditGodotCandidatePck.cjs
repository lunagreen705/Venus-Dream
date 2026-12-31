'use strict';
// Godot 4.8 V4 unencrypted full PCK audit. Derived from the pinned engine's
// core/io/file_access_pack.cpp + pck_packer.cpp directory layout. Never
// extract files, scan arbitrary embedded offsets, or permit delta/encryption.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const md5=b=>crypto.createHash('md5').update(b).digest('hex');
const MAGIC=0x43504447;
const META=['.godot/global_script_class_cache.cfg','.godot/uid_cache.bin','project.binary'];
function u32(b,i){assert(Number.isSafeInteger(i)&&i>=0&&i+4<=b.length,'truncated pack structure');return b.readUInt32LE(i)}
function u64(b,i){assert(Number.isSafeInteger(i)&&i>=0&&i+8<=b.length,'truncated pack structure');const v=b.readBigUInt64LE(i);assert(v<=BigInt(Number.MAX_SAFE_INTEGER),'pack offset exceeds safe integer');return Number(v)}
function pe64(bytes){
  assert(bytes.length>=64&&bytes.readUInt16LE(0)===0x5a4d,'not PE file');
  const o=bytes.readUInt32LE(0x3c);assert(o>=64&&o+26<=bytes.length&&u32(bytes,o)===0x4550&&bytes.readUInt16LE(o+4)===0x8664&&bytes.readUInt16LE(o+24)===0x20b,'expected PE32+ AMD64');
  return o;
}
function embeddedBounds(b){
  const pe=pe64(b);
  assert(b.length>=12&&u32(b,b.length-4)===MAGIC,'missing embedded PCK footer');
  const n=u64(b,b.length-12),start=b.length-12-n;
  assert(start>pe&&start+40<=b.length-12&&u32(b,start)===MAGIC,'invalid PCK footer span');
  const count=b.readUInt16LE(pe+6),optional=b.readUInt16LE(pe+20),table=pe+24+optional;
  assert(count>0&&count<=96&&table+40*count<=b.length,'bad PE section table');
  const sections=[];
  for(let i=0;i<count;i++){
    const p=table+i*40,name=b.subarray(p,p+8).toString('ascii').replace(/\0+$/,'');
    if(name==='pck')sections.push({rawSize:u32(b,p+16),rawOffset:u32(b,p+20)});
  }
  assert(sections.length===1,'missing/duplicate official embedded PE pck section');
  const s=sections[0];
  // Official PE exporter permits up to 8 bytes of alignment at section start.
  assert(start>=s.rawOffset&&start<s.rawOffset+8&&b.length-12<=s.rawOffset+s.rawSize,'embedded PCK footer/PE section disagree');
  return {start,end:b.length-12};
}
function pathSafe(raw){
  assert(Buffer.isBuffer(raw)&&raw.length>0&&raw.length<=1024,'invalid pack path length');
  const zero=raw.indexOf(0),name=raw.subarray(0,zero<0?raw.length:zero).toString('utf8');
  if(zero>=0)assert(raw.subarray(zero).every(x=>x===0),'nonzero pack path padding');
  assert(Buffer.from(name,'utf8').equals(raw.subarray(0,zero<0?raw.length:zero)),'invalid UTF-8 pack path');
  assert(!name.includes('\\')&&!name.includes(':')&&!name.startsWith('/')&&name.split('/').every(x=>x&&x!=='.'&&x!=='..'&&/^[A-Za-z0-9_.-]+$/.test(x)),'unsafe/unexpected packed path');
  return name;
}
function parsePack(b,embedded=false){
  assert(Buffer.isBuffer(b)&&b.length>=40,'empty/truncated pack');
  const {start,end}=embedded?embeddedBounds(b):{start:0,end:b.length};
  assert(u32(b,start)===MAGIC&&u32(b,start+4)===4,'expected Godot PCK V4');
  assert(u32(b,start+8)===4&&u32(b,start+12)===8&&u32(b,start+16)===0,'expected Godot 4.8 stable pack');
  assert(u32(b,start+20)===2,'only relative unencrypted/full nonsparse pack supported');
  const base=start+u64(b,start+24),dir=start+u64(b,start+32);
  assert(base>=start+104&&base<=dir&&dir+4<=end,'invalid pack base/directory');
  const count=u32(b,dir);assert(count>0&&count<=10000,'unexpected pack file count');
  const entries=Object.create(null),folded=new Set(),spans=[];let p=dir+4;
  assert(b.subarray(start+40,base).every(x=>x===0),'nonzero reserved pack header/padding');
  for(let i=0;i<count;i++){
    const n=u32(b,p);p+=4;
    assert(n>0&&n<=1024&&n%4===0&&p+n+36<=end,'invalid/truncated pack entry');
    const name=pathSafe(b.subarray(p,p+n));p+=n;
    const off=base+u64(b,p),size=u64(b,p+8),hash=b.subarray(p+16,p+32).toString('hex'),flags=u32(b,p+32);p+=36;
    assert(!Object.hasOwn(entries,name)&&!folded.has(name.toLowerCase()),'duplicate/case-colliding packed entry');
    folded.add(name.toLowerCase());
    assert(flags===0&&off>=base&&off+size<=dir&&Number.isSafeInteger(off+size),'encrypted/delta/out-of-bounds packed file');
    if(size>0)spans.push([off,off+size]);
    const bytes=b.subarray(off,off+size);
    assert.equal(md5(bytes),hash,'packed file digest differs');
    entries[name]={bytes:size,sha256:sha(bytes)};
  }
  assert(b.subarray(p,end).every(x=>x===0),'unexpected bytes after exact pack directory');
  spans.sort((a,b)=>a[0]-b[0]);
  let cursor=base;for(const [a,z] of spans){
    assert(a>=cursor,'overlapping packed files');
    assert(b.subarray(cursor,a).every(x=>x===0),'unlisted packed bytes in payload padding');
    cursor=z;
  }
  assert(b.subarray(cursor,dir).every(x=>x===0),'unlisted packed bytes before directory');
  return {entries:Object.fromEntries(Object.entries(entries)),pckSha256:sha(b.subarray(start,end)),packBytes:end-start,embedded};
}
function auditPack(file,stageFiles,{embedded=false,engineMeta=null}={}){
  const parsed=parsePack(fs.readFileSync(file),embedded);
  const expected={};
  for(const [name,record] of Object.entries(stageFiles)){
    if(name==='project.godot'||name==='export_presets.cfg')continue;
    assert(/\.(?:gd|tscn|json|bin)$/.test(name),'unexpected staged resource type');
    expected[name]=record;
  }
  assert(Object.keys(expected).length>0,'empty expected runtime inventory');
  assert.deepEqual(Object.keys(parsed.entries).sort(),[...Object.keys(expected),...META].sort(),'actual PCK member list differs from stage allowlist');
  for(const [name,record] of Object.entries(expected))assert.deepEqual(parsed.entries[name],record,'actual packed payload differs from staged bytes');
  if(engineMeta){
    assert.deepEqual(Object.keys(engineMeta).sort(),META.slice().sort(),'unexpected generated engine metadata keys');
    for(const name of META)assert.deepEqual(parsed.entries[name],engineMeta[name],'engine metadata differs');
  }
  for(const name of META)assert(parsed.entries[name].bytes>0&&parsed.entries[name].bytes<=4*1024*1024,'unreasonable generated engine metadata');
  return parsed;
}
module.exports={parsePack,auditPack,pe64,META};
if(require.main===module){
  const [pack,proof,shaExpected,mode]=process.argv.slice(2);
  try{
    assert(pack&&proof&&/^[a-f0-9]{64}$/.test(shaExpected)&&['standalone','embedded'].includes(mode),'Usage: node Source/auditGodotCandidatePck.cjs PCK_OR_EXE STAGE_PROOF STAGE_PROOF_SHA standalone|embedded');
    const b=fs.readFileSync(proof);assert.equal(sha(b),shaExpected,'stage evidence digest differs');
    const stage=JSON.parse(b),result=auditPack(pack,stage.stageFiles,{embedded:mode==='embedded'});
    console.log('PASS actual PCK exact payload+engine metadata inventory '+Object.keys(result.entries).length+' files; SHA-256 '+result.pckSha256);
  }catch(e){console.error('Native PCK inspection blocked: '+e.message);process.exitCode=1}
}
