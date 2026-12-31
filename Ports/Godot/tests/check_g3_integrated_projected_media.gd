extends SceneTree
## Uninterrupted actual host controls: chapter-one UI -> replay-validated
## handoff button -> native journey UI. Fixture holds only source IDs/hashes.
const ChapterScene=preload("res://ui/chapter1.tscn")
var visual_oracle:Dictionary={}
var visual_at:int=0
var visual_board:int=0
var visual_combat:int=0
var visual_signatures:Dictionary={}
var source_assets:String=""
var descriptor_path:String=""
var descriptor_pin:String=""
var desktop_stage_checks:int=0
var first_board_checked:bool=false
var failed_branch_mounts:int=0
var fresh_final_mounts:int=0
var terminal_reload_mounts:int=0
var presentation_refusals:int=0
var failure:String=""
var prologue_count:int=0
var prior:int=0
var journey_steps:int=0
var later_steps:int=0
var encounter_turns:int=0
var encounter_views:int=0
var later_views:int=0
var final_views:int=0
const ROUTES={
 "venus-native-chain-parity-g3-middle":["middle",42,0,0],
 "venus-native-chain-parity-g3-late":["salvation",42,31,13],
 "venus-native-chain-parity-g3-negative-sacrifice":["sacrifice",32,31,13],
 "venus-native-chain-parity-g3-mortal":["mortal",24,0,0],
 "venus-native-chain-parity-g3-power":["power",42,32,13],
 "venus-native-chain-parity-g3-possession":["possession",43,32,13],
 "venus-native-chain-parity-g3-fanaticism":["fanaticism",42,32,13],
 "venus-native-chain-parity-g3-pure_love":["pure_love",42,31,13],
 "venus-native-chain-parity-g3-mutual_fall":["mutual_fall",42,31,13],
 "venus-native-chain-parity-g3-godslayer":["godslayer",42,40,21],
 "venus-native-chain-parity-g3-desecration":["desecration",32,32,13]
}
var route_id:String="middle"
var full_late:bool=false
var mortal:bool=false
var expected_pre:int=42
var expected_prior:int=29
var desecration:bool=false
var g2_draws:int=0
var g3_draws:int=0
var failed_wax_checks:int=0
var failed_wax_draws:int=0
var startup_final:int=0
var expected_later:int=0
var expected_encounters:int=0
var final_score:int=0
var final_consent:int=0
var terminal_reloads:int=0
var views:int=0
var refusals:int=0
var warning_checks:int=0
func _initialize()->void:call_deferred("_run")
func check(ok:bool,message:String)->bool:
	if not ok and failure.is_empty():failure=message
	return ok
func digest(v:Variant)->String:return JSON.stringify(v).sha256_text()
func choice(id:String)->Dictionary:return {"kind":"choice","choiceId":id}
func button_for(container:Container,selector:Dictionary)->Button:
	for button in container.get_children():
		if button.get_meta("selector")==selector:return button
	return null
func click(container:Container,selector:Dictionary)->bool:
	var button=button_for(container,selector)
	if button==null or button.disabled:return false
	button.pressed.emit()
	return true
func groups(s:Dictionary,expected:Dictionary,where:String)->bool:
	if not check(s.size()==expected.size(),"Full state groups differ "+where):return false
	for key in expected:
		if not check(s.has(key) and digest(s[key])==expected[key],"Group hash differs "+where+"/"+key):return false
	return true
func journey_button(ui:Control,selector:Dictionary)->Button:
	for button in ui._buttons:
		if button.get_meta("source_option")["selector"]==selector:return button
	return null
func refuse_journey(ui:Control,selector:Dictionary,where:String)->bool:
	var before=digest(ui.state_snapshot())
	if not check(not ui.request_command(selector) and digest(ui.state_snapshot())==before,"Unverified journey option changed actual state "+where):return false
	refusals+=1
	return true
