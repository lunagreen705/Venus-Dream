extends SceneTree
## Actual G2 engine replay + native G3 UI, no fixture-supplied playable state.
const Chapter=preload("res://runtime/chapter1/engine.gd")
const SaveReplay=preload("res://runtime/chapter1/save_replay.gd")
const Journey=preload("res://ui/journey.tscn")
var error:String=""
var commands:int=0
var blocked:int=0
var warnings:int=0
var layouts:int=0
var page_keys:int=0
var keyboard_choices:int=0

func _initialize()->void:call_deferred("_run")
func _check(ok:bool,msg:String)->bool:
	if not ok and error.is_empty():error=msg
	return ok
func _hash(s:Dictionary)->String:return JSON.stringify(s).sha256_text()
func _button(ui:Control,sel:Dictionary)->Button:
	for b in ui._buttons:
		if b.get_meta("source_option")["selector"]==sel:return b
	return null
func _compare(ui:Control,expected:Dictionary,at:String)->bool:
	if not _check(ui.is_visible_in_tree(),"Journey hidden "+at):return false
	var actual={"titleSha256":ui.title_label.text.sha256_text(),"speakerSha256":ui.speaker_label.text.sha256_text(),"textSha256":ui.body.text.sha256_text(),"noteSha256":ui.note.text.sha256_text(),"options":[]}
	var n:int=0
	for b in ui._buttons:
		n+=1
		var o:Dictionary=b.get_meta("source_option")
		actual["options"].append({"selector":o["selector"],"labelSha256":o["label"].sha256_text(),"hintSha256":str(o.get("hint","")).sha256_text(),"warningSha256":str(o.get("warning","")).sha256_text(),"available":o["available"],"supported":o["supported"]})
		if not _check(b.text==(str(n)+". " if n<=9 else "")+o["label"] and b.disabled==not (o["available"] and o["supported"]),"Displayed label or disabled state diverged "+at):return false
		if b.disabled:
			var before=_hash(ui.state_snapshot())
			if not _check(not ui.request_command(o["selector"]) and _hash(ui.state_snapshot())==before,"Unverified option executed "+at):return false
			blocked+=1
		var detail:String=b.tooltip_text
		if not _check(str(o.get("hint","")).is_empty() or detail.contains(str(o.get("hint",""))),"Missing source hint "+at):return false
		if not _check(str(o.get("warning","")).is_empty() or detail.contains(str(o.get("warning",""))),"Missing source warning "+at):return false
	return _check(JSON.stringify(actual)==JSON.stringify(expected),"Rendered source title/body/labels/hints differ "+at+" actual="+JSON.stringify(actual)+" expected="+JSON.stringify(expected))

func _check_layout(ui:Control,width:int,height:int)->bool:
	root.content_scale_mode=Window.CONTENT_SCALE_MODE_DISABLED
	root.size=Vector2i(width,height)
	await process_frame
	await process_frame
	var bounds:Vector2=ui.scroll.size
	if not _check(ui.size.x<=width+1 and bounds.x>0 and bounds.y>0,"Unexpected viewport size "+str(ui.size)+" / "+str(bounds)):return false
	if not _check(ui.body.get_theme_font_size("normal_font_size")==23 and ui.body.bbcode_enabled==false and ui.body.fit_content,"Body readability configuration wrong"):return false
	for b in ui._buttons:
		if not _check(b.size.x<=bounds.x+1 and b.size.y>=48 and b.get_theme_font_size("font_size")==23 and b.autowrap_mode!=TextServer.AUTOWRAP_OFF,"Narrow layout choice overflow "+str(b.size)+" bounds "+str(bounds)):return false
	layouts+=1
	if ui.scroll.get_v_scroll_bar().max_value>ui.scroll.get_v_scroll_bar().page+1:
		ui.scroll.scroll_vertical=0
		var key=InputEventKey.new();key.keycode=KEY_PAGEDOWN;key.pressed=true
		ui._input(key)
		if not _check(ui.scroll.scroll_vertical>0,"Keyboard PageDown did not advance"):return false
		page_keys+=1
	return true

