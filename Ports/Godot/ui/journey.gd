extends Control
## G3 bounded continuation host through verified native routes. No CLI seed,
## JS import or serialized state. Entry/resume rebuilds native G2 + G3 replay.
const JourneyState=preload("res://runtime/journey/state.gd")
const SaveReplay=preload("res://runtime/chapter1/save_replay.gd")
const ProjectedVisual=preload("res://runtime/projected_journey_presentation.gd")
const OriginalAudioControls=preload("res://ui/original_audio_controls.gd")
var audio_session:Node
var audio_controls:Control
var projected_stage:Control
var projected_stage_slot:VBoxContainer
var projected_hearing_slot:HBoxContainer
var projected_stage_notice:Label
var _projected_media_requested:bool=false
var _projected_media_configured:bool=false
const JourneyReplay=preload("res://runtime/journey/save_replay.gd")
const BODY_SIZE=23
const READING_SIZES=[16,17,19,21,23]
const Journal=preload("res://ui/journey_journal.gd")
signal return_to_host_requested
var reading_size:int=BODY_SIZE
var font_picker:OptionButton
var journal_button:Button
var recap_button:Button
var journal_window:Window
var journal_text:RichTextLabel
var journal_close:Button
var return_button:Button
var return_dialog:ConfirmationDialog
var _journal_return_focus:Control
var _return_request_digest:String=""
var _saved_state_sha:String=""
var _saved_log_sha:String=""
var last_error:String=""
var _engine:RefCounted
var _state:Dictionary={}
var _snapshot_sha256:String=""
var _chapter_engine:RefCounted
var _g2_prologue:Array=[]
var _g2_commands:Array=[]
var _g2_terminal_sha:String=""
var _journey_entry_sha:String=""
var _accepted_journey:Array=[]
var _replay_blocked:bool=false
var journey_saves=JourneyReplay.new()
var save_slot:OptionButton
var save_button:Button
var load_button:Button
var _rng=RandomNumberGenerator.new()
var _pending:Dictionary={}
var _epoch:int=0
var title_label:Label
var speaker_label:Label
var body:RichTextLabel
var note:Label
var status:Label
var boundary:Label
var notice:Label
var save_notice:Label
var scroll:ScrollContainer
var options:VBoxContainer
var battle_panel:VBoxContainer
var player_battle:Label
var enemy_battle:Label
var player_meter:ProgressBar
var enemy_meter:ProgressBar
var final_panel:VBoxContainer
var final_summary:Label
var final_fates:VBoxContainer
var final_outlook:Label
var hearing_panel:VBoxContainer
var hearing_summary:Label
var hearing_case:Label
var hearing_outlook:Label
var hearing_draft:Label
var proof_slots:VBoxContainer
var hearing_record:Label
var confirmation:ConfirmationDialog
var _buttons:Array[Button]=[]

func _ready()->void:
	_rng.randomize()
	_build_ui()
	hide()
	set_process_input(false)

func _label(size:int=BODY_SIZE)->Label:
	var label=Label.new()
	label.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	_reading_font(label,size-BODY_SIZE)
	label.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	return label

