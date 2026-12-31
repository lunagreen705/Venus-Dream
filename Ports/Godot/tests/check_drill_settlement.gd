extends SceneTree
const Combat=preload("res://runtime/chapter1/combat.gd")
const State=preload("res://runtime/chapter1/state.gd")
var failed:=0
func _need(ok: bool,msg: String)->bool:
	if not ok:
		failed+=1
		if failed<6: printerr("FAIL G2b drill: ",msg)
	return ok
func _initialize()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=4 or args[0]!="--snapshot" or args[2]!="--fixture": printerr("Required --snapshot FILE --fixture FILE");quit(2);return
	var book: Variant=JSON.parse_string(FileAccess.get_file_as_string(args[1]))
	var fixture: Variant=JSON.parse_string(FileAccess.get_file_as_string(args[3]))
	if not book is Dictionary or not fixture is Dictionary or fixture.get("format")!="venus-g2b-drill-settlement" or fixture.get("schemaVersion")!=1 or FileAccess.get_sha256(args[1])!=fixture.get("source",{}).get("snapshotSha256"):
		printerr("Wrong G2b drill source fixture");quit(2);return
	var n=State.new(book)
	var baseline=Combat.new(book)
	var engine=Combat.new(book,true)
	var counts={"win":0,"loss":0,"leave":0,"iron_blood":0,"story":0,"turns":0}
	for route in fixture["paths"]:
		var state: Dictionary=n.normalized(route["initial"])
		counts[route["mode"]]+=1
		var route_ok=true
		for i in range(route["moves"].size()):
			var move: Dictionary=route["moves"][i]
			var before=state.duplicate(true);var rng_calls=[0]
			var selector={"kind":"battle","commandId":move["command"]}
			var r=engine.apply(state,selector,func():rng_calls[0]+=1;return 0.4)
			if not _need(r["ok"],route["name"]+"/"+route["mode"]+" step "+str(i)+": "+r["error"]): route_ok=false;break
			_need(JSON.stringify(state)==JSON.stringify(before) and rng_calls[0]==0 and r["rngCalls"]==0,"input mutated or RNG consumed")
			var expected: Dictionary=move["expected"]
			_need(r["state"].size()==expected.size(),"full state-group key count differs")
			for k in expected:
				if not _need(r["state"].has(k) and JSON.stringify(n.normalized(r["state"][k])).sha256_text()==expected[k],route["name"]+"/"+route["mode"]+" step "+str(i)+" group "+k): route_ok=false;break
			if not route_ok:break
			if i==route["moves"].size()-1:
				var old=baseline.apply(before,selector)
				_need(not old["ok"] and JSON.stringify(old["state"])==JSON.stringify(before),"G2a default must remain closed at settlement")
			state=r["state"]
			counts["turns"]+=1
		if not route_ok:continue
		if not _need(state.get("node")=="report" and state.get("battle")==null,"did not reach source report boundary"):continue
		var fight: Dictionary=state["path"]["fights"].back()
		_need(fight["outcome"]==route["outcome"],"wrong report mode")
		counts[route["outcome"]]+=1
		var view=engine.view(state)
		if not _need(view["ok"],"source report view unavailable"):continue
		var scene: Dictionary=view["scene"]
		var expected_view: Dictionary=route["report"]
		_need(scene["title"].sha256_text()==expected_view["titleSha256"] and scene["speaker"].sha256_text()==expected_view["speakerSha256"] and scene["text"].sha256_text()==expected_view["textSha256"] and scene["actorIds"]==expected_view["actorIds"],"report text/cast mismatch")
		_need(scene["options"].size()==1 and scene["options"][0]["label"]==expected_view["label"] and not scene["options"][0]["supported"],"report hub return must remain visibly closed")
		var forged=state.duplicate(true)
		forged["path"]["fights"][0]["summary"]="forged report"
		_need(not engine.view(forged)["ok"],"forged report summary accepted")
		forged=state.duplicate(true)
		forged["path"]["xp"]+=1
		_need(not engine.view(forged)["ok"],"forged report mastery accepted")
		var exit=engine.apply(state,scene["options"][0]["selector"])
		_need(not exit["ok"] and JSON.stringify(exit["state"])==JSON.stringify(state),"unsupported report return advanced")
	var original: Dictionary=n.normalized(fixture["paths"][0]["initial"])
	for invalid in ["prior_trade","prior_fight","prior_visit","extra_flag","wrong_history","wrong_clock","wrong_ledger"]:
		var bad=original.duplicate(true)
		match invalid:
			"prior_trade": bad["pack"]["bag"]["bread"]=1
			"prior_fight": bad["WorldState"]["encounters"]["drill"]="negotiated"
			"prior_visit": bad["web"]["visits"]["philo"]=1
			"extra_flag": bad["flags"]["forged_unsupported"]=true
			"wrong_history": bad["history"].back()["text"]="Invalid test entry"
			"wrong_clock": bad["actions"]=1
			"wrong_ledger": bad["Knowledge"]["flags"]=["Encounter_drill_Kill"]
		var copy=bad.duplicate(true)
		var rejected=engine.apply(bad,{"kind":"battle","commandId":"retreat"})
		_need(not rejected["ok"] and JSON.stringify(bad)==JSON.stringify(copy) and JSON.stringify(rejected["state"])==JSON.stringify(copy) and rejected["rngCalls"]==0,"invalid terminal state accepted/mutated "+invalid)
	var status=engine.entry_status(original,{"kind":"dynamic","key":null,"to":"drill","occurrence":0})
	var enter=engine.enter(original,{"kind":"dynamic","key":null,"to":"drill","occurrence":0})
	_need(not status["supported"] and not enter["ok"] and JSON.stringify(enter["state"])==JSON.stringify(original),"entry must remain closed pending actual city→drill proof")
	_need(JSON.stringify(counts)==JSON.stringify(n.normalized(fixture["coverage"])),"terminal coverage mismatch")
	if failed: printerr("FAIL G2b drill terminal cases: ",failed);quit(1)
	else:
		print("PASS G2b explicit ordinary drill settlement: ",counts["win"]," wins / ",counts["loss"]," losses / ",counts["leave"]," retreats, ",counts["turns"]," full state-group hash turns, exact report views; entry/return and G2a default blocked")
		quit(0)
