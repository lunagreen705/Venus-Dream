extends SceneTree
const Scene=preload("res://ui/main.tscn")
const EngineReader=preload("res://runtime/prologue.gd")
var failed: String=""
func _initialize() -> void:
	call_deferred("_run")

func _require(ok: bool,message: String) -> bool:
	if not ok and failed.is_empty():
		failed=message
	return ok

func _finish(disk_test: bool=false) -> void:
	if not failed.is_empty():
		printerr("FAIL G1 native UI: "+failed)
		quit(1)
	else:
		print("PASS G1 native UI: actual buttons, source text, boundary, native save replay/identity; disk isolation ", "verified" if disk_test else "not requested")
		quit(0)

func _run() -> void:
	var args=OS.get_cmdline_user_args()
	var files: Dictionary={}
	var i=0
	while i+1<args.size():
		files[args[i]]=args[i+1]
		i+=2
	if i!=args.size() or not files.has("--snapshot") or not files.has("--fixture"):
		printerr("Required --snapshot FILE --fixture FILE; optional --isolated-save-dir TEMP_ROOT")
		quit(1)
		return
	var file=FileAccess.open(files["--fixture"],FileAccess.READ)
	if not _require(file!=null,"Fixture is missing."):
		_finish()
		return
	var fixture: Variant=JSON.parse_string(file.get_as_text())
	if not _require(fixture is Dictionary and fixture.get("format")=="venus-parity-prologue","Invalid fixture."):
		_finish()
		return
	var ui=Scene.instantiate()
	root.add_child(ui)
	if not _require(ui.configure(files["--snapshot"],fixture["source"]["snapshotSha256"]),ui.status.text):
		_finish()
		return
	if not _require(ui.state["node"]=="fire337" and not ui.body.text.is_empty() and ui.options.get_child_count()==2,"Initial actual UI not populated."):
		_finish()
		return
	var wrong=ui.state.duplicate(true)
	wrong["hidden"].erase("fai")
	if not _require(ui.engine.advance(wrong,"fire337.01").is_empty() and not ui.engine.last_error.is_empty(),"Invalid state accepted."):
		_finish()
		return
	var first_button: Button=ui.options.get_child(0)
	var first_id: String=first_button.get_meta("choice_id")
	first_button.pressed.emit()
	if not _require(ui.state["node"]=="bowl337" and ui.choice_path==[first_id],"Button did not execute native transition."):
		_finish()
		return
	var partial: Dictionary=ui.saves.encode(ui.engine,ui.choice_path)
	var resumed: Dictionary=ui.saves.decode(ui.engine,partial)
	if not _require(not partial.is_empty() and resumed.get("state")==ui.state and resumed.get("choices")==ui.choice_path,"Save path replay differs."):
		_finish()
		return
	var foreign=partial.duplicate(true)
	foreign["snapshotSha256"]="0".repeat(64)
	if not _require(ui.saves.decode(ui.engine,foreign).is_empty(),"Foreign snapshot save accepted."):
		_finish()
		return
	var fabricated=partial.duplicate(true)
	fabricated["choices"].append("missing.choice")
	if not _require(ui.saves.decode(ui.engine,fabricated).is_empty(),"Illegal saved choice accepted."):
		_finish()
		return
	var disk_test=false
	if files.has("--isolated-save-dir"):
		# Test writes only below an explicitly supplied fresh test user-data root.
		var allowed_root: String=files["--isolated-save-dir"].simplify_path().trim_suffix("/")
		var real_user: String=ProjectSettings.globalize_path("user://").simplify_path()
		if not _require(allowed_root.is_absolute_path() and allowed_root!="/" and real_user.begins_with(allowed_root+"/"),"Save test refused outside explicit isolated root."):
			_finish()
			return
		var save_path: String=ui.saves.file_path(ui.engine)
		if not _require(not FileAccess.file_exists(save_path),"Save test refuses overwriting any pre-existing file."):
			_finish()
			return
		if not _require(ui.saves.write_file(ui.engine,ui.choice_path),ui.saves.last_error):
			_finish()
			return
		if not _require(ui.saves.read_file(ui.engine).get("state")==ui.state,"G1 file read differs."):
			_finish()
			return
		var next_button: Button=ui.options.get_child(0)
		next_button.pressed.emit()
		if not _require(ui.saves.write_file(ui.engine,ui.choice_path),ui.saves.last_error):
			_finish()
			return
		if not _require(ui.saves.read_file(ui.engine).get("state")==ui.state,"G1 updated file read differs."):
			_finish()
			return
		var broken=FileAccess.open(save_path,FileAccess.WRITE)
		if not _require(broken!=null,"Could not create isolated damaged-save test."):
			_finish()
			return
		broken.store_string("{ broken isolated test")
		broken.close()
		var original_hash=FileAccess.get_sha256(save_path)
		if not _require(not ui.saves.write_file(ui.engine,ui.choice_path) and FileAccess.get_sha256(save_path)==original_hash,"Corrupt save not preserved."):
			_finish()
			return
		DirAccess.remove_absolute(ProjectSettings.globalize_path(save_path))
		# Preflight actually rejects unknown rule and unsupported expression.
		var snapshot_file=FileAccess.open(files["--snapshot"],FileAccess.READ)
		var source: Dictionary=JSON.parse_string(snapshot_file.get_as_text())
		var rows: Array=source["content"]["scenes"]
		var start: Dictionary=rows.filter(func(row): return row["id"]=="fire337")[0]
		start["choices"][0]["roll"]={"unsupported":true}
		var bad_path="user://isolated-G1-negative-"+str(Time.get_ticks_usec())+".json"
		var mutant=FileAccess.open(bad_path,FileAccess.WRITE)
		mutant.store_string(JSON.stringify(source))
		mutant.close()
		var bad_reader=EngineReader.new()
		if not _require(not bad_reader.load_snapshot(bad_path,FileAccess.get_sha256(bad_path)) and bad_reader.last_error.contains("Unsupported choice fields"),"Unsupported source choice accepted."):
			_finish()
			return
		DirAccess.remove_absolute(ProjectSettings.globalize_path(bad_path))
		disk_test=true
	var guard=0
	while ui.state["node"]!="guild" and guard<12:
		if not _require(ui.options.get_child_count()>0,"No real button before guild."):
			_finish()
			return
		var button: Button=ui.options.get_child(0)
		button.pressed.emit()
		guard+=1
	if not _require(ui.state["node"]=="guild" and ui.options.get_child_count()==0 and ui.status.text.contains("G1"),"Boundary not displayed and choices blocked."):
		_finish()
		return
	if not _require(ui.restart() and ui.state["node"]=="fire337" and ui.choice_path.is_empty(),"Native restart didn't reset route."):
		_finish()
		return
	_finish(disk_test)
