extends SceneTree
## Actual separately launched G2b scene; never inject oracle state or execute
## fixture commands outside the live button/host gates.
const Scene=preload("res://ui/chapter1.tscn")
const ProjectionBinding=preload("res://tests/player_projection_host_binding.gd")
var failure: String=""
var transition_count: int=0
var view_count: int=0
var route_count: int=0
var refusal_count: int=0
func _initialize()->void:call_deferred("_run")
func check(ok:bool,description:String)->bool:
	if not ok and failure.is_empty():failure=description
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
func compare_state(state:Dictionary,expected:Dictionary,where:String)->bool:
	if not check(state.size()==expected.size(),"State-group count differs "+where):return false
	for key in expected:
		if not check(state.has(key) and JSON.stringify(state[key]).sha256_text()==expected[key],"State-group hash differs "+where+"/"+key):return false
	return true
func compare_view(ui:Control,expected:Dictionary,where:String)->bool:
	var result:Dictionary=ui.engine.view(ui.state)
	if not check(result.get("ok",false),"Scene unavailable "+where):return false
	var scene:Dictionary=result["scene"]
	if not check(ui.title_label.text==scene["title"] and ui.speaker_label.text==scene["speaker"] and ui.body.text==scene["text"],"Native visible text differs "+where):return false
	if not check(ui.options.get_child_count()==scene["options"].size() and ui.inventory_button.disabled and ui.locations.get_child_count()==0,"Temple native controls differ "+where):return false
	var choices:Array=[]
	var ordinal:int=0
	for row in scene["options"]:
		ordinal+=1
		var button:Button=ui.options.get_child(ordinal-1)
		if not check(row["available"] and row["supported"] and not button.disabled and button.get_meta("selector")==row["selector"] and button.text==str(ordinal)+". "+row["label"],"Live temple choice differs "+where):return false
		choices.append({"choiceId":row["selector"]["choiceId"],"to":row["to"],"textSha256":row["label"].sha256_text()})
	var actual={"titleSha256":scene["title"].sha256_text(),"speakerSha256":scene["speaker"].sha256_text(),"textSha256":scene["text"].sha256_text(),"actorIds":scene["actorIds"],"art":scene["art"],"choices":choices}
	view_count+=1
	return check(JSON.stringify(actual)==JSON.stringify(expected),"Native temple view hash differs "+where)
func refuse(ui:Control,selector:Dictionary,where:String)->bool:
	var immutable=JSON.stringify(ui.state)
	var button=button_for(ui.options,selector)
	if not check(button==null or button.disabled,"Unsupported option enabled "+where):return false
	if not check(not ui.command(selector) and JSON.stringify(ui.state)==immutable,"Unsupported command changed state "+where):return false
	refusal_count+=1
	return true
