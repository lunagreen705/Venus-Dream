extends SceneTree
const ChapterEngine=preload("res://runtime/chapter1/engine.gd")
var engine=ChapterEngine.new()
var failed: String=""
var jobs: int=0
var answers: int=0

func _initialize() -> void: call_deferred("_run")
func check(ok: bool,message: String)->bool:
	if not ok and failed.is_empty(): failed=message
	return ok

func compare_state(state: Dictionary,expected: Dictionary,route: String)->bool:
	if not check(state.size()==expected.size(),"State group count at "+route+": "+str(state.keys())+" expected "+str(expected.keys())): return false
	for key in expected:
		if not check(state.has(key),"Missing state group "+key+" at "+route): return false
		if not check(JSON.stringify(state[key]).sha256_text()==expected[key],"State hash mismatch "+route+"/"+key): return false
	return true

func compare_view(result: Dictionary,expected: Dictionary,route: String)->bool:
	if not check(result.get("ok",false),"Could not render "+route+": "+result.get("error","")): return false
	var scene: Dictionary=result["scene"]
	var labels: Array=[]
	for option in scene["options"]:
		labels.append({"choiceId":option["selector"]["choiceId"],"textSha256":option["label"].sha256_text()})
	var actual={"titleSha256":scene["title"].sha256_text(),"speakerSha256":scene["speaker"].sha256_text(),
		"textSha256":scene["text"].sha256_text(),"actorIds":scene["actorIds"],"choices":labels}
	return check(JSON.stringify(actual)==JSON.stringify(expected),"Visible view hash mismatch at "+route)

func _run() -> void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2: printerr("Expected snapshot and fixture absolute paths");quit(1);return
	var file=FileAccess.open(args[1],FileAccess.READ)
	if file==null: printerr("Missing registration fixture");quit(1);return
	var fixture: Variant=JSON.parse_string(file.get_as_text())
	if not fixture is Dictionary or fixture.get("format")!="venus-parity-g2a-registration" or fixture.get("schemaVersion")!=1:
		printerr("Invalid registration fixture");quit(1);return
	if not check(engine.load_snapshot(args[0],fixture["source"]["App/venus.json"]),engine.last_error):
		_finish();return
	if not check(not engine.apply({"node":"guild"},{"kind":"choice","choiceId":"guild.01"},func():return 0.4).get("ok",false),"Malformed registration state was accepted."):
		_finish();return
	for sample in fixture["samples"]:
		var route: String=sample["mode"]
		var entry=engine.enter_from_g1(sample["prologueChoices"])
		if not check(entry.get("ok",false),entry.get("error","")): break
		var guild: Dictionary=entry["state"]
		if not compare_state(guild,sample["atGuild"],route+"/guild") or not compare_view(engine.view(guild),sample["view"],route+"/guild"): break
		var before=JSON.stringify(guild)
		var reject=engine.apply(guild,{"kind":"choice","choiceId":"not-registered"},func():return 0.4)
		if not check(not reject.get("ok",false) and JSON.stringify(guild)==before,"Illegal registration choice mutated state."): break
		for job in sample["careers"]:
			var reg=engine.apply(guild,{"kind":"choice","choiceId":job["choiceId"]},func():return 0.4)
			if not check(reg.get("ok",false),reg.get("error","")): break
			jobs+=1
			var guild2: Dictionary=reg["state"]
			if not compare_state(guild2,job["after"],route+"/"+job["choiceId"]) or not compare_view(engine.view(guild2),job["view"],route+"/"+job["choiceId"]): break
			for answer in job["answers"]:
				var registered=engine.apply(guild2,{"kind":"choice","choiceId":answer["choiceId"]},func():return 0.4)
				if not check(registered.get("ok",false),registered.get("error","")): break
				answers+=1
				var hub: Dictionary=registered["state"]
				if not compare_state(hub,answer["after"],route+"/"+job["choiceId"]+"/"+answer["choiceId"]): break
				if not check(not engine.apply(hub,{"kind":"choice","choiceId":"hub.02"},func():return 0.4).get("ok",false),"Unimplemented hub command executed."): break
			if not failed.is_empty(): break
		if not failed.is_empty(): break
	check(jobs==21 and answers==63,"Wrong sample coverage.")
	_finish()

func _finish()->void:
	if failed.is_empty():
		print("PASS G2a native registration: 3 prologue paths, ",jobs," career selections, ",answers," motive selections, full state-group hashes and guild view hashes; reaches first hub, further unimplemented commands rejected")
		quit(0)
	else:
		printerr("FAIL G2a registration: "+failed)
		quit(1)
