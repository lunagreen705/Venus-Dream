extends RefCounted
## G2 save is independent of the G1 and JS formats. Only a deterministic,
## source-validated command path is durable, never serialized runtime state.
const FORMAT="venus-godot-g2-save"
const SCHEMA_VERSION=1
const REPLAY_VERSION="g2-deterministic-v1"
const FIELDS=["format","schemaVersion","replayVersion","snapshotSha256","projectId","gameVersion","phase","prologueChoices","commands","stateSha256"]
const SLOT_COUNT=3
const MAX_COMMANDS=4096
const MAX_BYTES=1048576
var last_error: String=""
var _id_re=RegEx.new()
var _hash_re=RegEx.new()

func _init()->void:
	_id_re.compile("^[A-Za-z0-9_.:/-]+$")
	_hash_re.compile("^[0-9a-f]{64}$")

func _reject(message:String)->Dictionary:
	last_error=message
	return {}

func _id(value:Variant)->bool:
	return value is String and value.length()<=128 and _id_re.search(value)!=null

func _hash(value:Variant)->bool:
	return value is String and _hash_re.search(value)!=null

func _identity_ready(engine:RefCounted)->bool:
	return engine!=null and engine.core!=null and _hash(engine.reader.snapshot_sha256) and not engine.reader.project_id.is_empty() and not engine.reader.game_version.is_empty()

func selector_supported(selector:Variant)->bool:
	# All durable selectors still cross live source gates; only currently
	# proved zero-RNG regular drill dynamic/battle shapes may extend v1.
	if not selector is Dictionary:return false
	match selector.get("kind"):
		"choice":
			return selector.size()==2 and _id(selector.get("choiceId"))
		"visit":
			return selector.size()==2 and _id(selector.get("placeId"))
		"transact":
			return selector.size()==3 and selector.get("op") in ["buy","sell","equip","remove","use"] and _id(selector.get("itemId"))
		"dynamic":
			var occurrence:Variant=selector.get("occurrence")
			return selector.size()==4 and selector.has("key") and selector["key"]==null and selector.get("to") in ["hub","battle"] and (occurrence is int or occurrence is float) and (float(occurrence)==0.0 or float(occurrence)==1.0)
		"battle":
			return selector.size()==2 and selector.get("commandId") in ["attack","skill","guard","observe","art","retreat"]
	return false

func state_hash(state:Dictionary)->String:
	# Godot canonical JSON, key sorted. This detects a changed/corrupt replay,
	# not an authentication signature or anti-cheat system.
	return JSON.stringify(state).sha256_text()

func replay(engine:RefCounted,prologue_choices:Variant,commands:Variant)->Dictionary:
	last_error=""
	if not _identity_ready(engine):return _reject("No validated G2 snapshot.")
	if not prologue_choices is Array or prologue_choices.size()>12 or not commands is Array or commands.size()>MAX_COMMANDS:
		return _reject("Invalid or excessive G2 replay length.")
	var state: Dictionary=engine.reader.start_run()
	var phase="prologue"
	if state.is_empty():return _reject("Cannot start validated source.")
	for id in prologue_choices:
		if phase!="prologue" or not _id(id):return _reject("Invalid G2 prologue choice path.")
		var next:Dictionary=engine.reader.advance(state,id)
		if next.is_empty():return _reject("Cannot replay prologue choice "+id)
		if next["node"]=="guild":
			phase="chapter1"
		else:
			state=next
	if phase=="prologue" and not commands.is_empty():return _reject("Chapter command before registration boundary.")
	if phase=="chapter1":
		var entry:Dictionary=engine.enter_from_g1(prologue_choices)
		if not entry.get("ok",false):return _reject("Cannot rebuild registered source boundary.")
		state=entry["state"]
	# Count actual native callable consumption independently of a reducer's
	# reported rngCalls. No random draw is durable in this schema.
	var counter: Array=[0]
	var no_rng=func()->float:
		counter[0]+=1
		return 0.5
	var canonical_commands:Array=[]
	for stored in commands:
		if not selector_supported(stored):return _reject("Unsupported stored command type/shape.")
		var selector:Dictionary=stored.duplicate(true)
		if selector["kind"]=="dynamic":selector["occurrence"]=int(selector["occurrence"])
		var before=state_hash(state)
		counter[0]=0
		var result:Dictionary=engine.apply(state,selector,no_rng)
		if not result.get("ok",false) or not result.get("state") is Dictionary:
			return _reject("Stored command not available in validated source.")
		if counter[0]!=0 or result.get("rngCalls",-1)!=0 or state_hash(state)!=before:
			return _reject("Non-deterministic or impure command is not replayable.")
		state=result["state"]
		canonical_commands.append(selector)
	# Reject an unrenderable destination instead of installing bad live state.
	if phase=="prologue" and engine.reader.view(state).is_empty():return _reject("Unrenderable prologue replay.")
	if phase=="chapter1" and not engine.view(state).get("ok",false):return _reject("Unrenderable chapter replay.")
	return {"state":state,"phase":phase,"prologueChoices":prologue_choices.duplicate(true),"commands":canonical_commands}

