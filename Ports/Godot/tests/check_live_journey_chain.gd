extends SceneTree
## Uninterrupted actual host controls: chapter-one UI -> replay-validated
## handoff button -> native journey UI. Fixture holds only source IDs/hashes.
const ChapterScene=preload("res://ui/chapter1.tscn")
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
 "venus-native-chain-parity-g3-godslayer":["godslayer",42,40,21]
}
var route_id:String="middle"
var full_late:bool=false
var mortal:bool=false
var expected_pre:int=42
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
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Need private snapshot and genuine chain fixture");quit(1);return
	var test_data=OS.get_environment("XDG_DATA_HOME").trim_suffix("/")
	if not check(test_data.is_absolute_path() and ProjectSettings.globalize_path("user://").begins_with(test_data+"/"),"Requires fresh isolated XDG_DATA_HOME"):_finish();return
	var file=FileAccess.open(args[1],FileAccess.READ)
	if file==null:printerr("Missing genuine chain fixture");quit(1);return
	var fixture:Dictionary=JSON.parse_string(file.get_as_text())
	if not check(ROUTES.has(fixture.get("format")) and fixture.get("schemaVersion")==1,"Wrong chain fixture"):_finish();return
	var scope:Array=ROUTES[fixture["format"]]
	route_id=scope[0];expected_pre=scope[1];expected_later=scope[2];expected_encounters=scope[3]
	mortal=route_id=="mortal";full_late=expected_later>0
	if not check(fixture["previous"].size()==29 and fixture["steps"].size()==expected_pre and fixture["source"].get("snapshotSha256") is String and (not full_late or fixture["later"].size()==expected_later),"Wrong reviewed chain coverage"):_finish();return
	var ui=ChapterScene.instantiate()
	root.add_child(ui)
	if not check(ui.configure(args[0],fixture["source"]["snapshotSha256"]),"Actual chapter-one host source refused"):_finish();return
	fixture=ui.engine.core.normalized(fixture)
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
		if not check(click(ui.locations if sel["kind"]=="visit" else ui.options,sel),"Actual chapter-one button unavailable "+JSON.stringify(sel)):_finish();return
		if not groups(ui.state,step["afterGroups"],"chapter one "+JSON.stringify(sel)) or not check(digest(ui.state)==step["afterSha"] and not ui.replay_blocked,"Actual chapter-one fingerprint differs"):_finish();return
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
	ui.begin_journey_button.pressed.emit()
	if not check(ui.journey_active and is_instance_valid(ui.journey_control) and not ui.is_visible_in_tree() and not ui.is_processing_input() and ui.journey_control.is_visible_in_tree() and ui.journey_control.get_parent()==ui.get_parent(),"Actual replay-gated sibling handoff failed: "+ui.status.text):_finish();return
	var journey:Control=ui.journey_control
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
			later_steps+=1
			if selector["kind"]=="encounter-key":encounter_turns+=1
	if full_late or mortal:
		final=journey.state_snapshot()
		var endpoint:Dictionary=fixture["endpoint"]
		if not check(final["arc"]["final"]==endpoint["id"] and final["Arc1_Meta"]["ending_id"]==endpoint["ending"] and final["Arc2_WorldSeed"]["eligible"]==endpoint["eligible"] and final["Arc2_WorldSeed"]["world_state_tag"]==endpoint["tag"] and final["arc"]["score"]==endpoint["score"] and final["VenusState"]["venus_consent"]==endpoint["consent"] and (not mortal or final["arc"]["part"]==endpoint["part"]),"Actual final source inheritance or verdict differs"):_finish();return
		if not compare_journey_view(journey,{"viewSha":fixture["finalViewSha"]},"actual final source view",true,true) or not check(journey.boundary.visible and journey._buttons.all(func(b):return b.disabled),"Unverified rewind or next route enabled"):_finish();return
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
		terminal_reloads+=1
	if not check(digest(ui.state)==terminal_hash and FileAccess.get_sha256(save_path)==save_hash and ui.accepted_commands==terminal_log,"G3 altered original G2 terminal save or accepted path"):_finish();return
	_finish()
func _finish()->void:
	if failure.is_empty() and prologue_count==9 and prior==29 and journey_steps==expected_pre and views==expected_pre and refusals>=30 and (not full_late or (later_steps==expected_later and encounter_turns==expected_encounters and encounter_views==expected_encounters and later_views==expected_later-expected_encounters and final_views==1 and terminal_reloads==1)) and (not mortal or (later_steps==0 and encounter_turns==0 and final_views==1 and terminal_reloads==1)):
		if full_late or mortal:
			var ending:String=route_id.capitalize()
			var trust:String="+"+str(final_score) if final_score>0 else str(final_score).replace("-","−")
			print("PASS native live G1→G2→G3 ",ending,": ",prologue_count," actual prologue choices, ",prior," chapter-one + ",journey_steps+later_steps," journey choices (",encounter_turns," encounter turns), ",views,(" journey" if mortal else " pre-verdict")," + ",later_views," later + ",final_views," final source views, ",encounter_views," actual combat resource panels, ",refusals," atomic refusals, ",warning_checks," warning confirmations; ",("initial " if mortal else ""),trust," trust, ",final_consent," consent, source ",ending," fates/inheritance; ",terminal_reloads," exact G3 terminal save/reload, G2 save untouched")
		else:
			print("PASS native live G1→G2→G3 host: ",prologue_count," actual prologue choices, ",prior," chapter-one and ",journey_steps," journey choices, ",views," source view hashes, ",refusals," atomic refusals, ",warning_checks," warning confirmations; actual beginArc, +6 sourced hearing verdict, verified breakout entrance only, original G2 save untouched")
		quit(0)
	else:
		printerr("FAIL native live chain: "+failure+" counts="+str([prologue_count,prior,journey_steps,later_steps,views,later_views,final_views,encounter_turns,encounter_views,refusals,warning_checks]))
		quit(1)