func _build_ui()->void:
	var margin=MarginContainer.new()
	margin.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	for edge in ["left","top","right","bottom"]:margin.add_theme_constant_override("margin_"+edge,16)
	add_child(margin)
	var outer=VBoxContainer.new()
	outer.add_theme_constant_override("separation",10)
	margin.add_child(outer)
	notice=_label(18)
	notice.text="維納斯之夢｜G3 私人原生候選（已驗證的旅程、交鋒及結局路線）"
	outer.add_child(notice)
	status=_label(18)
	outer.add_child(status)
	var reading_controls=HFlowContainer.new()
	reading_controls.add_theme_constant_override("h_separation",8)
	reading_controls.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	outer.add_child(reading_controls)
	journal_button=Button.new()
	journal_button.text="朝聖者手記"
	journal_button.pressed.connect(func():_open_journal(false))
	reading_controls.add_child(journal_button)
	recap_button=Button.new()
	recap_button.text="對話回顧"
	recap_button.pressed.connect(func():_open_journal(true))
	reading_controls.add_child(recap_button)
	var size_label=_label(18)
	size_label.text="閱讀字級"
	# A short flow label must keep its natural width; autowrap gives a
	# one-pixel width and a six-line toolbar in Godot.
	size_label.autowrap_mode=TextServer.AUTOWRAP_OFF
	size_label.size_flags_horizontal=Control.SIZE_FILL
	reading_controls.add_child(size_label)
	font_picker=OptionButton.new()
	for size in READING_SIZES:font_picker.add_item(str(size),size)
	font_picker.select(READING_SIZES.find(reading_size))
	font_picker.item_selected.connect(func(index:int):set_reading_size(font_picker.get_item_id(index)))
	reading_controls.add_child(font_picker)
	audio_controls=OriginalAudioControls.new();reading_controls.add_child(audio_controls)
	scroll=ScrollContainer.new()
	scroll.size_flags_vertical=Control.SIZE_EXPAND_FILL
	scroll.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
	scroll.follow_focus=true
	outer.add_child(scroll)
	var column=VBoxContainer.new()
	column.add_theme_constant_override("separation",12)
	column.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	scroll.add_child(column)
	title_label=_label(26)
	column.add_child(title_label)
	projected_stage_slot=VBoxContainer.new()
	projected_stage_slot.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	projected_stage_slot.mouse_filter=Control.MOUSE_FILTER_IGNORE
	column.add_child(projected_stage_slot)
	projected_stage_slot.hide()
	projected_stage=ProjectedVisual.new()
	projected_stage_slot.add_child(projected_stage)
	projected_stage_notice=_label(16)
	projected_stage_notice.text="本場景原始圖像尚未通過媒體驗證；仍可閱讀及操作。"
	column.add_child(projected_stage_notice)
	projected_stage_notice.hide()
	speaker_label=_label()
	column.add_child(speaker_label)
	battle_panel=VBoxContainer.new()
	battle_panel.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	battle_panel.add_theme_constant_override("separation",6)
	column.add_child(battle_panel)
	player_battle=_label();battle_panel.add_child(player_battle)
	player_meter=ProgressBar.new();player_meter.show_percentage=false;player_meter.custom_minimum_size=Vector2(0,12);battle_panel.add_child(player_meter)
	enemy_battle=_label();battle_panel.add_child(enemy_battle)
	enemy_meter=ProgressBar.new();enemy_meter.show_percentage=false;enemy_meter.custom_minimum_size=Vector2(0,12);battle_panel.add_child(enemy_meter)
	battle_panel.hide()
	body=RichTextLabel.new()
	body.bbcode_enabled=false
	body.fit_content=true
	body.scroll_active=false
	body.selection_enabled=true
	body.focus_mode=Control.FOCUS_ALL
	body.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	_reading_font(body,0)
	column.add_child(body)
	note=_label()
	column.add_child(note)
	hearing_panel=VBoxContainer.new()
	hearing_panel.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	hearing_panel.add_theme_constant_override("separation",8)
	column.add_child(hearing_panel)
	projected_hearing_slot=HBoxContainer.new()
	projected_hearing_slot.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	projected_hearing_slot.mouse_filter=Control.MOUSE_FILTER_IGNORE
	hearing_panel.add_child(projected_hearing_slot)
	projected_hearing_slot.hide()
	hearing_summary=_label();hearing_panel.add_child(hearing_summary)
	hearing_case=_label();hearing_panel.add_child(hearing_case)
	hearing_outlook=_label();hearing_panel.add_child(hearing_outlook)
	hearing_draft=_label();hearing_panel.add_child(hearing_draft)
	proof_slots=VBoxContainer.new();proof_slots.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	proof_slots.add_theme_constant_override("separation",5);hearing_panel.add_child(proof_slots)
	hearing_record=_label(20);hearing_panel.add_child(hearing_record)
	hearing_panel.hide()
	final_panel=VBoxContainer.new()
	final_panel.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	final_panel.add_theme_constant_override("separation",10)
	column.add_child(final_panel)
	final_summary=_label();final_panel.add_child(final_summary)
	final_fates=VBoxContainer.new();final_fates.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	final_fates.add_theme_constant_override("separation",8);final_panel.add_child(final_fates)
	final_outlook=_label();final_panel.add_child(final_outlook)
	final_panel.hide()
	options=VBoxContainer.new()
	options.add_theme_constant_override("separation",10)
	options.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	column.add_child(options)
	boundary=_label(20)
	column.add_child(boundary)
	return_button=Button.new()
	return_button.text="回旅程入口"
	return_button.tooltip_text="回到第一章旅程入口。可讀取已儲存的旅程，或另啟新旅程。"
	return_button.custom_minimum_size=Vector2(0,48)
	return_button.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	_reading_font(return_button,0)
	return_button.pressed.connect(func():
		if return_button.visible and not return_button.disabled and not _modal_open():
			_original_operation("back");_request_return())
	column.add_child(return_button)
	return_button.hide()
	save_notice=_label(18)
	save_notice.text="旅程三個獨立儲存欄；已驗證的重播含實際亂數。第一部存檔不會變動。"
	outer.add_child(save_notice)
	var save_controls=HFlowContainer.new()
	save_controls.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	save_controls.add_theme_constant_override("h_separation",8)
	outer.add_child(save_controls)
	save_slot=OptionButton.new()
	for i in range(1,4):save_slot.add_item("旅程 "+str(i),i)
	save_controls.add_child(save_slot)
	save_button=Button.new()
	save_button.text="儲存旅程"
	save_button.pressed.connect(save_game)
	save_controls.add_child(save_button)
	load_button=Button.new()
	load_button.text="讀取旅程"
	load_button.pressed.connect(load_game)
	save_controls.add_child(load_button)
	_set_save_controls(false)
	confirmation=ConfirmationDialog.new()
	confirmation.title="確認目前選擇"
	confirmation.ok_button_text="繼續"
	confirmation.cancel_button_text="取消"
	confirmation.dialog_hide_on_ok=true
	confirmation.confirmed.connect(_confirmed)
	confirmation.canceled.connect(func():
		if not _pending.is_empty():_original_operation("back")
		_pending.clear())
	confirmation.close_requested.connect(func():_pending.clear())
	add_child(confirmation)
	_build_reading_window()
	return_dialog=ConfirmationDialog.new()
	return_dialog.title="回旅程入口？"
	return_dialog.ok_button_text="返回"
	return_dialog.cancel_button_text="繼續旅程"
	return_dialog.dialog_hide_on_ok=true
	return_dialog.confirmed.connect(_confirmed_return)
	return_dialog.canceled.connect(func():
		if not _return_request_digest.is_empty():_original_operation("back")
		_return_request_digest="")
	return_dialog.close_requested.connect(func():_return_request_digest="")
	add_child(return_dialog)

