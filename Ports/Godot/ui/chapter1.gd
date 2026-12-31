extends Control
## Independent G2a private scene host; frozen G1 main.tscn untouched.
const ChapterEngine=preload("res://runtime/chapter1/engine.gd")
var engine=ChapterEngine.new()
var phase: String="prologue"
var state: Dictionary={}
var entry_path: Array=[]
var title_label: Label
var speaker_label: Label
var body: RichTextLabel
var options: VBoxContainer
var locations: HFlowContainer
var status: Label
var restart_button: Button
var schedule_button: Button
var schedule_text: RichTextLabel

func _ready() -> void:
	_build_ui()
	var args=OS.get_cmdline_user_args()
	var file=args.find("--snapshot")
	var sha=args.find("--sha256")
	if file>=0 and sha>=0 and file+1<args.size() and sha+1<args.size():
		configure(args[file+1],args[sha+1])
	else:
		status.text="需要已驗證的私人 snapshot 和 SHA-256。"
		restart_button.disabled=true

func _build_ui() -> void:
	var margin=MarginContainer.new()
	margin.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	for edge in ["left","right","top","bottom"]: margin.add_theme_constant_override("margin_"+edge,20)
	add_child(margin)
	var col=VBoxContainer.new()
	col.add_theme_constant_override("separation",8)
	margin.add_child(col)
	var notice=Label.new()
	notice.text="維納斯之夢｜G2a 私人登記薄切片；未驗收的操作不執行（非完整遊戲或玩家包）"
	notice.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	col.add_child(notice)
	title_label=Label.new();title_label.add_theme_font_size_override("font_size",26);col.add_child(title_label)
	speaker_label=Label.new();col.add_child(speaker_label)
	body=RichTextLabel.new();body.bbcode_enabled=false;body.focus_mode=Control.FOCUS_ALL;body.scroll_active=true
	body.size_flags_vertical=Control.SIZE_EXPAND_FILL;body.custom_minimum_size=Vector2(0,100);col.add_child(body)
	var option_scroller=ScrollContainer.new()
	option_scroller.custom_minimum_size=Vector2(0,190);option_scroller.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	col.add_child(option_scroller)
	options=VBoxContainer.new();options.size_flags_horizontal=Control.SIZE_EXPAND_FILL;option_scroller.add_child(options)
	locations=HFlowContainer.new();col.add_child(locations)
	schedule_button=Button.new()
	schedule_button.text="查看已驗證的目前行程"
	schedule_button.toggle_mode=true
	schedule_button.toggled.connect(func(on):schedule_text.visible=on and not schedule_text.text.is_empty())
	col.add_child(schedule_button)
	schedule_text=RichTextLabel.new()
	schedule_text.bbcode_enabled=false
	schedule_text.custom_minimum_size=Vector2(0,110)
	schedule_text.visible=false
	col.add_child(schedule_text)
	restart_button=Button.new()
	restart_button.text="重新開始（G2 原生存檔尚未接入）"
	restart_button.pressed.connect(restart)
	col.add_child(restart_button)
	status=Label.new();status.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;col.add_child(status)

func _clear(container: Container) -> void:
	for child in container.get_children():
		container.remove_child(child)
		child.queue_free()

func configure(snapshot: String,hash: String) -> bool:
	if not engine.load_snapshot(snapshot,hash):
		_clear(options);_clear(locations)
		status.text=engine.last_error
		restart_button.disabled=true
		return false
	return restart()

func install_city(validated_module: RefCounted) -> void:
	# Do not infer capability from the existence of a module file.
	engine.connect_city(validated_module)

func restart() -> bool:
	state=engine.reader.start_run()
	if state.is_empty():
		status.text=engine.reader.last_error
		return false
	phase="prologue"
	entry_path=[]
	restart_button.disabled=false
	return _render()

func _first_enabled() -> void:
	for child in options.get_children()+locations.get_children():
		if child is Button and not child.disabled:
			child.grab_focus()
			return
	restart_button.grab_focus()

func _button(out: Container,caption: String,selector: Dictionary,enabled: bool,reason: String="") -> void:
	var button=Button.new()
	button.text=caption
	button.disabled=not enabled
	button.tooltip_text=reason if not reason.is_empty() else caption
	button.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	button.set_meta("selector",selector.duplicate(true))
	button.pressed.connect(func(): command(selector))
	out.add_child(button)

func _render() -> bool:
	_clear(options);_clear(locations)
	schedule_button.disabled=true
	schedule_text.text=""
	schedule_text.visible=false
	if phase=="prologue":
		var view: Dictionary=engine.reader.view(state)
		if view.is_empty():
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
			return state.get("node")=="hub"
		var view: Dictionary=result["scene"]
		title_label.text=view["title"];speaker_label.text=view["speaker"];body.text=view["text"]
		var ordinal=0
		for option in view["options"]:
			ordinal+=1
			_button(options,str(ordinal)+". "+option["label"],option["selector"],
				option.get("available",false) and option.get("supported",false),option.get("reason",""))
		status.text="G2a｜"+state["node"]+"｜"+str(state["job"])+" / "+str(state["gold"])+" G｜action "+str(state["actions"])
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
	body.scroll_to_line(0)
	_first_enabled()
	return true

func command(selector: Dictionary) -> bool:
	if phase=="prologue":
		if selector.get("kind")!="choice" or not selector.get("choiceId") is String:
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
		var result: Dictionary=engine.apply(state,selector,func():return 0.5)
		if not result.get("ok",false):
			status.text=result.get("error","未支援的命令")
			return false
		state=result["state"]
	return _render()

func _input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or state.is_empty():return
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
			command(options.get_child(n).get_meta("selector"))
