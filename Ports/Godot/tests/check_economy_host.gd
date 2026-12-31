extends SceneTree
const Scene=preload("res://ui/chapter1.tscn")
const ProjectionBinding=preload("res://tests/player_projection_host_binding.gd")
var failed: String=""
var actions: int=0
var denied: int=0
var transactions: int=0
var confirmations: int=0

func _initialize()->void:call_deferred("_run")
func check(ok: bool,message: String)->bool:
	if not ok and failed.is_empty():failed=message
	return ok
func compare_state(state: Dictionary,expected: Dictionary,where: String)->bool:
	if not check(state.size()==expected.size(),"Unexpected state groups at "+where):return false
	for key in expected:
		if not check(state.has(key) and JSON.stringify(state[key]).sha256_text()==expected[key],"Full state group diff "+where+"/"+key):return false
	return true
func button_for(container:Container,selector:Dictionary)->Button:
	for button in container.get_children():
		if button.get_meta("selector")==selector:return button
	return null
func click(container:Container,selector:Dictionary)->bool:
	var button=button_for(container,selector)
	if button==null or button.disabled:return false
	button.pressed.emit()
	return true
func set_inventory(ui:Control,on:bool)->bool:
	if ui.inventory_open==on:return true
	if ui.inventory_button.disabled:return false
	ui.inventory_button.pressed.emit()
	return ui.inventory_open==on
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2 and args.size()!=6:printerr("Expected snapshot and economy host fixture paths");quit(1);return
	var file=FileAccess.open(args[1],FileAccess.READ)
	if file==null:printerr("Missing fixture");quit(1);return
	var fixture:Dictionary=JSON.parse_string(file.get_as_text())
	if fixture.get("format")!="venus-parity-g2b-economy-host" or fixture.get("schemaVersion")!=1:
		printerr("Wrong fixture");quit(1);return
	var ui=Scene.instantiate()
	root.add_child(ui)
	var expected_hash=ProjectionBinding.snapshot_hash(args,fixture["source"]["App/venus.json"])
	if not check(not expected_hash.is_empty() and ui.configure(args[0],expected_hash),"Host configuration failed."):
		_finish(fixture);return
	for sample in fixture["tests"]:
		var route:String=sample["name"]
		if not check(ui.restart(),"Restart failed."):break
		for id in sample["prologue"]+sample["register"]:
			if not check(click(ui.options,{"kind":"choice","choiceId":id}),"Could not click actual "+id):break
		if not failed.is_empty():break
		for sel in sample["story"]:
			if not check(click(ui.locations if sel["kind"]=="visit" else ui.options,sel),"Story prefix button not enabled"):break
		if not failed.is_empty():break
		if not compare_state(ui.state,sample["initial"],route+"/initial"):break
		for step in sample["steps"]:
			var selector: Dictionary=step["selector"]
			var where=route+"/"+JSON.stringify(selector)
			if selector["kind"]=="visit":
				if not check(set_inventory(ui,false) and click(ui.locations,selector),"Native free visit failed "+where):break
			else:
				var before=JSON.stringify(ui.state)
				if not check(set_inventory(ui,true) and JSON.stringify(ui.state)==before,"Native inventory view missing or changed state "+where):break
				var button=button_for(ui.options,selector)
				if not check(button!=null or not step["ok"],"Live available operation vanished "+where):break
				var proof: Dictionary=step["beforeItem"]
				var economy=ui.engine.economy
				var id:String=selector["itemId"]
				if not check(economy.qty(ui.state,id)==proof["owned"] and economy.price(ui.state,id)==proof["price"] and economy.offer(ui.state,id)==proof["offer"] and economy.supply(ui.state,id)==proof["stock"] and economy.remaining_profit(ui.state)==proof["remainingProfit"],"Displayed economy data differs "+where):break
				if not check(ui.engine.inventory(ui.state)["details"]["remainingProfit"]==proof["remainingProfit"],"Trade limit missing from host view"):break
				var op:String=selector["op"]
				if button!=null and op=="buy" and not check(button.text.contains(str(int(proof["price"]))+" G"),"Price missing from native button"):break
				if button!=null and op=="sell" and not check(button.text.contains(str(int(proof["offer"]))+" G"),"Offer missing from native button"):break
				if not step["ok"]:
					denied+=1
					if not check(economy.allowed(ui.state,op,id)==step["reason"] and (button==null or (button.disabled and button.tooltip_text==step["reason"])),"Denied native control/gate differs "+where):break
					if not check(not ui.command(selector) and JSON.stringify(ui.state)==before,"Denied selector mutated state "+where):break
				else:
					if not check(not button.disabled,"Expected available button disabled "+where):break
					button.pressed.emit()
					if ui.confirmation.visible:
						confirmations+=1
						if not check(JSON.stringify(ui.state)==before,"Transaction occurred before confirmation"):break
						# Cancellation must leave the existing state untouched, then
						# exercise the same actual confirm signal before acceptance.
						ui.confirmation.canceled.emit()
						ui.confirmation.hide()
						if not check(JSON.stringify(ui.state)==before and ui.pending_selector.is_empty(),"Cancellation changed state"):break
						button.pressed.emit()
						if not check(ui.confirmation.visible and JSON.stringify(ui.state)==before,"Second confirmation failed"):break
						ui.confirmation.get_ok_button().pressed.emit()
						ui.confirmation.hide()
					transactions+=1
			actions+=1
			if not compare_state(ui.state,step["after"],where):break
		if not failed.is_empty():break
		if route=="day1-store-and-trade":
			# Inventory/street side effects are not yet proven together for the
			# early Philo event reducer: source option stays visible but disabled.
			var library:Dictionary=ui.engine.city.visit_place(ui.state,"library")
			if not check(library.get("ok",false),"Cross-domain probe could not visit library"):break
			var probe:Dictionary=library["state"]
			var immutable=JSON.stringify(probe)
			var view:Dictionary=ui.engine.view(probe)
			var row_found=false
			if view.get("ok",false):
				for row in view["scene"]["options"]:
					if row["selector"].get("choiceId")=="hub.library.philo":
						row_found=true
						check(not row["supported"],"Unevaluated trade + event combination opened")
			if not check(row_found and not ui.engine.apply(probe,{"kind":"choice","choiceId":"hub.library.philo"},func():return 0.4).get("ok",false) and JSON.stringify(probe)==immutable,"Cross-domain event guard failed"):break
	# UI selector forged with price/quantity must not advance native state.
	if failed.is_empty():
		var immutable=JSON.stringify(ui.state)
		check(not ui.command({"kind":"transact","op":"buy","itemId":"sword","price":0}) and JSON.stringify(ui.state)==immutable,"Forged UI payment advanced state.")
	check(actions==int(fixture["coverage"]["actions"]) and denied==int(fixture["coverage"]["denied"]) and transactions==int(fixture["coverage"]["transactions"]) and confirmations>=2,"Unexpected host coverage.")
	_finish(fixture)
func _finish(_fixture:Dictionary)->void:
	if failed.is_empty():
		print("PASS G2b native economy UI: ",actions," actual source steps, ",transactions," accepted transactions, ",denied," denied commands, ",confirmations," confirmation/cancel checks; complete state-group hashes including trade journals")
		quit(0)
	else:
		printerr("FAIL G2b economy UI: "+failed)
		quit(1)
