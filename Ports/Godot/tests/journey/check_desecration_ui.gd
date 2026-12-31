extends SceneTree
## Actual G2 v2 controls, source proof link and pressure choices, actual
## replay-validated tenth handoff and native journey controls. Only hashes,
## source selectors and observed test RNG doubles in fixture.
const Chapter=preload("res://ui/chapter1.tscn")
var error:String=""
var blocked:int=0
var board_views:int=0
var battle_views:int=0
var final_views:int=0
var warning_checks:int=0
var focus_checks:int=0
var g2_count:int=0
var g3_count:int=0
var g2_draws:int=0
var g3_draws:int=0
var proof_checks:int=0
var push_checks:int=0
var failed_wax:int=0
func _initialize()->void:call_deferred("_run")
func _check(ok:bool,msg:String)->bool:
	if not ok and error.is_empty():error=msg
	return ok
func _hash(s:Dictionary)->String:return JSON.stringify(s).sha256_text()
func _log_hash(ui:Control)->String:return JSON.stringify(ui.accepted_journey_snapshot()).sha256_text()
func _button(ui:Control,sel:Dictionary)->Button:
	for b in ui._buttons:
		if b.get_meta("source_option")["selector"]==sel:return b
	return null
func _g2_button(ui:Control,sel:Dictionary)->Button:
	for b in (ui.locations if sel.get("kind")=="visit" else ui.options).get_children():
		if b is Button and b.get_meta("selector")==sel:return b
	return null
func _press(key:Key,shift:bool=false)->void:
	var event=InputEventKey.new();event.keycode=key;event.physical_keycode=key;event.pressed=true;event.shift_pressed=shift
	root.push_input(event)
	var released=event.duplicate();released.pressed=false;root.push_input(released)
func _settle()->void:
	await process_frame;await process_frame
func _board(ui:Control,expected:Variant,at:String)->bool:
	if expected==null:
		return _check(not ui.hearing_panel.visible,"Court data appeared before actual preparation "+at)
	if not _check(ui.hearing_panel.visible and ui.proof_slots.get_child_count()==6,"Six source custody slots not displayed "+at):return false
	var slot_hashes:Array=[]
	for label in ui.proof_slots.get_children():
		slot_hashes.append(label.text.sha256_text())
	var actual={"summarySha":ui.hearing_summary.text.sha256_text(),"caseSha":ui.hearing_case.text.sha256_text(),"outlookSha":ui.hearing_outlook.text.sha256_text(),"draftSha":ui.hearing_draft.text.sha256_text(),"slots":slot_hashes,"recordSha":ui.hearing_record.text.sha256_text()}
	board_views+=1
	return _check(JSON.stringify(actual)==JSON.stringify(expected),"Actual custody, score, outlook, draft or past record differs "+at+" actual="+JSON.stringify(actual)+" expected="+JSON.stringify(expected))
func _battle(ui:Control,expected:Variant,at:String)->bool:
	if expected==null:return _check(not ui.battle_panel.visible,"Stale combat panel outside active encounter "+at)
	if not _check(ui.battle_panel.visible,"Missing actual battle resource panel "+at):return false
	var b:Dictionary=ui.state_snapshot()["arc"]["fight"]
	var actual={"playerSha":ui.player_battle.text.sha256_text(),"enemySha":ui.enemy_battle.text.sha256_text(),"life":int(ui.player_meter.value),"full":int(ui.player_meter.max_value),"hp":int(ui.enemy_meter.value),"max":int(ui.enemy_meter.max_value),"logSha":str(b["log"]).sha256_text(),"encounterId":int(b["n"]),"turn":int(b["turn"])}
	var wanted:Dictionary=expected.duplicate(true)
	for key in ["life","full","hp","max","encounterId","turn"]:wanted[key]=int(wanted[key])
	if not _check(str(b["log"]).is_empty() or ui.body.text.contains(str(b["log"])),"Actual combat log missing "+at):return false
	battle_views+=1
	return _check(JSON.stringify(actual)==JSON.stringify(wanted),"Actual combat life/energy/poise/forecast panel differs "+at+" actual="+JSON.stringify(actual)+" expected="+JSON.stringify(wanted))
