extends Control
## Standalone private G3 projected static original renderer. It never owns journey input,
## text, state, choices, save, audio or film, and mounts no new/candidate artwork.
const Journey=preload("res://runtime/journey/state.gd")
# Exact 28 original G3 IDs observed across next reviewed default source routes,
# no wider album, author-only, new/candidate assets or unverified previews.
const BACKGROUNDS=["bg_market","bg_temple","bg_trial","bg_village","bg_weir","bg_z2_port"]
const PORTRAITS=["p061","p065","p067","p067wax","p068","p076","p077","p082","p085","p087","p089","p097","p108","p111","p112","p113","p125","p142","p143","p144","p149","p153"]
var last_error:String=""
var snapshot_sha256:String=""
var _source:RefCounted
var _backgrounds:Dictionary={}
var _expected_frames:Dictionary={}
var _source_audio_contexts:Dictionary={}
var descriptor_sha256:String=""
var _records:Dictionary={}
var _textures:Dictionary={}
var _frame:Dictionary={}
var _stage:Control
var _ready:bool=false

func _init()->void:
	mouse_filter=Control.MOUSE_FILTER_IGNORE
	focus_mode=Control.FOCUS_NONE
	size_flags_horizontal=Control.SIZE_EXPAND_FILL
	clip_contents=true
	hide()

func clear()->void:
	if is_instance_valid(_stage):
		remove_child(_stage)
		_stage.queue_free()
	_stage=null
	_frame={}
	custom_minimum_size=Vector2.ZERO
	hide()

func _fail(message:String)->bool:
	clear()
	last_error=message
	return false

func _hex(v:Variant,n:int)->bool:
	if not v is String or v.length()!=n:return false
	var re=RegEx.new();re.compile("^[a-f0-9]+$")
	return re.search(v)!=null

func _read_doc(path:String)->Dictionary:
	var d=JSON.new()
	if d.parse(FileAccess.get_file_as_string(path))!=OK or not d.data is Dictionary:return {}
	return d.data

