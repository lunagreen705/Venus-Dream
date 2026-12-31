extends SceneTree
const EngineReader=preload("res://runtime/prologue.gd")
const Hearth=preload("res://runtime/hearth_presentation.gd")
const RAW_EXPECTED={
	"fire337":"8b5390923d91a38e8e82dbfb7e85ac5aa5d22bb882d68e6e8e2d50e955423d46",
	"bowl337":"8d9089f1f993fce0205eb113b9c432efd8d97fe5fe34bcea84231cddc6baf922",
	"spoon337":"753b4c7a84921788a3836429671103af06e93f9f48265d5459040a395282bb4d",
	"cloth337":"753b4c7a84921788a3836429671103af06e93f9f48265d5459040a395282bb4d",
	"salt337":"753b4c7a84921788a3836429671103af06e93f9f48265d5459040a395282bb4d",
}
var engine=EngineReader.new()
var hearth=Hearth.new()
var failures=0
var count=0
var paths=0
var hearth_prefixes=0
var samples: Dictionary={}
var pixels: Dictionary={}
var guild: Dictionary={}

func _expect(ok: bool, message: String) -> void:
	if not ok:
		failures+=1
		push_error(message)

func _sha(bytes: PackedByteArray) -> String:
	var ctx=HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(bytes)
	return ctx.finish().hex_encode()

func _walk(state: Dictionary,depth: int) -> void:
	if failures or depth>12:
		return
	count+=1
	var node: String=state["node"]
	if RAW_EXPECTED.has(node):
		hearth_prefixes+=1
		var before=JSON.stringify(state)
		var view=hearth.frame(state)
		_expect(not view.is_empty(),"source SVG frame missing at "+node+" "+hearth.last_error)
		if not view.is_empty():
			_expect(view["metadata"]["originalSvgSha256"]==RAW_EXPECTED[node],"source vector digest differs at "+node)
			_expect(not view["metadata"]["cssSepiaImplemented"] and not view["metadata"]["domStageInfoImplemented"] and not view["metadata"]["playbackImplemented"],"false original DOM/media claim")
			var tex: Variant=view["texture"]
			_expect(tex is ImageTexture and tex.get_size()==Vector2(800,420),node+" did not load native SVG texture")
			if not samples.has(node) and tex is ImageTexture:
				samples[node]=state.duplicate(true)
				var image: Image=tex.get_image()
				_expect(image!=null and not image.is_empty(),node+" native image unavailable")
				if image!=null:
					pixels[node]=_sha(image.get_data())
		_expect(JSON.stringify(state)==before,"visual changed native state")
	if node=="guild":
		paths+=1
		if guild.is_empty():
			guild=state.duplicate(true)
		return
	for choice in engine.visible_choices(state):
		var next=engine.advance(state,choice["choiceId"])
		if next.is_empty():
			_expect(false,"native choice failed "+engine.last_error)
			return
		_walk(next,depth+1)

func _initialize() -> void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=6:
		push_error("Usage: <fixture> <fixture SHA> <built snapshot> <snapshot SHA> <game SHA> <nonexistent negative fixture output>")
		quit(2)
		return
	var fixture: String=args[0]
	var sha: String=args[1]
	var snapshot: String=args[2]
	var snapshot_sha: String=args[3]
	var game_sha: String=args[4]
	var scratch: String=args[5]
	_expect(engine.load_snapshot(snapshot,snapshot_sha),engine.last_error)
	_expect(hearth.open_fixture(fixture,sha,snapshot,snapshot_sha,game_sha),hearth.last_error)
	if not failures:
		_walk(engine.start_run(),0)
	_expect(count==6567 and paths==4374 and hearth_prefixes==9 and samples.size()==5,"wrong G1 path/scene coverage")
	if failures:
		print("FAIL G1 hearth source coverage: ",failures);quit(1);return
	_expect(pixels["fire337"]!=pixels["bowl337"] and pixels["bowl337"]!=pixels["spoon337"] and pixels["fire337"]!=pixels["spoon337"],"node-specific glow failed to distinguish original vectors")
	_expect(pixels["spoon337"]==pixels["cloth337"] and pixels["spoon337"]==pixels["salt337"],"identical original vectors do not match")
	for id in samples:
		var stage=hearth.stage_control(samples[id])
		_expect(stage is Control and stage.get_child_count()==1,id+" source-only stage failed")
		if stage!=null:
			_expect(stage.get_child(0) is TextureRect and stage.get_child(0).texture!=null and stage.get_child(0).stretch_mode==TextureRect.STRETCH_KEEP_ASPECT_COVERED,id+" viewport cover texture missing")
			stage.free()
	_expect(hearth.frame(guild).is_empty(),"hearth vector shown outside source scene IDs")
	_expect(not hearth.open_fixture(fixture,"0".repeat(64),snapshot,snapshot_sha,game_sha),"bad fixture digest accepted")
	_expect(hearth.frame(samples["fire337"]).is_empty(),"stale texture after rejected fixture")
	_expect(not hearth.open_fixture(fixture,sha,snapshot,snapshot_sha,"0".repeat(64)),"wrong built game pin accepted")
	# Rehash altered fixture bytes, but the per-scene original pins must still reject.
	_expect(not FileAccess.file_exists(scratch),"negative fixture output already exists")
	if not FileAccess.file_exists(scratch):
		var doc: Dictionary=JSON.parse_string(FileAccess.get_file_as_string(fixture))
		var entry: Dictionary=doc["scenes"][0]
		entry["sourceSvg"]=entry["sourceSvg"].replace("#965439","#000000")
		entry["sourceSvgSha256"]=_sha(entry["sourceSvg"].to_utf8_buffer())
		var bad=JSON.stringify(doc)
		var stream=FileAccess.open(scratch,FileAccess.WRITE)
		if stream==null:
			_expect(false,"could not write disposable negative fixture")
		else:
			stream.store_string(bad)
			stream.close()
			_expect(not hearth.open_fixture(scratch,_sha(bad.to_utf8_buffer()),snapshot,snapshot_sha,game_sha),"rehash of altered source vector accepted")
	if failures:
		print("FAIL native G1 hearth source: ",failures);quit(1)
	else:
		print("PASS native source-derived hearth: 6,567 prefixes / 4,374 routes / 9 hearth prefixes / 5 exact source SVG entries / 3 original glow variants, 800x420 decoded textures & cover TextureRect, altered bytes/fixture/game pins rejected. No CSS/DOM visual parity, audio, film, or Windows window test.")
		print("Native pixel digests (this renderer only): ",pixels)
		quit(0)

