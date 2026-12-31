extends SceneTree
## Actual source prefix/host stage QA. Original source vectors and raw PNG
## bytes only; a source city map is intentionally not a story background.
const Visual=preload("res://runtime/projected_chapter_stage.gd")
const Reader=preload("res://runtime/prologue.gd")
const ChapterScene=preload("res://ui/chapter1.tscn")
var failure:String=""
var prefix_count:int=0
var prefix_paths:int=0
var style_checked:Dictionary={}
var source_assets:String=""
var vector_root:String=""
var source_descriptor:Dictionary={}
var projected_descriptor:Dictionary={}
var png_signatures:Dictionary={}
var vector_signatures:Dictionary={}
var actual_frames:int=0
var actual_map_frames:int=0
var layout_checks:int=0
var refusals:int=0
func _initialize()->void:call_deferred("_run")
func check(ok:bool,message:String)->bool:
	if not ok and failure.is_empty():failure=message
	return ok
func sha(bytes:PackedByteArray)->String:
	var c=HashingContext.new()
	if c.start(HashingContext.HASH_SHA256)!=OK or c.update(bytes)!=OK:return ""
	return c.finish().hex_encode()
func digest(v:Variant)->String:return JSON.stringify(v).sha256_text()
func normalized(v:Variant)->Variant:
	if v is Dictionary:
		var d={}
		for key in v:d[key]=normalized(v[key])
		return d
	if v is Array:
		var d=[]
		for x in v:d.append(normalized(x))
		return d
	if v is float and is_finite(v) and v==floor(v):return int(v)
	return v
func read(path:String)->Dictionary:return normalized(JSON.parse_string(FileAccess.get_file_as_string(path)))
func comparable(row:Dictionary)->Dictionary:
	var x=row.duplicate(true);x.erase("sourceStageMarkupSha256");return normalized(x)
func image_sig(image:Image)->Dictionary:
	if image==null or image.is_empty():return {}
	image.convert(Image.FORMAT_RGBA8)
	return {"width":image.get_width(),"height":image.get_height(),"rgbaSha256":sha(image.get_data())}
func png_check(rect:TextureRect,spec:Dictionary)->bool:
	var id:String=spec["id"];var entry:Dictionary=source_descriptor["assets"][id]
	var raw=FileAccess.get_file_as_bytes(source_assets.path_join(entry["path"]))
	if not check(sha(raw)==entry["sha256"] and rect.get_meta("original_media_id")==id and FileAccess.get_file_as_bytes("res://"+projected_descriptor["assets"][id]["packagePath"])==raw,"Original source/projected raw PNG bytes/ID differ"):return false
	var expected=Image.new()
	if not check(expected.load_png_from_buffer(raw)==OK,"Independent original PNG decode failed"):return false
	var actual:Image
	var texture:Texture2D=rect.texture
	if spec["grid"]==[1,1]:
		if not check(not texture is AtlasTexture,"Invented source crop"):return false
		actual=texture.get_image()
	else:
		if not check(texture is AtlasTexture,"Original source atlas crop missing"):return false
		var base:Texture2D=texture.atlas
		var grid=Vector2(spec["grid"][0],spec["grid"][1]);var cell=Vector2(spec["cell"][0],spec["cell"][1])
		var size=Vector2(base.get_width(),base.get_height())/grid
		if not check(texture.region.is_equal_approx(Rect2(cell*size,size)) and texture.filter_clip,"Actual original CSS atlas/sprite region differs"):return false
		actual=base.get_image()
	var sig=image_sig(actual)
	if not check(sig==image_sig(expected) and not sig.is_empty(),"Mounted chapter original PNG texture differs"):return false
	sig["sourceSha256"]=entry["sha256"]
	if png_signatures.has(id) and not check(png_signatures[id]==sig,"Original source PNG signature varied"):return false
	png_signatures[id]=sig;return true
func svg_check(rect:TextureRect,spec:Dictionary)->bool:
	var id:String=spec["id"];var entry:Dictionary=source_descriptor["vectors"][id]
	var raw=FileAccess.get_file_as_bytes(vector_root.path_join(entry["path"]))
	if not check(not raw.is_empty() and sha(raw)==entry["portableSha256"] and rect.get_meta("original_media_id")==id and FileAccess.get_file_as_bytes("res://"+projected_descriptor["vectors"][id]["packagePath"])==raw,"Original source/projected raw SVG bytes/ID differ"):return false
	var expected=Image.new()
	if not check(expected.load_svg_from_buffer(raw)==OK,"Independent source SVG decode failed"):return false
	var actual=image_sig(rect.texture.get_image())
	if not check(actual==image_sig(expected) and not actual.is_empty(),"Mounted original derived vector texture differs"):return false
	actual["sourceMarkupSha256"]=entry["sourceMarkupSha256"];actual["portableSha256"]=entry["portableSha256"]
	if vector_signatures.has(id) and not check(vector_signatures[id]==actual,"Original source vector signature varied"):return false
	vector_signatures[id]=actual;return true
