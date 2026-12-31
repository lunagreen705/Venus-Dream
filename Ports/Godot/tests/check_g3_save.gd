extends SceneTree
## Actual native chapter + journey controls, separate G2/G3 save identity,
## recorded real sampled draws, startup resume and source hashes. All files
## are synthetic and scoped to newly provisioned isolated XDG test storage.
const ChapterScene=preload("res://ui/chapter1.tscn")
const JourneySave=preload("res://runtime/journey/save_replay.gd")
var failure:String=""
var writes:int=0
var reloads:int=0
var startup_resumes:int=0
var preserved:int=0
var layout_checks:int=0
var warning_checks:int=0
var random_draws:int=0
var slots:Dictionary={}
func _initialize()->void:call_deferred("_run")
func check(ok:bool,message:String)->bool:
	if not ok and failure.is_empty():failure=message
	return ok
func digest(v:Variant)->String:return JSON.stringify(v).sha256_text()
func read_json(path:String)->Variant:
	if not FileAccess.file_exists(path):return null
	return JSON.parse_string(FileAccess.get_file_as_string(path))
func write_synthetic(path:String,raw:String)->bool:
	var f=FileAccess.open(path,FileAccess.WRITE)
	if f==null:return false
	f.store_string(raw);f.flush()
	var ok=f.get_error()==OK
	f.close()
	return ok
func groups(s:Dictionary,expected:Dictionary,where:String)->bool:
	if not check(s.size()==expected.size(),"State groups differ "+where):return false
	for key in expected:
		if not check(s.has(key) and digest(s[key])==expected[key],"Source group differs "+where+"/"+key):return false
	return true
func chapter_button(ui:Control,selector:Dictionary)->Button:
	var container:Container=ui.locations if selector["kind"]=="visit" else ui.options
	for button in container.get_children():
		if button.get_meta("selector")==selector:return button
	return null
func chapter_click(ui:Control,selector:Dictionary)->bool:
	var b=chapter_button(ui,selector)
	if b==null or b.disabled:return false
	b.pressed.emit()
	return true
func journey_button(ui:Control,selector:Dictionary)->Button:
	for b in ui._buttons:
		if b.get_meta("source_option")["selector"]==selector:return b
	return null
func launch(snapshot:String,hash:String)->Control:
	var ui=ChapterScene.instantiate();root.add_child(ui)
	if not check(ui.configure(snapshot,hash),"Actual source configure failed"):return null
	return ui
func actual_terminal(ui:Control,fixture:Dictionary)->bool:
	for id in fixture["prologue"]:
		if not check(chapter_click(ui,{"kind":"choice","choiceId":id}),"Actual prologue button unavailable "+id):return false
	var i:int=0
	for sel in fixture["chapterCommands"]:
		if not check(chapter_click(ui,sel),"Actual G2 button unavailable "+JSON.stringify(sel)):return false
		i+=1
		if i==2:
			if not await desktop_layout(ui):return false
	return check(digest(ui.state)==fixture["terminalSha"] and ui.engine.eligible_for_arc(ui.state) and ui.begin_journey_button.visible and not ui.begin_journey_button.disabled,"Actual terminal/source eligibility differs")
func desktop_layout(ui:Control)->bool:
	# Test current production desktop logical viewport, not a phone-resize
	# claim or a modified project.godot. Show the source schedule to make
	# this the previously clipped high-content state.
	root.size=Vector2i(1000,700)
	ui.schedule_button.button_pressed=true
	await process_frame
	await process_frame
	for button in [ui.save_button,ui.load_button,ui.restart_button,ui.resume_journey_button]:
		button.grab_focus()
		await process_frame
		await process_frame
		var outer:Rect2=ui.page_scroll.get_global_rect()
		var bounds:Rect2=button.get_global_rect()
		if not check(button.is_visible_in_tree() and bounds.position.y>=outer.position.y-2 and bounds.end.y<=outer.end.y+2,"Desktop control obscured "+button.text):return false
		layout_checks+=1
	ui.schedule_button.button_pressed=false
	return true
