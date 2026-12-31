extends HBoxContainer
## Accessible compact original audio settings; a shared session owns state.
## Separate preferences only: never story/save or source replay input.
var session:Node
var host_control:Control
var master:Button
var settings_button:Button
var settings_window:Window
var mute_check:CheckButton
var quiet_check:CheckButton
var fx_slider:HSlider
var choice_slider:HSlider
var ambience_slider:HSlider
var fx_value:Label
var choice_value:Label
var ambience_value:Label
var voice_picker:OptionButton
var sample_tap:Button
var sample_choice:Button
var close_button:Button
var status_label:Label
var _refreshing:bool=false
const VOICES=["page","wood","hide","soft","off"]
const VOICE_LABELS=["紙頁輕觸","木扣輕響","皮革輕按","指腹輕叩","選項靜音"]

func _ready()->void:
	add_theme_constant_override("separation",6)
	master=Button.new();master.text="聲音開";master.tooltip_text="原始遊戲全部靜音／解除";master.pressed.connect(_toggle_master);add_child(master)
	settings_button=Button.new();settings_button.text="原聲設定";settings_button.pressed.connect(open_settings);add_child(settings_button)
	_build_window();hide()
func _build_window()->void:
	settings_window=Window.new();settings_window.title="原始聲音設定";settings_window.transient=true;settings_window.exclusive=true;settings_window.visible=false
	settings_window.min_size=Vector2i(330,350);settings_window.close_requested.connect(close_settings);settings_window.window_input.connect(_window_input)
	add_child(settings_window)
	var margin=MarginContainer.new();margin.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	for edge in ["left","right","top","bottom"]:margin.add_theme_constant_override("margin_"+edge,12)
	settings_window.add_child(margin)
	var scroll=ScrollContainer.new();scroll.size_flags_horizontal=Control.SIZE_EXPAND_FILL;scroll.size_flags_vertical=Control.SIZE_EXPAND_FILL;scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED;scroll.follow_focus=true;margin.add_child(scroll)
	var layout=VBoxContainer.new();layout.size_flags_horizontal=Control.SIZE_EXPAND_FILL;layout.add_theme_constant_override("separation",8);scroll.add_child(layout)
	mute_check=CheckButton.new();mute_check.text="全部靜音";mute_check.toggled.connect(func(v):
		if not _refreshing and _valid():session.set_muted(host_control,v))
	layout.add_child(mute_check)
	quiet_check=CheckButton.new();quiet_check.text="減少動畫（不等於靜音）";quiet_check.toggled.connect(func(v):
		if not _refreshing and _valid():session.set_quiet(host_control,v))
	layout.add_child(quiet_check)
	var fx=_level(layout,"操作音效");fx_slider=fx[0];fx_value=fx[1]
	var choice=_level(layout,"劇情選項音效");choice_slider=choice[0];choice_value=choice[1]
	var bed=_level(layout,"場景環境音");ambience_slider=bed[0];ambience_value=bed[1]
	for slider in [fx_slider,choice_slider,ambience_slider]:slider.value_changed.connect(_levels_changed)
	var voice_label=Label.new();voice_label.text="劇情選項聲音";layout.add_child(voice_label)
	voice_picker=OptionButton.new()
	for label in VOICE_LABELS:voice_picker.add_item(label)
	voice_picker.item_selected.connect(_voice_selected);layout.add_child(voice_picker)
	var samples=HFlowContainer.new();layout.add_child(samples)
	sample_tap=Button.new();sample_tap.text="按鈕試聽";sample_tap.pressed.connect(func():
		if _valid():session.source_operation(host_control,"tap"))
	samples.add_child(sample_tap)
	sample_choice=Button.new();sample_choice.text="選項試聽";sample_choice.pressed.connect(func():
		if _valid():session.source_operation(host_control,"choice"))
	samples.add_child(sample_choice)
	status_label=Label.new();status_label.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;layout.add_child(status_label)
	close_button=Button.new();close_button.text="關閉";close_button.pressed.connect(close_settings);layout.add_child(close_button)
