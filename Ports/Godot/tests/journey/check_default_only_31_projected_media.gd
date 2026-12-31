extends SceneTree
## Actual ordinary unique-full native host. Real source G2 controls →
## actual replay-gated G3 → explicit source wax success/failure → saved
## finale, actual retained parent restore and fresh startup resume.
const Chapter=preload("res://ui/chapter1.tscn")
const MediaChecks=preload("res://tests/journey/default_media_assertions.gd")
var media_checks=MediaChecks.new()
var projection_pin:String=""
var launch_args:PackedStringArray
var actual_foley_checks:int=0
var actual_restore_audio_checks:int=0
var actual_audio_owner_checks:int=0
func media_need(ok:bool,where:String)->bool:return need(ok,where+" "+media_checks.last_error)
func check_activation(host:Control,prior:Dictionary,category:String)->bool:
	var a:Dictionary=host.audio_session.status()
	var expected:int=1 if category in ["choice","walk","tap","paper","back"] and not prior["blockedFilm"] else 0
	if not need(a["physicalActivations"]==prior["physicalActivations"]+1 and a["effectActivations"]==prior["effectActivations"]+expected and a["lastCategory"]==category,"Actual source one-action foley differs "+category):return false
	actual_foley_checks+=1;return true
func restored_audio(host:Control,before:Dictionary,active:Control)->bool:
	var after:Dictionary=host.audio_session.status()
	if not need(after["effectActivations"]==before["effectActivations"] and after["physicalActivations"]==before["physicalActivations"] and after["restoreSyncs"]==before["restoreSyncs"]+1 and after["ownerId"]==active.get_instance_id(),"Actual accepted replay fired foley or lost original audio owner"):return false
	actual_restore_audio_checks+=1;return true

var failure:String=""
var source_snapshot:String=""
var fixture:Dictionary={}
var cases:int=0
var choices:int=0
var decisions:int=0
var g2_routes:int=0
var g2_choices:int=0
var g2_noops:int=0
var g2_labels:int=0
var g2_draws:int=0
var actual_draws:int=0
var encounters:int=0
var boards:int=0
var disabled_checks:int=0
var explicit_blocks:int=0
var warnings:int=0
var proof_links:int=0
var wax_checks:int=0
var failed_checks:int=0
var wax_reloads:int=0
var no_rerolls:int=0
var deliberate_status_notice:bool=false
var snow_letters:int=0
var final_reloads:int=0
var retained_returns:int=0
var fresh_returns:int=0
var terminal_file:String=""
var terminal_bytes:String=""
var terminal_state:String=""
var terminal_log:String=""
func _initialize()->void:call_deferred("_run")
func need(ok:bool,msg:String)->bool:
	if not ok and failure.is_empty():failure=msg
	return ok
func digest(v:Variant)->String:return JSON.stringify(v).sha256_text()
func _settle()->void:
	await process_frame;await process_frame
func _press(key:Key)->void:
	var e=InputEventKey.new();e.keycode=key;e.physical_keycode=key;e.pressed=true
	root.push_input(e);var up=e.duplicate();up.pressed=false;root.push_input(up)
func _journey_digest(ui:Control)->String:return digest(ui.state_snapshot())+":"+digest(ui.accepted_journey_snapshot())
func _host_digest(host:Control)->String:return digest(host.state)+":"+digest(host.accepted_commands)+":"+digest(host.entry_path)+":"+host.phase
func _g2_button(host:Control,sel:Dictionary)->Button:
	for b in (host.locations if sel.get("kind")=="visit" else host.options).get_children():
		if b is Button and b.get_meta("selector",{})==sel:return b
	return null
func _g3_button(ui:Control,sel:Dictionary)->Button:
	for b in ui._buttons:
		if b.get_meta("source_option")["selector"]==sel:return b
	return null
func _new_host()->Control:
	var host=Chapter.instantiate();root.add_child(host);await _settle()
	if not need(host.configure(source_snapshot,projection_pin) and host.configure_projected_media(launch_args[10],launch_args[11]) and host.configure_projected_chapter_stage(launch_args[8],launch_args[9]) and host.configure_projected_audio(launch_args[12],launch_args[13]) and not host.has_method("_selected_journey_mode"),"Actual ordinary native host refused or leaked technical picker"):return null
	return host
func _dispose(host:Control)->void:
	if is_instance_valid(host):host.queue_free()
	await _settle()