func register(ui:Control,context:Dictionary)->bool:
	if not check(ui.restart(),"Fresh run restart failed"):return false
	for id in context["prologueChoices"]+[context["career"],context["motive"]]:
		if not check(click(ui.options,choice(id)),"Missing actual registration button: "+id):return false
	if not context["philo"].is_empty():
		if not check(click(ui.locations,visit("library")),"Library free visit failed"):return false
		for id in context["philo"]:
			if not check(click(ui.options,choice(id)),"Missing prior-Philo button: "+id):return false
	if not check(click(ui.locations,visit("temple")),"Temple free visit failed"):return false
	return compare_state(ui.state,context["initial"],"actual initial temple hub")
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2 and args.size()!=6:printerr("Need private snapshot and temple source-hash fixture");quit(1);return
	var file=FileAccess.open(args[1],FileAccess.READ)
	if file==null:printerr("Missing temple fixture");quit(1);return
	var fixture:Dictionary=JSON.parse_string(file.get_as_text())
	if not check(fixture.get("format")=="venus-g2-temple-sha-parity" and fixture.get("schemaVersion")==1 and fixture["cases"].size()==69,"Wrong fixture"):_finish();return
	var ui=Scene.instantiate()
	root.add_child(ui)
	var expected_hash=ProjectionBinding.snapshot_hash(args,fixture["source"]["snapshotSha256"])
	if not check(not expected_hash.is_empty() and ui.configure(args[0],expected_hash),"Host snapshot failed validation"):_finish();return
	# True contexts: first registration, seventh career with alternate
	# prologue/motive, and two prior-Philo authored paths. All 10 temple traces
	# per context (free cancel, reentry, four reading branches x two responses).
	for index in [0,62,63,68]:
		var context:Dictionary=fixture["cases"][index]
		for trace in context["traces"]:
			if not register(ui,context):break
			for step in trace["steps"]:
				var id:String=step["choiceId"]
				var at=str(index)+"/"+id
				if step["view"]!=null and not compare_view(ui,step["view"],at):break
				if not refuse(ui,choice("unknown.temple.command"),at):break
				if not check(click(ui.options,choice(id)),"Actual temple button unavailable "+at):break
				if not compare_state(ui.state,step["after"],at):break
				transition_count+=1
			if not failure.is_empty():break
			if not check(ui.state["node"]=="hub" and ui.state["actions"]==trace["actions"] and bool(ui.state["flags"].get("prayer",false))==trace["prayerOwned"] and ui.state["Knowledge"]["private_prayer_kept"]==trace["privatePrayerKept"],"Prayer custody/return differs"):break
			if trace["prayerOwned"]:
				if not refuse(ui,choice("hub.temple.lucien"),"completed reading"):break
			route_count+=1
			await process_frame
		if not failure.is_empty():break
	# Reverse cross-domain order is deliberately NOT enabled merely because
	# the two isolated reducers exist. Make actual valid trade, then attempt
	# the visible temple command, and check it remains disabled and atomic.
	if failure.is_empty() and register(ui,fixture["cases"][0]):
		if check(click(ui.locations,visit("guild")) and not ui.inventory_button.disabled,"Trade probe visit failed"):
			ui.inventory_button.pressed.emit()
			var buy={"kind":"transact","op":"buy","itemId":"linenRoll"}
			if check(ui.inventory_open and click(ui.options,buy) and ui.state["pack"]["bag"].has("linenRoll"),"Real economy probe purchase failed"):
				ui.inventory_button.pressed.emit()
				if check(not ui.inventory_open and click(ui.locations,visit("temple")),"Return to temple failed"):
					var temple_entry=button_for(ui.options,choice("hub.temple.lucien"))
					if check(temple_entry!=null and temple_entry.disabled,"Unverified trade+temple route enabled"):
						refuse(ui,choice("hub.temple.lucien"),"trade before temple")
						refuse(ui,choice("hub.gate.lucien"),"wrong location/late gate")
	# A paid temple reading cannot activate unverified reverse-ordered Philo
	# hooks or more paid events. Verify actual native path rather than seed.
	if failure.is_empty() and register(ui,fixture["cases"][0]):
		for id in ["hub.temple.lucien","lucien.01","lucien2.01"]:
			if not check(click(ui.options,choice(id)),"Reverse cross-domain proof path failed"):break
		if failure.is_empty() and check(click(ui.locations,visit("library")),"Library revisit failed"):
			refuse(ui,choice("hub.library.philo"),"temple before Philo")
			refuse(ui,choice("hub.library.folio"),"unverified Folio after temple")
	if failure.is_empty():check(route_count==40 and transition_count==124 and view_count==80 and refusal_count==164,"Unexpected native UI coverage "+str([route_count,transition_count,view_count,refusal_count]))
	_finish()
func _finish()->void:
	if failure.is_empty():
		print("PASS G2b native temple UI: ",route_count," actual routes (fresh and prior Philo), ",transition_count," full state-group transitions, ",view_count," visible scene/choice hashes; ",refusal_count," atomic command refusals; prayer custody and return verified")
		quit(0)
	else:
		printerr("FAIL G2b native temple UI: "+failure)
		quit(1)
