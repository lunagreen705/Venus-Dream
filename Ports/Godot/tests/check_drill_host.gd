extends SceneTree
## Actual private host from native fire scene to ordinary drill, report, hub.
## Never seeds difficulty or flags; exercises the real default iron mode.
const Scene=preload("res://ui/chapter1.tscn")
var failure:String=""
var flow_steps:int=0
var turns:int=0
var views:int=0
var refusals:int=0
var reloads:int=0
var outcomes:Dictionary={"win":0,"loss":0,"leave":0}
func _initialize()->void:call_deferred("_run")
func check(ok:bool,description:String)->bool:
	if not ok and failure.is_empty():failure=description
	return ok
func choice(id:String)->Dictionary:return {"kind":"choice","choiceId":id}
func visit(id:String)->Dictionary:return {"kind":"visit","placeId":id}
func dyn(to:String,n:int)->Dictionary:return {"kind":"dynamic","key":null,"to":to,"occurrence":n}
func button_for(container:Container,selector:Dictionary)->Button:
	for button in container.get_children():
		if button.get_meta("selector")==selector:return button
	return null
func click(container:Container,selector:Dictionary)->bool:
	var button=button_for(container,selector)
	if button==null or button.disabled:return false
	button.pressed.emit()
	return true
func groups(s:Dictionary,expected:Dictionary,at:String)->bool:
	if not check(s.size()==expected.size(),"State shape differs "+at):return false
	for key in expected:
		if not check(s.has(key) and JSON.stringify(s[key]).sha256_text()==expected[key],"State hash differs "+at+"/"+key):return false
	return true
func compare_view(ui:Control,expected:Dictionary,where:String,battle:bool=false)->bool:
	var result:Dictionary=ui.engine.view(ui.state)
	if not check(result.get("ok",false),"No live scene "+where):return false
	var scene:Dictionary=result["scene"]
	if not check(scene["title"]==ui.title_label.text and scene["speaker"]==ui.speaker_label.text and scene["text"]==ui.body.text,"Actual visible text differs "+where):return false
	if not check(scene["options"].size()==ui.options.get_child_count(),"Actual option count differs "+where):return false
	var choices:Array=[]
	for i in range(scene["options"].size()):
		var row:Dictionary=scene["options"][i]
		var button:Button=ui.options.get_child(i)
		if not check(button.get_meta("selector")==row["selector"] and button.text==str(i+1)+". "+row["label"] and button.disabled==(not row["available"] or not row["supported"]),"Visible option differs "+where):return false
		if not battle:choices.append({"selector":row["selector"],"labelSha256":row["label"].sha256_text(),"hintSha256":row.get("hint","").sha256_text()})
	var actual={"titleSha256":scene["title"].sha256_text(),"speakerSha256":scene["speaker"].sha256_text(),"textSha256":scene["text"].sha256_text(),"actorIds":scene["actorIds"],"choices":choices}
	views+=1
	return check(ui.engine.core.normalized(actual)==ui.engine.core.normalized(expected),"Source view hash differs "+where)
func feedback(ui:Control)->bool:
	var b:Dictionary=ui.state["battle"]
	return check(ui.status.text.contains("HP "+str(ui.state["hp"])+"/"+str(ui.state["maxhp"])) and ui.status.text.contains("SP "+str(ui.state["sp"])+"/"+str(ui.state["maxsp"])) and ui.status.text.contains(str(b["enemy"])+"/"+str(b["maxEnemy"])) and ui.status.text.contains(str(b["log"])) and ui.inventory_button.disabled,"Native combat resources/log missing")
func refuse(ui:Control,sel:Dictionary,where:String)->bool:
	var button=button_for(ui.options,sel)
	var immutable=JSON.stringify(ui.state)
	var count:int=ui.accepted_commands.size()
	if not check(button==null or button.disabled,"Unverified option enabled "+where):return false
	if not check(not ui.command(sel) and JSON.stringify(ui.state)==immutable and ui.accepted_commands.size()==count,"Refusal mutated state/log "+where):return false
	refusals+=1
	return true
