extends SceneTree
## Actual retained-host terminal signal test. No direct state assignment,
## source game save, seeded state, or generated ending; use real Mortal
## path buttons and exact source group hashes supplied by reviewed oracle.
const Chapter=preload("res://ui/chapter1.tscn")
var failure:String=""
var turns:int=0
var restore_checks:int=0
func _initialize()->void:call_deferred("_run")
func check(ok:bool,msg:String)->bool:
	if not ok and failure.is_empty():failure=msg
	return ok
func digest(value:Variant)->String:return JSON.stringify(value).sha256_text()
func _settle()->void:
	await process_frame;await process_frame
func _click(container:Container,selector:Dictionary)->bool:
	for b in container.get_children():
		if b is Button and b.get_meta("selector",{})==selector and not b.disabled:
			b.pressed.emit();return true
	return false
func _finish()->void:
	if failure.is_empty():
		print("PASS native retained host return: ",turns," actual Mortal journey choices; dirty cancellation then confirmed return; ",restore_checks," exact retained host restores (actual G2 terminal and fresh startup), clean return + re-resume, G2/G3 slot bytes unchanged, no stale sibling or signal")
		quit(0)
	else:printerr("FAIL retained host return: "+failure);quit(1)
func _host_progress(host:Control)->Dictionary:
	return {"state":digest(host.state),"phase":host.phase,"path":digest(host.entry_path),"commands":digest(host.accepted_commands),"replayBlocked":host.replay_blocked}