func verify_frame(stage:Control,row:Dictionary,where:String)->bool:
	if not check(stage.frame_metadata()==comparable(row),"Actual native chapter stage metadata differs "+where+": "+stage.last_error):return false
	if not row["sourceStagePresent"]:
		if not check(row["node"]=="hub" and not stage.visible and stage._stage==null and row["unported"]==["source-city-map-not-a-story-stage"],"Original source city map got invented scene"):return false
		return true
	if not check(stage.is_visible_in_tree() and stage._stage.is_inside_tree() and stage.mouse_filter==Control.MOUSE_FILTER_IGNORE and stage.focus_mode==Control.FOCUS_NONE,"Actual source native stage not mounted: "+where):return false
	var num:int=0
	if row["background"] is Dictionary:
		var rect=stage._stage.get_node_or_null("Background")
		if not check(rect is TextureRect,"Original background control missing") or not png_check(rect,row["background"]):return false
		num+=1
	else:
		if not check(stage._stage.get_node_or_null("Background")==null,"Invented original backdrop"):return false
	for i in range(row["vectors"].size()):
		var rect=stage._stage.get_node_or_null("OriginalVector"+str(i))
		if not check(rect is TextureRect,"Original derived SVG control missing") or not svg_check(rect,row["vectors"][i]):return false
		num+=1
	for i in range(row["portraits"].size()):
		var rect=stage._stage.get_node_or_null("Portrait"+str(i));var spec:Dictionary=row["portraits"][i]
		if not check(rect is TextureRect and rect.get_meta("source_sprite")==spec["sourceId"] and rect.focus_mode==Control.FOCUS_NONE and rect.mouse_filter==Control.MOUSE_FILTER_IGNORE,"Source sprite role/order/control differs") or not png_check(rect,spec):return false
		num+=1
	return check(stage._stage.get_child_count()==num,"Unexpected extra source stage component")
func walk(reader:RefCounted,stage:Control,fixture:Dictionary,oracle:Array,index:int,state:Dictionary)->bool:
	var node:Dictionary=fixture["nodes"][index]
	if not check(normalized(reader.projection(state))==node["state"],"Actual native G1 projection prefix differs"):return false
	var row:Dictionary=oracle[index]
	if not check(stage.describe("prologue",state)==comparable(row),"Actual G1 original visual prefix differs "+str(index)+": "+stage.last_error):return false
	prefix_count+=1
	if not style_checked.has(row["node"]):
		if not check(stage.mount("prologue",state),"Actual G1 stage style mount refused") or not verify_frame(stage,row,row["node"]):return false
		style_checked[row["node"]]=true
	if node["edges"].is_empty():
		prefix_paths+=1;return true
	for edge in node["edges"]:
		var next=reader.advance(state,edge["choiceId"])
		if next.is_empty() or not walk(reader,stage,fixture,oracle,int(edge["to"]),next):return false
	return true
func click(container:Container,selector:Dictionary)->bool:
	for button in container.get_children():
		if button is Button and button.get_meta("selector",{})==selector and not button.disabled:
			button.pressed.emit();return true
	return false
func verify_actual(host:Control,row:Dictionary,where:String)->bool:
	var stage:Control=host.chapter_projected_stage
	if not check(digest(normalized(host.state))==row["stateSha256"] and host.phase==row["phase"],"Actual original chapter state/phase differs "+where) or not verify_frame(stage,row,where):return false
	actual_frames+=1
	if not row["sourceStagePresent"]:actual_map_frames+=1
	return true