func decode(engine:RefCounted,value:Variant)->Dictionary:
	last_error=""
	if not _identity_ready(engine):return _reject("No validated G2 snapshot.")
	if not value is Dictionary or value.size()!=FIELDS.size():return _reject("Malformed G2 save; original retained.")
	for field in FIELDS:
		if not value.has(field):return _reject("Missing G2 save field; original retained.")
	if value["format"]!=FORMAT or not (value["schemaVersion"] is int or value["schemaVersion"] is float) or value["schemaVersion"]!=SCHEMA_VERSION or value["replayVersion"]!=REPLAY_VERSION or value["snapshotSha256"]!=engine.reader.snapshot_sha256 or value["projectId"]!=engine.reader.project_id or value["gameVersion"]!=engine.reader.game_version:
		return _reject("G2 save format, project, version or source differs; original retained.")
	if value["phase"] not in ["prologue","chapter1"] or not _hash(value["stateSha256"]):
		return _reject("Malformed G2 save phase/hash; original retained.")
	var restored:Dictionary=replay(engine,value["prologueChoices"],value["commands"])
	if restored.is_empty():return restored
	if restored["phase"]!=value["phase"] or state_hash(restored["state"])!=value["stateSha256"]:
		return _reject("G2 replay does not match saved state digest; original retained.")
	return restored

func encode(engine:RefCounted,phase:String,prologue_choices:Array,commands:Array,current_state:Dictionary)->Dictionary:
	last_error=""
	if not _identity_ready(engine):return _reject("No validated G2 source.")
	var record={"format":FORMAT,"schemaVersion":SCHEMA_VERSION,"replayVersion":REPLAY_VERSION,
		"snapshotSha256":engine.reader.snapshot_sha256,"projectId":engine.reader.project_id,"gameVersion":engine.reader.game_version,
		"phase":phase,"prologueChoices":prologue_choices.duplicate(true),"commands":commands.duplicate(true),"stateSha256":state_hash(current_state)}
	if decode(engine,record).is_empty():return {}
	if JSON.stringify(record).to_utf8_buffer().size()>MAX_BYTES:return _reject("G2 save exceeds size limit.")
	return record

func file_path(engine:RefCounted,slot:int)->String:
	if not _identity_ready(engine) or slot<1 or slot>SLOT_COUNT:return ""
	return "user://g2-deterministic/"+engine.reader.snapshot_sha256+"/slot-"+str(slot)+".json"

func _read_path(engine:RefCounted,path:String)->Dictionary:
	if path.is_empty():return _reject("Invalid G2 save slot.")
	var file=FileAccess.open(path,FileAccess.READ)
	if file==null:return _reject("此 G2 儲存欄目前無可讀取的存檔。")
	if file.get_length()<1 or file.get_length()>MAX_BYTES:
		file.close()
		return _reject("G2 save is empty or excessive; original retained.")
	var bytes=file.get_buffer(file.get_length())
	file.close()
	var raw=bytes.get_string_from_utf8()
	if raw.to_utf8_buffer()!=bytes:return _reject("Invalid save encoding; original retained.")
	var parser=JSON.new()
	if parser.parse(raw)!=OK:return _reject("G2 save damaged; original retained.")
	return decode(engine,parser.data)

func read_file(engine:RefCounted,slot:int)->Dictionary:
	last_error=""
	return _read_path(engine,file_path(engine,slot))

func write_file(engine:RefCounted,slot:int,phase:String,prologue_choices:Array,commands:Array,current_state:Dictionary)->bool:
	last_error=""
	var path=file_path(engine,slot)
	if path.is_empty():
		last_error="Invalid G2 save slot."
		return false
	var record=encode(engine,phase,prologue_choices,commands,current_state)
	if record.is_empty():return false
	var parent=ProjectSettings.globalize_path(path.get_base_dir())
	if DirAccess.make_dir_recursive_absolute(parent)!=OK:
		last_error="Cannot create independent G2 save directory."
		return false
	var existed=FileAccess.file_exists(path)
	var prior_hash=""
	if existed:
		prior_hash=FileAccess.get_sha256(path)
		if prior_hash.is_empty() or _read_path(engine,path).is_empty():
			last_error="儲存欄已有損壞或不相容的檔案，保留原始檔；請改用其他儲存欄。"
			return false
	var temp=path+".new-"+str(OS.get_process_id())+"-"+str(Time.get_ticks_usec())
	if FileAccess.file_exists(temp):
		last_error="Save temporary file already exists."
		return false
	var bytes=JSON.stringify(record).to_utf8_buffer()
	var stream=FileAccess.open(temp,FileAccess.WRITE)
	if stream==null:
		last_error="Cannot open G2 temporary save."
		return false
	stream.store_buffer(bytes)
	stream.flush()
	var wrote=stream.get_error()==OK
	stream.close()
	var expected=bytes.get_string_from_utf8().sha256_text()
	if not wrote or FileAccess.get_sha256(temp)!=expected:
		last_error="G2 temporary write/hash verification failed; original retained."
		DirAccess.remove_absolute(ProjectSettings.globalize_path(temp))
		return false
	if _read_path(engine,temp).is_empty():
		last_error="G2 temporary replay verification failed: "+last_error
		DirAccess.remove_absolute(ProjectSettings.globalize_path(temp))
		return false
	if (existed and FileAccess.get_sha256(path)!=prior_hash) or (not existed and FileAccess.file_exists(path)):
		last_error="G2 save changed during write; original retained."
		DirAccess.remove_absolute(ProjectSettings.globalize_path(temp))
		return false
	var result=DirAccess.rename_absolute(ProjectSettings.globalize_path(temp),ProjectSettings.globalize_path(path))
	if result!=OK:
		last_error="G2 save rename failed; original not intentionally replaced."
		DirAccess.remove_absolute(ProjectSettings.globalize_path(temp))
		return false
	last_error=""
	return true
