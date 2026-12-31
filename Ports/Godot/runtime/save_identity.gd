extends RefCounted
## G1 native save is an independently-versioned, replay-validated ID path.
## Never imports the JS save or trusts serialized runtime state.

const FIELDS = ["format","schemaVersion","snapshotSha256","projectId","gameVersion","choices"]
var last_error: String = ""

func _reject(message: String) -> Dictionary:
	last_error = message
	return {}

func decode(runtime: RefCounted, value: Variant) -> Dictionary:
	last_error = ""
	if not value is Dictionary or value.size()!=FIELDS.size():
		return _reject("Invalid G1 save structure.")
	for key in FIELDS:
		if not value.has(key):
			return _reject("Missing G1 save field "+key)
	if value["format"]!="venus-godot-g1-save" or value["schemaVersion"]!=1 or value["snapshotSha256"]!=runtime.snapshot_sha256 or value["projectId"]!=runtime.project_id or value["gameVersion"]!=runtime.game_version:
		return _reject("Unsupported G1 save identity; original retained.")
	if not value["choices"] is Array or value["choices"].size()>12:
		return _reject("Invalid G1 choice path.")
	var state: Dictionary = runtime.start_run()
	if state.is_empty():
		return _reject(runtime.last_error)
	for id in value["choices"]:
		if not id is String:
			return _reject("Invalid saved choice ID.")
		var next: Dictionary = runtime.advance(state,id)
		if next.is_empty():
			return _reject("Cannot replay saved choice "+id)
		state=next
	return {"state":state,"choices":value["choices"].duplicate()}

func encode(runtime: RefCounted, choices: Array) -> Dictionary:
	var record = {"format":"venus-godot-g1-save","schemaVersion":1,"snapshotSha256":runtime.snapshot_sha256,
		"projectId":runtime.project_id,"gameVersion":runtime.game_version,"choices":choices.duplicate()}
	return record if not decode(runtime,record).is_empty() else {}

func file_path(runtime: RefCounted) -> String:
	return "user://g1-prologue-"+runtime.snapshot_sha256+".json"

func read_file(runtime: RefCounted) -> Dictionary:
	last_error=""
	if runtime.snapshot_sha256.length()!=64:
		return _reject("No validated snapshot.")
	var path=file_path(runtime)
	var file=FileAccess.open(path,FileAccess.READ)
	if file==null:
		return _reject("G1 save unavailable.")
	var parser=JSON.new()
	if parser.parse(file.get_as_text())!=OK:
		return _reject("G1 save damaged; original retained.")
	return decode(runtime,parser.data)

func write_file(runtime: RefCounted, choices: Array) -> bool:
	last_error=""
	var record=encode(runtime,choices)
	if record.is_empty():
		return false
	var path=file_path(runtime)
	var existed=FileAccess.file_exists(path)
	var previous_hash=""
	if existed:
		previous_hash=FileAccess.get_sha256(path)
		if read_file(runtime).is_empty():
			return false # No accidental replacement of a corrupt save.
	var temp=path+".new-"+str(Time.get_ticks_usec())
	if FileAccess.file_exists(temp):
		last_error="G1 temporary file already exists."
		return false
	var file=FileAccess.open(temp,FileAccess.WRITE)
	if file==null:
		last_error="Cannot open G1 temporary file."
		return false
	file.store_string(JSON.stringify(record))
	file.flush()
	var wrote=file.get_error()==OK
	file.close()
	if not wrote:
		last_error="G1 temporary write failed."
		DirAccess.remove_absolute(ProjectSettings.globalize_path(temp))
		return false
	if (existed and FileAccess.get_sha256(path)!=previous_hash) or (not existed and FileAccess.file_exists(path)):
		last_error="G1 save changed during save; original retained."
		DirAccess.remove_absolute(ProjectSettings.globalize_path(temp))
		return false
	var result=DirAccess.rename_absolute(ProjectSettings.globalize_path(temp),ProjectSettings.globalize_path(path))
	if result!=OK:
		last_error="G1 save rename failed; original not intentionally replaced."
		DirAccess.remove_absolute(ProjectSettings.globalize_path(temp))
		return false
	return true