func _reading_font(control:Control,offset:int)->void:
	control.set_meta("reading_offset",offset)
	var name:String="normal_font_size" if control is RichTextLabel else "font_size"
	control.add_theme_font_size_override(name,maxi(13,reading_size+offset))

func _refresh_fonts(node:Node)->void:
	if node is Control and node.has_meta("reading_offset"):
		_reading_font(node,int(node.get_meta("reading_offset")))
	for child in node.get_children():_refresh_fonts(child)

func set_reading_size(size:int)->bool:
	if not size in READING_SIZES:return false
	reading_size=size
	_refresh_fonts(self)
	font_picker.select(READING_SIZES.find(size))
	return true

func _build_reading_window()->void:
	journal_window=Window.new()
	journal_window.title="朝聖者手記"
	journal_window.transient=true
	journal_window.exclusive=true
	journal_window.visible=false
	journal_window.min_size=Vector2i(300,260)
	journal_window.close_requested.connect(_close_journal)
	journal_window.window_input.connect(_journal_input)
	add_child(journal_window)
	var margin=MarginContainer.new()
	margin.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	for edge in ["left","top","right","bottom"]:margin.add_theme_constant_override("margin_"+edge,12)
	journal_window.add_child(margin)
	var layout=VBoxContainer.new()
	layout.add_theme_constant_override("separation",8)
	margin.add_child(layout)
	journal_text=RichTextLabel.new()
	journal_text.bbcode_enabled=false
	journal_text.fit_content=false
	journal_text.scroll_active=true
	journal_text.selection_enabled=true
	journal_text.focus_mode=Control.FOCUS_ALL
	journal_text.size_flags_vertical=Control.SIZE_EXPAND_FILL
	_reading_font(journal_text,0)
	layout.add_child(journal_text)
	journal_close=Button.new()
	journal_close.text="關閉"
	journal_close.custom_minimum_size=Vector2(0,44)
	journal_close.pressed.connect(_close_journal)
	layout.add_child(journal_close)

func audio_settings_allowed()->bool:return is_visible_in_tree() and not _state.is_empty() and not _modal_open()

func _modal_open()->bool:
	return confirmation.visible or journal_window.visible or return_dialog.visible or font_picker.get_popup().visible or save_slot.get_popup().visible or (is_instance_valid(audio_controls) and audio_controls.modal_open())

func _open_journal(recap:bool)->void:
	if _state.is_empty() or _modal_open():return
	_original_operation("paper")
	_journal_return_focus=recap_button if recap else journal_button
	journal_window.title="對話回顧" if recap else "朝聖者手記"
	journal_text.text=Journal.recap(_state) if recap else Journal.project(_state,_engine.book)
	journal_text.scroll_to_line(0)
	journal_window.popup_centered_clamped(Vector2i(760,540),0.88)
	journal_text.grab_focus()

func _close_journal()->void:
	if journal_window.visible:_original_operation("back")
	journal_window.hide()
	if is_instance_valid(_journal_return_focus):_journal_return_focus.grab_focus()

func _journal_input(event:InputEvent)->void:
	if event is InputEventKey and event.pressed and event.keycode==KEY_ESCAPE:
		journal_window.set_input_as_handled()
		_close_journal()

func _log_digest()->String:
	return JSON.stringify(_accepted_journey).sha256_text()

func has_unsaved_progress()->bool:
	return _engine!=null and not _state.is_empty() and (_replay_blocked or _saved_state_sha!=_engine.fingerprint(_state) or _saved_log_sha!=_log_digest())

func _mark_saved()->void:
	_saved_state_sha=_engine.fingerprint(_state)
	_saved_log_sha=_log_digest()

func _return_digest()->String:
	return _engine.fingerprint(_state)+":"+_log_digest()

func _request_return()->void:
	if _state.is_empty() or not final_panel.visible or _modal_open():return
	if has_unsaved_progress():
		_return_request_digest=_return_digest()
		return_dialog.dialog_text="尚未儲存的旅程進度將不保留。已儲存的欄位不會改動。"
		return_dialog.popup_centered()
		return
	return_to_host_requested.emit()

func _confirmed_return()->void:
	var confirmed_digest:String=_return_request_digest
	_return_request_digest=""
	if _state.is_empty() or not final_panel.visible or confirmed_digest.is_empty() or confirmed_digest!=_return_digest():return
	return_to_host_requested.emit()

## Only called from the owning chapter host with prevalidated player data
## and independently pinned descriptor, before any live journey begins.
func configure_projected_media(snapshot:String,identity:String,descriptor:String,pin:String)->bool:
	if not is_node_ready() or not _state.is_empty():return false
	_projected_media_requested=true
	_projected_media_configured=projected_stage.open_projected(snapshot,identity,descriptor,pin)
	return _projected_media_configured

## The owning chapter host passes the one validated original sound service
## before an independently replay-verified journey is begun/resumed.
func attach_projected_audio(shared:Node)->bool:
	if not is_node_ready() or not _state.is_empty() or not is_instance_valid(shared) or not shared.configured:return false
	audio_session=shared;audio_controls.bind_audio(audio_session,self);return true

func _original_operation(category:String)->void:
	if is_instance_valid(audio_session):audio_session.source_operation(self,category)

func _sync_original_audio(restoring:bool=false)->void:
	if is_instance_valid(audio_session) and audio_session.configured and _engine!=null:
		audio_session.sync_journey(self,projected_stage,_state,_engine.fingerprint(_state),restoring)

func _exit_tree()->void:
	if is_instance_valid(audio_session):audio_session.release_owner(self)

