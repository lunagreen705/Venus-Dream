extends Control
## Independent G2 private scene host; frozen G1 main.tscn untouched.
const ChapterEngine=preload("res://runtime/chapter1/engine.gd")
const SaveReplay=preload("res://runtime/chapter1/save_replay.gd")
const JourneyScene=preload("res://ui/journey.tscn")
const ProjectedJourneyVisual=preload("res://runtime/projected_journey_presentation.gd")
const ProjectedChapterVisual=preload("res://runtime/projected_chapter_stage.gd")
const ProjectedAudioSession=preload("res://runtime/projected_audio_session.gd")
const OriginalAudioControls=preload("res://ui/original_audio_controls.gd")
var audio_session:Node
var audio_controls:Control
var chapter_projected_stage:Control
var chapter_projected_media_notice:Label
var _chapter_projected_media_requested:bool=false
var _chapter_projected_media_configured:bool=false
var _projected_media_descriptor:String=""
var _projected_media_pin:String=""
var engine=ChapterEngine.new()
var phase: String="prologue"
var state: Dictionary={}
var entry_path: Array=[]
var accepted_commands: Array=[]
var replay_blocked: bool=false
var runtime_rng=RandomNumberGenerator.new()
var saves=SaveReplay.new()
var save_slot: OptionButton
var save_button: Button
var load_button: Button
var begin_journey_button: Button
var resume_journey_slot: OptionButton
var resume_journey_button: Button
var journey_control: Control
var journey_active: bool=false
var title_label: Label
var speaker_label: Label
var body: RichTextLabel
var options: VBoxContainer
var page_scroll: ScrollContainer
var option_scroller: ScrollContainer
var locations: HFlowContainer
var party_panel: VBoxContainer
var party_summary: Label
var party_actions: HFlowContainer
var _party_epoch:int=0
var status: Label
var restart_button: Button
var schedule_button: Button
var schedule_text: RichTextLabel
var inventory_button: Button
var inventory_open: bool=false
var confirmation: ConfirmationDialog
var pending_selector: Dictionary={}

func _ready() -> void:
	runtime_rng.randomize()
	_build_ui()
	get_viewport().gui_focus_changed.connect(_follow_outer_focus)
	var args=OS.get_cmdline_user_args()
	var file=args.find("--snapshot")
	var sha=args.find("--sha256")
	if file>=0 and sha>=0 and file+1<args.size() and sha+1<args.size():
		configure(args[file+1],args[sha+1])
	else:
		status.text="需要已驗證的私人 snapshot 和 SHA-256。"
		_set_save_controls(false)
		restart_button.disabled=true

