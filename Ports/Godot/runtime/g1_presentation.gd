extends RefCounted
## Native G1 static source-asset slice (not a screenplay, gameplay or audio engine).
## Original CSS grids only; no substitute for the unported procedural hearth SVG.
const EngineReader=preload("res://runtime/prologue.gd")
const Media=preload("res://runtime/media_manifest.gd")
const G1_IDS=["fire337","bowl337","spoon337","cloth337","salt337","dream1","dream2","past1","past2","past3","wake","guild"]
const VISUAL_IDS=["atlas","sprites","bg_home","lily"]
const ATLAS_TILES={"inn":Vector2i(0,0),"guild":Vector2i(1,0),"dream":Vector2i(1,1)}
const SPRITE_INDEX={"hero":0,"clerk":5}
var last_error: String=""
var snapshot_sha256: String=""
var _engine=EngineReader.new()
var _media=Media.new()
var _asset_root: String=""
var _rows: Dictionary={}
var _locations: Dictionary={}
var _backdrops: Dictionary={}
var _backdrop_ids: Dictionary={}
var _fires: Array=[]
var _cues: Dictionary={}
var _cue_ids: Dictionary={}
var _cache: Dictionary={}
var _ready: bool=false

func _fail(message: String) -> bool:
	last_error=message
	return false

func _reject(message: String) -> Dictionary:
	_fail(message)
	return {}

func _digest(bytes: PackedByteArray) -> String:
	var ctx=HashingContext.new()
	if ctx.start(HashingContext.HASH_SHA256)!=OK or ctx.update(bytes)!=OK:
		return ""
	return ctx.finish().hex_encode()

## Explicitly select one pinned built snapshot and external read-only asset root.
## The slice never requests internal-candidate or a release mode.
func open_snapshot(file: String, expected_sha256: String, asset_root: String) -> bool:
	_ready=false
	_rows.clear()
	_cache.clear()
	snapshot_sha256=""
	last_error=""
	if not _engine.load_snapshot(file,expected_sha256):
		return _fail(_engine.last_error)
	if not _media.open_contract(file,expected_sha256,asset_root,"internal-existing","snapshot"):
		return _fail(_media.last_error)
	var bytes=FileAccess.get_file_as_bytes(file)
	if _digest(bytes)!=expected_sha256:
		return _fail("Visual snapshot changed or failed fingerprint check.")
	var book: Variant=JSON.parse_string(bytes.get_string_from_utf8())
	if not book is Dictionary:
		return _fail("Invalid pinned visual snapshot.")
	var content: Variant=book.get("content")
	var presentation: Variant=book.get("presentation")
	var project: Variant=book.get("project")
	if not content is Dictionary or not presentation is Dictionary or not project is Dictionary:
		return _fail("Missing pinned visual source.")
	var album: Variant=presentation.get("album")
	var journey: Variant=content.get("journey")
	var systems: Variant=content.get("systems")
	var manifest: Variant=presentation.get("mediaManifest")
	var media: Variant=project.get("media")
	if not album is Dictionary or not album.get("location") is Dictionary or not journey is Dictionary or not journey.get("backgrounds") is Dictionary or not systems is Dictionary or not systems.get("fires337") is Array or not manifest is Dictionary or not manifest.get("references") is Dictionary or not media is Dictionary or not media.get("cues") is Dictionary:
		return _fail("Missing source scene/asset/cue maps.")
	var refs: Dictionary=manifest["references"]
	if not refs.get("backgrounds") is Dictionary or not refs.get("cueAssetIds") is Dictionary:
		return _fail("Missing validated visual references.")
	_locations=album["location"].duplicate(true)
	_backdrops=journey["backgrounds"].duplicate(true)
	_backdrop_ids=refs["backgrounds"].duplicate(true)
	_fires=systems["fires337"].duplicate()
	_cues=media["cues"].duplicate(true)
	_cue_ids=refs["cueAssetIds"].duplicate(true)
	for row in content["scenes"]:
		if row is Dictionary and G1_IDS.has(row.get("id")):
			if not row.get("art") is String or _rows.has(row["id"]):
				return _fail("Unsupported or duplicate source art at "+str(row.get("id")))
			_rows[row["id"]]=row["art"]
	if _rows.size()!=G1_IDS.size():
		return _fail("Incomplete G1 visual source.")
	_asset_root=asset_root.simplify_path()
	snapshot_sha256=expected_sha256
	_ready=true
	return true