func _g2_label(host:Control,row:Dictionary)->bool:
	var sel:Dictionary=row["selector"];var v:Dictionary=row["view"]
	var b:Button=_g2_button(host,sel)
	if not need(b!=null and host.title_label.text.sha256_text()==v["titleSha"],"Actual G2 source title/button missing "+JSON.stringify(sel)):return false
	var caption:String=b.text
	if sel["kind"]=="visit":caption=caption.trim_suffix("（現在）")
	else:
		var split:int=caption.find(". ")
		if split>0 and caption.substr(0,split).is_valid_int():caption=caption.substr(split+2)
	if not need(caption.sha256_text()==v["selectedLabelSha"],"Actual G2 selected source label differs "+JSON.stringify(sel)):return false
	if host.state["node"]!="hub" and not need(host.speaker_label.text.sha256_text()==v["speakerSha"] and host.body.text.sha256_text()==v["bodySha"],"Actual G2 original source body/speaker differs "+JSON.stringify(sel)):return false
	if v.get("proof") is Dictionary:
		if not v["proof"]["linked"]:
			var forward:Button=_g2_button(host,{"kind":"choice","choiceId":"bargain.01"})
			var link:Button=_g2_button(host,{"kind":"source-link","id":"time_rift"})
			if not need(forward!=null and forward.disabled and link!=null and not link.disabled and link.tooltip_text.sha256_text()==v["proof"]["evidenceSha"],"Actual original proof-link source gate differs"):return false
		else:
			if not need(_g2_button(host,{"kind":"source-link","id":"time_rift"})==null,"Linked original proof remained clickable"):return false
		proof_links+=1
	# Original source labels on all actual displayed stable choices.
	for choice in host.options.get_children():
		if not choice is Button:continue
		var key:Dictionary=choice.get_meta("selector",{})
		if key.get("kind")!="choice":continue
		var matches:Array=v["choices"].filter(func(c):return c["choiceId"]==key["choiceId"])
		if matches.is_empty():
			if not need(choice.disabled,"Unknown enabled G2 original choice"):return false
			continue
		var text:String=choice.text
		var split:int=text.find(". ")
		if split>0 and text.substr(0,split).is_valid_int():text=text.substr(split+2)
		if not need(text.sha256_text()==matches[0]["labelSha"] and (matches[0]["available"] or choice.disabled),"Actual source G2 visible option label/gate differs"):return false
	g2_labels+=1
	return media_need(media_checks.chapter(host),"Actual G1/G2 source media")
func _origin_scope(host:Control,o:Dictionary)->bool:
	var gate:Dictionary=host.engine.continuation_status(host.state)
	if not need(host.engine.eligible_for_arc(host.state) and gate.get("ok",false) and gate.get("sourceEligible",false) and gate["origin"]==o["class"] and gate["modeId"]=="default" and not gate["partialOnly"] and gate.get("provedRoutes",[gate.get("provedRoute")])==o["provedRoutes"] and host.begin_journey_button.visible and not host.begin_journey_button.disabled,"Actual ordinary G3 source continuation scope gate differs "+o["class"]):return false
	if o["class"]!="original":
		if not need(gate.get("uniqueFeatureStatus")=="complete-source-proof" and host.begin_journey_button.tooltip_text.contains(gate["reason"]) and host.status.text.contains(gate["reason"]) and host.status.text.contains(str(o["provedRoutes"].size())+" 條原版來源續行路線"),"Actual G2 scope label misstates provedRoutes/reason "+o["class"]):return false
	return true