func _refresh_projected_media()->void:
	projected_stage_slot.hide()
	projected_hearing_slot.hide()
	projected_stage_notice.hide()
	if not _projected_media_requested:
		projected_stage.clear()
		return
	if not _projected_media_configured or projected_stage.snapshot_sha256!=_snapshot_sha256 or not projected_stage.mount(_state):
		projected_stage.clear()
		projected_stage_notice.show()
		return
	var frame:Dictionary=projected_stage.frame_metadata()
	var target:Control=projected_hearing_slot if frame["hearingBoard"] else projected_stage_slot
	if projected_stage.get_parent()!=target:
		projected_stage.reparent(target,false)
	target.show()

func projected_media_metadata()->Dictionary:
	return {"requested":_projected_media_requested,"configured":_projected_media_configured,"frame":projected_stage.frame_metadata() if is_instance_valid(projected_stage) else {},"error":projected_stage.last_error if is_instance_valid(projected_stage) else ""}

func _refuse(reason:String)->bool:
	last_error=reason if not reason.is_empty() else "旅程操作未通過驗證。"
	if is_node_ready():status.text=last_error
	return false

func _exact_result(module:RefCounted,result:Dictionary,identity:String)->bool:
	return result.get("ok",false) and result.get("state") is Dictionary and result.get("requiresWorldSync",true)==false and result.get("snapshotSha256")==identity and result.get("stateSha256")==module.fingerprint(result["state"])

func start_from_end(chapter_engine:RefCounted,terminal:Dictionary,prologue_choices:Array,commands:Array)->bool:
	# The owning G2 host provides its actual live saved replay. Rebuild it
	# independently to prevent a coherent but invented terminal dictionary.
	if not is_node_ready():return _refuse("旅程介面尚未完成初始化。")
	if not _state.is_empty():return _refuse("旅程已開始；不能由另一個終幕覆寫。")
	if chapter_engine==null or not chapter_engine.has_method("eligible_for_arc") or not chapter_engine.eligible_for_arc(terminal):return _refuse("第一章尚未抵達可延續的實際終幕。")
	var identity:String=chapter_engine.reader.snapshot_sha256
	var path:String=chapter_engine.snapshot_path
	if identity.length()!=64 or path.is_empty() or FileAccess.get_sha256(path)!=identity:return _refuse("第一章的已驗證來源與旅程來源不一致。")
	var saves=SaveReplay.new()
	var original:String=saves.state_hash(terminal)
	var rebuilt:Dictionary=saves.replay(chapter_engine,prologue_choices,commands)
	if rebuilt.is_empty() or rebuilt.get("phase")!="chapter1" or not rebuilt.get("state") is Dictionary or saves.state_hash(rebuilt["state"])!=original or saves.state_hash(terminal)!=original or not chapter_engine.eligible_for_arc(rebuilt["state"]):
		return _refuse("無法重建同一條第一章終幕路線；不開始旅程。 "+saves.last_error)
	var module=JourneyState.new()
	if not module.load_snapshot(path,identity):return _refuse(module.last_error)
	var result:Dictionary=module.begin_from_chapter1(rebuilt["state"])
	if not _exact_result(module,result,identity) or result.get("rngCalls",-1)!=0:return _refuse(result.get("error","旅程交接狀態尚未驗收。"))
	if saves.state_hash(rebuilt["state"])!=original or saves.state_hash(terminal)!=original:return _refuse("旅程交接改變了第一章原始狀態。")
	var next:Dictionary=result["state"]
	var arc:Dictionary=next.get("arc",{})
	if next.get("node")!="journey" or arc.get("part")!=2 or arc.get("id")!="out" or arc.get("sample",false) or arc.get("season")!=0:return _refuse("旅程交接不是原版第一站。")
	var first:Dictionary=module.view(next)
	if not _renderable(first):return _refuse(first.get("error","第一站尚未驗收。"))
	_engine=module
	_snapshot_sha256=identity
	_chapter_engine=chapter_engine
	_g2_prologue=rebuilt["prologueChoices"].duplicate(true)
	_g2_commands=rebuilt["commands"].duplicate(true)
	_g2_terminal_sha=original
	_journey_entry_sha=result["stateSha256"]
	_accepted_journey=[]
	_replay_blocked=false
	_saved_state_sha=""
	_saved_log_sha=""
	_state=next.duplicate(true)
	_pending.clear()
	_set_save_controls(true)
	last_error=""
	show()
	set_process_input(true)
	_render(first["scene"])
	return true

func _set_save_controls(enabled:bool)->void:
	save_slot.disabled=not enabled
	save_button.disabled=not enabled
	load_button.disabled=not enabled

func accepted_journey_snapshot()->Array:
	return _accepted_journey.duplicate(true)

func save_game()->bool:
	if _chapter_engine==null or _state.is_empty() or save_button.disabled:return false
	if _modal_open() or not _pending.is_empty():return _refuse("請先完成或取消目前選擇。")
	if _replay_blocked:return _refuse("目前旅程紀錄超出安全重播範圍，無法儲存。")
	if not journey_saves.write_file(_chapter_engine,save_slot.get_selected_id(),_g2_prologue,_g2_commands,_g2_terminal_sha,_journey_entry_sha,_accepted_journey,_state):
		return _refuse(journey_saves.last_error)
	_mark_saved()
	last_error=""
	status.text="已儲存旅程｜儲存欄 "+str(save_slot.get_selected_id())
	return true

