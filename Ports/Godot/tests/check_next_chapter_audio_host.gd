extends SceneTree
## Actual next isolated chapter/G3 shared original audio and static source
## controls. Independent original source cues/frames used only by test.
const Chapter=preload("res://ui/chapter1.tscn")
const BEDS={"home":"room","gate":"air","town":"street","bridge":"river","library":"book","yard":"yard","market":"street","mine":"mine","canal":"canal"}
var failure:String=""
var args:PackedStringArray
var route:Dictionary
var oracle:Dictionary
var source:Dictionary
var frames:int=0
var maps:int=0
var bed_checks:int=0
var restore_checks:int=0
var effects_checked:int=0
var guards:int=0
var settings_checks:int=0
var layout_checks:int=0
var shared_checks:int=0
var audio_assets:Dictionary={}
func _initialize()->void:call_deferred("_run")
func check(ok:bool,msg:String)->bool:
	if not ok and failure.is_empty():failure=msg
	return ok
func digest(v:Variant)->String:return JSON.stringify(v).sha256_text()
func read(path:String)->Dictionary:return JSON.parse_string(FileAccess.get_file_as_string(path))
func setup()->Control:
	var ui=Chapter.instantiate();root.add_child(ui)
	if not check(ui.configure(args[0],args[1]) and ui.configure_projected_media(args[6],args[7]) and ui.configure_projected_chapter_stage(args[4],args[5]),"Actual projected original stage configure refused"):return null
	var before=digest(ui.state)
	if not check(not ui.configure_projected_audio(args[8],"0".repeat(64)) and digest(ui.state)==before and not ui.audio_session.configured,"Wrong projected audio descriptor accepted/changed state"):return null
	guards+=1
	if not check(ui.configure_projected_audio(args[8],args[9]) and digest(ui.state)==before and ui.audio_session.configured and ui.audio_controls.visible,"Actual projected original audio setup refused: "+ui.audio_session.last_error):return null
	return ui
func click(ui:Control,selector:Dictionary)->bool:
	var out=ui.locations if selector.get("kind")=="visit" else ui.options
	for button in out.get_children():
		if button is Button and not button.disabled and button.get_meta("selector",{})==selector:
			button.pressed.emit();return true
	return false
func expected_bed(state:Dictionary,row:Dictionary)->String:
	var cue:Dictionary=source["project"]["media"]["cues"].get(row["sourceCueKey"],{})
	if state.has("arc") or cue.get("tracks",{}).get("amb",{}).has("id") or not str(cue.get("background","")).is_empty() or not str(cue.get("cg","")).is_empty():return ""
	if state["node"]=="hub":return BEDS.get(state.get("place",""),"street")
	if not row["sourceStagePresent"] or "explicit-source-artwork" in row["unported"]:return ""
	for k in BEDS:
		if k in row.get("stageClasses",[]):return BEDS[k]
	return ""
func verify_frame(ui:Control,row:Dictionary,where:String)->bool:
	var stage=ui.chapter_projected_stage
	var expected=row.duplicate(true);expected.erase("sourceStageMarkupSha256")
	if not check(stage.frame_metadata()==expected and digest(ui.state)==row["stateSha256"] and ui.phase==row["phase"],"Actual original chapter stage/state differs "+where+" "+stage.last_error):return false
	var st:Dictionary=ui.audio_session.status();var a:Dictionary=st["controller"];var plan:Dictionary=a["plan"]
	if not check(st["liveValid"] and st["ownerId"]==ui.get_instance_id() and plan.get("cueKey")==row["sourceCueKey"] and plan.get("naturalBed")==expected_bed(ui.state,row),"Actual original chapter audio context differs "+where+" "+str(st["error"])):return false
	var expected_track:Dictionary=source["project"]["media"]["cues"].get(row["sourceCueKey"],{}).get("tracks",{}).get("bgm",{})
	if not check(ui.engine.core.normalized(plan["track"])==ui.engine.core.normalized(expected_track) and not a["filmPlaybackImplemented"],"Source original audio cue identity differs"):return false
	if not row["sourceStagePresent"]:
		if not check(row["node"]=="hub" and not stage.visible,"Source city map got invented story image"):return false
		maps+=1
	else:
		if not check(stage.is_visible_in_tree() and stage._stage!=null,"Actual source chapter stage not mounted"):return false
	if not check(a["bedId"]==expected_bed(ui.state,row) and a["bedPlaying"]==not str(a["bedId"]).is_empty(),"Original natural-bed control differs "+where):return false
	frames+=1;bed_checks+=1
	for id in a["verifiedAudio"]:audio_assets[id]=a["verifiedAudio"][id]
	return true
