extends RefCounted
## Independent actual native source-derived media assertions. Source paths
## are test-only; projected runtime itself reads only pinned packaged bytes.
var last_error:String=""
var chapter_desc:Dictionary={}
var g3_desc:Dictionary={}
var audio_desc:Dictionary={}
var source:Dictionary={}
var source_root:String=""
var vector_root:String=""
var raster_root:String=""
var png_records:Dictionary={}
var vector_records:Dictionary={}
var raster_records:Dictionary={}
var signature_checks:Dictionary={}
var observed_png:Dictionary={}
var observed_vectors:Dictionary={}
var observed_rasters:Dictionary={}
var actual_audio_signatures:Dictionary={}
var chapter_observations:int=0
var g1_observations:int=0
var city_map_observations:int=0
var journey_observations:int=0
var source_audio_context_checks:int=0
var unique_g1:Dictionary={}
var unique_g2:Dictionary={}
var unique_g3:Dictionary={}
var desktop_checks:int=0
const BEDS={"home":"room","gate":"air","town":"street","bridge":"river","library":"book","yard":"yard","market":"street","mine":"mine","canal":"canal"}
func fail(msg:String)->bool:last_error=msg;return false
func sha(b:PackedByteArray)->String:
	var c=HashingContext.new()
	if c.start(HashingContext.HASH_SHA256)!=OK or c.update(b)!=OK:return ""
	return c.finish().hex_encode()
func read(p:String)->Dictionary:
	var j=JSON.new()
	if j.parse(FileAccess.get_file_as_string(p))!=OK or not j.data is Dictionary:return {}
	return j.data
func normalized(x:Variant)->Variant:
	if x is Dictionary:
		var d={}
		for key in x:d[key]=normalized(x[key])
		return d
	if x is Array:
		var a=[]
		for item in x:a.append(normalized(item))
		return a
	if x is float and is_finite(x) and x==floor(x):return int(x)
	return x
func digest(x:Variant)->String:return JSON.stringify(normalized(x)).sha256_text()
func open(chapter:String,cpin:String,g3:String,gpin:String,audio:String,apin:String,source_path:String,source_pin:String,original_root:String,original_vectors:String,original_rasters:String)->bool:
	if FileAccess.get_sha256(chapter)!=cpin or FileAccess.get_sha256(g3)!=gpin or FileAccess.get_sha256(audio)!=apin or FileAccess.get_sha256(source_path)!=source_pin:return fail("Independent original test descriptor/source pin differs.")
	chapter_desc=read(chapter);g3_desc=read(g3);audio_desc=read(audio);source=read(source_path)
	source_root=original_root;vector_root=original_vectors;raster_root=original_rasters
	for doc in [chapter_desc,g3_desc,audio_desc]:
		if doc.get("schemaVersion")!=2 or doc.get("scope")!="g3-default-static-audio-v2" or doc.get("sourceSnapshotSha256")!=source_pin or doc.get("sourceScopeCases")!=32 or doc.get("legacyDrillCases")!=18 or doc.get("sourceScopeOracleSha256")!=chapter_desc.get("sourceScopeOracleSha256") or doc.get("legacyDrillOracleSha256")!=chapter_desc.get("legacyDrillOracleSha256"):return fail("Actual current default media scope identity differs.")
	for id in chapter_desc["assets"]:png_records[id]=chapter_desc["assets"][id]
	for row in g3_desc["assets"]:
		if png_records.has(row["id"]) and png_records[row["id"]]!=row:return fail("Shared original PNG descriptors differ.")
		png_records[row["id"]]=row
	vector_records=chapter_desc["vectors"];raster_records=chapter_desc["sourceRasters"]
	return png_records.size()==38 and vector_records.size()==11 and raster_records.size()==1 and audio_desc["assets"].size()==13 and audio_desc["embedded"].size()==6
func image_sig(im:Image)->Dictionary:
	if im==null or im.is_empty():return {}
	im.convert(Image.FORMAT_RGBA8)
	return {"width":im.get_width(),"height":im.get_height(),"rgbaSha256":sha(im.get_data())}
