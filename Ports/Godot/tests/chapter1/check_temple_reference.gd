extends SceneTree
const Chapter=preload("res://runtime/chapter1/engine.gd")
const Temple=preload("res://runtime/chapter1/events_temple.gd")
var error_message: String=""
var actions:int=0
var view_count:int=0
var context_count:int=0
var rng_calls:int=0

func _initialize()->void:
	call_deferred("_run")

func _check(ok:bool,msg:String)->bool:
	if not ok and error_message.is_empty():error_message=msg
	return ok

func _compare_state(s:Dictionary,expected:Dictionary,where:String)->bool:
	if not _check(s.size()==expected.size(),"State groups differ "+where+" actual="+JSON.stringify(s.keys())+" expected="+JSON.stringify(expected.keys())):return false
	for key in expected:
		if not _check(s.has(key) and JSON.stringify(s[key]).sha256_text()==expected[key],"State hash mismatch "+where+" / "+key+" actual="+JSON.stringify(s.get(key))+" sha="+JSON.stringify(s.get(key)).sha256_text()+" expected="+expected[key]):return false
	return true

func _compare_view(result:Dictionary,expected:Dictionary,where:String,allow:bool=true)->bool:
	if not _check(result.get("ok",false),"View refused "+where+" "+result.get("error","")):return false
	var scene:Dictionary=result["scene"]
	var choices:Array=[]
	for row in scene["options"]:
		if not _check(row["available"] and row["supported"]==allow,"Choice capability differs "+where+" "+JSON.stringify(row)):return false
		choices.append({"choiceId":row["selector"]["choiceId"],"to":row["to"],"textSha256":row["label"].sha256_text()})
	var actual={"titleSha256":scene["title"].sha256_text(),"speakerSha256":scene["speaker"].sha256_text(),"textSha256":scene["text"].sha256_text(),"actorIds":scene["actorIds"],"art":scene["art"],"choices":choices}
	view_count+=1
	return _check(JSON.stringify(actual)==JSON.stringify(expected),"Temple view differs "+where+" actual "+JSON.stringify(actual)+" expected "+JSON.stringify(expected))

func _choice(id:String)->Dictionary:return {"kind":"choice","choiceId":id}
func _visit(id:String)->Dictionary:return {"kind":"visit","placeId":id}

func _rng()->float:
	rng_calls+=1
	return 0.93