func _final(ui:Control,expected:Variant,at:String)->bool:
	if expected==null:return _check(not ui.final_panel.visible,"Premature ending or inheritance shown "+at)
	if not _check(ui.final_panel.visible and ui.final_fates.get_child_count()==5,"Actual five source fates missing "+at):return false
	var fates:Array=[]
	for label in ui.final_fates.get_children():fates.append(label.text.sha256_text())
	var actual={"summarySha":ui.final_summary.text.sha256_text(),"fates":fates,"outlookSha":ui.final_outlook.text.sha256_text()}
	final_views+=1
	return _check(JSON.stringify(actual)==JSON.stringify(expected),"Actual final fates/score/inheritance differ "+at+" actual="+JSON.stringify(actual)+" expected="+JSON.stringify(expected))
func _compare(ui:Control,expected:Dictionary,at:String)->bool:
	var actual={"titleSha256":ui.title_label.text.sha256_text(),"speakerSha256":ui.speaker_label.text.sha256_text(),"textSha256":ui.body.text.sha256_text(),"noteSha256":ui.note.text.sha256_text(),"options":[]}
	for b in ui._buttons:
		var o:Dictionary=b.get_meta("source_option")
		var shortcut:int=b.get_meta("shortcut")
		actual["options"].append({"selector":o["selector"],"labelSha256":o["label"].sha256_text(),"hintSha256":str(o.get("hint","")).sha256_text(),"warningSha256":str(o.get("warning","")).sha256_text(),"available":o["available"],"supported":o["supported"],"shortcut":shortcut})
		if not _check(b.text==(str(shortcut)+". " if shortcut>0 else "")+o["label"] and b.disabled==not (o["available"] and o["supported"]),"Displayed source choice or disabled state diverged "+at):return false
		if b.disabled:
			var before=_hash(ui.state_snapshot())
			if not _check(not ui.request_command(o["selector"]) and _hash(ui.state_snapshot())==before,"Unverified choice executed "+at):return false
			blocked+=1
		for field in ["hint","warning"]:
			if not _check(str(o.get(field,"")).is_empty() or b.tooltip_text.contains(str(o[field])),"Missing source hint or warning "+at):return false
	var expected_scene:Dictionary=expected.duplicate(true);expected_scene.erase("board");expected_scene.erase("battle");expected_scene.erase("final")
	for option in expected_scene["options"]:
		option["shortcut"]=int(option["shortcut"])
		if option["selector"].get("kind")=="encounter-key":
			option["selector"]["encounterId"]=int(option["selector"]["encounterId"])
			option["selector"]["turn"]=int(option["selector"]["turn"])
	return _check(JSON.stringify(actual)==JSON.stringify(expected_scene),"Actual source title/body/options differ "+at+" actual="+JSON.stringify(actual)+" expected="+JSON.stringify(expected_scene)) and _board(ui,expected["board"],at) and _battle(ui,expected["battle"],at) and _final(ui,expected["final"],at)

