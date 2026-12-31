extends Control
## Projected-only original chapter stage, actual original rendered descriptor: fully
## validated G1 prefix and actual original G2 route state bindings. No
## original full snapshot, novel assets, actor-name guessing, audio or film.
const Chapter=preload("res://runtime/chapter1/engine.gd")
const BITMAP_IDS=["atlas","bg_home","bg_forest","bg_gate","bg_market","bg_temple","bg_yard","lily","sprites","p031","p032","p052"]
var last_error:String=""
var snapshot_sha256:String=""
var descriptor_sha256:String=""
var _chapter:RefCounted
var _records:Dictionary={}
var _vectors:Dictionary={}
var _source_rasters:Dictionary={}
const DRILL_RASTER="original-procedural-drill-043fd3956c71c96b04669ec5a5386f2fc4d9d70101cf885194ab728038541dd5"
var _g1_styles:Dictionary={}
var _g1_states:Dictionary={}
var _chapter_states:Dictionary={}
var _source_audio_contexts:Dictionary={}
var _textures:Dictionary={}
var _vector_textures:Dictionary={}
var _frame:Dictionary={}
var _stage:Control
var _ready_source:bool=false
func _init()->void:
	mouse_filter=Control.MOUSE_FILTER_IGNORE;focus_mode=Control.FOCUS_NONE
	size_flags_horizontal=Control.SIZE_EXPAND_FILL
	clip_contents=true;hide()
func clear()->void:
	if is_instance_valid(_stage):
		remove_child(_stage);_stage.queue_free()
	_stage=null;_frame={};custom_minimum_size=Vector2.ZERO;hide()
func _fail(message:String)->bool:
	clear();last_error=message;return false
func _sha(bytes:PackedByteArray)->String:
	var c=HashingContext.new()
	if c.start(HashingContext.HASH_SHA256)!=OK or c.update(bytes)!=OK:return ""
	return c.finish().hex_encode()
func _hex(s:Variant)->bool:
	if not s is String or s.length()!=64:return false
	var r=RegEx.new();r.compile("^[a-f0-9]+$")
	return r.search(s)!=null
func _normalized(v:Variant)->Variant:
	return _chapter.core.normalized(v)