func _build_ui() -> void:
	var margin=MarginContainer.new()
	margin.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	for edge in ["left","right","top","bottom"]: margin.add_theme_constant_override("margin_"+edge,20)
	add_child(margin)
	# Keep the actual desktop save/resume controls reachable when long
	# scene/schedule content exceeds the physical viewport; source and
	# project stretch policy remain untouched.
	page_scroll=ScrollContainer.new()
	page_scroll.size_flags_vertical=Control.SIZE_EXPAND_FILL
	page_scroll.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	page_scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
	page_scroll.follow_focus=false
	margin.add_child(page_scroll)
	var col=VBoxContainer.new()
	col.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	col.size_flags_vertical=Control.SIZE_EXPAND_FILL
	col.add_theme_constant_override("separation",8)
	page_scroll.add_child(col)
	var notice=Label.new()
	notice.text="維納斯之夢｜G3 私人原生候選；未驗收的操作不執行（非完整遊戲或玩家包）"
	notice.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	col.add_child(notice)
	audio_session=ProjectedAudioSession.new();add_child(audio_session)
	audio_controls=OriginalAudioControls.new();col.add_child(audio_controls);audio_controls.bind_audio(audio_session,self)
	title_label=Label.new();title_label.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;title_label.add_theme_font_size_override("font_size",26);col.add_child(title_label)
	chapter_projected_stage=ProjectedChapterVisual.new()
	col.add_child(chapter_projected_stage)
	chapter_projected_media_notice=Label.new()
	chapter_projected_media_notice.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	col.add_child(chapter_projected_media_notice)
	chapter_projected_media_notice.hide()
	speaker_label=Label.new();speaker_label.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;col.add_child(speaker_label)
	body=RichTextLabel.new();body.bbcode_enabled=false;body.focus_mode=Control.FOCUS_ALL;body.scroll_active=true
	body.size_flags_vertical=Control.SIZE_EXPAND_FILL;body.custom_minimum_size=Vector2(0,100);col.add_child(body)
	option_scroller=ScrollContainer.new()
	option_scroller.follow_focus=true
	option_scroller.custom_minimum_size=Vector2(0,190);option_scroller.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	col.add_child(option_scroller)
	options=VBoxContainer.new();options.size_flags_horizontal=Control.SIZE_EXPAND_FILL;option_scroller.add_child(options)
	locations=HFlowContainer.new();col.add_child(locations)
	party_panel=VBoxContainer.new();party_panel.size_flags_horizontal=Control.SIZE_EXPAND_FILL;party_panel.visible=false;col.add_child(party_panel)
	party_summary=Label.new();party_summary.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;party_panel.add_child(party_summary)
	party_actions=HFlowContainer.new();party_actions.size_flags_horizontal=Control.SIZE_EXPAND_FILL;party_panel.add_child(party_actions)
	inventory_button=Button.new()
	inventory_button.text="商店／行囊"
	inventory_button.disabled=true
	inventory_button.pressed.connect(func():
		if inventory_button.disabled or _audio_modal_open():return
		_original_operation("back" if inventory_open else "tap")
		inventory_open=not inventory_open
		_render())
	col.add_child(inventory_button)
	confirmation=ConfirmationDialog.new()
	confirmation.dialog_hide_on_ok=true
	confirmation.confirmed.connect(func():
		var selected=pending_selector.duplicate(true)
		pending_selector.clear()
		if not selected.is_empty():command(selected))
	confirmation.canceled.connect(func():
		if not pending_selector.is_empty():_original_operation("back")
		pending_selector.clear())
	add_child(confirmation)
	schedule_button=Button.new()
	schedule_button.text="查看已驗證的目前行程"
	schedule_button.toggle_mode=true
	schedule_button.toggled.connect(func(on):
		if not schedule_button.disabled:_original_operation("paper" if on else "back")
		schedule_text.visible=on and not schedule_text.text.is_empty())
	col.add_child(schedule_button)
	schedule_text=RichTextLabel.new()
	schedule_text.bbcode_enabled=false
	schedule_text.custom_minimum_size=Vector2(0,110)
	schedule_text.visible=false
	col.add_child(schedule_text)
	begin_journey_button=Button.new()
	begin_journey_button.text="前往灰堰村　·　第二部"
	begin_journey_button.tooltip_text="旅程使用獨立三欄；可以先保存已驗證的第一部終局。"
	begin_journey_button.visible=false
	begin_journey_button.disabled=true
	begin_journey_button.pressed.connect(func():
		if not begin_journey_button.disabled and not _audio_modal_open():
			_original_operation("tap");begin_journey())
	col.add_child(begin_journey_button)
	var save_controls=HFlowContainer.new()
	save_controls.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	col.add_child(save_controls)
	save_slot=OptionButton.new()
	for i in range(1,4):save_slot.add_item("儲存欄 "+str(i),i)
	save_controls.add_child(save_slot)
	save_button=Button.new()
	save_button.text="儲存 G2"
	save_button.pressed.connect(save_game)
	save_controls.add_child(save_button)
	load_button=Button.new()
	load_button.text="讀取 G2"
	load_button.pressed.connect(load_game)
	save_controls.add_child(load_button)
	restart_button=Button.new()
	restart_button.text="重新開始（不覆寫存檔）"
	restart_button.pressed.connect(restart)
	save_controls.add_child(restart_button)
	var resume_controls=HFlowContainer.new()
	resume_controls.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	col.add_child(resume_controls)
	resume_journey_slot=OptionButton.new()
	for i in range(1,4):resume_journey_slot.add_item("旅程欄 "+str(i),i)
	resume_controls.add_child(resume_journey_slot)
	resume_journey_button=Button.new()
	resume_journey_button.text="繼續已儲存的旅程"
	resume_journey_button.tooltip_text="從獨立 G3 欄完整重播已驗證的第一部及旅程，不修改 G2 存檔。"
	resume_journey_button.pressed.connect(resume_journey)
	resume_controls.add_child(resume_journey_button)
	_set_save_controls(false)
	status=Label.new();status.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;col.add_child(status)

func _follow_outer_focus(control:Control)->void:
	if journey_active or not is_visible_in_tree() or control==null or not page_scroll.is_ancestor_of(control):return
	# A nested option scroller owns its own child's focus. Scroll the
	# whole inner rectangle into view rather than calling the outer
	# follow-focus helper on an obscured descendant.
	var target:Control=option_scroller if option_scroller.is_ancestor_of(control) else control
	call_deferred("_ensure_outer_focus",target.get_instance_id())

func _ensure_outer_focus(target_id:int)->void:
	var target=instance_from_id(target_id)
	if not journey_active and is_visible_in_tree() and target is Control and page_scroll.is_ancestor_of(target):
		page_scroll.ensure_control_visible(target)

func _clear(container: Container) -> void:
	for child in container.get_children():
		container.remove_child(child)
		child.queue_free()

