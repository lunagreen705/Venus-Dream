extends RefCounted
## Private developer-only media verifier; G1 remains text-only.
## Nothing is rendered, played, copied or approved by this adapter.
const A1 = {
	"bg_mine": "0c88646216ec5a6461d271f3dd7e69abf8aabcde",
	"bg_canal": "58e6378e4a02bd89fc46fe6330d3ef555b29b856",
	"fx_mine": "cc350e135d33303a7e92ccd6da7482bf1af15990",
	"fx_canal": "636126146eba1e842e1f70c5792189d74174feef",
}
const A1_SOURCE = "020141ae5117401919430566afcc0ce6aff83705"
const FILM_PATH = "Assets/Video/a_dreamfilm.mp4"
const FILM_BLOB = "eb80b6ed743d931c2005d1bc62dc434281c5176a"
const MODES = ["internal-existing", "internal-candidate"]
var last_error: String = ""
var contract_sha256: String = ""
var _asset_root: String = ""
var _mode: String = ""
var _records: Dictionary = {}
var _ready: bool = false
var _ids = RegEx.new()
var _hex40 = RegEx.new()
var _hex64 = RegEx.new()

func _init() -> void:
	_ids.compile("^[A-Za-z0-9_]+$")
	_hex40.compile("^[a-f0-9]{40}$")
	_hex64.compile("^[a-f0-9]{64}$")

func _fail(message: String) -> bool:
	last_error = message
	return false

func _reject(message: String) -> Dictionary:
	_fail(message)
	return {}

func _id(v: Variant) -> bool:
	if not v is String:
		return false
	var found = _ids.search(v)
	return found != null and found.get_string() == v

func _hash(v: Variant, long_hash: bool) -> bool:
	return v is String and v.length() == (64 if long_hash else 40) and (_hex64 if long_hash else _hex40).search(v) != null

func _whole_positive(v: Variant) -> bool:
	if v is int:
		return v > 0 and v <= 9007199254740991
	if v is float:
		return is_finite(v) and v > 0 and v == floor(v) and v <= 9007199254740991
	return false

func _digest(bytes: PackedByteArray, kind: int) -> String:
	var ctx = HashingContext.new()
	if ctx.start(kind) != OK or ctx.update(bytes) != OK:
		return ""
	return ctx.finish().hex_encode()

func _reset() -> void:
	_ready = false
	_records.clear()
	_asset_root = ""
	_mode = ""
	contract_sha256 = ""
	last_error = ""

## The caller must choose the independently pinned expected SHA; it must not
## derive authorization from an arbitrary file's self-reported hash.
## "snapshot" accepts built App/venus.json; "manifest" accepts the manifest alone.
## No default mode; there is deliberately no formal/external player mode.
func open_contract(file: String, expected_sha256: String, asset_root: String, mode: String, envelope: String) -> bool:
	_reset()
	if not MODES.has(mode):
		return _fail("Only explicit internal developer QA media modes are supported.")
	if not _hash(expected_sha256,true) or not FileAccess.file_exists(file):
		return _fail("A pinned media contract and expected SHA-256 are required.")
	var data: PackedByteArray = FileAccess.get_file_as_bytes(file)
	var actual = _digest(data,HashingContext.HASH_SHA256)
	if actual != expected_sha256:
		return _fail("Media contract fingerprint mismatch.")
	var parser = JSON.new()
	if parser.parse(data.get_string_from_utf8()) != OK or not parser.data is Dictionary:
		return _fail("Invalid media contract JSON.")
	var doc: Variant = parser.data
	if envelope == "snapshot":
		if doc.get("format") != "venus-dream" or doc.get("schemaVersion") != 1 or doc.get("version") != "3.7.5":
			return _fail("Unsupported game snapshot.")
		var presentation: Variant = doc.get("presentation")
		if not presentation is Dictionary:
			return _fail("Snapshot has no presentation map.")
		doc = presentation.get("mediaManifest")
	elif envelope != "manifest":
		return _fail("Unsupported media envelope.")
	if not _configure_document(doc,asset_root,mode):
		return false
	contract_sha256 = actual
	return true

func _add_ids(ids: Variant, target: Dictionary) -> bool:
	if not ids is Array:
		return _fail("Expected a stable ID list.")
	var seen: Dictionary = {}
	for id in ids:
		if not _id(id) or seen.has(id):
			return _fail("Invalid or duplicate stable ID in reference list.")
		seen[id] = true
		target[id] = true
	return true

