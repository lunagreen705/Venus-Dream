extends SceneTree
const Scene=preload("res://ui/chapter1.tscn")
func _initialize()->void:call_deferred("_run")
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=3:printerr("Need snapshot, registration/hub fixture, event fixture");quit(1);return
	var file=FileAccess.open(args[1],FileAccess.READ)
	if file==null:printerr("No fixture");quit(1);return
	var fixture: Dictionary=JSON.parse_string(file.get_as_text())
	var ui=Scene.instantiate()
	root.add_child(ui)
	if not ui.configure(args[0],fixture["source"]["App/venus.json"]):
		printerr(ui.status.text);quit(1);return
	var steps=0
	while ui.phase=="prologue" and steps<12:
		if ui.options.get_child_count()==0:printerr("No native option");quit(1);return
		ui.options.get_child(0).pressed.emit()
		steps+=1
	if ui.phase!="chapter1" or ui.state["node"]!="guild" or ui.options.get_child_count()!=7:
		printerr("Failed actual G1-to-G2 guild handoff");quit(1);return
	ui.options.get_child(6).pressed.emit()
	if ui.state["node"]!="guild2" or ui.options.get_child_count()!=3:
		printerr("Failed native career selection");quit(1);return
	ui.options.get_child(1).pressed.emit()
	if ui.state["node"]!="hub" or not ui.state["flags"].get("registered",false):
		printerr("Failed native motive selection");quit(1);return
	var expected: Dictionary=fixture["samples"][0]["careers"][6]["answers"][1]["after"]
	for key in expected:
		if JSON.stringify(ui.state[key]).sha256_text()!=expected[key]:
			printerr("Native UI trace differs at "+key);quit(1);return
	if ui.options.get_child_count()==0 or ui.locations.get_child_count()!=8 or ui.schedule_button.disabled or ui.schedule_text.text.is_empty():
		printerr("Actual city controls or schedule missing");quit(1);return
	var before=JSON.stringify(ui.state)
	if ui.command({"kind":"choice","choiceId":"hub.02"}) or JSON.stringify(ui.state)!=before:
		printerr("Unimplemented hub command not blocked");quit(1);return
	for option in ui.options.get_children():
		if not option.disabled:
			printerr("Unintegrated story command enabled");quit(1);return
	if not compare_hub(ui.engine.view(ui.state),fixture["integratedHub"]["view"]):
		printerr("Initial native hub view differs");quit(1);return
	var visited: int=0
	for proof in fixture["integratedHub"]["visits"]:
		if proof["placeId"]==ui.state["place"]:continue
		var found: Button=null
		for button in ui.locations.get_children():
			if button.get_meta("selector").get("placeId")==proof["placeId"]:found=button;break
		if found==null or found.disabled:
			printerr("Missing valid location selector");quit(1);return
		found.pressed.emit()
		if ui.state["place"]!=proof["placeId"] or not compare_hub(ui.engine.view(ui.state),proof["view"]):
			printerr("Native city view differs at "+proof["placeId"]);quit(1);return
		for key in proof["state"]:
			if JSON.stringify(ui.state[key]).sha256_text()!=proof["state"][key]:
				printerr("Free visit changed state unexpectedly at "+key);quit(1);return
		visited+=1
	# Fresh real authored route for the independently verified events slice.
	var event_file=FileAccess.open(args[2],FileAccess.READ)
	if event_file==null:printerr("No event fixture");quit(1);return
	var event_fixture: Dictionary=JSON.parse_string(event_file.get_as_text())
	if event_fixture["source"]["snapshotSha256"]!=fixture["source"]["App/venus.json"] or event_fixture["source"]["gameSha256"]!=fixture["source"]["App/game.html"]:
		printerr("Event fixture fingerprints differ");quit(1);return
	if not ui.restart():printerr("Cannot start fresh event trace");quit(1);return
	for id in event_fixture["prologueChoices"]+["guild.01","guild2.01"]:
		if not click(ui.options,{"kind":"choice","choiceId":id}):
			printerr("Actual fresh event path unavailable at "+id);quit(1);return
	if not click(ui.locations,{"kind":"visit","placeId":"library"}):
		printerr("Library location unavailable");quit(1);return
	for key in event_fixture["initialLibrary"]:
		if JSON.stringify(ui.state[key]).sha256_text()!=event_fixture["initialLibrary"][key]:
			printerr("Initial library state differs at "+key);quit(1);return
	var count=0
	for step in event_fixture["traces"][1]["steps"]:
		if not click(ui.options,{"kind":"choice","choiceId":step["choiceId"]}):
			printerr("Actual supported event button unavailable: "+step["choiceId"]);quit(1);return
		for key in step["after"]:
			if JSON.stringify(ui.state[key]).sha256_text()!=step["after"][key]:
				printerr("Native UI event trace differs at "+step["choiceId"]+"/"+key);quit(1);return
		count+=1
	if count!=5 or ui.state["node"]!="hub" or ui.state["actions"]!=2:
		printerr("Unexpected end of verified Philo/Folio route");quit(1);return
	print("PASS G2a native UI: fire to guild, seventh career and motive, complete first hub state/view hashes, ",visited," actual free map visits and read-only schedule, ",count," Philo/Folio transitions with full state hashes; unsupported actions blocked")
	quit(0)

func compare_hub(result: Dictionary,expected: Dictionary)->bool:
	if not result.get("ok",false): return false
	var view: Dictionary=result["scene"]
	var choices: Array=[]
	for row in view["options"]:
		choices.append({"selector":row["selector"],"textSha256":row["label"].sha256_text()})
	var proof={"titleSha256":view["title"].sha256_text(),"speakerSha256":view["speaker"].sha256_text(),
		"textSha256":view["text"].sha256_text(),"actorIds":view["actorIds"],"choices":choices}
	return normalize_fixture(proof)==normalize_fixture(expected)

func normalize_fixture(value: Variant)->Variant:
	if value is float and int(value)==value:return int(value)
	if value is Dictionary:
		var out: Dictionary={}
		for key in value:out[key]=normalize_fixture(value[key])
		return out
	if value is Array:
		var out: Array=[]
		for item in value:out.append(normalize_fixture(item))
		return out
	return value

func click(container:Container,selector:Dictionary)->bool:
	for button in container.get_children():
		if button.get_meta("selector")==selector and not button.disabled:
			button.pressed.emit()
			return true
	return false