func _install_restored(chapter_engine:RefCounted,restored:Dictionary,slot:int)->bool:
	if restored.is_empty():return _refuse(journey_saves.last_error)
	var module:RefCounted=restored["module"]
	var next:Dictionary=restored["state"]
	var identity:String=chapter_engine.reader.snapshot_sha256
	if not _is_in_scope(next) or module.snapshot_sha256!=identity:
		return _refuse("此旅程儲存欄超出目前介面已驗收範圍。")
	var view:Dictionary=module.view(next)
	if not _renderable(view):return _refuse("旅程儲存欄終點無法安全呈現。")
	# Install only a replay that has passed every source, RNG, state and
	# current interface boundary check; a failed load leaves live state intact.
	_engine=module
	_chapter_engine=chapter_engine
	_snapshot_sha256=identity
	_g2_prologue=restored["prologueChoices"].duplicate(true)
	_g2_commands=restored["chapterCommands"].duplicate(true)
	_g2_terminal_sha=restored["terminalSha256"]
	_journey_entry_sha=restored["entrySha256"]
	_accepted_journey=restored["journeyCommands"].duplicate(true)
	_replay_blocked=false
	_state=next.duplicate(true)
	_mark_saved()
	_pending.clear()
	confirmation.hide()
	save_slot.select(slot-1)
	_set_save_controls(true)
	last_error=""
	show()
	set_process_input(true)
	_render(view["scene"],"",true)
	status.text+="｜已讀取旅程 "+str(slot)
	return true

func resume_from_slot(chapter_engine:RefCounted,slot:int)->bool:
	# Called from the startup G2 host. No prepared terminal or external
	# state input: the G3 record itself must reconstruct G2 then G3 exactly.
	if not is_node_ready() or not _state.is_empty():return _refuse("旅程介面已開始或尚未初始化。")
	var restored:Dictionary=journey_saves.read_file(chapter_engine,slot)
	return _install_restored(chapter_engine,restored,slot)

func load_game()->bool:
	if _chapter_engine==null or _state.is_empty() or load_button.disabled:return false
	if _modal_open() or not _pending.is_empty():return _refuse("請先完成或取消目前選擇。")
	var slot:int=save_slot.get_selected_id()
	var restored:Dictionary=journey_saves.read_file(_chapter_engine,slot)
	return _install_restored(_chapter_engine,restored,slot)

func state_snapshot()->Dictionary:
	# Host/test callers receive only a detached native snapshot, never a way
	# to inject a different live state or start from an editor sample.
	return _state.duplicate(true)

func _is_in_scope(state:Dictionary)->bool:
	var arc:Variant=state.get("arc")
	if state.get("node")!="journey" or not arc is Dictionary or arc.get("sample",false):return false
	if arc.has("fight"):
		var fight:Variant=arc["fight"]
		return fight is Dictionary and ((arc.get("part")==3 and arc.get("id")=="breakout" and fight.get("n")==4) or (arc.get("part")==4 and arc.get("id")=="gate" and fight.get("n")==8) or (arc.get("part")==4 and arc.get("id")=="choice" and fight.get("n")==9))
	if arc.has("final"):return arc.get("id")=="final" and ((arc.get("part")==2 and arc.get("final")=="mortal") or (arc.get("part")==4 and arc.get("final") in ["salvation","sacrifice","power","possession","fanaticism","pure_love","mutual_fall","godslayer","desecration"]))
	return (arc.get("part")==2 and arc.get("id") in ["out","work","forge","god","village","tale","feast","night","ledger","sea","call"]) or (arc.get("part")==3 and arc.get("id") in ["report","scarlet","wedding","sword","apple","mirror","prepare","trial","breakout","wax","rain","king","deal"]) or (arc.get("part")==4 and arc.get("id") in ["north","crossing","palace","letter","horse","gate","cassius","hearth","answer","choice","control"])

func _renderable(result:Dictionary)->bool:
	if not result.get("ok",false) or not result.get("scene") is Dictionary:return false
	var sc:Dictionary=result["scene"]
	for field in ["title","speaker","text","note"]:
		if not sc.get(field) is String:return false
	if not sc.get("options") is Array:return false
	if sc.get("node")=="final":
		if not sc.get("after") is Dictionary or not sc.get("outlook") is String:return false
		for code in ["ELN","PHL","VER","LUC","LOI"]:
			if not sc["after"].get(code) is String:return false
	if sc.get("node")=="trial":
		var h:Variant=sc.get("hearing")
		if not h is Dictionary or not h.get("slots") is Array or h["slots"].size()!=6 or not h.get("draft") is Array:return false
		for field in ["name","charge","ask","term","outlook"]:
			if not h.get(field) is String:return false
		for field in ["round","totalRounds","score","threshold","weight","heldCount"]:
			if not h.get(field) is int:return false
		for slot in h["slots"]:
			if not slot is Dictionary or not slot.get("held") is bool or not slot.get("label") is String:return false
			if slot["held"] and (not slot.get("id") is String or not slot.get("source") is String or not slot.get("selected") is int or not slot.get("available") is bool):return false
			if not slot["held"] and (slot.has("id") or slot.has("source")):return false
	for opt in sc["options"]:
		if not opt is Dictionary or not opt.get("selector") is Dictionary or not opt.get("label") is String or not opt.get("available") is bool or not opt.get("supported") is bool:return false
	return true

