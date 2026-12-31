extends Control
## Minimal private G1 UI: native text and choices. No unapproved media.

const EngineReader=preload("res://runtime/prologue.gd")
const SaveIdentity=preload("res://runtime/save_identity.gd")
var engine=EngineReader.new()
var saves=SaveIdentity.new()
var state: Dictionary={}
var choice_path: Array=[]
var title_label: Label
var speaker_label: Label
var body: RichTextLabel
var status: Label
var options: VBoxContainer
var restart_button: Button
var save_button: Button
var load_button: Button

func _ready() -> void:
	_add_ui()
	var args=OS.get_cmdline_user_args()
	var snapshot_arg=args.find("--snapshot")
	var hash_arg=args.find("--sha256")
	if snapshot_arg>=0 and hash_arg>=0 and snapshot_arg+1<args.size() and hash_arg+1<args.size():
		configure(args[snapshot_arg+1],args[hash_arg+1])
	else:
		status.text="需要已建置的 venus.json 與其 SHA-256。僅供私人 G1 驗證。"
		_update_controls(false)

func _add_ui() -> void:
	var margin=MarginContainer.new()
	margin.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	for edge in ["left","right","top","bottom"]:
		margin.add_theme_constant_override("margin_"+edge,24)
	add_child(margin)
	var column=VBoxContainer.new()
	column.add_theme_constant_override("separation",12)
	margin.add_child(column)
	var notice=Label.new()
	notice.text="維納斯之夢｜Godot G1 私人原生驗證｜只到公會；不含正式美術、音訊或後續遊戲"
	notice.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	column.add_child(notice)
	title_label=Label.new()
	title_label.add_theme_font_size_override("font_size",28)
	title_label.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	column.add_child(title_label)
	speaker_label=Label.new()
	speaker_label.add_theme_font_size_override("font_size",20)
	column.add_child(speaker_label)
	body=RichTextLabel.new()
	body.bbcode_enabled=false
	body.focus_mode=Control.FOCUS_ALL
	body.scroll_active=true
	body.fit_content=false
	body.size_flags_vertical=Control.SIZE_EXPAND_FILL
	body.custom_minimum_size=Vector2(0,160)
	body.add_theme_font_size_override("normal_font_size",20)
	column.add_child(body)
	options=VBoxContainer.new()
	options.add_theme_constant_override("separation",6)
	column.add_child(options)
	var controls=HBoxContainer.new()
	column.add_child(controls)
	restart_button=Button.new()
	restart_button.text="重新開始 G1"
	restart_button.pressed.connect(restart)
	controls.add_child(restart_button)
	save_button=Button.new()
	save_button.text="儲存 G1"
	save_button.pressed.connect(_save)
	controls.add_child(save_button)
	load_button=Button.new()
	load_button.text="讀取 G1"
	load_button.pressed.connect(_load)
	controls.add_child(load_button)
	status=Label.new()
	status.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	column.add_child(status)

func _update_controls(enabled: bool) -> void:
	restart_button.disabled=not enabled
	save_button.disabled=not enabled
	load_button.disabled=not enabled

func _clear_options() -> void:
	for child in options.get_children():
		options.remove_child(child)
		child.queue_free()

func configure(snapshot: String, sha: String) -> bool:
	_clear_options()
	state.clear()
	choice_path.clear()
	title_label.text=""
	speaker_label.text=""
	body.text=""
	if not engine.load_snapshot(snapshot,sha):
		status.text=engine.last_error
		_update_controls(false)
		return false
	return restart()

func restart() -> bool:
	state=engine.start_run()
	choice_path=[]
	if state.is_empty():
		status.text=engine.last_error
		_update_controls(false)
		return false
	_update_controls(true)
	return _render()

func _render() -> bool:
	_clear_options()
	var view: Dictionary=engine.view(state)
	if view.is_empty():
		status.text=engine.last_error
		save_button.disabled=true
		return false
	title_label.text=view["title"]
	speaker_label.text=view["speaker"]
	body.text=view["text"]
	body.scroll_to_line(0)
	var ordinal=0
	for choice in view["choices"]:
		ordinal+=1
		var button=Button.new()
		var id: String=choice["choiceId"]
		button.text=str(ordinal)+". "+choice["text"]
		button.tooltip_text=choice["text"]
		button.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
		button.set_meta("choice_id",id)
		button.custom_minimum_size=Vector2(0,42)
		button.pressed.connect(func(): select_choice(id))
		options.add_child(button)
	status.text="已抵達公會；G1 到此結束，後續尚未移植。" if view["atBoundary"] else "場次 "+view["node"]+"｜來源 "+engine.snapshot_sha256.substr(0,12)
	save_button.disabled=false
	if options.get_child_count()>0:
		options.get_child(0).grab_focus()
	else:
		save_button.grab_focus()
	return true

func _input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or state.is_empty():
		return
	if event.echo and event.is_action_pressed("ui_accept"):
		get_viewport().set_input_as_handled()
		return
	if event.keycode in [KEY_PAGEUP,KEY_PAGEDOWN]:
		var bar=body.get_v_scroll_bar()
		bar.value+=maxf(48,bar.page*0.9)*(1 if event.keycode==KEY_PAGEDOWN else -1)
		get_viewport().set_input_as_handled()
		return
	if not event.echo and not event.ctrl_pressed and not event.alt_pressed and not event.meta_pressed and event.keycode>=KEY_1 and event.keycode<=KEY_9:
		var index=event.keycode-KEY_1
		if index<options.get_child_count():
			get_viewport().set_input_as_handled()
			select_choice(options.get_child(index).get_meta("choice_id"))

func _status_prefix() -> String:
	return "已抵達公會（G1 邊界）｜" if state.get("node")=="guild" else "場次 "+str(state.get("node",""))+"｜"

func select_choice(id: String) -> bool:
	var next: Dictionary=engine.advance(state,id)
	if next.is_empty():
		status.text=_status_prefix()+engine.last_error
		return false
	state=next
	choice_path.append(id)
	return _render()

func _save() -> void:
	if saves.write_file(engine,choice_path):
		status.text=_status_prefix()+"G1 獨立路徑存檔已寫入。"
	else:
		status.text=_status_prefix()+saves.last_error

func _load() -> void:
	var restored: Dictionary=saves.read_file(engine)
	if restored.is_empty():
		status.text=_status_prefix()+saves.last_error
		return
	state=restored["state"]
	choice_path=restored["choices"]
	if _render():
		status.text+="｜已讀取 G1 存檔"
