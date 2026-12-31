#!/usr/bin/env python3
"""Build only private raw projected stage data from independently pinned proofs.
No Windows export, original snapshot, source state/prose or proof files copied.
Requires Pillow to independently derive decoded RGBA digests of exact source PNG.
"""
import argparse,hashlib,json,pathlib,os,re,shutil,tempfile
from PIL import Image
SHA=lambda b:hashlib.sha256(b).hexdigest()
IDS=set("bg_market bg_temple bg_trial bg_village bg_weir bg_z2_port p061 p065 p067 p067wax p076 p077 p082 p085 p087 p089 p097 p108 p111 p112 p113 p142 p143 p144 p149 p153".split())
ROUTES=set("salvation sacrifice mortal power possession fanaticism pure_love mutual_fall godslayer desecration".split())
KEYS=("sourceSnapshotSha256","sourceGameSha256","sourceMediaManifestSha256","sourceInputPinsSha256","projectedSnapshotSha256","projectedMediaManifestSha256","projectionManifestSha256")
def need(x,msg):
 if not x:raise ValueError(msg)
def hex64(s):return isinstance(s,str) and re.fullmatch(r"[0-9a-f]{64}",s) is not None
def bytes_at(root,rel):
 parts=pathlib.PurePosixPath(rel).parts
 need(parts and not rel.startswith("/") and all(x not in ("..",".") for x in parts),"unsafe relative path")
 p=root
 for part in parts:
  p=p/part;need(not p.is_symlink(),"symlink refused")
 need(p.is_file(),"missing verified file")
 return p.read_bytes()
def read_pin(file,expected):
 need(hex64(expected) and file.is_file() and not file.is_symlink(),"independent pin required")
 raw=file.read_bytes();need(SHA(raw)==expected,"proof pin mismatch")
 return json.loads(raw)
