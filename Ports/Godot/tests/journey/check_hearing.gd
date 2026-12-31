extends SceneTree
const Hearing=preload("res://runtime/journey/hearing.gd")
var failed:String=""
var actions:int=0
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
func hash_json(v:Variant)->String:return JSON.stringify(v).sha256_text()
func projection(s:Dictionary)->Dictionary:
	var a:Dictionary=s["arc"]
	var out:Dictionary={"node":s["node"],"arc":{},"knowledge":{},"trust":s["WorldState"]["journey"]["public_trust"],"antagonists":s["PartyAndCast"]["antagonists"]}
	for k in ["id","part","round","score","pair","exhibits","proofSources","allies","trialRecord","flipped","fates"]:
		if a.has(k):out["arc"][k]=a[k]
	out["arc"]["noteSha"]=hash_json(a["note"])
	out["arc"]["journalSha"]=hash_json(a["journal"])
	for k in ["trial_sources","trial_record","trial_links","trial_draft"]:
		out["knowledge"][k]=s["Knowledge"][k]
	out["knowledge"]["trial_exhibits_sha"]=hash_json(s["Knowledge"]["trial_exhibits"])
	return out
func no_rng()->float:
	failed="Unexpected hearing RNG"
	return 0.93
func illegal(h:RefCounted,s:Dictionary,sel:Dictionary,where:String)->bool:
	var before:String=JSON.stringify(s)
	var result:Dictionary=h.apply(s,sel,no_rng)
	rejected+=1
	return check(not result.get("ok",false) and result.get("not_supported",false) and result.get("rngCalls",-1)==0 and JSON.stringify(s)==before and not result.has("state"),"Illegal command allowed or mutated state "+where)
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected pinned snapshot and hearing oracle paths");quit(1);return
	var file=FileAccess.open(args[1],FileAccess.READ)
	if file==null:printerr("Missing hearing fixture");quit(1);return
	var fixture:Dictionary=normalize(JSON.parse_string(file.get_as_text()))
	file=FileAccess.open(args[0],FileAccess.READ)
	if file==null:printerr("Missing snapshot");quit(1);return
	if not check(FileAccess.get_sha256(args[0])==fixture["source"]["snapshotSha256"],"Snapshot hash mismatch"):_finish();return
	var book:Dictionary=JSON.parse_string(file.get_as_text())
	var hearing=Hearing.new(book)
	var book_before:String=hash_json(book)
	for c in fixture["cases"]:
		var s:Dictionary=c["initial"].duplicate(true)
		var where:String=c["id"]
		for step in c["steps"]:
			var before:String=JSON.stringify(s)
			var view:Dictionary=hearing.view(s)
			if not check(view.get("ok",false),"View refused "+where+" "+view.get("error","")):break
			if not check(hash_json(view["scene"])==step["viewSha"],"Public view hash mismatch "+where+" "+step["selector"]["choiceId"]+" actual "+hash_json(view["scene"])):break
			# The current presentation never exports hidden names/IDs or
			# correct-pair / held-score calculation. A sealed slot is two fields.
			var board:Dictionary=view["scene"]["hearing"]
			if not check(not board.has("held") and not board.has("required") and not board.has("result"),"Answer disclosure"):break
			var hidden_ok:bool=true
			for k in range(6):
				if not s["arc"]["exhibits"][k]:
					hidden_ok=hidden_ok and board["slots"][k]=={"held":false,"label":"未收錄的證物"}
			if not check(hidden_ok,"Unheld evidence leaked"):break
			if not illegal(hearing,s,{"kind":"choice","choiceId":view["scene"]["journeyKey"]+"/clear","stamp375":step["selector"]["stamp375"]},where+"/fake-clear"):break
			var stale:Dictionary=step["selector"].duplicate(true)
			stale["stamp375"]+="x"
			if not illegal(hearing,s,stale,where+"/stale"):break
			var forged:Dictionary=step["selector"].duplicate(true)
			forged["choiceId"]=view["scene"]["journeyKey"]+"/unavailable"
			if not illegal(hearing,s,forged,where+"/forged"):break
			var result:Dictionary=hearing.apply(s,step["selector"],no_rng)
			if not check(result.get("ok",false),"Reducer rejected "+where+" "+result.get("error","")):break
			if not check(result.get("requiresWorldSync",false) and result.get("scope")=="hearing-only" and result.get("rngCalls",-1)==0 and JSON.stringify(s)==before,"Purity, scope or RNG violation "+where):break
			s=result["state"]
			var actual:Dictionary=projection(s)
			if not check(hash_json(actual)==hash_json(step["after"]),"Projected state mismatch "+where+" "+step["selector"]["choiceId"]+" actual "+JSON.stringify(actual)):break
			actions+=1
			if step.has("nextViewSha"):
				var last_view:Dictionary=hearing.view(s)
				if not check(last_view.get("ok",false) and hash_json(last_view["scene"])==step["nextViewSha"],"Next view mismatch "+where):break
			if s["arc"]["id"]=="breakout":
				if not check(not hearing.view(s).get("ok",false),"Breakout view improperly supported"):break
				if not illegal(hearing,s,{"kind":"choice","choiceId":"p3.breakout/squad","stamp375":"3-"},where+"/breakout"):break
		if not failed.is_empty():break
	if failed.is_empty():
		var full:Dictionary=fixture["cases"][0]["initial"].duplicate(true)
		var first:Dictionary=hearing.apply(full,{"kind":"choice","choiceId":"p3.trial.prayer/proof_forehead","stamp375":"0-"},no_rng)["state"]
		var selected:Dictionary=hearing.apply(first,{"kind":"choice","choiceId":"p3.trial.prayer/proof_lime","stamp375":"0-0"},no_rng)["state"]
		check(illegal(hearing,selected,{"kind":"choice","choiceId":"p3.trial.prayer/proof_staff","stamp375":"0-0-1"},"third proof"),"Third proof permitted")
		check(illegal(hearing,selected,{"kind":"choice","choiceId":"p3.trial.prayer/pass","stamp375":"0-0-1"},"full-pass"),"Pass with two proofs")
		var withdrawn:Dictionary=hearing.apply(selected,{"kind":"choice","choiceId":"p3.trial.prayer/proof_lime","stamp375":"0-0-1"},no_rng)["state"]
		check(illegal(hearing,withdrawn,{"kind":"choice","choiceId":"p3.trial.prayer/submit","stamp375":"0-0"},"one-submit"),"Submit with one proof")
		var replacement:Dictionary=hearing.apply(withdrawn,{"kind":"choice","choiceId":"p3.trial.prayer/proof_staff","stamp375":"0-0"},no_rng)["state"]
		illegal(hearing,replacement,fixture["stale"]["selector"],"actual JS stale submit")
		var malformed:Dictionary=full.duplicate(true)
		malformed["arc"]["pair"]=[0,0]
		check(not hearing.view(malformed).get("ok",false),"Duplicate proof draft accepted")
		malformed=full.duplicate(true);malformed["arc"]["score"]=6
		check(not hearing.view(malformed).get("ok",false),"Forged score accepted")
		malformed=full.duplicate(true);malformed["arc"]["sample"]=true
		check(not hearing.view(malformed).get("ok",false),"Sample state accepted")
		var patched:Dictionary=book.duplicate(true);patched["project"]["journeyPatches"]={"schema":1,"rows":[]}
		check(not Hearing.new(patched).view(full).get("ok",false),"Unsupported author patch was silently ignored")
		var empty:Dictionary={}
		for c in fixture["cases"]:
			if c["id"]=="empty":empty=c["initial"]
		illegal(hearing,empty,{"kind":"choice","choiceId":"p3.trial.prayer/proof_forehead","stamp375":"0-"},"unheld proof")
	check(actions==236,"Wrong transition coverage")
	check(hash_json(book)==book_before,"Snapshot mutated")
	_finish()
func _finish()->void:
	if failed.is_empty():
		print("PASS G3 hearing: ",actions," source-derived steps / 67 scoped cases; ",rejected," rejected commands; exact public view and local hearing projection hashes; zero RNG; world sync and breakout explicitly unimplemented")
		quit(0)
	else:
		printerr("FAIL G3 hearing: "+failed)
		quit(1)
