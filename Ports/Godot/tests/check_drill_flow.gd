extends SceneTree
const Combat=preload("res://runtime/chapter1/combat.gd")
const ChapterEngine=preload("res://runtime/chapter1/engine.gd")
const Core=preload("res://runtime/chapter1/state.gd")
var failure: String=""
var rng_calls:=0
var refusal_count:=0
var model: RefCounted
var old_default: RefCounted
var old_settlement: RefCounted
var n: RefCounted

func _need(ok: bool, message: String) -> bool:
	if not ok and failure.is_empty(): failure=message
	return ok

func _groups(state: Dictionary, expected: Dictionary, label: String) -> bool:
	if not _need(state.size()==expected.size(),"State key count "+label): return false
	for key in expected:
		if not _need(state.has(key) and JSON.stringify(n.normalized(state[key])).sha256_text()==expected[key],"Mismatch "+label+"/"+key): return false
	return true

func _view(state: Dictionary, expected: Dictionary, label: String, battle: bool=false) -> bool:
	var result: Dictionary=model.view(state)
	if not _need(result.get("ok",false),label+" view: "+result.get("error","")): return false
	var scene: Dictionary=result["scene"]
	if not _need(scene["node"]==state["node"],"Wrong scene "+label): return false
	var choices: Array=[]
	if not battle:
		for option in scene["options"]:
			choices.append({"selector":option["selector"],"labelSha256":option["label"].sha256_text(),"hintSha256":option.get("hint","").sha256_text()})
	else:
		if not _need(scene["options"].size()==6,"Battle command count"): return false
	var actual={"titleSha256":scene["title"].sha256_text(),"speakerSha256":scene["speaker"].sha256_text(),"textSha256":scene["text"].sha256_text(),"actorIds":scene["actorIds"],"choices":choices}
	return _need(JSON.stringify(actual)==JSON.stringify(n.normalized(expected)),"View hashes or selector ordering "+label)

func _rng() -> float:
	rng_calls+=1
	return 0.42

func _take(state: Dictionary,selector: Dictionary,enter: bool=false) -> Dictionary:
	var before=state.duplicate(true)
	var result: Dictionary=model.enter(state,selector,_rng) if enter else model.apply(state,selector,_rng)
	if not _need(JSON.stringify(state)==JSON.stringify(before),"Input mutated"): return {}
	if not _need(result.get("ok",false),"Source transition rejected: "+result.get("error","")): return {}
	if not _need(result.get("rngCalls",-1)==0 and rng_calls==0,"Unexpected combat RNG consumption"): return {}
	return result["state"]

func _deny(engine: RefCounted,state: Dictionary,selector: Dictionary,enter: bool=false) -> bool:
	var before=state.duplicate(true)
	var result: Dictionary=engine.enter(state,selector,_rng) if enter else engine.apply(state,selector,_rng)
	refusal_count+=1
	return _need(not result.get("ok",false) and JSON.stringify(state)==JSON.stringify(before) and JSON.stringify(result.get("state"))==JSON.stringify(before) and result.get("rngCalls")==0 and rng_calls==0,"Unsupported/forged transition was not atomic")

func _dyn(to: String,index: int) -> Dictionary:
	return {"kind":"dynamic","key":null,"to":to,"occurrence":index}

