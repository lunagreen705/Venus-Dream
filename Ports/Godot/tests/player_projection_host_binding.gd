extends RefCounted
## Shared test-only input resolver. The original JS fixture is never rewritten.
## Source mode uses the existing oracle's source hash. Projected mode requires
## both source bytes and a distinct reviewed runtime-pinned equivalence proof.

static func _read(file_path: String) -> Dictionary:
	var f=FileAccess.open(file_path,FileAccess.READ)
	if f==null:return {}
	var parser=JSON.new()
	if parser.parse(f.get_as_text())!=OK or not parser.data is Dictionary:return {}
	return parser.data

static func snapshot_hash(args: PackedStringArray,source_sha: String) -> String:
	if args.size()==2:
		return source_sha if FileAccess.get_sha256(args[0])==source_sha else ""
	if args.size()!=6 or FileAccess.get_sha256(args[2])!=source_sha:return ""
	# Additional positional arguments: original source path, projection manifest,
	# exact core equivalence evidence path, and its independent SHA-256.
	if FileAccess.get_sha256(args[4])!=args[5] or args[5].length()!=64:return ""
	var chain=_read(args[3])
	var proof=_read(args[4])
	if chain.get("format")!="venus-native-candidate-projection" or proof.get("format")!="venus-native-projection-equivalence" or proof.get("status")!="PASS":
		return ""
	if chain.get("sourceSnapshotSha256")!=source_sha or not chain.get("allRuntimeAssetsVerified",false) or chain.get("proofMode")!="source-bytes-verified":return ""
	if proof.get("projectionManifestSha256")!=FileAccess.get_sha256(args[3]) or proof.get("verifiedRuntimeMedia")!=117:return ""
	for key in ["sourceGameSha256","sourceSnapshotSha256","sourceMediaManifestSha256","projectedSnapshotSha256","projectedMediaManifestSha256"]:
		if proof.get(key)!=chain.get(key):return ""
	var projected_sha: String=chain.get("projectedSnapshotSha256","")
	if projected_sha.length()!=64 or projected_sha==source_sha or FileAccess.get_sha256(args[0])!=projected_sha:return ""
	for flags in ["formalReleaseApproved","externalShareAllowed","nativeExportApproved"]:
		if chain.get(flags)!=false or proof.get(flags)!=false:return ""
	if chain.get("stageHostEquivalent")!=false or proof.get("stageHostMounted")!=false:return ""
	var pins: Dictionary=proof.get("nativeRuntimeSha256",{})
	var exact_paths=["runtime/prologue.gd","runtime/chapter1/engine.gd","runtime/chapter1/state.gd","runtime/chapter1/registration.gd","runtime/chapter1/city_schedule.gd","runtime/chapter1/events.gd","runtime/chapter1/economy.gd","runtime/chapter1/combat.gd","runtime/media_manifest.gd"]
	if pins.size()!=exact_paths.size():return ""
	for rel in exact_paths:
		if not pins.has(rel) or FileAccess.get_sha256("res://"+rel)!=pins[rel]:return ""
	if FileAccess.get_sha256("res://tests/check_player_projection.gd")!=proof.get("equivalenceTestSha256"):return ""
	var projected=_read(args[0])
	var meta: Dictionary=projected.get("presentation",{}).get("playerProjection",{})
	if meta.get("classification")!="internal-candidate-only" or meta.get("sourceSnapshotSha256")!=source_sha:return ""
	for flags in ["formalReleaseApproved","externalShareAllowed","nativeExportApproved"]:
		if meta.get(flags)!=false:return ""
	return projected_sha