func _shortcut(option:Dictionary,ordinal:int,scene:Dictionary)->int:
	# Original board375 uses stable evidence numbers 1–6; pass 7, submit
	# 8. They must not shift when other held slots are temporarily idle.
	if scene.get("node")!="trial":return ordinal if ordinal<=9 else 0
	var key:String=option["selector"]["choiceId"].split("/")[-1]
	if key=="pass":return 7
	if key=="submit":return 8
	var slots:Array=scene["hearing"]["slots"]
	for i in range(slots.size()):
		if slots[i]["held"] and key=="proof_"+slots[i]["id"]:return i+1
	return 0

func _sign(value:int)->String:
	return "+"+str(value) if value>0 else str(value).replace("-","−")

func _clear_proofs()->void:
	for child in proof_slots.get_children():
		proof_slots.remove_child(child);child.queue_free()

func _proof_panel(scene:Dictionary)->void:
	# The board and journal disclose only currently held evidence and actual
	# submitted past record pairs. Required pairs and future cases never appear.
	_clear_proofs()
	var arc:Dictionary=_state["arc"]
	var active:bool=arc["id"] in ["prepare","trial","breakout"] and not arc.has("fight")
	hearing_panel.visible=active
	hearing_summary.text="";hearing_case.text="";hearing_outlook.text="";hearing_draft.text="";hearing_record.text=""
	if not active:return
	var source:Dictionary=_engine.book["content"]["journey"]
	var hearing:Dictionary=source["hearing"]
	var h:Dictionary=scene.get("hearing",{})
	var slots:Array=[]
	if not h.is_empty():
		hearing_summary.text="第 "+str(h["round"])+"／"+str(h["totalRounds"])+" 輪　｜　公信力 "+_sign(h["score"])+"　｜　翻盤 "+_sign(h["threshold"])+"　｜　持有 "+str(h["heldCount"])+"／6"
		hearing_case.text=h["name"]+"\n"+h["ask"]+"\n關鍵詞："+h["term"]+"\n採信 +"+str(h["weight"])+"　·　錯配或留白不加分。三輪都採信才可翻盤。"
		hearing_outlook.text=h["outlook"]
		var draft:Array=h["draft"]
		hearing_draft.text="待拍證　"+str(draft.size())+"／2　"+(draft[0] if draft.size()>0 else "選第一件")+" ↔ "+(draft[1] if draft.size()>1 else "選第二件")+"\n點右頁兩件證物連線。再點已選項可撤回，拍出才會結算。"+("洗名硯讓異文顯色。" if h.get("inkstone",false) else "")
		slots=h["slots"]
	else:
		var held_count:int=arc["exhibits"].count(true)
		hearing_summary.text=("已完成 "+str(arc["round"])+"／3 輪　｜　" if arc["id"]=="breakout" else "")+"公信力 "+_sign(arc["score"])+"　｜　翻盤 "+_sign(hearing["threshold"])+"　｜　持有 "+str(held_count)+"／6"
		if arc["id"]=="prepare":hearing_summary.text+="　｜　尚可奔走 "+str(int(hearing["limit"])-int(arc.get("tasks",0)))+" 次"
		for i in range(6):
			if arc["exhibits"][i]:
				slots.append({"held":true,"label":source["exhibits"][i],"source":hearing["sources"][arc["proofSources"][i]],"selected":0,"available":false})
			else:slots.append({"held":false,"label":"未收錄的證物"})
	for i in range(slots.size()):
		var slot:Dictionary=slots[i]
		var label=_label()
		var copy:String=str(i+1)+". "+slot["label"]
		if slot["held"]:
			copy+="\n"+slot["source"]
			if not h.is_empty():
				if slot["selected"]>0:copy+="　·　已連線 "+str(slot["selected"])
				elif not slot["available"]:copy+="　·　待拍證已滿"
		label.text=copy
		proof_slots.add_child(label)
	var records:Array[String]=[]
	for item in arc["trialRecord"]:
		var selected:Array[String]=[]
		for index in item["pair"]:selected.append(source["exhibits"][int(index)])
		records.append(source["trials"][int(item["round"])][0]+"　"+hearing["result"][item["result"]]+"　+"+str(int(item["delta"]))+("　"+"、".join(selected) if not selected.is_empty() else ""))
	if not records.is_empty():hearing_record.text="終審紀錄\n"+"\n".join(records)
	for child in [hearing_case,hearing_outlook,hearing_draft,hearing_record]:child.visible=not child.text.is_empty()

func _resources()->void:
	var arc:Dictionary=_state["arc"]
	var part:int=int(arc["part"])
	var parts:Array[String]=[str(arc["date"]),"第 "+str(int(arc["season"])+1)+" 季" if part==2 else "第"+["〇","一","二","三","四"][part]+"部",str(_state["gold"])+" G","疲憊 "+str(arc["stress"])]
	if arc.has("fight"):parts.append("交鋒　·　第 "+str(arc["fight"]["turn"])+" 回合")
	else:parts.append("HP "+str(_state["hp"])+"/"+str(_state["maxhp"]))
	if part==2 and arc["id"] in ["village","tale","feast"]:parts.append("主行動 "+str(arc["main"])+"｜短時 "+str(arc["short"]))
	if part==4 and arc.get("day")!=null and not arc.has("fight") and not arc.has("final"):
		var day:int=mini(3,int(arc["day"]))
		if arc["args"].get("stance") in ["war","mediate"]:parts.append("官道 "+str([1,12,24,35][day])+" 日　新屍 "+str(arc["corpses"])+"%")
		else:parts.append("雪線 "+str([1,5,9,12][day])+" 日　隱蔽 "+str(arc["cover"])+" ／ 3")
	status.text="｜".join(parts)

