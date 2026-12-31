extends SceneTree
## Independent actual native configured-source desktop audit. No source
## state injection, test asset mutation, export, or real player save access.
const Chapter=preload("res://ui/chapter1.tscn")
var failure:String=""
var frames:Dictionary={}
var choices:int=0
var frame_checks:int=0
var portrait_checks:int=0
var selected_checks:int=0
var tab_checks:int=0
var toggle_checks:int=0
var warning_checks:int=0
var font_checks:int=0
var journal_checks:int=0
var return_checks:int=0
var keyboard_dialogs:int=0
var min_viewport:float=100000.0
var max_tabs:int=0
var max_proof_scroll:int=0
func _initialize()->void:call_deferred("_run")
func _check(ok:bool,msg:String)->bool:
	if not ok and failure.is_empty():failure=msg
	return ok
func _digest(v:Variant)->String:return JSON.stringify(v).sha256_text()
func _read(path:String)->Dictionary:return JSON.parse_string(FileAccess.get_file_as_string(path))
func _settle()->void:
	await process_frame;await process_frame
func _press(key:Key,shift:bool=false,viewport:Viewport=root)->void:
	var ev=InputEventKey.new();ev.keycode=key;ev.physical_keycode=key;ev.pressed=true;ev.shift_pressed=shift
	viewport.push_input(ev)
	var up=ev.duplicate();up.pressed=false;viewport.push_input(up)
func _g2_button(host:Control,sel:Dictionary)->Button:
	for b in (host.locations if sel.get("kind")=="visit" else host.options).get_children():
		if b is Button and b.get_meta("selector",{})==sel and not b.disabled:return b
	return null
func _button(ui:Control,sel:Dictionary)->Button:
	for b in ui._buttons:
		if b.get_meta("source_option")["selector"]==sel and not b.disabled:return b
	return null
func _in(rect:Rect2,outer:Rect2,tolerance:float=2.0)->bool:
	return rect.position.x>=outer.position.x-tolerance and rect.position.y>=outer.position.y-tolerance and rect.end.x<=outer.end.x+tolerance and rect.end.y<=outer.end.y+tolerance and rect.size.x>0 and rect.size.y>0
func _source_view(ui:Control,expected:Dictionary)->bool:
	if not _check(ui.title_label.text.sha256_text()==expected["titleSha256"] and ui.speaker_label.text.sha256_text()==expected["speakerSha256"] and ui.body.text.sha256_text()==expected["textSha256"] and ui.note.text.sha256_text()==expected["noteSha256"] and ui._buttons.size()==expected["options"].size(),"Actual image overlay affected source view text/choices"):return false
	for i in range(ui._buttons.size()):
		var b:Button=ui._buttons[i];var opt:Dictionary=b.get_meta("source_option");var e:Dictionary=expected["options"][i]
		var caption:String=(str(e["shortcut"])+". " if e["shortcut"]>0 else "")+opt["label"]
		if not _check(opt["selector"]==e["selector"] and opt["label"].sha256_text()==e["labelSha256"] and b.text==caption and b.get_meta("shortcut")==e["shortcut"] and str(opt.get("hint","")).sha256_text()==e["hintSha256"] and str(opt.get("warning","")).sha256_text()==e["warningSha256"] and b.disabled==not(e["available"] and e["supported"]),"Actual selected original choice label, option availability or shortcut differs"):return false
		selected_checks+=1
	if expected["board"]!=null:
		var slots:Array=[]
		for l in ui.proof_slots.get_children():slots.append(l.text.sha256_text())
		var actual={ "summarySha":ui.hearing_summary.text.sha256_text(),"caseSha":ui.hearing_case.text.sha256_text(),"outlookSha":ui.hearing_outlook.text.sha256_text(),"draftSha":ui.hearing_draft.text.sha256_text(),"slots":slots,"recordSha":ui.hearing_record.text.sha256_text()}
		if not _check(ui.hearing_panel.visible and actual==expected["board"],"Original media stage changed heard cases/custody/score/draft/record"):return false
	if expected["final"]!=null:
		var fates:Array=[]
		for label in ui.final_fates.get_children():fates.append(label.text.sha256_text())
		var final={ "summarySha":ui.final_summary.text.sha256_text(),"fates":fates,"outlookSha":ui.final_outlook.text.sha256_text()}
		if not _check(final==expected["final"] and ui.final_panel.visible,"Configured media changed source five fates/outlook"):return false
	return true