func _cue_metadata(node: String) -> Dictionary:
	var key="orig:"+node
	var cue: Variant=_cues.get(key,{})
	if not cue is Dictionary:
		return _reject("Unsupported cue at "+key)
	# This slice does not implement background overrides, custom portrait slots,
	# interactive CG, films or VFX. Never silently use alternate media for those.
	if cue.get("background","")!="" or not cue.get("slots",[]) is Array or not cue.get("slots",[]).is_empty():
		return _reject("Unported explicit visual override at "+key)
	var gallery_only: Variant=cue.get("galleryOnly",false)
	if not gallery_only is bool:
		return _reject("Unknown CG/film mode at "+key)
	var ids: Array=[]
	for field in ["cg","film"]:
		var id: Variant=cue.get(field,"")
		if not id is String:
			return _reject("Invalid "+field+" cue at "+key)
		if not id.is_empty():
			if not gallery_only:
				return _reject("Unported non-gallery "+field+" at "+key)
			if not ids.has(id):
				ids.append(id)
	var tracks: Variant=cue.get("tracks",{})
	if not tracks is Dictionary:
		return _reject("Invalid cue tracks at "+key)
	for track in tracks.values():
		if not track is Dictionary or not track.get("id") is String or track["id"].is_empty():
			return _reject("Unknown track at "+key)
		if not ids.has(track["id"]):
			ids.append(track["id"])
	ids.sort()
	var expected: Variant=_cue_ids.get(key,[])
	if not expected is Array or ids!=expected:
		return _reject("Cue asset IDs disagree with the pinned media manifest: "+key)
	# Retain the original cue metadata; no media element consumes it in this slice.
	return {"key":key,"source":cue.duplicate(true),"assetIds":ids,"galleryOnly":gallery_only,"playbackImplemented":false,"effectsImplemented":false}

## Read the real G1 state through its validated engine. Match the existing JS
## Source/campaign.js localStage + Source/backdrops.js siteArt for this scope.
func describe(state: Dictionary) -> Dictionary:
	last_error=""
	if not _ready:
		return _reject("No pinned G1 visual source.")
	var view: Dictionary=_engine.view(state)
	if view.is_empty():
		return _reject(_engine.last_error)
	var node: String=view["node"]
	if not _rows.has(node):
		return _reject("Scene outside G1 visual slice.")
	var source_art: String=_rows[node]
	var runtime_art=source_art
	var site: Variant=_locations.get(node)
	if site!=null and not site is String:
		return _reject("Invalid source location for "+node)
	if site is String and _backdrops.has(site) and not _backdrops.has(source_art):
		runtime_art=site
	var cue=_cue_metadata(node)
	if cue.is_empty():
		return {}
	var actor_ids: Variant=view.get("actorIds")
	if not actor_ids is Array:
		return _reject("Validated G1 cast missing.")
	var out={"node":node,"sourceArt":source_art,"runtimeArt":runtime_art,"cue":cue,"actorIds":actor_ids.duplicate(),"status":"static-original-assets","background":{},"portraits":[]}
	if _fires.has(node):
		if not actor_ids.is_empty():
			return _reject("Unported procedural hearth cast changed.")
		out["status"]="procedural-hearth-unported"
		return out  # No atlas or invented drawing in place of original SVG.
	if ATLAS_TILES.has(runtime_art) and runtime_art!="inn":
		out["background"]={"id":"atlas","grid":Vector2i(2,2),"cell":ATLAS_TILES[runtime_art],"stretch":"scale"}
	elif runtime_art=="home" and _backdrop_ids.get(runtime_art)=="bg_home":
		out["background"]={"id":"bg_home","grid":Vector2i(1,1),"cell":Vector2i.ZERO,"stretch":"cover"}
	else:
		return _reject("Unported G1 backdrop: "+runtime_art)
	for actor in actor_ids:
		if actor=="lily":
			out["portraits"].append({"actorId":actor,"id":"lily","grid":Vector2i(1,1),"cell":Vector2i.ZERO,"filter":"linear"})
		elif SPRITE_INDEX.has(actor):
			var index: int=SPRITE_INDEX[actor]
			out["portraits"].append({"actorId":actor,"id":"sprites","grid":Vector2i(4,2),"cell":Vector2i(index%4,index>>2),"filter":"nearest"})
		else:
			return _reject("Unported G1 portrait: "+str(actor))
	return out

