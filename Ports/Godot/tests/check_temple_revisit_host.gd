extends SceneTree
## Actual native UI source routes from a new run; fixture only compares hashes.
const Scene=preload("res://ui/chapter1.tscn")
var failure:String=""
var transitions:int=0
var same_location:int=0
var views:int=0
var routes:int=0
var refusals:int=0
var roll_refusals:int=0
var retained:int=0
var transferred:int=0
var truces:int=0
var reloads:int=0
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
	if not check(not ui.command(selector) and JSON.stringify(ui.state)==immutable and ui.accepted_commands.size()==count,"Invalid command modified state or replay "+where):return false
	refusals+=1
	return true
func compare_view(ui:Control,expected:Dictionary,where:String)->bool:
	var result:Dictionary=ui.engine.view(ui.state)
	if not check(result.get("ok",false),"Native scene failed "+where):return false
	var scene:Dictionary=result["scene"]
	if not check(ui.title_label.text==scene["title"] and ui.speaker_label.text==scene["speaker"] and ui.body.text==scene["text"] and ui.options.get_child_count()==scene["options"].size(),"Native visible scene differs "+where):return false
	var choices:Array=[]
	for i in range(scene["options"].size()):
		var row:Dictionary=scene["options"][i]
		var button:Button=ui.options.get_child(i)
		if not check(row["available"] and button.get_meta("selector")==row["selector"] and button.text==str(i+1)+". "+row["label"] and button.disabled==not row["supported"],"Actual option/gate differs "+where):return false
		choices.append({"choiceId":row["selector"]["choiceId"],"to":row["to"],"textSha256":row["label"].sha256_text(),"supported":row["supported"]})
		if not row["supported"]:
			if not check(row["selector"]["choiceId"]=="orders.05","Unexpected disabled source branch") or not refuse(ui,row["selector"],"unported RNG negotiation roll"):return false
			roll_refusals+=1
	var actual={"titleSha256":scene["title"].sha256_text(),"speakerSha256":scene["speaker"].sha256_text(),"textSha256":scene["text"].sha256_text(),"actorIds":scene["actorIds"],"art":scene["art"],"choices":choices}
	views+=1
	return check(JSON.stringify(actual)==JSON.stringify(expected),"Source view hash differs "+where)
func take(ui:Control,action:Dictionary)->bool:
	var move:bool=action.has("place")
	var selector=visit(action["place"]) if move else choice(action["choiceId"])
	return click(ui.locations if move else ui.options,selector)
func register(ui:Control,context:Dictionary)->bool:
	if not check(ui.restart(),"Fresh prayer route restart failed"):return false
	for id in context["prologue"]+[context["career"],context["motive"]]:
		if not check(click(ui.options,choice(id)),"Actual registration button missing "+id):return false
	for action in context["prelude"]+context["temple"]:
		if not check(take(ui,action),"Actual pre-prayer action unavailable"):return false
	return groups(ui.state,context["initial"],"initial custody state") and check(ui.inventory_button.disabled,"Unproved priest then inventory sequence enabled")
