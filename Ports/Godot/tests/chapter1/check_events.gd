extends SceneTree
const Chapter=preload("res://runtime/chapter1/engine.gd")
const City=preload("res://runtime/chapter1/city_schedule.gd")
const Events=preload("res://runtime/chapter1/events.gd")
var failed:String=""
var actions:int=0

func _initialize()->void:call_deferred("_run")
func check(ok:bool,msg:String)->bool:
	if not ok and failed.is_empty():failed=msg
	return ok
func compare_state(s:Dictionary,expected:Dictionary,where:String)->bool:
	if not check(s.size()==expected.size(),"State groups mismatch "+where):return false
	for k in expected:
		if not check(s.has(k) and JSON.stringify(s[k]).sha256_text()==expected[k],"State hash mismatch "+where+"/"+k+" digest "+JSON.stringify(s.get(k)).sha256_text()):return false
	return true
func compare_view(result:Dictionary,expected:Dictionary,where:String,allow_execute:bool=true)->bool:
	if not check(result.get("ok",false),"View refused "+where+" "+result.get("error","")):return false
	var scene:Dictionary=result["scene"]
	var choices:Array=[]
	for option in scene["options"]:
		if not check(option["available"] and option["supported"]==allow_execute,"Capability mismatch "+where):return false
		choices.append({"choiceId":option["selector"]["choiceId"],"textSha256":option["label"].sha256_text(),"to":option["to"]})
	var actual:Dictionary={"titleSha256":scene["title"].sha256_text(),"speakerSha256":scene["speaker"].sha256_text(),"textSha256":scene["text"].sha256_text(),"actorIds":scene["actorIds"],"art":scene["art"],"choices":choices}
	return check(JSON.stringify(actual)==JSON.stringify(expected),"View mismatch "+where+" "+JSON.stringify(actual))
func command(id:String)->Dictionary:return {"kind":"choice","choiceId":id}
func no_rng()->float:
	failed="Unexpected RNG"
	return 0.93
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected snapshot and oracle fixture paths");quit(1);return
	var file=FileAccess.open(args[1],FileAccess.READ)
	if file==null:printerr("Missing event oracle");quit(1);return
	var fixture:Dictionary=JSON.parse_string(file.get_as_text())
	var engine=Chapter.new()
	if not check(engine.load_snapshot(args[0],fixture["source"]["snapshotSha256"]),engine.last_error):_finish();return
	var core:RefCounted=engine.core
	var city=City.new(engine.book)
	var events=Events.new(engine.book,core,city)
	var result:Dictionary=engine.enter_from_g1(fixture["prologueChoices"])
	if not check(result.get("ok",false),result.get("error","")):_finish();return
	for id in ["guild.01","guild2.01"]:
		result=engine.apply(result["state"],command(id),no_rng)
		if not check(result.get("ok",false),result.get("error","")):_finish();return
	result=city.visit_place(result["state"],"library")
	if not check(result.get("ok",false),result.get("error","")):_finish();return
	var hub:Dictionary=result["state"]
	if not compare_state(hub,fixture["initialLibrary"],"initial"):_finish();return
	for trace in fixture["traces"]:
		var state:Dictionary=hub.duplicate(true)
		for step in trace["steps"]:
			if step["view"]!=null and not compare_view(events.view(state),step["view"],step["choiceId"]):break
			var immutable=JSON.stringify(state)
			var bad:Dictionary=events.enter(state,command("unavailable")) if step["kind"]=="enter" else events.apply(state,command("unavailable"),no_rng)
			if not check(not bad.get("ok",false) and JSON.stringify(state)==immutable,"Illegal command changed pre-state"):break
			if step["kind"]=="enter":
				if not check(events.entry_status(state,command(step["choiceId"])).get("ok",false) and JSON.stringify(state)==immutable,"Pure entry capability differs"):break
				if not check(not events.entry_status(state,command("unavailable")).get("ok",false),"Forged capability accepted"):break
			result=events.enter(state,command(step["choiceId"])) if step["kind"]=="enter" else events.apply(state,command(step["choiceId"]),no_rng)
			if not check(result.get("ok",false),"Event rejected "+step["choiceId"]+" "+result.get("error","")):break
			if not check(JSON.stringify(state)==immutable and result["rngCalls"]==0,"Event changed pre-state or RNG"):break
			state=result["state"]
			if not compare_state(state,step["after"],step["choiceId"]):break
			actions+=1
		if not failed.is_empty():break
	# Seeded read-only view comparison to actual late JS path (no native late clock claim).
	if failed.is_empty():
		var late=hub.duplicate(true)
		late["node"]="philo";late["place"]="inn";late["actions"]=2;late["day"]=2;late["slot"]=0
		compare_view(events.view(late),fixture["lateView"],"late inn view",false)
		check(not events.apply(late,command("philo.01"),no_rng).get("ok",false),"Late slot command allowed without hooks")
		var wrong=hub.duplicate(true)
		wrong["actions"]=2;wrong["day"]=2;wrong["place"]="library"
		check(not events.enter(wrong,command("hub.library.philo")).get("ok",false),"Closed library entry accepted")
		var malformed=hub.duplicate(true)
		malformed["web"].erase("bonds")
		check(not events.entry_status(malformed,command("hub.library.philo")).get("ok",false),"Invalid social state accepted")
		check(not events.enter(malformed,command("hub.library.philo")).get("ok",false),"Invalid event state advanced")
	check(actions==62,"Wrong coverage action count")
	_finish()
func _finish()->void:
	if failed.is_empty():
		print("PASS G2 Philo/folio events: ",actions," source-derived fresh-run transitions; full state group/view hashes; unavailable and late commands fail closed")
		quit(0)
	else:
		printerr("FAIL G2 events: "+failed)
		quit(1)
