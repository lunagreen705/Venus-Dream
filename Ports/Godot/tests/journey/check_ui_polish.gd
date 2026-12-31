extends SceneTree
## Exact source route through every player-facing read-only action. All disk
## test writes use an isolated user:// supplied by the test runner.
const Chapter=preload("res://runtime/chapter1/engine.gd")
const SaveReplay=preload("res://runtime/chapter1/save_replay.gd")
const Journey=preload("res://ui/journey.tscn")
var error:String=""
var read_checks:int=0
var font_checks:int=0
var returned:int=0
func _initialize()->void:call_deferred("_run")
func _check(ok:bool,msg:String)->bool:
	if not ok and error.is_empty():error=msg
	return ok
func _digest(ui:Control)->String:return JSON.stringify(ui.state_snapshot()).sha256_text()+":"+JSON.stringify(ui.accepted_journey_snapshot()).sha256_text()
func _button(ui:Control,sel:Dictionary)->Button:
	for b in ui._buttons:
		if b.get_meta("source_option")["selector"]==sel:return b
	return null

func _journal(ui:Control,chapter:RefCounted)->bool:
	var previous:String=_digest(ui)
	ui.journal_button.pressed.emit()
	await process_frame
	var a:Dictionary=ui.state_snapshot()["arc"];var j:Dictionary=chapter.book["content"]["journey"]
	var text:String=ui.journal_text.text
	var sources:Array[String]=[]
	for i in range(a["exhibits"].size()):
		if a["exhibits"][i]:sources.append(j["exhibits"][i]+"　·　"+j["hearing"]["sources"].get(a["proofSources"][i],j["hearing"]["sources"]["legacy"]))
	if not _check(ui.journal_window.visible and ui.journal_window.title=="朝聖者手記" and not ui.journal_text.bbcode_enabled and ui.journal_text.selection_enabled and ui.journal_window.size.x<=root.size.x and ui.journal_window.size.y<=root.size.y and ui.journal_text.size.x>0 and ui.journal_text.size.y>0,"Actual journal modal geometry or plain text"):return false
	if not sources.is_empty():
		if not _check(text.contains("證物來源\n"+"\n".join(sources)+"\n"),"Missing exact held evidence only"):return false
	if not _check(text.contains("隨身物與代價") and (a["trialRecord"].is_empty() or text.contains("終審紀錄")),"Missing source inventory/hearing records"):return false
	if not a["journal"].is_empty():
		if not _check(text.contains("旅途記錄\n"+a["journal"].back()),"Latest exact source journal entry missing"):return false
	for b in ui._buttons:
		if not b.disabled:
			if not _check(not ui.request_command(b.get_meta("source_option")["selector"]),"Source action executed while read-only window open"):return false
			break
	if not _check(not ui.save_game() and not ui.load_game() and _digest(ui)==previous,"Read-only window changed state, save, load or accepted log"):return false
	var escape=InputEventKey.new();escape.keycode=KEY_ESCAPE;escape.pressed=true
	ui.journal_window.window_input.emit(escape)
	await process_frame
	if not _check(not ui.journal_window.visible and _digest(ui)==previous,"Escape changed state or failed to close"):return false
	ui.recap_button.pressed.emit();await process_frame
	if not _check(ui.journal_window.visible and ui.journal_window.title=="對話回顧" and not ui.journal_text.text.is_empty(),"Actual recap opening"):return false
	ui.journal_close.pressed.emit()
	await process_frame
	if not _check(not ui.journal_window.visible and _digest(ui)==previous,"Recap close changed state"):return false
	read_checks+=1
	return true

func _fonts(ui:Control)->bool:
	var before:String=_digest(ui)
	ui.font_picker.get_popup().popup()
	await process_frame
	var key=InputEventKey.new();key.keycode=KEY_1;key.pressed=true
	ui._input(key)
	for b in ui._buttons:
		if not b.disabled:
			if not _check(not ui.request_command(b.get_meta("source_option")["selector"]),"Font popup allowed source choice"):return false
			break
	ui.font_picker.get_popup().hide()
	await process_frame
	if not _check(_digest(ui)==before,"Font popup keyboard changed live state"):return false
	for i in range(5):
		var wanted:int=ui.font_picker.get_item_id(i)
		ui.font_picker.item_selected.emit(i)
		await process_frame;await process_frame
		if root.size==Vector2i(1000,700):
			var toolbar=ui.font_picker.get_parent()
			if not _check(toolbar.size.y<=48 and toolbar.get_child(2).size.x>=32 and ui.scroll.size.y>=450,"Reading toolbar consumed the desktop story viewport"):return false
		if not _check(ui.reading_size==wanted and ui.body.get_theme_font_size("normal_font_size")==wanted and ui.journal_text.get_theme_font_size("normal_font_size")==wanted and ui._buttons.all(func(b):return b.get_theme_font_size("font_size")==wanted and b.size.x<=ui.scroll.size.x+1 and b.size.y>=48) and ui.scroll.size.y>0 and _digest(ui)==before,"Source reading font changed gameplay or clipped"):return false
		font_checks+=1
	return _check(ui.reading_size==23 and not ui.set_reading_size(99),"Default or invalid font selection")