func actual_begin(ui:Control,entry_hash:String)->Control:
	ui.begin_journey_button.pressed.emit()
	if not check(ui.journey_active and is_instance_valid(ui.journey_control) and not ui.is_visible_in_tree(),"Actual beginArc mount failed"):return null
	var journey:Control=ui.journey_control
	if not check(digest(journey.state_snapshot())==entry_hash and journey.is_visible_in_tree(),"Actual beginArc fingerprint differs"):return null
	return journey
func capture(journey:Control)->Dictionary:
	return {"state":digest(journey.state_snapshot()),"commands":journey.accepted_journey_snapshot()}
func save_journey(journey:Control,slot:int)->bool:
	journey.save_slot.select(slot-1)
	var path:String=journey.journey_saves.file_path(journey._chapter_engine,slot)
	if not check(not journey.save_button.disabled and not journey._replay_blocked,"G3 save controls disabled"):return false
	journey.save_button.pressed.emit()
	var record=read_json(path)
	if not check(record is Dictionary and record.keys().size()==JourneySave.FIELDS.size() and not record.has("state") and record["format"]==JourneySave.FORMAT and record["g2ReplayVersion"]=="g2-deterministic-v1" and record["snapshotSha256"]==journey._snapshot_sha256 and record["stateSha256"]==digest(journey.state_snapshot()),"Actual persisted replay record differs or contains raw state"):return false
	if not check(journey._chapter_engine.core.normalized(record["journeyCommands"])==journey._chapter_engine.core.normalized(journey.accepted_journey_snapshot()),"Accepted selector/draws not stored exactly"):return false
	if not check(journey.status.text.contains("已儲存旅程"),"Actual save control did not confirm success"):return false
	writes+=1
	slots[slot]={"path":path,"hash":FileAccess.get_sha256(path),"expected":capture(journey)}
	return true
func load_journey(journey:Control,slot:int)->bool:
	journey.save_slot.select(slot-1)
	journey.load_button.pressed.emit()
	if not check(capture(journey)==slots[slot]["expected"] and not journey._replay_blocked and FileAccess.get_sha256(slots[slot]["path"])==slots[slot]["hash"],"Active G3 reload differs "+str(slot)+": "+journey.last_error):return false
	reloads+=1
	return true
func startup_resume(ui:Control,slot:int)->Control:
	var before=digest(ui.state)
	ui.resume_journey_slot.select(slot-1)
	if not check(not ui.resume_journey_button.disabled,"Fresh host resume control disabled"):return null
	ui.resume_journey_button.pressed.emit()
	if not check(ui.journey_active and is_instance_valid(ui.journey_control) and digest(ui.state)==before and not ui.is_visible_in_tree(),"Startup replay did not mount independent journey: "+ui.status.text):return null
	var journey:Control=ui.journey_control
	if not check(capture(journey)==slots[slot]["expected"] and not journey._replay_blocked and FileAccess.get_sha256(slots[slot]["path"])==slots[slot]["hash"],"Startup G3 reconstructed state/log differs"):return null
	startup_resumes+=1
	return journey