func configure(snapshot: String,hash: String) -> bool:
	if journey_active:return false
	audio_session.reset()
	_projected_media_descriptor=""
	_projected_media_pin=""
	_chapter_projected_media_requested=false
	_chapter_projected_media_configured=false
	chapter_projected_stage.clear()
	chapter_projected_media_notice.hide()
	if not engine.load_snapshot(snapshot,hash):
		_clear(options);_clear(locations)
		_party_epoch+=1;_clear(party_actions);party_panel.visible=false
		status.text=engine.last_error
		restart_button.disabled=true
		inventory_button.disabled=true
		_set_save_controls(false)
		state={}
		entry_path=[]
		accepted_commands=[]
		replay_blocked=true
		return false
	return restart()

## Explicit package-only visual pins. The launcher supplies the independently
## reviewed descriptor digest; this never derives authorization from the file.
## Legacy source/developer configure remains unchanged and text-only.
func configure_projected_media(descriptor:String,pin:String)->bool:
	if journey_active or not is_node_ready():return false
	_projected_media_descriptor="";_projected_media_pin=""
	var snapshot:String=engine.snapshot_path
	var identity:String=engine.reader.snapshot_sha256
	var probe=ProjectedJourneyVisual.new()
	var valid:bool=probe.open_projected(snapshot,identity,descriptor,pin)
	probe.free()
	if not valid:
		return false
	_projected_media_descriptor=descriptor
	_projected_media_pin=pin
	return true

func _handoff_projected_media(candidate:Control)->void:
	if audio_session.configured:candidate.attach_projected_audio(audio_session)
	if _projected_media_descriptor.is_empty():return
	# A later corrupt media binding hides only art. It never authorizes a
	# fallback to source/private data and never blocks source text/replay.
	candidate.configure_projected_media(engine.snapshot_path,engine.reader.snapshot_sha256,_projected_media_descriptor,_projected_media_pin)

## Separate projected-only original G1/G2 stage gate. The next trusted
## player launcher supplies independent descriptor SHA; no author fallback.
func configure_projected_chapter_stage(descriptor:String,descriptor_pin:String)->bool:
	if journey_active or not is_node_ready():return false
	_chapter_projected_media_requested=true
	_chapter_projected_media_configured=chapter_projected_stage.open_projected(engine.snapshot_path,engine.reader.snapshot_sha256,descriptor,descriptor_pin)
	_refresh_projected_chapter_stage()
	if audio_session.configured:_sync_original_audio()
	return _chapter_projected_media_configured

func _refresh_projected_chapter_stage()->void:
	chapter_projected_media_notice.hide()
	if not _chapter_projected_media_requested:
		chapter_projected_stage.clear();return
	if not _chapter_projected_media_configured or chapter_projected_stage.snapshot_sha256!=engine.reader.snapshot_sha256 or not chapter_projected_stage.mount(phase,state):
		chapter_projected_stage.clear()
		chapter_projected_media_notice.text="目前原始場景圖像未通過驗證；文字操作仍可使用。"
		chapter_projected_media_notice.show()
		return
	var m=chapter_projected_stage.frame_metadata()
	if not m.get("sourceStagePresent",false):
		chapter_projected_media_notice.text="原版此處為城市地圖，原始地圖尚未移植。"
		chapter_projected_media_notice.show()

## Independently pinned projected audio only. Trusted launcher configures
## sanitized chapter and stage descriptors before opting into original sound.
func configure_projected_audio(descriptor:String,pin:String)->bool:
	if journey_active or not is_node_ready() or not _chapter_projected_media_configured:return false
	if not audio_session.configure(engine.snapshot_path,engine.reader.snapshot_sha256,descriptor,pin):return false
	_sync_original_audio()
	return true

func _audio_modal_open()->bool:return is_instance_valid(audio_controls) and audio_controls.modal_open()
func audio_settings_allowed()->bool:return not journey_active and not state.is_empty() and not confirmation.visible and not _audio_modal_open()
func _original_operation(category:String)->void:
	if is_instance_valid(audio_session):audio_session.source_operation(self,category)
func _sync_original_audio(restoring:bool=false)->void:
	if is_instance_valid(audio_session) and audio_session.configured:
		audio_session.sync_chapter(self,chapter_projected_stage,phase,state,restoring)

func install_city(validated_module: RefCounted) -> void:
	# Do not infer capability from the existence of a module file.
	engine.connect_city(validated_module)

func restart() -> bool:
	if journey_active or _audio_modal_open():return false
	audio_session.release_owner(self)
	state=engine.reader.start_run()
	if state.is_empty():
		_party_epoch+=1;_clear(party_actions);party_panel.visible=false
		status.text=engine.reader.last_error
		_set_save_controls(false)
		return false
	phase="prologue"
	entry_path=[]
	accepted_commands=[]
	replay_blocked=false
	_set_save_controls(true)
	inventory_open=false
	pending_selector.clear()
	confirmation.hide()
	restart_button.disabled=false
	return _render()