func _level(layout:VBoxContainer,label:String)->Array:
	var row=HBoxContainer.new();layout.add_child(row)
	var name_label=Label.new();name_label.text=label;name_label.size_flags_horizontal=Control.SIZE_EXPAND_FILL;row.add_child(name_label)
	var value=Label.new();value.text="0%";row.add_child(value)
	var slider=HSlider.new();slider.min_value=0;slider.max_value=100;slider.step=1;slider.focus_mode=Control.FOCUS_ALL
	slider.tooltip_text=label+"（0–100%）";slider.custom_minimum_size=Vector2(0,28);layout.add_child(slider)
	return [slider,value]
func bind_audio(s:Node,host:Control)->void:
	if is_instance_valid(session) and session.changed.is_connected(refresh):session.changed.disconnect(refresh)
	session=s;host_control=host
	if is_instance_valid(session):session.changed.connect(refresh)
	refresh()
func _valid()->bool:
	return is_instance_valid(session) and is_instance_valid(host_control) and session.configured
func refresh()->void:
	if not is_node_ready():return
	if not _valid():
		hide()
		if is_instance_valid(settings_window):settings_window.hide()
		return
	show()
	var p:Dictionary=session.preferences()
	var st:Dictionary=session.status()
	_refreshing=true
	master.text="已靜音" if p["muted"] else "聲音開"
	mute_check.set_pressed_no_signal(p["muted"]);quiet_check.set_pressed_no_signal(p["quiet"])
	fx_slider.set_value_no_signal(p["fx"]);choice_slider.set_value_no_signal(p["choice"]);ambience_slider.set_value_no_signal(p["ambience"])
	fx_value.text=str(p["fx"])+"%";choice_value.text="已關閉" if p["voice"]=="off" else str(p["choice"])+"%";ambience_value.text=str(p["ambience"])+"%"
	voice_picker.select(VOICES.find(p["voice"]));choice_slider.editable=p["voice"]!="off"
	sample_tap.disabled=p["muted"] or p["fx"]==0 or not st["liveValid"] or st["blockedFilm"]
	sample_choice.disabled=sample_tap.disabled or p["choice"]==0 or p["voice"]=="off"
	var hint="選項音量隨操作音量調整；原始影片本版未啟用。"
	if st["blockedFilm"]:hint="原版影片尚未移植；此幕的自動聲軌暫停，文字操作仍可使用。"
	elif not st["error"].is_empty():hint=st["error"]
	if not st["prefsIssue"].is_empty():hint+="\n"+st["prefsIssue"]
	status_label.text=hint
	_refreshing=false
func _toggle_master()->void:
	if _valid():session.set_muted(host_control,not session.preferences()["muted"])
func _levels_changed(_value:float)->void:
	if not _refreshing and _valid():session.set_levels(host_control,int(fx_slider.value),int(choice_slider.value),int(ambience_slider.value))
func _voice_selected(index:int)->void:
	if not _refreshing and _valid() and index>=0 and index<VOICES.size() and session.set_voice(host_control,VOICES[index]):
		session.source_operation(host_control,"choice")
func open_settings()->void:
	if not _valid() or not host_control.is_visible_in_tree() or modal_open() or (host_control.has_method("audio_settings_allowed") and not host_control.audio_settings_allowed()):return
	session.source_operation(host_control,"tap");refresh();settings_window.popup_centered_clamped(Vector2i(465,470),0.9);mute_check.grab_focus()
func close_settings()->void:
	if is_instance_valid(settings_window) and settings_window.visible:
		settings_window.hide()
		if _valid():session.source_operation(host_control,"back")
	if _valid() and host_control.is_visible_in_tree():settings_button.grab_focus()
func modal_open()->bool:return is_instance_valid(settings_window) and settings_window.visible
func _window_input(event:InputEvent)->void:
	if event is InputEventKey and event.pressed and event.keycode==KEY_ESCAPE:
		settings_window.set_input_as_handled();close_settings()
