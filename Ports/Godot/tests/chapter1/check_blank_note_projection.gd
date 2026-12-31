extends SceneTree
## Reconstruct the original entire route from native G1 registration + true
## engine actions. No source states are loaded as runtime state. Hash-only
## actual JS oracles compare every group, whole state and non-hub native view.
const Chapter=preload("res://runtime/chapter1/engine.gd")
var failure=""
var projected_pin:String=""
var values:Array=[]
var consumed:int=0
var draws:int=0
var transitions:int=0
var views:int=0
var refused:int=0
func _initialize()->void:call_deferred("_run")
func need(ok:bool,msg:String)->bool:
	if not ok and failure.is_empty():failure=msg
	return ok
func digest(v:Variant)->String:return JSON.stringify(v).sha256_text()
func rng()->float:
	consumed+=1
	if consumed>values.size():
		failure="Unexpected injected RNG draw";return -1.0
	return float(values[consumed-1])
func read(file_path:String)->Dictionary:
	var f=FileAccess.open(file_path,FileAccess.READ)
	return JSON.parse_string(f.get_as_text()) if f!=null else {}
func state_matches(s:Dictionary,expected:Dictionary,where:String)->bool:
	if not need(s.size()==expected["groups"].size(),"State groups count "+where):return false
	for key in expected["groups"]:
		if not need(s.has(key) and digest(s[key])==expected["groups"][key],"State hash "+where+"/"+key):return false
	return need(digest(s)==expected["whole"],"Whole state hash "+where)
func refusal(e:RefCounted,s:Dictionary,selector:Dictionary)->bool:
	var before=digest(s);values=[];consumed=0
	var r:Dictionary=e.apply(s,selector,rng)
	if not need(not r.get("ok",false) and consumed==0 and digest(s)==before,"Unsupported selector advanced or drew RNG"):return false
	refused+=1
	return true
func source_view(e:RefCounted,s:Dictionary,expected:Dictionary,where:String,selector:Dictionary)->bool:
	if s["node"] in ["guild","guild2"]:return true # existing registration view proof
	var actual:Dictionary=e.view(s)
	if not need(actual.get("ok",false),"Native view refused "+where+" "+actual.get("error","")):return false
	var scene:Dictionary=actual["scene"]
	if not need(scene["title"].sha256_text()==expected["title"],"Title hash "+where):return false
	if s["node"]=="hub":
		# Existing city adapter has its own full source schedule/view suite.
		# Check this route's actual entry appears with source label and support.
		if selector.get("kind")=="choice":
			var source_found=false;var native_found=false
			for row in expected["choices"]:
				if row["choiceId"]==selector["choiceId"]:
					source_found=true
					for option in scene["options"]:
						if option["selector"]==selector:native_found=option["label"].sha256_text()==row["label"] and option["supported"] and option["available"]
			return need(source_found and native_found,"Actual hub source entry unavailable "+where)
		return true
	if not need(scene["speaker"].sha256_text()==expected["speaker"],"Speaker hash "+where) or not need(scene["text"].sha256_text()==expected["body"],"Body hash "+where) or not need(scene["actorIds"]==expected["cast"] and scene["art"]==expected["art"],"Cast/art "+where):return false
	var options:Array=scene["options"]
	if not need(options.size()==expected["choices"].size(),"Option count "+where):return false
	var enabled:Array=[]
	for i in range(options.size()):
		var option:Dictionary=options[i];var src:Dictionary=expected["choices"][i]
		var sel:Dictionary=option["selector"]
		if src.get("push")!=null:
			if not need(sel=={"kind":"push","action":src["push"]},"Original pressure option identity "+where):return false
		elif not need(sel.get("kind")=="choice" and sel.get("choiceId")==src["choiceId"],"Source choice identity "+where):return false
		if not need(option["label"].sha256_text()==src["label"] and option["available"]==src["available"] and option["to"]==src["to"] and option.get("rolled",false)==src["rolled"],"Source label/destination/roll metadata "+where):return false
		if option["supported"] and option["available"]:enabled.append(sel)
	var links:Array=scene.get("sourceLinks",[])
	if selector.get("kind")=="source-link":
		if not need(enabled.is_empty() and links.size()==1 and links[0]["selector"]==selector and links[0]["supported"] and links[0]["available"],"Actual both-witness proof gate unavailable or premature choice opened"):return false
	elif selector.get("kind")=="push":
		if not need(enabled==[{"kind":"push","action":"spend"},{"kind":"push","action":"pass"}],"Actual pressure options not bounded"):return false
	elif selector.is_empty():
		if not need(enabled.is_empty(),"End option enabled"):return false
	else:
		if not need(enabled==[selector],"Other unverified native choice enabled "+where):return false
	views+=1
	return true

