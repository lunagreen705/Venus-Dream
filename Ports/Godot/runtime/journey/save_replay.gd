extends RefCounted
## G3 durable command/draw replay, independent of G1/G2/JS files.
## Every state is freshly reconstructed from the same verified source.
const ChapterSave=preload("res://runtime/chapter1/save_replay.gd")
const JourneyState=preload("res://runtime/journey/state.gd")
const FORMAT="venus-godot-g3-save"
const SCHEMA_VERSION=1
const REPLAY_VERSION="g3-recorded-rng-v1"
const SLOT_COUNT=3
const MAX_COMMANDS=4096
const MAX_DRAWS_PER_COMMAND=64
const MAX_BYTES=2097152
const FIELDS=["format","schemaVersion","replayVersion","snapshotSha256","projectId","gameVersion","g2ReplayVersion","g2PrologueChoices","g2Commands","g2TerminalSha256","journeyEntrySha256","journeyCommands","stateSha256"]
const COMMAND_FIELDS=["selector","rngCalls","draws","stateSha256"]
var last_error:String=""
var _id_re=RegEx.new()
var _hash_re=RegEx.new()
var _draw_re=RegEx.new()
var _stamp_re=RegEx.new()

func _init()->void:
	_id_re.compile("^[A-Za-z0-9_.:/-]+$")
	_hash_re.compile("^[0-9a-f]{64}$")
	_draw_re.compile("^[0-9a-f]{16}$")
	_stamp_re.compile("^[0-9-]+$")

func _reject(message:String)->Dictionary:
	last_error=message
	return {}
func _hash(x:Variant)->bool:
	return x is String and x.length()==64 and _hash_re.search(x)!=null
func _id(x:Variant)->bool:
	return x is String and x.length()<=128 and _id_re.search(x)!=null
func _natural(x:Variant,max_value:int)->bool:
	return (x is int or x is float) and is_finite(float(x)) and float(x)==floor(float(x)) and x>=0 and x<=max_value
func _fields(value:Variant,fields:Array)->bool:
	if not value is Dictionary or value.size()!=fields.size():return false
	for field in fields:
		if not value.has(field):return false
	return true
func _identity_ready(chapter:RefCounted)->bool:
	return chapter!=null and chapter.core!=null and chapter.has_method("eligible_for_arc") and _hash(chapter.reader.snapshot_sha256) and not chapter.reader.project_id.is_empty() and not chapter.reader.game_version.is_empty() and not chapter.snapshot_path.is_empty()

func normalized_selector(raw:Variant)->Dictionary:
	# Shape-gate only, not authority. Actual live source view/available/
	# supported and result hooks must also approve the exact selector.
	if not raw is Dictionary:return {}
	if raw.get("kind")=="choice":
		if not _id(raw.get("choiceId")):return {}
		if raw.size()==2:return raw.duplicate(true)
		if raw.size()!=3 or not raw.has("stamp375") or not raw["stamp375"] is String or raw["stamp375"].length()>128 or _stamp_re.search(raw["stamp375"])==null:return {}
		return raw.duplicate(true)
	if raw.get("kind")=="encounter-key":
		if not _fields(raw,["kind","key","encounterId","turn"]) or not _id(raw["key"]) or not _natural(raw["encounterId"],1000000) or not _natural(raw["turn"],1000000) or raw["encounterId"]<1 or raw["turn"]<1:return {}
		return {"kind":"encounter-key","key":raw["key"],"encounterId":int(raw["encounterId"]),"turn":int(raw["turn"])}
	return {}

func encode_draw(value:float)->String:
	# Save the exact consumed IEEE-754 double, not a seed or rounded JSON
	# decimal; Godot's encode/decode_double uses the same little-endian bytes.
	if not is_finite(value) or value<0.0 or value>=1.0:return ""
	var bytes=PackedByteArray()
	bytes.resize(8)
	bytes.encode_double(0,value)
	return "" if (bytes[7]&128)!=0 else bytes.hex_encode()