func _reference_sets(refs: Variant) -> Dictionary:
	if not refs is Dictionary:
		return _reject("Missing manifest references.")
	var runtime: Dictionary = {}
	for k in ["journeyArt","chapterPortraits","legacyArt","projectAssetIds"]:
		if not _add_ids(refs.get(k),runtime):
			return {}
	var all: Dictionary = runtime.duplicate()
	if not _add_ids(refs.get("allPortraits"),all):
		return {}
	var audio_keys: Variant = refs.get("audioKeys")
	if not audio_keys is Dictionary:
		return _reject("Missing audio key map.")
	for key in audio_keys:
		if not _id(key) or audio_keys[key] != "fx_"+key:
			return _reject("Invalid audio key mapping.")
		runtime[audio_keys[key]] = true
		all[audio_keys[key]] = true
	var backgrounds: Variant = refs.get("backgrounds")
	if not backgrounds is Dictionary:
		return _reject("Missing backdrop map.")
	for key in backgrounds:
		if not _id(key) or backgrounds[key] != "bg_"+key or not refs["journeyArt"].has(backgrounds[key]):
			return _reject("Backdrop ID must match the journey source.")
	var cues: Variant = refs.get("cueAssetIds")
	if not cues is Dictionary:
		return _reject("Missing cue media map.")
	for key in cues:
		var checked: Dictionary = {}
		if not key is String or key.is_empty() or not _add_ids(cues[key],checked):
			return _reject("Invalid cue references.")
		for id in checked:
			if not refs["projectAssetIds"].has(id):
				return _reject("Cue refers to unknown project media: "+id)
	return {"runtime":runtime,"all":all}

func _expected_path(id: String, kind: Variant) -> String:
	match kind:
		"background", "atlas", "sprite-sheet", "portrait":
			return "Assets/Art/"+id+".png"
		"ambience", "foley":
			return "Assets/Audio/"+id+".wav"
		"cg":
			return "Assets/Images/"+id+".png"
		"bgm":
			return "Assets/Audio/"+id+".mp3"
		"film":
			return "Assets/Video/"+id+".mp4"
	return ""

# Internal parsing step, reached publicly only after checking the pinned bytes.
func _configure_document(doc: Variant, asset_root: String, mode: String) -> bool:
	_ready = false
	contract_sha256 = ""
	_records.clear()
	if not MODES.has(mode):
		return _fail("Unsupported media mode.")
	if not doc is Dictionary or doc.get("schemaVersion") != 1 or doc.get("scope") != "private-development-candidate":
		return _fail("Unknown/absent P2 media manifest.")
	var policy: Variant = doc.get("policy")
	if not policy is Dictionary or policy.get("formalReleaseApproved") != false or policy.get("publicReleaseApproved") != false:
		return _fail("This verifier is only for the not-released P2 developer contract.")
	if not asset_root.is_absolute_path() or asset_root.begins_with("res://") or asset_root.begins_with("user://") or DirAccess.open(asset_root) == null:
		return _fail("An explicit readable external asset root is required.")
	var sets: Dictionary = _reference_sets(doc.get("references"))
	if sets.is_empty():
		return false
	var entries: Variant = doc.get("assets")
	if not entries is Array:
		return _fail("Missing assets array.")
	var paths: Dictionary = {}
	for item in entries:
		if not item is Dictionary or not _id(item.get("id")):
			return _fail("Invalid asset entry.")
		var id: String = item["id"]
		var wanted_path = _expected_path(id,item.get("kind"))
		if wanted_path.is_empty() or item.get("path") != wanted_path or paths.has(wanted_path) or _records.has(id) or not sets["all"].has(id):
			return _fail("Unknown/duplicate/unsafe asset path or ID: "+id)
		var usage = "runtime-candidate" if A1.has(id) else ("runtime-existing" if sets["runtime"].has(id) else "author-reference")
		if item.get("usage") != usage or not item.get("privatePlayerEligible") is bool or item["privatePlayerEligible"] != (usage == "runtime-existing"):
			return _fail("Asset eligibility differs from referenced source: "+id)
		if item.get("formalApproval") != "not-recorded" or item.get("rightsStatus") != "needs-review":
			return _fail("Unexpected formal approval/rights state: "+id)
		if not _hash(item.get("gitBlobSha1"),false) or not _hash(item.get("sourceRef"),false) or not _whole_positive(item.get("bytes")):
			return _fail("Missing or invalid media identity: "+id)
		if A1.has(id) and (item["gitBlobSha1"] != A1[id] or item["sourceRef"] != A1_SOURCE):
			return _fail("Not the pinned A1 source: "+id)
		if item.has("declaredSha256") and item["declaredSha256"] != null and not _hash(item["declaredSha256"],true):
			return _fail("Invalid declared SHA-256: "+id)
		if item.get("integrity") == "verified-local":
			if not _hash(item.get("sha256"),true):
				return _fail("Invalid measured SHA-256: "+id)
		elif item.get("integrity") == "declared-only":
			if id != "a_dreamfilm" or item["path"] != FILM_PATH or item["gitBlobSha1"] != FILM_BLOB or not item.has("sha256") or item["sha256"] != null or not _hash(item.get("declaredSha256"),true):
				return _fail("Unsupported declared-only asset: "+id)
		else:
			return _fail("Unknown media integrity state: "+id)
		_records[id] = item.duplicate(true)
		paths[wanted_path] = true
	if _records.size() != sets["all"].size():
		return _fail("Manifest is missing required references.")
	for id in A1:
		if not _records.has(id):
			return _fail("P2 A1 candidate reference missing: "+id)
	_asset_root = asset_root.simplify_path()
	_mode = mode
	_ready = true
	return true