func _set_save_controls(enabled:bool)->void:
	save_slot.disabled=not enabled
	save_button.disabled=not enabled
	load_button.disabled=not enabled
	resume_journey_slot.disabled=not enabled
	resume_journey_button.disabled=not enabled

func save_game()->bool:
	if journey_active:return false
	if save_button.disabled or state.is_empty() or _audio_modal_open():return false
	if replay_blocked:
		status.text="目前操作含未驗證的重播／亂數或超出紀錄範圍；不能安全儲存。"
		return false
	if confirmation.visible:
		status.text="請先完成或取消目前操作。"
		return false
	if not saves.write_file(engine,save_slot.get_selected_id(),phase,entry_path,accepted_commands,state):
		status.text=saves.last_error
		return false
	status.text="已儲存 G2 獨立存檔｜儲存欄 "+str(save_slot.get_selected_id())
	return true

func load_game()->bool:
	if journey_active:return false
	if load_button.disabled or confirmation.visible or _audio_modal_open():return false
	var restored:Dictionary=saves.read_file(engine,save_slot.get_selected_id())
	if restored.is_empty():
		status.text=saves.last_error
		return false # current game state and the old file remain untouched
	state=restored["state"]
	phase=restored["phase"]
	entry_path=restored["prologueChoices"]
	accepted_commands=restored["commands"]
	replay_blocked=false
	inventory_open=false
	pending_selector.clear()
	confirmation.hide()
	if not _render(true):return false
	status.text+="｜已讀取 G2 儲存欄 "+str(save_slot.get_selected_id())
	return true

func begin_journey()->bool:
	# Only the actual source-validated current terminal and its accepted
	# native log may cross this boundary. The journey controller independently
	# replays the log and verifies source/state fingerprints before showing.
	if journey_active:return false
	if phase!="chapter1" or replay_blocked or confirmation.visible or _audio_modal_open() or not engine.eligible_for_arc(state):
		status.text="目前第一部終局未通過交接驗證。"
		return false
	var continuation:Dictionary=engine.continuation_status(state)
	if not continuation["ok"]:
		status.text=continuation["reason"]
		return false
	var host=get_parent()
	if host==null:
		status.text="旅程介面不能初始化。"
		return false
	var candidate=JourneyScene.instantiate()
	host.add_child(candidate)
	_handoff_projected_media(candidate)
	if not candidate.start_from_end(engine,state,entry_path,accepted_commands):
		status.text=candidate.last_error
		host.remove_child(candidate)
		candidate.queue_free()
		return false
	return _activate_journey(candidate)

func resume_journey()->bool:
	if journey_active or resume_journey_button.disabled or confirmation.visible or _audio_modal_open():return false
	var host=get_parent()
	if host==null:return false
	var candidate=JourneyScene.instantiate()
	host.add_child(candidate)
	_handoff_projected_media(candidate)
	if not candidate.resume_from_slot(engine,resume_journey_slot.get_selected_id()):
		status.text=candidate.last_error
		host.remove_child(candidate)
		candidate.queue_free()
		return false
	# Rebuild the actual saved parent origin, not mutable journey cargo
	# or a guessed record, before mounting an unproved new continuation.
	var parent_run:Dictionary=saves.replay(engine,candidate._g2_prologue,candidate._g2_commands)
	if parent_run.is_empty() or saves.state_hash(parent_run["state"])!=candidate._g2_terminal_sha or not engine.continuation_status(parent_run["state"])["ok"]:
		status.text="此來源的旅程尚待整合驗收；原儲存欄保留不變。"
		host.remove_child(candidate)
		candidate.queue_free()
		return false
	return _activate_journey(candidate)

func _activate_journey(candidate:Control)->bool:
	journey_control=candidate
	journey_active=true
	chapter_projected_stage.clear()
	chapter_projected_media_notice.hide()
	candidate.return_to_host_requested.connect(func(): _return_from_journey(candidate))
	# The original G2 live state and any G2 disk slot remain intact. All
	# subsequent player input belongs to the mounted sibling controller.
	begin_journey_button.disabled=true
	_set_save_controls(false)
	restart_button.disabled=true
	inventory_button.disabled=true
	schedule_button.disabled=true
	hide()
	set_process_input(false)
	if not tree_exiting.is_connected(_cleanup_journey):
		tree_exiting.connect(_cleanup_journey,CONNECT_ONE_SHOT)
	return true

func _cleanup_journey()->void:
	if is_instance_valid(journey_control) and not journey_control.is_queued_for_deletion():
		journey_control.queue_free()

