extends SceneTree
const Travel=preload("res://runtime/journey/travel.gd")
var failed:String=""
var steps:int=0
var rejected:int=0
var rng_value:float=.93
var rng_count:int=0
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
func random()->float:
	rng_count+=1
	return rng_value
func illegal(travel:RefCounted,s:Dictionary,sel:Dictionary,where:String)->bool:
	var before:String=digest(s)
	rng_count=0
	var r:Dictionary=travel.apply(s,sel,random)
	rejected+=1
	return check(not r.get("ok",false) and r.get("not_supported",false) and rng_count==0 and digest(s)==before and not r.has("state"),"Illegal command executed "+where)
func view_check(travel:RefCounted,s:Dictionary,expected:String,unsupported:Array,where:String)->bool:
	var imm:String=digest(s)
	var r:Dictionary=travel.view(s)
	if not check(r.get("ok",false),"View refused "+where+" "+r.get("error","")):return false
	var sc:Dictionary=r["scene"].duplicate(true)
	var actual_unsupported:Array=[]
	for c in sc["options"]:
		if not c["supported"]:actual_unsupported.append(c["selector"]["choiceId"])
		c.erase("supported");c.erase("reason")
	if not check(actual_unsupported==unsupported,"Capability mismatch "+where+" "+JSON.stringify(actual_unsupported)):return false
	if not check(digest(sc)==expected,"Public view mismatch "+where+" "+JSON.stringify(sc)):return false
	if not check(digest(s)==imm,"View mutated source state"):return false
	for id in unsupported:
		if not illegal(travel,s,{"kind":"choice","choiceId":id},where+"/unsupported"):return false
	return true
func groups_check(s:Dictionary,expected:Dictionary,ignored:Array,where:String)->bool:
	if not check(s.size()==expected.size(),"Unexpected state groups "+where):return false
	for k in expected:
		if k in ignored:continue
		if not check(s.has(k) and digest(s[k])==expected[k],"Full group mismatch "+where+"/"+k+" actual "+digest(s.get(k))):return false
	return true
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected pinned snapshot and travel oracle paths");quit(1);return
	var f=FileAccess.open(args[1],FileAccess.READ)
	if f==null:printerr("Missing travel fixture");quit(1);return
	var fixture:Dictionary=normalize(JSON.parse_string(f.get_as_text()))
	f=FileAccess.open(args[0],FileAccess.READ)
	if f==null:printerr("Missing snapshot");quit(1);return
	if not check(FileAccess.get_sha256(args[0])==fixture["source"]["snapshotSha256"],"Snapshot hash mismatch"):_finish();return
	var book:Dictionary=JSON.parse_string(f.get_as_text())
	var travel=Travel.new(book)
	var baseline:String=digest(book)
	var deferred:Array=fixture["deferredGroups"]
	check(deferred==["Arc1_Meta","Knowledge","PartyAndCast","VenusState","WorldState"],"Unexpected host hook boundary")
	for c in fixture["cases"]:
		var state:Dictionary=fixture["seeds"][c["seedId"]].duplicate(true)
		if not check(digest(state)==c["seedId"],"Synthetic JS seed changed") :break
		for step in c["steps"]:
			var where:String=c["id"]+"/"+step["selector"]["choiceId"]
			if not view_check(travel,state,step["viewSha"],step["unsupported"],where):break
			if not illegal(travel,state,{"kind":"choice","choiceId":"p2.fake/command"},where+"/forged"):break
			var imm:String=digest(state)
			var prior:Dictionary={}
			for k in deferred:prior[k]=digest(state[k])
			rng_count=0;rng_value=step["rng"]
			var r:Dictionary=travel.apply(state,step["selector"],random)
			if not check(r.get("ok",false),"Reducer refused "+where+" "+r.get("error","")):break
			if not check(r.get("scope")=="four-seasons-local-only" and r.get("requiresWorldSync",false) and r.get("rngCalls",-1)==step["n"] and rng_count==step["n"] and digest(state)==imm,"RNG or mutation mismatch "+where):break
			state=r["state"]
			for k in deferred:
				check(digest(state[k])==prior[k],"Local travel reducer modified host-owned "+k)
			if not failed.is_empty():break
			if not groups_check(state,step["afterGroups"],deferred,where):break
			steps+=1
		if not failed.is_empty():break
		if not view_check(travel,state,c["tail"]["viewSha"],c["tail"]["unsupported"],c["id"]+"/end"):break
		if not groups_check(state,c["tail"]["groups"],deferred,c["id"]+"/end"):break
	if failed.is_empty():
		var seed:Dictionary=fixture["seeds"][fixture["cases"][0]["seedId"]].duplicate(true)
		var malformed:Dictionary=seed.duplicate(true);malformed["arc"]["sample"]=true
		check(not travel.view(malformed).get("ok",false),"Sample accepted as real")
		malformed=seed.duplicate(true);malformed["arc"]["cargo"]["wine"]=true
		check(not travel.view(malformed).get("ok",false),"Pending wine hook ignored")
		malformed=seed.duplicate(true);malformed["arc"]["cargo"]["bag"]["bm_clay_shard"]=1
		check(not travel.view(malformed).get("ok",false),"Pending clay hook ignored")
		malformed=seed.duplicate(true);malformed["arc"]["season"]=1
		check(not travel.view(malformed).get("ok",false),"Forged departure season")
		var result:Dictionary=travel.apply(seed,{"kind":"choice","choiceId":"p2.out/cart"},random)
		if check(result.get("ok",false),"Cart entry refused"):
			check(not travel.apply(result["state"],{"kind":"choice","choiceId":"p2.work.winter/inn"}).get("ok",false),"Missing RNG accepted")
			var village:Dictionary=travel.apply(result["state"],{"kind":"choice","choiceId":"p2.work.winter/family"},random)["state"]
			village["arc"]["short"]=3
			check(not travel.view(village).get("ok",false),"Impossible action budget accepted")
		var patched:Dictionary=book.duplicate(true)
		patched["project"]["journeyPatches"]={"schema":1,"rows":[]}
		check(not Travel.new(patched).view(seed).get("ok",false),"Unsupported author patches ignored")
	check(steps==263,"Wrong native transition coverage")
	check(digest(book)==baseline,"Portable book mutated")
	_finish()
func _finish()->void:
	if failed.is_empty():
		print("PASS G3 four seasons: ",steps," source-derived local transitions, ",rejected," blocked commands; exact owned+unchanged full-group hashes and source view hashes; five world projection groups deferred")
		quit(0)
	else:
		printerr("FAIL G3 four seasons: "+failed)
		quit(1)
