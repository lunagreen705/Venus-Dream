extends SceneTree
## Complete actual native first chapter routes, no direct runtime state setup.
const Scene=preload("res://ui/chapter1.tscn")
var failure:String=""
var transitions:int=0
var views:int=0
var terminal_views:int=0
var routes:int=0
var refusals:int=0
var preludes:int=0
var reloads:int=0
var endings:Dictionary={}
func _initialize()->void:call_deferred("_run")
func check(ok:bool,message:String)->bool:
	if not ok and failure.is_empty():failure=message
	return ok
func choice(id:String)->Dictionary:return {"kind":"choice","choiceId":id}
func visit(id:String)->Dictionary:return {"kind":"visit","placeId":id}
func button_for(container:Container,selector:Dictionary)->Button:
	for button in container.get_children():
		if button.get_meta("selector")==selector:return button
	return null
func click(container:Container,selector:Dictionary)->bool:
	var button=button_for(container,selector)
	if button==null or button.disabled:return false
	button.pressed.emit()
	return true
func groups(s:Dictionary,expected:Dictionary,where:String)->bool:
	if not check(s.size()==expected.size(),"State groups differ "+where):return false
	for key in expected:
		if not check(s.has(key) and JSON.stringify(s[key]).sha256_text()==expected[key],"State hash differs "+where+"/"+key):return false
	return true
func refuse(ui:Control,selector:Dictionary,where:String)->bool:
	var button=button_for(ui.options,selector)
	var immutable=JSON.stringify(ui.state)
	var count:int=ui.accepted_commands.size()
	if not check(button==null or button.disabled,"Unverified button enabled "+where):return false
	if not check(not ui.command(selector) and JSON.stringify(ui.state)==immutable and ui.accepted_commands.size()==count,"Unverified command changed state/log "+where):return false
	refusals+=1
	return true
func compare_view(ui:Control,expected:Dictionary,where:String,terminal:bool=false)->bool:
	var result:Dictionary=ui.engine.view(ui.state)
	if not check(result.get("ok",false),"Scene unavailable "+where):return false
	var scene:Dictionary=result["scene"]
	if not check(ui.title_label.text==scene["title"] and ui.speaker_label.text==scene["speaker"] and ui.body.text==scene["text"] and ui.options.get_child_count()==scene["options"].size(),"Native visible scene differs "+where):return false
	var options:Array=[]
	for i in range(scene["options"].size()):
		var row:Dictionary=scene["options"][i]
		var button:Button=ui.options.get_child(i)
		if not check(row["available"] and button.get_meta("selector")==row["selector"] and button.text==str(i+1)+". "+row["label"] and button.disabled==not row["supported"],"Actual option differs "+where):return false
		options.append({"choiceId":row["selector"].get("choiceId"),"to":row["to"],"textSha256":row["label"].sha256_text(),"supported":row["supported"]})
		if not row["supported"] and not refuse(ui,row["selector"],"source option outside verified exit route "+where):return false
	var actual={"titleSha256":scene["title"].sha256_text(),"speakerSha256":scene["speaker"].sha256_text(),"textSha256":scene["text"].sha256_text(),"actorIds":scene["actorIds"],"art":scene["art"],"choices":options}
	if terminal:terminal_views+=1
	else:views+=1
	return check(JSON.stringify(actual)==JSON.stringify(expected),"Native source view hash differs "+where)
func take(ui:Control,action:Dictionary)->bool:
	if action.has("place"):
		var id:String=action["place"]
		if ui.state["place"]==id:
			var button=button_for(ui.locations,visit(id))
			return button!=null and button.disabled
		return click(ui.locations,visit(id))
	return click(ui.options,choice(action["choiceId"]))
func register(ui:Control,context:Dictionary)->bool:
	if not check(ui.restart(),"Fresh run restart failed"):return false
	for id in context["prologue"]+[context["career"],context["motive"]]:
		if not check(click(ui.options,choice(id)),"True registration option missing "+id):return false
	return true
func reach_truce(ui:Control,context:Dictionary)->bool:
	if not register(ui,context) or not refuse(ui,choice("hub.03"),"premature departure"):return false
	for action in context["prelude"]:
		if not check(take(ui,action),"Live chapter-one prelude failed"):return false
		preludes+=1
	return groups(ui.state,context["initial"],"actual retained prayer and signed truce") and check(not ui.engine.eligible_for_arc(ui.state),"Premature journey eligibility")