func _return_from_journey(candidate:Control)->void:
	# The journey owns confirmation of any unsaved progress. Only the
	# currently mounted sibling may return; never restart or overwrite G2/G3.
	if not journey_active or not is_instance_valid(candidate) or journey_control!=candidate:
		return
	if not candidate.final_panel.visible:
		return
	candidate.hide()
	candidate.set_process_input(false)
	candidate.set_process_unhandled_input(false)
	journey_control=null
	journey_active=false
	if tree_exiting.is_connected(_cleanup_journey):
		tree_exiting.disconnect(_cleanup_journey)
	# Queue removal after this button/dialog signal finishes. The sibling
	# is already hidden and disabled; a stale callback cannot enter the host.
	candidate.queue_free()
	show()
	set_process_input(true)
	restart_button.disabled=state.is_empty()
	_set_save_controls(not state.is_empty())
	if not _render():
		_set_save_controls(false)
		return

func _first_enabled() -> void:
	for child in options.get_children()+locations.get_children()+(party_actions.get_children() if party_panel.visible else []):
		if child is Button and not child.disabled:
			child.grab_focus()
			return
	if begin_journey_button.visible and not begin_journey_button.disabled:
		begin_journey_button.grab_focus()
	elif not inventory_button.disabled:
		inventory_button.grab_focus()
	else:
		restart_button.grab_focus()

func _button(out: Container,caption: String,selector: Dictionary,enabled: bool,reason: String="") -> void:
	var button=Button.new()
	button.text=caption
	button.disabled=not enabled
	button.tooltip_text=reason if not reason.is_empty() else caption
	button.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	button.set_meta("selector",selector.duplicate(true))
	button.pressed.connect(func():
		if button.is_inside_tree() and button.get_parent()==out and not button.disabled and not _audio_modal_open():
			audio_session.source_selector(self,selector)
			request_command(selector))
	out.add_child(button)

func _render_party()->void:
	if phase!="chapter1" or state.get("node")!="hub" or inventory_open:return
	var projected:Dictionary=engine.party_view(state)
	if not projected["ok"]:return
	var actors:Dictionary=engine.book["content"]["actors"]["companions"]
	var team:PackedStringArray=[]
	for id in projected["team"]:team.append(actors[id]["name"])
	var lines:Array[String]=["同行 "+str(team.size())+"/2　"+("、".join(team) if not team.is_empty() else "獨行")]
	for id in projected["left"]:
		lines.append(actors[id]["name"]+"｜"+str(projected["left"][id]))
	# This is a candid capability limit, not a new source companion rule.
	lines.append("目前候選僅驗收原旅伴邀請、暫別、再會合與行程休息；其他同行後事件尚未驗收，請先另存以保留原路線。")
	party_summary.text="\n".join(lines)
	party_panel.visible=true
	var epoch:int=_party_epoch
	for row in projected["options"]:
		var b=Button.new()
		b.text=row["actorName"]+"｜"+row["label"]
		b.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
		b.disabled=not (row["available"] and row["supported"])
		b.tooltip_text=row["reason"] if b.disabled else row["label"]
		b.set_meta("selector",row["selector"].duplicate(true))
		b.set_meta("source_label",row["label"])
		var selector:Dictionary=row["selector"].duplicate(true)
		b.pressed.connect(func():
			if epoch==_party_epoch and party_panel.visible and not journey_active and not b.disabled and not _audio_modal_open():
				audio_session.source_selector(self,selector)
				request_command(selector))
		party_actions.add_child(b)

