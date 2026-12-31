extends SceneTree
## Independent desktop audit of the actual architecture scroll/slot-bar fix.
## No disk save/load is invoked, and no fixture state is installed.
const Host=preload("res://ui/chapter1.tscn")
var error:String=""
var scenes:int=0
var control_checks:int=0
var hub_checks:int=0
var tab_checks:int=0
var source_checks:int=0
var schedule_checks:int=0
var focus_examples:Array=[]
func _initialize()->void:call_deferred("_run")
func _check(ok:bool,msg:String)->bool:
	if not ok and error.is_empty():error=msg
	return ok
func _settle()->void:await process_frame;await process_frame;await process_frame
func _hash(s:Dictionary)->String:return JSON.stringify(s).sha256_text()
func _inside(control:Control,container:Control)->bool:
	var r:Rect2=control.get_global_rect();var clip:Rect2=container.get_global_rect()
	return r.position.x>=clip.position.x-1 and r.position.y>=clip.position.y-1 and r.end.x<=clip.end.x+1 and r.end.y<=clip.end.y+1
func _press_tab(shift:bool=false)->void:
	var event=InputEventKey.new();event.keycode=KEY_TAB;event.physical_keycode=KEY_TAB;event.pressed=true;event.shift_pressed=shift
	root.push_input(event);event=event.duplicate();event.pressed=false;root.push_input(event)
func _targets(host:Control)->Array:
	var list:Array=[host.save_slot,host.save_button,host.load_button,host.restart_button,host.resume_journey_slot,host.resume_journey_button,host.schedule_button,host.begin_journey_button]
	return list.filter(func(c):return c.is_visible_in_tree() and not c.disabled)
func _audit_scene(host:Control)->bool:
	var at:String=host.phase+":"+host.state["node"]+":"+str(host.state.get("actions",0))
	var before:String=_hash(host.state)
	if not _check(root.size==Vector2i(1000,700) and root.get_visible_rect().size==Vector2(1000,700) and root.get_stretch_transform().get_scale()==Vector2.ONE,"Unexpected actual desktop transform"):return false
	if not _check(host.page_scroll.size.x>0 and host.page_scroll.size.y>0 and not host.page_scroll.get_h_scroll_bar().visible,"Desktop outer scroll unavailable"):return false
	var targets=_targets(host)
	for button in targets:
		button.grab_focus();await _settle()
		if not _check(root.gui_get_focus_owner()==button and _inside(button,host.page_scroll),"Unreachable desktop control "+button.text+" at "+at+" rect="+str(button.get_global_rect())+" scroll="+str(host.page_scroll.get_global_rect())):return false
		control_checks+=1
	# Use actual native Tab traversal on two distinct former overflowing city
	# screens and the real terminal. No trigger/action is fired on focus.
	var do_tab:bool=(host.state["node"]=="hub" and hub_checks in [0,3]) or host.state["node"]=="end"
	if host.state["node"]=="hub":hub_checks+=1
	if do_tab:
		host._first_enabled();await _settle()
		var visited:Dictionary={}
		for i in range(100):
			var owner:Control=root.gui_get_focus_owner()
			if owner==null:break
			var id:int=owner.get_instance_id()
			if visited.has(id):break
			visited[id]=true
			if owner in targets:
				if not _check(_inside(owner,host.page_scroll),"Tab reached clipped control "+owner.text+" at "+at):return false
				tab_checks+=1
			else:
				if host.option_scroller.is_ancestor_of(owner) and not _check(_inside(owner,host.option_scroller) and _inside(host.option_scroller,host.page_scroll),"Nested choice hidden on Tab at "+at):return false
			_press_tab();await _settle()
		for target in targets:
			if not _check(visited.has(target.get_instance_id()),"Actual Tab cycle skipped visible enabled "+target.text+" at "+at):return false
		focus_examples.append({"scene":at,"targetCount":targets.size(),"tabCycle":visited.size(),"scrollMax":host.page_scroll.get_v_scroll_bar().max_value})
	if host.state["node"]=="hub" and hub_checks in [1,4] and not host.schedule_button.disabled:
		host.schedule_button.button_pressed=true;await _settle()
		if not _check(host.schedule_text.visible,"Expanded schedule not shown "+at):return false
		for button in [host.save_button,host.load_button,host.restart_button,host.resume_journey_button]:
			if button.disabled:continue
			button.grab_focus();await _settle()
			if not _check(_inside(button,host.page_scroll),"Expanded schedule hides save/restart "+button.text+" "+at):return false
			schedule_checks+=1
		host.schedule_button.button_pressed=false;await _settle()
	if not _check(_hash(host.state)==before,"Navigation altered actual game state "+at):return false
	scenes+=1;source_checks+=1
	return true
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected snapshot and proof fixture");quit(1);return
	var f:Dictionary=JSON.parse_string(FileAccess.open(args[1],FileAccess.READ).get_as_text())
	root.size=Vector2i(1000,700);await _settle()
	var host=Host.instantiate();root.add_child(host);await _settle()
	if not _check(host.configure(args[0],f["source"]["snapshotSha256"]),"G2 host could not configure"): _finish();return
	var seq:Array=[]
	for id in f["prologue"]:seq.append({"kind":"choice","choiceId":id})
	seq.append_array(f["commands"])
	for selector in seq:
		if not await _audit_scene(host):break
		if not _check(host.command(selector),"Real host command rejected "+JSON.stringify(selector)+" "+host.status.text):break
		await _settle()
	if error.is_empty():
		await _audit_scene(host)
		_check(_hash(host.state)==f["terminalSha"] and host.begin_journey_button.visible and not host.begin_journey_button.disabled,"Real G2 source terminal/entry changed")
	_check(scenes==seq.size()+1 and hub_checks>=10 and tab_checks>=15 and schedule_checks>=8 and source_checks==scenes,"Insufficient real host control/focus coverage")
	_finish()
func _finish()->void:
	if error.is_empty():
		print("PASS independent actual desktop G2 scroll: ",scenes," real scenes, ",hub_checks," former hub states, ",control_checks," focused accessible controls, ",tab_checks," real Tab-reached controls, ",schedule_checks," expanded-schedule save/restart checks; all source state/terminal hashes unaffected; actual 1000×700 scale 1")
		print("EXAMPLES ",JSON.stringify(focus_examples))
		quit(0)
	else:printerr("FAIL independent desktop G2 scroll: "+error);quit(1)