func take_journey(ui:Control,step:Dictionary,check_modal:bool=false)->bool:
	var sel:Dictionary=ui._chapter_engine.core.normalized(step["selector"])
	var button=journey_button(ui,sel)
	if not check(button!=null and not button.disabled,"Actual source journey button unavailable "+JSON.stringify(sel)):return false
	var before=capture(ui)
	var warning:String=button.get_meta("source_option").get("warning","")
	button.pressed.emit()
	if not warning.is_empty():
		if not check(ui.confirmation.visible and ui.confirmation.dialog_text==warning and capture(ui)==before,"Warning bypassed actual state/log"):return false
		if check_modal and not check(not ui.save_game() and not ui.load_game() and capture(ui)==before,"Modal allowed save/load transition"):return false
		ui.confirmation.get_cancel_button().pressed.emit()
		await process_frame
		if not check(not ui.confirmation.visible and capture(ui)==before,"Cancelled warning created a command record"):return false
		button.pressed.emit()
		ui.confirmation.get_ok_button().pressed.emit()
		warning_checks+=1
	await process_frame
	var state:Dictionary=ui.state_snapshot()
	if not groups(state,step["afterGroups"],JSON.stringify(sel)) or not check(digest(state)==step["afterSha"] and ui.accepted_journey_snapshot().size()==before["commands"].size()+1 and not ui._replay_blocked,"Actual source state or accepted log differs "+JSON.stringify(sel)+" "+ui.last_error):return false
	return true
func reject_bad(journey:Control,path:String,raw:String)->bool:
	if not check(write_synthetic(path,raw),"Could not construct isolated invalid record"):return false
	var expected=FileAccess.get_sha256(path)
	var before=capture(journey)
	journey.save_slot.select(0)
	journey.load_button.pressed.emit()
	if not check(capture(journey)==before and FileAccess.get_sha256(path)==expected,"Bad G3 load changed state/log/original bytes"):return false
	journey.save_button.pressed.emit()
	if not check(capture(journey)==before and FileAccess.get_sha256(path)==expected,"Bad G3 overwrite destroyed original"):return false
	preserved+=1
	return true
func close_host(ui:Control)->void:
	ui.queue_free()
	await process_frame
	await process_frame

