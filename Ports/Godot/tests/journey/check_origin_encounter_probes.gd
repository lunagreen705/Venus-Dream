extends SceneTree
## Local-only reducer unit test. Actual source vStart callbacks are
## synthetic test scope, never a native runtime/host state seed. Complete
## live G2 -> G3 routes must independently verify shared source sync.
const Encounter=preload("res://runtime/journey/encounters.gd")
var failed:String=""
var rng_calls:int=0
var starts:int=0
var turns:int=0
var views:int=0
var group_matches:int=0
var shared_matches:int=0
var refusals:int=0
var failed_wax_fixture:bool=false
func norm(v:Variant)->Variant:
	if v is Array:
		var out:Array=[]
		for x in v:out.append(norm(x))
		return out
	if v is Dictionary:
		var out:Dictionary={}
		for k in v:out[k]=norm(v[k])
		return out
	if v is float and is_finite(v) and v==floor(v) and abs(v)<=9007199254740991:return int(v)
	return v
func digest(v:Variant)->String:return JSON.stringify(norm(v)).sha256_text()
func check(ok:bool,msg:String)->bool:
	if not ok and failed.is_empty():failed=msg
	return ok
func rng()->float:rng_calls+=1;return .93
func groups(s:Dictionary,expect:Dictionary,where:String,settled:bool)->bool:
	if not check(s.size()==expect.size(),"Source group shape "+where):return false
	var changed:Array=[]
	for k in expect:
		if not check(s.has(k),"Missing group "+k):return false
		if digest(s[k])==expect[k]:group_matches+=1;continue
		# Only the actual shared journal synchronization projection may be
		# different on settlement in a pure combat test; complete journey
		# tests check these groups without exemptions.
		if settled and k in ["ItemLedger","PartyAndCast"]:
			changed.append(k);shared_matches+=1;continue
		return check(false,"Source group mismatch "+where+"/"+k)
	changed.sort()
	return check(changed==(["ItemLedger","PartyAndCast"] if settled else []),"Source settlement ownership mismatch "+where)
func deny_entry(m:RefCounted,s:Dictionary,n:int,next:String)->bool:
	var before:String=digest(s)
	var gate:Dictionary=m.entry_status(s,n,next);var r:Dictionary=m.start(s,n,next)
	refusals+=1
	return check(not gate.get("ok",false) and not gate.get("supported",false) and not r.get("ok",false) and not r.has("state") and rng_calls==0 and r.get("rngCalls")==0 and digest(s)==before,"Forged source encounter entry accepted")
func deny(m:RefCounted,s:Dictionary,sel:Dictionary)->bool:
	var before:String=digest(s);var r:Dictionary=m.apply(s,sel,rng)
	refusals+=1
	return check(not r.get("ok",false) and not r.has("state") and r.get("rngCalls")==0 and rng_calls==0 and digest(s)==before,"Forged/stale/unsupported battle action accepted")
