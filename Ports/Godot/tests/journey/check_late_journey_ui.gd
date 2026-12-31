extends SceneTree
## Actual G2d replay and native UI from unseeded out through real Salvation;
## hash reference is never a playable state.
const Chapter=preload("res://runtime/chapter1/engine.gd")
const SaveReplay=preload("res://runtime/chapter1/save_replay.gd")
const Journey=preload("res://ui/journey.tscn")
var error:String=""
var commands:int=0
var blocked:int=0
var warnings:int=0
var canceled_hearing:int=0
var stale_denied:int=0
var board_views:int=0
var layout_checks:int=0
var page_keys:int=0
var keys:int=0
var variant:String=""
var battle_views:int=0
var stale_battle_denied:int=0
var final_views:int=0

func _initialize()->void:call_deferred("_run")
func _check(ok:bool,msg:String)->bool:
	if not ok and error.is_empty():error=msg
	return ok
func _hash(s:Dictionary)->String:return JSON.stringify(s).sha256_text()
func _button(ui:Control,sel:Dictionary)->Button:
	for b in ui._buttons:
		if b.get_meta("source_option")["selector"]==sel:return b
	return null
func _key(ui:Control,number:int)->void:
	var event=InputEventKey.new();event.keycode=KEY_1+number-1;event.pressed=true
	ui._input(event)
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
func _layout(ui:Control,width:int,height:int)->bool:
	root.content_scale_mode=Window.CONTENT_SCALE_MODE_DISABLED
	root.size=Vector2i(width,height)
	await process_frame;await process_frame
	var bounds:Vector2=ui.scroll.size
	if not _check(ui.size.x<=width+1 and bounds.x>0 and bounds.y>0,"Viewport overflow"):return false
	if not _check(ui.body.get_theme_font_size("normal_font_size")==23 and not ui.body.bbcode_enabled and ui.body.fit_content,"Body readability changed"):return false
	for b in ui._buttons:
		if not _check(b.size.x<=bounds.x+1 and b.size.y>=48 and b.get_theme_font_size("font_size")==23 and b.autowrap_mode!=TextServer.AUTOWRAP_OFF,"Choice clipping narrow viewport "+str(b.size)):return false
	if ui.hearing_panel.visible:
		for label in ui.proof_slots.get_children():
			if not _check(label.size.x<=bounds.x+1 and label.get_theme_font_size("font_size")==23 and label.autowrap_mode!=TextServer.AUTOWRAP_OFF,"Custody slot narrow viewport overflow "+str(label.size)):return false
	if ui.battle_panel.visible:
		for label in [ui.player_battle,ui.enemy_battle]:
			if not _check(label.size.x<=bounds.x+1 and label.get_theme_font_size("font_size")==23 and label.autowrap_mode!=TextServer.AUTOWRAP_OFF,"Battle resource clipping"):return false
		if not _check(ui.player_meter.size.x<=bounds.x+1 and ui.enemy_meter.size.x<=bounds.x+1,"Battle meter clipping"):return false
	if ui.final_panel.visible:
		for label in ui.final_fates.get_children():
			if not _check(label.size.x<=bounds.x+1 and label.get_theme_font_size("font_size")==23 and label.autowrap_mode!=TextServer.AUTOWRAP_OFF,"Final fate narrow-screen clipping"):return false
	layout_checks+=1
	if ui.scroll.get_v_scroll_bar().max_value>ui.scroll.get_v_scroll_bar().page+1:
		ui.scroll.scroll_vertical=0
		var event=InputEventKey.new();event.keycode=KEY_PAGEDOWN;event.pressed=true
		ui._input(event)
		if not _check(ui.scroll.scroll_vertical>0,"PageDown not scrolling"):return false
		page_keys+=1
	return true