func verify_activation(ui:Control,selector:Dictionary,by_keyboard:bool=false)->bool:
	var st=ui.audio_session.status();var effects:int=st["effectActivations"];var physical:int=st["physicalActivations"]
	var kind:String=selector.get("kind","");var expected=kind in ["choice","dynamic","visit"]
	if by_keyboard:
		var ev=InputEventKey.new();ev.keycode=KEY_1;ev.pressed=true
		Input.parse_input_event(ev);await process_frame
	else:
		if not check(click(ui,selector),"Actual original source chapter button missing "+JSON.stringify(selector)):return false
	var after:Dictionary=ui.audio_session.status()
	if not check(after["physicalActivations"]==physical+1 and after["effectActivations"]==effects+(1 if expected and not st["blockedFilm"] else 0),"Original source one activation/foley mapping differs "+JSON.stringify(selector)):return false
	effects_checked+=1;return true
func keyboard_reachability(ui:Control)->bool:
	root.size=Vector2i(1000,700);await process_frame;await process_frame
	var scroll=ui.page_scroll.get_global_rect()
	for button in [ui.audio_controls.master,ui.audio_controls.settings_button,ui.save_button,ui.load_button]:
		button.grab_focus();await process_frame;await process_frame
		var bounds=button.get_global_rect()
		if not check(root.gui_get_focus_owner()==button and bounds.position.y>=scroll.position.y-2 and bounds.end.y<=scroll.end.y+2,"Original audio/stage controls inaccessible desktop"):return false
	layout_checks+=1;return true
