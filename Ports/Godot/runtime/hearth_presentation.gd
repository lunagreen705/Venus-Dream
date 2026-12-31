extends RefCounted
## Exact source-derived static hearth SVG. No new asset IDs, audio, or animation.
## This is a private G1 developer renderer; never an automatic player export.
const EngineReader=preload("res://runtime/prologue.gd")
const ORIGINAL_SOURCE="49ace02bb960a073a2d2e272d46f1bde84f2d94f0e4dd872bf80a76dbb170596"
const ORIGINAL_RAW={
	"fire337":"8b5390923d91a38e8e82dbfb7e85ac5aa5d22bb882d68e6e8e2d50e955423d46",
	"bowl337":"8d9089f1f993fce0205eb113b9c432efd8d97fe5fe34bcea84231cddc6baf922",
	"spoon337":"753b4c7a84921788a3836429671103af06e93f9f48265d5459040a395282bb4d",
	"cloth337":"753b4c7a84921788a3836429671103af06e93f9f48265d5459040a395282bb4d",
	"salt337":"753b4c7a84921788a3836429671103af06e93f9f48265d5459040a395282bb4d",
}
const ORIGINAL_NORMALIZED={
	"fire337":"7912fd35c7ddc687659e60626681936481668b02055bda4c3be8e586a609dbd0",
	"bowl337":"1843239dfafc36445cd30ea55c10942e272d8d1c4ff2f93509ac4d1d206e4217",
	"spoon337":"cc5f4d361afd47bcc1e876fcb9f229097a24bd86fd2dc0a59eab911d7c5d18e1",
	"cloth337":"cc5f4d361afd47bcc1e876fcb9f229097a24bd86fd2dc0a59eab911d7c5d18e1",
	"salt337":"cc5f4d361afd47bcc1e876fcb9f229097a24bd86fd2dc0a59eab911d7c5d18e1",
}
const GLOW={"fire337":"#965439","bowl337":"#eeae68","spoon337":"#be7848","cloth337":"#be7848","salt337":"#be7848"}
const PREFIX='<svg class="embers337" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice"'
const ROOT='<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420"'
var last_error: String=""
var fixture_sha256: String=""
var snapshot_sha256: String=""
var _engine=EngineReader.new()
var _rows: Dictionary={}
var _textures: Dictionary={}
var _ready: bool=false
var _hex=RegEx.new()

func _init() -> void:
	_hex.compile("^[a-f0-9]{64}$")

func _pinned(value: Variant) -> bool:
	return value is String and value.length()==64 and _hex.search(value)!=null

func _digest(bytes: PackedByteArray) -> String:
	var ctx=HashingContext.new()
	if ctx.start(HashingContext.HASH_SHA256)!=OK or ctx.update(bytes)!=OK:
		return ""
	return ctx.finish().hex_encode()

func _fail(message: String) -> bool:
	last_error=message
	return false

func _reject(message: String) -> Dictionary:
	_fail(message)
	return {}

func _reset() -> void:
	last_error=""
	fixture_sha256=""
	snapshot_sha256=""
	_ready=false
	_rows.clear()
	_textures.clear()