func decode_draw(hex_value:Variant)->Variant:
	if not hex_value is String or hex_value.length()!=16 or _draw_re.search(hex_value)==null:return null
	var bytes=hex_value.hex_decode()
	if bytes.size()!=8 or (bytes[7]&128)!=0:return null
	var value:float=bytes.decode_double(0)
	if not is_finite(value) or value<0.0 or value>=1.0:return null
	return value

func command_record(selector:Dictionary,draws:Array,after_hash:String)->Dictionary:
	var normalized=normalized_selector(selector)
	if normalized.is_empty() or not _hash(after_hash) or draws.size()>MAX_DRAWS_PER_COMMAND:return {}
	for draw in draws:
		if decode_draw(draw)==null:return {}
	return {"selector":normalized,"draws":draws.duplicate(true),"rngCalls":draws.size(),"stateSha256":after_hash}

func _exact(module:RefCounted,result:Dictionary,identity:String)->bool:
	return result.get("ok",false) and result.get("state") is Dictionary and result.get("requiresWorldSync",true)==false and result.get("snapshotSha256")==identity and result.get("stateSha256")==module.fingerprint(result["state"])

func replay(chapter:RefCounted,prologue:Variant,commands:Variant,terminal_hash:Variant,entry_hash:Variant,journey_commands:Variant)->Dictionary:
	last_error=""
	if not _identity_ready(chapter) or FileAccess.get_sha256(chapter.snapshot_path)!=chapter.reader.snapshot_sha256:
		return _reject("No unchanged, hash-verified source snapshot.")
	if not _hash(terminal_hash) or not _hash(entry_hash) or not journey_commands is Array or journey_commands.size()>MAX_COMMANDS:
		return _reject("Malformed or excessive G3 replay.")
	# Reconstruct the whole first chapter; never accept a prepared end state.
	var chapter_saves=ChapterSave.new()
	var first:Dictionary=chapter_saves.replay(chapter,prologue,commands)
	if first.is_empty() or first.get("phase")!="chapter1" or not chapter.eligible_for_arc(first["state"]) or chapter_saves.state_hash(first["state"])!=terminal_hash:
		return _reject("The complete native chapter-one replay does not match its accepted terminal.")
	var terminal:Dictionary=first["state"]
	var identity:String=chapter.reader.snapshot_sha256
	var module=JourneyState.new()
	if not module.load_snapshot(chapter.snapshot_path,identity):
		return _reject(module.last_error)
	var entry:Dictionary=module.begin_from_chapter1(terminal)
	if not _exact(module,entry,identity) or entry.get("rngCalls",-1)!=0 or module.fingerprint(entry["state"])!=entry_hash or chapter_saves.state_hash(terminal)!=terminal_hash:
		return _reject("Source journey entry fingerprint differs.")
	var state:Dictionary=entry["state"]
	var canonical_commands:Array=[]
	for stored in journey_commands:
		if not _fields(stored,COMMAND_FIELDS) or not _hash(stored.get("stateSha256")) or not stored.get("draws") is Array or not _natural(stored.get("rngCalls"),MAX_DRAWS_PER_COMMAND) or int(stored["rngCalls"])!=stored["draws"].size():
			return _reject("Malformed recorded journey command or RNG count.")
		var selector=normalized_selector(stored["selector"])
		if selector.is_empty():return _reject("Unknown recorded journey selector.")
		var offered:bool=false
		var view:Dictionary=module.view(state)
		if not view.get("ok",false):return _reject("Stored journey scene is outside the current verified source.")
		for row in view["scene"]["options"]:
			if row["selector"]==selector and row.get("available",false) and row.get("supported",false):
				offered=true;break
		if not offered:return _reject("Recorded journey option or stamp is stale, unsupported or forged.")
		var values:Array=[]
		for encoded in stored["draws"]:
			var value:Variant=decode_draw(encoded)
			if value==null:return _reject("Invalid recorded RNG double.")
			values.append(value)
		var consumed:Array=[0]
		var overrun:Array=[false]
		var draw=func()->float:
			var i:int=consumed[0]
			consumed[0]+=1
			if i>=values.size():
				overrun[0]=true
				return 0.5 # Result is discarded if this branch is ever taken.
			return values[i]
		var before:String=module.fingerprint(state)
		var input:Dictionary=state.duplicate(true)
		var result:Dictionary=module.apply(input,selector,draw)
		if not _exact(module,result,identity) or overrun[0] or consumed[0]!=values.size() or result.get("rngCalls",-1)!=consumed[0] or module.fingerprint(input)!=before or module.fingerprint(state)!=before:
			return _reject("RNG consumption, source transaction, or replay input differs; original retained.")
		if result["stateSha256"]!=stored["stateSha256"]:
			return _reject("Recorded journey step fingerprint differs; original retained.")
		state=result["state"]
		canonical_commands.append(command_record(selector,stored["draws"],stored["stateSha256"]))
	# Every current approved stage has an actual native source view, including
	# the two known final outcomes. Unknown endpoints cannot be installed.
	if not module.view(state).get("ok",false):
		return _reject("Final replay scene is not supported in this candidate.")
	return {"module":module,"state":state,"terminal":terminal,"terminalSha256":terminal_hash,"entrySha256":entry_hash,
		"prologueChoices":first["prologueChoices"],"chapterCommands":first["commands"],"journeyCommands":canonical_commands}