func open_projected(snapshot:String,pin:String,descriptor:String,descriptor_pin:String)->bool:
	clear();_ready_source=false;_chapter=Chapter.new();_records.clear();_vectors.clear();_source_rasters.clear();_g1_styles.clear();_g1_states.clear();_chapter_states.clear();_source_audio_contexts.clear();_textures.clear();_vector_textures.clear();snapshot_sha256="";descriptor_sha256=""
	if not _hex(pin) or not _hex(descriptor_pin) or FileAccess.get_sha256(descriptor)!=descriptor_pin or FileAccess.get_sha256(snapshot)!=pin:
		return _fail("Missing independently reviewed projected chapter stage identity.")
	var book:Variant=JSON.parse_string(FileAccess.get_file_as_string(snapshot))
	if not book is Dictionary or not book.get("presentation",{}).get("playerProjection") is Dictionary:
		return _fail("Sanitized projected player required; source-only fallback forbidden.")
	if not _chapter.load_snapshot(snapshot,pin):
		return _fail("Sanitized projected chapter engine validation failed.")
	var stamp:Dictionary=book["presentation"]["playerProjection"]
	var d:Variant=JSON.parse_string(FileAccess.get_file_as_string(descriptor))
	if not d is Dictionary or d.get("format")!="venus-private-projected-chapter-stage" or d.get("schemaVersion")!=2 or d.get("scope")!="g3-default-static-audio-v2" or d.get("classification")!="internal-candidate-only" or d.get("projectedSnapshotSha256")!=pin or d.get("projectionRevision")!=stamp.get("projectionRevision") or stamp.get("schemaVersion")!=1 or stamp.get("classification")!="internal-candidate-only" or stamp.get("projectionRevision")!="road-variant3-v1":
		return _fail("Projected chapter stage descriptor chain differs.")
	if not d.get("developmentOnly") is bool:return _fail("Explicit development or reviewed product media required.")
	if not d["developmentOnly"]:
		for key in ["currentCoreProofSha256","currentRoutesProofSha256","currentSaveProofSha256"]:
			if not _hex(d.get(key)):return _fail("Missing current reviewed default-scope proof.")
	for flag in ["formalReleaseApproved","externalShareAllowed","nativeExportApproved"]:
		if d.get(flag)!=false or stamp.get(flag)!=false:return _fail("Unsupported chapter media release state.")
	for k in ["sourceSnapshotSha256","sourceGameSha256","sourceMediaManifestSha256","projectedMediaManifestSha256","sourceInputPinsSha256","playerRoadVariantsSha256"]:
		if not _hex(d.get(k)) or d[k]!=stamp.get(k):return _fail("Projected chapter stage source/projection pin differs.")
	if d["sourceSnapshotSha256"]==pin:return _fail("Original source cannot enter projected stage.")
	for key in ["projectionManifestSha256","historicalAllG1SourceDescriptorSha256","historicalAllG1SourceProofSha256","sourceScopeOracleSha256","sourceScopeOracleInputPinsSha256"]:
		if not _hex(d.get(key)):return _fail("Missing distinct reviewed source/product evidence.")
	if d.get("g1Paths")!=4374 or d.get("g1PrefixStates")!=6567 or not d.get("g1StateBindings") is Dictionary or d["g1StateBindings"].size()!=6567 or not d.get("g1Styles") is Dictionary or d["g1Styles"].size()!=12 or not d.get("chapter1Frames") is Dictionary or d["chapter1Frames"].size()!=293 or not d.get("sourceAudioContexts") is Dictionary or d["sourceAudioContexts"].size()!=293 or d.get("sourceScopeCases")!=32 or d.get("legacyDrillCases")!=18 or d.get("legacyDrillUniqueStates")!=90 or not _hex(d.get("legacyDrillOracleSha256")):
		return _fail("Actual projected chapter route shape differs.")
	if not d.get("assets") is Dictionary or d["assets"].size()!=BITMAP_IDS.size() or not d.get("vectors") is Dictionary or d["vectors"].size()!=11 or not d.get("sourceRasters") is Dictionary or d["sourceRasters"].size()!=1:
		return _fail("Original projected visual closure differs.")
	var original:Dictionary={}
	var manifest:Variant=book["presentation"].get("mediaManifest")
	if not manifest is Dictionary or not manifest.get("assets") is Array or manifest["assets"].size()!=117:return _fail("Wrong sanitized media manifest.")
	for item in manifest["assets"]:
		if not item is Dictionary or not item.get("id") is String or item.get("usage")=="author-reference" or original.has(item["id"]):return _fail("Author/unsafe media entry refused.")
		original[item["id"]]=item
	for row in book["content"]["scenes"]:
		if row.has("editor"):return _fail("Author editor in projected stage.")
	for id in BITMAP_IDS:
		if not d["assets"].has(id) or not original.has(id):return _fail("Original projected chapter media missing: "+id)
		var row:Dictionary=d["assets"][id];var item:Dictionary=original[id]
		if item.get("usage")!="runtime-existing" or item.get("privatePlayerEligible")!=true or item.get("formalApproval")!="not-recorded" or item.get("rightsStatus")!="needs-review" or row.get("sourcePath")!="Assets/Art/"+id+".png" or row.get("sourcePath")!=item.get("path") or row.get("packagePath")!="data/media/"+id+".png.bin" or row.get("usage")!="runtime-existing":
			return _fail("Unsafe or ineligible projected chapter image.")
		for k in ["id","kind","bytes","sha256","gitBlobSha1"]:
			if row.get(k)!=item.get(k):return _fail("Projected original chapter image identity differs.")
		if not _hex(row.get("rgbaSha256")) or not row.get("width") is float or not row.get("height") is float:return _fail("Missing original decoded PNG identity.")
		_records[id]=row.duplicate(true)
	for id in d["vectors"]:
		var row:Variant=d["vectors"][id]
		if not row is Dictionary or id!="svg_"+str(row.get("sourceMarkupSha256","")) or not _hex(row.get("sourceMarkupSha256")) or not _hex(row.get("portableSha256")) or row.get("packagePath")!="data/chapter-vectors/"+id+".svg.bin" or not row.get("viewBox") is Array or row["viewBox"].size()!=4 or not row.get("role") in ["hearth","source-prop","source-svg"] or not _hex(row.get("rgbaSha256")) or not row.get("width") is float or not row.get("height") is float:
			return _fail("Projected original SVG identity differs.")
		_vectors[id]=row.duplicate(true)
	var raster:Variant=d["sourceRasters"].get(DRILL_RASTER)
	if not raster is Dictionary or raster.get("id")!=DRILL_RASTER or raster.get("kind")!="source-derived-raster" or raster.get("sourceDerivedOnly")!=true or raster.get("privateCandidateEligible")!=true or raster.get("sourceDrawFunctionSha256")!="043fd3956c71c96b04669ec5a5386f2fc4d9d70101cf885194ab728038541dd5" or raster.get("sha256")!="a44b04a35ce987d5b65d4252830e816153b1bbfd4b28cd3d8e46a2783cd810c9" or raster.get("rgbaSha256")!="90479da8dff0665b1442d16b12a6475dc1801e7f37ec6c77977dbefbd1063ca8" or raster.get("width")!=40 or raster.get("height")!=64 or raster.get("packagePath")!="data/chapter-rasters/"+DRILL_RASTER+".png.bin" or raster.get("formalReleaseApproved")!=false or raster.get("externalShareAllowed")!=false:
		return _fail("Unverified source-derived original drill raster.")
	_source_rasters[DRILL_RASTER]=raster.duplicate(true)
	for key in d["sourceAudioContexts"]:
		var c:Variant=d["sourceAudioContexts"][key]
		if not d["chapter1Frames"].has(key) or not c is Dictionary or c.get("phase")!="chapter1" or c.get("stateSha256")!=key or c.get("node")!=d["chapter1Frames"][key].get("node") or c.get("cueKey")!=d["chapter1Frames"][key].get("sourceCueKey") or not c.get("sourceStagePresent") is bool or not c.get("hasArtOverride") is bool or not c.get("sourceStageClasses") is Array or not c.get("sourceStageSite") is String:
			return _fail("Actual source chapter audio context binding differs.")
	_g1_styles=d["g1Styles"].duplicate(true);_g1_states=d["g1StateBindings"].duplicate(true);_chapter_states=d["chapter1Frames"].duplicate(true);_source_audio_contexts=d["sourceAudioContexts"].duplicate(true)
	snapshot_sha256=pin;descriptor_sha256=descriptor_pin;_ready_source=true
	return true