func _actual_origin(o:Dictionary)->bool:
	var h:Control=await _new_host()
	if h==null:return false
	for row in o["prologue"]:
		if not _g2_label(h,row):return false
		var b:Button=_g2_button(h,row["selector"])
		if not need(not b.disabled,"Original prologue button disabled"):return false
		var audio_before=h.audio_session.status();b.pressed.emit()
		if not check_activation(h,audio_before,"choice"):return false
	if not need(digest(h.state)==o["guildSha"],"Actual source G1 guild digest differs"):return false
	for row in o["previous"]:
		var sel:Dictionary=row["selector"]
		if not _g2_label(h,row):return false
		var b:Button=_g2_button(h,sel)
		if row["noOp"] and sel["kind"]=="visit" and b.disabled and digest(h.state)==row["afterSha"]:
			g2_noops+=1;continue
		if not need(not b.disabled,"Actual original G2 source control disabled "+JSON.stringify(sel)):return false
		var old_count:int=h.accepted_commands.size();var audio_before=h.audio_session.status()
		if not row["encodedDraws"].is_empty():h.runtime_rng.seed=int(row["seed"])
		if sel["kind"]=="source-link":
			b.grab_focus();await _settle();_press(KEY_ENTER);await _settle()
		else:b.pressed.emit()
		var category:String="walk" if sel["kind"]=="visit" else ("seal" if sel["kind"]=="source-link" else "choice")
		if not check_activation(h,audio_before,category):return false
		if not need(digest(h.state)==row["afterSha"] and h.accepted_commands.size()==old_count+1 and not h.replay_blocked,"Actual source G2 state/log drifted "+JSON.stringify(sel)):return false
		if not row["encodedDraws"].is_empty():
			if not need(h.accepted_commands.back()==h.saves.command_record(sel,row["encodedDraws"],row["afterSha"]),"Actual source G2 binary64 sampled draws differ"):return false
			g2_draws+=row["encodedDraws"].size()
		g2_choices+=1
	if not need(digest(h.state)==o["terminalSha"],"Actual source G2 terminal hash differs") or not _origin_scope(h,o) or not media_need(media_checks.chapter(h),"Actual G2 terminal media"):return false
	h.save_slot.select(0);h.save_button.pressed.emit();await _settle()
	terminal_file=h.saves.file_path(h.engine,1);terminal_bytes=FileAccess.get_sha256(terminal_file);terminal_state=digest(h.state);terminal_log=digest(h.accepted_commands)
	if not need(terminal_bytes.length()==64 and h.status.text.contains("已儲存"),"Actual G2 source terminal save failed"):return false
	g2_routes+=1
	await _dispose(h)
	return true
func _load_origin(o:Dictionary)->Control:
	var h:Control=await _new_host()
	if h==null:return null
	var audio_before=h.audio_session.status();h.save_slot.select(0);h.load_button.pressed.emit();await _settle()
	if not restored_audio(h,audio_before,h) or not media_need(media_checks.chapter(h),"Actual G2 terminal restore media"):return null
	if not need(digest(h.state)==terminal_state and digest(h.accepted_commands)==terminal_log and digest(h.state)==o["terminalSha"] and FileAccess.get_sha256(terminal_file)==terminal_bytes,"Actual saved original G2 terminal did not replay") or not _origin_scope(h,o):return null
	return h