func roundtrip(ui:Control,expected:Dictionary)->bool:
	var state=JSON.stringify(ui.state)
	var commands=ui.accepted_commands.duplicate(true)
	var entry=ui.entry_path.duplicate(true)
	ui.save_slot.select(0)
	ui.save_button.pressed.emit()
	if not check(ui.status.text.contains("已儲存"),"Terminal save failed: "+ui.status.text):return false
	if not check(ui.restart(),"Restart before terminal load failed"):return false
	ui.load_button.pressed.emit()
	if not check(JSON.stringify(ui.state)==state and ui.accepted_commands==commands and ui.entry_path==entry and not ui.replay_blocked and ui.engine.eligible_for_arc(ui.state),"Terminal replay reload changed actual chapter state"):return false
	if not groups(ui.state,expected,"terminal after replay load"):return false
	reloads+=1
	return true
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Need snapshot and peaceful departure fixture");quit(1);return
	var test_data=OS.get_environment("XDG_DATA_HOME").trim_suffix("/")
	if not check(test_data.is_absolute_path() and ProjectSettings.globalize_path("user://").begins_with(test_data+"/"),"Requires fresh isolated XDG_DATA_HOME"):_finish();return
	var file=FileAccess.open(args[1],FileAccess.READ)
	if file==null:printerr("Missing departure fixture");quit(1);return
	var fixture:Dictionary=JSON.parse_string(file.get_as_text())
	if not check(fixture.get("format")=="venus-g2-departure-sha-parity" and fixture.get("schemaVersion")==1 and fixture["cases"].size()==63,"Wrong departure fixture"):_finish();return
	var ui=Scene.instantiate();root.add_child(ui)
	if not check(ui.configure(args[0],fixture["source"]["snapshotSha256"]) and ui.engine.snapshot_path==args[0],"Host rejected snapshot"):_finish();return
	for i in range(1,4):
		if not check(not FileAccess.file_exists(ui.saves.file_path(ui.engine,i)),"Existing user file; test refused"):_finish();return
	# Representative actual contexts include different prologue/personae,
	# careers/motives and the seventh project-defined career. All genuine
	# eligible endings in these contexts are played via live controls.
	for index in [0,42,62]:
		var context:Dictionary=fixture["cases"][index]
		for trace in context["traces"]:
			if not reach_truce(ui,context):_finish();return
			for step in trace["steps"]:
				var id:String=step["choiceId"]
				if step["view"]!=null and not compare_view(ui,step["view"],id):_finish();return
				if not refuse(ui,choice("unknown.exit.command"),id):_finish();return
				var count:int=ui.accepted_commands.size()
				if not check(click(ui.options,choice(id)),"Actual departure choice unavailable "+id) or not groups(ui.state,step["after"],id):_finish();return
				if not check(not ui.replay_blocked and ui.accepted_commands.size()==count+1,"Actual exit path omitted replay log"):_finish();return
				if ui.state["node"]!="end" and not check(not ui.engine.eligible_for_arc(ui.state),"Premature journey eligibility "+id):_finish();return
				transitions+=1
			if not check(ui.state["node"]=="end" and ui.state["ending"]==trace["endId"] and ui.engine.eligible_for_arc(ui.state) and ui.status.text.contains(trace["endId"]),"Actual terminal/eligibility differs") or not compare_view(ui,trace["end"],"terminal",true):_finish();return
			if not refuse(ui,choice("unknown.beginArc"),"unimplemented transition"): _finish();return
			# Complete native terminal replays for all four endings. The
			# currently separate G3 host must start from the original actual
			# accepted command log, never from a prepared terminal fixture.
			if not endings.has(trace["endId"]) and not roundtrip(ui,trace["steps"].back()["after"]):_finish();return
			endings[trace["endId"]]=int(endings.get(trace["endId"],0))+1
			routes+=1
			await process_frame
	# A different actual source custody decision in the same real prelude
	# can settle the truce but is not this verified retained-prayer route.
	var first:Dictionary=fixture["cases"][0]
	if not register(ui,first):_finish();return
	for action in first["prelude"]:
		var actual=action.duplicate(true)
		if actual.get("choiceId")=="visit_lucien.01":actual["choiceId"]="visit_lucien.02"
		if actual.get("choiceId")=="orders.02":actual["choiceId"]="orders.04"
		if not check(take(ui,actual),"Actual transferred-prayer route unavailable"):_finish();return
	if not check(ui.state["flags"].get("truce",false) and ui.state["flags"].get("Lucien_Transferred",false),"Actual alternative custody not established") or not refuse(ui,choice("hub.03"),"unverified transfer departure") or not check(not ui.engine.eligible_for_arc(ui.state),"Unverified transferred run eligible"):_finish();return
	_finish()
func _finish()->void:
	if failure.is_empty() and routes==20 and transitions==250 and views==210 and terminal_views==20 and preludes==280 and refusals==529 and reloads==4 and endings.size()==4:
		print("PASS G2d native first chapter UI: ",routes," complete routes / ",endings.size()," endings, ",preludes," actual prelude commands + ",transitions," departure state hashes, ",views," intermediate + ",terminal_views," terminal views, ",refusals," atomic refusals, ",reloads," terminal save/reloads; genuine arc eligibility, zero RNG")
		quit(0)
	else:
		printerr("FAIL G2d first chapter UI: "+failure+" counts="+str([routes,transitions,views,terminal_views,preludes,refusals,reloads,endings]))
		quit(1)