func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=3:printerr("Need snapshot, income save oracle, complete Salvation oracle");quit(1);return
	var test_data=OS.get_environment("XDG_DATA_HOME").trim_suffix("/")
	if not check(test_data.is_absolute_path() and ProjectSettings.globalize_path("user://").begins_with(test_data+"/"),"Requires fresh isolated XDG_DATA_HOME"):_finish();return
	var f=read_json(args[1])
	var final_fixture=read_json(args[2])
	if not check(f is Dictionary and f.get("format")=="venus-g3-save-income-parity" and f["cases"].size()==7 and final_fixture is Dictionary and final_fixture.get("format")=="venus-native-chain-parity-g3-late" and f["source"]["snapshotSha256"]==final_fixture["source"]["snapshotSha256"] and f["source"]["gameSha256"]==final_fixture["source"]["gameSha256"],"Wrong source oracles"):_finish();return
	var snapshot:String=args[0]
	var hash:String=f["source"]["snapshotSha256"]
	var chapter=launch(snapshot,hash)
	if chapter==null:_finish();return
	var resolver=JourneySave.new()
	for i in range(1,4):
		if not check(not FileAccess.file_exists(chapter.saves.file_path(chapter.engine,i)) and not FileAccess.file_exists(resolver.file_path(chapter.engine,i)),"Existing user file; test refused"):_finish();return
	if not await actual_terminal(chapter,f):_finish();return
	chapter.save_slot.select(2)
	chapter.save_button.pressed.emit()
	var g2_path:String=chapter.saves.file_path(chapter.engine,3)
	var g2_hash=FileAccess.get_sha256(g2_path)
	if not check(g2_hash.length()==64 and chapter.status.text.contains("已儲存"),"Actual first-chapter save not created"):_finish();return
	var g2_record:Dictionary=read_json(g2_path)
	var journey=actual_begin(chapter,f["entrySha"])
	if journey==null:_finish();return

	# Fixed seed drives the ACTUAL runtime RNG callable, not a substituted
	# result; independently sample the same initial draw, compare against
	# every exact JS income bucket encoded in the source oracle.
	var seed_value:int=0x1234abcd
	journey._rng.seed=seed_value
	var probe=RandomNumberGenerator.new();probe.seed=seed_value
	var actual:float=minf(probe.randf(),1.0-0.0000000000000001)
	var expected_hex:String=resolver.encode_draw(actual)
	var bucket:int=floori(actual*7.0)
	if not check(bucket>=0 and bucket<7 and expected_hex.length()==16,"Invalid test source draw"):_finish();return
	var sample:Dictionary=f["cases"][bucket]
	if not await take_journey(journey,f["first"]) or not await take_journey(journey,sample["income"]):_finish();return
	var commands:Array=journey.accepted_journey_snapshot()
	if not check(commands.size()==2 and commands[0]["rngCalls"]==0 and commands[1]["rngCalls"]==1 and commands[1]["draws"]==[expected_hex] and resolver.decode_draw(commands[1]["draws"][0])==actual,"Exact actual sampled RNG value omitted or rounded"):_finish();return
	random_draws+=1
	if not save_journey(journey,1):_finish();return
	var income_record:Dictionary=read_json(slots[1]["path"])
	await close_host(chapter)
	# Fresh startup resume reconstructs G2 from the G3 record, without
	# clicking/loading Chapter1 or supplying a terminal state fixture.
	chapter=launch(snapshot,hash)
	if chapter==null:_finish();return
	journey=startup_resume(chapter,1)
	if journey==null:_finish();return
	for step in sample["steps"]:
		if not await take_journey(journey,step,true):_finish();return
	if not check(journey.state_snapshot()["arc"]["season"]==3 and journey.state_snapshot()["arc"]["id"]=="feast" and journey.accepted_journey_snapshot().size()==20,"Actual recorded random-income continuation did not reach fourth season"):_finish();return
	if not save_journey(journey,2) or not load_journey(journey,1) or not load_journey(journey,2):_finish();return

	# Actual other route from independent saved G2 end. Save/reload in a
	# genuine active late encounter (turn stamp) and continue to the source
	# final. Both new-run UI and all source steps are genuine.
	await close_host(chapter)
	chapter=launch(snapshot,hash)
	if chapter==null:_finish();return
	chapter.save_slot.select(2)
	chapter.load_button.pressed.emit()
	if not check(digest(chapter.state)==final_fixture["terminal"]["sha"],"G2 terminal slot changed"):_finish();return
	journey=actual_begin(chapter,final_fixture["entry"]["afterSha"])
	if journey==null:_finish();return
	for step in final_fixture["steps"]:
		if not await take_journey(journey,step):_finish();return
	var battle_saved:bool=false
	for step in final_fixture["later"]:
		if not await take_journey(journey,step):_finish();return
		if not battle_saved and step["selector"].get("kind")=="encounter-key" and journey.state_snapshot()["arc"].has("fight"):
			if not save_journey(journey,3):_finish();return
			await close_host(chapter)
			chapter=launch(snapshot,hash)
			if chapter==null:_finish();return
			journey=startup_resume(chapter,3)
			if journey==null:_finish();return
			battle_saved=true
	if not check(battle_saved and journey.state_snapshot()["arc"]["final"]=="salvation" and journey.final_panel.visible,"Actual final after saved encounter not reached"):_finish();return
	if not save_journey(journey,3) or not load_journey(journey,3):_finish();return
	var end_record:Dictionary=read_json(slots[3]["path"])

	# Corrupt or incompatible G3 files are isolated to their own slot.
	# Positive slots 2/3 and G2 remain intact. Synthetic bytes only.
	var bad_path:String=slots[1]["path"]
	for field in ["format","schemaVersion","replayVersion","g2ReplayVersion","projectId","gameVersion","snapshotSha256","stateSha256","g2TerminalSha256","journeyEntrySha256"]:
		var bad=income_record.duplicate(true)
		bad[field]=67 if field=="schemaVersion" else "f".repeat(64) if field in ["snapshotSha256","stateSha256","g2TerminalSha256","journeyEntrySha256"] else "wrong"
		if not reject_bad(journey,bad_path,JSON.stringify(bad)):_finish();return
	var bad=income_record.duplicate(true)
	bad["journeyCommands"][1]["draws"]=[]
	bad["journeyCommands"][1]["rngCalls"]=0
	if not reject_bad(journey,bad_path,JSON.stringify(bad)):_finish();return
	bad=income_record.duplicate(true)
	bad["journeyCommands"][0]["draws"]=[expected_hex]
	bad["journeyCommands"][0]["rngCalls"]=1
	if not reject_bad(journey,bad_path,JSON.stringify(bad)):_finish();return
	bad=income_record.duplicate(true)
	bad["journeyCommands"][1]["draws"]=["000000000000f87f"] # NaN
	if not reject_bad(journey,bad_path,JSON.stringify(bad)):_finish();return
	bad=income_record.duplicate(true)
	bad["journeyCommands"][1]["selector"]={"kind":"choice","choiceId":"p2.fake/action"}
	if not reject_bad(journey,bad_path,JSON.stringify(bad)):_finish();return
	bad=end_record.duplicate(true)
	for row in bad["journeyCommands"]:
		if row["selector"].has("stamp375"):
			row["selector"]["stamp375"]="99-"
			break
	if not reject_bad(journey,bad_path,JSON.stringify(bad)):_finish();return
	bad=end_record.duplicate(true)
	for row in bad["journeyCommands"]:
		if row["selector"].get("kind")=="encounter-key":
			row["selector"]["turn"]=99
			break
	if not reject_bad(journey,bad_path,JSON.stringify(bad)):_finish();return
	bad=income_record.duplicate(true);bad["state"]={"gold":999999}
	if not reject_bad(journey,bad_path,JSON.stringify(bad)) or not reject_bad(journey,bad_path,JSON.stringify(g2_record)) or not reject_bad(journey,bad_path,"{truncated"):_finish();return
	if not check(FileAccess.get_sha256(slots[2]["path"])==slots[2]["hash"] and FileAccess.get_sha256(slots[3]["path"])==slots[3]["hash"] and FileAccess.get_sha256(g2_path)==g2_hash,"Damage spread into other slots/G2"):_finish();return
	await close_host(chapter)
	chapter=launch(snapshot,hash)
	if chapter==null:_finish();return
	var before=digest(chapter.state)
	var bad_hash=FileAccess.get_sha256(bad_path)
	chapter.resume_journey_slot.select(0)
	chapter.resume_journey_button.pressed.emit()
	if not check(not chapter.journey_active and digest(chapter.state)==before and chapter.is_visible_in_tree() and FileAccess.get_sha256(bad_path)==bad_hash,"Broken startup slot removed progress or file"):_finish();return
	journey=startup_resume(chapter,3)
	if journey==null:_finish();return
	if not check(journey.state_snapshot()["arc"]["final"]=="salvation" and journey.final_panel.visible and FileAccess.get_sha256(g2_path)==g2_hash,"Valid isolated final slot no longer usable"):_finish();return
	var dir=DirAccess.open(slots[3]["path"].get_base_dir())
	if not check(dir!=null and dir.get_files().size()==3,"Unexpected temporary or replaced G3 files"):_finish();return
	_finish()

func _finish()->void:
	if failure.is_empty() and writes==4 and reloads==3 and startup_resumes==3 and preserved==19 and random_draws==1 and layout_checks==4:
		print("PASS G3 native recorded-RNG replay save: 3 independent slots, ",writes," verified writes, ",reloads," active reloads + ",startup_resumes," fresh startup resumes, ",preserved," corrupt/incompatible originals preserved, ",random_draws," exact actual RNG draw through 4 seasons, active encounter + Salvation final restored, ",layout_checks," desktop controls reachable, ",warning_checks," source warnings; G2 untouched")
		quit(0)
	else:
		printerr("FAIL G3 replay save: "+failure+" counts="+str([writes,reloads,startup_resumes,preserved,random_draws,layout_checks,warning_checks]))
		quit(1)
