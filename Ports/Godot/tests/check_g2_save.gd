extends SceneTree
## Actual native UI save/load tests, isolated synthetic save files only.
const Scene=preload("res://ui/chapter1.tscn")
const SaveReplay=preload("res://runtime/chapter1/save_replay.gd")
class RngProbe:
	extends RefCounted
	var delegate:RefCounted
	func _init(module:RefCounted):delegate=module
	func entry_status(s:Dictionary,sel:Dictionary)->Dictionary:return delegate.entry_status(s,sel)
	func enter(s:Dictionary,sel:Dictionary)->Dictionary:return delegate.enter(s,sel)
	func view(s:Dictionary)->Dictionary:return delegate.view(s)
	func apply(s:Dictionary,sel:Dictionary,rng:Callable)->Dictionary:
		# Test-only faulty adapter consumes a draw while claiming zero. The
		# real Phase G2b event behavior remains unchanged.
		rng.call()
		return delegate.apply(s,sel,rng)
var failure: String=""
var saves_verified:int=0
var loads_verified:int=0
var preserved:int=0
var rng_refusals:int=0
func _initialize()->void:call_deferred("_run")
func check(ok:bool,description:String)->bool:
	if not ok and failure.is_empty():failure=description
	return ok
func choice(id:String)->Dictionary:return {"kind":"choice","choiceId":id}
func visit(id:String)->Dictionary:return {"kind":"visit","placeId":id}
func click(container:Container,selector:Dictionary)->bool:
	for button in container.get_children():
		if button.get_meta("selector")==selector and not button.disabled:
			button.pressed.emit()
			return true
	return false
func compare_state(state:Dictionary,expected:Dictionary,where:String)->bool:
	if not check(state.size()==expected.size(),"State groups differ "+where):return false
	for key in expected:
		if not check(state.has(key) and JSON.stringify(state[key]).sha256_text()==expected[key],"State hash differs "+where+"/"+key):return false
	return true
func read_json(path:String)->Variant:
	var stream=FileAccess.open(path,FileAccess.READ)
	if stream==null:return null
	return JSON.parse_string(stream.get_as_text())
func write_synthetic(path:String,raw:String)->bool:
	# All callers target preflighted isolated user:// files only.
	var stream=FileAccess.open(path,FileAccess.WRITE)
	if stream==null:return false
	stream.store_string(raw)
	stream.flush()
	var good=stream.get_error()==OK
	stream.close()
	return good
func save_slot(ui:Control,slot:int)->bool:
	ui.save_slot.select(slot-1)
	var path:String=ui.saves.file_path(ui.engine,slot)
	if not check(not ui.save_button.disabled,"Save control disabled"):return false
	ui.save_button.pressed.emit()
	var record=read_json(path)
	if not check(record is Dictionary,"No complete save record for slot "+str(slot)):return false
	if not check(record.keys().size()==SaveReplay.FIELDS.size() and not record.has("state") and record["stateSha256"]==ui.saves.state_hash(ui.state) and record["prologueChoices"]==ui.entry_path and record["commands"]==ui.accepted_commands and record["snapshotSha256"]==ui.engine.reader.snapshot_sha256 and record["replayVersion"]==SaveReplay.REPLAY_VERSION,"Save persisted wrong data or raw state"):return false
	saves_verified+=1
	return true
func load_slot(ui:Control,slot:int,expected_state:String,expected_phase:String,expected_path:Array,expected_commands:Array)->bool:
	ui.save_slot.select(slot-1)
	if not check(not ui.load_button.disabled,"Load disabled"):return false
	ui.load_button.pressed.emit()
	if not check(JSON.stringify(ui.state)==expected_state and ui.phase==expected_phase and ui.entry_path==expected_path and ui.accepted_commands==expected_commands and not ui.replay_blocked and not ui.inventory_open and ui.pending_selector.is_empty(),"Restored state/path/phase differs slot "+str(slot)):return false
	loads_verified+=1
	return true
func capture(ui:Control)->Dictionary:
	return {"state":JSON.stringify(ui.state),"phase":ui.phase,"path":ui.entry_path.duplicate(true),"commands":ui.accepted_commands.duplicate(true)}
func reload(ui:Control,slot:int,expected:Dictionary)->bool:
	return load_slot(ui,slot,expected["state"],expected["phase"],expected["path"],expected["commands"])
func reject_bad(ui:Control,path:String,raw:String)->bool:
	if not check(write_synthetic(path,raw),"Could not prepare isolated bad file"):return false
	var bad_digest=FileAccess.get_sha256(path)
	var current=capture(ui)
	ui.save_slot.select(0)
	ui.load_button.pressed.emit()
	if not check(capture(ui)==current and FileAccess.get_sha256(path)==bad_digest,"Invalid load mutated progress or original bytes"):return false
	ui.save_button.pressed.emit()
	if not check(capture(ui)==current and FileAccess.get_sha256(path)==bad_digest,"Invalid slot overwrite changed progress or original bytes"):return false
	preserved+=1
	return true