func _render(restoring_audio:bool=false) -> bool:
	if journey_active:return false
	chapter_projected_stage.clear()
	chapter_projected_media_notice.hide()
	_clear(options);_clear(locations)
	_party_epoch+=1;_clear(party_actions);party_panel.visible=false
	begin_journey_button.visible=false
	begin_journey_button.disabled=true
	begin_journey_button.tooltip_text="旅程使用獨立三欄；可以先保存已驗證的第一部終局。"
	var inventory_status:Dictionary=engine.inventory_status(state) if phase=="chapter1" else {"ok":false,"reason":""}
	inventory_button.disabled=not inventory_status["ok"]
	inventory_button.tooltip_text=inventory_status["reason"]
	if inventory_button.disabled:inventory_open=false
	inventory_button.text="返回場景" if inventory_open else "商店／行囊"
	schedule_button.disabled=true
	schedule_text.text=""
	schedule_text.visible=false
	if inventory_open:
		var ok=_render_inventory()
		if ok:_sync_original_audio(restoring_audio)
		return ok
	if phase=="prologue":
		var view: Dictionary=engine.reader.view(state)
		if view.is_empty():
			if audio_session.configured:audio_session.release_owner(self)
			status.text=engine.reader.last_error
			return false
		title_label.text=view["title"];speaker_label.text=view["speaker"];body.text=view["text"]
		var ordinal=0
		for choice in view["choices"]:
			ordinal+=1
			_button(options,str(ordinal)+". "+choice["text"],{"kind":"choice","choiceId":choice["choiceId"]},true)
		status.text="G1 序章："+state["node"]
	else:
		var result: Dictionary=engine.view(state)
		if not result.get("ok",false):
			# Honest boundary: do not render old choices as a different stage.
			title_label.text="王都｜首次抵達 hub（G2a 範圍）"
			speaker_label.text=""
			body.text="已完成公會職業及登記。此候選的後續原生操作尚未驗收。"
			status.text=result.get("error","不支援的場景")
			_first_enabled()
			_sync_original_audio(restoring_audio)
			return state.get("node")=="hub"
		var view: Dictionary=result["scene"]
		title_label.text=view["title"];speaker_label.text=view["speaker"];body.text=view["text"]
		var ordinal=0
		var has_new_notice:bool=false
		for option in view["options"]:
			ordinal+=1
			var tooltip:String=option.get("reason","")
			var notice:String=engine.candidate_notice(option["selector"]) if option.get("supported",false) else ""
			if not notice.is_empty():
				has_new_notice=true
				tooltip+=("\n" if not tooltip.is_empty() else "")+notice
			if not str(option.get("hint","")).is_empty():tooltip+=("\n" if not tooltip.is_empty() else "")+str(option["hint"])
			_button(options,str(ordinal)+". "+option["label"],option["selector"],
				option.get("available",false) and option.get("supported",false),tooltip)
		# The proof link is not a story choice. Display its two genuinely
		# collected source witnesses, and use the actual source action label.
		# Keep controls in the existing options scroller so focus and keyboard
		# shortcut order stay compatible with the verified chapter UI.
		for link in view.get("sourceLinks",[]):
			if link.get("selector",{})!={"kind":"source-link","id":"time_rift"}:continue
			var evidence:String="公文／宣稱說法："+link["witnessLeft"]+"\n現場物證／私人證詞："+link["witnessRight"]
			body.text+="\n\n"+link["label"]+"\n"+evidence
			ordinal+=1
			_button(options,str(ordinal)+". "+link["label"]+"｜"+link["actionLabel"],link["selector"],
				link.get("available",false) and link.get("supported",false),evidence)
		for proof in view.get("linkedSourceProofs",[]):
			if proof.get("id")!="time_rift":continue
			body.text+="\n\n已連線　"+proof["label"]+"\n公文／宣稱說法："+proof["witnessLeft"]+"\n現場物證／私人證詞："+proof["witnessRight"]
		status.text="G2d｜"+state["node"]+"｜"+str(state["job"])+" / "+str(state["gold"])+" G｜action "+str(state["actions"])
		if has_new_notice:status.text+="\n此候選只開放已驗收的原來源與續行組合；如欲保留其他原路線，請先另存。"
		if state["node"]=="hub":
			if inventory_status.get("scope")=="post_truce_bread":status.text+="\n"+inventory_status["guidance"]
			elif state.get("flags",{}).get("truce",false) and state.get("pack",{}).get("bought",{}).keys().any(func(id):return id is String and id.ends_with("-bread")) and state.get("place")!="guild":
				status.text+="\n此麵包交易組合僅驗收由公會離城；可免費返回公會。"
		# Ordinary negotiated spare returns straight to the hub; keep
		# its already-recorded source reward visible without enabling
		# unproved subsequent trade/gear/quest combinations.
		if state["node"]=="hub" and state.get("flags",{}).get("Encounter_drill_Negotiated",false):
			var reward:Array=engine.book["content"]["systems"]["loot337"]["charm337"]
			var note:String=engine.book["content"]["dialogue"]["complete337"]["drill"]
			for row in state.get("pack",{}).get("book",[]):
				if row.get("title")=="取得"+reward[0]:
					status.text+="\n"+row["title"]
					break
			for row in state.get("path",{}).get("record",[]):
				if row.get("note")==note:
					status.text+="｜"+row["note"]+" · +"+str(row["delta"])+" 經驗"
					break
		if state["node"] in ["merchant","merchant2","merchantFail"] and state.get("last") is Dictionary:
			var check:Dictionary=state["last"]
			if check.has("dice") and check.has("bonus") and check.has("total") and check.has("dc") and check.has("result"):
				status.text+="\n"+str(check["label"])+"｜骰 "+str(check["dice"])+" · 加值 "+str(check["bonus"])+" → "+str(check["total"])+" / DC "+str(check["dc"])+"｜"+str(check["result"])
		if state["node"]=="battle":
			var b:Dictionary=state["battle"]
			status.text+="\nHP "+str(state["hp"])+"/"+str(state["maxhp"])+"　SP "+str(state["sp"])+"/"+str(state["maxsp"])+"　對手 "+str(b["enemy"])+"/"+str(b["maxEnemy"])+"　能量 "+str(b["energy"])+"/4　招架 "+str(b["poise"])+"　回合 "+str(b["turn"])+"\n"+str(b["log"])
		elif state["node"]=="report":
			status.text+="\n"+str(state["path"]["fights"].back()["summary"])
		elif state["node"]=="end":
			status.text+="\n第一部結局："+str(state["ending"])
			if engine.eligible_for_arc(state):
				var gate:Dictionary=engine.continuation_status(state)
				begin_journey_button.visible=true
				begin_journey_button.disabled=replay_blocked or not gate["ok"]
				if gate["ok"]:
					if gate["origin"]=="original":status.text+="｜可銜接已驗證的後續旅程（獨立儲存欄）；可先保存第一部終局。"
					else:
						# Show only the source authority's actual proved-route
						# set and reason. Advanced combat/job profiles may
						# still have only the direct family continuation.
						var routes:Array=gate.get("provedRoutes",[gate.get("provedRoute","mortal")])
						var scope:String=str(gate.get("reason",""))
						if scope.is_empty():scope="此來源目前僅驗收原版家業／凡人旅程。"
						scope="已驗收 "+str(routes.size())+" 條原版來源續行路線。"+scope
						begin_journey_button.tooltip_text=scope
						status.text+="｜"+scope+" 可先保存第一部終局。"
				else:
					begin_journey_button.tooltip_text=gate["reason"]
					status.text+="｜"+gate["reason"]
		if state["node"]=="hub" and engine.city!=null and engine.city.has_method("location_options"):
			var place_result: Dictionary=engine.city.location_options(state)
			if place_result.get("ok",false):
				for place in place_result.get("options",[]):
					_button(locations,place["label"]+("（現在）" if place.get("current",false) else ""),place["selector"],place.get("available",false) and place.get("supported",false) and not place.get("current",false),place.get("reason",""))
			var schedule: Dictionary=engine.city.schedule(state)
			if schedule.get("ok",false):
				var lines: Array[String]=[]
				lines.append(str(schedule.get("headline","")))
				for watch in schedule.get("watches",[]):
					var detail: String=str(watch["label"])+" "+str(watch["mark"])+"｜"+str(watch["step"])
					if watch.get("actionText")!=null:detail+="｜"+str(watch["actionText"])
					lines.append(detail)
				for event in schedule.get("events",[]):
					lines.append(event["title"]+"｜"+event["state"]+"｜"+event["detail"])
				for warning in schedule.get("warnings",[]): lines.append(str(warning))
				schedule_text.text="\n".join(lines)
				schedule_button.disabled=false
				schedule_text.visible=schedule_button.button_pressed
	_render_party()
	_refresh_projected_chapter_stage()
	_sync_original_audio(restoring_audio)
	body.scroll_to_line(0)
	_first_enabled()
	return true