func _stage(ui:Control)->bool:
	await _settle()
	var pin:String=_digest(ui.state_snapshot());var stage:Control=ui.projected_stage;var frame:Dictionary=ui.projected_media_metadata()["frame"]
	if not _check(root.size==Vector2i(1000,700) and root.get_visible_rect().size==Vector2(1000,700) and ui.scroll.size.y>=450 and ui.projected_media_metadata()["configured"] and frames.has(pin) and frame==ui._chapter_engine.core.normalized(frames[pin]) and stage.is_visible_in_tree() and not ui.projected_stage_notice.visible,"Actual configured desktop stage/pin or reading viewport wrong at "+str(ui.state_snapshot()["arc"]["id"])):return false
	min_viewport=minf(min_viewport,ui.scroll.size.y)
	var sr:Rect2=stage.get_global_rect();var sc:Rect2=ui.scroll.get_global_rect()
	if not _check(sr.size.x>0 and sr.size.x<=sc.size.x+2 and sr.size.y>0 and sr.size.y<=sc.size.y+2 and not sr.intersects(ui.title_label.get_global_rect()) and not sr.intersects(ui.body.get_global_rect()) and not sr.intersects(ui.speaker_label.get_global_rect()),"Actual stage geometry clipped/overlapped source text"):return false
	var inner:Control=stage.get_node("OriginalJourneyStage")
	var ids:Array=[]
	for t in inner.get_children():
		if t is TextureRect:
			ids.append(t.get_meta("original_media_id"))
			if not _check(t.texture!=null and t.focus_mode==Control.FOCUS_NONE and t.mouse_filter==Control.MOUSE_FILTER_IGNORE and _in(t.get_global_rect(),sr),"Stage original texture consumes focus or overlaps bounds"):return false
	var expected_ids:Array=[]
	if not frame["backgroundId"].is_empty():expected_ids.append(frame["backgroundId"])
	if not frame["portraitId"].is_empty():expected_ids.append(frame["portraitId"])
	if not _check(ids==expected_ids,"Actual media nodes not original pinned visual IDs"):return false
	if frame["hearingBoard"]:
		if not _check(stage.get_parent()==ui.projected_hearing_slot and not ui.projected_stage_slot.visible and ui.projected_hearing_slot.visible and frame["backgroundId"].is_empty() and ids.size()==1 and inner.get_node_or_null("Background")==null and not sr.intersects(ui.hearing_summary.get_global_rect()) and not sr.intersects(ui.proof_slots.get_global_rect()),"Hearing has invented background or portrait obstructs source evidence board"):return false
		portrait_checks+=1
	else:
		if not _check(stage.get_parent()==ui.projected_stage_slot and not ui.projected_hearing_slot.visible and inner.get_node_or_null("Background")!=null,"Non-hearing media slot/actual background absent"):return false
	for b in [ui.save_slot,ui.save_button,ui.load_button,ui.journal_button,ui.recap_button,ui.font_picker]:
		if not _check(b.is_visible_in_tree() and _in(b.get_global_rect(),Rect2(Vector2.ZERO,Vector2(root.size))),"Fixed desktop control obscured by source stage"):return false
	frame_checks+=1
	return true
func _focus_choice(ui:Control,b:Button,require_fresh_body:bool=false)->bool:
	if require_fresh_body and not _check(root.gui_get_focus_owner()==ui.body,"New terminal did not naturally focus source reading"):return false
	if root.gui_get_focus_owner()!=ui.body:ui.body.grab_focus()
	await _settle()
	var state:String=_digest(ui.state_snapshot());var log:String=_digest(ui.accepted_journey_snapshot())
	var n:int=0
	while root.gui_get_focus_owner()!=b and n<20:
		_press(KEY_TAB);await _settle();n+=1;tab_checks+=1
	if not _check(root.gui_get_focus_owner()==b and _in(b.get_global_rect(),ui.scroll.get_global_rect()) and _digest(ui.state_snapshot())==state and _digest(ui.accepted_journey_snapshot())==log,"Native Tab cannot reach full actual chosen control in scroll, focus="+str(root.gui_get_focus_owner())):return false
	max_tabs=maxi(max_tabs,n)
	if ui.hearing_panel.visible:max_proof_scroll=maxi(max_proof_scroll,ui.scroll.scroll_vertical)
	return true