## Return actual source visual metadata only after independently validating
## the native state and precise source state binding; no arbitrary stage IDs.
func describe(phase:String,state:Dictionary)->Dictionary:
	last_error=""
	if not _ready_source:
		_fail("Original chapter source not configured.");return {}
	var row:Dictionary={}
	var pin:String=digest_state(state)
	if phase=="prologue":
		if _chapter.reader.view(state).is_empty() or not _g1_states.has(pin) or _g1_states[pin]!=state.get("node") or not _g1_styles.has(_g1_states[pin]):
			_fail("Unverified original G1 stage state.");return {}
		row=_g1_styles[_g1_states[pin]].duplicate(true);row["stateSha256"]=pin
	elif phase=="chapter1":
		var view:Dictionary=_chapter.view(state)
		if not view.get("ok",false) or not _chapter_states.has(pin) or _chapter_states[pin].get("node")!=state.get("node"):
			_fail("Unverified original G2 stage state.");return {}
		row=_chapter_states[pin].duplicate(true)
	else:
		_fail("Unknown chapter stage phase.");return {}
	if not row.get("sourceStagePresent",false):
		if row.get("node")=="hub" and row.get("unported")==["source-city-map-not-a-story-stage"]:
			return _normalized(row)
		_fail("No original source story stage.");return {}
	if not row.get("unported",[]).is_empty():
		_fail("Original visual requires an unported component; no substitute.");return {}
	return _normalized(row)