func _g2_view(ui:Control,expected:Dictionary,selected:Dictionary)->bool:
	var label:String=""
	if not selected.is_empty():
		var b:Button=_g2_button(ui,selected)
		if not _check(b!=null and not b.disabled,"Absent actual G2 source control "+JSON.stringify(selected)):return false
		label=b.text if selected["kind"]=="visit" else b.text.substr(b.text.find(". ")+2)
		if not _check(label.sha256_text()==expected["selectedLabelSha"],"G2 actual selected source label hash differs "+JSON.stringify(selected)):return false
	# Native G2's displayed proof is the exact original two source witnesses
	# plus the UI's evidence headings, not an invented choice or state.
	if not _check(ui.title_label.text.sha256_text()==expected["titleSha"] and ui.speaker_label.text.sha256_text()==expected["speakerSha"] and ui.body.text.sha256_text()==expected["bodySha"],"G2 source visible scene hashes differ "+JSON.stringify(selected)):return false
	if expected.get("proof") is Dictionary:
		var row:Array=ui.engine.book["content"]["systems"]["proofs"].filter(func(r):return r[0]=="time_rift")[0]
		if not _check(ui.body.text.contains(row[1]) and ui.body.text.contains(row[2]) and ui.body.text.contains(row[3]),"Actual source witnesses not visible"):return false
		if not expected["proof"]["linked"]:
			var link:Button=_g2_button(ui,{"kind":"source-link","id":"time_rift"})
			var continue_button:Button=_g2_button(ui,{"kind":"choice","choiceId":"bargain.01"})
			if not _check(link!=null and not link.disabled and continue_button!=null and continue_button.disabled and link.tooltip_text.sha256_text()==expected["proof"]["evidenceSha"],"Source link not required or exact witness text lost"):return false
			var digest:String=_hash(ui.state)
			if not _check(not ui.request_command({"kind":"choice","choiceId":"bargain.01"}) and _hash(ui.state)==digest,"Unlinked proof bypassed"):return false
		else:
			if not _check(_g2_button(ui,{"kind":"source-link","id":"time_rift"})==null and ui.body.text.contains("已連線　"+row[1]),"Linked proof was not retained/read-only"):return false
		proof_checks+=1
	return true

func _g2_step(ui:Control,row:Dictionary,seed_value:int=0,main:bool=true)->bool:
	var sel:Dictionary=row["selector"]
	# Compare exact hex bits produced in the JS source oracle. Godot JSON
	# decimal parsing may round a binary64 sample by one ULP.
	var expected_draws:Array=row["encodedDraws"]
	if not expected_draws.is_empty():ui.runtime_rng.seed=seed_value
	if row.get("view",row.get("before")) is Dictionary:
		if not _g2_view(ui,row.get("view",row.get("before")),sel):return false
	var b:Button=_g2_button(ui,sel)
	if not _check(b!=null and not b.disabled,"Actual G2 option unavailable "+JSON.stringify(sel)):return false
	var before_log:int=ui.accepted_commands.size()
	var recorded:bool=not expected_draws.is_empty() or sel["kind"] in ["source-link","push"] or ui.saves.contract_for_commands(ui.accepted_commands)==ui.saves.RECORDED_REPLAY_VERSION
	if sel["kind"] in ["source-link","push"]:
		b.grab_focus();await _settle()
		if not _check(root.gui_get_focus_owner()==b,"Actual focused source link/push unavailable"):return false
		_press(KEY_ENTER)
		await _settle()
	else:
		b.pressed.emit();await process_frame
	if not _check(_hash(ui.state)==row["afterSha"] and not ui.replay_blocked and ui.accepted_commands.size()==before_log+1,"Actual G2 state/log differs "+JSON.stringify(sel)):return false
	if recorded:
		if not _check(ui.accepted_commands.back()==ui.saves.command_record(sel,expected_draws,row["afterSha"]),"Exact recorded G2 source draw or selector mismatch"):return false
	else:
		if not _check(ui.accepted_commands.back()==sel,"Legacy deterministic G2 prefix changed"):return false
	if main:g2_count+=1;g2_draws+=expected_draws.size()
	return true

func _start_host(f:Dictionary,snapshot:String)->Control:
	var ui=Chapter.instantiate();root.add_child(ui)
	if not _check(ui.configure(snapshot,f["source"]["snapshotSha256"]),"Actual G2 host source refused"):return null
	for i in range(f["prologue"].size()):
		var sel={"kind":"choice","choiceId":f["prologue"][i]}
		if not _g2_view(ui,f["prologueViews"][i],sel):return null
		_g2_button(ui,sel).pressed.emit()
	if not _check(_hash(ui.state)==f["guildSha"],"Actual G1→guild source hash differs"):return null
	return ui

