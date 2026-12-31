extends SceneTree
const Adapter = preload("res://runtime/media_manifest.gd")
var failures: int = 0

func _expect(ok: bool, context: String) -> void:
	if not ok:
		failures += 1
		push_error(context)

func _initialize() -> void:
	var args = OS.get_cmdline_user_args()
	if args.size() < 4:
		push_error("Usage: <manifest path> <expected SHA256> <asset root> <corrupt fixture root> [--allow-missing-film]")
		quit(2)
		return
	var file: String = args[0]
	var fingerprint: String = args[1]
	var assets: String = args[2]
	var corrupt: String = args[3]
	var allow_missing = args.has("--allow-missing-film")
	var a = Adapter.new()
	_expect(not a.open_contract(file,"0".repeat(64),assets,"internal-existing","manifest"),"unpinned contract accepted")
	_expect(not a.open_contract(file,fingerprint,assets,"formal-release","manifest"),"external/formal mode accepted")
	_expect(a.open_contract(file,fingerprint,assets,"internal-existing","manifest"),a.last_error)
	for id in ["atlas","sprites","lily","a_dream19","a_horizon","fx_room"]:
		_expect(not a.verify_id(id).is_empty(),"existing source: "+id+" "+a.last_error)
	for id in ["bg_mine","bg_canal","fx_mine","fx_canal","p057","../atlas","unlisted_asset"]:
		_expect(a.verify_id(id).is_empty(),"internal-existing accepted disallowed media "+id)
	_expect(a.open_contract(file,fingerprint,assets,"internal-candidate","manifest"),a.last_error)
	for id in ["bg_mine","bg_canal","fx_mine","fx_canal"]:
		_expect(not a.verify_id(id).is_empty(),"pinned A1 internal QA: "+id+" "+a.last_error)
	_expect(a.verify_id("p057").is_empty(),"candidate mode exposed author-only asset")
	var media_file: Dictionary = a.verify_id("a_dreamfilm")
	var partial: bool = false
	if allow_missing and not FileAccess.file_exists(assets.path_join("Assets/Video/a_dreamfilm.mp4")):
		partial = true
		_expect(media_file.is_empty(),"missing declared-only film appeared verified")
	else:
		_expect(not media_file.is_empty(),"strict film verification failed: "+a.last_error)
	# A same-size corrupt fixture is not a substitute for a source asset.
	_expect(a.open_contract(file,fingerprint,corrupt,"internal-candidate","manifest"),a.last_error)
	_expect(a.verify_id("fx_tap").is_empty(),"corrupt bytes accepted")
	_expect(a.last_error.contains("hash mismatch"),"corrupt fixture did not exercise a hash check: "+a.last_error)
	# Structural mutation probes against a copy of the *actual* manifest.
	var doc: Variant = JSON.parse_string(FileAccess.get_file_as_string(file))
	_expect(doc is Dictionary,"probe manifest not parsed")
	if doc is Dictionary:
		var copy: Dictionary = doc.duplicate(true)
		copy["assets"][0]["path"] = "../outside.png"
		_expect(not a._configure_document(copy,assets,"internal-candidate"),"path traversal accepted")
		copy = doc.duplicate(true)
		for item in copy["assets"]:
			if item["id"] == "bg_mine":
				item["privatePlayerEligible"] = true
		_expect(not a._configure_document(copy,assets,"internal-candidate"),"candidate automatically promoted")
		copy = doc.duplicate(true)
		copy["assets"].append(copy["assets"][0])
		_expect(not a._configure_document(copy,assets,"internal-candidate"),"duplicate ID accepted")
	if failures:
		print("FAIL G1 media contract: ",failures)
		quit(1)
	else:
		print("PARTIAL G1 media loader: 6 existing + 4 exact A1 + refusal cases; local historical film absent, no release/playback." if partial else "PASS G1 media loader: 6 existing + 4 exact A1 + actual historical film + refusal cases; no release/playback.")
		quit(0)