func audio_context(phase:String,state:Dictionary)->Dictionary:
	var row=describe(phase,state)
	if row.is_empty():return {}
	if phase=="chapter1":
		var key=digest_state(state)
		if not _source_audio_contexts.has(key):return {}
		return _normalized(_source_audio_contexts[key])
	# G1 all original exhaustive prefix styles were already source-render
	# verified. Derive only from the pinned actual original stage classes.
	var site=""
	for name in ["home","gate","town","bridge","library","yard","market","mine","canal"]:
		if name in row.get("stageClasses",[]):site=name;break
	return {"phase":phase,"node":state["node"],"stateSha256":digest_state(state),"cueKey":row["sourceCueKey"],"sourceStagePresent":row["sourceStagePresent"],"sourceStageClasses":row.get("stageClasses",[]),"sourceStageSite":site,"hasArtOverride":false}

func digest_state(state:Dictionary)->String:return JSON.stringify(_normalized(state)).sha256_text()

func _read_image(id:String)->Texture2D:
	if not _records.has(id):_fail("Unknown projected original chapter image.");return null
	var row:Dictionary=_records[id]
	var bytes=FileAccess.get_file_as_bytes("res://"+row["packagePath"])
	if bytes.size()!=int(row["bytes"]) or _sha(bytes)!=row["sha256"]:
		_fail("Projected original chapter raw PNG missing or changed.");return null
	var ctx=HashingContext.new()
	if ctx.start(HashingContext.HASH_SHA1)!=OK or ctx.update(("blob "+str(bytes.size())).to_utf8_buffer())!=OK or ctx.update(PackedByteArray([0]))!=OK or ctx.update(bytes)!=OK or ctx.finish().hex_encode()!=row["gitBlobSha1"]:
		_fail("Projected original PNG Git blob differs.");return null
	if _textures.has(id):return _textures[id]
	var image=Image.new()
	if image.load_png_from_buffer(bytes)!=OK or image.is_empty():_fail("Projected original chapter PNG decode failed.");return null
	image.convert(Image.FORMAT_RGBA8)
	if image.get_width()!=int(row["width"]) or image.get_height()!=int(row["height"]) or _sha(image.get_data())!=row["rgbaSha256"]:
		_fail("Projected original PNG RGBA signature differs.");return null
	var texture=ImageTexture.create_from_image(image)
	if texture==null:_fail("Original chapter PNG texture failed.");return null
	_textures[id]=texture;return texture

func _read_source_raster(id:String)->Texture2D:
	if not _source_rasters.has(id):_fail("Unknown source-derived original raster.");return null
	var row:Dictionary=_source_rasters[id];var raw=FileAccess.get_file_as_bytes("res://"+row["packagePath"])
	if raw.size()!=int(row["bytes"]) or _sha(raw)!=row["sha256"]:_fail("Exact source-drawn original raster bytes differ.");return null
	if _textures.has(id):return _textures[id]
	var image=Image.new()
	if image.load_png_from_buffer(raw)!=OK or image.is_empty():_fail("Original source raster decode refused.");return null
	image.convert(Image.FORMAT_RGBA8)
	if image.get_width()!=40 or image.get_height()!=64 or _sha(image.get_data())!=row["rgbaSha256"]:_fail("Original procedural source RGBA differs.");return null
	var tex=ImageTexture.create_from_image(image)
	if tex==null:return null
	_textures[id]=tex;return tex

func _tile(spec:Dictionary)->Texture2D:
	var tex=_read_source_raster(spec["id"]) if _source_rasters.has(spec["id"]) else _read_image(spec["id"])
	if tex==null:return null
	var grid=Vector2i(int(spec["grid"][0]),int(spec["grid"][1]));var cell=Vector2i(int(spec["cell"][0]),int(spec["cell"][1]))
	if grid==Vector2i.ONE:return tex
	if grid.x<1 or grid.y<1 or cell.x<0 or cell.y<0 or cell.x>=grid.x or cell.y>=grid.y:return null
	var tile=AtlasTexture.new();tile.atlas=tex
	var size=Vector2(tex.get_width(),tex.get_height())/Vector2(grid)
	tile.region=Rect2(Vector2(cell)*size,size);tile.filter_clip=true
	return tile