func visual_texture(rect:TextureRect,id:String,kind:String,spec:Dictionary={}) ->bool:
	if not is_instance_valid(rect) or rect.texture==null or rect.get_meta("original_media_id","")!=id or rect.mouse_filter!=Control.MOUSE_FILTER_IGNORE or rect.focus_mode!=Control.FOCUS_NONE:return fail("Actual original media control identity/role differs "+id)
	var row:Dictionary={};var original_path:String="";var texture:Texture2D=rect.texture
	match kind:
		"png":
			if not png_records.has(id):return fail("Original PNG descriptor missing.")
			row=png_records[id];original_path=source_root.path_join(row["sourcePath"])
			if not spec.is_empty() and normalized(spec["grid"])!=[1,1]:
				if not texture is AtlasTexture:return fail("Original atlas region missing.")
				var base:Texture2D=texture.atlas
				var grid=Vector2(spec["grid"][0],spec["grid"][1]);var cell=Vector2(spec["cell"][0],spec["cell"][1]);var size=Vector2(base.get_width(),base.get_height())/grid
				if not texture.region.is_equal_approx(Rect2(cell*size,size)) or not texture.filter_clip:return fail("Original atlas region differs.")
				texture=base
			elif texture is AtlasTexture:return fail("Unexpected original atlas crop.")
		"svg":
			if not vector_records.has(id):return fail("Original vector descriptor missing.")
			row=vector_records[id];original_path=vector_root.path_join(id+".svg")
		"raster":
			if not raster_records.has(id) or not rect.get_meta("source_derived_raster",false):return fail("Original derived raster descriptor/role missing.")
			row=raster_records[id];original_path=raster_root.path_join(id+".png")
		_:return fail("Unknown source media kind.")
	var pin:String=row["portableSha256"] if kind=="svg" else row["sha256"]
	var key:String=str(texture.get_instance_id())+":"+id
	if not signature_checks.has(key):
		var original=FileAccess.get_file_as_bytes(original_path)
		if original.is_empty() or sha(original)!=pin or FileAccess.get_file_as_bytes("res://"+row["packagePath"])!=original:return fail("Actual projected raw bytes differ from original "+id)
		var expected=Image.new()
		var error:int=expected.load_svg_from_buffer(original) if kind=="svg" else expected.load_png_from_buffer(original)
		var actual=image_sig(texture.get_image())
		if error!=OK or actual!=image_sig(expected) or actual.get("width")!=row["width"] or actual.get("height")!=row["height"] or actual.get("rgbaSha256")!=row["rgbaSha256"]:return fail("Actual native decoded original image differs "+id)
		signature_checks[key]=true
		actual["sourceSha256"]=pin
		match kind:
			"png":observed_png[id]=actual
			"svg":observed_vectors[id]=actual
			"raster":observed_rasters[id]=actual
	return true
func _original_context(ui:Control,state:Dictionary,row:Dictionary)->bool:
	var s=ui.audio_session
	if not is_instance_valid(s) or not s.configured:return fail("Original shared audio service missing.")
	var st:Dictionary=s.status();var native:Dictionary=st["controller"];var plan:Dictionary=native["plan"]
	if not st["liveValid"] or st["ownerId"]!=ui.get_instance_id() or not native["projectedPinned"] or plan.get("cueKey")!=row["cueKey"] or native["filmPlaybackImplemented"]:return fail("Original projected audio owner/cue differs "+str(st["error"]))
	if row.has("naturalBed") and plan.get("naturalBed")!=row["naturalBed"]:return fail("Original source bed identity differs.")
	if row.has("originalBgmId") and plan.get("track",{}).get("id","")!=row["originalBgmId"]:return fail("Original source track identity differs.")
	if row.get("phase")=="journey" and (native["bedPlaying"] or not plan["naturalBed"].is_empty() or row["sourceStagePresent"] or not row["originalBgmId"].is_empty()):return fail("Actual original arc has no story stage/automatic bed or BGM in this exact scope.")
	for id in native["verifiedAudio"]:actual_audio_signatures[id]=native["verifiedAudio"][id]
	source_audio_context_checks+=1;return true
