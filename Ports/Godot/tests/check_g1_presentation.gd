extends SceneTree
const EngineReader=preload("res://runtime/prologue.gd")
const Visual=preload("res://runtime/g1_presentation.gd")
# Independently observed from built JS getScene -> stageArt343 across 6,567
# prologue prefixes. This is an oracle assertion, NOT the native scene source.
const EXPECTED={
	"fire337":["inn","inn",[]],"bowl337":["inn","inn",[]],"spoon337":["inn","inn",[]],
	"cloth337":["inn","inn",[]],"salt337":["inn","inn",[]],
	"dream1":["dream","dream",[]],"dream2":["dream","dream",["lily"]],
	"past1":["inn","home",["hero"]],"past2":["inn","home",["hero"]],
	"past3":["inn","home",["hero"]],"wake":["inn","home",["hero"]],
	"guild":["guild","guild",["hero","clerk"]]
}
var failures=0
var visited=0
var terminal=0
var samples: Dictionary={}
var engine=EngineReader.new()
var visual=Visual.new()

func _expect(ok: bool, message: String) -> void:
	if not ok:
		failures+=1
		push_error(message)

func _walk(s: Dictionary, depth: int) -> void:
	if failures>0 or depth>12:
		return
	visited+=1
	var before=JSON.stringify(s)
	var info=visual.describe(s)
	var node: String=s["node"]
	if not EXPECTED.has(node) or info.is_empty():
		_expect(false,"missing G1 visual metadata: "+node+" "+visual.last_error)
		return
	var e: Array=EXPECTED[node]
	_expect(info["sourceArt"]==e[0] and info["runtimeArt"]==e[1] and info["actorIds"]==e[2],"visual metadata differs from JS: "+node)
	_expect(info["status"]==("procedural-hearth-unported" if node.ends_with("337") else "static-original-assets"),"incorrect rendering capability flag")
	_expect(JSON.stringify(s)==before,"visual frame modified game state")
	if not samples.has(node):
		samples[node]=s.duplicate(true)
	if node=="guild":
		terminal+=1
		return
	for choice in engine.visible_choices(s):
		var next=engine.advance(s,choice["choiceId"])
		if next.is_empty():
			_expect(false,"native traversal failed "+engine.last_error)
			return
		_walk(next,depth+1)

func _region(texture: Variant, desired: Rect2, label: String) -> void:
	_expect(texture is AtlasTexture,label+" must retain original atlas")
	if texture is AtlasTexture:
		_expect(texture.region.is_equal_approx(desired),label+" source crop differs")
		_expect(texture.atlas.get_size()==Vector2(1774,887),label+" underlying source size")
		_expect(texture.filter_clip,label+" tile sampling clip")

func _initialize() -> void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=4:
		push_error("Usage: <built snapshot> <pinned SHA256> <asset root> <empty asset root>")
		quit(2)
		return
	var file: String=args[0]
	var sha: String=args[1]
	var assets: String=args[2]
	var empty_root: String=args[3]
	_expect(engine.load_snapshot(file,sha),engine.last_error)
	_expect(visual.open_snapshot(file,sha,assets),visual.last_error)
	if not failures:
		_walk(engine.start_run(),0)
	_expect(visited==6567 and terminal==4374 and samples.size()==12,"G1 scope or path count differs")
	if failures:
		print("FAIL G1 visual metadata: ",failures)
		quit(1)
		return
	for node in samples:
		var s: Dictionary=samples[node]
		var f=visual.frame(s)
		_expect(not f.is_empty(),"missing frame "+node+" "+visual.last_error)
		if f.is_empty():
			continue
		var meta: Dictionary=f["metadata"]
		var bg: Variant=f["backgroundTexture"]
		var portraits: Array=f["portraitTextures"]
		if node.ends_with("337"):
			_expect(bg==null and portraits.is_empty() and meta["background"].is_empty(),node+" must not invent a hearth substitute")
			_expect(visual.stage_control(s)==null,node+" unexpectedly rendered")
			continue
		if meta["runtimeArt"]=="dream":
			_expect(meta["background"]["id"]=="atlas","dream source asset changed")
			_region(bg,Rect2(887,443.5,887,443.5),node+" dream")
		elif meta["runtimeArt"]=="guild":
			_region(bg,Rect2(887,0,887,443.5),node+" guild")
		elif meta["runtimeArt"]=="home":
			_expect(meta["background"]["id"]=="bg_home" and bg is ImageTexture and bg.get_size()==Vector2(1440,720),node+" actual home backdrop not used")
		if node=="dream1":
			_expect(meta["cue"]["galleryOnly"] and meta["cue"]["assetIds"]==["a_dream19","a_dreamfilm","a_horizon"] and not meta["cue"]["playbackImplemented"],"gallery-only CG/film must not appear/play")
			_expect(portraits.is_empty(),"dream1 no source portrait")
		elif node=="dream2":
			_expect(portraits.size()==1 and portraits[0] is ImageTexture and portraits[0].get_size()==Vector2(1254,1254),"lily must use original single portrait")
		else:
			_region(portraits[0],Rect2(0,0,443.5,443.5),node+" hero")
			if node=="guild":
				_expect(portraits.size()==2,"guild source cast has two actors")
				_region(portraits[1],Rect2(443.5,443.5,443.5,443.5),node+" clerk")
		var stage=visual.stage_control(s)
		_expect(stage is Control,"stage factory failed "+node)
		if stage!=null:
			_expect(stage.get_child_count()==portraits.size()+1,"stage only background and source portraits")
			_expect(stage.get_child(0) is TextureRect and stage.get_child(0).texture!=null,"native background texture not bound")
			stage.free()
	# Require a freshly pinned source and reject unsupported states and missing visuals.
	var out_of_scope: Dictionary=samples["guild"].duplicate(true)
	out_of_scope["node"]="journey"
	_expect(visual.frame(out_of_scope).is_empty(),"unknown G1 scene accepted")
	_expect(not visual.open_snapshot(file,"0".repeat(64),assets),"unverified snapshot accepted")
	_expect(visual.frame(samples["dream1"]).is_empty(),"stale cached frame leaked after bad snapshot")
	_expect(visual.open_snapshot(file,sha,empty_root),visual.last_error)
	_expect(visual.frame(samples["dream1"]).is_empty() and not visual.last_error.is_empty(),"missing source image silently substituted")
	if failures:
		print("FAIL G1 visual resources: ",failures);quit(1)
	else:
		print("PASS native G1 static visual slice: 6,567 metadata prefixes / 4,374 routes / 12 scenes; 7 source-texture stages, 5 unported procedural hearth scenes explicitly blank; native atlas/sprite regions, home/lily textures, actual texture bindings, unknown/missing source and gallery-only refusal; not UI screenshot, film/audio, effect or Windows QA.")
		quit(0)

