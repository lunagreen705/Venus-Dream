extends Control
## Independent G1 verified stage host. No text/choices/audio/save logic.
## Integrator must choose the same pinned snapshot as the G1 engine and package
## produced by Source/packageG1Stage.cjs. No formal/external release mode.
const OriginalStage=preload("res://runtime/g1_presentation.gd")
const SourceHearth=preload("res://runtime/hearth_presentation.gd")
const PACKAGE_FILES=["hearth.json","stage-package.json"]
var last_error: String=""
var _configured: bool=false
var _stage: Control
var _status: Dictionary={}
var _original=OriginalStage.new()
var _hearth=SourceHearth.new()
var _hex=RegEx.new()

func _init() -> void:
	_hex.compile("^[a-f0-9]{64}$")
	mouse_filter=Control.MOUSE_FILTER_IGNORE
	clip_contents=true

func _digest(bytes: PackedByteArray) -> String:
	var context=HashingContext.new()
	if context.start(HashingContext.HASH_SHA256)!=OK or context.update(bytes)!=OK:
		return ""
	return context.finish().hex_encode()

func _pinned(value: Variant) -> bool:
	return value is String and value.length()==64 and _hex.search(value)!=null

func _keys(value: Variant, expected: Array) -> bool:
	if not value is Dictionary or value.size()!=expected.size():
		return false
	for key in expected:
		if not value.has(key):
			return false
	return true

## This host owns only its one stage child. Leaving a scene, invalid state or
## failed source configuration always removes that child before any new decode.
func clear_stage() -> void:
	_status.clear()
	if is_instance_valid(_stage):
		if _stage.get_parent()==self:
			remove_child(_stage)
		_stage.queue_free()
	_stage=null

func _reject(message: String) -> bool:
	clear_stage()
	last_error=message
	return false

func _package_dir(dir: String) -> bool:
	if not dir.is_absolute_path() or dir.begins_with("res://") or dir.begins_with("user://"):
		return _reject("A private external stage artifact directory is required.")
	var folder=DirAccess.open(dir)
	if folder==null:
		return _reject("Stage artifact unavailable.")
	folder.include_hidden=true
	folder.include_navigational=false
	if folder.list_dir_begin()!=OK:
		return _reject("Cannot inspect stage artifact.")
	var found: Array=[]
	var name=folder.get_next()
	while not name.is_empty():
		if folder.current_is_dir() or folder.is_link(name) or not PACKAGE_FILES.has(name) or found.has(name):
			folder.list_dir_end()
			return _reject("Unexpected, linked or extra file in stage artifact.")
		found.append(name)
		name=folder.get_next()
	folder.list_dir_end()
	found.sort()
	if found!=PACKAGE_FILES:
		return _reject("Stage artifact is incomplete.")
	return true