func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=3:printerr("Need private snapshot, actual economy fixture, actual temple fixture");quit(1);return
	# Refuse to use an ordinary player's user directory, even if this test
	# is run directly. CI supplies a newly allocated absolute XDG_DATA_HOME.
	var test_data=OS.get_environment("XDG_DATA_HOME").trim_suffix("/")
	if not check(test_data.is_absolute_path() and ProjectSettings.globalize_path("user://").begins_with(test_data+"/"),"Requires isolated temporary XDG_DATA_HOME"):_finish();return
	var economy=read_json(args[1])
	var temple=read_json(args[2])
	if not check(economy is Dictionary and temple is Dictionary and economy["source"]["App/venus.json"]==temple["source"]["snapshotSha256"] and economy["source"]["App/game.html"]==temple["source"]["gameSha256"],"Wrong or mismatching source fixtures"):_finish();return
	var ui=Scene.instantiate()
	root.add_child(ui)
	if not check(ui.configure(args[0],temple["source"]["snapshotSha256"]),"Scene configuration refused"):_finish();return
	for i in range(1,4):
		if not check(not FileAccess.file_exists(ui.saves.file_path(ui.engine,i)),"Test refused: existing slot file"):_finish();return
	var g1path="user://g1-prologue-"+ui.engine.reader.snapshot_sha256+".json"
	if not check(not FileAccess.file_exists(g1path),"Test refused: existing G1 file"):_finish();return
	if not check(write_synthetic(g1path,"synthetic unrelated G1 sentinel"),"Missing isolated G1 sentinel"):_finish();return
	var g1hash=FileAccess.get_sha256(g1path)

	# Slot 1: save mid-prologue, restart, restore native scene and continue.
	var sample:Dictionary=economy["tests"][0]
	var ids:Array=sample["prologue"]
	for i in range(3):
		if not check(click(ui.options,choice(ids[i])),"Prologue button missing"):_finish();return
	var prologue=capture(ui)
	if not save_slot(ui,1) or not check(ui.restart(),"Restart before load failed") or not reload(ui,1,prologue):_finish();return
	for i in range(3,ids.size()):
		if not check(click(ui.options,choice(ids[i])),"Restored path could not continue"):_finish();return
	for id in sample["register"]:
		if not check(click(ui.options,choice(id)),"Registration button absent"):_finish();return
	if not compare_state(ui.state,sample["initial"],"registered after prologue load"):_finish();return
	if not save_slot(ui,1):_finish();return # valid prior slot atomically replaced

	# Slot 2: actual economy source fixture including denied repeat purchase.
	ui.inventory_button.pressed.emit()
	for step in sample["steps"].slice(0,5):
		var sel:Dictionary=step["selector"]
		var old_count:int=ui.accepted_commands.size()
		if sel["kind"]=="visit":
			if ui.inventory_open:ui.inventory_button.pressed.emit()
			if not check(click(ui.locations,sel),"Economy trace free visit failed"):_finish();return
		else:
			if not ui.inventory_open:ui.inventory_button.pressed.emit()
			if step["ok"]:
				if not check(click(ui.options,sel),"Live transaction failed"):_finish();return
			else:
				if not check(not ui.command(sel) and ui.accepted_commands.size()==old_count,"Denied transaction was durably logged"):_finish();return
		if not compare_state(ui.state,step["after"],"actual economy source step"):_finish();return
		if not check(ui.accepted_commands.size()==old_count+(1 if step["ok"] else 0),"Wrong count of accepted commands"):_finish();return
	var trade=capture(ui)
	if not save_slot(ui,2) or not check(ui.restart(),"Restart after trade failed") or not reload(ui,2,trade):_finish();return
	if not check(ui.state["node"]=="hub" and not ui.inventory_button.disabled,"Town not restored"):_finish();return

	# Slot 3: prior real Philo path, then live temple prayer route. Save inside
	# the temple, reload, complete reading, save and reload the final hub.
	var context:Dictionary=temple["cases"][63]
	var trace:Dictionary=context["traces"][2]
	if not check(ui.restart(),"Fresh temple restart failed"):_finish();return
	for id in context["prologueChoices"]+[context["career"],context["motive"]]:
		if not check(click(ui.options,choice(id)),"Temple registration button absent"):_finish();return
	if not check(click(ui.locations,visit("library")),"Library visit failed"):_finish();return
	for id in context["philo"]:
		if not check(click(ui.options,choice(id)),"Actual prior Philo route failed"):_finish();return
	if not check(click(ui.locations,visit("temple")),"Temple visit failed") or not compare_state(ui.state,context["initial"],"temple route initial"):_finish();return
	for i in range(trace["steps"].size()):
		var step=trace["steps"][i]
		if not check(click(ui.options,choice(step["choiceId"])),"Actual temple button unavailable") or not compare_state(ui.state,step["after"],"actual temple source step"):_finish();return
		if i==0:
			var inside=capture(ui)
			if not save_slot(ui,3) or not check(ui.restart(),"Restart inside temple failed") or not reload(ui,3,inside):_finish();return
	var prayer=capture(ui)
	if not save_slot(ui,3) or not check(ui.restart(),"Restart after prayer failed") or not reload(ui,3,prayer):_finish();return

	# Reload every slot independently and test partial invalid/unsupported
	# records without replacing the good neighboring runs.
	var slot1=ui.saves.file_path(ui.engine,1)
	var slot2=ui.saves.file_path(ui.engine,2)
	var slot3=ui.saves.file_path(ui.engine,3)
	var raw2=FileAccess.get_sha256(slot2)
	var raw3=FileAccess.get_sha256(slot3)
	var reference:Dictionary=read_json(slot3)
	for field in ["format","schemaVersion","replayVersion","projectId","gameVersion","snapshotSha256","stateSha256","phase"]:
		var bad=reference.duplicate(true)
		bad[field]=67 if field=="schemaVersion" else "x".repeat(64) if field in ["snapshotSha256","stateSha256"] else "wrong"
		if not reject_bad(ui,slot1,JSON.stringify(bad)):_finish();return
	var forged=reference.duplicate(true)
	forged["commands"].push_back({"kind":"transact","op":"buy","itemId":"sword","price":0})
	if not reject_bad(ui,slot1,JSON.stringify(forged)):_finish();return
	forged=reference.duplicate(true)
	forged["commands"].push_back(choice("unknown.forbidden.command"))
	if not reject_bad(ui,slot1,JSON.stringify(forged)):_finish();return
	forged=reference.duplicate(true)
	forged["commands"].push_back({"kind":"battle","commandId":"attack"})
	if not reject_bad(ui,slot1,JSON.stringify(forged)):_finish();return
	forged=reference.duplicate(true)
	forged["phase"]="prologue"
	forged["prologueChoices"]=[]
	if not reject_bad(ui,slot1,JSON.stringify(forged)):_finish();return
	forged=reference.duplicate(true)
	forged["state"]={"gold":99999}
	if not reject_bad(ui,slot1,JSON.stringify(forged)):_finish();return
	if not reject_bad(ui,slot1,"{truncated"):_finish();return
	if not check(FileAccess.get_sha256(slot2)==raw2 and FileAccess.get_sha256(slot3)==raw3,"Damage leaked into another slot") or not reload(ui,2,trade) or not reload(ui,3,prayer):_finish();return

	# Fault injection: independent replay detects actual RNG use even when
	# a faulty reducer reports zero. The live UI similarly marks the whole
	# accepted command history non-replayable instead of dropping a draw.
	var oracle=ui.engine.events
	ui.engine.events=RngProbe.new(oracle)
	if not check(ui.saves.decode(ui.engine,reference).is_empty(),"Replay accepted an actual random draw"):_finish();return
	rng_refusals+=1
	ui.engine.events=oracle
	if not check(ui.restart(),"Restart before RNG guard test failed"):_finish();return
	for id in context["prologueChoices"]+[context["career"],context["motive"]]:
		if not check(click(ui.options,choice(id)),"RNG guard true registration failed"):_finish();return
	if not check(click(ui.locations,visit("library")) and click(ui.options,choice(context["philo"][0])),"RNG guard true event entry failed"):_finish();return
	ui.engine.events=RngProbe.new(oracle)
	ui.save_slot.select(1)
	var before_fault=capture(ui)
	if not check(click(ui.options,choice(context["philo"][1])) and capture(ui)==before_fault and not ui.replay_blocked and FileAccess.get_sha256(slot2)==raw2,"Mismatched live RNG transaction changed state or recorded history"):_finish();return
	rng_refusals+=1
	ui.engine.events=oracle
	# Bad slot cannot prevent a valid load from another slot, even after RNG.
	if not reload(ui,3,prayer):_finish();return
	if not check(FileAccess.get_sha256(g1path)==g1hash and FileAccess.get_sha256(slot2)==raw2 and FileAccess.get_sha256(slot3)==raw3,"G1 or good slot changed unexpectedly"):_finish();return
	var directory=DirAccess.open(slot1.get_base_dir())
	if not check(directory!=null and directory.get_files().size()==3,"Unexpected temporary/replaced slot files"):_finish();return
	_finish()

func _finish()->void:
	if failure.is_empty() and saves_verified==5 and loads_verified==7 and preserved==14 and rng_refusals==2:
		print("PASS G2 native replay save: 3 independent slots, ",saves_verified," verified writes, ",loads_verified," exact reloads, ",preserved," corrupt/incompatible originals preserved, ",rng_refusals," RNG refusals; G1 untouched")
		quit(0)
	else:
		printerr("FAIL G2 save: "+failure+" counts="+str([saves_verified,loads_verified,preserved,rng_refusals]))
		quit(1)
