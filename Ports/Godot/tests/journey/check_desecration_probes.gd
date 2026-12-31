extends SceneTree
## Local G3 source-terminal probe only; full chain checks actual native G2
## separately. No player-visible import or seed; fixture from genuine JS.
const State=preload("res://runtime/journey/state.gd")
var failed:String=""
var actions:int=0
var calls:int=0
var values:Array=[]
func _initialize()->void:call_deferred("_run")
func check(ok:bool,msg:String)->bool:
	if not ok and failed.is_empty():failed=msg
	return ok
func normalize(v:Variant)->Variant:
	if v is Array:
		var a:Array=[]
		for i in v:a.append(normalize(i))
		return a
	if v is Dictionary:
		var d:Dictionary={}
		for k in v:d[k]=normalize(v[k])
		return d
	if v is float and is_finite(v) and v==floor(v) and abs(v)<=9007199254740991:return int(v)
	return v
func digest(v:Variant)->String:return JSON.stringify(v).sha256_text()
func roll()->float:
	if calls>=values.size():failed="Unexpected RNG";return .5
	var v:float=values[calls];calls+=1;return v
func groups(s:Dictionary,expected:Dictionary,where:String)->bool:
	if not check(s.size()==expected.size(),"Group count "+where):return false
	for k in expected:
		if not check(s.has(k) and digest(s[k])==expected[k],"Group mismatch "+where+"/"+k):return false
	return true
func view_sha(module:RefCounted,s:Dictionary,expected:Variant,where:String)->bool:
	var r:Dictionary=module.view(s)
	if not check(r.get("ok",false),"View refused "+where+" "+r.get("error","")):return false
	if expected==null:return true
	var sc:Dictionary=r["scene"].duplicate(true);sc.erase("hearing")
	for o in sc["options"]:o.erase("supported");o.erase("reason")
	return check(digest(sc)==expected,"View mismatch "+where)
func step(module:RefCounted,s:Dictionary,k:Dictionary,expected_rng:Array,expected_groups:Dictionary,expected_sha:String)->Dictionary:
	values=expected_rng;calls=0
	var before:String=digest(s)
	var r:Dictionary=module.apply(s,k,roll)
	if not check(r.get("ok",false),"Transaction refused "+JSON.stringify(k)+" "+r.get("error","")):return {}
	if not check(digest(s)==before and calls==values.size() and r["rngCalls"]==values.size() and not r["requiresWorldSync"],"Mutation or RNG mismatch"):return {}
	var x:Dictionary=r["state"]
	if not groups(x,expected_groups,JSON.stringify(k)):return {}
	if not check(digest(x)==expected_sha and r["stateSha256"]==expected_sha,"Whole-state mismatch"):return {}
	return x
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected snapshot and temporary actual-source probe fixture");quit(1);return
	var f=FileAccess.open(args[1],FileAccess.READ)
	if f==null:printerr("Missing fixture");quit(1);return
	var p:Dictionary=normalize(JSON.parse_string(f.get_as_text()))
	var module=State.new()
	if not check(module.load_snapshot(args[0],p["source"]["snapshotSha256"]),module.last_error):_finish();return
	var begin:Dictionary=module.begin_from_chapter1(p["terminal"]["sourceState"])
	if not check(begin.get("ok",false),"Actual JS terminal entry projection refused "+begin.get("error","")):_finish();return
	var s:Dictionary=begin["state"]
	if not groups(s,p["entry"]["afterGroups"],"actual JS terminal projection") or not check(digest(s)==p["entry"]["afterSha"],"Initial hash"):_finish();return
	for x in p["steps"]+p["later"]:
		var expected_rng:Array=x.get("rng",[])
		if not x.has("rng"):
			for i in range(int(x.get("n",0))):expected_rng.append(.93)
		if not view_sha(module,s,x.get("viewSha"),JSON.stringify(x["selector"])):break
		var next:Dictionary=step(module,s,x["selector"],expected_rng,x["afterGroups"],x["afterSha"])
		if next.is_empty():break
		s=next;actions+=1
	if failed.is_empty():
		check(s["arc"]["final"]=="desecration" and s["VenusState"]["venus_consent"]==0 and s["Arc2_WorldSeed"]["world_state_tag"]=="dominion_backlash","Final source metadata")
		view_sha(module,s,p["finalViewSha"],"actual final")
		var negative:Dictionary=p["failedWax"]
		var fstate:Dictionary=step(module,negative["initial"],negative["selector"],negative["rng"],negative["afterGroups"],negative["afterSha"])
		if not fstate.is_empty():
			view_sha(module,fstate,negative["viewSha"],"actual source failed 2d6 wax perception")
			check(fstate["arc"]["checked"] and not fstate["arc"]["spot"],"Failed source check resolved as success")
			values=[];calls=0
			var before:String=digest(fstate)
			var denied:Dictionary=module.apply(fstate,negative["selector"],roll)
			check(not denied.get("ok",false) and calls==0 and digest(fstate)==before,"Source failed check incorrectly allowed reroll")
			denied=module.apply(fstate,{"kind":"choice","choiceId":"p3.wax/rain"},roll)
			check(not denied.get("ok",false) and calls==0 and digest(fstate)==before,"Unproved failed clue continuation enabled")
	check(actions==64,"Unexpected downstream coverage")
	_finish()
func _finish()->void:
	if failed.is_empty():
		print("PASS genuine JS-terminal G3 downstream probe: 64 native journey transactions incl 13 combat turns, actual 2d6 perception success and failure, no reroll, all full-state fingerprints exact; native G2 chain test separate")
		quit(0)
	else:
		printerr("FAIL Desecration local probe: "+failed);quit(1)
