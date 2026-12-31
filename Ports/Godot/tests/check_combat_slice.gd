extends SceneTree
const Combat = preload("res://runtime/chapter1/combat.gd")
const State = preload("res://runtime/chapter1/state.gd")
var failures: int = 0
var normalized_helper: RefCounted
func _require(ok: bool, why: String) -> bool:
	if not ok:
		failures += 1
		if failures < 6: printerr("FAIL G2 combat slice: ", why)
	return ok
func _equal(a: Variant,b: Variant) -> bool:
	return JSON.stringify(normalized_helper.normalized(a)) == JSON.stringify(normalized_helper.normalized(b))
func _initialize() -> void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=4 or args[0]!="--snapshot" or args[2]!="--fixture":
		printerr("Required --snapshot FILE --fixture FILE");quit(2);return
	var book: Variant=JSON.parse_string(FileAccess.get_file_as_string(args[1]))
	var trace: Variant=JSON.parse_string(FileAccess.get_file_as_string(args[3]))
	if not book is Dictionary or not trace is Dictionary or trace.get("format")!="venus-g2-combat-slice" or trace.get("schemaVersion")!=1 or FileAccess.get_sha256(args[1])!=trace.get("source",{}).get("snapshotSha256"):
		printerr("Wrong independently generated combat fixture/snapshot");quit(2);return
	normalized_helper=State.new(book)
	var engine=Combat.new(book)
	var supported:=0;var blocked:=0;var terminal:=0;var state_count:=0
	for row in trace["states"]:
		var state: Dictionary=normalized_helper.normalized(row["state"])
		var before=state.duplicate(true)
		var view=engine.view(state)
		state_count+=1
		if not _require(view.get("ok",false),"source state not accepted "+str(state_count)): continue
		for k in ["node","title","speaker","text","actorIds"]:
			_require(_equal(view["scene"][k],row["scene"][k]),"visible scene mismatch "+k+" at "+str(state_count))
		var choices: Array=view["scene"]["options"]
		if _require(choices.size()==row["scene"]["options"].size(),"actual command list mismatch"):
			for i in range(choices.size()):
				var expected: Dictionary=row["scene"]["options"][i]
				_require(choices[i]["selector"]=={"kind":"battle","commandId":expected["id"]} and choices[i]["label"]==expected["label"] and choices[i]["available"]==expected["available"],"command display mismatch "+expected["id"])
		for c in row["cases"]:
			var calls=[0]
			var returned=engine.apply(state,{"kind":"battle","commandId":c["command"]},func(): calls[0]+=1;return 0.37)
			if c["ok"]:
				supported+=1
				_require(returned.get("ok",false),"expected supported "+c["command"]+" "+str(state_count))
				_require(_equal(returned["state"],c["expected"]),"full state differs "+c["command"]+" "+str(state_count))
			else:
				blocked+=1
				if c["jsTerminal"]: terminal+=1
				_require(not returned["ok"] and _equal(returned["state"],before) and not returned["error"].is_empty(),"unavailable/terminal must be atomically refused "+c["command"])
			if c["command"] in ["attack","skill","guard","observe","art","retreat"]:
				for opt in choices:
					if opt["selector"]["commandId"]==c["command"]: _require(opt["supported"]==returned["ok"],"advertised support disagrees with apply")
			_require(calls[0]==0 and returned["rngCalls"]==0 and _equal(state,before),"drill consumed RNG or changed input")
	var checks_count:=0
	for c in trace["checks"]:
		var state: Dictionary=normalized_helper.normalized(c["state"])
		var before=state.duplicate(true);var calls=[0];var values=c["values"]
		var result=engine.draw_check(state,normalized_helper.normalized(c["roll"]),func(): var i:int=calls[0];calls[0]+=1;return values[i] if i<values.size() else -1)
		_require(result["ok"] and _equal(result["result"],c["expected"]) and calls[0]==int(c["rngCalls"]) and result["rngCalls"]==int(c["rngCalls"]) and _equal(state,before),"fixed-RNG draw337 check mismatch")
		checks_count+=1
	var exemplar: Dictionary=normalized_helper.normalized(trace["states"][0]["state"])
	for mode in ["other_kind","equipment","specialty","outside_arc","wrong_energy","unknown_selector"]:
		var bad=exemplar.duplicate(true)
		var select={"kind":"battle","commandId":"attack"}
		match mode:
			"other_kind": bad["battle"]["kind"]="advancedDrill"
			"equipment": bad["pack"]["worn"]={"weapon":"sword"}
			"specialty": bad["path"]["track"]=0
			"outside_arc": bad["arc"]={"part":2}
			"wrong_energy": bad["battle"]["energy"]="not-int"
			"unknown_selector": select={"kind":"choice","choiceId":"not-authorized"}
		var copy=bad.duplicate(true);var calls=[0]
		var result=engine.apply(bad,select,func(): calls[0]+=1;return 0.5)
		_require(not result["ok"] and _equal(result["state"],copy) and _equal(bad,copy) and calls[0]==0,"scope refusal must not mutate or consume RNG "+mode)
	_require(supported==int(trace["coverage"]["supported"]) and blocked==int(trace["coverage"]["blocked"]) and terminal==int(trace["coverage"]["terminal"]) and supported>0 and terminal>0 and checks_count==trace["checks"].size(),"oracle coverage counts differ")
	if failures:
		printerr("FAIL native G2 combat slice cases: ",failures);quit(1)
	else:
		print("PASS G2 combat slice: ",supported," nonterminal full-state turns, ",blocked," atomic refusals (",terminal," JS settlements intentionally unsupported), ",checks_count," fixed-RNG gearless checks, ",state_count," views; not full combat")
		quit(0)
