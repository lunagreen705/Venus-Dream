extends SceneTree
const Routes=preload("res://runtime/journey/routes.gd")
var failed:String=""
var cases:int=0
var fates:int=0
var rejected:int=0
func _initialize()->void:call_deferred("_run")
func check(ok:bool,msg:String)->bool:
	if not ok and failed.is_empty():failed=msg
	return ok
func normalize(v:Variant)->Variant:
	if v is Array:
		var a:Array=[]
		for x in v:a.append(normalize(x))
		return a
	if v is Dictionary:
		var d:Dictionary={}
		for k in v:d[k]=normalize(v[k])
		return d
	if v is float and is_finite(v) and v==floor(v) and abs(v)<=9007199254740991:return int(v)
	return v
func digest(v:Variant)->String:return JSON.stringify(v).sha256_text()
func text_hashes(rows:Dictionary)->Dictionary:
	var result:Dictionary={}
	for k in rows:result[k]=rows[k].sha256_text()
	return result
func projection(r:Dictionary)->Dictionary:
	var w:Dictionary=r["Arc2_WorldSeed"]
	return {"id":r["id"],"breakdown":r["breakdown"],"points":r["points"],"fateCount":r["companions"].size(),"companionHashes":text_hashes(r["companions"]),"companionsSha":digest(r["companions"]),"ext_flags":r["ext_flags"],"seed":{"eligible":w["eligible"],"world_state_tag":w["world_state_tag"],"active_crises":w["active_crises"],"companionFrontHashes":text_hashes(w["companion_fronts"]),"companionFrontsSha":digest(w["companion_fronts"])}}
func reject(module:RefCounted,s:Dictionary,proposed:Variant,where:String)->void:
	var before:String=digest(s)
	var prior:String=digest(proposed)
	var result:Dictionary=module.resolve(s,proposed)
	rejected+=1
	check(not result.get("ok",false) and result.get("not_supported",false) and not result.has("outcome") and before==digest(s) and prior==digest(proposed),"Malformed state or arguments accepted "+where)
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected pinned snapshot and routes reference paths");quit(1);return
	var file=FileAccess.open(args[1],FileAccess.READ)
	if file==null:printerr("Missing route fixture");quit(1);return
	var fixture:Dictionary=normalize(JSON.parse_string(file.get_as_text()))
	file=FileAccess.open(args[0],FileAccess.READ)
	if file==null:printerr("Missing snapshot");quit(1);return
	if not check(FileAccess.get_sha256(args[0])==fixture["source"]["snapshotSha256"],"Snapshot mismatch"):_finish();return
	var book:Dictionary=JSON.parse_string(file.get_as_text())
	var route=Routes.new(book)
	var baseline:String=digest(book)
	var before_state:Dictionary={}
	var final_state:Dictionary={}
	for c in fixture["cases"]:
		var state:Dictionary=c["state"]
		var before:String=digest(state)
		var args_sha:String=digest(c["proposed"])
		var result:Dictionary=route.resolve(state,c["proposed"])
		if not check(result.get("ok",false),"Route refused "+c["id"]+" "+result.get("error","")):break
		if not check(result.get("requiresWorldSync",false) and result.get("scope")=="route-evaluation-only" and before==digest(state) and args_sha==digest(c["proposed"]),"Scope or mutation "+c["id"]):break
		var actual:Dictionary=projection(result["outcome"])
		if not check(digest(actual)==digest(c["expected"]),"Route result mismatch "+c["id"]+" actual "+JSON.stringify(actual)):break
		# Returned string/maps may be used by a private evaluator, never leak
		# into the source snapshot. Deliberately tamper with returned clones.
		result["outcome"]["companions"]["fake"]="not source"
		result["outcome"]["Arc2_WorldSeed"]["active_crises"].append("not-source")
		result["outcome"]["Arc2_WorldSeed"]["companion_fronts"]["fake"]="not source"
		result["outcome"]["ext_flags"].append("Ext_fake")
		if not check(digest(book)==baseline and before==digest(state),"Output alias mutated source "+c["id"]):break
		cases+=1
		if c["origin"]=="test3743-real-ending":
			fates+=actual["fateCount"]
			final_state=state
		if c["origin"]=="test3743-actual-offered-choice":before_state=state
	if failed.is_empty():
		var faulty:Dictionary=before_state.duplicate(true)
		faulty.erase("Knowledge");reject(route,faulty,null,"missing blank note")
		faulty=before_state.duplicate(true);faulty["hidden"].erase("pol");reject(route,faulty,null,"missing hidden stat")
		faulty=before_state.duplicate(true);faulty["VenusState"].erase("consent_sources");reject(route,faulty,null,"missing consent inputs")
		faulty=before_state.duplicate(true);faulty["arc"]["args"].erase("autonomyIntact");reject(route,faulty,null,"missing autonomy")
		faulty=before_state.duplicate(true);faulty["arc"]["args"].erase("weirDestroyed");reject(route,faulty,null,"missing weir")
		faulty=before_state.duplicate(true);faulty["arc"]["sample"]=true;reject(route,faulty,null,"editor sample")
		faulty=before_state.duplicate(true);faulty["arc"]["args"]["madeUpFlag"]=true;reject(route,faulty,null,"unsupported argument")
		faulty=before_state.duplicate(true);faulty["arc"]["args"]["throne"]="true";reject(route,faulty,null,"nonboolean argument")
		faulty=before_state.duplicate(true);faulty["VenusState"]["ch1_ending"]=null;reject(route,faulty,null,"unfinished first chapter")
		faulty=final_state.duplicate(true);faulty["arc"]["final"]="mortal";reject(route,faulty,null,"wrong recorded ending")
		reject(route,final_state,final_state["arc"]["args"],"prospective evaluation on finalized run")
		reject(route,before_state,{"autonomyIntact":true},"incomplete prospective args")
		reject(route,before_state,{"autonomyIntact":true,"weirDestroyed":false},"omitted existing route fact")
		faulty=before_state.duplicate(true);faulty["arc"]["id"]="made_up_node";reject(route,faulty,null,"unknown journey node")
		var broken:Dictionary=book.duplicate(true);broken["content"]["journey"]["routes"].remove_at(0)
		reject(Routes.new(broken),before_state,null,"missing source route")
		broken=book.duplicate(true);broken["content"]["journey"]["continuity"]["seeds"].erase("dominion_backlash")
		reject(Routes.new(broken),before_state,null,"missing inheritance seed")
	check(cases==54 and fates==50,"Unexpected oracle coverage")
	check(digest(book)==baseline,"Snapshot mutated")
	_finish()
func _finish()->void:
	if failed.is_empty():
		print("PASS G3 routes: ",cases," exact source-conditioned outcomes, ",fates," actual final fate passages, ",rejected," rejected malformed states; local evaluator only, zero journey transitions")
		quit(0)
	else:
		printerr("FAIL G3 routes: "+failed)
		quit(1)