func decode(chapter:RefCounted,record:Variant)->Dictionary:
	last_error=""
	if not _identity_ready(chapter):return _reject("No validated original G2 source.")
	if not _fields(record,FIELDS):return _reject("Malformed G3 save; original retained.")
	if record["format"]!=FORMAT or not _natural(record["schemaVersion"],10) or record["schemaVersion"]!=SCHEMA_VERSION or record["replayVersion"]!=REPLAY_VERSION or record["snapshotSha256"]!=chapter.reader.snapshot_sha256 or record["projectId"]!=chapter.reader.project_id or record["gameVersion"]!=chapter.reader.game_version or record["g2ReplayVersion"]!=ChapterSave.REPLAY_VERSION or not _hash(record["stateSha256"]):
		return _reject("G3 format, version, project or source differs; original retained.")
	var restored=replay(chapter,record["g2PrologueChoices"],record["g2Commands"],record["g2TerminalSha256"],record["journeyEntrySha256"],record["journeyCommands"])
	if restored.is_empty():return restored
	if restored["module"].fingerprint(restored["state"])!=record["stateSha256"]:
		return _reject("G3 complete replay digest differs; original retained.")
	return restored

func encode(chapter:RefCounted,prologue:Array,chapter_commands:Array,terminal_hash:String,entry_hash:String,journey_commands:Array,current_state:Dictionary)->Dictionary:
	last_error=""
	if not _identity_ready(chapter):return _reject("No verified source for G3 save.")
	# Module fingerprint uses normalized safe-number JSON from actual source.
	# Encoding the current view never serializes that runtime dictionary.
	var source=JourneyState.new()
	var current_hash:String=source.fingerprint(current_state)
	var record={"format":FORMAT,"schemaVersion":SCHEMA_VERSION,"replayVersion":REPLAY_VERSION,"snapshotSha256":chapter.reader.snapshot_sha256,
		"projectId":chapter.reader.project_id,"gameVersion":chapter.reader.game_version,"g2ReplayVersion":ChapterSave.REPLAY_VERSION,"g2PrologueChoices":prologue.duplicate(true),"g2Commands":chapter_commands.duplicate(true),
		"g2TerminalSha256":terminal_hash,"journeyEntrySha256":entry_hash,"journeyCommands":journey_commands.duplicate(true),"stateSha256":current_hash}
	if decode(chapter,record).is_empty():return {}
	if JSON.stringify(record,"",true,true).to_utf8_buffer().size()>MAX_BYTES:return _reject("G3 replay record exceeds size limit.")
	return record

