extends SceneTree
const EngineReader=preload("res://runtime/prologue.gd")
const Host=preload("res://runtime/g1_stage_host.gd")
const ORDER=["fire337","bowl337","spoon337","dream1","dream2","past1","past2","past3","wake","guild","cloth337","salt337"]
var engine=EngineReader.new()
var host=Host.new()
var samples: Dictionary={}
var failures: int=0
var prefix_count: int=0
var path_count: int=0

func _expect(value: bool, message: String) -> void:
	if not value:
		failures+=1
		push_error(message)

func _walk(state: Dictionary, depth: int) -> void:
	if failures or depth>12:
		return
	prefix_count+=1
	var node: String=state["node"]
	if not samples.has(node):
		samples[node]=state.duplicate(true)
	if node=="guild":
		path_count+=1
		return
	for choice in engine.visible_choices(state):
		var next=engine.advance(state,choice["choiceId"])
		if next.is_empty():
			_expect(false,"G1 source traversal failed: "+engine.last_error)
			return
		_walk(next,depth+1)

func _cleared(message: String) -> void:
	_expect(host.get_child_count()==0 and host.stage_status().is_empty(),message)

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=12:
		push_error("Usage: <snapshot> <snapshot SHA> <older snapshot> <older SHA> <asset root> <stage package dir> <package SHA> <game SHA> <bad fixture dir> <extra file dir> <linked fixture dir> <empty asset root>")
		quit(2)
		return
	var snapshot: String=args[0]
	var snapshot_sha: String=args[1]
	var old_snapshot: String=args[2]
	var old_sha: String=args[3]
	var assets: String=args[4]
	var package_dir: String=args[5]
	var package_sha: String=args[6]
	var game_sha: String=args[7]
	var tampered: String=args[8]
	var extra: String=args[9]
	var linked: String=args[10]
	var empty_assets: String=args[11]
	# Actual mounted native Controls in a tree, independent of the game UI.
	var outer=Control.new()
	root.add_child(outer)
	outer.size=Vector2(1000,450)
	var title=Label.new()
	title.text="title owned by the caller"
	outer.add_child(title)
	var body=Label.new()
	body.text="body owned by the caller"
	outer.add_child(body)
	outer.add_child(host)
	host.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_expect(engine.load_snapshot(snapshot,snapshot_sha),engine.last_error)
	_expect(host.open_sources(snapshot,snapshot_sha,assets,package_dir,package_sha,game_sha),host.last_error)
	if not failures:
		_walk(engine.start_run(),0)
	_expect(prefix_count==6567 and path_count==4374 and samples.size()==12,"G1 path coverage changed")
	if failures:
		quit(1);return
	var previous: Control=null
	var static_count=0
	var hearth_count=0
	for node in ORDER:
		var state: Dictionary=samples[node]
		var before=JSON.stringify(state)
		_expect(host.show_state(state),"failed to mount "+node+": "+host.last_error)
		_expect(host.get_child_count()==1,"exactly one mounted source stage at "+node)
		_expect(JSON.stringify(state)==before,"stage host changed game state")
		_expect(previous==null or not is_instance_valid(previous) or previous.get_parent()==null,"prior frame remains mounted at "+node)
		if host.get_child_count()!=1:
			continue
		var stage: Control=host.get_child(0)
		previous=stage
		_expect(stage.is_inside_tree() and stage.get_parent()==host,"source stage not in native scene tree")
		var status: Dictionary=host.stage_status()
		_expect(status.get("node")==node and status.get("staticOnly")==true,"incorrect host stage status")
		if node.ends_with("337"):
			hearth_count+=1
			_expect(status.get("renderer")=="source-hearth-svg" and status.get("procedure")=="hearth337" and status.get("assetIds")==[],"hearth original vector not selected")
			_expect(stage.get_child_count()==1 and stage.get_child(0) is TextureRect and stage.get_child(0).texture.get_size()==Vector2(800,420),"original hearth texture not bound")
		else:
			static_count+=1
			_expect(status.get("renderer")=="original-static-textures","original static source not selected")
			var actor_ids: Array=engine.view(state)["actorIds"]
			_expect(status.get("actorIds")==actor_ids and stage.get_child_count()==actor_ids.size()+1,"original role mapping")
			var allowed=["atlas","sprites","bg_home","lily"]
			for id in status.get("assetIds",[]):
				_expect(allowed.has(id),"unknown, candidate or author-only source shown")
			for child in stage.get_children():
				_expect(child is TextureRect and child.texture!=null,"native source resource absent")
			var bg: Texture2D=stage.get_child(0).texture
			if node=="guild":
				_expect(bg is AtlasTexture and bg.region.is_equal_approx(Rect2(887,0,887,443.5)),"guild original atlas region")
			elif node=="dream1" or node=="dream2":
				_expect(bg is AtlasTexture and bg.region.is_equal_approx(Rect2(887,443.5,887,443.5)),"dream original atlas region")
			else:
				_expect(bg.get_size()==Vector2(1440,720),"actual home background")
		_expect(title.text=="title owned by the caller" and body.text=="body owned by the caller","host changed external UI text")
	_expect(static_count==7 and hearth_count==5,"12 renderer selections")
	if failures:
		print("FAIL stage mounting: ",failures);quit(1);return
	var unknown: Dictionary=samples["guild"].duplicate(true)
	unknown["node"]="journey"
	_expect(not host.show_state(unknown),"out-of-scope stage was shown")
	_cleared("unknown state did not clear prior frame")
	_expect(host.show_state(samples["guild"]),host.last_error)
	_expect(not host.open_sources(snapshot,snapshot_sha,assets,package_dir,"0".repeat(64),game_sha),"wrong stage package digest accepted")
	_cleared("failed pin did not clear prior frame")
	_expect(not host.sources_ready() and not host.show_state(samples["guild"]),"stale sources after invalid pin")
	_expect(not host.open_sources(old_snapshot,old_sha,assets,package_dir,package_sha,game_sha),"older source snapshot accepted by unrelated package")
	_cleared("old snapshot did not stay blank")
	_expect(not host.open_sources(snapshot,snapshot_sha,assets,package_dir,package_sha,"0".repeat(64)),"unrelated game SHA accepted")
	_expect(not host.open_sources(snapshot,snapshot_sha,assets,tampered,package_sha,game_sha),"altered same-size hearth file accepted")
	_cleared("bad fixture did not stay blank")
	_expect(not host.open_sources(snapshot,snapshot_sha,assets,extra,package_sha,game_sha),"extra author-like file in artifact accepted")
	_expect(not host.open_sources(snapshot,snapshot_sha,assets,linked,package_sha,game_sha),"linked fixture accepted")
	_expect(host.open_sources(snapshot,snapshot_sha,empty_assets,package_dir,package_sha,game_sha),host.last_error)
	_expect(host.show_state(samples["fire337"]),"source procedural vector needs no copied Assets")
	_expect(not host.show_state(samples["dream1"]),"missing source image given a fallback")
	_cleared("missing source left stale hearth frame")
	_expect(host.open_sources(snapshot,snapshot_sha,assets,package_dir,package_sha,game_sha),host.last_error)
	_expect(host.show_state(samples["dream2"]),host.last_error)
	host.clear_stage()
	_cleared("explicit host clear failed")
	_expect(title.text=="title owned by the caller" and body.text=="body owned by the caller","external UI text affected")
	if failures:
		print("FAIL stage host: ",failures);quit(1)
	else:
		print("PASS native G1 stage host: 12 distinct mounted scenes (7 original static, 5 source SVG), 6,567 source prefixes / 4,374 paths, original role/atlas mapping, stale stage removed on unknown/missing/old source, broken digest, extra author-like and linked package files rejected; text outside. No CSS/audio/film/window QA.")
		quit(0)