## Only an independently pinned package descriptor can authorize this data
## projection. The eventual builder must verify actual reviewed proof/source
## code SHAs before placing these bytes in the private package. The runtime
## never receives or reads the full author snapshot, source fixture or editor.
func open_projected(snapshot:String,pin:String,descriptor:String,descriptor_pin:String)->bool:
	clear()
	_ready=false;_source=Journey.new();_textures.clear();_records.clear();_backgrounds.clear();_expected_frames.clear();_source_audio_contexts.clear()
	snapshot_sha256="";descriptor_sha256="";last_error=""
	if not _hex(pin,64) or not _hex(descriptor_pin,64) or FileAccess.get_sha256(descriptor)!=descriptor_pin or not _source.load_snapshot(snapshot,pin):
		return _fail("Projected original visual identity refused.")
	var d:Dictionary=_read_doc(descriptor)
	var p:Variant=_source.book.get("presentation")
	if not p is Dictionary or not p.get("playerProjection") is Dictionary or not p.get("mediaManifest") is Dictionary:
		return _fail("Sanitized projected stage data is required.")
	var stamp:Dictionary=p["playerProjection"];var m:Dictionary=p["mediaManifest"]
	if d.get("schemaVersion")!=2 or d.get("scope")!="g3-default-static-audio-v2" or d.get("format")!="venus-g3-private-projected-media-bundle" or d.get("classification")!="internal-candidate-only" or d.get("projectedSnapshotSha256")!=pin or stamp.get("schemaVersion")!=1 or stamp.get("classification")!="internal-candidate-only":
		return _fail("Invalid projected visual descriptor.")
	if not d.get("developmentOnly") is bool:return _fail("Explicit development or reviewed product stage required.")
	if not d["developmentOnly"]:
		for key in ["currentCoreProofSha256","currentRoutesProofSha256","currentSaveProofSha256"]:
			if not _hex(d.get(key),64):return _fail("Missing current reviewed default-scope proof.")
	for flag in ["formalReleaseApproved","externalShareAllowed","nativeExportApproved"]:
		if d.get(flag)!=false or stamp.get(flag)!=false:
			return _fail("Unsupported projected release boundary.")
	for k in ["sourceSnapshotSha256","sourceGameSha256","sourceMediaManifestSha256","projectedMediaManifestSha256","sourceInputPinsSha256","playerRoadVariantsSha256"]:
		if not _hex(d.get(k),64) or d[k]!=stamp.get(k):
			return _fail("Projected stage source/projection hash differs.")
	if d["sourceSnapshotSha256"]==pin:
		return _fail("Source and projected snapshot identities must be distinct.")
	for key in ["projectionManifestSha256","sourceScopeOracleSha256","sourceScopeOracleInputPinsSha256","historicalDeliveredStageDescriptorSha256"]:
		if not _hex(d.get(key),64):return _fail("Projected stage evidence pin missing.")
	if not m.get("assets") is Array or m["assets"].size()!=117 or not m.get("references",{}).get("backgrounds") is Dictionary or not d.get("assets") is Array or d["assets"].size()!=BACKGROUNDS.size()+PORTRAITS.size() or not d.get("frames") is Dictionary or d["frames"].size()!=1153 or not d.get("sourceAudioContexts") is Dictionary or d["sourceAudioContexts"].size()!=1153 or d.get("sourceScopeCases")!=32 or d.get("legacyDrillCases")!=18 or not _hex(d.get("legacyDrillOracleSha256"),64):
		return _fail("Projected original asset/frame closure differs.")
	for row in _source.book.get("content",{}).get("scenes",[]):
		if row.has("editor"):return _fail("Author editor is forbidden in projected stage data.")
	var actual:Dictionary={}
	for item in m["assets"]:
		if not item is Dictionary or not item.get("id") is String or actual.has(item["id"]) or item.get("usage")=="author-reference":
			return _fail("Unknown, duplicate or author-only projected media.")
		actual[item["id"]]=item
	_backgrounds=m["references"]["backgrounds"].duplicate()
	for row in d["assets"]:
		if not row is Dictionary or not row.get("id") is String or not row["id"] in BACKGROUNDS+PORTRAITS or _records.has(row["id"]) or not actual.has(row["id"]):
			return _fail("Projected stage whitelist ID refused.")
		var item:Dictionary=actual[row["id"]];var id:String=row["id"]
		if item.get("kind")!=("background" if id in BACKGROUNDS else "portrait") or item.get("usage")!="runtime-existing" or item.get("privatePlayerEligible")!=true or item.get("formalApproval")!="not-recorded" or item.get("rightsStatus")!="needs-review" or row.get("sourcePath")!="Assets/Art/"+id+".png" or row.get("packagePath")!="data/media/"+id+".png.bin" or row.get("kind")!=item.get("kind") or row.get("usage")!="runtime-existing":
			return _fail("Unverified source original or unsafe raw asset path.")
		for k in ["sha256","gitBlobSha1","bytes"]:
			if row.get(k)!=item.get(k):return _fail("Projected descriptor asset differs from sanitized manifest.")
		if not _hex(row.get("sha256"),64) or not _hex(row.get("gitBlobSha1"),40) or not _hex(row.get("rgbaSha256"),64) or not row.get("width") is float or not row.get("height") is float:
			return _fail("Missing original source decoded signature.")
		_records[id]=row.duplicate(true)
	for key in d["frames"]:
		var frame:Variant=d["frames"][key]
		if not _hex(key,64) or not frame is Dictionary or frame.get("stateSha256")!=key or (not frame.get("backgroundId","").is_empty() and not frame["backgroundId"] in BACKGROUNDS) or (not frame.get("portraitId","").is_empty() and not frame["portraitId"] in PORTRAITS):
			return _fail("Unverified projected state/media binding.")
		_expected_frames[key]=frame
		var c:Variant=d["sourceAudioContexts"].get(key)
		if not c is Dictionary or c.get("phase")!="journey" or c.get("stateSha256")!=key or c.get("sourceStagePresent")!=false or c.get("sourceStageClasses")!=[] or c.get("sourceStageSite")!="" or c.get("hasArtOverride")!=false or c.get("naturalBed")!="" or c.get("sourceFilmId")!="":
			return _fail("Actual original G3 audio context differs.")
		_source_audio_contexts[key]=c.duplicate(true)
	snapshot_sha256=pin;descriptor_sha256=descriptor_pin;_ready=true
	return true