func _initialize() -> void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=4 or args[0]!="--snapshot" or args[2]!="--fixture": printerr("Required --snapshot FILE --fixture FILE");quit(2);return
	var book: Variant=JSON.parse_string(FileAccess.get_file_as_string(args[1]))
	var fixture: Variant=JSON.parse_string(FileAccess.get_file_as_string(args[3]))
	if not book is Dictionary or not fixture is Dictionary or fixture.get("format")!="venus-g2c-drill-flow" or fixture.get("schemaVersion")!=1 or FileAccess.get_sha256(args[1])!=fixture.get("source",{}).get("snapshotSha256"):
		printerr("Wrong G2c drill flow fixture");quit(2);return
	n=Core.new(book)
	model=Combat.new(book,true,true)
	old_default=Combat.new(book)
	old_settlement=Combat.new(book,true)
	var engine=ChapterEngine.new()
	if not _need(engine.load_snapshot(args[1],fixture["source"]["snapshotSha256"]),"Could not load source snapshot"): _finish();return
	var counts={"win":0,"loss":0,"leave":0,"iron_blood":0,"story":0,"battleTurns":0,"flowSteps":0,"cancelRoutes":0,"viewChecks":0}
	var entry={"kind":"choice","choiceId":"hub.yard.drill"}
	for context in fixture["contexts"]:
		var label: String=context["style"]+"/"+context["mode"]
		var initial: Dictionary=engine.enter_from_g1(context["prologueChoices"])
		if not _need(initial.get("ok",false),"Native real prologue entry"):break
		var career: Dictionary=engine.apply(initial["state"],{"kind":"choice","choiceId":"guild.01"},_rng)
		if not _need(career.get("ok",false),"Native warrior registration"):break
		var registered: Dictionary=engine.apply(career["state"],{"kind":"choice","choiceId":"guild2.01"},_rng)
		if not _need(registered.get("ok",false),"Native registration motive"):break
		var hub: Dictionary=registered["state"]
		if not _groups(hub,context["registered"],label+"/registered"):break
		# Control the initial difficulty with the actual JS difficulty337 pre-
		# transition projection (only WorldState.difficulty changes). This is
		# a test setup, not a claim of a difficulty-picker native UI.
		hub["WorldState"]["difficulty"]=context["mode"]
		var visit: Dictionary=engine.apply(hub,{"kind":"visit","placeId":"yard"},_rng)
		if not _need(visit.get("ok",false),"Native yard visit"):break
		var start: Dictionary=visit["state"]
		if not _groups(start,context["start"],label+"/yard"):break
		if not _need(model.entry_status(start,entry).get("supported",false),"Live hub entry not supported "+label+": "+model.entry_status(start,entry).get("error","")):break
		if not _deny(old_default,start,entry,true) or not _deny(old_settlement,start,entry,true):break
		for invalid in ["wrong_place","spent_time","prior_gear","prior_visit","prior_flag","bad_selector","prior_energy","bad_world","prior_xp","forged_stat","forged_skill","forged_gold","wrong_motive"]:
			var bad=start.duplicate(true)
			var selector=entry.duplicate(true)
			match invalid:
				"wrong_place": bad["place"]="market"
				"spent_time": bad["actions"]=1
				"prior_gear": bad["pack"]["worn"]["weapon"]="knife"
				"prior_visit": bad["web"]["visits"]["philo"]=1
				"prior_flag": bad["flags"]["unproven_test"]=true
				"bad_selector": selector["occurrence"]=0
				"prior_energy": bad["energy337"]=1
				"bad_world": bad["WorldState"]={}
				"prior_xp": bad["path"]["xp"]=1
				"forged_stat": bad["attr"]["str"]+=1
				"forged_skill": bad["skills"].append("forged skill")
				"forged_gold": bad["gold"]+=1
				"wrong_motive": bad["history"].back()["text"]="Unproved motive"
			if not _deny(model,bad,selector,true): break
		if not failure.is_empty():break
		var intro: Dictionary=_take(start,entry,true)
		if intro.is_empty() or not _groups(intro,context["intro"],label+"/intro"):break
		if not _deny(model,intro,_dyn("hub",0)) or not _deny(model,intro,_dyn("battle",1)) or not _deny(model,intro,_dyn("battle",5)):break
		var forged=intro.duplicate(true)
		forged["history"].back()["text"]="invalid opening"
		if not _deny(model,forged,_dyn("battle",0)):break
		var cancel: Dictionary=_take(intro,_dyn("hub",1))
		if cancel.is_empty() or not _groups(cancel,context["cancel"],label+"/cancel") or not _view(cancel,context["cancelView"],label+"/cancel"):break
		var reopened: Dictionary=_take(cancel,entry,true)
		if reopened.is_empty() or not _groups(reopened,context["reentry"],label+"/reentry") or not _view(reopened,context["introView"],label+"/reentry"):break
		counts["cancelRoutes"]+=1;counts["flowSteps"]+=2;counts["viewChecks"]+=2
		for route in context["cases"]:
			var route_label=label+"/"+route["name"]
			if not _view(start,context["startView"],route_label+"/yard") or not _view(intro,context["introView"],route_label+"/intro"):break
			var options: Dictionary=model.view(intro)
			if not _need(options["scene"]["options"].map(func(x):return x["supported"])==[true,false,false,true],"Intro support gates"):break
			var state: Dictionary=_take(intro,_dyn("battle",0))
			if state.is_empty() or not _groups(state,route["battleStart"],route_label+"/battle") or not _view(state,route["battleView"],route_label+"/battle",true):break
			counts["flowSteps"]+=2;counts["viewChecks"]+=3
			for step in route["steps"]:
				var sel={"kind":"battle","commandId":step["cmd"]}
				var battle_view: Dictionary=model.view(state)
				if not _need(battle_view.get("ok",false),"Battle action view failed"): break
				var authorized: bool=false
				for option in battle_view["scene"]["options"]:
					if option["selector"]==sel and option["available"] and option["supported"]: authorized=true
				if not _need(authorized,"Actual JS selected command unavailable in native battle view"):break
				var next: Dictionary=_take(state,sel)
				if next.is_empty() or not _groups(next,step["after"],route_label+"/"+step["cmd"]):break
				state=next;counts["battleTurns"]+=1
			if not failure.is_empty(): break
			if not _need(state.get("node")=="report" and state["path"]["fights"].back()["outcome"]==route["outcome"],"Terminal route outcome"):break
			if not _view(state,route["reportView"],route_label+"/report"):break
			var report_view: Dictionary=model.view(state)
			if not _need(report_view["scene"]["options"][0]["supported"],"Report return not supported"):break
			if not _deny(old_settlement,state,_dyn("hub",0)) or not _deny(model,state,_dyn("hub",1)):break
			var bad_report=state.duplicate(true)
			bad_report["path"]["fights"][0]["summary"]="forged terminal history"
			if not _deny(model,bad_report,_dyn("hub",0)):break
			var returned: Dictionary=_take(state,_dyn("hub",0))
			if returned.is_empty() or not _groups(returned,route["returned"],route_label+"/return") or not _view(returned,route["returnedView"],route_label+"/return"):break
			if not _deny(model,returned,entry,true):break
			counts[route["outcome"]]+=1;counts[context["mode"]]+=1;counts["flowSteps"]+=1;counts["viewChecks"]+=2
		if not failure.is_empty():break
	_need(counts==n.normalized(fixture["counts"]),"Coverage incomplete")
	_finish(counts)

func _finish(counts: Dictionary={}) -> void:
	if not failure.is_empty():
		printerr("FAIL G2c ordinary drill flow: ",failure)
		quit(1)
	else:
		print("PASS G2c ordinary drill flow: 3 real prologue paths, 2 controlled difficulty modes, ",counts["win"]," wins / ",counts["loss"]," losses / ",counts["leave"]," retreats, ",counts["flowSteps"]," entry/cancel/return and ",counts["battleTurns"]," combat state-group transitions, ",counts["viewChecks"]," view comparisons, ",refusal_count," atomic refusals; zero RNG; no advanced/spare/gear/party or other jobs")
		quit(0)