func _safe_file(relative: String) -> String:
	# Paths were restricted to Assets/<fixed category>/<stable id>.<ext>.
	# Reject symlinks inside the explicitly chosen root before opening bytes.
	var current = _asset_root
	var parts: PackedStringArray = relative.split("/")
	for i in range(parts.size()):
		var directory = DirAccess.open(current)
		if directory == null or directory.is_link(parts[i]):
			_fail("Media path missing or linked outside whitelist: "+relative)
			return ""
		current = current.path_join(parts[i])
		if i < parts.size()-1 and not DirAccess.dir_exists_absolute(current):
			_fail("Media directory missing: "+relative)
			return ""
	if not FileAccess.file_exists(current):
		_fail("Media file missing: "+relative)
		return ""
	return current

## Verify size, Git blob SHA-1 and actual SHA-256, including declared-only film
## when a full checkout provides it. This is a check, NOT media playback.
func verify_id(id: String) -> Dictionary:
	last_error = ""
	if not _ready or not _hash(contract_sha256,true) or not _records.has(id):
		return _reject("Unconfigured or unknown media ID: "+id)
	var item: Dictionary = _records[id]
	if item["usage"] == "author-reference":
		return _reject("Author-reference assets cannot enter the player: "+id)
	if item["usage"] == "runtime-candidate" and (_mode != "internal-candidate" or not A1.has(id)):
		return _reject("Candidate media requires explicit internal-candidate QA: "+id)
	if item["usage"] != "runtime-existing" and item["usage"] != "runtime-candidate":
		return _reject("Media is not an internal runtime reference: "+id)
	var file = _safe_file(item["path"])
	if file.is_empty():
		return {}
	var stream = FileAccess.open(file,FileAccess.READ)
	if stream == null:
		return _reject("Media cannot be read: "+id)
	var length: int = stream.get_length()
	if length != int(item["bytes"]):
		return _reject("Media byte size mismatch: "+id)
	var s1 = HashingContext.new()
	var s256 = HashingContext.new()
	if s1.start(HashingContext.HASH_SHA1) != OK or s256.start(HashingContext.HASH_SHA256) != OK:
		return _reject("Unable to initialize media digests.")
	if s1.update(("blob "+str(length)).to_utf8_buffer()) != OK or s1.update(PackedByteArray([0])) != OK:
		return _reject("Git blob digest initialization failed.")
	var remaining = length
	while remaining > 0:
		var chunk = stream.get_buffer(mini(remaining,131072))
		if chunk.is_empty() or s1.update(chunk) != OK or s256.update(chunk) != OK:
			return _reject("Incomplete media read: "+id)
		remaining -= chunk.size()
	var actual_sha = s256.finish().hex_encode()
	var actual_git = s1.finish().hex_encode()
	if actual_git != item["gitBlobSha1"]:
		return _reject("Git blob hash mismatch: "+id)
	if item.get("sha256") != null and item["sha256"] != actual_sha:
		return _reject("Media SHA-256 mismatch: "+id)
	if item.get("declaredSha256") != null and item["declaredSha256"] != actual_sha:
		return _reject("Declared media SHA-256 mismatch: "+id)
	# Future rendering must open the same pinned file without a path or ID fallback;
	# a fresh verification is required after any source change. No bytes sent elsewhere.
	return {"id":id,"path":item["path"],"sha256":actual_sha,"gitBlobSha1":actual_git,"bytes":length,"usage":item["usage"],"mode":_mode}