func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected snapshot and temple hash-reference paths");quit(1);return
	var stream=FileAccess.open(args[1],FileAccess.READ)
	if stream==null:printerr("Missing hash reference");quit(1);return
	var fixture:Dictionary=JSON.parse_string(stream.get_as_text())
	if not _check(fixture.get("format")=="venus-g2-temple-sha-parity","Wrong temple fixture type"):_finish();return
	var engine=Chapter.new()
	if not _check(engine.load_snapshot(args[0],fixture["source"]["snapshotSha256"]),engine.last_error):_finish();return
	var temple=Temple.new(engine.book,engine.core,engine.city)
	var first_hub:Dictionary={}
	for context in fixture["cases"]:
		var result=engine.enter_from_g1(context["prologueChoices"])
		if not _check(result.get("ok",false),result.get("error","")):break
		for id in [context["career"],context["motive"]]:
			result=engine.apply(result["state"],_choice(id),_rng)
			if not _check(result.get("ok",false),result.get("error","")):break
		if not error_message.is_empty():break
		if not context["philo"].is_empty():
			result=engine.apply(result["state"],_visit("library"),_rng)
			if not _check(result.get("ok",false),result.get("error","")):break
			for id in context["philo"]:
				result=engine.apply(result["state"],_choice(id),_rng)
				if not _check(result.get("ok",false),"Prior native Philo failed: "+result.get("error","")):break
		if not error_message.is_empty():break
		result=engine.apply(result["state"],_visit("temple"),_rng)
		if not _check(result.get("ok",false),result.get("error","")):break
		var hub:Dictionary=result["state"]
		if first_hub.is_empty():first_hub=hub.duplicate(true)
		var where="context "+str(context_count)
		if not _compare_state(hub,context["initial"],where+" registered temple"):break
		for trace in context["traces"]:
			var s:Dictionary=hub.duplicate(true)
			for step in trace["steps"]:
				var id:String=step["choiceId"]
				var at=where+" "+id+" "+JSON.stringify(trace["seq"])
				if step["view"]!=null and not _compare_view(temple.view(s),step["view"],at):break
				var original=JSON.stringify(s)
				var invalid=temple.enter(s,_choice("unknown.temple.choice")) if step["kind"]=="enter" else temple.apply(s,_choice("unknown.temple.choice"),_rng)
				if not _check(not invalid.get("ok",false) and JSON.stringify(s)==original,"Illegal action mutated state "+at):break
				if step["kind"]=="enter":
					if not _check(temple.entry_status(s,_choice(id)).get("ok",false) and JSON.stringify(s)==original,"Pure entry capability differs "+at+" status="+JSON.stringify(temple.entry_status(s,_choice(id)))+" flags="+JSON.stringify(s["flags"])):break
					result=temple.enter(s,_choice(id))
				else:
					result=temple.apply(s,_choice(id),_rng)
				if not _check(result.get("ok",false),"Temple route rejected "+at+" "+result.get("error","")):break
				if not _check(JSON.stringify(s)==original and result["rngCalls"]==0,"Input changed or RNG used "+at):break
				s=result["state"]
				if not _compare_state(s,step["after"],at):break
				actions+=1
			if not error_message.is_empty():break
			if not _check(s["node"]=="hub" and s["actions"]==trace["actions"] and bool(s["flags"].get("prayer",false))==trace["prayerOwned"] and bool(s["flags"].get("prayerRead",false))==trace["prayerRead"] and s["canon336"]["witness"]["original"]==trace["original"] and bool(s["flags"].get("Lucien_ForeheadTestimony",false))==trace["testimony"] and s["Knowledge"]["private_prayer_kept"]==trace["privatePrayerKept"],"Prayer ownership incorrectly promoted to later testimony "+where):break
			if trace["prayerOwned"] and not _check(not temple.entry_status(s,_choice("hub.temple.lucien")).get("ok",false),"Repeated completed initial encounter accepted"):break
		if not error_message.is_empty():break
		context_count+=1
	# Later bridge view corresponds to actual JS path but is read-only here. No
	# seeded state is ever accepted as a proof of native executable reachability.
	if error_message.is_empty():
		var later=first_hub.duplicate(true)
		later["node"]="lucien";later["place"]="gate";later["actions"]=3;later["day"]=2;later["slot"]=1
		_compare_view(temple.view(later),fixture["lateView"],"actual JS late bridge view only",false)
		_check(not temple.apply(later,_choice("lucien.01"),_rng).get("ok",false),"Later bridge accepted without time hooks")
		var malformed=first_hub.duplicate(true)
		malformed["web"]["bonds"].erase("lucien")
		_check(not temple.entry_status(malformed,_choice("hub.temple.lucien")).get("ok",false),"Missing Lucien bond accepted")
		var incompatible=first_hub.duplicate(true)
		incompatible["life"]["team"].append("philo")
		_check(not temple.entry_status(incompatible,_choice("hub.temple.lucien")).get("ok",false),"Unproved companion overlay accepted")
		_check(not temple.entry_status(first_hub,_choice("hub.gate.lucien")).get("ok",false),"Wrong place or unsupported gate ID accepted")
	_check(actions==2139 and context_count==69 and rng_calls==0,"Wrong temple coverage or RNG usage")
	_finish()

func _finish()->void:
	if error_message.is_empty():
		print("PASS G2 temple: ",context_count," native registered contexts, ",actions," exact JS state-group transitions, ",view_count," view comparisons, source prayer custody not later testimony, fail-closed scope and zero RNG")
		quit(0)
	else:
		printerr("FAIL G2 temple: "+error_message)
		quit(1)