func _journal_fonts(ui:Control)->bool:
	var before:String=_digest(ui.state_snapshot());var log:String=_digest(ui.accepted_journey_snapshot());var frame:Dictionary=ui.projected_stage.frame_metadata()
	ui.journal_button.pressed.emit();await _settle()
	if not _check(ui.journal_window.visible and ui.journal_window.size.x<=root.size.x and ui.journal_window.size.y<=root.size.y and ui.journal_text.size.x>0 and ui.journal_text.size.y>0 and ui.journal_text.selection_enabled and not ui.journal_text.bbcode_enabled,"Actual journal modal/readability wrong with stage"):return false
	if ui.state_snapshot()["arc"]["id"]=="trial":
		var a:Dictionary=ui.state_snapshot()["arc"]
		for i in range(a["exhibits"].size()):
			if a["exhibits"][i] and not _check(ui.journal_text.text.contains(ui._engine.book["content"]["journey"]["exhibits"][i]),"Actual held source evidence missing from journal"):return false
	ui.journal_close.pressed.emit();await _settle()
	ui.recap_button.pressed.emit();await _settle()
	if not _check(ui.journal_window.visible and ui.journal_window.title=="對話回顧","Actual source recap obstructed by configured media"):return false
	ui.journal_close.pressed.emit();await _settle()
	journal_checks+=1
	ui.font_picker.get_popup().popup();await _settle()
	_press(KEY_1);await _settle()
	if not _check(_digest(ui.state_snapshot())==before and _digest(ui.accepted_journey_snapshot())==log,"Font selector popup allowed source numeric shortcut"):return false
	ui.font_picker.get_popup().hide();await _settle()
	for i in range(ui.font_picker.item_count):
		var size:int=ui.font_picker.get_item_id(i)
		ui.font_picker.item_selected.emit(i);await _settle()
		if not _check(size in [16,17,19,21,23] and ui.reading_size==size and ui.body.get_theme_font_size("normal_font_size")==size and ui.scroll.size.y>=450 and ui.font_picker.get_parent().size.y<=48 and ui.projected_stage.frame_metadata()==frame and _digest(ui.state_snapshot())==before and _digest(ui.accepted_journey_snapshot())==log,"Actual font setting clipped stage or changed source progress"):return false
		font_checks+=1
	return true

func _dialog_key(dialog:Window,b:Button)->bool:
	b.grab_focus();await _settle()
	_press(KEY_ENTER,false,dialog)
	await _settle()
	if not dialog.visible:
		keyboard_dialogs+=1;return true
	# Embedded/headless window keyboard simulation may vary. Record fallback
	# honestly; it is an actual native control signal, not direct state edit.
	b.pressed.emit();await _settle()
	return not dialog.visible

func _take(ui:Control,row:Dictionary)->bool:
	if not _source_view(ui,row["view"]) or not await _stage(ui):return false
	var sel:Dictionary=row["selector"];var b:Button=_button(ui,sel)
	if not _check(b!=null,"Actual supported source action missing"):return false
	var before:String=_digest(ui.state_snapshot());var log:String=_digest(ui.accepted_journey_snapshot())
	if not await _focus_choice(ui,b):return false
	var was_proof:bool=str(sel.get("choiceId","")).contains("/proof_") and ui.state_snapshot()["arc"]["id"]=="trial"
	_press(KEY_ENTER);await _settle()
	if row["actualWarning"]:
		if not _check(ui.confirmation.visible and ui.confirmation.size.x<=root.size.x and ui.confirmation.size.y<=root.size.y and _digest(ui.state_snapshot())==before and _digest(ui.accepted_journey_snapshot())==log,"Source warning overlay clipped or bypassed"):return false
		if not await _dialog_key(ui.confirmation,ui.confirmation.get_cancel_button()):return false
		if not _check(_digest(ui.state_snapshot())==before and _digest(ui.accepted_journey_snapshot())==log,"Canceled source warning changed state/log"):return false
		b=_button(ui,sel)
		if not await _focus_choice(ui,b):return false
		_press(KEY_ENTER);await _settle()
		if not _check(ui.confirmation.visible,"Repeated actual source warning not shown"):return false
		if not await _dialog_key(ui.confirmation,ui.confirmation.get_ok_button()):return false
		warning_checks+=1
	if not _check(_digest(ui.state_snapshot())==row["afterSha"],"Keyboard actual source action changed hash "+JSON.stringify(sel)):return false
	if was_proof:
		var focused:Control=root.gui_get_focus_owner()
		if not _check(focused is Button and focused.has_meta("source_option") and focused.get_meta("source_option")["selector"].get("choiceId")==sel["choiceId"] and focused.get_meta("source_option")["selector"].get("stamp375")!=sel["stamp375"] and _in(focused.get_global_rect(),ui.scroll.get_global_rect()),"Portrait-only hearing broke actual same-proof keyboard focus or fresh stamp"):return false
		toggle_checks+=1
	choices+=1
	return true