def stable(obj):return json.dumps(obj,ensure_ascii=False,sort_keys=True,separators=(",",":")).encode()
def no_release(d):return all(d.get(k) is False for k in ("formalReleaseApproved","externalShareAllowed","nativeExportApproved"))
def main(a):
 src=pathlib.Path(a.repo).resolve(strict=True);runtime=pathlib.Path(a.runtime).resolve(strict=True);proj=pathlib.Path(a.projection).resolve(strict=True);oracles=pathlib.Path(a.oracles).resolve(strict=True)
 core=read_pin(pathlib.Path(a.core),a.core_sha);routes=read_pin(pathlib.Path(a.routes),a.routes_sha);save=read_pin(pathlib.Path(a.save),a.save_sha);side=read_pin(proj/"projection-manifest.json",a.sidecar_sha)
 need(core.get("format")=="venus-native-projection-equivalence" and routes.get("format")=="venus-native-g3-ten-route-projection-equivalence" and save.get("format")=="venus-native-g3-save-projection-equivalence","wrong exact proof roles")
 need(all(d.get("schemaVersion")==1 and d.get("status")=="PASS" and d.get("classification")=="internal-candidate-only" and no_release(d) for d in (core,routes,save)),"invalid internal proof boundary")
 need(side.get("projectionRevision")=="road-variant3-v1" and side.get("roadVariantChoiceIds")==["road.variant3"] and side.get("allRuntimeAssetsVerified") is True and len(side["verifiedRuntimeAssets"])==117 and no_release(side),"wrong clean ten projection")
 need(set(routes["routes"])==ROUTES and all(r.get("status")=="PASS" and r.get("terminalSaveReloads")==1 for r in routes["routes"].values()) and routes.get("g3TerminalSaveReloads")==10,"incomplete actual ten routes")
 need(save.get("tenRouteProofSha256")==a.routes_sha and save.get("g3SaveParity") is True,"missing matched save proof")
 for k in KEYS:
  expected=a.sidecar_sha if k=="projectionManifestSha256" else side[k]
  need(routes.get(k)==save.get(k)==expected,"source/projection route/save chain differs: "+k)
  # Native core proof schema independently checked sourceInputPins in its
  # test but did not serialize that field. Verify actual file below rather
  # than inventing a core proof value. All core serialized pins must match.
  if k!="sourceInputPinsSha256" or k in core:need(core.get(k)==expected,"native core chain differs: "+k)
 for k,p in (("sourceSnapshotSha256","App/venus.json"),("sourceGameSha256","App/game.html"),("sourceMediaManifestSha256","Content/presentation/media-manifest.json"),("sourceInputPinsSha256","Source/releaseDataPins.json")):
  need(SHA(bytes_at(src,p))==side[k],"original source bytes differ")
 need(SHA(bytes_at(proj,"venus-player.json"))==side["projectedSnapshotSha256"] and SHA(bytes_at(proj,"player-media-manifest.json"))==side["projectedMediaManifestSha256"],"projected bytes differ")
 need(set(x.name for x in proj.iterdir())=={"venus-player.json","player-media-manifest.json","projection-manifest.json"},"unexpected projection file")
 for key in ("nativeRuntimeSha256","nativeUiSha256"):
  need(routes[key]==save[key],"current route/save runtime differs")
  for rel,pin in routes[key].items():need(SHA(bytes_at(runtime,rel))==pin,"current pinned runtime differs")
 for rel,pin in core["nativeRuntimeSha256"].items():need(SHA(bytes_at(runtime,rel))==pin and routes["nativeRuntimeSha256"][rel]==pin,"core runtime differs")
 need(SHA(bytes_at(runtime,"project.godot"))==routes["projectGodotSha256"]==save["projectGodotSha256"],"project version differs")
 for proof in (routes,save):
  for field in ("nativeTestsSha256","routeGeneratorsSha256","saveGeneratorsSha256"):
   for rel,pin in proof.get(field,{}).items():need(SHA(bytes_at(runtime,rel))==pin,"current test/generator differs")
 player=json.loads(bytes_at(proj,"venus-player.json"));manifest=json.loads(bytes_at(proj,"player-media-manifest.json"))
 need(player["presentation"]["mediaManifest"]==manifest and all("editor" not in row for row in player["content"]["scenes"]),"author data in projected snapshot")
 by_id={x["id"]:x for x in manifest["assets"]};need(len(by_id)==117 and all(x["usage"]!="author-reference" for x in by_id.values()),"unsafe projected media closure")
 frames={};assets={};oracle_pins={}
 for f in sorted(oracles.glob("*.json")):
  need(not f.is_symlink(),"linked visual source oracle")
  raw=f.read_bytes();d=json.loads(raw);key=d["ending"] if d["format"]=="venus-g3-source-visual-route" else "save"
  need(key not in oracle_pins and key in ROUTES|{"save"},"unknown/duplicate visual source oracle")
  expected=save["incomeSaveOracleSha256"] if key=="save" else routes["routes"][key]["oracleSha256"]
  need(d["routeSha256"]==expected and d["source"]["snapshotSha256"]==side["sourceSnapshotSha256"] and d["source"]["gameSha256"]==side["sourceGameSha256"],"visual oracle not bound to original route")
  oracle_pins[key]=SHA(raw)
  for x in d["frames"]+d.get("probes",[]):
   k=x["stateSha256"];need(hex64(k) and (k not in frames or frames[k]==x),"conflicting visual state binding");frames[k]=x
  for id,x in d["assets"].items():need(id not in assets or assets[id]==x,"conflicting source media binding");assets[id]=x
 need(set(oracle_pins)==ROUTES|{"save"} and SHA(stable(oracle_pins))==a.visual_oracles_sha,"independent visual source oracle-set pin differs")
 need(set(assets)==IDS and len(frames)==502,"exact current visual route/save state or asset subset differs")
 out=pathlib.Path(a.out).absolute();parent=out.parent.resolve(strict=True);out=parent/out.name
 need(not out.exists() and not out.is_symlink() and not out.is_relative_to(src) and not out.is_relative_to(runtime),"fresh output outside checkout required")
 tmp=pathlib.Path(tempfile.mkdtemp(prefix=".venus-projected-stage-",dir=parent))
 try:
  media_path=tmp/"data/media";media_path.mkdir(parents=True)
  records=[]
  for id,row in sorted(assets.items()):
   item=by_id[id];source_path="Assets/Art/"+id+".png";rel="data/media/"+id+".png.bin"
   need(row["path"]==item["path"]==source_path and item["usage"]=="runtime-existing" and item["privatePlayerEligible"] is True and item["formalApproval"]=="not-recorded" and item["rightsStatus"]=="needs-review","asset is not source existing")
   raw=bytes_at(src,source_path);blob=hashlib.sha1(("blob "+str(len(raw))+"\0").encode()+raw).hexdigest()
   need(SHA(raw)==item["sha256"]==row["sha256"] and blob==item["gitBlobSha1"]==row["gitBlobSha1"] and len(raw)==item["bytes"]==row["bytes"],"source PNG identity differs")
   from io import BytesIO
   img=Image.open(BytesIO(raw)).convert("RGBA")
   (tmp/rel).write_bytes(raw)
   records.append({"id":id,"sourcePath":source_path,"packagePath":rel,"kind":item["kind"],"usage":"runtime-existing","bytes":len(raw),"sha256":SHA(raw),"gitBlobSha1":blob,"width":img.width,"height":img.height,"rgbaSha256":SHA(img.tobytes())})
  descriptor={"format":"venus-g3-private-projected-media-bundle","schemaVersion":1,"classification":"internal-candidate-only","supportedScope":"ten exact original G3 routes plus reviewed actual save income states and failed-wax branch",**{k:side[k] for k in KEYS if k!="projectionManifestSha256"},"projectionManifestSha256":a.sidecar_sha,"coreProofSha256":a.core_sha,"routeProofSha256":a.routes_sha,"saveProofSha256":a.save_sha,"originalVisualOracleSetSha256":a.visual_oracles_sha,"sourceVisualOracleSha256":oracle_pins,"stageAdapterSha256":SHA(bytes_at(runtime,"runtime/projected_journey_presentation.gd")),"nativeRuntimeSha256":routes["nativeRuntimeSha256"],"nativeUiSha256":routes["nativeUiSha256"],"assets":records,"frames":frames,"formalReleaseApproved":False,"externalShareAllowed":False,"nativeExportApproved":False}
  dbytes=stable(descriptor)+b"\n";(tmp/"data/player-stage-media.json").write_bytes(dbytes)
  need(set(x.name for x in media_path.iterdir())=={x+".png.bin" for x in IDS},"unexpected packaged media bytes")
  os.rename(tmp,out)
  print("PASS private projected static stage DATA ONLY: 26 exact original PNG, 502 genuine source state pins; descriptor SHA256 "+SHA(dbytes))
 except Exception:
  shutil.rmtree(tmp);raise
if __name__=="__main__":
 p=argparse.ArgumentParser()
 for k in ("repo","runtime","projection","core","core-sha","routes","routes-sha","save","save-sha","sidecar-sha","oracles","visual-oracles-sha","out"):p.add_argument("--"+k,required=True)
 main(p.parse_args())