func _push_cases(f:Dictionary,snapshot:String)->bool:
	for item in f["pushCases"]:
		var ui:Control=_start_host(f,snapshot)
		if ui==null:return false
		for row in item["commands"]:
			var sel:Dictionary=row["selector"]
			if sel["kind"]=="push":
				var before:String=_hash(ui.state);var oldlog:String=JSON.stringify(ui.accepted_commands)
				if not _check(ui.state.has("push337") and ui.options.get_children().filter(func(b):return not b.disabled).size()==2 and not ui.request_command({"kind":"choice","choiceId":"merchant.02"}) and _hash(ui.state)==before and JSON.stringify(ui.accepted_commands)==oldlog,"Pending push allowed reroll or wrong options"):return false
			if not await _g2_step(ui,row,int(item["seed"]),false):return false
		if not _g2_view(ui,item["after"],{}) or not _check(not ui.state.has("push337") and ui.state["sp"]==item["sp"],"Actual source push settlement differs"):return false
		var reconstructed:Dictionary=ui.saves.replay(ui.engine,ui.entry_path,ui.accepted_commands)
		if not _check(not reconstructed.is_empty() and _hash(reconstructed["state"])==_hash(ui.state),"Actual push log not replayable"):return false
		push_checks+=1;ui.queue_free();await process_frame
	return true

func _check_failed_wax(ui:Control,f:Dictionary)->bool:
	var failed:Dictionary=f["failedWax"]
	if not _check(_hash(ui.state_snapshot())==failed["beforeSha"],"Wrong actual pre-wax source state"):return false
	var before_log:String=_log_hash(ui)
	ui.save_slot.select(1)
	if not _check(ui.save_game(),"Exact pre-wax manual test save failed"):return false
	ui._rng.seed=int(failed["seed"])
	var b:Button=_button(ui,failed["selector"])
	if not _check(b!=null and not b.disabled,"Actual wax source check absent"):return false
	b.pressed.emit()
	await _settle()
	var actual:Array=failed["encodedDraws"]
	var log:Array=ui.accepted_journey_snapshot()
	if not _check(_hash(ui.state_snapshot())==failed["afterSha"] and log.back()==ui.journey_saves.command_record(failed["selector"],actual,failed["afterSha"]),"Failed actual wax sample hash/log differs actual="+_hash(ui.state_snapshot())+" expected="+failed["afterSha"]+" actualLog="+JSON.stringify(log.back())+" expectedLog="+JSON.stringify(ui.journey_saves.command_record(failed["selector"],actual,failed["afterSha"]))+" error="+ui.last_error):return false
	var old_blocks:int=blocked
	if not _compare(ui,failed["view"],"actual failed wax"):return false
	blocked=old_blocks # Failure branch is counted separately from primary path.
	var before:String=_hash(ui.state_snapshot());var record:String=_log_hash(ui)
	if not _check(ui.boundary.visible and ui._buttons.all(func(q):return q.disabled) and not ui.request_command(failed["selector"]) and _hash(ui.state_snapshot())==before and _log_hash(ui)==record,"Failed wax reroll or unsupported continuation exposed"):return false
	# Use an explicit isolated manual load, not a hidden retry/reset in game.
	if not _check(ui.load_game() and _hash(ui.state_snapshot())==failed["beforeSha"] and _log_hash(ui)==before_log,"Manual pre-wax test reload differs"):return false
	failed_wax+=1
	return true

## Optional test-only hook for the separate polished UI acceptance suite.
func _terminal_checkpoint(_ui:Control)->bool:return true