func _render_inventory()->bool:
	var result: Dictionary=engine.inventory(state)
	if not result.get("ok",false):
		status.text=result.get("error","商店或行囊未支援。")
		_first_enabled()
		return false
	var details: Dictionary=result["details"]
	title_label.text="商店／行囊"
	speaker_label.text=str(details["store"]) if details["store"]!=null else "目前不在店鋪"
	var lines: Array[String]=[]
	lines.append("持有 "+str(details["gold"])+" G｜行囊 "+str(details["units"])+" 件｜今日跑商尚餘 "+str(details["remainingProfit"])+" G")
	var worn_labels: Array[String]=[]
	for gear in details["worn"]:worn_labels.append(str(gear["name"])+"（"+str(gear["slot"])+"）")
	lines.append("裝備："+("、".join(worn_labels) if not worn_labels.is_empty() else "無"))
	if not details["bonuses"].is_empty():
		var bonuses: Array[String]=[]
		for key in details["bonuses"]:bonuses.append(str(key)+" +"+str(details["bonuses"][key]))
		lines.append("裝備加值："+ "、".join(bonuses))
	var item_index: Dictionary={}
	for item in details["items"]:
		item_index[item["itemId"]]=item
		var info: String=str(item["name"])+"｜持有 "+str(item["owned"])
		if item["equipped"]:info+="｜已裝備"
		if item["buyPrice"]!=null:info+="｜售 "+str(item["buyPrice"])+" G｜庫存 "+str(item["stock"])
		if item["buyer"]!=null:info+="｜送往 "+str(item["buyer"]["name"])+"／收 "+str(item["offer"])+" G｜還收 "+str(item["buyer"]["ordersLeft"])
		elif item["offer"]!=null:info+="｜回收 "+str(item["offer"])+" G"
		lines.append(info)
	if not details["ledger"].is_empty():
		var last: Dictionary=details["ledger"].back()
		lines.append("最近帳冊："+str(last["title"])+"｜餘額 "+str(last["balance"])+" G")
	if not str(result.get("guidance","")).is_empty():lines.append(result["guidance"])
	body.text="\n".join(lines)
	body.scroll_to_line(0)
	var ordinal=0
	for option in result["scene"]["options"]:
		ordinal+=1
		var selector: Dictionary=option["selector"]
		var item: Dictionary=item_index[selector["itemId"]]
		var label: String=option["label"]
		if selector["op"]=="buy" and item["buyPrice"]!=null:label+="（−"+str(item["buyPrice"])+" G）"
		elif selector["op"]=="sell" and item["offer"]!=null:label+="（+"+str(item["offer"])+" G）"
		_button(options,str(ordinal)+". "+label,selector,option["available"] and option["supported"],option["reason"])
	status.text="G2d｜商店／行囊｜免費操作，不推進時段。"
	if not str(result.get("guidance","")).is_empty():status.text+="\n"+result["guidance"]
	_first_enabled()
	return true