func chapter(ui:Control)->bool:
	var pin=digest(ui.state);var row:Dictionary={}
	if ui.phase=="prologue":
		if not chapter_desc["g1StateBindings"].has(pin):return fail("Original G1 exhaustive state binding missing.")
		row=normalized(chapter_desc["g1Styles"][chapter_desc["g1StateBindings"][pin]]).duplicate(true);row["stateSha256"]=pin;unique_g1[pin]=true;g1_observations+=1
	elif ui.phase=="chapter1":
		if not chapter_desc["chapter1Frames"].has(pin):return fail("Actual original G2 state binding missing.")
		row=normalized(chapter_desc["chapter1Frames"][pin]);unique_g2[pin]=true;chapter_observations+=1
	else:return fail("Unsupported chapter phase.")
	var stage=ui.chapter_projected_stage
	if stage.frame_metadata()!=row:return fail("Actual projected original stage differs "+ui.state["node"]+" "+stage.last_error)
	if not row["sourceStagePresent"]:
		if row["node"]!="hub" or stage.visible or stage._stage!=null:return fail("Original hub got invented backdrop.")
		city_map_observations+=1
	else:
		if not stage.is_visible_in_tree() or stage._stage==null:return fail("Actual mounted source chapter stage absent.")
		var num:int=0
		if row["background"] is Dictionary:
			var q:Dictionary=row["background"]
			if not visual_texture(stage._stage.get_node_or_null("Background"),q["id"],"png",q):return false
			num+=1
		for i in range(row["vectors"].size()):
			var q:Dictionary=row["vectors"][i]
			if not visual_texture(stage._stage.get_node_or_null("OriginalVector"+str(i)),q["id"],"svg"):return false
			num+=1
		for i in range(row["portraits"].size()):
			var q:Dictionary=row["portraits"][i];var rect=stage._stage.get_node_or_null("Portrait"+str(i))
			if not is_instance_valid(rect) or rect.get_meta("source_sprite","")!=q["sourceId"]:return fail("Original source portrait order differs.")
			if q.has("sourceCrestMetadata") and rect.get_meta("source_crest_metadata","")!=q["sourceCrestMetadata"]:return fail("Original portrait metadata differs.")
			if not visual_texture(rect,q["id"],"raster" if q.get("sourceDerivedOnly",false) else "png",q):return false
			num+=1
		if stage._stage.get_child_count()!=num:return fail("Unexpected extra original chapter art control.")
	var context:Dictionary=stage.audio_context(ui.phase,ui.state)
	if context.is_empty():return fail("Missing actual original source chapter audio context.")
	if ui.phase=="chapter1" and normalized(context)!=normalized(chapter_desc["sourceAudioContexts"][pin]):return fail("Actual G2 independent original source audio context differs.")
	if ui.phase=="prologue":
		var cue:Dictionary=source["project"]["media"]["cues"].get(context["cueKey"],{})
		var bed:String="" if cue.get("cg") else str(BEDS.get(context["sourceStageSite"],""))
		context["naturalBed"]=bed;context["originalBgmId"]=cue.get("tracks",{}).get("bgm",{}).get("id","")
	return _original_context(ui,ui.state,context)
func journey(ui:Control)->bool:
	var state:Dictionary=ui.state_snapshot();var pin=digest(state)
	if not g3_desc["frames"].has(pin):return fail("Actual G3 source state media binding missing.")
	var row:Dictionary=normalized(g3_desc["frames"][pin]);var stage=ui.projected_stage
	if stage.frame_metadata()!=row or not stage.is_visible_in_tree() or stage._stage==null:return fail("Actual projected original G3 media differs "+stage.last_error)
	if stage.get_parent()!=(ui.projected_hearing_slot if row["hearingBoard"] else ui.projected_stage_slot):return fail("Original G3 stage role/board violates source layout.")
	var num:int=0
	for pair in [["Background","backgroundId"],["Portrait","portraitId"]]:
		var id:String=row[pair[1]];var rect=stage._stage.get_node_or_null(pair[0])
		if id.is_empty():
			if rect!=null:return fail("Unexpected original G3 media fallback.")
		else:
			if not visual_texture(rect,id,"png"):return false
			num+=1
	if stage._stage.get_child_count()!=num:return fail("Unexpected original G3 media layers.")
	var context:Dictionary=stage.audio_context(state)
	if normalized(context)!=normalized(g3_desc["sourceAudioContexts"][pin]):return fail("Actual original G3 source cue/DOM context differs.")
	unique_g3[pin]=true;journey_observations+=1
	return _original_context(ui,state,context)
func desktop(ui:Control)->bool:
	if ui.get_viewport().size!=Vector2i(1000,700) or ui.scroll.size.y<450:return fail("Original next candidate desktop reading viewport inaccessible.")
	var stage=ui.projected_stage;var rect=stage.get_global_rect()
	if rect.intersects(ui.title_label.get_global_rect()) or rect.intersects(ui.body.get_global_rect()) or rect.intersects(ui.speaker_label.get_global_rect()):return fail("Actual original media overlaps reader.")
	for b in [ui.audio_controls.master,ui.audio_controls.settings_button,ui.save_button,ui.load_button,ui.journal_button,ui.recap_button]:
		if not b.is_visible_in_tree() or b.get_global_rect().position.y< -2 or b.get_global_rect().end.y>702:return fail("Actual sound/reading/save toolbar inaccessible.")
	desktop_checks+=1;return true
func summary()->Dictionary:
	return {"chapterObservations":chapter_observations,"g1Observations":g1_observations,"cityMapObservations":city_map_observations,"journeyObservations":journey_observations,"sourceAudioContextChecks":source_audio_context_checks,"desktopChecks":desktop_checks,"uniqueG1":unique_g1.keys(),"uniqueG2":unique_g2.keys(),"uniqueG3":unique_g3.keys(),"pngSignatures":observed_png,"vectorSignatures":observed_vectors,"rasterSignatures":observed_rasters,"audioSignatures":actual_audio_signatures}