func compare_journey_view(ui:Control,step:Dictionary,where:String,late_phase:bool=false,terminal:bool=false)->bool:
	var view:Dictionary=ui._engine.view(ui.state_snapshot())
	if not check(view.get("ok",false) and ui.is_visible_in_tree(),"Live journey view unavailable "+where):return false
	var scene:Dictionary=view["scene"]
	if not check(ui.title_label.text==scene["title"] and ui.speaker_label.text==scene["speaker"] and ui.body.text==scene["text"] and ui.note.text==scene["note"] and ui._buttons.size()==scene["options"].size(),"Native visible journey text/options differ "+where):return false
	if not verify_live_stage(ui,where):return false
	var proof=scene.duplicate(true)
	if not late_phase:proof.erase("hearing")
	for i in range(scene["options"].size()):
		var row:Dictionary=scene["options"][i]
		var button:Button=ui._buttons[i]
		var native:Dictionary=button.get_meta("source_option")
		var shortcut:int=i+1 if i+1<=9 else 0
		# Original hearing board has stable evidence 1–6, pass=7,
		# submit=8 even if fewer options are currently available.
		if scene.get("node")=="trial":
			var key:String=row["selector"]["choiceId"].split("/")[-1]
			shortcut=7 if key=="pass" else 8 if key=="submit" else 0
			for n in range(scene["hearing"]["slots"].size()):
				var slot:Dictionary=scene["hearing"]["slots"][n]
				if slot["held"] and key=="proof_"+slot["id"]:shortcut=n+1
		var label=(str(shortcut)+". " if shortcut>0 else "")+row["label"]
		if not check(button.get_meta("shortcut")==shortcut and native["selector"]==row["selector"] and button.text==label and native["label"]==row["label"] and native["available"]==row["available"] and native["supported"]==row["supported"] and button.disabled==not (native["available"] and native["supported"]),"Actual journey option differs "+where):return false
		for field in ["hint","warning"]:
			if not check(native.get(field,"")==row.get(field,"") and (str(row.get(field,"")).is_empty() or button.tooltip_text.contains(str(row[field]))),"Source hint/warning presentation differs "+where):return false
		if button.disabled and not refuse_journey(ui,native["selector"],"disabled "+where):return false
		proof["options"][i].erase("supported")
		proof["options"][i].erase("reason")
	if step["viewSha"]!=null and not check(digest(proof)==step["viewSha"],"Actual source journey view hash differs "+where):return false
	if not late_phase:
		views+=1
	elif terminal:
		final_views+=1
		var terminal_state:Dictionary=ui.state_snapshot()
		var score:int=int(terminal_state["arc"]["score"])
		var signed:String="+"+str(score) if score>0 else str(score).replace("-","−")
		var consent:int=int(terminal_state["VenusState"]["venus_consent"])
		var score_visible:bool=ui.final_summary.text.contains("公審未開始") and ui.final_summary.text.contains(signed) if mortal else ui.final_summary.text.contains("公信力 "+signed)
		if not check(ui.final_panel.visible and score_visible and ui.final_summary.text.contains(str(consent)+"／6") and ui.final_fates.get_child_count()==5 and (scene["outlook"].is_empty() or ui.final_outlook.text.contains(scene["outlook"])),"Actual final fate/outlook/consent panel missing"):return false
		if terminal_state["Arc2_WorldSeed"]["eligible"]:
			if not check(ui.final_outlook.visible and ui.final_outlook.text.contains("具備延續資格"),"Eligible source inheritance not displayed"):return false
		else:
			if not check(ui.boundary.text.contains("不具備下一部延續資格") and (not scene["outlook"].is_empty() or (not ui.final_outlook.visible and ui.final_outlook.text.is_empty())),"Ineligible final displayed invented continuation"):return false
		for code in scene["after"]:
			var found:bool=false
			for label in ui.final_fates.get_children():
				if label.text.ends_with(scene["after"][code]):found=true
			if not check(found,"Source fate did not appear in final native panel "+code):return false
	elif ui.state_snapshot()["arc"].get("fight") is Dictionary:
		encounter_views+=1
		var b:Dictionary=ui.state_snapshot()["arc"]["fight"]
		if not check(ui.battle_panel.visible and ui.player_meter.max_value==b["full"] and ui.player_meter.value==b["life"] and ui.enemy_meter.max_value==b["max"] and ui.enemy_meter.value==b["hp"],"Actual encounter resource bars differ "+where):return false
		if not check(ui.player_battle.text.contains(str(b["life"])+" / "+str(b["full"])) and ui.player_battle.text.contains("資源 "+str(b["energy"])+" / "+("5" if b.get("fear",0) else "6")) and ui.player_battle.text.contains("奧義 "+str(b["will"])+"%") and ui.player_battle.text.contains("包紮 "+str(b["meds"])) and ui.enemy_battle.text.contains(str(b["hp"])+" / "+str(b["max"])) and ui.enemy_battle.text.contains("破勢 "+str(b["poise"])+" / "+str(b["cap"])),"Actual encounter values differ "+where):return false
		if b["n"]==8 and not check(ui.enemy_battle.text.contains("盾 "+str(b["shield"])) and ui.enemy_battle.text.contains("柱 "+str(b["runes"])),"Actual Giant shield/runes missing"):return false
		if not check(str(b["log"]).is_empty() or ui.body.text.contains(b["log"]),"Actual combat log absent"):return false
	else:
		later_views+=1
		if not check(not ui.battle_panel.visible,"Stale battle panel visible outside encounter"):return false
	return true