func _source_view(ui:Control,v:Dictionary,where:String,selected:Dictionary,mode:String)->bool:
	if not media_need(media_checks.journey(ui),"Actual original G3 stage/audio "+where):return false
	var s:Dictionary=ui.state_snapshot();var actual:Dictionary=ui._engine.view(s)
	if not need(actual.get("ok",false) and ui.title_label.text.sha256_text()==v["titleSha256"] and ui.speaker_label.text.sha256_text()==v["speakerSha256"] and ui.body.text.sha256_text()==v["textSha256"] and ui.note.text.sha256_text()==v["noteSha256"] and ui._buttons.size()==v["options"].size(),"Actual source visible G3 scene text/choice count differs "+where):return false
	# A deliberate test-only stale selector refusal displays its error
	# notice in status. Do not mistake that for a source HUD change.
	if not deliberate_status_notice and not need(ui.status.text.contains(str(s["gold"])+" G") and ui.status.text.contains("疲憊 "+str(s["arc"]["stress"])),"Actual source gold/fatigue HUD differs "+where):return false
	deliberate_status_notice=false
	var options:Array=actual["scene"]["options"]
	if not need(options.size()==v["options"].size(),"Native reducer/source choices count differs "+where):return false
	var refused:bool=false
	for i in range(v["options"].size()):
		var b:Button=ui._buttons[i];var opt:Dictionary=b.get_meta("source_option");var e:Dictionary=v["options"][i]
		var caption:String=(str(e["shortcut"])+". " if e["shortcut"]>0 else "")+opt["label"]
		if not need(opt==options[i] and opt["selector"]==e["selector"] and b.text==caption and b.get_meta("shortcut")==e["shortcut"] and opt["label"].sha256_text()==e["labelSha256"] and opt["available"]==e["available"] and str(opt.get("hint","")).sha256_text()==e["hintSha256"] and str(opt.get("warning","")).sha256_text()==e["warningSha256"] and b.disabled==not(opt["available"] and opt["supported"]),"Actual source label/metadata/capability differs "+where+"/"+str(i)):return false
		decisions+=1
		if e["mustBlock"]:
			if not need(b.disabled,"Unproved source mode/field/rewind exposed "+where+"/"+JSON.stringify(opt["selector"])):return false
			explicit_blocks+=1
		if b.disabled and (not refused or e["mustBlock"]):
			var old:String=_journey_digest(ui);var audio_before=ui.audio_session.status()
			if not need(not ui.request_command(opt["selector"]) and _journey_digest(ui)==old and ui.audio_session.effect_activations==audio_before["effectActivations"] and ui.audio_session.physical_activations==audio_before["physicalActivations"],"Actual disabled G3 alternative mutated progress "+where):return false
			disabled_checks+=1;refused=true
		if not selected.is_empty() and opt["selector"]==selected and not need(not b.disabled,"Actual proved source choice disabled "+where):return false
	if mode!="default" and s["arc"].has("fight"):
		# Independently proved narrow optional mode exposes its actual
		# source combat prefix only, not the broad diagnostic reducer.
		if not need(ui._buttons.filter(func(b):return not b.disabled).size()==1,"Narrow optional source battle exposed an unproved alternative "+where):return false
	if v["board"]==null:
		if not need(not ui.hearing_panel.visible,"Stale hearing panel "+where):return false
	else:
		var slots:Array=[]
		for label in ui.proof_slots.get_children():slots.append(label.text.sha256_text())
		var board={"summarySha":ui.hearing_summary.text.sha256_text(),"caseSha":ui.hearing_case.text.sha256_text(),"outlookSha":ui.hearing_outlook.text.sha256_text(),"draftSha":ui.hearing_draft.text.sha256_text(),"slots":slots,"recordSha":ui.hearing_record.text.sha256_text()}
		if not need(ui.hearing_panel.visible and board==v["board"],"Actual original source custody/score/records differ "+where):return false
		boards+=1
	if v["battle"]==null:
		if not need(not ui.battle_panel.visible,"Stale encounter panel "+where):return false
	else:
		var f:Dictionary=s["arc"]["fight"]
		var battle={"playerSha":ui.player_battle.text.sha256_text(),"enemySha":ui.enemy_battle.text.sha256_text(),"life":int(ui.player_meter.value),"full":int(ui.player_meter.max_value),"hp":int(ui.enemy_meter.value),"max":int(ui.enemy_meter.max_value),"logSha":str(f["log"]).sha256_text(),"encounterId":int(f["n"]),"turn":int(f["turn"])}
		if not need(ui.battle_panel.visible and battle==v["battle"],"Actual original source battle resources/log differ "+where):return false
		encounters+=1
	if v["final"]==null:
		if not need(not ui.final_panel.visible,"Premature final fates/outlook "+where):return false
	else:
		var fates:Array=[]
		for label in ui.final_fates.get_children():fates.append(label.text.sha256_text())
		var final={"summarySha":ui.final_summary.text.sha256_text(),"fates":fates,"outlookSha":ui.final_outlook.text.sha256_text()}
		if not need(ui.final_panel.visible and final==v["final"] and ui._buttons.all(func(b):return b.disabled),"Actual source final fates/continuation differs "+where):return false
	return true

func _wax(s:Dictionary)->Dictionary:
	var a:Dictionary=s["arc"]
	return {"checked":bool(a.get("checked",false)),"spot":bool(a.get("spot",false)),"secret":a.get("secret734","none"),"letter":bool(a.get("letter",false)),"letterFrom":a.get("letterFrom"),"letterUse":a.get("letterUse")}
func _refuse_reroll(ui:Control,sel:Dictionary)->bool:
	var old:String=_journey_digest(ui)
	if not need(_g3_button(ui,sel)==null and not ui.request_command(sel) and _journey_digest(ui)==old,"Actual checked source wax reroll exposed or mutated progress"):return false
	no_rerolls+=1
	deliberate_status_notice=true
	return true