func _live_route(f:Dictionary,snapshot:String)->bool:
	var host:Control=_start_host(f,snapshot)
	if host==null:return false
	for row in f["previous"]:
		if not await _g2_step(host,row,int(f["samples"]["merchant"]["seed"])):return false
	if not _g2_view(host,f["terminal"]["view"],{}) or not _check(_hash(host.state)==f["terminal"]["sha"] and host.engine.eligible_for_arc(host.state) and host.begin_journey_button.visible and not host.begin_journey_button.disabled,"Genuine Awake continuation missing"):return false
	if not _check(host.saves.contract_for_commands(host.accepted_commands)==host.saves.RECORDED_REPLAY_VERSION,"Actual G2 live path lost v2 recorded log"):return false
	host.save_slot.select(0)
	if not _check(host.save_game(),"Actual G2 v2 terminal save failed"):return false
	var parent_save:String=host.saves.file_path(host.engine,1)
	var parent_sha:String=FileAccess.get_sha256(parent_save)
	var terminal_sha:String=_hash(host.state)
	var parent_log:Array=host.accepted_commands.duplicate(true)
	host.begin_journey_button.pressed.emit()
	await _settle()
	var ui:Control=host.journey_control
	if not _check(host.journey_active and ui!=null and ui.visible and not host.visible and _hash(ui.state_snapshot())==f["entry"]["afterSha"],"Actual native tenth handoff failed "+host.status.text):return false
	var last_encounter:Dictionary={}
	for row in f["steps"]:
		var sel:Dictionary=row["selector"].duplicate(true)
		if sel.get("kind")=="encounter-key":
			sel["encounterId"]=int(sel["encounterId"]);sel["turn"]=int(sel["turn"])
		if sel.get("choiceId")=="p3.wax/check":
			if not await _check_failed_wax(ui,f):return false
			ui._rng.seed=int(f["samples"]["wax"]["seed"])
		if not _compare(ui,row["view"],"actual tenth "+JSON.stringify(sel)):return false
		var a:Dictionary=ui.state_snapshot()["arc"]
		var before:String=_hash(ui.state_snapshot());var accepted:String=_log_hash(ui)
		if a["id"]=="trial":
			if not _check(a["exhibits"].count(true)==0 and ui.proof_slots.get_children().all(func(label):return label.text.contains("未收錄的證物")) and ui._buttons.size()==1 and ui._buttons[0].get_meta("shortcut")==7,"Blank hearing offered hidden proof or wrong shortcut"):return false
			# True native Tab/Shift-Tab and Enter from focused story to passing
			# the actual empty board; warn/cancel before accepting.
			ui.body.grab_focus();await _settle();_press(KEY_TAB);await _settle()
			if not _check(root.gui_get_focus_owner()==ui._buttons[0],"Blank hearing Tab did not reach source pass"):return false
			_press(KEY_TAB,true);await _settle()
			if not _check(root.gui_get_focus_owner()==ui.body,"Blank hearing Shift-Tab did not return to source text"):return false
			_press(KEY_TAB);await _settle();_press(KEY_ENTER);await _settle();focus_checks+=3
		elif a.has("fight"):
			var b:Button=_button(ui,sel)
			if not _check(b!=null and not b.disabled,"Actual combat selector not offered"):return false
			if not last_encounter.is_empty() and last_encounter.get("encounterId")==sel.get("encounterId"):
				if not _check(not ui.request_command(last_encounter) and _hash(ui.state_snapshot())==before and _log_hash(ui)==accepted,"Past-turn encounter command accepted"):return false
			last_encounter=sel.duplicate(true)
			_press(KEY_1+int(b.get_meta("shortcut"))-1);await _settle()
		else:
			var b:Button=_button(ui,sel)
			if not _check(b!=null and not b.disabled,"Actual tenth source button unavailable"):return false
			b.pressed.emit();await process_frame
		if row["actualWarning"]:
			var expected:Dictionary=row["view"]["options"].filter(func(o):return o["selector"]==sel)[0]
			if not _check(ui.confirmation.visible and ui.confirmation.dialog_text.sha256_text()==expected["warningSha256"] and _hash(ui.state_snapshot())==before and _log_hash(ui)==accepted,"Actual warning lost or bypassed"):return false
			ui.confirmation.get_cancel_button().pressed.emit();await process_frame
			if not _check(not ui.confirmation.visible and _hash(ui.state_snapshot())==before and _log_hash(ui)==accepted,"Canceled actual warning mutated progress"):return false
			_button(ui,sel).pressed.emit()
			ui.confirmation.get_ok_button().pressed.emit();await process_frame
			warning_checks+=1
		var draws:Array=row["encodedDraws"]
		if not _check(_hash(ui.state_snapshot())==row["afterSha"] and ui.accepted_journey_snapshot().size()==g3_count+1 and ui.accepted_journey_snapshot().back()==ui.journey_saves.command_record(sel,draws,row["afterSha"]),"Actual tenth native source state/draw log differs "+JSON.stringify(sel)+" "+ui.last_error):return false
		g3_count+=1;g3_draws+=draws.size()
	var end:Dictionary=f["endpoint"];var s:Dictionary=ui.state_snapshot()
	if not _compare(ui,end["view"],"actual tenth source terminal"):return false
	if not await _terminal_checkpoint(ui):return false
	if not _check(_hash(s)==end["stateSha"] and s["arc"]["final"]=="desecration" and s["VenusState"]["venus_consent"]==0 and s["arc"]["score"]==-4 and s["Arc2_WorldSeed"]["eligible"] and s["Arc2_WorldSeed"]["world_state_tag"]=="dominion_backlash" and ui.final_panel.visible and ui._buttons.all(func(b):return b.disabled),"Actual tenth source final fates, consent, inheritance or disabled rewind differs"):return false
	if not _check(_hash(host.state)==terminal_sha and host.accepted_commands==parent_log and FileAccess.get_sha256(parent_save)==parent_sha,"G3 changed source G2 terminal or save"):return false
	ui.save_slot.select(0)
	if not _check(ui.save_game(),"Actual tenth journey final save failed "+ui.last_error):return false
	var final_log:Array=ui.accepted_journey_snapshot()
	var path:String=ui.journey_saves.file_path(host.engine,1)
	var bytes:String=FileAccess.get_sha256(path)
	if not _check(bytes.length()==64 and ui.load_game() and _hash(ui.state_snapshot())==end["stateSha"] and ui.accepted_journey_snapshot()==final_log,"Actual tenth final replay reload differs "+ui.last_error):return false
	host.queue_free();await _settle()
	var resumed=Chapter.instantiate();root.add_child(resumed)
	if not _check(resumed.configure(snapshot,f["source"]["snapshotSha256"]) and resumed.resume_journey(),"Actual startup tenth native resume failed"):return false
	if not _check(_hash(resumed.journey_control.state_snapshot())==end["stateSha"] and resumed.journey_control.accepted_journey_snapshot()==final_log and FileAccess.get_sha256(path)==bytes,"Startup tenth exact final replay/hash differs"):return false
	return true

