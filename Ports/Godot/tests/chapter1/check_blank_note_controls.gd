extends SceneTree
## Actual G3-save frozen native Chapter1 Control; exercise actual original UI
## buttons, source witness labels, pending push choices and versioned
## native recorded-RNG saves. Actual test seed gives source-equivalent dice;
## actual sampled raw doubles are independently captured and replayed.
const Chapter=preload("res://ui/chapter1.tscn")
var failure=""
var controls:int=0
var routes:int=0
var link_checks:int=0
var pressure_checks:int=0
var blocked_checks:int=0
var rng_draws:int=0
var recorded_commands:int=0
var writes:int=0
var reloads:int=0
var preserved:int=0
var valid_slots:Dictionary={}
func _initialize()->void:call_deferred("_run")
func need(ok:bool,msg:String)->bool:
	if not ok and failure.is_empty():failure=msg
	return ok
func read(path:String)->Dictionary:
	var f=FileAccess.open(path,FileAccess.READ)
	return JSON.parse_string(f.get_as_text()) if f!=null else {}
func digest(s:Variant)->String:return JSON.stringify(s).sha256_text()
func matches(s:Dictionary,expected:Dictionary,label:String)->bool:
	if not need(s.size()==expected["groups"].size(),"State group count "+label):return false
	for key in expected["groups"]:
		if not need(s.has(key) and digest(s[key])==expected["groups"][key],"State group SHA "+label+"/"+key):return false
	return need(digest(s)==expected["whole"],"Whole state SHA "+label)
func button_for(container:Container,sel:Dictionary)->Button:
	for b in container.get_children():
		if b is Button and b.get_meta("selector")==sel:return b
	return null
func seed_actual_dice(ui:Control,expected:Array)->Array:
	# Isolated test seed, source-equivalent dice through the real native
	# RNG callback. Independently preserve exact native sampled doubles.
	var target:Array=[]
	for v in expected:target.append(mini(6,1+floori(float(v)*6)))
	for i in range(1,10000):
		var probe=RandomNumberGenerator.new();probe.seed=i
		var dice:Array=[];var encoded:Array=[]
		for _j in target:
			var value:float=minf(probe.randf(),1.0-0.0000000000000001)
			dice.append(mini(6,1+floori(value*6)))
			encoded.append(ui.saves.encode_draw(value))
		if dice==target:
			ui.runtime_rng.seed=i
			return encoded
	return []
func enabled_options(ui:Control)->Array:
	var keys:Array=[]
	for b in ui.options.get_children():
		if b is Button and not b.disabled:keys.append(b.get_meta("selector"))
	return keys
func control_step(ui:Control,step:Dictionary,label:String)->bool:
	var sel:Dictionary=step["selector"].duplicate(true)
	if sel.get("kind")=="visit" and sel.has("place"):sel={"kind":"visit","placeId":sel["place"]}
	if not matches(ui.state,step["before"],label+" before"):return false
	var expected_draws:Array=[]
	if not step["rng"].is_empty():
		expected_draws=seed_actual_dice(ui,step["rng"])
		if not need(expected_draws.size()==step["rng"].size(),"No deterministic real test RNG producing source-equivalent dice"):return false
	var log_count:int=ui.accepted_commands.size()
	var record_mode:bool=not expected_draws.is_empty() or sel["kind"] in ["source-link","push"] or ui.saves.contract_for_commands(ui.accepted_commands)==ui.saves.RECORDED_REPLAY_VERSION
	var button=button_for(ui.locations if sel["kind"]=="visit" else ui.options,sel)
	if not need(button!=null and not button.disabled,"Actual native control not offered "+label):return false
	if sel["kind"]=="source-link":
		var source=ui.engine.book["content"]["systems"]["proofs"].filter(func(row):return row[0]=="time_rift")[0]
		if not need(button.text.contains(source[1]) and button.text.contains("對照兩頁，記下矛盾") and ui.body.text.contains(source[2]) and ui.body.text.contains(source[3]) and button.tooltip_text.contains(source[2]) and button.tooltip_text.contains(source[3]) and enabled_options(ui)==[sel],"Source evidence not visibly linked or alternate choice enabled"):return false
		link_checks+=1
	if sel["kind"]=="push":
		if not need(ui.state.has("push337") and enabled_options(ui)==[{"kind":"push","action":"spend"},{"kind":"push","action":"pass"}],"Pressure native controls differ"):return false
		var before=digest(ui.state)
		if not need(not ui.command({"kind":"choice","choiceId":"merchant.02"}) and digest(ui.state)==before,"Actual pending merchant reroll accepted"):return false
		pressure_checks+=1
	button.pressed.emit()
	if not matches(ui.state,step["after"],label+" after"):return false
	if not need(not ui.replay_blocked and ui.accepted_commands.size()==log_count+1,"Native accepted command omitted from replay "+label):return false
	var log:Dictionary=ui.accepted_commands.back()
	if record_mode:
		if not need(log==ui.saves.command_record(sel,expected_draws,step["after"]["whole"]),"Exact recorded selector/draws/state digest differs "+label):return false
		result_draw_check(ui,expected_draws)
		recorded_commands+=1
	else:
		if not need(log==sel,"Legacy deterministic selector changed "+label):return false
	controls+=1
	if sel["kind"]=="source-link":
		if not need(button_for(ui.options,sel)==null and ui.body.text.contains("已連線　時間裂縫筆記") and enabled_options(ui)==[{"kind":"choice","choiceId":"bargain.01"}],"Linked proof not visibly retained or continuation not gated"):return false
		link_checks+=1
	return true
