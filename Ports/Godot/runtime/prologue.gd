extends RefCounted
## Native G1 prologue rule reader. Refuses unsupported input rather than
## silently reproducing only part of a choice. No fixture or JS execution.

class Missing:
	extends RefCounted

const START = "fire337"
const TERMINAL = "guild"
const MAPS = ["flags", "hidden", "trait", "attr", "relation"]
const INTS = ["version", "rulesVersion", "gold", "hp", "maxhp", "sp", "maxsp", "actions", "day", "slot"]
const ROW_KEYS = ["id", "kind", "title", "speaker", "text", "voice", "caption", "art", "cast", "choices", "editor"]
const CHOICE_KEYS = ["choiceId", "text", "to", "when", "cond", "stage", "flags", "h", "trait"]
const MAX_SAFE = 9007199254740991
var last_error: String = ""
var snapshot_sha256: String = ""
var project_id: String = ""
var game_version: String = ""
var _rows: Dictionary = {}
var _scope: Dictionary = {}
var _flag_keys: Dictionary = {}
var _trait_keys: Dictionary = {}
var _tell: Dictionary = {}
var _initial: Dictionary = {}
var _low: int = 0
var _high: int = 0
var _ready: bool = false
var _missing = Missing.new()
var _id_re = RegEx.new()

func _init() -> void:
	_id_re.compile("^[A-Za-z0-9_.:/-]+$")

func _fail(message: String) -> bool:
	if last_error.is_empty():
		last_error = message
	return false

func _identifier(value: Variant) -> bool:
	return value is String and _id_re.search(value) != null

func _integer(value: Variant) -> bool:
	if value is int:
		return value >= -MAX_SAFE and value <= MAX_SAFE
	if value is float:
		return is_finite(value) and value == floor(value) and abs(value) <= MAX_SAFE
	return false

func _keys_supported(value: Dictionary, allowed: Array) -> bool:
	for key in value:
		if not allowed.has(key):
			return false
	return true

func _absent(value: Variant) -> bool:
	return typeof(value) == TYPE_OBJECT and value == _missing

func _truth(value: Variant) -> bool:
	if _absent(value) or value == null:
		return false
	if value is Array or value is Dictionary:
		return true # JS truth, not container emptiness.
	if value is bool:
		return value
	if value is int or value is float:
		return value != 0
	if value is String:
		return not value.is_empty()
	return false

func _read_path(data: Dictionary, dotted: Variant) -> Variant:
	if not dotted is String or dotted.is_empty():
		_fail("Invalid $get path")
		return _missing
	var parts: PackedStringArray = dotted.split(".")
	if not (["node"]+MAPS+INTS).has(parts[0]) or parts.size()>2:
		_fail("Unsupported state query " + dotted)
		return _missing
	var current: Variant = data
	for key in parts:
		if not _identifier(key):
			_fail("Invalid $get key")
			return _missing
		if not current is Dictionary or not current.has(key):
			return _missing
		current = current[key]
	return current

func _resolve(value: Variant, state: Dictionary) -> Variant:
	# Only the expression subset needed and verified for this G1 fixture.
	if not value is Dictionary and not value is Array:
		return value
	if value is Array:
		var result: Array = []
		for entry in value:
			result.append(_resolve(entry, state))
		return result
	if value.has("$get"):
		if value.size() != 1:
			_fail("Unsupported $get fields")
			return _missing
		return _read_path(state, value["$get"])
	if value.has("$if"):
		var args: Variant = value["$if"]
		if value.size() != 1 or not args is Array or args.size() != 3:
			_fail("Invalid $if expression")
			return _missing
		var condition: Variant = _resolve(args[0], state)
		if not last_error.is_empty():
			return _missing
		return _resolve(args[1] if _truth(condition) else args[2], state)
	var out: Dictionary = {}
	for key in value:
		if str(key).begins_with("$"):
			_fail("Unsupported expression " + str(key))
			return _missing
		out[key] = _resolve(value[key], state)
	return out

