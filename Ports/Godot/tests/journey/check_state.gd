extends SceneTree
const State=preload("res://runtime/journey/state.gd")
var failed:String=""
var entries:int=0
var travel_steps:int=0
var hearing_steps:int=0
var denied:int=0
var rng_count:int=0
var rng_value:float=.93
func _initialize()->void:call_deferred("_run")
func check(ok:bool,msg:String)->bool:
	if not ok and failed.is_empty():failed=msg
	return ok
func normalized(v:Variant)->Variant:
	if v is Array:
		var a:Array=[]
		for x in v:a.append(normalized(x))
		return a
	if v is Dictionary:
		var d:Dictionary={}
		for k in v:d[k]=normalized(v[k])
		return d
	if v is float and is_finite(v) and v==floor(v) and abs(v)<=9007199254740991:return int(v)
	return v
func digest(v:Variant)->String:return JSON.stringify(v).sha256_text()
func random()->float:rng_count+=1;return rng_value
func exact(module:RefCounted,result:Dictionary,expected:Dictionary,sha:String,where:String)->bool:
	if not check(result.get("ok",false),"Transaction refused "+where+" "+result.get("error","")):return false
	var s:Dictionary=result["state"]
	if not check(s.size()==expected.size(),"Unexpected state groups "+where):return false
	for k in expected:
		if not check(s.has(k) and digest(s[k])==expected[k],"Full group mismatch "+where+"/"+k+" actual "+digest(s.get(k))):return false
	return check(result.get("requiresWorldSync",true)==false and result.get("stateSha256")==sha and module.fingerprint(s)==sha and result.get("snapshotSha256")==module.snapshot_sha256,"Whole-state fingerprint or scope mismatch "+where)
func reject_entry(module:RefCounted,s:Dictionary,where:String)->bool:
	var before:String=digest(s)
	var result:Dictionary=module.begin_from_chapter1(s)
	denied+=1
	return check(not result.get("ok",false) and result.get("not_supported",false) and not result.has("state") and digest(s)==before,"Invalid entry accepted "+where)