func _read_pinned_image(id: String) -> Texture2D:
	if not VISUAL_IDS.has(id):
		_fail("Unlisted G1 visual source: "+id)
		return null
	if _cache.has(id):
		return _cache[id]  # immutable decoded bytes from this pinned snapshot
	var verified: Dictionary=_media.verify_id(id)
	if verified.is_empty() or verified.get("usage")!="runtime-existing":
		_fail(_media.last_error if not _media.last_error.is_empty() else "Non-original G1 visual asset refused.")
		return null
	var current=_asset_root
	var pieces: PackedStringArray=verified["path"].split("/")
	# Recheck path links before reading the exact image bytes for decoding.
	for piece in pieces:
		var dir=DirAccess.open(current)
		if dir==null or dir.is_link(piece):
			_fail("Image path became unavailable or linked.")
			return null
		current=current.path_join(piece)
	var bytes=FileAccess.get_file_as_bytes(current)
	if bytes.size()!=int(verified["bytes"]) or _digest(bytes)!=verified["sha256"]:
		_fail("Image changed following media verification: "+id)
		return null
	var image=Image.new()
	if image.load_png_from_buffer(bytes)!=OK or image.is_empty():
		_fail("Original verified PNG could not be decoded: "+id)
		return null
	var texture=ImageTexture.create_from_image(image)
	if texture==null:
		_fail("Unable to create native texture: "+id)
		return null
	_cache[id]=texture
	return texture

func _tile(spec: Dictionary) -> Texture2D:
	var source=_read_pinned_image(spec["id"])
	if source==null:
		return null
	var grid: Vector2i=spec["grid"]
	var cell: Vector2i=spec["cell"]
	if grid==Vector2i(1,1):
		return source
	if grid.x<1 or grid.y<1 or cell.x<0 or cell.y<0 or cell.x>=grid.x or cell.y>=grid.y:
		_fail("Invalid source grid coordinates.")
		return null
	# Existing CSS uses 200%×200% atlas / 400%×200% sprites. Preserve
	# normalized boundaries exactly even with the original odd pixel size.
	var tile_size=source.get_size()/Vector2(grid)
	var tile=AtlasTexture.new()
	tile.atlas=source
	tile.region=Rect2(tile_size*Vector2(cell),tile_size)
	tile.filter_clip=true
	return tile

## Texture resources only; never changes a caller's state or text.
## A successful procedural-hearth-unported frame intentionally has no textures.
func frame(state: Dictionary) -> Dictionary:
	var info=describe(state)
	if info.is_empty():
		return {}
	var result={"metadata":info,"backgroundTexture":null,"portraitTextures":[]}
	if info["status"]=="procedural-hearth-unported":
		return result
	var background=_tile(info["background"])
	if background==null:
		return {}
	result["backgroundTexture"]=background
	for spec in info["portraits"]:
		var portrait=_tile(spec)
		if portrait==null:
			return {}
		result["portraitTextures"].append(portrait)
	return result

## Optional native stage factory for a future UI. No labels, audio, motion or
## author/choice logic. Layout is a G1 static candidate, not pixel parity.
## The caller must clear the previous stage on every scene change, including null.
func stage_control(state: Dictionary) -> Control:
	var f=frame(state)
	if f.is_empty() or f["metadata"]["status"]=="procedural-hearth-unported":
		return null
	var stage=Control.new()
	stage.name="G1VisualStatic"
	stage.clip_contents=true
	stage.mouse_filter=Control.MOUSE_FILTER_IGNORE
	var bg=TextureRect.new()
	bg.name="Background"
	bg.mouse_filter=Control.MOUSE_FILTER_IGNORE
	bg.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
	bg.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_COVERED if f["metadata"]["background"]["stretch"]=="cover" else TextureRect.STRETCH_SCALE
	bg.texture=f["backgroundTexture"]
	stage.add_child(bg)
	bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var count: int=f["portraitTextures"].size()
	for i in range(count):
		var spec: Dictionary=f["metadata"]["portraits"][i]
		var portrait=TextureRect.new()
		portrait.name="Portrait"+str(i)
		portrait.mouse_filter=Control.MOUSE_FILTER_IGNORE
		portrait.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
		portrait.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		portrait.texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST if spec["filter"]=="nearest" else CanvasItem.TEXTURE_FILTER_LINEAR
		portrait.texture=f["portraitTextures"][i]
		stage.add_child(portrait)
		var cx=0.5 if count==1 else (0.25 if i==0 else 0.75)
		portrait.anchor_left=cx-0.18
		portrait.anchor_right=cx+0.18
		portrait.anchor_top=0.15 if spec["actorId"]!="lily" else 0.14
		portrait.anchor_bottom=1.0 if spec["actorId"]!="lily" else 0.92
		portrait.offset_left=0
		portrait.offset_right=0
		portrait.offset_top=0
		portrait.offset_bottom=0
	return stage