func _cancel_choice(ui:Control,b:Button,at:String)->bool:
	var before=_hash(ui.state_snapshot())
	b.pressed.emit()
	if not _check(ui.confirmation.visible and _hash(ui.state_snapshot())==before,"Source warning was bypassed "+at):return false
	ui.confirmation.get_cancel_button().pressed.emit()
	await process_frame
	if not _check(not ui.confirmation.visible and _hash(ui.state_snapshot())==before,"Warning cancellation changed state "+at):return false
	return true
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected source snapshot and UI hash proof");quit(1);return
	var file=FileAccess.open(args[1],FileAccess.READ)
	if file==null:printerr("Missing source proof");quit(1);return
	var fixture:Dictionary=JSON.parse_string(file.get_as_text())
	if not _check(fixture.get("format")=="venus-live-g3-late-ui-hash-proof","Wrong proof format"):_finish();return
	variant=fixture["variant"]
	var chapter=Chapter.new()
	if not _check(chapter.load_snapshot(args[0],fixture["source"]["snapshotSha256"]),chapter.last_error):_finish();return
	var replay=SaveReplay.new()
	var completed:Dictionary=replay.replay(chapter,fixture["prologue"],fixture["commands"])
	if not _check(not completed.is_empty(),"Actual G2d replay failed "+replay.last_error):_finish();return
	var terminal:Dictionary=completed["state"]
	if not _check(chapter.eligible_for_arc(terminal) and _hash(terminal)==fixture["terminalSha"],"Actual G2d terminal hash mismatch"):_finish();return
	var ui=Journey.instantiate()
	root.add_child(ui);await process_frame
	if not _check(ui.start_from_end(chapter,terminal,fixture["prologue"],fixture["commands"]) and _hash(ui.state_snapshot())==fixture["entrySha"],"Actual native journey entry failed "+ui.last_error):_finish();return
	var source_stale:Dictionary={}
	var last_battle:Dictionary={}
	for step in fixture["steps"]:
		if step["selector"].get("kind")=="encounter-key":
			step["selector"]["encounterId"]=int(step["selector"]["encounterId"])
			step["selector"]["turn"]=int(step["selector"]["turn"])
		var at="step "+str(commands)+" "+JSON.stringify(step["selector"])
		if not _compare(ui,step["view"],at):break
		var state:Dictionary=ui.state_snapshot()
		var arc:Dictionary=state["arc"]
		if commands in [0,9,21,27,31,34,37,41,44,46,60,65,70,75,78]:
			if not await _layout(ui,390 if commands%2 else 1000,844 if commands%2 else 700):break
		if arc["id"]=="prepare" and step["key"]=="lime":
			# The uncollected proof warning must be displayed, and cancellation
			# must leave the preparation budget and evidence exactly intact.
			var early:Button=_button(ui,{"kind":"choice","choiceId":"p3.prepare/trial"})
			if not _check(early!=null and not early.disabled,"Actual early-trial choice not available"):break
			if not await _cancel_choice(ui,early,"early hearing"):break
			canceled_hearing+=1
		if arc["id"]=="trial" and variant in ["salvation","power","possession","fanaticism","pure_love","mutual_fall","godslayer"] and arc["round"]==0 and arc["pair"].size()==1 and stale_denied==0:
			var before=_hash(ui.state_snapshot())
			if not _check(not ui.request_command(source_stale) and _hash(ui.state_snapshot())==before,"Stale unselected proof stamp accepted"):break
			stale_denied+=1
			var passing:Button=null
			for b in ui._buttons:
				if b.get_meta("shortcut")==7:passing=b;break
			if not _check(passing!=null and passing.get_meta("source_option")["warning"]!="","Actual one-proof pass warning missing"):break
			if not await _cancel_choice(ui,passing,"single-proof pass"):break
			canceled_hearing+=1
		if arc["id"]=="trial" and variant=="sacrifice" and arc["round"]==1 and stale_denied==0:
			var before=_hash(ui.state_snapshot())
			if not _check(not ui.request_command(source_stale) and _hash(ui.state_snapshot())==before,"Past-round blank selector accepted"):break
			stale_denied+=1
		if arc["id"]=="trial" and arc["pair"].size()==2:
			# In the original board unavailable held slots are not renumbered.
			var unused:int=0
			for i in range(1,7):
				if not arc["pair"].has(i-1):unused=i;break
			var before=_hash(ui.state_snapshot())
			_key(ui,unused)
			if not _check(_hash(ui.state_snapshot())==before,"Unavailable evidence key selected wrong proof"):break
		if arc.has("fight"):
			var fight:Dictionary=arc["fight"]
			var digest_before=_hash(ui.state_snapshot())
			if not last_battle.is_empty() and last_battle.get("encounterId")==fight["n"]:
				if not _check(not ui.request_command(last_battle) and _hash(ui.state_snapshot())==digest_before,"Stale prior-turn encounter command accepted"):break
				stale_battle_denied+=1
			var forged={"kind":"encounter-key","key":step["key"],"encounterId":fight["n"],"turn":fight["turn"]+1}
			if not _check(not ui.request_command(forged) and _hash(ui.state_snapshot())==digest_before,"Forged future-turn encounter command accepted"):break
			last_battle=step["selector"].duplicate(true)
			if not _check(ui._buttons.filter(func(button):return not button.disabled).size()==1,"Unverified encounter alternative enabled"):break
		else:last_battle.clear()
		var b:Button=_button(ui,step["selector"])
		if not _check(b!=null and not b.disabled,"Real source option unavailable "+at):break
		if arc["id"]=="trial" and source_stale.is_empty():source_stale=step["selector"].duplicate(true)
		var before=_hash(ui.state_snapshot())
		if commands==0 or arc.has("fight") or (arc["id"]=="trial" and (step["key"]=="submit" or step["key"]=="proof0" or step["key"]=="pass")):
			_key(ui,b.get_meta("shortcut"));keys+=1
		else:b.pressed.emit()
		if step["actualWarning"]:
			if not _check(ui.confirmation.visible and ui.confirmation.dialog_text.sha256_text()==step["view"]["options"].filter(func(o):return o["selector"]==step["selector"])[0]["warningSha256"] and _hash(ui.state_snapshot())==before,"Season warning bypassed "+at):break
			ui.confirmation.get_cancel_button().pressed.emit();await process_frame
			if not _check(not ui.confirmation.visible and _hash(ui.state_snapshot())==before,"Canceled source warning mutated state"):break
			b.pressed.emit()
			if not _check(ui.confirmation.visible,"Repeated source warning missing"):break
			ui.confirmation.get_ok_button().pressed.emit();warnings+=1
		await process_frame
		if not _check(_hash(ui.state_snapshot())==step["afterSha"],"Native UI transaction differs "+at+" error="+ui.last_error):break
		commands+=1
	if error.is_empty():
		var final:Dictionary=ui.state_snapshot()
		var a:Dictionary=final["arc"]
		var endpoint:Dictionary=fixture["endpoint"]
		_check(_hash(final)==endpoint["stateSha"] and a["part"]==endpoint["part"] and a["id"]=="final" and a["final"]==endpoint["ending"] and a["score"]==endpoint["score"] and final["VenusState"]["venus_consent"]==endpoint["consent"] and final["Arc2_WorldSeed"]["eligible"]==endpoint["eligible"] and final["Arc2_WorldSeed"]["world_state_tag"]==endpoint["tag"],"Actual source final state or inheritance differs")
		_compare(ui,endpoint["view"],"source "+variant+" terminal")
		_check(ui.final_panel.visible and not ui.battle_panel.visible and not ui.hearing_panel.visible and ui.boundary.visible and ui._buttons.size()>0 and ui._buttons.all(func(b):return b.disabled) and ui.save_notice.visible and not ui.save_button.disabled,"Stale action/rewind or validated G3 save control unavailable at actual terminal")
		_check(await _layout(ui,390,844),"Final narrow-screen panel")
		var before=_hash(ui.state_snapshot())
		_check(not ui.request_command({"kind":"choice","choiceId":"p4.final."+variant+"/newgame"}) and _hash(ui.state_snapshot())==before,"Unverified next game invoked from terminal")
		if variant!="mortal":_check(not ui.request_command(source_stale) and _hash(ui.state_snapshot())==before,"Old hearing selector executed after terminal")
	_check(_hash(terminal)==fixture["terminalSha"],"Original G2d terminal mutated")
	_check(commands==fixture["steps"].size() and warnings==fixture["warnings"] and blocked==fixture["blockedOptions"]+fixture["endpoint"]["view"]["options"].size() and board_views==fixture["boards"] and battle_views==fixture["battles"] and final_views==1 and canceled_hearing==(2 if variant in ["salvation","power","possession","fanaticism","pure_love","mutual_fall","godslayer"] else 0) and stale_denied==(0 if variant=="mortal" else 1) and stale_battle_denied==(0 if variant=="mortal" else (18 if variant=="godslayer" else 11)) and layout_checks>=(4 if variant=="mortal" else 12) and page_keys>0 and keys>=(1 if variant=="mortal" else (26 if variant=="godslayer" else (18 if variant in ["salvation","power","possession","fanaticism","pure_love","mutual_fall"] else 17))),"Incomplete exact full-route UI proof counts")

	_finish()
func _finish()->void:
	if error.is_empty():
		print("PASS G3 native UI actual ",variant,": ",commands," original journey actions incl ",battle_views," proved combat turns; ",board_views," source hearing panels, ",blocked," rejected alternatives/rewinds, ",warnings," source warnings, ",canceled_hearing," canceled prepare/pass; ",stale_battle_denied," stale encounter turns rejected; ",keys," actual keyboard actions, ",layout_checks," 390/1000px checks; true source terminal fates/eligibility and independent G3 save control enabled; no next game")
		quit(0)
	else:printerr("FAIL G3 late UI: "+error);quit(1)