func layout(host:Control)->bool:
	root.size=Vector2i(1000,700);await process_frame;await process_frame
	var stage:Control=host.chapter_projected_stage
	if not stage.visible:return true
	var rect=stage.get_global_rect()
	if not check(rect.size.x>0 and rect.size.y>0 and not rect.intersects(host.title_label.get_global_rect()) and not rect.intersects(host.body.get_global_rect()) and not rect.intersects(host.speaker_label.get_global_rect()),"Original source chapter image overlaps text"):return false
	var before=digest(host.state)
	var old=host.get_viewport().gui_get_focus_owner()
	for button in [host.save_button,host.load_button,host.restart_button]:
		button.grab_focus();await process_frame;await process_frame
		var bounds=button.get_global_rect();var scroll=host.page_scroll.get_global_rect()
		if not check(host.get_viewport().gui_get_focus_owner()==button and bounds.position.y>=scroll.position.y-2 and bounds.end.y<=scroll.end.y+2,"Actual source G1/G2 control obscured with original art"):return false
	if is_instance_valid(old) and old.is_inside_tree():old.grab_focus()
	layout_checks+=1
	return check(digest(host.state)==before,"Original source visual layout changed state")
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=15:printerr("Need projected snapshot/pin, original source root, projected descriptor/pin, G1/G2 original oracles, raw source refusal, trusted original source descriptor and source proof pins");quit(1);return
	source_assets=args[2];vector_root=args[11].get_base_dir();source_descriptor=read(args[11]);projected_descriptor=read(args[3])
	if not check(FileAccess.get_sha256(args[9])==args[10] and FileAccess.get_sha256(args[11])==args[12] and FileAccess.get_sha256(args[13])==args[14] and projected_descriptor["historicalAllG1SourceDescriptorSha256"]==args[12] and projected_descriptor["historicalAllG1SourceProofSha256"]==args[14] and read(args[13])["status"]=="PASS","Independent source chapter proof chain differs"):_finish();return
	var standalone=Visual.new();root.add_child(standalone)
	if not check(not standalone.open_projected(args[9],args[10],args[3],args[4]),"Projected chapter stage accepted raw original source"):_finish();return
	refusals+=1
	if not check(not standalone.open_projected(args[0],args[1],args[3],"0".repeat(64)),"Wrong projected visual descriptor accepted"):_finish();return
	refusals+=1
	if not check(standalone.open_projected(args[0],args[1],args[3],args[4]),"Projected original chapter stage contract refused: "+standalone.last_error):_finish();return
	var g1=read(args[5]);var g1_oracle=read(args[6]);var reader=Reader.new()
	if not check(g1_oracle["routeSha256"]==FileAccess.get_sha256(args[5]) and reader.load_snapshot(args[0],args[1]),"Native original G1 oracle binding refused"):_finish();return
	if not walk(reader,standalone,g1,g1_oracle["frames"],int(g1["rootIndex"]),reader.start_run()):_finish();return
	if not check(prefix_count==6567 and prefix_paths==4374 and style_checked.size()==12,"Actual all-prefix original visual scope differs"):_finish();return
	standalone.clear();standalone.queue_free()
	var route=read(args[7]);var oracle=read(args[8]);var frames:Array=oracle["frames"]
	if not check(oracle["routeSha256"]==FileAccess.get_sha256(args[7]) and frames.size()==route["prologue"].size()+route["previous"].size()+1,"Actual original chapter route oracle differs"):_finish();return
	var host=ChapterScene.instantiate();root.add_child(host);await process_frame
	if not check(host.configure(args[0],args[1]) and host.configure_projected_chapter_stage(args[3],args[4]),"Actual projected original chapter stage setup failed"):_finish();return
	var i:int=0
	for id in route["prologue"]:
		if not verify_actual(host,frames[i],"prologue "+id):_finish();return
		if i==0 and not await layout(host):_finish();return
		if not check(click(host.options,{"kind":"choice","choiceId":id}),"Actual original prologue choice missing"):_finish();return
		await process_frame;i+=1
	for row in route["previous"]:
		var sel:Dictionary=row["selector"]
		if not verify_actual(host,frames[i],"chapter "+JSON.stringify(sel)):_finish();return
		if sel.get("choiceId")=="merchant.02":host.runtime_rng.seed=6
		if not check(click(host.locations if sel["kind"]=="visit" else host.options,sel),"Actual original chapter source selector missing"):_finish();return
		await process_frame
		if not check(digest(host.state)==row["afterSha"],"Actual G2 source path state drift"): _finish();return
		i+=1
	if not verify_actual(host,frames[i],"actual original G2 terminal"):_finish();return
	if not await layout(host):_finish();return
	var final=digest(host.state)
	host.save_slot.select(0);host.save_button.pressed.emit()
	var save_path:String=host.saves.file_path(host.engine,1);var saved=FileAccess.get_sha256(save_path)
	host.load_button.pressed.emit();await process_frame
	if not check(saved.length()==64 and FileAccess.get_sha256(save_path)==saved and digest(host.state)==final and verify_actual(host,frames[i],"G2 saved original stage reload"),"Actual G2 source stage/save reload differs"):_finish();return
	var bad=host.state.duplicate(true);bad["node"]="unverified_stage"
	if not check(not host.chapter_projected_stage.mount("chapter1",bad) and not host.chapter_projected_stage.visible and host.chapter_projected_stage.frame_metadata().is_empty(),"Unverified stage retained old source frame"):_finish();return
	refusals+=1
	# Restore actual source stage via real save/load, never arbitrary state.
	host.load_button.pressed.emit()
	if not check(verify_actual(host,frames[i],"G2 restored source stage") and digest(host.state)==final,"Correct source stage not restored after refusal"):_finish();return
	# Mutate ONLY the disposable package-test project copy. No source art,
	# prior Windows artifact or original descriptor is changed.
	var disposable=OS.get_environment("VENUS_TEST_DISPOSABLE_STAGE_ROOT").trim_suffix("/")
	var current_project=ProjectSettings.globalize_path("res://").trim_suffix("/")
	var marker=FileAccess.get_file_as_string(current_project.path_join(".venus-test-disposable-stage")).strip_edges()
	var xdg=OS.get_environment("XDG_DATA_HOME").trim_suffix("/")
	if not check(disposable.is_absolute_path() and current_project==disposable and marker==(args[1]+":"+args[4]) and xdg.is_absolute_path() and ProjectSettings.globalize_path("user://").begins_with(xdg+"/"),"Disposable projected chapter project guard missing"):_finish();return
	var stage=host.chapter_projected_stage
	var file="res://data/media/atlas.png.bin"
	var out=FileAccess.open(file,FileAccess.WRITE)
	if out==null:_finish();return
	out.store_string("deliberately altered disposable projected atlas");out.close()
	if not check(not stage.mount("chapter1",host.state) and not stage.visible and stage.frame_metadata().is_empty(),"Altered cached projected original atlas accepted"):_finish();return
	refusals+=1
	if not check(DirAccess.remove_absolute(ProjectSettings.globalize_path(file))==OK and not stage.mount("chapter1",host.state) and not stage.visible,"Missing projected original atlas accepted"):_finish();return
	refusals+=1
	var original_fire=reader.start_run()
	if not check(stage.mount("prologue",original_fire),"Original source-derived projected hearth absent"):_finish();return
	var vector_id:String=stage.frame_metadata()["vectors"][0]["id"]
	var vector_file="res://"+projected_descriptor["vectors"][vector_id]["packagePath"]
	out=FileAccess.open(vector_file,FileAccess.WRITE)
	if out==null:_finish();return
	out.store_string("altered disposable original vector");out.close()
	if not check(not stage.mount("prologue",original_fire) and not stage.visible and stage.frame_metadata().is_empty(),"Altered cached source-derived SVG accepted"):_finish();return
	refusals+=1
	# Actual transition into the already verified text journey remains
	# independent; chapter static stage cleared/hidden. The old product G3
	# descriptor is not configured or falsely re-certified here.
	host.begin_journey_button.pressed.emit()
	if not check(host.journey_active and not host.visible and not host.chapter_projected_stage.visible and host.chapter_projected_stage.frame_metadata().is_empty() and digest(host.journey_control.state_snapshot())==route["entry"]["afterSha"],"Projected chapter stage interfered with actual G3 handoff"):_finish();return
	print("Source chapter PNG signatures "+JSON.stringify(png_signatures))
	print("Source chapter SVG signatures "+JSON.stringify(vector_signatures))
	_finish()
func _finish()->void:
	if failure.is_empty() and prefix_count==6567 and prefix_paths==4374 and style_checked.size()==12 and layout_checks==2 and refusals==6:
		print("PASS original G1/G2 projected native static stage: ",prefix_count," verified G1 actual prefix state bindings / ",prefix_paths," paths, ",style_checked.size()," actual mounted G1 styles, ",actual_frames," live chapter stage observations incl ",actual_map_frames," original city-map no-stage, ",png_signatures.size()," original PNG signatures, ",vector_signatures.size()," original source SVG signatures, 2 desktop reachability checks and 6 image refusals; source text/save and G3 handoff intact")
		quit(0)
	else:printerr("FAIL original chapter stage: "+failure+" counts="+str([prefix_count,prefix_paths,style_checked.size(),actual_frames,actual_map_frames,layout_checks,refusals]));quit(1)