func roundtrip(ui:Control,expected:Dictionary)->bool:
	var state=JSON.stringify(ui.state)
	var log=ui.accepted_commands.duplicate(true)
	ui.save_slot.select(0)
	ui.save_button.pressed.emit()
	if not check(ui.status.text.contains("已儲存"),"Custody replay save failed: "+ui.status.text):return false
	if not check(ui.restart(),"Custody restart failed"):return false
	ui.load_button.pressed.emit()
	if not check(JSON.stringify(ui.state)==state and ui.accepted_commands==log and not ui.replay_blocked,"Custody save reload differs"):return false
	if not groups(ui.state,expected,"source groups after custody save"):return false
	reloads+=1
	return true
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Need snapshot and prayer revisit fixture");quit(1);return
	var test_data=OS.get_environment("XDG_DATA_HOME").trim_suffix("/")
	if not check(test_data.is_absolute_path() and ProjectSettings.globalize_path("user://").begins_with(test_data+"/"),"Requires fresh isolated XDG_DATA_HOME"):_finish();return
	var file=FileAccess.open(args[1],FileAccess.READ)
	if file==null:printerr("Missing reference");quit(1);return
	var fixture:Dictionary=JSON.parse_string(file.get_as_text())
	if not check(fixture.get("format")=="venus-g2-prayer-revisit-sha-parity" and fixture.get("schemaVersion")==1 and fixture["cases"].size()==69,"Wrong revisit fixture"):_finish();return
	var ui=Scene.instantiate();root.add_child(ui)
	if not check(ui.configure(args[0],fixture["source"]["snapshotSha256"]),"Host refused snapshot"):_finish();return
	for i in range(1,4):
		if not check(not FileAccess.file_exists(ui.saves.file_path(ui.engine,i)),"Existing user file; test refused"):_finish();return
	for context_index in [0,62,63,68]:
		var context:Dictionary=fixture["cases"][context_index]
		for trace_index in range(context["traces"].size()):
			var trace:Array=context["traces"][trace_index]
			if not register(ui,context):_finish();return
			# Actual source initial prayer state, no injected flags or time.
			for i in range(trace.size()):
				var step:Dictionary=trace[i]
				var where=str(context_index)+"/"+str(trace_index)+"/"+str(i)
				if step["view"]!=null and not compare_view(ui,step["view"],where):_finish();return
				if not refuse(ui,choice("forged.revisit.action"),where):_finish();return
				var count:int=ui.accepted_commands.size()
				# Source visitPlace(current place) is an exact no-op. The existing
				# native UI marks that location as current/disabled rather than
				# pretending a player has to click their present location again.
				if step["action"].has("place") and ui.state["place"]==step["action"]["place"]:
					var current=button_for(ui.locations,visit(step["action"]["place"]))
					if not check(current!=null and current.disabled,"Current-location no-op not disabled") or not groups(ui.state,step["after"],where):_finish();return
					same_location+=1
				else:
					if not check(take(ui,step["action"]),"Live revisit action unavailable "+where) or not groups(ui.state,step["after"],where):_finish();return
					if not check(not ui.replay_blocked and ui.accepted_commands.size()==count+1,"Accepted deterministic step not logged"):_finish();return
					transitions+=1
			if not check(ui.state["node"]=="hub" and ui.inventory_button.disabled,"Route did not return safely to source hub"):_finish();return
			var f:Dictionary=ui.state["flags"]
			if f.get("Lucien_ForeheadTestimony",false):
				if not check(f.get("prayer",false) and ui.state["Knowledge"]["private_prayer_kept"] and not ui.state["Knowledge"]["cards"].has("LUC_02"),"Retained low-trust prayer custody changed"):_finish();return
				retained+=1
			if f.get("Lucien_Transferred",false):
				if not check(not f.has("prayer") and f["prayerRead"] and not f.has("Lucien_ForeheadTestimony") and not ui.state["Knowledge"]["private_prayer_kept"] and ui.state["canon336"]["companionsLost"]["lucien"],"Transfer wrongly retained private testimony"):_finish();return
				transferred+=1
			if f.get("truce",false):
				truces+=1
				if context_index==0 and trace_index==3 and not roundtrip(ui,trace.back()["after"]):_finish();return
			routes+=1
			await process_frame
	_finish()
func _finish()->void:
	if failure.is_empty() and routes==42 and transitions==387 and same_location==12 and views==167 and refusals==404 and roll_refusals==5 and retained==18 and transferred==13 and truces==9 and reloads==1:
		print("PASS G2c native prayer revisit UI: ",routes," actual routes, ",transitions," full state transitions + ",same_location," same-location no-op hashes, ",views," visible scene hashes; ",retained," retained / ",transferred," transferred / ",truces," truces, ",refusals," atomic refusals (",roll_refusals," source rolls), ",reloads," exact save/reload; zero RNG")
		quit(0)
	else:
		printerr("FAIL G2c prayer revisit UI: "+failure+" counts="+str([routes,transitions,same_location,views,refusals,roll_refusals,retained,transferred,truces,reloads]))
		quit(1)