func actual_failed_wax(original:Control,chapter:Control,fixture:Dictionary,snapshot:String,identity:String)->bool:
	# Separate QA branch from an actual saved accepted prefix, never a
	# prepared source state or hidden production reroll.
	var p:Dictionary=fixture["failedWax"]
	var pristine:String=digest(original.state_snapshot())
	var pristine_log=original.accepted_journey_snapshot()
	if not check(pristine==p["initialSha"],"Actual failed-wax source context differs"):return false
	original.save_slot.select(1)
	original.save_button.pressed.emit()
	if not check(original.status.text.contains("已儲存旅程"),"Actual pre-wax checkpoint refused"):return false
	original.hide()
	original.set_process_input(false)
	var branch_host=ChapterScene.instantiate()
	root.add_child(branch_host)
	if not check(branch_host.configure(snapshot,identity) and branch_host.configure_projected_media(descriptor_path,descriptor_pin),"Separate failure host source/media refused"):return false
	branch_host.resume_journey_slot.select(1)
	branch_host.resume_journey_button.pressed.emit()
	if not check(branch_host.journey_active and branch_host.journey_control.is_visible_in_tree(),"Actual checkpoint startup resume failed"):return false
	var branch:Control=branch_host.journey_control
	if not check(verify_actual_stage(branch,visual_oracle["frames"][visual_at-1],"failed-wax pristine startup"),"Actual failed branch startup image absent"):return false
	failed_branch_mounts+=1
	if not check(digest(branch.state_snapshot())==pristine and branch.accepted_journey_snapshot()==pristine_log,"Pristine actual replay changed"):return false
	var sampled:Array=[]
	for seed_value in range(1,10000):
		var probe=RandomNumberGenerator.new();probe.seed=seed_value
		var a:float=minf(probe.randf(),1.0-0.0000000000000001)
		var b:float=minf(probe.randf(),1.0-0.0000000000000001)
		if floori(a*6.0)==0 and floori(b*6.0)==0:
			sampled=[branch.journey_saves.encode_draw(a),branch.journey_saves.encode_draw(b)]
			branch._rng.seed=seed_value
			break
	if not check(sampled.size()==2,"Actual failing test dice unavailable"):return false
	var button=journey_button(branch,p["selector"])
	if not check(button!=null and not button.disabled,"Actual failure source check unavailable"):return false
	button.pressed.emit()
	await process_frame
	var failed:Dictionary=branch.state_snapshot()
	if not groups(failed,p["afterGroups"],"actual failed wax check") or not check(digest(failed)==p["afterSha"] and failed["arc"]["checked"] and not failed["arc"]["spot"],"Native failed source check differed"):return false
	var record:Dictionary=branch.accepted_journey_snapshot().back()
	if not check(record["draws"]==sampled and record["rngCalls"]==2 and record["stateSha256"]==p["afterSha"],"Actual failed draw record differs"):return false
	var view:Dictionary=branch._engine.view(failed)
	if not check(view.get("ok",false),"Actual failed source view unavailable"):return false
	var scene:Dictionary=view["scene"].duplicate(true)
	if not check(branch.title_label.text==scene["title"] and branch.speaker_label.text==scene["speaker"] and branch.body.text==scene["text"],"Failed native scene differs"):return false
	for row in scene["options"]:
		row.erase("supported");row.erase("reason")
	if not check(digest(scene)==p["viewSha"],"Actual failed source view hash differs"):return false
	if not check(visual_oracle.get("probes",[]).size()==1 and verify_actual_stage(branch,visual_oracle["probes"][0],"actual failed wax"),"Actual failed source media differs"):return false
	failed_branch_mounts+=1
	var failed_sha=digest(failed);var failed_log=branch.accepted_journey_snapshot()
	if not check(not branch.request_command(p["selector"]) and digest(branch.state_snapshot())==failed_sha and branch.accepted_journey_snapshot()==failed_log,"Failed wax reroll allowed"):return false
	branch.save_slot.select(2);branch.save_button.pressed.emit()
	if not check(branch.status.text.contains("已儲存旅程"),"Failed source branch could not be saved"):return false
	branch.load_button.pressed.emit()
	if not check(digest(branch.state_snapshot())==failed_sha and branch.accepted_journey_snapshot()==failed_log and not branch.request_command(p["selector"]),"Failed wax did not restore without reroll"):return false
	if not check(verify_actual_stage(branch,visual_oracle["probes"][0],"actual failed wax reload"),"Failed wax reload image differs"):return false
	failed_branch_mounts+=1
	failed_wax_checks+=1;failed_wax_draws+=2
	branch_host.queue_free()
	await process_frame
	await process_frame
	original.show();original.set_process_input(true)
	return check(digest(original.state_snapshot())==pristine and original.accepted_journey_snapshot()==pristine_log and not chapter.is_visible_in_tree(),"Separate actual failure branch mutated main native route")
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=12:printerr("Need projected data+source binding, independent visual oracle, reviewed descriptor path/SHA and original asset root");quit(1);return
	root.size=Vector2i(1000,700)
	var test_data=OS.get_environment("XDG_DATA_HOME").trim_suffix("/")
	if not check(test_data.is_absolute_path() and ProjectSettings.globalize_path("user://").begins_with(test_data+"/"),"Requires fresh isolated XDG_DATA_HOME"):_finish();return
	var file=FileAccess.open(args[1],FileAccess.READ)
	if file==null:printerr("Missing genuine chain fixture");quit(1);return
	var fixture:Dictionary=JSON.parse_string(file.get_as_text())
	visual_oracle=read_dict(args[8]);source_assets=args[11];descriptor_path=args[9];descriptor_pin=args[10]
	if not check(visual_oracle.get("format")=="venus-g3-source-visual-route" and visual_oracle.get("routeSha256")==FileAccess.get_sha256(args[1]) and visual_oracle.get("source")==fixture["source"],"Original visual oracle differs"):_finish();return
	if not check(ROUTES.has(fixture.get("format")) and fixture.get("schemaVersion")==1,"Wrong chain fixture"):_finish();return
	var scope:Array=ROUTES[fixture["format"]]
	route_id=scope[0];expected_pre=scope[1];expected_later=scope[2];expected_encounters=scope[3]
	desecration=route_id=="desecration";expected_prior=22 if desecration else 29
	if desecration and not check(fixture.get("nativeSampleProof",{}).get("merchantSeed")==6 and fixture.get("nativeSampleProof",{}).get("waxSeed")==116,"Tenth actual UI requires source RNG hex oracle generated from actual native seeds"):_finish();return
	mortal=route_id=="mortal";full_late=expected_later>0
	if not check(fixture["previous"].size()==expected_prior and fixture["steps"].size()==expected_pre and fixture["source"].get("snapshotSha256") is String and (not full_late or fixture["later"].size()==expected_later),"Wrong reviewed chain coverage"):_finish();return
	var ui=ChapterScene.instantiate()
	root.add_child(ui)
	var projected_pin=bind_projection(args,fixture)
	if not check(not projected_pin.is_empty() and ui.configure(args[0],projected_pin),"Actual chapter-one host projected source refused"):_finish();return
	fixture=ui.engine.core.normalized(fixture)
	visual_oracle=ui.engine.core.normalized(visual_oracle)
	var before_media=digest(ui.state)
	if not check(not ui.configure_projected_media(descriptor_path,"0".repeat(64)) and digest(ui.state)==before_media,"Wrong product media pin accepted or state changed"):_finish();return
	presentation_refusals+=1
	var source_host=ChapterScene.instantiate()
	root.add_child(source_host)
	if not check(source_host.configure(args[2],fixture["source"]["snapshotSha256"]) and not source_host.configure_projected_media(descriptor_path,descriptor_pin),"Raw author snapshot entered product media path"):_finish();return
	root.remove_child(source_host);source_host.queue_free()
	presentation_refusals+=1
	if not check(ui.configure_projected_media(descriptor_path,descriptor_pin) and digest(ui.state)==before_media,"Actual product chapter media binding refused"):_finish();return
	for i in range(1,4):
		if not check(not FileAccess.file_exists(ui.saves.file_path(ui.engine,i)),"Existing user file; test refused"):_finish();return
	var start_hash=digest(ui.state)
	if not check(not ui.begin_journey_button.visible and not ui.begin_journey() and digest(ui.state)==start_hash and ui.is_visible_in_tree(),"Premature live handoff accepted"):_finish();return
	refusals+=1
	for id in fixture["prologue"]:
		if not check(click(ui.options,choice(id)),"Actual prologue button unavailable "+id):_finish();return
		prologue_count+=1
	if not groups(ui.state,fixture["guildGroups"],"native prologue→guild"):_finish();return
	for step in fixture["previous"]:
		var sel:Dictionary=step["selector"]
		var count:int=ui.accepted_commands.size()
		var encoded:Array=[]
		if desecration and sel.get("choiceId")=="merchant.02":
			# Reproducible actual native samples, not injected source state.
			ui.runtime_rng.seed=6
			encoded=step["rngHex"].duplicate()
		if not check(click(ui.locations if sel["kind"]=="visit" else ui.options,sel),"Actual chapter-one button unavailable "+JSON.stringify(sel)):_finish();return
		if not groups(ui.state,step["afterGroups"],"chapter one "+JSON.stringify(sel)) or not check(digest(ui.state)==step["afterSha"] and not ui.replay_blocked and ui.accepted_commands.size()==count+1,"Actual chapter-one fingerprint/log differs"):_finish();return
		var recorded:Dictionary=ui.accepted_commands.back()
		if ui.saves.contract_for_commands(ui.accepted_commands)==ui.saves.RECORDED_REPLAY_VERSION:
			if not check(recorded==ui.saves.command_record(sel,encoded,step["afterSha"]) and recorded["rngCalls"]==step["n"],"Exact G2 sampled draw and recorded step differ"):_finish();return
			g2_draws+=recorded["rngCalls"]
		else:
			if not check(recorded==sel and step["n"]==0,"Legacy G2 deterministic selector differs"):_finish();return
		prior+=1
		if ui.state["node"]!="end" and not check(not ui.begin_journey_button.visible and not ui.engine.eligible_for_arc(ui.state),"Premature visible continuation"):_finish();return
	var terminal_hash=digest(ui.state)
	var terminal_log=ui.accepted_commands.duplicate(true)
	if not check(ui.state["node"]=="end" and ui.engine.eligible_for_arc(ui.state) and terminal_hash==fixture["terminal"]["sha"] and ui.begin_journey_button.visible and not ui.begin_journey_button.disabled,"Genuine end CTA unavailable"):_finish();return
	# Fault injection to prove the live CTA cannot accept a coherent end
	# dictionary with a missing accepted path. It must leave G2 visible.
	ui.accepted_commands=[]
	ui.begin_journey_button.pressed.emit()
	if not check(not ui.journey_active and ui.journey_control==null and ui.is_visible_in_tree() and digest(ui.state)==terminal_hash,"Invalid handoff hid/mutated chapter one"):_finish();return
	refusals+=1
	ui.accepted_commands=terminal_log
	# Explicit save of actual G2 terminal; G3 itself has no save and must
	# not rewrite this independently verified G2 file.
	ui.save_slot.select(0)
	ui.save_button.pressed.emit()
	var save_path:String=ui.saves.file_path(ui.engine,1)
	var save_hash=FileAccess.get_sha256(save_path)
	if not check(save_hash.length()==64 and ui.status.text.contains("已儲存"),"Actual terminal save failed"):_finish();return
	if desecration:
		var record:Dictionary=JSON.parse_string(FileAccess.get_file_as_string(save_path))
		if not check(record["replayVersion"]==ui.saves.RECORDED_REPLAY_VERSION and g2_draws==2 and ui.engine.core.normalized(record["commands"])==terminal_log,"Actual G2 v2 record missing exact sampled path"):_finish();return
		if not check(ui.restart(),"Restart before v2 terminal reload failed"):_finish();return
		ui.load_button.pressed.emit()
		if not check(digest(ui.state)==terminal_hash and ui.accepted_commands==terminal_log and not ui.replay_blocked and ui.engine.eligible_for_arc(ui.state) and not ui.begin_journey_button.disabled,"Actual v2 terminal reload differs"):_finish();return
	ui.begin_journey_button.pressed.emit()
	if not check(ui.journey_active and is_instance_valid(ui.journey_control) and not ui.is_visible_in_tree() and not ui.is_processing_input() and ui.journey_control.is_visible_in_tree() and ui.journey_control.get_parent()==ui.get_parent(),"Actual replay-gated sibling handoff failed: "+ui.status.text):_finish();return
	var journey:Control=ui.journey_control
	await process_frame
	await process_frame
	if not groups(journey.state_snapshot(),fixture["entry"]["afterGroups"],"native beginArc actual handoff") or not check(digest(journey.state_snapshot())==fixture["entry"]["afterSha"] and digest(ui.state)==terminal_hash and FileAccess.get_sha256(save_path)==save_hash,"Actual beginArc or G2 terminal changed"):_finish();return
	# Hidden chapter-one controls cannot receive a stray input, restart,
	# resave/load or spawn a second continuation.
	var start_journey_hash=digest(journey.state_snapshot())
	if not check(not ui.command(choice("lastDream.04")) and not ui.restart() and not ui.load_game() and not ui.save_game() and not ui.begin_journey() and digest(ui.state)==terminal_hash and digest(journey.state_snapshot())==start_journey_hash,"Hidden chapter one changed progress"):_finish();return
	refusals+=5
	for step in fixture["steps"]:
		var sel:Dictionary=step["selector"]
		var at:String=sel["choiceId"]
		if not compare_journey_view(journey,step,at) or not refuse_journey(journey,choice("p3.fake/command"),at):_finish();return
		if visual_at==1 or (journey.projected_stage.frame_metadata().get("hearingBoard",false) and not first_board_checked):
			if not await desktop_media_layout(journey):_finish();return
			if journey.projected_stage.frame_metadata().get("hearingBoard",false):first_board_checked=true
		var button=journey_button(journey,sel)
		var before=digest(journey.state_snapshot())
		var count:int=journey.accepted_journey_snapshot().size()
		if not check(button!=null and not button.disabled,"Actual journey button unavailable "+at):_finish();return
		var warning:String=button.get_meta("source_option").get("warning","")
		button.pressed.emit()
		if not warning.is_empty():
			if not check(journey.confirmation.visible and journey.confirmation.dialog_text==warning and digest(journey.state_snapshot())==before,"Source warning not honored "+at):_finish();return
			journey.confirmation.get_cancel_button().pressed.emit()
			await process_frame
			if not check(not journey.confirmation.visible and digest(journey.state_snapshot())==before,"Canceled warning advanced journey"):_finish();return
			button.pressed.emit()
			if not check(journey.confirmation.visible,"Second warning absent"):_finish();return
			journey.confirmation.get_ok_button().pressed.emit()
			warning_checks+=1
		await process_frame
		var state:Dictionary=journey.state_snapshot()
		if not groups(state,step["afterGroups"],"actual journey "+at) or not check(digest(state)==step["afterSha"],"Actual journey state hash differs "+at+" error="+journey.last_error):_finish();return
		var log:Array=journey.accepted_journey_snapshot()
		if not check(not journey._replay_blocked and log.size()==count+1 and log.back()["stateSha256"]==step["afterSha"] and log.back()["rngCalls"]==step["n"],"Actual accepted journey log differs "+at):_finish();return
		journey_steps+=1
	var final:Dictionary=journey.state_snapshot()
	if not mortal:
		var end:Dictionary=fixture["verdict"] if full_late else fixture["endpoint"]
		if not check(final["arc"]["part"]==end["part"] and final["arc"]["id"]==end["id"] and final["arc"]["score"]==end["score"] and final["arc"]["flipped"]==end["flipped"] and final["arc"]["proofSources"]==end["proofSources"],"Actual native hearing verdict differs"):_finish();return
		# The late stage deliberately expands only the actual proven squad
		# encounter entrance. Keep all pre-verdict hashes unchanged, and
		# verify the new exact source gate without executing a later step.
		var current:Dictionary=journey._engine.view(final)
		if not check(current.get("ok",false),"Verified breakout view unavailable"):_finish();return
		var enabled:Array=[]
		for row in current["scene"]["options"]:
			if row["available"] and row["supported"]:enabled.append(row["selector"])
		var squad=journey_button(journey,choice("p3.breakout/squad"))
		if not check(enabled==[choice("p3.breakout/squad")] and squad!=null and not squad.disabled,"Verified breakout source gate differs") or not refuse_journey(journey,choice("p3.breakout/unproved"),"unverified breakout alternative"):_finish();return
	if full_late:
		for step in fixture["later"]:
			var selector:Dictionary=step["selector"]
			var where:String=selector.get("choiceId","encounter "+str(selector.get("encounterId"))+"/"+str(selector.get("turn"))+"/"+str(selector.get("key")))
			if not compare_journey_view(journey,step,where,true) or not refuse_journey(journey,choice("p4.fake/command"),where):_finish();return
			if desecration and selector.get("choiceId")=="p3.wax/check":
				if not await actual_failed_wax(journey,ui,fixture,args[0],projected_pin):_finish();return
				journey._rng.seed=116
			var button=journey_button(journey,selector)
			var before=digest(journey.state_snapshot())
			var count:int=journey.accepted_journey_snapshot().size()
			if not check(button!=null and not button.disabled,"Actual later source button unavailable "+where):_finish();return
			var warning:String=button.get_meta("source_option").get("warning","")
			button.pressed.emit()
			if not warning.is_empty():
				if not check(journey.confirmation.visible and journey.confirmation.dialog_text==warning and digest(journey.state_snapshot())==before,"Actual later source warning ignored "+where):_finish();return
				journey.confirmation.get_cancel_button().pressed.emit()
				await process_frame
				if not check(not journey.confirmation.visible and digest(journey.state_snapshot())==before,"Canceled later warning changed state"):_finish();return
				button.pressed.emit()
				journey.confirmation.get_ok_button().pressed.emit()
				warning_checks+=1
			await process_frame
			var new_state:Dictionary=journey.state_snapshot()
			if not groups(new_state,step["afterGroups"],"actual later "+where) or not check(digest(new_state)==step["afterSha"],"Actual later full-state fingerprint differs "+where+" error="+journey.last_error):_finish();return
			var log:Array=journey.accepted_journey_snapshot()
			if not check(not journey._replay_blocked and log.size()==count+1 and log.back()["stateSha256"]==step["afterSha"] and log.back()["rngCalls"]==step["rngCalls"],"Actual later accepted log differs "+where):_finish();return
			if desecration:
				var sampled:Array=step["rngHex"]
				if not check(log.back()["draws"]==sampled,"Exact native sampled source RNG hex differs "+where):_finish();return
				g3_draws+=log.back()["rngCalls"]
			later_steps+=1
			if selector["kind"]=="encounter-key":encounter_turns+=1
	if full_late or mortal:
		final=journey.state_snapshot()
		var endpoint:Dictionary=fixture["endpoint"]
		if not check(final["arc"]["final"]==endpoint["id"] and final["Arc1_Meta"]["ending_id"]==endpoint["ending"] and final["Arc2_WorldSeed"]["eligible"]==endpoint["eligible"] and final["Arc2_WorldSeed"]["world_state_tag"]==endpoint["tag"] and final["arc"]["score"]==endpoint["score"] and final["VenusState"]["venus_consent"]==endpoint["consent"] and (not mortal or final["arc"]["part"]==endpoint["part"]),"Actual final source inheritance or verdict differs"):_finish();return
		if not compare_journey_view(journey,{"viewSha":fixture["finalViewSha"]},"actual final source view",true,true) or not check(journey.boundary.visible and journey._buttons.all(func(b):return b.disabled),"Unverified rewind or next route enabled"):_finish();return
		if not await desktop_media_layout(journey):_finish();return
		final_score=int(endpoint["score"]);final_consent=int(endpoint["consent"])
		# Actual durable save/readback for every reviewed source final,
		# including contextual G2 origins and encounter-key turn stamps.
		var final_sha:String=digest(final)
		var log:Array=journey.accepted_journey_snapshot()
		journey.save_slot.select(0)
		journey.save_button.pressed.emit()
		if not check(journey.status.text.contains("已儲存旅程"),"Actual final G3 save refused: "+journey.last_error):_finish();return
		var g3_path:String=journey.journey_saves.file_path(ui.engine,1)
		var g3_hash:String=FileAccess.get_sha256(g3_path)
		journey.load_button.pressed.emit()
		if not check(g3_hash.length()==64 and FileAccess.get_sha256(g3_path)==g3_hash and digest(journey.state_snapshot())==final_sha and journey.accepted_journey_snapshot()==log and journey.final_panel.visible and not journey._replay_blocked,"Exact final G3 save/reload failed: "+journey.last_error):_finish();return
		if not check(verify_actual_stage(journey,visual_oracle["frames"].back(),"terminal active reload"),"Actual terminal reload did not restore integrated original media"):_finish();return
		terminal_reload_mounts+=1
		terminal_reloads+=1
		if desecration:
			var record:Dictionary=JSON.parse_string(FileAccess.get_file_as_string(g3_path))
			if not check(record["g2ReplayVersion"]==ui.saves.RECORDED_REPLAY_VERSION and record["g2TerminalSha256"]==terminal_hash and ui.engine.core.normalized(record["g2Commands"])==terminal_log and g2_draws==2 and g3_draws==2,"G3 file lacks exact G2/G3 recorded RNG identities"):_finish();return
			var fresh=ChapterScene.instantiate();root.add_child(fresh)
			if not check(fresh.configure(args[0],projected_pin) and fresh.configure_projected_media(descriptor_path,descriptor_pin),"Fresh actual tenth resume source/media rejected"):_finish();return
			var fresh_state=digest(fresh.state)
			fresh.resume_journey_slot.select(0)
			fresh.resume_journey_button.pressed.emit()
			if not check(fresh.journey_active and digest(fresh.state)==fresh_state and digest(fresh.journey_control.state_snapshot())==final_sha and fresh.journey_control.accepted_journey_snapshot()==log and fresh.journey_control.final_panel.visible and FileAccess.get_sha256(g3_path)==g3_hash,"Fresh startup did not replay actual v2 G2+G3 draws/final"):_finish();return
			if not check(verify_actual_stage(fresh.journey_control,visual_oracle["frames"].back(),"tenth fresh startup final"),"Actual fresh tenth startup image differs"):_finish();return
			fresh_final_mounts+=1
			startup_final+=1
			fresh.queue_free()
			await process_frame
	if not check(digest(ui.state)==terminal_hash and FileAccess.get_sha256(save_path)==save_hash and ui.accepted_commands==terminal_log,"G3 altered original G2 terminal save or accepted path"):_finish();return
	if not check(visual_at==visual_oracle["frames"].size() and visual_signatures.size()==visual_oracle["assets"].size() and terminal_reload_mounts==1 and desktop_stage_checks==(2 if mortal else 3) and (not desecration or failed_branch_mounts==3 and fresh_final_mounts==1),"Integrated stage route/layout coverage differs"):_finish();return
	if not await test_live_refusals(journey):_finish();return
	print("PASS actual configured integrated projected G3 media ",visual_oracle["ending"],": ",visual_at," mounted route frames, ",visual_signatures.size()," exact original raw PNG signatures, ",visual_board," portrait-only hearing, ",visual_combat," encounter frames, ",terminal_reload_mounts," terminal reload mount, ",failed_branch_mounts," failed-branch mounts, ",fresh_final_mounts," fresh final mounts, ",desktop_stage_checks," 1000x700 desktop stage/control/focus checks, ",presentation_refusals," media refusals/text preserved")
	print("Stage asset signatures ",JSON.stringify(visual_signatures))
	_finish()
