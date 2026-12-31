extends SceneTree
const Encounter=preload("res://runtime/journey/encounters.gd")
var failed: String=""
var calls:=0
var refusals:=0
var turns:=0
var starts:=0
var views:=0
var pure_groups:=0
var derived_differences:=0
const SYNC=["ItemLedger","PartyAndCast","VenusState"]

func _normalize(value:Variant)->Variant:
	if value is Array:
		var result:Array=[]
		for item in value:result.append(_normalize(item))
		return result
	if value is Dictionary:
		var result:Dictionary={}
		for key in value:result[key]=_normalize(value[key])
		return result
	if value is float and is_finite(value) and value==floor(value) and abs(value)<=9007199254740991:return int(value)
	return value
func digest(v:Variant)->String:return JSON.stringify(_normalize(v)).sha256_text()
func check(ok:bool,message:String)->bool:
	if not ok and failed.is_empty():failed=message
	return ok
func rng()->float:calls+=1;return .93

func compare_groups(actual:Dictionary,expect:Dictionary,terminal:bool,label:String)->bool:
	if not check(actual.size()==expect.size(),label+": full group count"):return false
	var changed:Array=[]
	for name in expect:
		if not check(actual.has(name),label+": missing group "+name):return false
		if digest(actual[name])==expect[name]:pure_groups+=1;continue
		# The shared journal coordinator owns only these complete groups,
		# not the actual combat state or arbitrary unrelated groups.
		if terminal and name in SYNC:
			derived_differences+=1;changed.append(name)
			continue
		if not check(false,label+": group mismatch "+name):return false
	changed.sort()
	return check(changed==(["ItemLedger","PartyAndCast","VenusState"] if label.begins_with("turn 9/") else ["ItemLedger","PartyAndCast"]) if terminal else changed.is_empty(),label+": unexpected shared journal ownership groups")

func reject(module:RefCounted,s:Dictionary,selector:Dictionary)->bool:
	var imm=digest(s);var r:Dictionary=module.apply(s,selector,rng)
	refusals+=1
	return check(not r.get("ok",false) and not r.has("state") and r.get("rngCalls")==0 and calls==0 and digest(s)==imm,"Forged/stale/unsupported encounter command changed state")

func reject_start(module:RefCounted,s:Dictionary,n:int,next:String)->bool:
	var imm=digest(s);var gate:Dictionary=module.entry_status(s,n,next);var r:Dictionary=module.start(s,n,next)
	refusals+=1
	if not check(not gate.get("ok",false) and not gate.get("supported",false) and gate.get("rngCalls")==0 and digest(s)==imm,"Forged entry capability offered"):return false
	return check(not r.get("ok",false) and not r.has("state") and r.get("rngCalls")==0 and digest(s)==imm,"Forged encounter start changed state")