func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected snapshot and UI source hash proof");quit(1);return
	var f=FileAccess.open(args[1],FileAccess.READ)
	if f==null:printerr("Missing source proof");quit(1);return
	var fixture:Dictionary=JSON.parse_string(f.get_as_text())
	if not _check(fixture.get("format")=="venus-live-g3-ui-hash-proof","Wrong proof format"):_finish();return
	var chapter=Chapter.new()
	if not _check(chapter.load_snapshot(args[0],fixture["source"]["snapshotSha256"]),chapter.last_error):_finish();return
	var replay=SaveReplay.new()
	var completed:Dictionary=replay.replay(chapter,fixture["prologue"],fixture["commands"])
	if not _check(not completed.is_empty(),"Actual G2 engine replay failed: "+replay.last_error):_finish();return
	var terminal:Dictionary=completed["state"]
	if not _check(chapter.eligible_for_arc(terminal) and _hash(terminal)==fixture["terminalSha"],"Actual G2 end hash or eligibility mismatch"):_finish();return
	var ui=Journey.instantiate()
	root.add_child(ui)
	await process_frame
	if not _check(not ui.visible and ui.state_snapshot().is_empty(),"Blank scene exposed a journey seed"):_finish();return
	var fresh=chapter.enter_from_g1(fixture["prologue"])["state"]
	if not _check(not ui.start_from_end(chapter,fresh,fixture["prologue"],[]) and ui.state_snapshot().is_empty(),"Fresh chapter state entered journey"):_finish();return
	if not _check(not ui.start_from_end(chapter,terminal,fixture["prologue"],[]) and ui.state_snapshot().is_empty(),"Unproved terminal entered journey without actual replay"):_finish();return
	var wrong=terminal.duplicate(true);wrong["gold"]+=1
	if not _check(not ui.start_from_end(chapter,wrong,fixture["prologue"],fixture["commands"]) and ui.state_snapshot().is_empty(),"Altered terminal accepted"):_finish();return
	if not _check(ui.start_from_end(chapter,terminal,fixture["prologue"],fixture["commands"]),"Actual UI entry failed: "+ui.last_error):_finish();return
	if not _check(_hash(ui.state_snapshot())==fixture["entrySha"] and _hash(terminal)==fixture["terminalSha"],"Native beginArc hash or original G2 changed"):_finish();return
	if not _check(not ui.start_from_end(chapter,terminal,fixture["prologue"],fixture["commands"]) and _hash(ui.state_snapshot())==fixture["entrySha"],"Live journey overwritten by a second entry"):_finish();return
	var detached=ui.state_snapshot();detached["gold"]+=900
	if not _check(_hash(ui.state_snapshot())==fixture["entrySha"],"Caller can change live journey state"):_finish();return
	for step in fixture["steps"]:
		var at="step "+str(commands)+" "+step["selector"]["choiceId"]
		if not _compare(ui,step["view"],at):break
		if commands in [0,2,4,8,18,29]:
			if not await _check_layout(ui,390 if commands%3!=2 else 1000,844 if commands%3!=2 else 700):break
		var b=_button(ui,step["selector"])
		if not _check(b!=null and not b.disabled,"Expected real source button unavailable "+at):break
		var before=_hash(ui.state_snapshot())
		if commands==0:
			var key=InputEventKey.new();key.keycode=KEY_1;key.pressed=true
			ui._input(key);keyboard_choices+=1
		else:b.pressed.emit()
		if step["actualWarning"]:
			if not _check(ui.confirmation.visible and ui.confirmation.dialog_text.sha256_text()==step["view"]["options"].filter(func(o):return o["selector"]==step["selector"])[0]["warningSha256"] and _hash(ui.state_snapshot())==before,"Warning bypassed or changed state "+at):break
			ui.confirmation.get_cancel_button().pressed.emit()
			await process_frame
			if not _check(_hash(ui.state_snapshot())==before and not ui.confirmation.visible,"Canceled warning changed state or failed to hide "+at):break
			b.pressed.emit()
			if not _check(ui.confirmation.visible and not ui._pending.is_empty(),"Second warning not shown "+at+" pending="+JSON.stringify(ui._pending)):break
			ui.confirmation.get_ok_button().pressed.emit()
			warnings+=1
		await process_frame
		if not _check(_hash(ui.state_snapshot())==step["afterSha"],"Native UI transaction hash mismatch "+at+" error="+ui.last_error):break
		commands+=1
	if error.is_empty() and _compare(ui,fixture["tail"],"fourth feast"):
		_check(not ui.boundary.visible and ui._buttons.size()>0 and ui._buttons.filter(func(b):return not b.disabled).size()==2 and not _button(ui,{"kind":"choice","choiceId":"p2.feast.autumn/barter"}).disabled and not _button(ui,{"kind":"choice","choiceId":"p2.feast.autumn/ledger"}).disabled,"Fourth feast did not enable only the verified barter choice")
		_check(ui.state_snapshot()["arc"]["part"]==2 and ui.state_snapshot()["arc"]["season"]==3 and ui.state_snapshot()["arc"]["id"]=="feast","Unverified middle journey bypassed")
		var before=_hash(ui.state_snapshot())
		_check(not ui.request_command({"kind":"choice","choiceId":"p3.trial/pass"}) and _hash(ui.state_snapshot())==before,"Hearing shortcut exposed")
		_check(await _check_layout(ui,390,844),"Fourth feast narrow layout")
	if error.is_empty():
		var random_ui=Journey.instantiate()
		root.add_child(random_ui)
		await process_frame
		if _check(random_ui.start_from_end(chapter,terminal,fixture["prologue"],fixture["commands"]),"Random-income actual replay entry failed"):
			_button(random_ui,fixture["escort"]["selector"]).pressed.emit()
			if _check(_hash(random_ui.state_snapshot())==fixture["escort"]["afterSha"],"Actual escort choice differs") and _compare(random_ui,fixture["escort"]["view"],"actual random-income scene"):
				_button(random_ui,fixture["escort"]["innSelector"]).pressed.emit()
				_check(fixture["escort"]["income"].has(_hash(random_ui.state_snapshot())),"Runtime RNG income differs from every actual JS source outcome")
		random_ui.queue_free()
	_check(_hash(terminal)==fixture["terminalSha"],"Original G2 terminal changed by UI")
	_check(commands==fixture["steps"].size() and warnings==fixture["warnings"] and blocked>=fixture["blockedOptions"] and layouts>=4 and keyboard_choices==1 and page_keys>0,"Insufficient actual UI/guard/keyboard coverage")
	_finish()

func _finish()->void:
	if error.is_empty():
		print("PASS G3 native UI: actual G2 replay → verified out → ",commands," real button/keyboard season actions; ",warnings," canceled then confirmed source warnings; ",blocked," rejected unsupported options; ",layouts," 390/1000px layouts, ",page_keys," PageDown checks; actual random income within source outcomes; only verified fourth-feast barter and levy enabled; original G2 state intact")
		quit(0)
	else:printerr("FAIL G3 UI: "+error);quit(1)