func _battle_view()->void:
	var arc:Dictionary=_state["arc"]
	battle_panel.visible=arc.has("fight")
	player_battle.text="";enemy_battle.text=""
	if not battle_panel.visible:return
	var fight:Dictionary=arc["fight"]
	# Encounter view's source speaker contains the actual turn forecast and
	# source body contains the actual combat log. Never infer a future command.
	player_battle.text="旅人　"+str(fight["life"])+" / "+str(fight["full"])+"\n資源 "+str(fight["energy"])+" / "+("5" if fight.get("fear",0) else "6")+"　奧義 "+str(fight["will"])+"%　包紮 "+str(fight["meds"])
	enemy_battle.text="對手　"+str(fight["hp"])+" / "+str(fight["max"])+"\n破勢 "+str(fight["poise"])+" / "+str(fight["cap"])+("　盾 "+str(fight["shield"])+"　柱 "+str(fight["runes"]) if fight["n"]==8 else "")
	player_meter.max_value=fight["full"];player_meter.value=fight["life"]
	enemy_meter.max_value=fight["max"];enemy_meter.value=fight["hp"]

func _final_view(scene:Dictionary)->void:
	for child in final_fates.get_children():
		final_fates.remove_child(child);child.queue_free()
	var arc:Dictionary=_state["arc"]
	final_panel.visible=arc.get("id")=="final" and arc.has("final")
	final_summary.text="";final_outlook.text=""
	if not final_panel.visible:return
	final_summary.text="終局已收錄　｜　"+("公審未開始（公信力初值 "+_sign(arc["score"])+"）" if arc["round"]==0 else "公信力 "+_sign(arc["score"]))+"　｜　維納斯的同意 "+str(_state["VenusState"]["venus_consent"])+"／6"
	## Exact peer captions in Source/campaign.js arcPage (LOI is not in the four-companion city table).
	var names:Dictionary={"ELN":"艾莉諾","PHL":"菲洛","VER":"薇拉","LUC":"路西恩","LOI":"洛茵"}
	for code in ["ELN","PHL","VER","LUC","LOI"]:
		var label=_label()
		label.text=names[code]+"　"+scene["after"][code]
		final_fates.add_child(label)
	final_outlook.text=("北境之後\n"+scene["outlook"]+"\n" if not scene["outlook"].is_empty() else "")+("後續故事具備延續資格；下一部尚未驗收，暫不開放。" if _state["Arc2_WorldSeed"]["eligible"] else "")
	final_outlook.visible=not final_outlook.text.is_empty()

func _clear_options()->void:
	_buttons.clear()
	for child in options.get_children():
		options.remove_child(child)
		child.queue_free()

func _render(scene:Dictionary,proof_focus_id:String="",restoring_audio:bool=false)->void:
	_epoch+=1
	_clear_options()
	title_label.text=scene["title"]
	speaker_label.text=scene["speaker"]
	body.text=scene["text"]
	note.text=scene["note"]
	note.visible=not note.text.is_empty()
	_resources()
	_battle_view()
	_proof_panel(scene)
	_final_view(scene)
	_refresh_projected_media()
	_sync_original_audio(restoring_audio)
	return_button.visible=final_panel.visible
	var ordinal:int=0
	var enabled_count:int=0
	var focus_target:Button=null
	for option in scene["options"]:
		ordinal+=1
		var row=VBoxContainer.new()
		row.size_flags_horizontal=Control.SIZE_EXPAND_FILL
		row.add_theme_constant_override("separation",4)
		options.add_child(row)
		var b=Button.new()
		var shortcut:int=_shortcut(option,ordinal,scene)
		b.text=(str(shortcut)+". " if shortcut>0 else "")+option["label"]
		_reading_font(b,0)
		b.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
		b.custom_minimum_size=Vector2(0,48)
		b.size_flags_horizontal=Control.SIZE_EXPAND_FILL
		b.focus_mode=Control.FOCUS_ALL
		b.disabled=not (option["available"] and option["supported"])
		b.set_meta("source_option",option.duplicate(true))
		b.set_meta("shortcut",shortcut)
		var selector:Dictionary=option["selector"].duplicate(true)
		var epoch:int=_epoch
		b.pressed.connect(func():
			if epoch==_epoch and not b.disabled and not _modal_open():
				if is_instance_valid(audio_session):audio_session.source_selector(self,selector)
				request_command(selector))
		row.add_child(b)
		_buttons.append(b)
		if not b.disabled:
			enabled_count+=1
			if not proof_focus_id.is_empty() and selector.get("choiceId")==proof_focus_id:focus_target=b
		var hints:Array[String]=[]
		for field in ["hint","warning"]:
			if not str(option.get(field,"")).is_empty():hints.append(str(option[field]))
		if b.disabled:
			var reason:String=str(option.get("reason",""))
			hints.append("此候選尚未驗收，暫不可選。"+(" "+reason if not reason.is_empty() else ""))
		b.tooltip_text="\n".join(hints)
		if not hints.is_empty():
			var detail=_label(18)
			detail.text="\n".join(hints)
			row.add_child(detail)
	boundary.visible=enabled_count==0
	boundary.text=(("此原版結局已收錄。回溯與下一部尚未驗收，暫不能開始。" if _state["Arc2_WorldSeed"]["eligible"] else "此原版結局已收錄。此結局不具備下一部延續資格；回溯尚未驗收。") if _state["arc"].get("id")=="final" else "已抵達目前驗收範圍的邊界。所有原版後續選擇仍列出，但尚不能執行。") if enabled_count==0 else ""
	if focus_target!=null:
		# Original web focusProof375 keeps the same semantic proof in view.
		# The new native button owns the fresh ordered-draft stamp; never keep
		# or replay the old selector, and never apply a second action.
		focus_target.grab_focus()
		_restore_proof_focus(_epoch,proof_focus_id)
	else:
		# A genuinely new scene starts at the beginning; Tab reaches options.
		body.grab_focus()
		scroll.set_deferred("scroll_vertical",0)