func _finish()->void:
	if failure.is_empty() and prologue_count==9 and prior==expected_prior and journey_steps==expected_pre and views==expected_pre and refusals>=30 and (not full_late or (later_steps==expected_later and encounter_turns==expected_encounters and encounter_views==expected_encounters and later_views==expected_later-expected_encounters and final_views==1 and terminal_reloads==1)) and (not mortal or (later_steps==0 and encounter_turns==0 and final_views==1 and terminal_reloads==1)) and (not desecration or (g2_draws==2 and g3_draws==2 and failed_wax_checks==1 and failed_wax_draws==2 and startup_final==1)):
		if full_late or mortal:
			var ending:String=route_id.capitalize()
			var trust:String="+"+str(final_score) if final_score>0 else str(final_score).replace("-","−")
			print("PASS native live G1→G2→G3 ",ending,": ",prologue_count," actual prologue choices, ",prior," chapter-one + ",journey_steps+later_steps," journey choices (",encounter_turns," encounter turns), ",views,(" journey" if mortal else " pre-verdict")," + ",later_views," later + ",final_views," final source views, ",encounter_views," actual combat resource panels, ",refusals," atomic refusals, ",warning_checks," warning confirmations; ",("initial " if mortal else ""),trust," trust, ",final_consent," consent, source ",ending," fates/inheritance; ",terminal_reloads," exact G3 terminal save/reload, G2 save untouched",("; "+str(g2_draws)+" G2 + "+str(g3_draws)+" G3 sampled RNG draws, "+str(failed_wax_checks)+" separate failed-wax no-reroll replay ("+str(failed_wax_draws)+" draws), "+str(startup_final)+" fresh startup final resume" if desecration else ""))
		else:
			print("PASS native live G1→G2→G3 host: ",prologue_count," actual prologue choices, ",prior," chapter-one and ",journey_steps," journey choices, ",views," source view hashes, ",refusals," atomic refusals, ",warning_checks," warning confirmations; actual beginArc, +6 sourced hearing verdict, verified breakout entrance only, original G2 save untouched")
		quit(0)
	else:
		printerr("FAIL native live chain: "+failure+" counts="+str([prologue_count,prior,journey_steps,later_steps,views,later_views,final_views,encounter_turns,encounter_views,refusals,warning_checks,g2_draws,g3_draws,failed_wax_checks,failed_wax_draws,startup_final]))
		quit(1)