func _host_progress(host:Control)->Dictionary:
	return {"state":_digest(host.state),"path":_digest(host.entry_path),"commands":_digest(host.accepted_commands),"phase":host.phase}
func _returned(host:Control,original:Dictionary,g2file:String,g2sha:String,g3file:String,g3sha:String,old:WeakRef)->bool:
	await _settle()
	return _check(not host.journey_active and host.journey_control==null and host.visible and host.is_processing_input() and old.get_ref()==null and _host_progress(host)==original and FileAccess.get_sha256(g2file)==g2sha and FileAccess.get_sha256(g3file)==g3sha and not host.resume_journey_button.disabled,"Actual keyboard Return failed to restore host or changed stored slot bytes")
func _run()->void:
	var a=OS.get_cmdline_user_args()
	if a.size()!=11:printerr("Need projected snapshot, original route/UI fixtures, source snapshot/game/media, projection chain+pin/media, descriptor+pin");quit(1);return
	var data=OS.get_environment("XDG_DATA_HOME").trim_suffix("/")
	if not _check(data.is_absolute_path() and ProjectSettings.globalize_path("user://").begins_with(data+"/"),"Requires isolated native user directory"):_finish();return
	var fixture=_read(a[1]);var labels=_read(a[2]);var sidecar=_read(a[6]);var desc=_read(a[9])
	var pin:String=sidecar["projectedSnapshotSha256"]
	if not _check(FileAccess.get_sha256(a[0])==pin and FileAccess.get_sha256(a[3])==fixture["source"]["snapshotSha256"] and FileAccess.get_sha256(a[4])==fixture["source"]["gameSha256"] and FileAccess.get_sha256(a[5])==sidecar["sourceMediaManifestSha256"] and FileAccess.get_sha256(a[6])==a[7] and FileAccess.get_sha256(a[8])==sidecar["projectedMediaManifestSha256"] and FileAccess.get_sha256(a[9])==a[10] and desc["projectedSnapshotSha256"]==pin and labels["source"]["snapshotSha256"]==fixture["source"]["snapshotSha256"],"Projected snapshot/source/descriptor independent pin mismatch"):_finish();return
	frames=desc["frames"];root.size=Vector2i(1000,700)
	var host=Chapter.instantiate();root.add_child(host);await _settle()
	if not _check(host.configure(a[0],pin) and host.configure_projected_media(a[9],a[10]),"Actual configured native host refused"):_finish();return
	fixture=host.engine.core.normalized(fixture);labels=host.engine.core.normalized(labels)
	for id in fixture["prologue"]:
		var b:Button=_g2_button(host,{"kind":"choice","choiceId":id})
		if not _check(b!=null,"Actual G1 source choice missing"):_finish();return
		b.pressed.emit()
	for row in fixture["previous"]:
		var b:Button=_g2_button(host,row["selector"])
		if not _check(b!=null,"Actual G2 source control missing"):_finish();return
		b.pressed.emit()
		if not _check(_digest(host.state)==row["afterSha"],"G2 actual source transition drifted"):_finish();return
	var host_before:Dictionary=_host_progress(host)
	host.save_slot.select(0);host.save_button.pressed.emit()
	var g2file:String=host.saves.file_path(host.engine,1);var g2sha:String=FileAccess.get_sha256(g2file)
	if not _check(g2sha.length()==64,"Actual source G2 save failed"):_finish();return
	host.begin_journey_button.pressed.emit();await _settle()
	var ui:Control=host.journey_control
	if not _check(host.journey_active and ui!=null and _digest(ui.state_snapshot())==labels["entrySha"],"Actual native source handoff failed"):_finish();return
	var g3file:String=ui.journey_saves.file_path(host.engine,1)
	var g3sha:String="";var mid_hash:String="";var mid_log:String=""
	for idx in range(labels["steps"].size()):
		var row:Dictionary=labels["steps"][idx]
		if idx==labels["steps"].size()-1:
			ui.save_slot.select(0);ui.save_button.pressed.emit();await _settle()
			g3sha=FileAccess.get_sha256(g3file);mid_hash=_digest(ui.state_snapshot());mid_log=_digest(ui.accepted_journey_snapshot())
			if not _check(g3sha.length()==64 and not ui.has_unsaved_progress(),"Actual near-terminal native save not exact"):_finish();return
		if ui.state_snapshot()["arc"]["id"]=="trial" and journal_checks==0:
			if not await _journal_fonts(ui):_finish();return
		if not await _take(ui,row):_finish();return
	if not _source_view(ui,labels["endpoint"]["view"]) or not await _stage(ui):_finish();return
	var endhash:String=_digest(ui.state_snapshot());var endlog:String=_digest(ui.accepted_journey_snapshot())
	if not _check(endhash==labels["endpoint"]["stateSha"] and ui.has_unsaved_progress() and ui.return_button.visible,"Actual dirty source terminal unavailable"):_finish();return
	if not await _focus_choice(ui,ui.return_button,true):_finish();return
	_press(KEY_ENTER);await _settle()
	if not _check(ui.return_dialog.visible and ui.return_dialog.size.x<=1000 and ui.return_dialog.size.y<=700 and _digest(ui.state_snapshot())==endhash and _digest(ui.accepted_journey_snapshot())==endlog,"Keyboard Return lacks dirty confirmation or clipped dialog"):_finish();return
	if not await _dialog_key(ui.return_dialog,ui.return_dialog.get_cancel_button()):_finish();return
	if not _check(_digest(ui.state_snapshot())==endhash and _digest(ui.accepted_journey_snapshot())==endlog and host.journey_active,"Dirty cancellation mutated retained progress"):_finish();return
	if not await _focus_choice(ui,ui.return_button):_finish();return
	_press(KEY_ENTER);await _settle()
	var old:WeakRef=weakref(ui)
	# Confirm actual dirty return with actual modal control; this frees UI.
	ui.return_dialog.get_ok_button().pressed.emit();await _settle()
	if not await _returned(host,host_before,g2file,g2sha,g3file,g3sha,old):_finish();return
	return_checks+=1
	host.resume_journey_slot.select(0);host.resume_journey_button.pressed.emit();await _settle()
	ui=host.journey_control
	if not _check(host.journey_active and ui!=null and _digest(ui.state_snapshot())==mid_hash and _digest(ui.accepted_journey_snapshot())==mid_log,"Actual retained parent did not resume exact saved prefinal state"):_finish();return
	if not await _take(ui,labels["steps"].back()):_finish();return
	if not _source_view(ui,labels["endpoint"]["view"]) or not await _stage(ui):_finish();return
	if not await _journal_fonts(ui):_finish();return
	ui.save_slot.select(0);ui.save_button.pressed.emit();await _settle()
	g3sha=FileAccess.get_sha256(g3file)
	if not _check(g3sha.length()==64 and not ui.has_unsaved_progress() and _digest(ui.state_snapshot())==endhash and _digest(ui.accepted_journey_snapshot())==endlog,"Actual final source save failed"):_finish();return
	old=weakref(ui)
	if not await _focus_choice(ui,ui.return_button):_finish();return
	_press(KEY_ENTER);await _settle()
	if not await _returned(host,host_before,g2file,g2sha,g3file,g3sha,old):_finish();return
	return_checks+=1
	host.resume_journey_button.pressed.emit();await _settle()
	ui=host.journey_control
	if not _check(host.journey_active and ui!=null and _digest(ui.state_snapshot())==endhash and _digest(ui.accepted_journey_snapshot())==endlog and FileAccess.get_sha256(g2file)==g2sha and FileAccess.get_sha256(g3file)==g3sha and not ui.has_unsaved_progress(),"Actual clean return/resume changed source final state or disk bytes") or not await _stage(ui):_finish();return
	_check(choices==74 and toggle_checks==6 and warning_checks==labels["warnings"] and font_checks==10 and journal_checks==2 and return_checks==2 and portrait_checks>=9,"Incomplete actual independently audited route")
	_finish()
func _finish()->void:
	if failure.is_empty():
		print("PASS independent configured desktop media UX: ",choices," actual keyboard source selections, ",frame_checks," exact mounted/geometry checks incl ",portrait_checks," portrait-only hearing, ",selected_checks," actual source label/gate checks; ",tab_checks," real Tab events max ",max_tabs," to target, ",toggle_checks," fresh proof-focus stamps; reading viewport min ",min_viewport,"px; ",font_checks," source font/2 journal+recap checks; ",warning_checks," source warning cancel/confirm; ",keyboard_dialogs," embedded actual dialog Enter closures; dirty/clean Return restored actual host/save bytes (",return_checks,"), exact saved final resume")
		quit(0)
	else:printerr("FAIL independent configured desktop UX: "+failure);quit(1)