func _initialize()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected snapshot and actual source oracle");quit(2);return
	var book:Variant=JSON.parse_string(FileAccess.get_file_as_string(args[0]))
	var fixture:Variant=JSON.parse_string(FileAccess.get_file_as_string(args[1]))
	if not book is Dictionary or not fixture is Dictionary or fixture.get("format")!="venus-g3-real-encounters" or fixture.get("schemaVersion")!=1 or FileAccess.get_sha256(args[0])!=fixture.get("source",{}).get("snapshotSha256"):printerr("Source snapshot mismatch");quit(2);return
	var model=Encounter.new(book)
	for c in fixture["encounters"]:
		var state:Dictionary=_normalize(c["initial"]);var n:int=int(c["n"])
		if not check(digest(state)==c["initialSha"],"Actual source input hash"):break
		var initial_digest=digest(state)
		if not reject_start(model,state,5,"wax") or not reject_start(model,state,n,"final"):break
		for invalid in ["difficulty","proof","attrs","cargo","sample","team","date_state"]:
			var bad:Dictionary=state.duplicate(true)
			match invalid:
				"difficulty":bad["WorldState"]["difficulty"]="story"
				"proof":bad["arc"]["proofSources"][0]="sample"
				"attrs":bad["attr"]["str"]+=1
				"cargo":bad["arc"]["cargo"]["bag"]["prism"]=1
				"sample":bad["arc"]["sample"]=true
				"team":bad["life"]["team"].append("philo")
				"date_state":bad["arc"]["stress"]+=1
			if not reject_start(model,bad,n,c["next"]):break
		if not failed.is_empty():break
		var gate:Dictionary=model.entry_status(state,n,c["next"])
		if not check(gate.get("ok",false) and gate.get("supported",false) and gate.get("rngCalls")==0 and digest(state)==initial_digest,"Valid source capability refused or mutated"):break
		var r:Dictionary=model.start(state,n,c["next"])
		if not check(r.get("ok",false),"Live source start rejected encounter "+str(n)+": "+r.get("error","")):break
		if not check(r["requiresWorldSync"] and r["rngCalls"]==0 and digest(state)==initial_digest and calls==0,"Start mutation, RNG or sync contract"):break
		state=r["state"];starts+=1
		if not compare_groups(state,c["entryGroups"],false,"start "+str(n)):break
		if not reject_start(model,state,n,c["next"]):break
		for move in c["steps"]:
			var selector:Dictionary=move["selector"];var before=digest(state)
			var result:Dictionary=model.view(state)
			if not check(result.get("ok",false),"View rejected source turn "+str(n)+"/"+str(selector["turn"])+": "+result.get("error","")):break
			var scene:Dictionary=result["scene"].duplicate(true)
			var enabled:int=0
			for option in scene["options"]:
				if option["supported"]:
					if not check(_normalize(option["selector"])==_normalize(selector),"Wrong enabled source command"):break
					enabled+=1
				else:
					if not reject(model,state,option["selector"]):break
				option.erase("supported");option.erase("reason")
			if not failed.is_empty():break
			if not check(enabled==1 and digest(scene)==move["viewSha"],"Visible source scene/choices mismatch "+str(n)+"/"+str(selector["turn"])):break
			views+=1
			var stale=selector.duplicate(true);stale["turn"]+=1
			var wrong=selector.duplicate(true);wrong["encounterId"]=99
			var forged=selector.duplicate(true);forged["key"]="fake"
			if not reject(model,state,stale) or not reject(model,state,wrong) or not reject(model,state,forged):break
			var damaged=state.duplicate(true)
			damaged["arc"]["fight"]["hp"]+=1
			if not reject(model,damaged,selector):break
			damaged=state.duplicate(true)
			damaged["arc"]["fight"]["energy"]+=1
			if not reject(model,damaged,selector):break
			r=model.apply(state,selector,rng)
			if not check(r.get("ok",false),"Source turn refused "+str(n)+"/"+str(selector["turn"])+": "+r.get("error","")):break
			if not check(r["requiresWorldSync"] and r["rngCalls"]==0 and calls==0 and digest(state)==before,"Combat mutation/RNG/sync contract"):break
			state=r["state"];turns+=1
			if not compare_groups(state,move["afterGroups"],move["terminal"],"turn "+str(n)+"/"+str(selector["turn"])):break
		if not failed.is_empty():break
		if not check(not state["arc"].has("fight") and state["arc"]["id"]==c["next"] and state["arc"]["rewards"].has(n),"Source encounter did not legitimately settle"):break
		if not reject(model,state,{"kind":"encounter-key","key":"art","encounterId":n,"turn":1}):break
	var expected_turns:int=0
	for c in fixture["encounters"]:expected_turns+=c["steps"].size()
	check(starts==fixture["encounters"].size() and turns==expected_turns and views==expected_turns and calls==0,"Wrong encounter coverage")
	if failed.is_empty():
		print("PASS G3 source encounters: ",starts," genuine starts, ",turns," actual deterministic squad/colossus"+("/throne" if starts==3 else "")+" turns, ",views," exact source views, ",pure_groups," local/full-group hash matches, ",derived_differences," settlement-owned sync differences, ",refusals," atomic refusals; zero RNG; only proved command prefixes")
		quit(0)
	else:printerr("FAIL G3 source encounters: "+failed);quit(1)
