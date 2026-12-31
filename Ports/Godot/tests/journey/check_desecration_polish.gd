extends "res://tests/journey/check_desecration_ui.gd"
## Additional read-only controls against actual blank-note (no held proof)
## journey, final startup resume and actual parent handoff when wired.
var journal_checks:int=0
var source_fonts:int=0
var dirty_cancel:int=0
var returned_clean:int=0
var parent_return_required:bool=false

func _compare(ui:Control,expected:Dictionary,at:String)->bool:
	if not super._compare(ui,expected,at):return false
	var s:Dictionary=ui.state_snapshot();var a:Dictionary=s["arc"]
	var entry:bool=a["id"]=="out" and journal_checks==0
	var hearing:bool=a["id"]=="trial" and journal_checks==1
	var terminal:bool=a["id"]=="final" and journal_checks==2
	if not (entry or hearing or terminal):return true
	var digest:String=_hash(s);var log:String=_log_hash(ui)
	ui.journal_button.pressed.emit()
	var text:String=ui.journal_text.text
	var row:Array=ui._engine.book["content"]["systems"]["proofs"].filter(func(r):return r[0]=="time_rift")[0]
	if not _check(ui.journal_window.visible and not ui.journal_text.bbcode_enabled and text.contains("空欄筆記") and text.contains(row[1]) and text.contains(row[2]) and text.contains(row[3]) and text.contains("隨身物與代價") and not text.contains("\n證物來源\n"),"Actual blank-note journal lost linked proof or exposed unheld custody"):return false
	if terminal and not _check(text.contains("終審紀錄") and text.count("留白")>=3 and text.contains("734 密信"),"Actual source terminal journal omitted blank hearings/letter"):return false
	if not ui._buttons.filter(func(b):return not b.disabled).is_empty():
		var b:Button=ui._buttons.filter(func(c):return not c.disabled)[0]
		if not _check(not ui.request_command(b.get_meta("source_option")["selector"]),"Read-only journal executed source choice"):return false
	ui.journal_close.pressed.emit()
	if not _check(not ui.journal_window.visible and _hash(ui.state_snapshot())==digest and _log_hash(ui)==log,"Read-only blank journal changed source gameplay/log"):return false
	journal_checks+=1
	return true

func _terminal_checkpoint(ui:Control)->bool:
	var digest:String=_hash(ui.state_snapshot());var log:String=_log_hash(ui)
	if not _check(ui.has_unsaved_progress() and ui.return_button.visible,"Actual unsaved final return missing"):return false
	ui.return_button.pressed.emit()
	await _settle()
	if not _check(ui.return_dialog.visible and ui.return_dialog.dialog_text.contains("已儲存的欄位不會改動"),"Actual unsaved source terminal lacked explicit exit warning"):return false
	ui.return_dialog.get_cancel_button().pressed.emit()
	await _settle()
	if not _check(not ui.return_dialog.visible and _hash(ui.state_snapshot())==digest and _log_hash(ui)==log,"Canceled terminal return mutated progress"):return false
	dirty_cancel+=1
	return true

func _live_route(f:Dictionary,snapshot:String)->bool:
	if not await super._live_route(f,snapshot):return false
	var host:Control=null
	for node in root.get_children():
		if node is Control and node.get("journey_active")==true:host=node;break
	if not _check(host!=null,"True native startup resume host absent"):return false
	var ui:Control=host.journey_control
	var final_digest:String=_hash(ui.state_snapshot());var log:String=_log_hash(ui)
	for i in range(5):
		var wanted:int=ui.font_picker.get_item_id(i)
		ui.font_picker.item_selected.emit(i)
		await _settle()
		if not _check(ui.reading_size==wanted and ui.body.get_theme_font_size("normal_font_size")==wanted and ui.scroll.size.y>=450 and ui.font_picker.get_parent().size.y<=48 and _hash(ui.state_snapshot())==final_digest and _log_hash(ui)==log,"Actual tenth terminal reading size or geometry changed source progress"):return false
		source_fonts+=1
	if not _check(not ui.has_unsaved_progress(),"Exact startup resume marked unsaved"):return false
	# The final host must wire the component signal before declaring a real
	# menu return. The unintegrated isolated component test does not assert
	# that the retained parent has already implemented this handler.
	parent_return_required=OS.get_environment("VENUS_TEST_REQUIRE_PARENT_RETURN")=="1"
	if not _check(not parent_return_required or ui.return_to_host_requested.get_connections().size()>0,"Final host return signal is not connected"):return false
	if ui.return_to_host_requested.get_connections().size()>0:
		parent_return_required=true
		var retained:String=_hash(host.state);var g2log:String=JSON.stringify(host.accepted_commands)
		var file:String=ui.journey_saves.file_path(host.engine,1)
		var bytes:String=FileAccess.get_sha256(file)
		ui.return_button.pressed.emit()
		await _settle()
		if not _check(not host.journey_active and host.visible and _hash(host.state)==retained and JSON.stringify(host.accepted_commands)==g2log and FileAccess.get_sha256(file)==bytes,"Clean actual return did not restore retained G2 host or rewrote save"):return false
		if not _check(host.resume_journey(),"Actual retained parent could not resume saved journey"):return false
		if not _check(_hash(host.journey_control.state_snapshot())==final_digest and _log_hash(host.journey_control)==log and FileAccess.get_sha256(file)==bytes,"Actual parent return/resume did not preserve source state and save bytes"):return false
		returned_clean+=1
	return _check(journal_checks==3 and source_fonts==5 and dirty_cancel==1 and (not parent_return_required or returned_clean==1),"Insufficient actual tenth polish checks")

func _finish()->void:
	if error.is_empty():
		print("PASS tenth source-backed polish: ",journal_checks," exact read-only blank-note journals; ",source_fonts," source font sizes at desktop >=450px; ",dirty_cancel," unsaved terminal cancel; actual parent clean return/resume=",returned_clean)
	super._finish()