## Test-only binding, never an alternate runtime or package approval.
## Source oracle bytes remain unchanged; distinct actual sanitized bytes are
## identified by the strict exporter sidecar, fresh media and source pins.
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

func bytes_sha(data:PackedByteArray)->String:
	var ctx=HashingContext.new()
	if ctx.start(HashingContext.HASH_SHA256)!=OK or ctx.update(data)!=OK:return ""
	return ctx.finish().hex_encode()
func image_sig(image:Image)->Dictionary:
	if image==null or image.is_empty():return {}
	image.convert(Image.FORMAT_RGBA8)
	return {"width":image.get_width(),"height":image.get_height(),"rgbaSha256":bytes_sha(image.get_data())}

func verify_actual_stage(ui:Control,row:Dictionary,where:String)->bool:
	var stage:Control=ui.projected_stage
	var metadata:Dictionary=ui.projected_media_metadata()
	if not check(metadata["requested"] and metadata["configured"] and metadata["frame"]==row and stage.is_visible_in_tree() and stage._stage.is_inside_tree() and not ui.projected_stage_notice.visible,"Integrated actual stage metadata/tree differs "+where+" "+metadata.get("error","")):return false
	if not check(row["stateSha256"]==digest(ui.state_snapshot()),"Integrated stage stale visual state "+where):return false
	if row["hearingBoard"]:
		if not check(stage.get_parent()==ui.projected_hearing_slot and ui.projected_hearing_slot.visible and not ui.projected_stage_slot.visible and ui.hearing_panel.visible,"Hearing portrait not in actual board slot "+where):return false
	else:
		if not check(stage.get_parent()==ui.projected_stage_slot and ui.projected_stage_slot.visible and not ui.projected_hearing_slot.visible,"Ordinary original stage not in actual scroll slot "+where):return false
	var ids:Array=[]
	for pair in [["Background","backgroundId"],["Portrait","portraitId"]]:
		var id:String=row[pair[1]]
		var rect=stage._stage.get_node_or_null(NodePath(pair[0]))
		if id.is_empty():
			if not check(rect==null,"Unexpected original stage fallback "+where):return false
			continue
		if not check(rect is TextureRect and rect.texture!=null and rect.get_meta("original_media_id")==id and rect.mouse_filter==Control.MOUSE_FILTER_IGNORE and rect.focus_mode==Control.FOCUS_NONE,"Original integrated texture/control differs "+id):return false
		ids.append(id)
		var item:Dictionary=visual_oracle["assets"][id]
		var exact=FileAccess.get_file_as_bytes(source_assets.path_join(item["path"]))
		if not check(bytes_sha(exact)==item["sha256"] and exact.size()==int(item["bytes"]) and FileAccess.get_file_as_bytes("res://data/media/"+id+".png.bin")==exact,"Original raw media bytes differ "+id):return false
		var reference=Image.new()
		if not check(reference.load_png_from_buffer(exact)==OK,"Independent source decode failed "+id):return false
		var expected=image_sig(reference);var actual=image_sig(rect.texture.get_image())
		if not check(not actual.is_empty() and actual==expected,"Actual integrated mounted readback differs "+id):return false
		actual["sourceSha256"]=item["sha256"]
		if visual_signatures.has(id) and not check(visual_signatures[id]==actual,"Decoded signature changed "+id):return false
		visual_signatures[id]=actual
	if not check(stage._stage.get_child_count()==ids.size() and stage.mouse_filter==Control.MOUSE_FILTER_IGNORE and stage.focus_mode==Control.FOCUS_NONE,"Unexpected integrated stage node or focus target"):return false
	return true