func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected source and actual hash fixture");quit(1);return
	var fixture=JSON.parse_string(FileAccess.get_file_as_string(args[1]))
	var chapter=Chapter.new()
	if not _check(chapter.load_snapshot(args[0],fixture["source"]["snapshotSha256"]),chapter.last_error):_finish();return
	var replay=SaveReplay.new()
	var rebuilt:Dictionary=replay.replay(chapter,fixture["prologue"],fixture["commands"])
	if not _check(not rebuilt.is_empty(),replay.last_error):_finish();return
	var ui=Journey.instantiate()
	root.add_child(ui);root.size=Vector2i(1000,700);await process_frame
	if not _check(ui.start_from_end(chapter,rebuilt["state"],fixture["prologue"],fixture["commands"]),ui.last_error):_finish();return
	ui.return_to_host_requested.connect(func():returned+=1)
	if not _check(ui.has_unsaved_progress() and not ui.return_button.visible,"Fresh live state marked saved or early-return enabled"):_finish();return
	if not await _fonts(ui) or not await _journal(ui,chapter):_finish();return
	var mid_hash:String=""
	var saved_once:bool=false
	var steps:int=0
	for step in fixture["steps"]:
		var sel:Dictionary=step["selector"]
		if sel.get("kind")=="encounter-key":
			sel["encounterId"]=int(sel["encounterId"]);sel["turn"]=int(sel["turn"])
		var b:Button=_button(ui,sel)
		if not _check(b!=null and not b.disabled,"Actual source option unavailable"):break
		b.pressed.emit()
		if ui.confirmation.visible:
			if not _check(ui.confirmation.title=="確認目前選擇","Mislabelled source choice warning"):break
			ui.confirmation.get_ok_button().pressed.emit()
		await process_frame
		if not _check(JSON.stringify(ui.state_snapshot()).sha256_text()==step["afterSha"],"Source action hash changed at "+str(steps)):break
		steps+=1
		if steps==3:
			if not _check(ui.save_game() and not ui.has_unsaved_progress(),"Mid-route save did not mark exact progress clean"):break
			mid_hash=FileAccess.get_sha256(ui.journey_saves.file_path(chapter,1));saved_once=true
		if steps==4 and not _check(ui.has_unsaved_progress(),"Accepted later command not dirty"):break
		var a:Dictionary=ui.state_snapshot()["arc"]
		if a["id"]=="trial" and a["round"]==1 and a["pair"].is_empty() and read_checks==1:
			if not await _journal(ui,chapter) or not await _fonts(ui):break
	if not error.is_empty():_finish();return
	if not _check(steps==fixture["steps"].size() and ui.final_panel.visible and ui.return_button.visible and ui.has_unsaved_progress() and saved_once,"Actual terminal, return or dirty marker missing"):_finish();return
	if not await _journal(ui,chapter) or not await _fonts(ui):_finish();return
	var final_digest:String=_digest(ui)
	ui.return_button.pressed.emit()
	if not _check(ui.return_dialog.visible and returned==0 and ui.return_dialog.dialog_text.contains("已儲存的欄位不會改動") and _digest(ui)==final_digest,"Unsaved exit not explicitly confirmed"):_finish();return
	ui.return_dialog.get_cancel_button().pressed.emit();await process_frame
	if not _check(not ui.return_dialog.visible and returned==0 and _digest(ui)==final_digest,"Canceled exit changed state or signaled host"):_finish();return
	ui.return_button.pressed.emit()
	ui.return_dialog.get_ok_button().pressed.emit();await process_frame
	if not _check(returned==1 and _digest(ui)==final_digest and FileAccess.get_sha256(ui.journey_saves.file_path(chapter,1))==mid_hash,"Unsaved return wrote save or mutated live state"):_finish();return
	if not _check(ui.save_game() and not ui.has_unsaved_progress(),"Exact final progress not marked saved"):_finish();return
	var final_save_hash:String=FileAccess.get_sha256(ui.journey_saves.file_path(chapter,1))
	if not _check(final_save_hash!=mid_hash,"Final save did not persist current progress"):_finish();return
	ui.return_button.pressed.emit()
	if not _check(returned==2 and not ui.return_dialog.visible and _digest(ui)==final_digest and FileAccess.get_sha256(ui.journey_saves.file_path(chapter,1))==final_save_hash,"Clean return signaled incorrectly or wrote disk"):_finish();return
	var resumed=Journey.instantiate()
	root.add_child(resumed);await process_frame
	if not _check(resumed.resume_from_slot(chapter,1) and not resumed.has_unsaved_progress() and _digest(resumed)==final_digest,"Final resume not exact/clean"):_finish();return
	_finish()

func _finish()->void:
	if error.is_empty():
		print("PASS G3 read-only UI polish: ",read_checks," journal & recap checks; ",font_checks," actual source-size changes; exact source route and accepted logs; dirty cancel/confirm/clean return; save bytes unchanged on return and resumed final clean")
		quit(0)
	else:printerr("FAIL G3 UI polish: "+error);quit(1)