func _step(ui:Control,row:Dictionary,where:String)->bool:
	var sel:Dictionary=row["selector"]
	if not _source_view(ui,row["view"],where,sel,"default"):return false
	var b:Button=_g3_button(ui,sel)
	if not need(b!=null and not b.disabled,"Actual original G3 source button unavailable "+where):return false
	var before:String=_journey_digest(ui);var count:int=ui.accepted_journey_snapshot().size();var activation_before=ui.audio_session.status()
	if not row["encodedDraws"].is_empty():ui._rng.seed=int(row["seed"])
	if sel.get("choiceId")=="p3.wax/check":
		b.grab_focus();await _settle();_press(KEY_ENTER);await _settle()
	else:b.pressed.emit();await process_frame
	if not check_activation(ui,activation_before,"choice"):return false
	if row["actualWarning"]:
		var e:Dictionary=row["view"]["options"].filter(func(x):return x["selector"]==sel)[0]
		if not need(ui.confirmation.visible and ui.confirmation.dialog_text.sha256_text()==e["warningSha256"] and _journey_digest(ui)==before,"Actual source warning bypassed or changed "+where):return false
		activation_before=ui.audio_session.status();ui.confirmation.get_cancel_button().pressed.emit();await _settle()
		if not check_activation(ui,activation_before,"back"):return false
		if not need(not ui.confirmation.visible and _journey_digest(ui)==before,"Actual source warning cancellation mutated state "+where):return false
		activation_before=ui.audio_session.status();_g3_button(ui,sel).pressed.emit()
		if not check_activation(ui,activation_before,"choice"):return false
		activation_before=ui.audio_session.status();ui.confirmation.get_ok_button().pressed.emit();await _settle()
		if not need(ui.audio_session.effect_activations==activation_before["effectActivations"] and ui.audio_session.physical_activations==activation_before["physicalActivations"],"Source confirm played unported procedural seal or duplicate foley"):return false
		warnings+=1
	if not need(digest(ui.state_snapshot())==row["afterSha"] and ui.accepted_journey_snapshot().size()==count+1 and ui.accepted_journey_snapshot().back()==ui.journey_saves.command_record(sel,row["encodedDraws"],row["afterSha"]) and not ui._replay_blocked and _wax(ui.state_snapshot())==row["wax"],"Actual original G3 state/recorded draw/wax custody differs "+where+" "+ui.last_error):return false
	actual_draws+=row["encodedDraws"].size();choices+=1
	if sel.get("choiceId")=="p3.wax/check":
		wax_checks+=1
		if not _refuse_reroll(ui,sel):return false
		var a:Dictionary=ui.state_snapshot()["arc"]
		if not a["spot"]:
			failed_checks+=1
			var rain:Button=_g3_button(ui,{"kind":"choice","choiceId":"p3.wax/rain"})
			if not need(a["checked"] and a.get("secret734")=="none" and rain!=null and not rain.disabled,"Actual original failed wax continuation absent or fabricated hint"):return false
			# Save/load the actual failed check BEFORE selecting rain,
			# preserving exact rolled bits and no reroll across reload.
			var failure_digest:String=_journey_digest(ui)
			ui.save_slot.select(1);ui.save_button.pressed.emit();await _settle()
			var path:String=ui.journey_saves.file_path(ui._chapter_engine,2);var sha:String=FileAccess.get_sha256(path)
			if not need(sha.length()==64 and not ui.has_unsaved_progress(),"Actual failed wax active save unavailable"):return false
			var audio_before=ui.audio_session.status();ui.load_button.pressed.emit();await _settle()
			if not restored_audio(ui,audio_before,ui) or not media_need(media_checks.journey(ui),"Actual failed wax restore media"):return false
			if not need(_journey_digest(ui)==failure_digest and FileAccess.get_sha256(path)==sha and not ui.has_unsaved_progress(),"Actual failed wax reload rerolled or changed recorded result"):return false
			if not _refuse_reroll(ui,sel):return false
			wax_reloads+=1
	return true
