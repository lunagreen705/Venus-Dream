extends SceneTree
## Observe actual native focus with root viewport input, not synthetic button
## selection alone. Uses real G2 replay and actual source journey commands.
const Chapter=preload("res://runtime/chapter1/engine.gd")
const SaveReplay=preload("res://runtime/chapter1/save_replay.gd")
const Journey=preload("res://ui/journey.tscn")
var error:String=""
var expected_fix:bool=false
var tab_checks:int=0
var enter_checks:int=0
var proof_focus_checks:int=0
var restored_checks:int=0
func _initialize()->void:call_deferred("_run")
func _check(ok:bool,msg:String)->bool:
	if not ok and error.is_empty():error=msg
	return ok
func _hash(s:Dictionary)->String:return JSON.stringify(s).sha256_text()
func _button(ui:Control,selector:Dictionary)->Button:
	for b in ui._buttons:
		if b.get_meta("source_option")["selector"]==selector:return b
	return null
func _focus_name(ui:Control)->String:
	var owner:Control=root.gui_get_focus_owner()
	if owner==ui.body:return "story"
	if owner is Button and owner.has_meta("source_option"):return str(owner.get_meta("source_option")["selector"])
	return "none" if owner==null else str(owner.get_class())
func _press(key:Key,shift:bool=false)->void:
	var event=InputEventKey.new();event.keycode=key;event.physical_keycode=key;event.pressed=true;event.shift_pressed=shift
	root.push_input(event)
	event=event.duplicate();event.pressed=false
	root.push_input(event)
func _settle()->void:
	await process_frame;await process_frame;await process_frame
func _layout(ui:Control,width:int,height:int)->void:
	root.content_scale_mode=Window.CONTENT_SCALE_MODE_DISABLED
	root.size=Vector2i(width,height)
	await _settle()
func _at(ui:Control,where:String)->void:
	var first:Button=null
	for button in ui._buttons:
		if not button.disabled:first=button;break
	var offset:float=-1
	if first!=null:offset=first.global_position.y-ui.scroll.global_position.y
	var bar=ui.scroll.get_v_scroll_bar()
	print("FOCUS ",where," viewport=",ui.size," scroll_view=",ui.scroll.size," content_max=",bar.max_value," page=",bar.page," scroll=",ui.scroll.scroll_vertical," first_enabled_offset=",offset," owner=",_focus_name(ui))
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()<2:printerr("Expected snapshot and actual source hash fixture");quit(1);return
	expected_fix=args.has("--expect-fix")
	var file=FileAccess.open(args[1],FileAccess.READ)
	var f:Dictionary=JSON.parse_string(file.get_as_text())
	var engine=Chapter.new()
	if not _check(engine.load_snapshot(args[0],f["source"]["snapshotSha256"]),engine.last_error):_finish();return
	var rec=SaveReplay.new().replay(engine,f["prologue"],f["commands"])
	if not _check(not rec.is_empty(),"Actual G2 replay failed"):_finish();return
	var ui=Journey.instantiate();root.add_child(ui);await _settle()
	if not _check(ui.start_from_end(engine,rec["state"],rec["prologueChoices"],rec["commands"]),"Native journey entry refused "+ui.last_error):_finish();return
	root.size=Vector2i(390,844)
	await _settle()
	print("PROJECT_SCALE physical=",root.size," visible=",root.get_visible_rect().size," logical_ui=",ui.size," mode=",root.content_scale_mode," scale_target=",root.content_scale_size," stretch=",root.get_stretch_transform().get_scale()," nominal_body_font=",ui.body.get_theme_font_size("normal_font_size"))
	await _layout(ui,390,844)
	_at(ui,"initial")
	var buttons:Array=ui._buttons.filter(func(b):return not b.disabled)
	if not _check(root.gui_get_focus_owner()==ui.body,"Initial focus not story"):_finish();return
	_press(KEY_TAB);await _settle()
	if not _check(root.gui_get_focus_owner()==buttons[0],"Tab did not reach first actual choice owner="+_focus_name(ui)):_finish();return
	tab_checks+=1
	_press(KEY_TAB,true);await _settle()
	if not _check(root.gui_get_focus_owner()==ui.body,"Shift-Tab did not return to story"):_finish();return
	tab_checks+=1
	_press(KEY_TAB);await _settle()
	_press(KEY_ENTER);await _settle()
	if not _check(_hash(ui.state_snapshot())==f["steps"][0]["afterSha"],"Enter did not activate actual focused cart"):_finish();return
	enter_checks+=1
	for i in range(1,f["steps"].size()):
		var step:Dictionary=f["steps"][i];var state:Dictionary=ui.state_snapshot();var a:Dictionary=state["arc"]
		if a.get("id")=="breakout":break
		var b=_button(ui,step["selector"])
		if not _check(b!=null and not b.disabled,"Expected actual choice absent"):_finish();return
		if a["id"]=="trial" and step["key"].begins_with("proof") and a["pair"].is_empty() and a["round"] in [0,1]:
			var width:int=390 if a["round"]==0 else 1000
			await _layout(ui,width,844 if width==390 else 700)
			_at(ui,"court before focus "+str(a["round"]))
			# Move focus through the native Tab order (story -> first held
			# proof) then use real Enter on the source-selected proof when it
			# is the first; otherwise move focus to its current actual button.
			_press(KEY_TAB);await _settle()
			if not _check(root.gui_get_focus_owner()==ui._buttons[0],"Court Tab did not reach first source option"):_finish();return
			tab_checks+=1
			if root.gui_get_focus_owner()!=b:b.grab_focus();await _settle()
			var before_scroll:int=ui.scroll.scroll_vertical
			_at(ui,"court focused "+str(a["round"]))
			_press(KEY_ENTER);await _settle()
			if not _check(_hash(ui.state_snapshot())==step["afterSha"],"Focused proof activation differs"):_finish();return
			enter_checks+=1
			_at(ui,"court after proof "+str(a["round"]))
			var preserved:bool=root.gui_get_focus_owner() is Button and root.gui_get_focus_owner().has_meta("source_option") and root.gui_get_focus_owner().get_meta("source_option")["selector"]["choiceId"]==step["selector"]["choiceId"]
			proof_focus_checks+=1
			if preserved:restored_checks+=1
			print("FOCUS_RESULT resolution=",width,"x",844 if width==390 else 700," former_scroll=",before_scroll," after_scroll=",ui.scroll.scroll_vertical," preserved_semantic_proof=",preserved)
			continue
		b.pressed.emit()
		if step["actualWarning"]:
			if not _check(ui.confirmation.visible,"Actual warning not shown"):_finish();return
			ui.confirmation.get_ok_button().pressed.emit()
		await _settle()
		if not _check(_hash(ui.state_snapshot())==step["afterSha"],"Actual journey replay hash mismatch "+str(step["selector"])):_finish();return
	_check(tab_checks==4 and enter_checks==3 and proof_focus_checks==2,"Insufficient actual focus coverage")
	if expected_fix:_check(restored_checks==2,"Proof semantic focus not retained")
	else:_check(restored_checks==0,"Frozen behavior differs from expected reset")
	_finish()
func _finish()->void:
	if error.is_empty():print("PASS focus audit actual viewport events: ",tab_checks," Tab/ShiftTab, ",enter_checks," Enter, ",proof_focus_checks," proof toggles, ",restored_checks," retained semantic proof focus at 390/1000");quit(0)
	else:printerr("FAIL focus audit: "+error);quit(1)