func file_path(chapter:RefCounted,slot:int)->String:
	if not _identity_ready(chapter) or slot<1 or slot>SLOT_COUNT:return ""
	return "user://g3-journey-replay/"+chapter.reader.snapshot_sha256+"/slot-"+str(slot)+".json"

func _read_path(chapter:RefCounted,path:String)->Dictionary:
	if path.is_empty():return _reject("Invalid independent G3 slot.")
	var file=FileAccess.open(path,FileAccess.READ)
	if file==null:return _reject("此旅程儲存欄目前無可讀取的存檔。")
	if file.get_length()<1 or file.get_length()>MAX_BYTES:
		file.close()
		return _reject("G3 save empty or excessive; original retained.")
	var bytes=file.get_buffer(file.get_length())
	file.close()
	var raw=bytes.get_string_from_utf8()
	if raw.to_utf8_buffer()!=bytes:return _reject("Invalid G3 save encoding; original retained.")
	var parser=JSON.new()
	if parser.parse(raw)!=OK:return _reject("Damaged G3 save; original retained.")
	return decode(chapter,parser.data)

func read_file(chapter:RefCounted,slot:int)->Dictionary:
	last_error=""
	return _read_path(chapter,file_path(chapter,slot))

func write_file(chapter:RefCounted,slot:int,prologue:Array,chapter_commands:Array,terminal_hash:String,entry_hash:String,journey_commands:Array,current_state:Dictionary)->bool:
	last_error=""
	var path=file_path(chapter,slot)
	if path.is_empty():
		last_error="Invalid independent G3 save slot."
		return false
	var existed=FileAccess.file_exists(path)
	var prior_hash=""
	if existed:
		prior_hash=FileAccess.get_sha256(path)
		if prior_hash.is_empty() or _read_path(chapter,path).is_empty():
			last_error="此旅程欄已有不相容或損壞檔案，保留原始檔；可選其他欄。"
			return false
	var record=encode(chapter,prologue,chapter_commands,terminal_hash,entry_hash,journey_commands,current_state)
	if record.is_empty():return false
	if DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(path.get_base_dir()))!=OK:
		last_error="Cannot create independent G3 save directory."
		return false
	var temp=path+".new-"+str(OS.get_process_id())+"-"+str(Time.get_ticks_usec())
	if FileAccess.file_exists(temp):
		last_error="G3 temporary file already exists."
		return false
	var raw=JSON.stringify(record,"",true,true)
	var bytes=raw.to_utf8_buffer()
	var stream=FileAccess.open(temp,FileAccess.WRITE)
	if stream==null:
		last_error="Cannot open G3 temporary file."
		return false
	stream.store_buffer(bytes)
	stream.flush()
	var wrote=stream.get_error()==OK
	stream.close()
	if not wrote or FileAccess.get_sha256(temp)!=raw.sha256_text():
		last_error="G3 temporary write/hash failed; original retained."
		DirAccess.remove_absolute(ProjectSettings.globalize_path(temp))
		return false
	if _read_path(chapter,temp).is_empty():
		last_error="G3 temporary replay validation failed: "+last_error
		DirAccess.remove_absolute(ProjectSettings.globalize_path(temp))
		return false
	if (existed and FileAccess.get_sha256(path)!=prior_hash) or (not existed and FileAccess.file_exists(path)):
		last_error="G3 save changed during write; original retained."
		DirAccess.remove_absolute(ProjectSettings.globalize_path(temp))
		return false
	if DirAccess.rename_absolute(ProjectSettings.globalize_path(temp),ProjectSettings.globalize_path(path))!=OK:
		last_error="G3 save rename failed; original not intentionally replaced."
		DirAccess.remove_absolute(ProjectSettings.globalize_path(temp))
		return false
	last_error=""
	return true