func register(ui:Control,c:Dictionary,career:String="guild.01")->bool:
	if not check(ui.restart(),"Fresh restart failed"):return false
	for id in c["prologueChoices"]+[career,"guild2.01"]:
		if not check(click(ui.options,choice(id)),"Actual native registration button missing "+id):return false
	return true
func start(ui:Control,c:Dictionary)->bool:
	return register(ui,c) and groups(ui.state,c["registered"],"actual registered warrior") and check(click(ui.locations,visit("yard")),"Actual yard unavailable") and groups(ui.state,c["start"],"actual yard")
func roundtrip(ui:Control,expected:Dictionary)->bool:
	var state=JSON.stringify(ui.state)
	var commands=ui.accepted_commands.duplicate(true)
	var entry=ui.entry_path.duplicate(true)
	ui.save_slot.select(0)
	ui.save_button.pressed.emit()
	if not check(FileAccess.file_exists(ui.saves.file_path(ui.engine,1)) and ui.status.text.contains("已儲存"),"Drill replay save failed: "+ui.status.text):return false
	if not check(ui.restart(),"Restart before drill reload failed"):return false
	ui.load_button.pressed.emit()
	if not check(JSON.stringify(ui.state)==state and ui.accepted_commands==commands and ui.entry_path==entry and not ui.replay_blocked and ui.phase=="chapter1","Native drill reload differs"):return false
	if not groups(ui.state,expected,"source drill after reload"):return false
	reloads+=1
	return true