func verify_settings(ui:Control)->bool:
	var a=ui.audio_controls;var s=ui.audio_session
	var before=digest(ui.state)
	ui.audio_controls.master.pressed.emit()
	if not check(s.preferences()["muted"] and not s.controller.status()["bgmPlaying"] and not s.controller.status()["bedPlaying"] and s.controller.status()["effectPlayers"]==0,"Actual master mute did not stop all original sound"):return false
	settings_checks+=1
	a.settings_button.pressed.emit();await process_frame
	if not check(a.modal_open() and a.mute_check.button_pressed and a.settings_window.visible,"Original audio settings failed to open"):return false
	# Actual modal must block number shortcuts and state choices.
	var ev=InputEventKey.new();ev.keycode=KEY_1;ev.pressed=true;Input.parse_input_event(ev);await process_frame
	if not check(digest(ui.state)==before and not ui.request_command({"kind":"choice","choiceId":"dream1.01"}),"Audio settings modal allowed underlying actual story input"):return false
	guards+=1
	a.quiet_check.button_pressed=true
	if not check(s.preferences()["quiet"] and s.preferences()["muted"],"Quiet changed master mute"):return false
	a.mute_check.button_pressed=false
	if not check(s.preferences()["quiet"] and not s.preferences()["muted"] and s.controller.status()["bgmPlaying"],"Quiet muted original restored music after unmute"):return false
	settings_checks+=2
	a.choice_slider.value=0
	if not check(s.preferences()["choice"]==0 and s.preferences()["fx"]==68 and a.sample_choice.disabled and not a.sample_tap.disabled,"Actual independent choice 0 level differs"):return false
	var e:int=s.effect_activations;a.sample_tap.pressed.emit()
	if not check(s.effect_activations==e+1 and s.controller.status()["lastEffect"]=="tap","Actual original tap sample missing"):return false
	settings_checks+=2
	a.voice_picker.select(4);a.voice_picker.item_selected.emit(4)
	if not check(s.preferences()["voice"]=="off" and a.sample_choice.disabled and not a.choice_slider.editable and s.controller.status()["bgmPlaying"],"Actual choice-only off muted another source channel"):return false
	a.fx_slider.value=0
	if not check(s.preferences()["fx"]==0 and s.preferences()["ambience"]==32 and a.sample_tap.disabled and s.controller.status()["bgmPlaying"],"Original FX 0 leaked or muted BGM/bed"):return false
	settings_checks+=2
	a.ambience_slider.value=0
	if not check(s.preferences()["ambience"]==0 and s.preferences()["fx"]==0 and s.controller.status()["bgmPlaying"],"Actual ambience 0 changed BGM"):return false
	settings_checks+=1
	a.fx_slider.value=68;a.ambience_slider.value=32;a.choice_slider.value=72
	a.voice_picker.select(1);a.voice_picker.item_selected.emit(1)
	if not check(s.preferences()["voice"]=="wood" and not a.sample_choice.disabled and s.controller.status()["lastEffect"]=="wood:0","Original actual voice selection sample/rotation differs"):return false
	e=s.effect_activations;a.sample_choice.pressed.emit()
	if not check(s.effect_activations==e+1 and s.controller.status()["lastEffect"]=="wood:1","Original second source choice sample differs"):return false
	a.voice_picker.select(0);a.voice_picker.item_selected.emit(0)
	a.quiet_check.button_pressed=false
	a.close_button.pressed.emit();await process_frame
	if not check(not a.modal_open() and root.gui_get_focus_owner()==a.settings_button and digest(ui.state)==before and s.controller.status()["bgmPlaying"],"Actual original settings close/focus changed gameplay"):return false
	settings_checks+=3
	# Restoring original dream1 consumed cue: same scene after quiet toggled
	# off/rerender must not re-arm the unimplemented film or silence BGM.
	if not check(ui._render() and s.controller.status()["bgmPlaying"] and not s.status()["blockedFilm"] and not s.controller.status()["plan"]["sourceFilmWouldTrigger"] and digest(ui.state)==before,"Same original restored cue rerender reopened film intent"):return false
	guards+=1;return true