func _initialize()->void:
	call_deferred("_run")
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Need real source snapshot and temporary callback oracle");quit(2);return
	var book:Variant=norm(JSON.parse_string(FileAccess.get_file_as_string(args[0])))
	var fixture:Variant=norm(JSON.parse_string(FileAccess.get_file_as_string(args[1])))
	if not check(book is Dictionary and fixture is Dictionary and fixture.get("format") in ["venus-native-origin-unique-final-source-parity","venus-native-origin-failed-wax-source-parity"] and fixture.get("schemaVersion")==1 and fixture.get("synthetic")==true and FileAccess.get_sha256(args[0])==fixture.get("source",{}).get("snapshotSha256") and fixture.get("encounterProbes",[]).size()==14,"Actual isolated callback oracle identity"):_finish();return
	var m=Encounter.new(book);var origins:Dictionary={}
	var failed_wax:bool=fixture["format"]=="venus-native-origin-failed-wax-source-parity";failed_wax_fixture=failed_wax
	for p in fixture["encounterProbes"]:
		var state:Dictionary=p["state"];var n:int=p["n"];var next:String=p["next"];var id:String=p["caseId"];var original:String=digest(state)
		if not check(n in [4,8] and p["afterCommands"].size()==(4 if n==4 else 9),"Wrong source command coverage"):break
		origins[id]=int(origins.get(id,0))+1
		if not deny_entry(m,state,n,"final") or not deny_entry(m,state,5,next):break
		for bad in ["difficulty","proof","attribute","cargo","team","sample","stress","unproved-mix"]:
			var x:Dictionary=state.duplicate(true)
			match bad:
				"difficulty":x["WorldState"]["difficulty"]="story"
				"proof":x["arc"]["proofSources"][0]="forged"
				"attribute":x["attr"]["str"]+=1
				"cargo":x["arc"]["cargo"]["bag"]["prism"]=1
				"team":x["life"]["team"].append("philo")
				"sample":x["arc"]["sample"]=true
				"stress":x["arc"]["stress"]+=1
				"unproved-mix":x["flags"]["coin"]=true;x["flags"]["writ"]=true
			if not deny_entry(m,x,n,next):break
		if not failed.is_empty():break
		if id in ["vera-coin","writ-document","elin-witness"]:
			var x:Dictionary=state.duplicate(true)
			match id:
				"vera-coin":x["flags"].erase("coin")
				"writ-document":x["canon336"]["witness"]["courtOrder"]=false
				"elin-witness":x["flags"]["Elinor_Signed"]=false
			if not deny_entry(m,x,n,next):break
		if failed_wax and n==8:
			if not check(state["arc"].get("checked")==true and state["arc"].get("spot")==false and state["arc"].get("secret734")=="none","Missing actual failed-check source provenance"):break
			for bad in ["checked","spot","letter","letterFrom","letterUse"]:
				var x:Dictionary=state.duplicate(true)
				x["arc"][bad]=true if bad=="spot" else false if bad in ["checked","letter"] else "forged"
				if not deny_entry(m,x,n,next):break
		if not failed.is_empty():break
		var gate:Dictionary=m.entry_status(state,n,next);var r:Dictionary=m.start(state,n,next)
		if not check(gate.get("ok",false) and r.get("ok",false) and r.get("requiresWorldSync",false) and r.get("rngCalls")==0 and digest(state)==original and rng_calls==0,"Real source start refused "+id+"/"+str(n)+" "+r.get("error","")):break
		state=r["state"];starts+=1
		if not groups(state,p["afterEntry"]["groups"],id+"/entry",false) or not check(digest(state)==p["afterEntry"]["sha"],"Exact source entry fingerprint "+id):break
		if not deny_entry(m,state,n,next):break
		for move in p["afterCommands"]:
			var selector:Dictionary=move["selector"];var where:String=id+"/"+str(n)+"/"+str(selector["turn"])
			var before:String=digest(state);var v:Dictionary=m.view(state)
			if not check(v.get("ok",false),"Actual source battle view refused "+where+" "+v.get("error","")):break
			var scene:Dictionary=v["scene"].duplicate(true);var enabled:int=0
			for option in scene["options"]:
				if option["supported"] and option["available"]:
					enabled+=1
					if not check(option["selector"]==selector,"Wrong supported source command "+where):break
				elif not deny(m,state,option["selector"]):break
				option.erase("supported");option.erase("reason")
			if not failed.is_empty():break
			if not check(enabled==1 and digest(scene)==move["viewSha"],"Exact source battle scene mismatch "+where):break
			views+=1
			var stale=selector.duplicate(true);stale["turn"]+=1
			var foreign=selector.duplicate(true);foreign["encounterId"]=99
			var fake=selector.duplicate(true);fake["key"]="forged"
			if not deny(m,state,stale) or not deny(m,state,foreign) or not deny(m,state,fake):break
			var corrupt:Dictionary=state.duplicate(true);corrupt["arc"]["fight"]["hp"]+=1
			if not deny(m,corrupt,selector):break
			r=m.apply(state,selector,rng)
			if not check(r.get("ok",false) and r.get("requiresWorldSync",false) and r.get("rngCalls")==0 and move["n"]==0 and move["rng"].is_empty() and rng_calls==0 and digest(state)==before,"Actual source turn refused "+where+" "+r.get("error","")):break
			state=r["state"];turns+=1
			var settled:bool=not state["arc"].has("fight")
			if not groups(state,move["afterGroups"],where,settled):break
			if not settled and not check(digest(state)==move["afterSha"],"Exact nonterminal source fingerprint "+where):break
		if not failed.is_empty():break
		if not check(not state["arc"].has("fight") and state["arc"]["id"]==next and state["arc"]["rewards"].has(n),"Real source settlement not reached "+id) or not deny(m,state,{"kind":"encounter-key","key":"art","encounterId":n,"turn":1}):break
	if failed.is_empty():
		check(starts==14 and turns==91 and views==91 and rng_calls==0 and origins.size()==7 and shared_matches==28,"Actual unique-origin combat coverage mismatch")
		for id in origins:check(origins[id]==2,"Each source origin should supply both normal boss entries")
	_finish()
func _finish()->void:
	if failed.is_empty():
		print("PASS actual "+("failed-wax" if failed_wax_fixture else "unique-origin")+" combat callbacks: 7 genuine source origins, ",starts," original squad/colossus starts, ",turns," actual source commands, ",views," exact source views, ",group_matches," exact full-group hashes, ",shared_matches," settlement-owned shared sync differences, ",refusals," atomic refusals; zero RNG, source-only isolated probes (not live continuity)")
		quit(0)
	else:printerr("FAIL unique-origin combat: "+failed);quit(1)