func verify_live_stage(ui:Control,where:String)->bool:
	if not check(visual_at<visual_oracle["frames"].size(),"Unexpected extra integrated stage frame "+where):return false
	var row:Dictionary=visual_oracle["frames"][visual_at]
	if not verify_actual_stage(ui,row,where):return false
	if row["hearingBoard"]:visual_board+=1
	if row["encounterId"]!=null:visual_combat+=1
	visual_at+=1
	return true

func desktop_media_layout(ui:Control)->bool:
	await process_frame
	await process_frame
	if not check(root.size==Vector2i(1000,700) and ui.scroll.size.y>=450,"Not usable 1000x700 native desktop >=450px reading viewport"):return false
	var stage:Control=ui.projected_stage
	var frame:Dictionary=stage.frame_metadata()
	var rect:Rect2=stage.get_global_rect()
	if not check(rect.size.x>0 and rect.size.y>0 and not rect.intersects(ui.title_label.get_global_rect()) and not rect.intersects(ui.body.get_global_rect()) and not rect.intersects(ui.speaker_label.get_global_rect()),"Integrated visual overlaps source title/speaker/body"):return false
	if frame["hearingBoard"] and not check(not rect.intersects(ui.hearing_summary.get_global_rect()),"Portrait overlaps actual hearing text"):return false
	var viewport=Rect2(Vector2.ZERO,Vector2(root.size))
	for b in [ui.save_slot,ui.save_button,ui.load_button,ui.journal_button,ui.recap_button,ui.font_picker]:
		if not check(b.is_visible_in_tree() and b.get_global_rect().position.y>=-2 and b.get_global_rect().end.y<=viewport.end.y+2,"Actual G3 save/load control obscured"):return false
	var before=digest(ui.state_snapshot())
	var old=ui.get_viewport().gui_get_focus_owner()
	for b in ui._buttons:
		if not b.disabled:
			b.grab_focus()
			await process_frame
			await process_frame
			var sc:Rect2=ui.scroll.get_global_rect();var br:Rect2=b.get_global_rect()
			if not check(ui.get_viewport().gui_get_focus_owner()==b and br.position.y>=sc.position.y-2 and br.end.y<=sc.end.y+2,"Actual focused option not reachable after integrated image"):return false
			break
	# Return is intentionally a source scroll-column control, not a fixed
	# toolbar. Verify actual keyboard focus can bring it into the scroll
	# viewport instead of requiring it be visible at initial scroll offset.
	if ui.return_button.visible:
		ui.return_button.grab_focus()
		await process_frame
		await process_frame
		var sc:Rect2=ui.scroll.get_global_rect();var br:Rect2=ui.return_button.get_global_rect()
		if not check(ui.get_viewport().gui_get_focus_owner()==ui.return_button and br.position.y>=sc.position.y-2 and br.end.y<=sc.end.y+2,"Actual final return control not keyboard-scroll reachable"):return false
	if is_instance_valid(old) and old.is_inside_tree():old.grab_focus()
	var retained_frame=stage.frame_metadata()
	var log=digest(ui.accepted_journey_snapshot())
	var reading:int=ui.reading_size
	ui.journal_button.pressed.emit()
	await process_frame
	if not check(ui.journal_window.visible and not ui.journal_text.bbcode_enabled and not ui.journal_text.text.is_empty(),"Read-only journal missing with integrated media"):return false
	ui.journal_close.pressed.emit()
	await process_frame
	ui.recap_button.pressed.emit()
	await process_frame
	if not check(ui.journal_window.visible and not ui.journal_text.bbcode_enabled,"Actual recap missing with integrated image"):return false
	ui.journal_close.pressed.emit()
	await process_frame
	var index:int=0 if reading!=16 else ui.font_picker.item_count-1
	ui.font_picker.select(index)
	ui.font_picker.item_selected.emit(index)
	await process_frame
	await process_frame
	if not check(ui.reading_size==ui.font_picker.get_item_id(index) and ui.scroll.size.y>=450 and stage.frame_metadata()==retained_frame,"Reading size broke original stage or viewport"):return false
	for i in range(ui.font_picker.item_count):
		if ui.font_picker.get_item_id(i)==reading:
			ui.font_picker.select(i);ui.font_picker.item_selected.emit(i);break
	await process_frame
	await process_frame
	if not check(digest(ui.state_snapshot())==before and digest(ui.accepted_journey_snapshot())==log and stage.frame_metadata()==retained_frame and not ui.journal_window.visible,"Desktop media/focus/journal changed original state or image"):return false
	desktop_stage_checks+=1
	return true

