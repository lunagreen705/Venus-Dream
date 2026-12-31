extends SceneTree
## Independent actual-JS-state noncombat probes only. This test is not a
## native reachability proof; full hash-only command replay is separate.
const State=preload("res://runtime/journey/state.gd")
var failed:String=""
var steps:int=0
var blocked:int=0
func _initialize()->void:call_deferred("_run")
func check(ok:bool,msg:String)->bool:
	if not ok and failed.is_empty():failed=msg
	return ok
func normalized(v:Variant)->Variant:
	if v is Array:
		var a:Array=[]
		for i in v:a.append(normalized(i))
		return a
	if v is Dictionary:
		var d:Dictionary={}
		for k in v:d[k]=normalized(v[k])
		return d
	if v is float and is_finite(v) and v==floor(v) and abs(v)<=9007199254740991:return int(v)
	return v
func digest(v:Variant)->String:return JSON.stringify(v).sha256_text()
func no_rng()->float:failed="Unexpected late RNG";return .93
func scene_check(module:RefCounted,s:Dictionary,view_sha:String,where:String)->bool:
	var view:Dictionary=module.view(s)
	if not check(view.get("ok",false),"Late view refused "+where+" "+view.get("error","")):return false
	var scene:Dictionary=view["scene"].duplicate(true)
	for o in scene["options"]:
		if not o["supported"]:
			var old:String=digest(s)
			var r:Dictionary=module.apply(s,o["selector"],no_rng)
			blocked+=1
			if not check(not r.get("ok",false) and not r.has("state") and digest(s)==old,"Unproved option executed "+where):return false
		o.erase("supported");o.erase("reason")
	return check(digest(scene)==view_sha,"Late view hash mismatch "+where+" actual "+JSON.stringify(scene))
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected snapshot and isolated local-probe oracle");quit(1);return
	var f=FileAccess.open(args[1],FileAccess.READ)
	if f==null:printerr("Missing probe fixture");quit(1);return
	var fixture:Dictionary=normalized(JSON.parse_string(f.get_as_text()))
	var module=State.new()
	if not check(module.load_snapshot(args[0],fixture["source"]["snapshotSha256"]),module.last_error):_finish();return
	for probe in fixture["probes"]:
		var s:Dictionary=probe["initial"].duplicate(true)
		for i in range(probe["start"],probe["end"]):
			var step:Dictionary=fixture["later"][i];var where:String=step["selector"]["choiceId"]
			if not scene_check(module,s,step["viewSha"],where):break
			var before:String=digest(s)
			var result:Dictionary=module.apply(s,step["selector"],no_rng)
			if not check(result.get("ok",false),"Late transaction refused "+where+" "+result.get("error","")):break
			if not check(digest(s)==before and not result["requiresWorldSync"] and result["rngCalls"]==0,"Late transaction mutated input/RNG "+where):break
			s=result["state"]
			for k in step["afterGroups"]:
				check(s.has(k) and digest(s[k])==step["afterGroups"][k],"Full group mismatch "+where+"/"+k)
			if not check(s.size()==step["afterGroups"].size() and digest(s)==step["afterSha"] and result["stateSha256"]==step["afterSha"],"Whole-state mismatch "+where):break
			steps+=1
		if not failed.is_empty():break
		if s["arc"]["id"]=="final":
			if not scene_check(module,s,fixture["finalViewSha"],"source sacrifice presentation"):break
			var end:Dictionary=fixture["endpoint"]
			check(s["arc"]["final"]==end["id"] and s["Arc2_WorldSeed"]["eligible"]==end["eligible"] and s["Arc2_WorldSeed"]["world_state_tag"]==end["tag"] and s["VenusState"]["venus_consent"]==end["consent"],"Final metadata mismatch")
		else:
			scene_check(module,s,fixture["later"][probe["end"]]["viewSha"],"actual giant boundary (not executed by local probe)")
	check(steps==16,"Incorrect local late progression coverage")
	_finish()
func _finish()->void:
	if failed.is_empty():
		print("PASS isolated actual-JS-prefix late noncombat: ",steps," exact source whole-state transactions, ",blocked," unsupported choices, exact sacrifice final view and seed; full native negative chain verified separately")
		quit(0)
	else:
		printerr("FAIL late local: "+failed);quit(1)