func _run()->void:
	args=OS.get_cmdline_user_args()
	if args.size()!=12:printerr("Need projected snapshot/pin, route/visual oracle, chapter/G3/audio descriptors and each pin, independent original source snapshot/pin");quit(1);return
	if not check(FileAccess.get_sha256(args[10])==args[11],"Independent original source identity differs"):_finish();return
	source=read(args[10]);route=read(args[2]);oracle=read(args[3])
	if not check(route["source"]["snapshotSha256"]==args[11] and oracle["routeSha256"]==FileAccess.get_sha256(args[2]),"Original route/visual source binding differs"):_finish();return
	var ui=setup()
	if ui==null:_finish();return
	route=ui.engine.core.normalized(route);oracle=ui.engine.core.normalized(oracle);source=ui.engine.core.normalized(source)
	var s=ui.audio_session
	if not check(s.preferences()=={"format":"venus-native-original-audio-preferences","schemaVersion":1,"muted":false,"quiet":false,"fx":68,"choice":72,"ambience":32,"voice":"page"},"Source default original preferences differ"):_finish();return
	if not await keyboard_reachability(ui):_finish();return
	var bad=ui.state.duplicate(true);bad["node"]="unknown_original_stage"
	if not check(not s.sync_chapter(ui,ui.chapter_projected_stage,ui.phase,bad) and not s.controller.status()["bgmPlaying"] and not s.controller.status()["bedPlaying"] and ui._render(),"Unknown actual state kept stale audio"):_finish();return
	guards+=1
	var i:int=0
	for id in route["prologue"]:
		if not verify_frame(ui,oracle["frames"][i],"prologue "+id):_finish();return
		if ui.state["node"]=="dream1":
			if not check(s.status()["blockedFilm"] and s.controller.status()["plan"]["sourceFilmWouldTrigger"] and not s.controller.status()["bgmPlaying"] and not s.controller.status()["bedPlaying"],"Original live film intent incorrectly played or auto-completed"):_finish();return
			var before=digest(ui.state);var e:int=s.effect_activations;var phys:int=s.physical_activations;var old_restore:int=s.restore_syncs
			ui.save_slot.select(0);ui.save_button.pressed.emit()
			var save_path:String=ui.saves.file_path(ui.engine,1);var saved:String=FileAccess.get_sha256(save_path)
			ui.load_button.pressed.emit();await process_frame
			if not check(saved.length()==64 and FileAccess.get_sha256(save_path)==saved and digest(ui.state)==before and s.effect_activations==e and s.physical_activations==phys and s.restore_syncs==old_restore+1 and s.controller.status()["bgmPlaying"] and not s.controller.status()["plan"]["sourceFilmWouldTrigger"] and not s.status()["blockedFilm"],"Original restored state/actual cue/absence of replay foley differs"):_finish();return
			restore_checks+=1
			await create_timer(2.05).timeout
			if not check(is_equal_approx(s.controller._bgm.volume_linear,.5) and s.controller._bgm.stream.loop,"Actual original source fade/loop gain differs"):_finish();return
			if not await verify_settings(ui):_finish();return
		if not await verify_activation(ui,{"kind":"choice","choiceId":id},i==0):_finish();return
		i+=1
	for row in route["previous"]:
		if not verify_frame(ui,oracle["frames"][i],"chapter "+str(i)):_finish();return
		var sel:Dictionary=row["selector"]
		if sel.get("choiceId")=="merchant.02":ui.runtime_rng.seed=6
		if not await verify_activation(ui,sel) or not check(digest(ui.state)==row["afterSha"],"Original G2 source state changed after media activation"):_finish();return
		i+=1
	if not verify_frame(ui,oracle["frames"][i],"G2 terminal"):_finish();return
	var terminal=digest(ui.state)
	ui.save_slot.select(1);ui.save_button.pressed.emit()
	var g2_path:String=ui.saves.file_path(ui.engine,2);var g2_hash=FileAccess.get_sha256(g2_path)
	var n:int=s.effect_activations;var rest:int=s.restore_syncs;ui.load_button.pressed.emit()
	if not check(digest(ui.state)==terminal and FileAccess.get_sha256(g2_path)==g2_hash and s.effect_activations==n and s.restore_syncs==rest+1 and not s.controller.status()["filmPlaybackImplemented"],"Actual terminal load replay played foley or changed source"):_finish();return
	restore_checks+=1
	ui.begin_journey_button.pressed.emit();await process_frame
	var j:Control=ui.journey_control
	if not check(ui.journey_active and j.audio_session==s and s.status()["ownerId"]==j.get_instance_id() and s.status()["liveValid"] and digest(j.state_snapshot())==route["entry"]["afterSha"] and not s.controller.status()["bedPlaying"] and s.controller.status()["bgmId"].is_empty() and j.projected_stage.visible and not ui.visible,"Shared actual journey stage/audio handoff differs"):_finish();return
	shared_checks+=1
	var steps=route["steps"]
	for step in steps.slice(0,2):
		var selector:Dictionary=step["selector"];var button:Button=null
		for b in j._buttons:
			if not b.disabled and b.get_meta("source_option")["selector"]==selector:button=b;break
		var count:int=s.effect_activations
		if not check(button!=null,"Actual G3 original action missing"):_finish();return
		button.pressed.emit()
		if j.confirmation.visible:j.confirmation.get_ok_button().pressed.emit()
		await process_frame
		if not check(digest(j.state_snapshot())==step["afterSha"] and s.effect_activations==count+1 and s.status()["ownerId"]==j.get_instance_id() and s.status()["liveValid"] and not s.controller.status()["bedPlaying"] and s.controller.status()["bgmId"].is_empty() and j.projected_stage.visible,"Original G3 actual cue/foley/state or old image changed"):_finish();return
		shared_checks+=1
	j.save_slot.select(0);j.save_button.pressed.emit()
	var g3_path:String=j.journey_saves.file_path(ui.engine,1);var g3_hash=FileAccess.get_sha256(g3_path);var g3_state=digest(j.state_snapshot());n=s.effect_activations;rest=s.restore_syncs
	j.load_button.pressed.emit()
	if not check(FileAccess.get_sha256(g3_path)==g3_hash and digest(j.state_snapshot())==g3_state and s.effect_activations==n and s.restore_syncs==rest+1 and s.status()["ownerId"]==j.get_instance_id() and not s.controller.status()["filmPlaybackImplemented"],"Actual G3 restore triggered replay foley or changed old image/state"):_finish();return
	restore_checks+=1
	# Independent actual presentation-only storage, never touch game saves.
	var pref_path:String=s.PREF_PATH;var pref_sha=FileAccess.get_sha256(pref_path);var prefs=s.preferences()
	if not check(pref_sha.length()==64 and FileAccess.get_sha256(g2_path)==g2_hash and FileAccess.get_sha256(g3_path)==g3_hash,"Preference changes touched original game slots"):_finish();return
	ui.queue_free();await process_frame;await process_frame
	var fresh=setup()
	if fresh==null:_finish();return
	if not check(fresh.audio_session.preferences()==prefs and FileAccess.get_sha256(pref_path)==pref_sha and FileAccess.get_sha256(g2_path)==g2_hash and FileAccess.get_sha256(g3_path)==g3_hash,"Fresh UI original audio preferences or story slots differ"):_finish();return
	settings_checks+=1
	fresh.queue_free();await process_frame;await process_frame
	if not check(ProjectSettings.globalize_path("user://").contains("/venus-next-media-expanded."),"Disposable original audio prefs test guard absent"):_finish();return
	var broken=FileAccess.open(pref_path,FileAccess.WRITE)
	if broken==null:_finish();return
	broken.store_string("intentionally invalid isolated preference");broken.close();var broken_sha=FileAccess.get_sha256(pref_path)
	var invalid=setup()
	if invalid==null:_finish();return
	if not check(invalid.audio_session.preferences()["fx"]==68 and not invalid.audio_session.preferences()["muted"] and not invalid.audio_session.prefs_issue.is_empty(),"Malformed preference did not use source defaults"):_finish();return
	invalid.audio_controls.master.pressed.emit()
	if not check(invalid.audio_session.preferences()["muted"] and FileAccess.get_sha256(pref_path)==broken_sha and FileAccess.get_sha256(g2_path)==g2_hash and FileAccess.get_sha256(g3_path)==g3_hash,"Invalid prefs or source save overwritten unexpectedly"):_finish();return
	settings_checks+=1;guards+=1
	invalid.queue_free();await process_frame
	_finish()
func _finish()->void:
	if failure.is_empty() and frames==route["prologue"].size()+route["previous"].size()+1 and maps>0 and bed_checks==frames and restore_checks==3 and settings_checks>=10 and layout_checks==1 and shared_checks==3 and guards>=6:
		print("PASS actual projected combined chapter+G3 original controls: ",frames," verified G1/G2 source stage/audio frames, ",maps," original city-map no stage, ",bed_checks," cue/bed checks, ",effects_checked," actual one-action source foley checks, ",restore_checks," live restored cue/no replay foley, ",settings_checks," settings/preview/pref checks, ",layout_checks," desktop reachability, ",shared_checks," shared G3 media/owner checks, ",guards," fail-closed/modal/guard checks; no film, prior source state/save unchanged")
		print("Observed original audio signatures "+JSON.stringify(audio_assets));quit(0)
	else:printerr("FAIL actual projected chapter original audio host: "+failure+" counts="+str([frames,maps,bed_checks,effects_checked,restore_checks,settings_checks,layout_checks,shared_checks,guards]));quit(1)