func request_command(selector: Dictionary)->bool:
	if journey_active or _audio_modal_open():return false
	if selector.get("kind")=="transact" and phase=="chapter1":
		var gate: Dictionary=engine.transaction_confirmation(state,selector)
		if gate.get("required",false):
			pending_selector=selector.duplicate(true)
			confirmation.title=gate["title"]
			confirmation.dialog_text=gate["body"]
			confirmation.popup_centered()
			return true
	return command(selector)

func command(selector: Dictionary) -> bool:
	if journey_active:return false
	if phase=="prologue":
		if selector.get("kind")!="choice" or not saves.selector_supported(selector):
			status.text="不是本幕合法選擇。"
			return false
		var id: String=selector["choiceId"]
		var next: Dictionary=engine.reader.advance(state,id)
		if next.is_empty():
			status.text=engine.reader.last_error
			return false
		var chosen_path=entry_path+[id]
		if next["node"]=="guild":
			var entry: Dictionary=engine.enter_from_g1(chosen_path)
			if not entry.get("ok",false):
				status.text=entry.get("error","無法重建公會狀態")
				return false
			state=entry["state"]
			phase="chapter1"
		else:
			state=next
		entry_path=chosen_path
	else:
		# Exact source transactions operate on a detached input. Counts and
		# consumed draw bits must agree before the live state is installed.
		var immutable:String=saves.state_hash(state)
		var input:Dictionary=state.duplicate(true)
		var sampled:Array=[]
		var guarded_rng=func()->float:
			var actual:float=minf(runtime_rng.randf(),1.0-0.0000000000000001)
			sampled.append(saves.encode_draw(actual))
			return actual
		var result: Dictionary=engine.apply(input,selector,guarded_rng)
		if not result.get("ok",false) or not result.get("state") is Dictionary:
			status.text=result.get("error","未支援的命令")
			return false
		if result.get("rngCalls",-1)!=sampled.size() or saves.state_hash(input)!=immutable or saves.state_hash(state)!=immutable:
			status.text="操作的實際亂數或來源交易驗證不一致，保留原進度。"
			return false
		var next:Dictionary=result["state"]
		var received:Dictionary=saves.normalized_selector(selector)
		var record_mode:bool=not sampled.is_empty() or selector.get("kind") in ["source-link","push","party"] or saves.contract_for_commands(accepted_commands)==saves.RECORDED_REPLAY_VERSION
		if record_mode:received=saves.command_record(selector,sampled,saves.state_hash(next))
		if not replay_blocked:
			if received.is_empty() or accepted_commands.size()>=saves.MAX_COMMANDS:replay_blocked=true
			else:accepted_commands.append(received)
		state=next
	var rendered=_render()
	if rendered and replay_blocked:status.text+="｜目前記錄超出安全存檔範圍。"
	if rendered and selector.get("kind")=="transact":
		var last: Dictionary=state["pack"]["book"].back()
		status.text=str(last["title"])+"｜"+str(last["balance"])+" G"
		var current_market:Dictionary=engine.inventory_status(state)
		if current_market.get("scope")=="post_truce_bread":status.text+="\n"+current_market["guidance"]
	return rendered

func _input(event: InputEvent) -> void:
	if journey_active:return
	if not event is InputEventKey or not event.pressed or state.is_empty() or confirmation.visible or _audio_modal_open():return
	if event.echo and event.is_action_pressed("ui_accept"):
		get_viewport().set_input_as_handled();return
	if event.keycode in [KEY_PAGEUP,KEY_PAGEDOWN]:
		var bar=body.get_v_scroll_bar()
		bar.value+=maxf(48,bar.page*0.9)*(1 if event.keycode==KEY_PAGEDOWN else -1)
		get_viewport().set_input_as_handled();return
	if not event.echo and not event.ctrl_pressed and not event.alt_pressed and not event.meta_pressed and event.keycode>=KEY_1 and event.keycode<=KEY_9:
		var n=event.keycode-KEY_1
		if n<options.get_child_count() and not options.get_child(n).disabled:
			get_viewport().set_input_as_handled()
			options.get_child(n).pressed.emit()