func _supported_expression(value: Variant) -> bool:
	# Preflight unreachable branches as well. No unsupported expressions
	# smuggled into a release even when a particular run doesn't take them.
	if value is Array:
		for item in value:
			if not _supported_expression(item):
				return false
	elif value is Dictionary:
		if value.has("$get"):
			if value.size() != 1 or not value["$get"] is String or value["$get"].is_empty():
				return _fail("Invalid $get expression")
			var parts: PackedStringArray = value["$get"].split(".")
			if not (["node"]+MAPS+INTS).has(parts[0]) or parts.size()>2:
				return _fail("Unsupported state query")
			for key in parts:
				if not _identifier(key):
					return _fail("Invalid $get key")
			return true
		if value.has("$if"):
			var args: Variant = value["$if"]
			if value.size() != 1 or not args is Array or args.size() != 3:
				return _fail("Invalid $if expression")
			return _supported_expression(args)
		for key in value:
			if str(key).begins_with("$"):
				return _fail("Unsupported expression " + str(key))
			if not _supported_expression(value[key]):
				return false
	return true

func _map_projection(value: Variant, key: String) -> Variant:
	if not value is Dictionary:
		_fail("Missing or invalid state map: " + key)
		return null
	var result: Dictionary = {}
	for id in value:
		var item: Variant = value[id]
		if not _identifier(id):
			_fail("Invalid state key in " + key)
			return null
		if key == "flags":
			if not item is bool:
				_fail("Invalid flag type: " + id)
				return null
			result[id] = item
		else:
			if not _integer(item):
				_fail("Invalid integer state: " + key + "/" + id)
				return null
			result[id] = int(item)
	return result

func _project(value: Dictionary) -> Dictionary:
	if not _identifier(value.get("node")):
		_fail("Invalid scene identity")
		return {}
	var out = {"node": value["node"]}
	for name in MAPS:
		var mapped: Variant = _map_projection(value.get(name), name)
		if mapped == null:
			return {}
		out[name] = mapped
	for name in INTS:
		var item: Variant = value.get(name)
		if not _integer(item):
			_fail("Invalid integer state: " + name)
			return {}
		out[name] = int(item)
	return out

func projection(value: Dictionary) -> Dictionary:
	last_error = ""
	return _project(value)

func _validate_choice(choice: Variant, row_id: String, choice_ids: Dictionary) -> bool:
	if not choice is Dictionary or not _keys_supported(choice, CHOICE_KEYS):
		return _fail("Unsupported choice fields at " + row_id)
	var id: Variant = choice.get("choiceId")
	if not _identifier(id) or choice_ids.has(id):
		return _fail("Invalid/duplicate choice ID at " + row_id)
	choice_ids[id] = true
	if not _identifier(choice.get("to")) or not _rows.has(choice["to"]):
		return _fail("Unsupported destination at " + id)
	if not choice.has("text") or not _supported_expression(choice["text"]):
		return _fail("Missing or unsupported choice text: " + id)
	if choice.has("stage") and choice["stage"] != null:
		return _fail("Unsupported choice stage: " + id)
	for key in ["when", "cond"]:
		if choice.has(key) and not _supported_expression(choice[key]):
			return false
	if choice.has("flags"):
		if _map_projection(choice["flags"],"flags") == null:
			return false
		for key in choice["flags"]:
			_flag_keys[key] = true
	if choice.has("h"):
		var modifiers: Variant = _map_projection(choice["h"],"hidden")
		if modifiers == null:
			return false
		for key in modifiers:
			if not _initial["hidden"].has(key):
				return _fail("Unknown hidden value " + key)
	if choice.has("trait"):
		if not _identifier(choice["trait"]):
			return _fail("Invalid trait ID")
		_trait_keys[choice["trait"]] = true
	return true

func _walk_scope(id: String, active: Dictionary, done: Dictionary, choice_ids: Dictionary, variants: Dictionary, depth: int) -> bool:
	if depth > 12 or active.has(id):
		return _fail("Unsupported loop/long prologue at " + id)
	if done.has(id):
		return true
	var row: Dictionary = _rows[id]
	if not _keys_supported(row, ROW_KEYS) or not ["main", "extra"].has(row.get("kind")):
		return _fail("Unsupported scene fields/kind: " + id)
	if variants.has(id):
		return _fail("Scene variant adapter not implemented: " + id)
	for field in ["title", "speaker", "text", "cast"]:
		if not row.has(field) or not _supported_expression(row[field]):
			return _fail("Invalid display expression " + id + "/" + field)
	_scope[id] = true
	# Guild is an intentionally explicit boundary, not a false empty menu.
	if id == TERMINAL:
		done[id] = true
		return true
	if not row.get("choices") is Array or row["choices"].is_empty():
		return _fail("No source choices before guild: " + id)
	active[id] = true
	for choice in row["choices"]:
		if not _validate_choice(choice,id,choice_ids):
			return false
		if not _walk_scope(choice["to"],active,done,choice_ids,variants,depth+1):
			return false
	active.erase(id)
	done[id] = true
	return true