func replay(source_path:String,fixture:Dictionary,steps:Array,full:bool,terminal:Dictionary,label:String)->bool:
	var e=Chapter.new()
	if not need(not projected_pin.is_empty() and e.load_snapshot(source_path,projected_pin),"Projected snapshot refused"):return false
	var entered:Dictionary=e.enter_from_g1(fixture["prologue"])
	if not need(entered.get("ok",false),"Actual prologue path refused"):return false
	var s:Dictionary=entered["state"]
	for i in range(fixture["prologue"].size(),steps.size()):
		var step:Dictionary=steps[i];var sel:Dictionary=step["selector"].duplicate(true)
		if sel.get("kind")=="visit" and sel.has("place"):sel={"kind":"visit","placeId":sel["place"]}
		var where=label+"/"+str(i)+"/"+str(sel.get("choiceId",sel.get("kind")))
		if not state_matches(s,step["before"],where+" before") or not source_view(e,s,step["view"],where,sel):return false
		if not refusal(e,s,{"kind":"choice","choiceId":"unverified.blank-note"}) or not refusal(e,s,{"kind":"source-link","id":"not-original"}) or not refusal(e,s,{"kind":"push","action":"reroll"}):return false
		if s.has("push337"):
			if not refusal(e,s,{"kind":"choice","choiceId":"merchant.02"}):return false
		values=step["rng"];consumed=0
		var old=digest(s);var r:Dictionary=e.apply(s,sel,rng)
		if not need(r.get("ok",false),"Actual native transition refused "+where+" "+r.get("error","")) or not need(r.get("rngCalls",-1)==values.size() and consumed==values.size() and digest(s)==old,"RNG count or atomicity differs "+where):return false
		draws+=consumed;transitions+=1;s=r["state"]
		if not state_matches(s,step["after"],where+" after"):return false
	if not state_matches(s,terminal,label+" final"):return false
	if full:
		return need(e.eligible_for_arc(s) and s["Knowledge"]["blank_note"],"Genuine Awake blank-note eligibility") and source_view(e,s,fixture["endpoint"]["view"],label+"/end",{})
	if not need(s["node"]=="hub" and s["WorldState"]["shortUsed"]==[1] and not e.eligible_for_arc(s),"Unexpected merchant terminal gate"):return false
	return refusal(e,s,{"kind":"choice","choiceId":"hub.market.merchant"})

func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=9:failure="Need projected snapshot, original blank-note and merchant oracles, raw source/game/media, strict binding/pin, projected media";_finish();return
	var full=read(args[1]);var merchant=read(args[2])
	if not need(full.get("format")=="venus-g2-blank-note-source-parity" and merchant.get("format")=="venus-g2-blank-note-merchant-source-parity" and merchant["cases"].size()==4 and full["source"]==merchant["source"],"Incorrect source oracles"):_finish();return
	projected_pin=bind_road_projection(args,full)
	if not need(not projected_pin.is_empty(),"Exact road projection binding refused"):_finish();return
	if not replay(args[0],full,full["steps"],true,full["endpoint"]["state"],"awake"):_finish();return
	for row in merchant["cases"]:
		if not replay(args[0],merchant,row["steps"],false,row["terminal"],row["name"]):_finish();return
	if not need(draws==10 and transitions==64 and views>=30 and refused==198,"Unexpected source RNG/view coverage"):_finish();return
	_finish()