## Explicit external inputs: the authoritative checked snapshot and existing
## Assets stay in the authorized checkout; only the small source-derived
## artifact resides in package_dir.
func open_sources(snapshot_file: String, expected_snapshot_sha: String, asset_root: String, package_dir: String, expected_package_sha: String, expected_game_sha: String) -> bool:
	clear_stage()
	_configured=false
	last_error=""
	_original=OriginalStage.new()
	_hearth=SourceHearth.new()
	if not _pinned(expected_snapshot_sha) or not _pinned(expected_package_sha) or not _pinned(expected_game_sha):
		return _reject("Independent source, build and stage package SHA-256 pins are required.")
	if not _package_dir(package_dir):
		return false
	var descriptor_path=package_dir.path_join("stage-package.json")
	var stream=FileAccess.open(descriptor_path,FileAccess.READ)
	if stream==null or stream.get_length()>4096:
		return _reject("Stage descriptor missing or oversized.")
	var raw=stream.get_buffer(stream.get_length())
	if _digest(raw)!=expected_package_sha:
		return _reject("Stage package descriptor fingerprint differs.")
	var descriptor: Variant=JSON.parse_string(raw.get_string_from_utf8())
	if not _keys(descriptor,["format","schemaVersion","scope","releaseApproved","source","files"]):
		return _reject("Unsupported or extra descriptor metadata.")
	if descriptor["format"]!="venus-g1-stage-artifact" or descriptor["schemaVersion"]!=1 or descriptor["scope"]!="private-internal-stage-artifact" or descriptor["releaseApproved"]!=false:
		return _reject("Only private internal stage artifacts are supported.")
	var source: Variant=descriptor["source"]
	if not _keys(source,["snapshotSha256","gameSha256"]) or source["snapshotSha256"]!=expected_snapshot_sha or source["gameSha256"]!=expected_game_sha:
		return _reject("Stage artifact belongs to a different source/build.")
	var files: Variant=descriptor["files"]
	if not files is Array or files.size()!=1 or not _keys(files[0],["path","sha256","bytes"]):
		return _reject("Unexpected stage artifact inventory.")
	var row: Dictionary=files[0]
	var size: Variant=row["bytes"]
	if row["path"]!="hearth.json" or not _pinned(row["sha256"]) or not (size is int or size is float) or not is_finite(float(size)) or size!=floor(float(size)) or size<=0 or size>100000:
		return _reject("Invalid fixed hearth artifact reference.")
	var file=package_dir.path_join("hearth.json")
	var fixture=FileAccess.open(file,FileAccess.READ)
	if fixture==null or fixture.get_length()!=int(size):
		return _reject("Hearth artifact missing or wrong size.")
	# Each verifier independently checks the same snapshot. The hearth adapter
	# checks fixture + actual raw SVG fingerprints, not descriptor claims alone.
	if not _original.open_snapshot(snapshot_file,expected_snapshot_sha,asset_root):
		return _reject(_original.last_error)
	if not _hearth.open_fixture(file,row["sha256"],snapshot_file,expected_snapshot_sha,expected_game_sha):
		return _reject(_hearth.last_error)
	_configured=true
	return true

func sources_ready() -> bool:
	return _configured

## Minimal status for the integration UI. No source path, original SVG, project
## or snapshot contents are returned by this host.
func stage_status() -> Dictionary:
	return _status.duplicate(true)

func show_state(state: Dictionary) -> bool:
	clear_stage()
	last_error=""
	if not _configured:
		return _reject("No verified private stage sources.")
	var info: Dictionary=_original.describe(state)
	if info.is_empty():
		return _reject(_original.last_error)
	var node: String=info["node"]
	var next: Control
	var status: Dictionary={}
	match info["status"]:
		"procedural-hearth-unported":
			# Explicit exact-source implementation for those five source scenes;
			# never use a still image fallback or move this renderer to other nodes.
			var proof: Dictionary=_hearth.describe(state)
			if proof.is_empty():
				return _reject(_hearth.last_error)
			next=_hearth.stage_control(state)
			if next==null:
				return _reject(_hearth.last_error if not _hearth.last_error.is_empty() else "Could not mount original hearth vector.")
			status={"node":node,"renderer":"source-hearth-svg","procedure":"hearth337","sourceSvgSha256":proof["originalSvgSha256"],"assetIds":[],"actorIds":[],"staticOnly":true}
		"static-original-assets":
			next=_original.stage_control(state)
			if next==null:
				return _reject(_original.last_error if not _original.last_error.is_empty() else "Could not mount original static stage.")
			var ids: Array=[info["background"]["id"]]
			for portrait in info["portraits"]:
				if not ids.has(portrait["id"]):
					ids.append(portrait["id"])
			status={"node":node,"renderer":"original-static-textures","assetIds":ids,"actorIds":info["actorIds"].duplicate(),"staticOnly":true}
		_:
			return _reject("Unknown G1 visual status.")
	_stage=next
	add_child(_stage)
	_stage.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_status=status
	return true

