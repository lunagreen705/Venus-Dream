extends SceneTree
## Actual source production gear profiles. No injected capability/state;
## native buttons from fire and fresh-engine replay of real commands.
const Scene=preload("res://ui/chapter1.tscn")
var failure:String=""
var careers:Dictionary={}
var profiles:int=0
var gear_steps:int=0
var source_views:int=0
var refusals:int=0
func _initialize()->void:call_deferred("_run")
func need(ok:bool,msg:String)->bool:
	if not ok and failure.is_empty():failure=msg
	return ok
func dig(v:Variant)->String:return JSON.stringify(v).sha256_text()
func same(s:Dictionary,e:Dictionary,where:String)->bool:
	if not need(s.size()==e["groups"].size(),"Group shape "+where):return false
	for key in e["groups"]:
		if not need(s.has(key) and dig(s[key])==e["groups"][key],"Group mismatch "+where+"/"+key):return false
	return need(dig(s)==e["whole"],"Whole hash "+where)
func choice(id:String)->Dictionary:return {"kind":"choice","choiceId":id}
func dyn(to:String,index:int)->Dictionary:return {"kind":"dynamic","key":null,"to":to,"occurrence":index}
func battle(id:String)->Dictionary:return {"kind":"battle","commandId":id}
func click(container:Container,sel:Dictionary)->bool:
	for button in container.get_children():
		if button.has_meta("selector") and button.get_meta("selector")==sel and not button.disabled:
			button.pressed.emit();return true
	return false
func refuse(ui:Control,sel:Dictionary)->bool:
	var before:String=dig(ui.state);var log:Array=ui.accepted_commands.duplicate(true)
	if not need(not ui.command(sel) and dig(ui.state)==before and ui.accepted_commands==log,"Unsupported command mutated actual host"):return false
	refusals+=1
	return true
const ENTRY={"kind":"choice","choiceId":"hub.yard.drill"}
const YARD={"kind":"visit","placeId":"yard"}
func button_for(container:Container,sel:Dictionary)->Button:
	for button in container.get_children():
		if button is Button and button.has_meta("selector") and button.get_meta("selector")==sel:return button
	return null
func check_hidden(ui:Control,label:String)->bool:
	var city:Dictionary=ui.engine.city.view(ui.state)
	if not need(city.get("ok",false),"True source city unavailable "+label):return false
	var row:Dictionary={}
	for option in city["scene"]["options"]:
		if option["selector"]==ENTRY:row=option;break
	if not need(not row.is_empty() and row.get("available",false),"Source offered drill unavailable "+label):return false
	var button=button_for(ui.options,ENTRY)
	if not need(button!=null and button.disabled and button.text.ends_with(row["label"]),"Disabled actual source label missing "+label):return false
	if not need(not ui.engine.combat.entry_status(ui.state,ENTRY).get("ok",false),"Training capability leaked "+label):return false
	source_views+=1
	return refuse(ui,ENTRY)
func register(ui:Control,fixture:Dictionary,c:Dictionary)->bool:
	if not need(ui.restart(),"Actual new run failed"):return false
	for id in fixture["prologue"]+[c["careerId"],c["motiveId"]]:
		if not need(click(ui.options,choice(id)),"Actual registration unavailable "+id):return false
	return same(ui.state,c["registered"],c["careerId"]+"/registered")
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Need source snapshot and genuine geared source oracle");quit(1);return
	var test_data=OS.get_environment("XDG_DATA_HOME").trim_suffix("/")
	if not need(test_data.is_absolute_path() and ProjectSettings.globalize_path("user://").begins_with(test_data+"/"),"Requires fresh isolated XDG data"):_finish();return
	var f=FileAccess.open(args[1],FileAccess.READ)
	if f==null:printerr("Missing source oracle");quit(1);return
	var fixture:Dictionary=JSON.parse_string(f.get_as_text())
	if not need(fixture.get("format")=="venus-g2-geared-drill-source-parity" and fixture.get("schemaVersion")==1 and fixture["cases"].size()==24,"Wrong source proof"):_finish();return
	var ui=Scene.instantiate();root.add_child(ui)
	if not need(ui.configure(args[0],fixture["source"]["snapshotSha256"]),"Snapshot refused"):_finish();return
	for slot in range(1,4):
		if not need(not FileAccess.file_exists(ui.saves.file_path(ui.engine,slot)),"User file present; test refused"):_finish();return
	for c in fixture["cases"]:
		if c["mode"]!="iron_blood":continue
		var label:String=c["careerId"]+"/"+str(c["items"])
		if c["careerId"]!="guild.01" and not careers.has(c["careerId"]):
			if not register(ui,fixture,c) or not need(click(ui.locations,YARD),"Real fresh career yard unavailable "+label) or not check_hidden(ui,label+"/unarmed"):_finish();return
			careers[c["careerId"]]=true
		if not register(ui,fixture,c):_finish();return
		for step in c["gearSteps"]:
			var selector:Dictionary=step["selector"]
			if selector["kind"]=="visit":
				if ui.inventory_open:ui.inventory_button.pressed.emit()
				if ui.state["place"]!=selector["placeId"] and not need(click(ui.locations,selector),"Actual source gear location unavailable "+label):_finish();return
			else:
				if not ui.inventory_open:ui.inventory_button.pressed.emit()
				if not need(click(ui.options,selector),"Actual original purchase/equip unavailable "+label+"/"+str(selector)):_finish();return
			if not same(ui.state,step["after"],label+"/gear source step"):_finish();return
			gear_steps+=1
		if ui.inventory_open:ui.inventory_button.pressed.emit()
		if ui.state["place"]!="yard" and not need(click(ui.locations,YARD),"Actual geared yard unavailable "+label):_finish();return
		if not same(ui.state,c["yard"],label+"/yard") or not check_hidden(ui,label+"/equipped"):_finish();return
		profiles+=1
		await process_frame
	# Explicit original warrior regular/cancel choices vs later spare/advanced.
	var warrior:Dictionary=fixture["cases"][0]
	if not register(ui,fixture,warrior) or not need(click(ui.locations,YARD) and click(ui.options,ENTRY),"Shipped actual regular drill missing"):_finish();return
	var regular=button_for(ui.options,dyn("battle",0))
	var cancel=button_for(ui.options,dyn("hub",1))
	if not need(regular!=null and not regular.disabled and cancel!=null and not cancel.disabled,"Shipped regular/cancel unavailable"):_finish();return
	var spare=button_for(ui.options,dyn("hub",0))
	var advanced=button_for(ui.options,dyn("battle",1))
	if not need(spare!=null and spare.disabled and advanced!=null and advanced.disabled,"Later training choice unexpectedly active") or not refuse(ui,dyn("hub",0)) or not refuse(ui,dyn("battle",1)):_finish();return
	_finish()
func _finish()->void:
	if failure.is_empty() and careers.size()==6 and profiles==12 and gear_steps==48 and refusals==20 and source_views==18:
		print("PASS ordinary-only training boundary UI: 6 genuine unarmed nonwarrior registrations, 12 real purchased/equipped source profiles, 48 exact source transaction/location hashes, 18 disabled visible source drill labels, 20 atomic later training refusals incl spare/advanced; shipped regular/cancel available; no injected state")
		quit(0)
	else:
		printerr("FAIL ordinary training boundary: ",failure," counts=",str([careers.size(),profiles,gear_steps,source_views,refusals]));quit(1)