func _case(c:Dictionary,o:Dictionary)->bool:
	var host:Control=await _load_origin(o)
	if host==null:return false
	var retained:String=_host_digest(host)
	host.begin_journey_button.pressed.emit();await _settle()
	var ui:Control=host.journey_control
	if not need(host.journey_active and ui!=null and ui.is_visible_in_tree() and ui.audio_session==host.audio_session and digest(ui.state_snapshot())==o["entrySha"],"Actual ordinary G2→G3 source handoff refused "+c["id"]) or not media_need(media_checks.journey(ui),"Actual entry source media") or not media_need(media_checks.desktop(ui),"Actual original desktop source controls"):return false
	for i in range(c["steps"].size()):
		if not await _step(ui,c["steps"][i],c["id"]+"/"+str(i)):return false
	if not _source_view(ui,c["tail"]["view"],c["id"]+"/tail",{},"default") or not media_need(media_checks.desktop(ui),"Actual final original desktop"):return false
	var s:Dictionary=ui.state_snapshot();var a:Dictionary=s["arc"]
	if not need(digest(s)==c["tail"]["stateSha"] and a["final"]==c["tail"]["ending"] and s["VenusState"]["venus_consent"]==c["tail"]["consent"] and s["Arc2_WorldSeed"]["eligible"]==c["tail"]["eligible"] and s["Arc2_WorldSeed"]["world_state_tag"]==c["tail"]["tag"],"Actual original source ending/consent/inheritance differs "+c["id"]):return false
	if str(c["id"]).begins_with("failed/"):
		if not need(a.get("letterFrom")=="snow" and a.get("letterUse")=="public" and a.get("secret734")=="none" and a.get("checked") and not a.get("spot"),"Actual failed-wax original snow letter/public custody not retained"):return false
		snow_letters+=1
	var final:String=_journey_digest(ui)
	ui.save_slot.select(0);ui.save_button.pressed.emit();await _settle()
	var file:String=ui.journey_saves.file_path(host.engine,1);var bytes:String=FileAccess.get_sha256(file)
	var failed_file:String=ui.journey_saves.file_path(host.engine,2);var failed_bytes:String=FileAccess.get_sha256(failed_file) if FileAccess.file_exists(failed_file) else ""
	var record=JSON.parse_string(FileAccess.get_file_as_string(file))
	if not need(bytes.length()==64 and record["format"]=="venus-godot-g3-save" and record["replayVersion"]=="g3-recorded-rng-v1" and not record.has("modeId") and not ui.has_unsaved_progress(),"Actual ordinary final save identity differs "+c["id"]):return false
	var audio_before=ui.audio_session.status();ui.load_button.pressed.emit();await _settle()
	if not restored_audio(ui,audio_before,ui) or not media_need(media_checks.journey(ui),"Actual native final restore media"):return false
	if not need(_journey_digest(ui)==final and not ui.has_unsaved_progress() and FileAccess.get_sha256(file)==bytes,"Actual ordinary final reload differs "+c["id"]):return false
	final_reloads+=1
	var old:WeakRef=weakref(ui)
	if not need(ui.return_button.visible,"Actual source final Return unavailable"):return false
	ui.return_button.pressed.emit();await _settle()
	if not need(not host.journey_active and host.journey_control==null and host.visible and old.get_ref()==null and _host_digest(host)==retained and FileAccess.get_sha256(terminal_file)==terminal_bytes and FileAccess.get_sha256(file)==bytes and (failed_bytes.is_empty() or FileAccess.get_sha256(failed_file)==failed_bytes),"Actual ordinary terminal Return lost parent/save bytes "+c["id"]):return false
	if not media_need(media_checks.chapter(host),"Actual retained chapter source media"):return false
	actual_audio_owner_checks+=1;retained_returns+=1
	audio_before=host.audio_session.status();host.resume_journey_slot.select(0);host.resume_journey_button.pressed.emit();await _settle()
	if not restored_audio(host,audio_before,host.journey_control) or not media_need(media_checks.journey(host.journey_control),"Actual retained re-resume original stage/media"):return false
	if not need(host.journey_active and _journey_digest(host.journey_control)==final,"Actual retained parent could not resume same exact source finale"):return false
	await _dispose(host)
	var fresh:Control=await _new_host()
	if fresh==null:return false
	var initial:String=_host_digest(fresh)
	audio_before=fresh.audio_session.status();fresh.resume_journey_slot.select(0);fresh.resume_journey_button.pressed.emit();await _settle()
	if not restored_audio(fresh,audio_before,fresh.journey_control) or not media_need(media_checks.journey(fresh.journey_control),"Actual fresh startup original stage/media"):return false
	if not need(fresh.journey_active and _journey_digest(fresh.journey_control)==final and FileAccess.get_sha256(file)==bytes and FileAccess.get_sha256(terminal_file)==terminal_bytes,"Actual fresh startup did not replay exact ordinary source final"):return false
	ui=fresh.journey_control;old=weakref(ui);ui.return_button.pressed.emit();await _settle()
	if not need(not fresh.journey_active and fresh.visible and old.get_ref()==null and _host_digest(fresh)==initial and FileAccess.get_sha256(file)==bytes and FileAccess.get_sha256(terminal_file)==terminal_bytes and (failed_bytes.is_empty() or FileAccess.get_sha256(failed_file)==failed_bytes),"Actual fresh ordinary final Return altered stored progress or retained source home"):return false
	if not media_need(media_checks.chapter(fresh),"Actual fresh return chapter stage/audio"):return false
	actual_audio_owner_checks+=1;fresh_returns+=1;cases+=1
	await _dispose(fresh)
	print("PASS actual unique-full UI case ",c["id"],": ",c["steps"].size()," journey controls, ",c["tail"]["ending"],", exact ordinary replay/returns")
	return true
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()<17 or args.size()>18:printerr("Need projected/source proof, original UI fixture and current media descriptor pins plus independent original roots, optional case prefix");quit(1);return
	var isolated=OS.get_environment("XDG_DATA_HOME").trim_suffix("/")
	if not need(isolated.is_absolute_path() and ProjectSettings.globalize_path("user://").begins_with(isolated+"/"),"Requires fresh isolated native save directory"):_finish();return
	launch_args=args;source_snapshot=args[0];fixture=JSON.parse_string(FileAccess.get_file_as_string(args[1]))
	projection_pin=bind_projection(args,fixture)
	if not need(fixture.get("format")=="venus-g3-default-only-31-actual-ui-hash-proof" and FileAccess.get_sha256(args[1])=="da9cc422e4ecb5a4ab4bf8fff8ce1954e0476d7e60cbb71dd24e436d2ad38357" and not projection_pin.is_empty(),"Wrong exact original source fixture/projected binding"):_finish();return
	if not media_need(media_checks.open(args[8],args[9],args[10],args[11],args[12],args[13],args[2],fixture["source"]["snapshotSha256"],args[14],args[15],args[16]),"Independent actual source media contract"):_finish();return
	root.size=Vector2i(1000,700)
	var test:Control=await _new_host()
	if test==null:_finish();return
	fixture=test.engine.core.normalized(fixture);var g3=preload("res://runtime/journey/save_replay.gd").new()
	for slot in range(1,4):
		if not need(not FileAccess.file_exists(test.saves.file_path(test.engine,slot)) and not FileAccess.file_exists(g3.file_path(test.engine,slot)),"Existing user slot; isolated test refused"):_finish();return
	await _dispose(test)
	for id in fixture["origins"]:
		var selected:Array=fixture["cases"].filter(func(c):return c["origin"]==id and (args.size()==17 or c["id"].begins_with(args[17])))
		if selected.is_empty():continue
		var o:Dictionary=fixture["origins"][id]
		if not await _actual_origin(o):_finish();return
		for c in selected:
			if not await _case(c,o):_finish();return
	if not need(cases>0 and final_reloads==cases and retained_returns==cases and fresh_returns==cases and failed_checks==wax_reloads and failed_checks==snow_letters and (args.size()==18 or cases==31 and choices==fixture["counts"]["commands"] and actual_draws==fixture["counts"]["draws"] and wax_checks==fixture["counts"]["waxChecks"] and failed_checks==7),"Incomplete actual source unique-full UI route proof"):_finish();return
	_finish()