func _restore_proof_focus(epoch:int,choice_id:String)->void:
	# The rebuilt row needs one layout frame before ensuring its position.
	# Ignore a delayed request if a newer actual action already rendered.
	await get_tree().process_frame
	if not is_inside_tree() or epoch!=_epoch or not is_visible_in_tree():return
	for b in _buttons:
		if not b.disabled and b.get_meta("source_option")["selector"].get("choiceId")==choice_id:
			scroll.ensure_control_visible(b)
			return

func _current_option(selector:Dictionary)->Dictionary:
	if _engine==null or _state.is_empty() or not _is_in_scope(_state):return {}
	var result:Dictionary=_engine.view(_state)
	if not _renderable(result):return {}
	for option in result["scene"]["options"]:
		if option["selector"]==selector:return option
	return {}

func request_command(selector:Dictionary)->bool:
	if _modal_open():return _refuse("請先完成或取消目前選擇。")
	var option:Dictionary=_current_option(selector)
	if option.is_empty() or not option["available"] or not option["supported"]:return _refuse("此選擇在目前場景未驗收或已不可用。")
	var warning:String=option.get("warning","")
	if not warning.is_empty():
		_pending={"selector":selector.duplicate(true),"stateSha256":_engine.fingerprint(_state),"epoch":_epoch}
		confirmation.dialog_text=warning
		confirmation.popup_centered()
		return true
	return _commit(selector)

func _confirmed()->void:
	var pending=_pending.duplicate(true)
	_pending.clear()
	if pending.is_empty() or pending.get("epoch")!=_epoch or pending.get("stateSha256")!=_engine.fingerprint(_state):
		_refuse("選擇已不適用於目前場景。")
		return
	_commit(pending["selector"])

func _commit(selector:Dictionary)->bool:
	var option:Dictionary=_current_option(selector)
	if option.is_empty() or not option["available"] or not option["supported"]:return _refuse("此選擇在目前場景未驗收或已不可用。")
	var original:String=_engine.fingerprint(_state)
	var input:Dictionary=_state.duplicate(true)
	var calls:Array=[0]
	var sampled:Array=[]
	var draw=func()->float:
		calls[0]+=1
		# JS Math.random is [0,1). Use arithmetic to avoid GDScript's
		# rounding of a long literal to 1. Store actual consumed double bits.
		var actual:float=minf(_rng.randf(),1.0-0.0000000000000001)
		sampled.append(journey_saves.encode_draw(actual))
		return actual
	var result:Dictionary=_engine.apply(input,selector,draw)
	if not _exact_result(_engine,result,_snapshot_sha256) or result.get("rngCalls",-1)!=calls[0] or _engine.fingerprint(input)!=original or _engine.fingerprint(_state)!=original:
		return _refuse(result.get("error","未驗收的旅程交易已拒絕。"))
	var next:Dictionary=result["state"]
	if not _is_in_scope(next):return _refuse("後續旅程或交鋒的實際進入路線尚未驗收。")
	var next_view:Dictionary=_engine.view(next)
	if not _renderable(next_view):return _refuse(next_view.get("error","下一幕尚未驗收，保留目前場景。"))
	var record:Dictionary=journey_saves.command_record(selector,sampled,result["stateSha256"])
	if not _replay_blocked:
		if record.is_empty() or _accepted_journey.size()>=JourneyReplay.MAX_COMMANDS:
			_replay_blocked=true
		else:
			_accepted_journey.append(record)
	var proof_focus_id:String=""
	var before_arc:Dictionary=_state["arc"]
	var after_arc:Dictionary=next["arc"]
	var id:String=str(selector.get("choiceId",""))
	if before_arc["id"]=="trial" and after_arc["id"]=="trial" and before_arc["round"]==after_arc["round"] and id.contains("/proof_"):
		proof_focus_id=id
	_state=next.duplicate(true)
	last_error=""
	_render(next_view["scene"],proof_focus_id)
	if _replay_blocked:status.text+="｜目前旅程記錄超出可安全儲存範圍。"
	return true

func _input(event:InputEvent)->void:
	if not is_visible_in_tree() or _state.is_empty() or _modal_open() or not event is InputEventKey or not event.pressed:return
	if event.echo and event.is_action_pressed("ui_accept"):
		get_viewport().set_input_as_handled();return
	if event.keycode in [KEY_PAGEUP,KEY_PAGEDOWN]:
		var bar=scroll.get_v_scroll_bar()
		bar.value+=maxf(48,bar.page*0.9)*(1 if event.keycode==KEY_PAGEDOWN else -1)
		get_viewport().set_input_as_handled()
		return
	if not event.echo and not event.ctrl_pressed and not event.alt_pressed and not event.meta_pressed and event.keycode>=KEY_1 and event.keycode<=KEY_9:
		var number:int=event.keycode-KEY_1+1
		for b in _buttons:
			if b.get_meta("shortcut")==number:
				get_viewport().set_input_as_handled()
				if not b.disabled:b.pressed.emit()
				return