func _portrait_id(face:Variant)->String:
	# Exact JS truthy + String(face).padStart(3,'0'), including p067wax.
	if face==null:
		return ""
	var suffix:String=""
	if face is int or (face is float and is_finite(face) and face==floor(face)):
		if face==0:return ""
		if face<1 or face>999:return "!"
		suffix=str(int(face)).pad_zeros(3)
	elif face is String:
		if face.is_empty():return ""
		var re=RegEx.new()
		re.compile("^[0-9]{3}[a-z]*$")
		if re.search(face)==null:return "!"
		suffix=face
	else:return "!"
	return "p"+suffix

func _describe(state:Dictionary)->Dictionary:
	if not _ready:
		_fail("Projected original route stage source is not pinned.");return {}
	# Derive from the actual engine's verified state, never caller-selected media
	# or a scene-name guess. The native host may call after its own _render.
	var view:Dictionary=_source.view(state)
	if not view.get("ok",false) or not view.get("scene") is Dictionary:
		_fail("Unverified journey view.");return {}
	var sc:Dictionary=view["scene"]
	var key:Variant=sc.get("journeyKey","")
	var art:Variant=sc.get("art")
	if not key is String or not art is String or not sc.get("node") is String or not sc.has("face"):
		_fail("Unverified source stage descriptor.");return {}
	var board:bool=key.begins_with("p3.trial.")
	if (sc["node"]=="trial")!=board:
		_fail("Source hearing-board stage mismatch.");return {}
	var bg:String="" if board else str(_backgrounds.get(art,""))
	if not board and (bg!="bg_"+art or not bg in BACKGROUNDS):
		_fail("Unverified projected original background.");return {}
	var portrait:String=_portrait_id(sc["face"])
	if not portrait.is_empty() and not portrait in PORTRAITS:
		_fail("Unverified original portrait.");return {}
	var fight:Variant=state.get("arc",{}).get("fight")
	return {"node":sc["node"],"journeyKey":key,"sourceArt":art,"sourceFace":sc["face"],"hearingBoard":board,"backgroundId":bg,"portraitId":portrait,"encounterId":fight["n"] if fight is Dictionary else null,"turn":fight["turn"] if fight is Dictionary else null,"stateSha256":_source.fingerprint(state)}

func audio_context(state:Dictionary)->Dictionary:
	var row=_describe(state)
	if row.is_empty():return {}
	var key:String=row["stateSha256"]
	if not _expected_frames.has(key) or _source._normalized(row)!=_source._normalized(_expected_frames[key]) or not _source_audio_contexts.has(key):return {}
	return _source_audio_contexts[key].duplicate(true)

func _sha(bytes:PackedByteArray)->String:
	var c=HashingContext.new()
	if c.start(HashingContext.HASH_SHA256)!=OK or c.update(bytes)!=OK:return ""
	return c.finish().hex_encode()