func load_snapshot(file: String, expected_sha256: String) -> bool:
	last_error = ""
	_ready = false
	_rows.clear()
	_scope.clear()
	_flag_keys.clear()
	_trait_keys.clear()
	_tell.clear()
	_initial.clear()
	snapshot_sha256 = ""
	project_id = ""
	game_version = ""
	if not FileAccess.file_exists(file) or expected_sha256.length() != 64:
		return _fail("A built snapshot and its expected SHA-256 are required.")
	var hash = FileAccess.get_sha256(file)
	if hash != expected_sha256.to_lower():
		return _fail("Snapshot fingerprint mismatch.")
	var stream = FileAccess.open(file,FileAccess.READ)
	if stream == null:
		return _fail("Snapshot unavailable.")
	var parser = JSON.new()
	if parser.parse(stream.get_as_text()) != OK or not parser.data is Dictionary:
		return _fail("Invalid snapshot JSON.")
	var book: Dictionary = parser.data
	if book.get("format") != "venus-dream" or book.get("schemaVersion") != 1 or book.get("version") != "3.7.5":
		return _fail("Unsupported snapshot version.")
	var project: Variant = book.get("project")
	var content: Variant = book.get("content")
	if not project is Dictionary or not content is Dictionary or not _identifier(project.get("id")):
		return _fail("Invalid project/content identity.")
	if not project.get("patches",[]) is Array or not project.get("patches",[]).is_empty():
		return _fail("G1 does not apply author prose patches; use the pinned base project.")
	var systems: Variant = content.get("systems")
	var edition: Variant = content.get("edition")
	if not systems is Dictionary or not edition is Dictionary or systems.get("entry") != START or not systems.get("initial") is Dictionary:
		return _fail("Unsupported entry/initial state.")
	var rules: Variant = project.get("rules337",edition.get("rules337"))
	if not rules is Dictionary or not rules.get("base") is Dictionary:
		return _fail("Missing rule initial values.")
	var base_state: Dictionary = systems["initial"].duplicate(true)
	base_state["node"] = systems["entry"]
	base_state["hidden"] = rules["base"].duplicate(true)
	_initial = _project(base_state)
	if _initial.is_empty():
		return false
	var bounds: Variant = systems.get("bounds")
	if not bounds is Dictionary or not bounds.get("hidden") is Array or bounds["hidden"].size() != 2 or not _integer(bounds["hidden"][0]) or not _integer(bounds["hidden"][1]):
		return _fail("Invalid hidden bounds.")
	_low = int(bounds["hidden"][0])
	_high = int(bounds["hidden"][1])
	if _low > _high:
		return _fail("Contradictory hidden bounds.")
	for key in _initial["hidden"]:
		if _initial["hidden"][key] < _low or _initial["hidden"][key] > _high:
			return _fail("Hidden initial value outside bounds.")
	for key in _initial["flags"]:
		_flag_keys[key] = true
	for key in _initial["trait"]:
		_trait_keys[key] = true
	var rows: Variant = content.get("scenes")
	if not rows is Array:
		return _fail("Missing source scenes.")
	for row in rows:
		if not row is Dictionary or not _identifier(row.get("id")) or _rows.has(row["id"]):
			return _fail("Invalid/duplicate source scene ID.")
		_rows[row["id"]] = row
	if not _rows.has(START) or not _rows.has(TERMINAL):
		return _fail("Missing prologue boundary.")
	var variant_root: Variant = content.get("variants",{})
	if not variant_root is Dictionary or not variant_root.get("scenes",{}) is Dictionary:
		return _fail("Invalid variant index.")
	var dialogue: Variant = content.get("dialogue")
	if not dialogue is Dictionary or not dialogue.get("tell336") is Dictionary:
		return _fail("Missing approved prologue presentation text.")
	for key in ["past1","wake"]:
		var line: Variant = dialogue["tell336"].get(key)
		if not line is String:
			return _fail("Invalid approved tell336 text at "+key)
		_tell[key]=line
	if not _walk_scope(START,{},{},{},variant_root.get("scenes",{}),0):
		return false
	if not _scope.has(TERMINAL):
		return _fail("Guild boundary not reachable in source.")
	snapshot_sha256 = hash
	project_id = project["id"]
	game_version = book["version"]
	_ready = true
	return true