func _restored(host:Control,before:Dictionary,old:WeakRef,g2_path:String,g2_hash:String,g3_path:String,g3_hash:String)->bool:
	if not check(not host.journey_active and host.journey_control==null and host.visible and host.is_processing_input() and old.get_ref()==null,"Old mounted journey still owns input"):return false
	if not check(_host_progress(host)==before and not host.save_button.disabled and not host.load_button.disabled and not host.resume_journey_button.disabled and not host.restart_button.disabled,"Retained host progress or verified controls changed"):return false
	if not check(FileAccess.get_sha256(g2_path)==g2_hash and FileAccess.get_sha256(g3_path)==g3_hash and not host.tree_exiting.is_connected(host._cleanup_journey),"Returning changed disk bytes or retained stale signal callback"):return false
	restore_checks+=1
	return true
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Need source snapshot and genuine Mortal hash fixture");quit(1);return
	var data=OS.get_environment("XDG_DATA_HOME").trim_suffix("/")
	if not check(data.is_absolute_path() and ProjectSettings.globalize_path("user://").begins_with(data+"/"),"Requires fresh isolated XDG_DATA_HOME"):_finish();return
	var fixture=JSON.parse_string(FileAccess.get_file_as_string(args[1]))
	if not check(fixture is Dictionary and fixture.get("endpoint",{}).get("id")=="mortal" and fixture.get("previous",[]).size()==29 and fixture.get("steps",[]).size()==24,"Wrong genuine Mortal path fixture"):_finish();return
	var host=Chapter.instantiate();root.add_child(host);root.size=Vector2i(1000,700);await _settle()
	if not check(host.configure(args[0],fixture["source"]["snapshotSha256"]),"Native source rejected"):_finish();return
	fixture=host.engine.core.normalized(fixture)
	for id in fixture["prologue"]:
		if not check(_click(host.options,{"kind":"choice","choiceId":id}),"Actual prologue option missing"):_finish();return
	for row in fixture["previous"]:
		var sel:Dictionary=row["selector"]
		if not check(_click(host.locations if sel["kind"]=="visit" else host.options,sel) and digest(host.state)==row["afterSha"],"Actual chapter-one path drifted"):_finish();return
	var before=_host_progress(host)
	if not check(before["state"]==fixture["terminal"]["sha"] and host.begin_journey_button.visible and not host.begin_journey_button.disabled,"Actual live chapter-one final unavailable"):_finish();return
	var g2_path:String=host.saves.file_path(host.engine,1)
	host.save_slot.select(0);host.save_button.pressed.emit()
	var g2_hash=FileAccess.get_sha256(g2_path)
	if not check(g2_hash.length()==64,"G2 terminal save failed"):_finish();return
	host.begin_journey_button.pressed.emit()
	if not check(host.journey_active and not host.visible and is_instance_valid(host.journey_control),"Actual replay-gated journey failed"):_finish();return
	var ui=host.journey_control
	var g3_path:String=ui.journey_saves.file_path(host.engine,1)
	if not check(not FileAccess.file_exists(g3_path) and digest(ui.state_snapshot())==fixture["entry"]["afterSha"],"Fresh actual journey or isolated slot mismatch"):_finish();return
	var mid_hash:String=""
	for row in fixture["steps"]:
		var button:Button=null
		for b in ui._buttons:
			if b.get_meta("source_option",{}).get("selector")==row["selector"] and not b.disabled:button=b;break
		if not check(button!=null,"Actual source journey option missing"):_finish();return
		button.pressed.emit()
		if ui.confirmation.visible:ui.confirmation.get_ok_button().pressed.emit()
		await _settle()
		if not check(digest(ui.state_snapshot())==row["afterSha"],"Actual source journey step drifted"):_finish();return
		turns+=1
		if turns==3:
			ui.save_slot.select(0);ui.save_button.pressed.emit()
			mid_hash=FileAccess.get_sha256(g3_path)
			if not check(mid_hash.length()==64 and not ui.has_unsaved_progress(),"Midroute save did not mark exact progress"):_finish();return
	var final=digest(ui.state_snapshot())
	var final_log=digest(ui.accepted_journey_snapshot())
	if not check(turns==24 and ui.final_panel.visible and ui.return_button.visible and ui.has_unsaved_progress(),"Source terminal return unavailable"):_finish();return
	ui.return_button.pressed.emit();await _settle()
	if not check(ui.return_dialog.visible and host.journey_active and digest(ui.state_snapshot())==final,"Dirty terminal return lacks confirmation"):_finish();return
	ui.return_dialog.get_cancel_button().pressed.emit();await _settle()
	if not check(not ui.return_dialog.visible and host.journey_active and digest(ui.state_snapshot())==final and digest(ui.accepted_journey_snapshot())==final_log and FileAccess.get_sha256(g3_path)==mid_hash,"Canceled dirty return advanced or saved"):_finish();return
	var old=weakref(ui)
	ui.return_button.pressed.emit();ui.return_dialog.get_ok_button().pressed.emit();await _settle()
	if not _restored(host,before,old,g2_path,g2_hash,g3_path,mid_hash):_finish();return
	# Resume the existing saved prefix only: confirmed unsaved final did
	# not silently overwrite slot. Replay actual remaining source choices.
	host.resume_journey_slot.select(0);host.resume_journey_button.pressed.emit()
	if not check(host.journey_active and not host.visible and is_instance_valid(host.journey_control),"Retained host could not resume saved prefix"):_finish();return
	ui=host.journey_control
	if not check(not ui.has_unsaved_progress() and digest(ui.state_snapshot())==fixture["steps"][2]["afterSha"] and FileAccess.get_sha256(g3_path)==mid_hash,"Confirmed dirty return overwrote saved prefix"):_finish();return
	for row in fixture["steps"].slice(3):
		var button:Button=null
		for b in ui._buttons:
			if b.get_meta("source_option",{}).get("selector")==row["selector"] and not b.disabled:button=b;break
		if not check(button!=null,"Actual resumed journey option missing"):_finish();return
		button.pressed.emit()
		if ui.confirmation.visible:ui.confirmation.get_ok_button().pressed.emit()
		await _settle()
		if not check(digest(ui.state_snapshot())==row["afterSha"],"Actual resumed journey state drifted"):_finish();return
	if not check(digest(ui.state_snapshot())==final and digest(ui.accepted_journey_snapshot())==final_log,"Resumed source terminal differs"):_finish();return
	ui.save_button.pressed.emit()
	var final_save=FileAccess.get_sha256(g3_path)
	if not check(final_save.length()==64 and final_save!=mid_hash and not ui.has_unsaved_progress(),"True final save failed"):_finish();return
	old=weakref(ui)
	ui.return_button.pressed.emit();await _settle()
	if not _restored(host,before,old,g2_path,g2_hash,g3_path,final_save):_finish();return
	var fresh=Chapter.instantiate();root.add_child(fresh);await _settle()
	if not check(fresh.configure(args[0],fixture["source"]["snapshotSha256"]),"Fresh startup host rejected"):_finish();return
	var initial=_host_progress(fresh)
	fresh.resume_journey_slot.select(0);fresh.resume_journey_button.pressed.emit()
	if not check(fresh.journey_active and is_instance_valid(fresh.journey_control),"Fresh startup resume failed"):_finish();return
	ui=fresh.journey_control
	if not check(not ui.has_unsaved_progress() and digest(ui.state_snapshot())==final and digest(ui.accepted_journey_snapshot())==final_log,"Fresh startup source final changed"):_finish();return
	old=weakref(ui)
	ui.return_button.pressed.emit();await _settle()
	if not _restored(fresh,initial,old,g2_path,g2_hash,g3_path,final_save):_finish();return
	fresh.resume_journey_button.pressed.emit()
	if not check(fresh.journey_active and digest(fresh.journey_control.state_snapshot())==final and digest(fresh.journey_control.accepted_journey_snapshot())==final_log and FileAccess.get_sha256(g3_path)==final_save and FileAccess.get_sha256(g2_path)==g2_hash,"Repeated clean return/resume changed exact saved progress"):_finish();return
	_finish()