func _read_vector(id:String)->Texture2D:
	if not _vectors.has(id):_fail("Unknown projected original source SVG.");return null
	var row:Dictionary=_vectors[id]
	var bytes=FileAccess.get_file_as_bytes("res://"+row["packagePath"])
	if bytes.is_empty() or _sha(bytes)!=row["portableSha256"]:_fail("Original projected derived SVG bytes changed.");return null
	if _vector_textures.has(id):return _vector_textures[id]
	var image=Image.new()
	if image.load_svg_from_buffer(bytes)!=OK or image.is_empty():_fail("Original projected source SVG decode refused.");return null
	image.convert(Image.FORMAT_RGBA8)
	if image.get_width()!=int(row["width"]) or image.get_height()!=int(row["height"]) or _sha(image.get_data())!=row["rgbaSha256"]:_fail("Original projected SVG decoded signature differs.");return null
	var texture=ImageTexture.create_from_image(image)
	if texture==null:_fail("Original vector texture failed.");return null
	_vector_textures[id]=texture;return texture

func _rect(label:String,id:String,texture:Texture2D,mode:int,filter:int)->TextureRect:
	var r=TextureRect.new();r.name=label;r.texture=texture;r.set_meta("original_media_id",id)
	r.mouse_filter=Control.MOUSE_FILTER_IGNORE;r.focus_mode=Control.FOCUS_NONE
	r.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;r.stretch_mode=mode;r.texture_filter=filter
	return r
func mount(phase:String,state:Dictionary)->bool:
	clear()
	var row=describe(phase,state)
	if row.is_empty():return false
	if not row["sourceStagePresent"]:
		_frame=row;return true # original hub is a separate city map, no scene fallback.
	var bg:Texture2D=null
	var props:Array=[];var faces:Array=[]
	if row["background"] is Dictionary:
		bg=_tile(row["background"])
		if bg==null:return false
	for item in row["vectors"]:
		if not item.get("portable",false) or not _vectors.has(item["id"]):return _fail("Original vector unverified.")
		var tex=_read_vector(item["id"])
		if tex==null:return false
		props.append(tex)
	for item in row["portraits"]:
		var tex=_tile(item)
		if tex==null:return false
		faces.append(tex)
	if bg==null and props.is_empty():return _fail("No original source backdrop.")
	_stage=Control.new();_stage.name="OriginalChapterStage";_stage.mouse_filter=Control.MOUSE_FILTER_IGNORE;_stage.focus_mode=Control.FOCUS_NONE;_stage.clip_contents=true
	add_child(_stage);_stage.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	if bg!=null:
		var mode=TextureRect.STRETCH_KEEP_ASPECT_COVERED if row["background"]["stretch"]=="cover" else TextureRect.STRETCH_SCALE
		var rect=_rect("Background",row["background"]["id"],bg,mode,CanvasItem.TEXTURE_FILTER_LINEAR);_stage.add_child(rect);rect.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	for i in range(props.size()):
		var item:Dictionary=row["vectors"][i];var align:String=_vectors[item["id"]]["preserveAspectRatio"]
		var mode=TextureRect.STRETCH_SCALE if align=="none" else (TextureRect.STRETCH_KEEP_ASPECT_COVERED if align.ends_with("slice") else TextureRect.STRETCH_KEEP_ASPECT_CENTERED)
		var rect=_rect("OriginalVector"+str(i),item["id"],props[i],mode,CanvasItem.TEXTURE_FILTER_LINEAR);_stage.add_child(rect);rect.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	for i in range(faces.size()):
		var item:Dictionary=row["portraits"][i]
		var rect=_rect("Portrait"+str(i),item["id"],faces[i],TextureRect.STRETCH_KEEP_ASPECT_CENTERED,CanvasItem.TEXTURE_FILTER_NEAREST if item["filter"]=="nearest" else CanvasItem.TEXTURE_FILTER_LINEAR)
		rect.set_meta("source_sprite",item["sourceId"])
		if item.has("sourceCrestMetadata"):rect.set_meta("source_crest_metadata",item["sourceCrestMetadata"])
		if item.get("sourceDerivedOnly",false):rect.set_meta("source_derived_raster",true)
		_stage.add_child(rect)
		var cx:float=(float(i)+.5)/float(faces.size());var width:float=minf(.38,.86/float(faces.size()))
		rect.anchor_left=cx-width*.5;rect.anchor_right=cx+width*.5;rect.anchor_top=.08;rect.anchor_bottom=1.0
	custom_minimum_size=Vector2(0,220);_frame=row;show();return true
func frame_metadata()->Dictionary:return _frame.duplicate(true)