func _finish()->void:
	if failure.is_empty() and (transitions!=64 or draws!=10 or views<30 or refused!=198):failure="Incomplete native coverage (including possible script error) "+str([transitions,draws,views,refused])
	if failure.is_empty():
		print("PASS genuine G2 blank-note and 4 original merchant success/failure/push cases: ",transitions," actual state transitions, ",views," native scene/choice view hashes, ",draws," original RNG draws, ",refused," atomic refusals; real Awake eligibility")
		quit(0)
	else:printerr("FAIL blank-note merchant/native view: "+failure);quit(1)

func bind_road_projection(args:PackedStringArray,fixture:Dictionary)->String:
	if FileAccess.get_sha256(args[3])!=fixture["source"]["snapshotSha256"] or FileAccess.get_sha256(args[4])!=fixture["source"]["gameSha256"] or args[7].length()!=64 or FileAccess.get_sha256(args[6])!=args[7]:return ""
	var p:Dictionary=read(args[0])
	var chain:Dictionary=read(args[6])
	var meta:Dictionary=p.get("presentation",{}).get("playerProjection",{})
	if chain.get("format")!="venus-native-candidate-projection" or chain.get("classification")!="internal-candidate-only" or chain.get("schemaVersion")!=1 or chain.get("allRuntimeAssetsVerified")!=true or chain.get("dataOnly")!=true or chain.get("proofMode")!="source-bytes-verified" or chain.get("stageHostEquivalent")!=false or chain.get("g3HostEquivalent")!=false or chain.get("g3SaveEquivalent")!=false:return ""
	if chain.get("sourceSnapshotSha256")!=fixture["source"]["snapshotSha256"] or chain.get("sourceGameSha256")!=fixture["source"]["gameSha256"] or chain.get("sourceMediaManifestSha256")!=FileAccess.get_sha256(args[5]) or chain.get("projectedMediaManifestSha256")!=FileAccess.get_sha256(args[8]) or p.get("presentation",{}).get("mediaManifest")!=read(args[8]):return ""
	for key in ["sourceSnapshotSha256","sourceGameSha256","sourceMediaManifestSha256","sourceInputPinsSha256","projectedMediaManifestSha256","playerRoadVariantsSha256","roadVariantChoiceIds","projectionRevision"]:
		if chain.get(key)!=meta.get(key):return ""
	for flags in ["formalReleaseApproved","externalShareAllowed","nativeExportApproved"]:
		if chain.get(flags)!=false or meta.get(flags)!=false:return ""
	if chain.get("roadVariantChoiceIds")!=["road.variant3"] or chain.get("projectionRevision")!="road-variant3-v1" or chain.get("verifiedRuntimeAssets",[]).size()!=117 or chain.get("runtimeAssetIds",[]).size()!=117:return ""
	var table:Variant=p.get("presentation",{}).get("playerRoadVariants")
	if not table is Dictionary or table.size()!=2 or table.get("schemaVersion")!=1 or not table.get("labels") is Dictionary or table["labels"].size()!=1 or not table["labels"].get("road.variant3") is String or table["labels"]["road.variant3"].is_empty():return ""
	if JSON.stringify({"schemaVersion":1,"labels":{"road.variant3":table["labels"]["road.variant3"]}},"",false).sha256_text()!=chain.get("playerRoadVariantsSha256"):return ""
	var pin:String=chain.get("projectedSnapshotSha256","")
	if pin.length()!=64 or pin==chain.get("sourceSnapshotSha256") or FileAccess.get_sha256(args[0])!=pin:return ""
	print("PASS exact minimized road variant3 internal data binding; original JS oracles unchanged")
	return pin