## Both fixture and source build SHA pins come from the independently checked
## export/parity handoff. A self-reported digest inside the file isn't approval.
func open_fixture(fixture_file: String, expected_fixture_sha: String, snapshot_file: String, expected_snapshot_sha: String, expected_game_sha: String) -> bool:
	_reset()
	if not _pinned(expected_fixture_sha) or not _pinned(expected_snapshot_sha) or not _pinned(expected_game_sha) or not FileAccess.file_exists(fixture_file):
		return _fail("Pinned source fixture, snapshot and game digests are required.")
	# Only a small deterministic SVG metadata envelope is supported.
	var stream=FileAccess.open(fixture_file,FileAccess.READ)
	if stream==null or stream.get_length()>100000:
		return _fail("Invalid or oversized static hearth fixture.")
	var bytes=stream.get_buffer(stream.get_length())
	if _digest(bytes)!=expected_fixture_sha:
		return _fail("Hearth fixture fingerprint differs.")
	var doc: Variant=JSON.parse_string(bytes.get_string_from_utf8())
	if not doc is Dictionary or doc.get("format")!="venus-g1-hearth-svg" or doc.get("schemaVersion")!=1 or doc.get("scope")!="private-source-derived-static-hearth":
		return _fail("Unknown source-derived hearth fixture.")
	var source: Variant=doc.get("source")
	var coverage: Variant=doc.get("coverage")
	var norm: Variant=doc.get("normalization")
	var rendering: Variant=doc.get("rendering")
	if not source is Dictionary or not coverage is Dictionary or not norm is Dictionary or not rendering is Dictionary:
		return _fail("Incomplete hearth source evidence.")
	if source.get("gameSha256")!=expected_game_sha or source.get("snapshotSha256")!=expected_snapshot_sha or source.get("hearthSourceSha256")!=ORIGINAL_SOURCE or not _pinned(source.get("projectSha256")) or not _pinned(source.get("sceneCssSha256")):
		return _fail("Hearth fixture is not from the independently pinned original source/build.")
	if coverage.get("prefixes")!=6567 or coverage.get("paths")!=4374 or coverage.get("hearthPrefixes")!=9 or coverage.get("uniqueSourceVectors")!=3:
		return _fail("Hearth coverage evidence differs.")
	if norm.get("kind")!="svg-root-namespace-width-height/v1" or norm.get("width")!=800 or norm.get("height")!=420 or norm.get("sourcePrefix")!=PREFIX or norm.get("standaloneRoot")!=ROOT:
		return _fail("Unknown standalone SVG transformation.")
	if rendering.get("whiteListedProcedure")!="hearth337" or rendering.get("nativeCover")!=true or rendering.get("cssSepiaImplemented")!=false or rendering.get("insetShadowImplemented")!=false or rendering.get("domStageInfoImplemented")!=false:
		return _fail("Fixture falsely claims original DOM effects.")
	var entries: Variant=doc.get("scenes")
	if not entries is Array or entries.size()!=5:
		return _fail("Expected the five original procedural hearth scenes.")
	for row in entries:
		if not row is Dictionary or not row.get("sceneId") is String or not ORIGINAL_RAW.has(row["sceneId"]) or _rows.has(row["sceneId"]):
			return _fail("Invalid or repeated original hearth scene ID.")
		var id: String=row["sceneId"]
		var svg: Variant=row.get("sourceSvg")
		# Only the exact original audited runtime output is allowed. A rehashed
		# altered SVG, unknown element or remapped scene cannot pass these pins.
		if not svg is String or not svg.begins_with(PREFIX) or not svg.ends_with("</svg>") or row.get("sourceSvgSha256")!=ORIGINAL_RAW[id] or _digest(svg.to_utf8_buffer())!=ORIGINAL_RAW[id]:
			return _fail("Original SVG bytes differ for "+id)
		var standalone=ROOT+svg.substr(4)
		if row.get("standaloneSvgSha256")!=ORIGINAL_NORMALIZED[id] or _digest(standalone.to_utf8_buffer())!=ORIGINAL_NORMALIZED[id]:
			return _fail("Standalone SVG transformation differs for "+id)
		if row.get("glow")!=GLOW[id] or row.get("prefixes")!=(1 if id=="fire337" else 2):
			return _fail("Original node-dependent glow/coverage differs for "+id)
		_rows[id]={"sourceSvgSha256":ORIGINAL_RAW[id],"standaloneSvgSha256":ORIGINAL_NORMALIZED[id],"svg":standalone,"glow":GLOW[id]}
	if not _engine.load_snapshot(snapshot_file,expected_snapshot_sha):
		return _fail(_engine.last_error)
	fixture_sha256=expected_fixture_sha
	snapshot_sha256=expected_snapshot_sha
	_ready=true
	return true

## Query the actual validated G1 state. The source vector depends only on the
## original scene node; the G1 engine's text, choices, flags and saves are untouched.
func describe(state: Dictionary) -> Dictionary:
	last_error=""
	if not _ready:
		return _reject("No pinned source-derived hearth fixture.")
	var view: Dictionary=_engine.view(state)
	if view.is_empty():
		return _reject(_engine.last_error)
	var node: String=view["node"]
	if not _rows.has(node):
		return _reject("Not one of the five original hearth scenes.")
	var row: Dictionary=_rows[node]
	return {"node":node,"procedure":"hearth337","status":"source-derived-static-svg","originalSvgSha256":row["sourceSvgSha256"],"standaloneSvgSha256":row["standaloneSvgSha256"],"glow":row["glow"],"size":Vector2i(800,420),"stretch":"cover","domStageInfoImplemented":false,"cssSepiaImplemented":false,"insetShadowImplemented":false,"playbackImplemented":false}

func frame(state: Dictionary) -> Dictionary:
	var metadata=describe(state)
	if metadata.is_empty():
		return {}
	var row: Dictionary=_rows[metadata["node"]]
	var id: String=row["standaloneSvgSha256"]
	if not _textures.has(id):
		var image=Image.new()
		if image.load_svg_from_string(row["svg"])!=OK or image.get_size()!=Vector2i(800,420):
			return _reject("Native decoder could not load the exact source SVG.")
		var texture=ImageTexture.create_from_image(image)
		if texture==null:
			return _reject("Could not create native hearth image resource.")
		_textures[id]=texture
	return {"metadata":metadata,"texture":_textures[id]}

## Source viewport cover only; DOM overlay title, shadow and CSS sepia are NOT
## baked into the image or approximated with new art. Host owns original text.
func stage_control(state: Dictionary) -> Control:
	var f=frame(state)
	if f.is_empty():
		return null
	var control=Control.new()
	control.name="G1HearthSourceStatic"
	control.clip_contents=true
	control.mouse_filter=Control.MOUSE_FILTER_IGNORE
	var box=TextureRect.new()
	box.name="OriginalHearthVector"
	box.mouse_filter=Control.MOUSE_FILTER_IGNORE
	box.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
	box.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_COVERED
	box.texture=f["texture"]
	control.add_child(box)
	box.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	return control

