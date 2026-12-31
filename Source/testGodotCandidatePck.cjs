'use strict';
// Independent actual Godot PCK test, not a gameplay or candidate export.
// Uses one exact authorized existing repo PNG; minimal test project separate.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const gate=require('./stageGodotG3Candidate.cjs');
const {parsePack,auditPack}=require('./auditGodotCandidatePck.cjs');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const fp=b=>({bytes:b.length,sha256:sha(b)});
function run(o){
  const repo=fs.realpathSync(o.repo),temp=fs.mkdtempSync(path.join(os.tmpdir(),'venus-pck-audit-test-'));
  try{
    const manifest=JSON.parse(fs.readFileSync(path.join(repo,'Content/presentation/media-manifest.json')));
    const asset=manifest.assets.find(a=>a.id==='bg_market');
    assert(asset&&asset.usage==='runtime-existing'&&asset.privatePlayerEligible===true&&asset.path==='Assets/Art/bg_market.png');
    const png=fs.readFileSync(path.join(repo,asset.path));assert.equal(sha(png),asset.sha256);assert.equal(png.length,asset.bytes);
    const stage=path.join(temp,'project');fs.mkdirSync(stage);
    const marker='PASS test actual Godot raw PCK load: exact original authorized PNG bytes and native decode';
    const map={
      'project.godot':Buffer.from('config_version=5\n[application]\nconfig/name="Venus PCK Audit Test"\nrun/main_scene="res://main.tscn"\n[rendering]\nrenderer/rendering_method="gl_compatibility"\n[editor]\nexport/convert_text_resources_to_binary=false\n'),
      'export_presets.cfg':Buffer.from('[preset.0]\nname="Linux raw PCK audit test"\nplatform="Linux/X11"\nrunnable=true\nexport_filter="all_resources"\ninclude_filter="data/*.json,data/media/*.png.bin"\nexclude_filter=""\nencrypt_pck=false\nencrypt_directory=false\nscript_export_mode=0\n[preset.0.options]\nbinary_format/embed_pck=false\nbinary_format/architecture="x86_64"\nshader_baker/enabled=false\n'),
      'main.tscn':Buffer.from('[gd_scene load_steps=2 format=3]\n[ext_resource type="Script" path="res://main.gd" id="1"]\n[node name="Main" type="Node"]\nscript=ExtResource("1")\n'),
      'main.gd':Buffer.from('extends Node\nfunc _ready()->void:\n\tvar p="res://data/media/bg_market.png.bin"\n\tvar image=Image.new()\n\tif FileAccess.get_sha256(p)!="'+asset.sha256+'" or image.load_png_from_buffer(FileAccess.get_file_as_bytes(p))!=OK or image.is_empty():\n\t\tget_tree().quit(1)\n\t\treturn\n\tprint("'+marker+'")\n\tget_tree().quit(0)\n'),
      'data/media/bg_market.png.bin':png,'data/marker.json':Buffer.from('{"test":"raw pack bytes only; no actual G3 runtime"}\n')
    };
    for(const [rel,b] of Object.entries(map)){const f=path.join(stage,...rel.split('/'));fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b,{flag:'wx'})}
    const expected=Object.fromEntries(Object.entries(map).map(([p,b])=>[p,fp(b)]));
    const env=gate.isolatedEnv(path.join(temp,'user')),pck=path.join(temp,'audit.pck');
    assert.equal(gate.safeRun(o.godot,['--version'],'Godot version',env).trim(),gate.GODOT);
    gate.safeRun(o.godot,['--headless','--path',stage,'--export-pack','Linux raw PCK audit test',pck],'actual raw PCK test export',env,null,false,240000);
    const parsed=auditPack(pck,expected),b=fs.readFileSync(pck);
    gate.safeRun(o.godot,['--headless','--main-pack',pck],'actual exported PCK decode',env,marker);
    // Real artifact, not a mocked parser success or replay fixture.
    const changed=Buffer.from(b),offset=changed.indexOf(png);assert(offset>=0);changed[offset+Math.min(500,png.length-1)]^=1;
    assert.throws(()=>parsePack(changed),/digest differs/);
    const header=Buffer.from(b);header[40]=1;assert.throws(()=>parsePack(header),/header\/padding/);
    assert.throws(()=>auditPack(pck,{...expected,'data/unexpected.json':fp(Buffer.from('{}'))}),/member list differs/);
    assert.throws(()=>parsePack(b,true),/not PE|embedded/);
    const traversal=Buffer.from(b),directory=Number(traversal.readBigUInt64LE(32));assert(directory>0);
    // Same path length, invalid first component. PCK hashes cannot bless it.
    traversal[directory+8]=0x2e;traversal[directory+9]=0x2e;traversal[directory+10]=0x2f;
    assert.throws(()=>parsePack(traversal),/unsafe\/unexpected/);
    console.log(marker);
    console.log('PASS actual strict PCK inventory '+Object.keys(parsed.entries).length+' entries, 5 atomic audit refusals; no actual G3 candidate exported');
  }finally{fs.rmSync(temp,{recursive:true,force:true})}
}
if(require.main===module){try{run(gate.parseCli(process.argv.slice(2),['repo','godot']))}catch(e){console.error('PCK test blocked: '+e.message);process.exitCode=1}}