func result_draw_check(ui:Control,draws:Array)->void:
	for encoded in draws:
		if ui.saves.decode_draw(encoded)!=null:rng_draws+=1

func capture(ui:Control)->Dictionary:
	return {"state":digest(ui.state),"commands":ui.accepted_commands.duplicate(true),"path":ui.entry_path.duplicate(true),"phase":ui.phase}
func save_slot(ui:Control,slot:int,version:String)->bool:
	ui.save_slot.select(slot-1)
	ui.save_button.pressed.emit()
	var path:String=ui.saves.file_path(ui.engine,slot)
	var record:Dictionary=read(path)
	if not need(record.get("replayVersion")==version and record.get("stateSha256")==digest(ui.state) and ui.engine.core.normalized(record.get("commands",[]))==ui.engine.core.normalized(ui.accepted_commands) and ui.status.text.contains("已儲存"),"Actual native G2 write/identity failed: "+ui.status.text):return false
	writes+=1
	valid_slots[slot]={"path":path,"hash":FileAccess.get_sha256(path),"expected":capture(ui)}
	return true
func load_slot(ui:Control,slot:int)->bool:
	ui.save_slot.select(slot-1)
	ui.load_button.pressed.emit()
	if not need(capture(ui)==valid_slots[slot]["expected"] and not ui.replay_blocked and FileAccess.get_sha256(valid_slots[slot]["path"])==valid_slots[slot]["hash"],"Actual native replay restore differs "+ui.status.text):return false
	reloads+=1
	return true