func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Need actual source snapshot and tenth UI hash-only reference");quit(1);return
	var test_data=OS.get_environment("XDG_DATA_HOME").trim_suffix("/")
	if not _check(test_data.is_absolute_path() and ProjectSettings.globalize_path("user://").begins_with(test_data+"/"),"Must use isolated native user directory"):_finish();return
	var f:Dictionary=JSON.parse_string(FileAccess.get_file_as_string(args[1]))
	root.size=Vector2i(1000,700)
	if not await _push_cases(f,args[0]) or not await _live_route(f,args[0]):_finish();return
	_check(g2_count==22 and g3_count==64 and g2_draws==2 and g3_draws==2 and warning_checks==8 and board_views==5 and battle_views==13 and final_views==1 and blocked>=int(f["counts"]["blocks"]) and focus_checks==9 and proof_checks==2 and push_checks==2 and failed_wax==1,"Incomplete tenth actual UI proof counters")
	_finish()
func _finish()->void:
	if error.is_empty():
		print("PASS actual tenth native source UI: ",g2_count," G2 + ",g3_count," G3; ",g2_draws+g3_draws," exact source RNG draws; ",battle_views," combat/ ",board_views," empty-hearing views; ",warning_checks," actual warning cancels; ",focus_checks," Tab/ShiftTab/Enter focus checks; ",push_checks," exact push variants; failed wax blocked; 5 source fates and consent0; native replay/save preserved")
		quit(0)
	else:printerr("FAIL tenth native UI: "+error);quit(1)