func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Need snapshot and drill-flow fixture");quit(1);return
	var test_data=OS.get_environment("XDG_DATA_HOME").trim_suffix("/")
	if not check(test_data.is_absolute_path() and ProjectSettings.globalize_path("user://").begins_with(test_data+"/"),"Requires fresh isolated XDG_DATA_HOME"):_finish();return
	var f=FileAccess.open(args[1],FileAccess.READ)
	if f==null:printerr("Missing drill fixture");quit(1);return
	var fixture:Dictionary=JSON.parse_string(f.get_as_text())
	if not check(fixture.get("format")=="venus-g2c-drill-flow" and fixture.get("schemaVersion")==1,"Wrong drill fixture"):_finish();return
	var ui=Scene.instantiate();root.add_child(ui)
	if not check(ui.configure(args[0],fixture["source"]["snapshotSha256"]),"Snapshot refused"):_finish();return
	for slot in range(1,4):
		if not check(not FileAccess.file_exists(ui.saves.file_path(ui.engine,slot)),"Existing user file; test refused"):_finish();return
	var entry=choice("hub.yard.drill")
	for c in fixture["contexts"]:
		if c["mode"]!="iron_blood":continue
		if not start(ui,c) or not compare_view(ui,c["startView"],"yard intro"):_finish();return
		if not check(click(ui.options,entry),"Ordinary drill button unavailable") or not groups(ui.state,c["intro"],"actual drill entry") or not compare_view(ui,c["introView"],"native drill intro"):_finish();return
		flow_steps+=1
		if not refuse(ui,dyn("hub",0),"unverified spare") or not refuse(ui,dyn("battle",1),"advanced drill"):_finish();return
		if not check(click(ui.options,dyn("hub",1)),"Cancel button unavailable") or not groups(ui.state,c["cancel"],"actual cancel") or not compare_view(ui,c["cancelView"],"cancel hub"):_finish();return
		flow_steps+=1
		if not check(click(ui.options,entry),"Reentry unavailable") or not groups(ui.state,c["reentry"],"actual reentry") or not compare_view(ui,c["introView"],"reentry intro"):_finish();return
		flow_steps+=1
		for route in c["cases"]:
			if not start(ui,c) or not compare_view(ui,c["startView"],"yard "+route["name"]):_finish();return
			if not check(click(ui.options,entry),"Actual entry button missing") or not groups(ui.state,c["intro"],"intro "+route["name"]) or not compare_view(ui,c["introView"],"intro "+route["name"]):_finish();return
			flow_steps+=1
			if not refuse(ui,dyn("hub",0),"spare") or not refuse(ui,dyn("battle",1),"advanced"):_finish();return
			if not check(click(ui.options,dyn("battle",0)),"Normal practice unavailable") or not groups(ui.state,route["battleStart"],"first combat state") or not compare_view(ui,route["battleView"],"battle text",true) or not feedback(ui):_finish();return
			flow_steps+=1
			var persistence:bool=c["style"]=="first" and route["name"]=="win"
			if persistence and not roundtrip(ui,route["battleStart"]):_finish();return
			for i in range(route["steps"].size()):
				var step:Dictionary=route["steps"][i]
				var count:int=ui.accepted_commands.size()
				if not check(click(ui.options,{"kind":"battle","commandId":step["cmd"]}),"Actual battle button unavailable "+step["cmd"]) or not groups(ui.state,step["after"],"actual turn "+step["cmd"]):_finish();return
				if not check(not ui.replay_blocked and ui.accepted_commands.size()==count+1,"Zero-RNG source command omitted from replay"):_finish();return
				turns+=1
				if ui.state["node"]=="battle" and not feedback(ui):_finish();return
				if persistence and i==0 and not roundtrip(ui,step["after"]):_finish();return
			if not check(ui.state["path"]["fights"].back()["outcome"]==route["outcome"] and ui.status.text.contains(ui.state["path"]["fights"].back()["summary"]),"Actual result summary missing") or not compare_view(ui,route["reportView"],"terminal report"):_finish();return
			if not refuse(ui,dyn("hub",1),"forged report return"):_finish();return
			if not check(click(ui.options,dyn("hub",0)),"Report return unavailable") or not groups(ui.state,route["returned"],"actual returned hub") or not compare_view(ui,route["returnedView"],"returned hub"):_finish();return
			flow_steps+=1
			outcomes[route["outcome"]]+=1
			if not refuse(ui,entry,"completed drill") or not check(ui.inventory_button.disabled and not ui.engine.inventory(ui.state).get("ok",false),"Unverified post-combat economy opened"):_finish();return
			if persistence and not roundtrip(ui,route["returned"]):_finish();return
			await process_frame
	# Real new-run negative entry cases: other career and prior transaction.
	var first:Dictionary=fixture["contexts"][0]
	if not register(ui,first,"guild.variant7") or not check(click(ui.locations,visit("yard")),"Other job yard failed") or not refuse(ui,entry,"other career"):_finish();return
	if not register(ui,first):_finish();return
	ui.inventory_button.pressed.emit()
	if not check(click(ui.options,{"kind":"transact","op":"buy","itemId":"linenRoll"}),"Actual trade gate probe failed"):_finish();return
	ui.inventory_button.pressed.emit()
	if not check(click(ui.locations,visit("yard")),"Yard movement after trade failed") or not refuse(ui,entry,"prior inventory transaction"):_finish();return
	_finish()
func _finish()->void:
	if failure.is_empty() and outcomes=={"win":6,"loss":3,"leave":6} and flow_steps==54 and turns==54 and views==87 and reloads==3 and refusals==68:
		print("PASS G2c native drill UI: 15 real iron-mode routes (6 wins / 3 losses / 6 retreats), ",flow_steps," entry/cancel/return and ",turns," turn state hashes, ",views," live view comparisons, ",refusals," atomic refusals, ",reloads," exact replay save/reloads; zero RNG")
		quit(0)
	else:
		printerr("FAIL G2c drill UI: "+failure+" counts="+str([outcomes,flow_steps,turns,views,refusals,reloads]))
		quit(1)