func route(ui:Control,fixture:Dictionary,steps:Array,terminal:Dictionary,label:String,is_awake:bool)->bool:
	if not need(ui.restart(),"Actual restart refused"):return false
	for id in fixture["prologue"]:
		var b=button_for(ui.options,{"kind":"choice","choiceId":id})
		if not need(b!=null and not b.disabled,"Actual prologue button unavailable"):return false
		b.pressed.emit()
	for i in range(fixture["prologue"].size(),steps.size()):
		if not control_step(ui,steps[i],label+"/"+str(i)):return false
		if ui.state.has("push337") and steps[i]["selector"].get("choiceId")=="merchant.02":
			var slot:int=2 if label=="near-miss-spend" else 3
			if not save_slot(ui,slot,ui.saves.RECORDED_REPLAY_VERSION) or not need(ui.restart(),"Restart from pending pressure failed") or not load_slot(ui,slot):return false
			if not need(ui.state.has("push337"),"Pending actual dice were discarded on reload"):return false
		await process_frame
	if not matches(ui.state,terminal,label+" terminal"):return false
	if is_awake:
		if not need(ui.engine.eligible_for_arc(ui.state) and ui.begin_journey_button.visible and not ui.replay_blocked and not ui.begin_journey_button.disabled,"Recorded native Awake terminal not eligible for actual handoff"):return false
		if not save_slot(ui,1,ui.saves.RECORDED_REPLAY_VERSION) or not need(ui.restart(),"Restart after actual terminal failed") or not load_slot(ui,1):return false
		if not need(ui.engine.eligible_for_arc(ui.state) and not ui.begin_journey_button.disabled,"Exact v2 loaded terminal lost source eligibility"):return false
		blocked_checks+=1
	else:
		if not need(not ui.engine.eligible_for_arc(ui.state) and button_for(ui.options,{"kind":"choice","choiceId":"hub.market.merchant"})==null,"Merchant repeated after short action"):return false
		if label in ["near-miss-spend","near-miss-pass"]:
			var slot:int=2 if label=="near-miss-spend" else 3
			if not save_slot(ui,slot,ui.saves.RECORDED_REPLAY_VERSION) or not load_slot(ui,slot):return false
		else:
			var encoded:Dictionary=ui.saves.encode(ui.engine,ui.phase,ui.entry_path,ui.accepted_commands,ui.state)
			if not need(not encoded.is_empty() and encoded["replayVersion"]==ui.saves.RECORDED_REPLAY_VERSION,"Actual merchant result not durably replayable"):return false
	routes+=1
	return true
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=3:failure="Need source snapshot and exact two JS hash-only oracles";_finish();return
	var test_data=OS.get_environment("XDG_DATA_HOME").trim_suffix("/")
	if not need(test_data.is_absolute_path() and ProjectSettings.globalize_path("user://").begins_with(test_data+"/"),"Requires fresh isolated XDG_DATA_HOME"):_finish();return
	var original=read(args[1]);var merchant=read(args[2])
	if not need(original.get("format")=="venus-g2-blank-note-source-parity" and merchant.get("format")=="venus-g2-blank-note-merchant-source-parity" and original["source"]==merchant["source"],"Invalid original oracles"):_finish();return
	var ui=Chapter.instantiate()
	root.add_child(ui)
	if not need(ui.configure(args[0],original["source"]["snapshotSha256"]),"Actual Chapter1 host refused source"):_finish();return
	for slot in range(1,4):
		if not need(not FileAccess.file_exists(ui.saves.file_path(ui.engine,slot)),"Existing user file; test refused"):_finish();return
	# Save an actual deterministic v1 prefix beside later v2 records.
	button_for(ui.options,{"kind":"choice","choiceId":original["prologue"][0]}).pressed.emit()
	if not save_slot(ui,3,ui.saves.REPLAY_VERSION):_finish();return
	if not await route(ui,original,original["steps"],original["endpoint"]["state"],"awake",true):_finish();return
	if not load_slot(ui,3) or not need(ui.phase=="prologue","Legacy v1 prefix failed after recorded v2 slot"):_finish();return
	for c in merchant["cases"]:
		if not await route(ui,merchant,c["steps"],c["terminal"],c["name"],false):_finish();return
	# Synthetic bad recorded-roll files may never be installed or overwritten.
	if not load_slot(ui,1):_finish();return
	var source:Dictionary=read(valid_slots[1]["path"])
	var bad_path:String=valid_slots[2]["path"]
	for mode in ["missing","extra","nan","wrong-result","version","link","push","hash"]:
		var bad=source.duplicate(true)
		for row in bad["commands"]:
			if row.has("selector") and row["selector"].get("choiceId")=="merchant.02":
				match mode:
					"missing":row["draws"].pop_back();row["rngCalls"]=1
					"extra":row["draws"].append(row["draws"][0]);row["rngCalls"]=3
					"nan":row["draws"][0]="000000000000f87f"
					"wrong-result":row["draws"][0]=ui.saves.encode_draw(0.01)
					"link":row["selector"]={"kind":"source-link","id":"time_rift"};row["draws"]=[];row["rngCalls"]=0
					"push":row["selector"]={"kind":"push","action":"spend"};row["draws"]=[];row["rngCalls"]=0
					"hash":row["stateSha256"]="f".repeat(64)
				break
		if mode=="version":bad["replayVersion"]=ui.saves.REPLAY_VERSION
		var file=FileAccess.open(bad_path,FileAccess.WRITE)
		if not need(file!=null,"Synthetic bad slot unavailable"):_finish();return
		file.store_string(JSON.stringify(bad));file.close()
		var raw_hash=FileAccess.get_sha256(bad_path)
		var before=capture(ui)
		ui.save_slot.select(1)
		ui.load_button.pressed.emit()
		if not need(capture(ui)==before and FileAccess.get_sha256(bad_path)==raw_hash,"Bad v2 load mutated state or original bytes"):_finish();return
		ui.save_button.pressed.emit()
		if not need(capture(ui)==before and FileAccess.get_sha256(bad_path)==raw_hash,"Bad v2 overwrite mutated raw bytes"):_finish();return
		preserved+=1
	if not need(FileAccess.get_sha256(valid_slots[1]["path"])==valid_slots[1]["hash"] and FileAccess.get_sha256(valid_slots[3]["path"])==valid_slots[3]["hash"],"Damaged v2 slot affected valid neighbor"):_finish();return
	_finish()
func _finish()->void:
	if failure.is_empty() and (routes!=5 or controls!=64 or link_checks!=2 or pressure_checks!=2 or blocked_checks!=1 or rng_draws!=10 or writes!=6 or reloads!=7 or preserved!=8):
		failure="Incomplete actual UI coverage "+str([routes,controls,link_checks,pressure_checks,blocked_checks,rng_draws,recorded_commands,writes,reloads,preserved])
	if failure.is_empty():
		print("PASS true G2 recorded-RNG blank-note UI: ",controls," actual controls across ",routes," source routes, ",link_checks," visible witness checks, ",pressure_checks," pending push choices with no reroll, ",rng_draws," exact sampled RNG draws, ",recorded_commands," recorded v2 steps; ",writes," v1/v2 writes, ",reloads," exact reloads, ",preserved," bad originals preserved; actual Awake terminal eligible")
		quit(0)
	else:printerr("FAIL blank-note native controls "+failure);quit(1)