func _finish()->void:
	if failure.is_empty():
		print("PASS actual projected next default original media: ",cases," complete source routes; ",actual_foley_checks," original one-action checks, ",actual_restore_audio_checks," actual restore no replay foley, ",actual_audio_owner_checks," retained original audio owners")
		print("Original current mounted media evidence "+JSON.stringify(media_checks.summary()))
		print("PASS actual ordinary default-only 31 UI: ",cases," complete genuine paths; ",choices," native G3 controls, ",decisions," exact source labels/gates; ",encounters," actual battle panels, ",boards," original custody panels, ",actual_draws," exact source RNG bits; ",warnings," warning cancels/confirms, ",disabled_checks," atomic source alternatives; ",wax_checks," checks/",failed_checks," actual failed wax, ",no_rerolls," stale no-reroll refusals, ",wax_reloads," failed active native reloads, ",snow_letters," original public snow letters; ",g2_routes," genuine G2 actual saved origins, ",g2_choices," G2 controls+",g2_noops," noops, ",g2_labels," source labels, ",g2_draws," G2 RNG bits, ",proof_links," proof views; ",final_reloads," actual source final reloads, ",retained_returns," retained parent and ",fresh_returns," fresh startup Returns, source G2/G3 bytes preserved")
		quit(0)
	else:printerr("FAIL actual ordinary unique-full UI: "+failure);quit(1)

