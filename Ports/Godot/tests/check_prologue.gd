extends SceneTree

const EngineReader = preload("res://runtime/prologue.gd")
var engine = EngineReader.new()
var nodes: Array = []
var seen: Dictionary = {}
var scenes: Dictionary = {}
var choices: Dictionary = {}
var leaves: int = 0
var depth_max: int = 0
var failed: String = ""

func _initialize() -> void:
	call_deferred("_run")

func _require(ok: bool, message: String) -> bool:
	if not ok and failed.is_empty():
		failed = message
	return ok

func _run() -> void:
	var args = OS.get_cmdline_user_args()
	var files: Dictionary = {}
	var i = 0
	while i+1 < args.size():
		files[args[i]] = args[i+1]
		i += 2
	if i != args.size() or not files.has("--snapshot") or not files.has("--fixture"):
		printerr("Required: --snapshot FILE --fixture FILE")
		quit(1)
		return
	var fixture_stream = FileAccess.open(files["--fixture"],FileAccess.READ)
	if fixture_stream == null:
		printerr("Missing fixture")
		quit(1)
		return
	var parser = JSON.new()
	if parser.parse(fixture_stream.get_as_text()) != OK or not parser.data is Dictionary:
		printerr("Malformed fixture")
		quit(1)
		return
	var fixture: Dictionary = parser.data
	if not _require(fixture.get("format")=="venus-parity-prologue" and fixture.get("schemaVersion")==2,"Bad fixture version"):
		_finish()
		return
	if not _require(engine.load_snapshot(files["--snapshot"],fixture["source"]["snapshotSha256"]),engine.last_error):
		_finish()
		return
	nodes = fixture["nodes"]
	var initial = engine.start_run()
	var before = JSON.stringify(initial)
	if not _require(engine.advance(initial,"impossible.choice").is_empty() and not engine.last_error.is_empty(),"Accepted illegal choice") or not _require(JSON.stringify(initial)==before,"Illegal choice mutated state"):
		_finish()
		return
	if not _require(_walk(int(fixture["rootIndex"]),initial,0,""),failed):
		_finish()
		return
	_require(leaves==4374 and seen.size()==6567 and seen.size()==nodes.size(),"Wrong path / prefix count")
	_require(scenes.size()==12 and choices.size()==26 and depth_max==9,"Wrong scene/choice/depth count")
	_require(leaves==int(fixture["coverage"]["paths"]) and seen.size()==int(fixture["coverage"]["nodes"]),"Fixture coverage mismatch")
	var bad_reader = EngineReader.new()
	_require(not bad_reader.load_snapshot(files["--snapshot"],"0".repeat(64)) and not bad_reader.last_error.is_empty(),"Fingerprint check accepted wrong hash")
	var invalid = initial.duplicate(true)
	invalid["node"] = "p2.unsupported"
	_require(engine.view(invalid).is_empty() and not engine.last_error.is_empty(),"Accepted state outside G1")
	_finish()

func _walk(index: int, state: Dictionary, depth: int, route: String) -> bool:
	if not _require(index>=0 and index<nodes.size() and not seen.has(index),"Non-tree fixture index at "+route):
		return false
	seen[index] = true
	depth_max = maxi(depth_max, depth)
	var item: Dictionary = nodes[index]
	if not _require(int(item["index"]) == index,"Wrong node identity at "+route):
		return false
	var expected = engine.projection(item["state"])
	if not _require(not expected.is_empty() and JSON.stringify(expected)==JSON.stringify(state),"State differs at "+route):
		return false
	scenes[state["node"]] = true
	var view = engine.view(state)
	if not _require(not view.is_empty() and engine.last_error.is_empty(),"Native view failed at "+route+" / "+engine.last_error):
		return false
	var visible_hashes={"titleSha256":view["title"].sha256_text(),"speakerSha256":view["speaker"].sha256_text(),
		"textSha256":view["text"].sha256_text(),"actorIds":view["actorIds"]}
	if not _require(JSON.stringify(visible_hashes)==JSON.stringify(item["view"]),"Visible text/cast differs at "+route):
		return false
	var edges: Array = item["edges"]
	var visible: Array = view["choices"]
	if state["node"]=="guild":
		if not _require(edges.is_empty() and visible.is_empty() and view["atBoundary"],"Unsupported continuation at guild"):
			return false
		if not _require(engine.advance(state,"guild.01").is_empty() and not engine.last_error.is_empty(),"Accepted guild continuation"):
			return false
		leaves += 1
		return true
	if not _require(visible.size()==edges.size() and not visible.is_empty() and not view["atBoundary"],"Visible choice count differs at "+route):
		return false
	var before = JSON.stringify(state)
	for i in range(edges.size()):
		var edge: Dictionary = edges[i]
		var id: String = edge["choiceId"]
		if not _require(visible[i]["choiceId"]==id and visible[i]["text"].sha256_text()==edge["textSha256"] and int(edge["rngCalls"])==0,"Choice order, label hash or RNG differs at "+route):
			return false
		choices[id] = true
		var next = engine.advance(state,id)
		if not _require(not next.is_empty() and engine.last_error.is_empty(),"Native choice failed at "+route+" / "+engine.last_error):
			return false
		if not _require(before==JSON.stringify(state),"Native transition mutated input at "+route):
			return false
		if not _walk(int(edge["to"]),next,depth+1,route+"/"+id):
			return false
	return true

func _finish() -> void:
	if not failed.is_empty():
		printerr("FAIL G1 native prologue: "+failed)
		quit(1)
	else:
		print("PASS G1 native Godot: ",leaves," terminal paths, ",seen.size()," prefix states, ",choices.size()," choice IDs; independent source transitions, ordered choices, text hashes/cast, illegal choice and fingerprint checks")
		quit(0)