func _read(id:String)->Texture2D:
	if not _records.has(id):
		_fail("Original projected asset outside reviewed ten-route list.");return null
	var row:Dictionary=_records[id]
	var bytes=FileAccess.get_file_as_bytes("res://"+row["packagePath"])
	if bytes.size()!=int(row["bytes"]) or _sha(bytes)!=row["sha256"]:
		_fail("Projected raw source bytes missing or changed: "+id);return null
	var ctx=HashingContext.new()
	if ctx.start(HashingContext.HASH_SHA1)!=OK or ctx.update(("blob "+str(bytes.size())).to_utf8_buffer())!=OK or ctx.update(PackedByteArray([0]))!=OK or ctx.update(bytes)!=OK or ctx.finish().hex_encode()!=row["gitBlobSha1"]:
		_fail("Projected raw source Git blob digest mismatch.");return null
	if _textures.has(id):return _textures[id]
	var image=Image.new()
	if image.load_png_from_buffer(bytes)!=OK or image.is_empty():
		_fail("Verified raw original PNG decode failed: "+id);return null
	image.convert(Image.FORMAT_RGBA8)
	if image.get_width()!=int(row["width"]) or image.get_height()!=int(row["height"]) or _sha(image.get_data())!=row["rgbaSha256"]:
		_fail("Projected original PNG decoded pixel signature differs: "+id);return null
	var texture=ImageTexture.create_from_image(image)
	if texture==null:
		_fail("Native source texture creation failed: "+id);return null
	_textures[id]=texture
	return texture

func _rect(name_value:String,id:String,texture:Texture2D,is_portrait:bool)->TextureRect:
	var rect=TextureRect.new()
	rect.name=name_value
	rect.texture=texture
	rect.set_meta("original_media_id",id)
	rect.mouse_filter=Control.MOUSE_FILTER_IGNORE
	rect.focus_mode=Control.FOCUS_NONE
	rect.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
	rect.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED if is_portrait else TextureRect.STRETCH_KEEP_ASPECT_COVERED
	rect.texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST if is_portrait else CanvasItem.TEXTURE_FILTER_LINEAR
	return rect

## Atomic stage mount: previous frame removed on entry and any refusal. The
## real title, body, options, proof slots and focus remain owned by the host.
func mount(state:Dictionary)->bool:
	clear()
	last_error=""
	var info=_describe(state)
	if info.is_empty():return false
	var state_pin:String=info["stateSha256"]
	if not _expected_frames.has(state_pin) or _source._normalized(_expected_frames[state_pin])!=_source._normalized(info):
		return _fail("Projected stage state/media not in actual independent source oracle.")
	var bg:Texture2D=null
	var face:Texture2D=null
	if not info["backgroundId"].is_empty():
		bg=_read(info["backgroundId"])
		if bg==null:return false
	if not info["portraitId"].is_empty():
		face=_read(info["portraitId"])
		if face==null:return false
	_stage=Control.new()
	_stage.name="OriginalJourneyStage"
	_stage.mouse_filter=Control.MOUSE_FILTER_IGNORE
	_stage.focus_mode=Control.FOCUS_NONE
	_stage.clip_contents=true
	add_child(_stage)
	_stage.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	if bg!=null:
		var background=_rect("Background",info["backgroundId"],bg,false)
		_stage.add_child(background)
		background.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	if face!=null:
		var portrait=_rect("Portrait",info["portraitId"],face,true)
		_stage.add_child(portrait)
		if info["hearingBoard"]:
			# Source board is portrait-only; a future UI slots this in the
			# left-page header, never on an invented trial background.
			portrait.set_anchors_and_offsets_preset(Control.PRESET_TOP_RIGHT)
			portrait.offset_left=-64
			portrait.offset_right=0
			portrait.offset_top=0
			portrait.offset_bottom=88
		else:
			portrait.anchor_left=0.52
			portrait.anchor_right=1.0
			portrait.anchor_top=0.07
			portrait.anchor_bottom=1.0
	custom_minimum_size=Vector2(64,88) if info["hearingBoard"] else Vector2(0,220)
	_frame=info.duplicate(true)
	show()
	return true

func frame_metadata()->Dictionary:return _frame.duplicate(true)