func read_dict(path:String)->Dictionary:
	var file=FileAccess.open(path,FileAccess.READ)
	if file==null:return {}
	var j=JSON.new()
	if j.parse(file.get_as_text())!=OK or not j.data is Dictionary:return {}
	return j.data
func bind_projection(args:PackedStringArray,fixture:Dictionary)->String:
	if FileAccess.get_sha256(args[2])!=fixture["source"]["snapshotSha256"] or FileAccess.get_sha256(args[3])!=fixture["source"]["gameSha256"]:return ""
	if args[6].length()!=64 or FileAccess.get_sha256(args[5])!=args[6]:return ""
	var p=read_dict(args[0])
	var chain=read_dict(args[5])
	var media=read_dict(args[7])
	var meta:Dictionary=p.get("presentation",{}).get("playerProjection",{})
	if chain.get("format")!="venus-native-candidate-projection" or chain.get("schemaVersion")!=1 or chain.get("classification")!="internal-candidate-only" or chain.get("proofMode")!="source-bytes-verified" or chain.get("allRuntimeAssetsVerified")!=true or chain.get("stageHostEquivalent")!=false or chain.get("dataOnly")!=true:return ""
	if meta.get("schemaVersion")!=1 or meta.get("classification")!="internal-candidate-only":return ""
	for field in ["formalReleaseApproved","externalShareAllowed","nativeExportApproved"]:
		if chain.get(field)!=false or meta.get(field)!=false:return ""
	for field in ["sourceSnapshotSha256","sourceGameSha256","sourceMediaManifestSha256","sourceInputPinsSha256","projectedMediaManifestSha256"]:
		if not chain.get(field) is String or chain.get(field).length()!=64 or chain.get(field)!=meta.get(field):return ""
	if chain.get("sourceSnapshotSha256")!=fixture["source"]["snapshotSha256"] or chain.get("sourceGameSha256")!=fixture["source"]["gameSha256"] or chain.get("sourceMediaManifestSha256")!=FileAccess.get_sha256(args[4]):return ""
	if FileAccess.get_sha256(args[7])!=chain.get("projectedMediaManifestSha256") or p.get("presentation",{}).get("mediaManifest")!=media:return ""
	if not media.get("assets") is Array or media["assets"].size()!=117 or not chain.get("runtimeAssetIds") is Array or chain["runtimeAssetIds"].size()!=117 or not chain.get("verifiedRuntimeAssets") is Array or chain["verifiedRuntimeAssets"].size()!=117:return ""
	var seen:Dictionary={}
	for asset in media["assets"]:
		if not asset is Dictionary or not asset.get("id") is String or asset["id"].is_empty() or seen.has(asset["id"]) or not asset["id"] in chain["runtimeAssetIds"] or not asset.get("usage") in ["runtime-existing","runtime-candidate"]:return ""
		var matched=chain["verifiedRuntimeAssets"].filter(func(x):return x.get("id")==asset["id"])
		if matched.size()!=1 or matched[0].get("path")!=asset.get("path") or matched[0].get("bytes")!=asset.get("bytes") or matched[0].get("sha256")!=(asset.get("sha256") if asset.get("sha256")!=null else asset.get("declaredSha256")) or matched[0].get("usage")!=asset.get("usage"):return ""
		seen[asset["id"]]=true
	var table:Variant=p.get("presentation",{}).get("playerRoadVariants")
	if not table is Dictionary or table.size()!=2 or table.get("schemaVersion")!=1 or not table.get("labels") is Dictionary or table["labels"].size()!=1 or not table["labels"].get("road.variant3") is String:return ""
	if meta.get("projectionRevision")!="road-variant3-v1" or meta.get("roadVariantChoiceIds")!=["road.variant3"] or chain.get("projectionRevision")!=meta.get("projectionRevision") or chain.get("roadVariantChoiceIds")!=meta.get("roadVariantChoiceIds") or chain.get("playerRoadVariantsSha256")!=meta.get("playerRoadVariantsSha256"):return ""
	if JSON.stringify({"schemaVersion":1,"labels":{"road.variant3":table["labels"]["road.variant3"]}},"",false).sha256_text()!=meta.get("playerRoadVariantsSha256"):return ""
	var pin:String=chain.get("projectedSnapshotSha256","")
	if pin.length()!=64 or pin==chain.get("sourceSnapshotSha256") or pin!=FileAccess.get_sha256(args[0]):return ""
	print("PASS exact source-to-projected data pin binding: 117 runtime media, original oracle unchanged; no release approval")
	return pin