func reject_apply(module:RefCounted,s:Dictionary,selector:Dictionary,where:String)->bool:
	var before:String=digest(s);rng_count=0
	var r:Dictionary=module.apply(s,selector,random);denied+=1
	return check(not r.get("ok",false) and not r.has("state") and rng_count==0 and digest(s)==before,"Invalid command accepted "+where)
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected pinned snapshot and state oracle paths");quit(1);return
	var f=FileAccess.open(args[1],FileAccess.READ)
	if f==null:printerr("Missing state fixture");quit(1);return
	var fixture:Dictionary=normalized(JSON.parse_string(f.get_as_text()))
	var module=State.new()
	if not check(module.load_snapshot(args[0],fixture["source"]["snapshotSha256"]),module.last_error):_finish();return
	var book_sha:String=digest(module.book)
	for c in fixture["entryCases"]:
		var original:Dictionary=c["terminal"]
		var imm:String=digest(original)
		var result:Dictionary=module.begin_from_chapter1(original)
		if not exact(module,result,c["afterGroups"],c["afterSha"],c["id"]+"/beginArc"):break
		if not check(digest(original)==imm and result.get("rngCalls",-1)==0,"Entry modified first chapter"):break
		entries+=1
		var s:Dictionary=result["state"]
		for step in c["steps"]:
			var where:String=c["id"]+"/"+step["selector"]["choiceId"]
			var view:Dictionary=module.view(s)
			if not check(view.get("ok",false),"World-synced view refused "+where+" "+view.get("error","")):break
			var scene:Dictionary=view["scene"].duplicate(true)
			for opt in scene["options"]:opt.erase("supported");opt.erase("reason")
			if not check(digest(scene)==step["viewSha"],"World-synced view mismatch "+where):break
			if not reject_apply(module,s,{"kind":"choice","choiceId":"p2.fake/command"},where):break
			var before:String=digest(s);rng_count=0;rng_value=step["rng"]
			result=module.apply(s,step["selector"],random)
			if not exact(module,result,step["afterGroups"],step["afterSha"],where):break
			if not check(digest(s)==before and rng_count==step["n"] and result.get("rngCalls",-1)==step["n"],"World transaction input/RNG mismatch "+where):break
			s=result["state"];travel_steps+=1
		if not failed.is_empty():break
	if failed.is_empty():
		for c in fixture["journeyCases"]:
			# Authentic compiled JS arrived at trial; native mid-journey
			# transition remains absent. This is a local transaction oracle.
			var s:Dictionary=c["initial"].duplicate(true)
			if not check(module.fingerprint(s)==c["initialSha"],"JS trial seed changed"):break
			for step in c["steps"]:
				var where:String=c["id"]+"/"+step["selector"]["choiceId"]
				if not check(module.view(s).get("ok",false),"World-synced hearing view refused "+where+" "+module.last_error):break
				if not reject_apply(module,s,{"kind":"choice","choiceId":step["selector"]["choiceId"],"stamp375":"stale"},where):break
				var before:String=digest(s);rng_count=0;rng_value=step["rng"]
				var result:Dictionary=module.apply(s,step["selector"],random)
				if not exact(module,result,step["afterGroups"],step["afterSha"],where):break
				if not check(digest(s)==before and rng_count==0 and result["rngCalls"]==0,"Hearing sync mutated input"):break
				s=result["state"];hearing_steps+=1
			if not failed.is_empty():break
			var boundary:Dictionary=module.view(s)
			# Later coordinator preserves public source breakout text but only
			# enables the separately proved exact warrior profile. These two
			# independent JS input routes are not that profile.
			if check(boundary.get("ok",false),"Missing actual breakout scene"):
				var offered:bool=false
				for option in boundary["scene"]["options"]:
					if option["selector"].get("choiceId")=="p3.breakout/squad":offered=true;check(not option["supported"],"Unproved encounter profile exposed")
				check(offered,"Source breakout offer hidden")
			reject_apply(module,s,{"kind":"choice","choiceId":"p3.breakout/squad"},"alternate breakout profile")
	if failed.is_empty():
		for c in fixture["invalid"]:reject_entry(module,c["state"],c["id"])
		var terminal:Dictionary=fixture["entryCases"][0]["terminal"].duplicate(true)
		terminal["Knowledge"]["saved_last_page"]=not terminal["Knowledge"]["saved_last_page"]
		reject_entry(module,terminal,"forged first-chapter ledger")
		terminal=fixture["entryCases"][0]["terminal"].duplicate(true);terminal["quill"]["final"]="custom ending"
		reject_entry(module,terminal,"custom finale")
		terminal=fixture["entryCases"][0]["terminal"].duplicate(true);terminal["flags"].erase("endSeat")
		reject_entry(module,terminal,"missing ending provenance")
		var actual:Dictionary=module.begin_from_chapter1(fixture["entryCases"][0]["terminal"])
		if check(actual.get("ok",false),"Valid entry stopped"):
			var tampered:Dictionary=actual["state"].duplicate(true);tampered["WorldState"]["journey"]["public_trust"]=123
			reject_apply(module,tampered,{"kind":"choice","choiceId":"p2.out/cart"},"stale world ledger")
		var untrusted=State.new();check(not untrusted.load_snapshot(args[0],"0".repeat(64)),"Wrong snapshot hash accepted")
	check(entries==17 and travel_steps==198 and hearing_steps==14,"Unexpected transaction coverage")
	check(digest(module.book)==book_sha,"Portable snapshot mutated")
	_finish()
func _finish()->void:
	if failed.is_empty():
		print("PASS G3 entry/sync: ",entries," genuine JS terminal entries, ",travel_steps," season and ",hearing_steps," hearing full-state transactions, ",denied," denied commands; all world/ledger groups and whole-state fingerprints exact; local source-prefix entry and independent hearing probes; complete native chain verified separately")
		quit(0)
	else:
		printerr("FAIL G3 entry/sync: "+failed)
		quit(1)