func start_run() -> Dictionary:
	last_error = ""
	if not _ready:
		_fail("No validated snapshot.")
		return {}
	return _initial.duplicate(true)

func _scope_state(state: Dictionary) -> Dictionary:
	if not _ready or not _scope.has(state.get("node")):
		_fail("State outside G1 boundary.")
		return {}
	var projected = _project(state)
	if projected.is_empty():
		return {}
	if state.size()!=projected.size():
		_fail("Unknown fields in G1 state.")
		return {}
	for name in INTS+["attr","relation"]:
		if projected[name]!=_initial[name]:
			_fail("Unsupported change to G1 constant field: "+name)
			return {}
	if projected["hidden"].size()!=_initial["hidden"].size():
		_fail("Invalid hidden state shape.")
		return {}
	for key in projected["hidden"]:
		var value: int = projected["hidden"][key]
		if not _initial["hidden"].has(key) or value<_low or value>_high:
			_fail("Invalid hidden state value or ID.")
			return {}
	for key in projected["flags"]:
		if not _flag_keys.has(key):
			_fail("Unknown prologue flag.")
			return {}
	for key in projected["trait"]:
		if not _trait_keys.has(key) or projected["trait"][key]<0 or projected["trait"][key]>12+int(_initial["trait"].get(key,0)):
			_fail("Invalid prologue trait.")
			return {}
	return projected

func visible_choices(state: Dictionary) -> Array:
	last_error = ""
	var clean = _scope_state(state)
	if clean.is_empty():
		return []
	var id: String = clean["node"]
	if id == TERMINAL:
		return []
	var out: Array = []
	for choice in _rows[id]["choices"]:
		var when: Variant = _resolve(choice.get("when",true),clean)
		if not last_error.is_empty():
			return []
		if not _truth(when):
			continue
		var cond: Variant = _resolve(choice.get("cond",true),clean)
		if not last_error.is_empty():
			return []
		if cond is bool and not cond:
			continue
		var label: Variant = _resolve(choice["text"],clean)
		if not last_error.is_empty() or not label is String:
			_fail("Unsupported choice display.")
			return []
		out.append({"choiceId":choice["choiceId"],"text":label})
	if out.is_empty():
		_fail("No visible choice before guild.")
	return out

func view(state: Dictionary) -> Dictionary:
	last_error = ""
	var clean = _scope_state(state)
	if clean.is_empty():
		return {}
	var row: Dictionary = _rows[clean["node"]]
	var result = {"node":clean["node"],"atBoundary":clean["node"]==TERMINAL}
	for field in ["title","speaker","text"]:
		var value: Variant = _resolve(row[field],clean)
		if not last_error.is_empty() or not value is String:
			_fail("Unsupported display field " + field)
			return {}
		result[field] = value
	# Exact existing JS Source/canon336.js tell336() prologue overlays,
	# read from shared author-approved dialogue data; no new text or rules.
	if clean["node"]=="past1":
		result["text"]=_tell["past1"]+"\n\n"+result["text"]
	elif clean["node"]=="wake":
		result["text"]+="\n"+_tell["wake"]
	var cast: Variant=_resolve(row["cast"],clean)
	if not last_error.is_empty() or not cast is Array or not cast.all(func(id):return _identifier(id)):
		_fail("Invalid scene actor IDs.")
		return {}
	result["actorIds"]=cast
	result["choices"] = visible_choices(clean)
	if not last_error.is_empty():
		return {}
	return result

func advance(state: Dictionary, choice_id: String) -> Dictionary:
	last_error = ""
	var clean = _scope_state(state)
	if clean.is_empty():
		return {}
	var options = visible_choices(clean)
	if not last_error.is_empty() or not options.any(func(option): return option["choiceId"] == choice_id):
		_fail("Illegal or unavailable choice: " + choice_id)
		return {}
	for choice in _rows[clean["node"]]["choices"]:
		if choice["choiceId"] != choice_id:
			continue
		for key in choice.get("h",{}):
			var sum: int = int(clean["hidden"][key]) + int(choice["h"][key])
			clean["hidden"][key] = clampi(sum,_low,_high)
		if choice.has("trait"):
			var id: String = choice["trait"]
			clean["trait"][id] = int(clean["trait"].get(id,0))+1
		for key in choice.get("flags",{}):
			clean["flags"][key] = choice["flags"][key]
		clean["node"] = choice["to"]
		return clean
	_fail("Choice missing from source.")
	return {}