func test_live_refusals(ui:Control)->bool:
	# Only isolated QA copies of raw media are ever modified.
	if not check(ProjectSettings.globalize_path("res://").begins_with("/tmp/venus-g3-final-integrated.") and ProjectSettings.globalize_path("res://").contains("/visual-jobs-final/"),"Disposable test project guard missing"):return false
	var stage:Control=ui.projected_stage
	var before=stage.frame_metadata()
	var bad=ui.state_snapshot();bad["arc"]["id"]="not_a_source_scene"
	if not check(not stage.mount(bad) and stage.frame_metadata().is_empty() and not stage.visible,"Unverified state retained previous stage"):return false
	presentation_refusals+=1
	ui.load_button.pressed.emit()
	if not check(verify_actual_stage(ui,before,"valid reload after stale refusal"),"Correct source media did not restore after refusal"):return false
	var id:String=before["backgroundId"] if not before["backgroundId"].is_empty() else before["portraitId"]
	var path="res://data/media/"+id+".png.bin"
	var out=FileAccess.open(path,FileAccess.WRITE)
	if out==null:return false
	out.store_string("intentional corruption of disposable projected media");out.close()
	var state=digest(ui.state_snapshot());var text=[ui.title_label.text,ui.speaker_label.text,ui.body.text,ui.note.text]
	ui.load_button.pressed.emit()
	await process_frame
	if not check(ui.projected_stage.frame_metadata().is_empty() and not stage.visible and ui.projected_stage_notice.visible and digest(ui.state_snapshot())==state and text==[ui.title_label.text,ui.speaker_label.text,ui.body.text,ui.note.text],"Corrupt stage did not clear or harmed original text/save state"):return false
	presentation_refusals+=1
	if not check(DirAccess.remove_absolute(ProjectSettings.globalize_path(path))==OK,"Could not remove disposable raw file"):return false
	ui.load_button.pressed.emit()
	await process_frame
	if not check(ui.projected_stage.frame_metadata().is_empty() and not stage.visible and ui.projected_stage_notice.visible and digest(ui.state_snapshot())==state and text==[ui.title_label.text,ui.speaker_label.text,ui.body.text,ui.note.text],"Missing stage did not clear or harmed source text/save state"):return false
	presentation_refusals+=1
	return true
