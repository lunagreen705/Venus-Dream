extends Control
## Internal native player launcher: bundled projected data only. The actual
## reviewed chapter/journey host owns gameplay, save and visual state. No
## author snapshot, external asset root, test fixture, RNG/state injection.
const Chapter=preload("res://ui/chapter1.tscn")
const Pins=preload("res://preview/player_data_pins.gd")
const SNAP="res://data/venus-player.json"
const MEDIA="res://data/player-media-manifest.json"
const BINDING="res://data/projection-manifest.json"
const STAGE_MEDIA="res://data/player-stage-media.json"
const INTRO=["fire337.01","bowl337.01","spoon337.01","dream1.01","dream2.01","past1.01","past2.01","past3.01","wake.01"]
const MARKER="PASS VENUS_NATIVE_G3_PLAYER_BOOT: actual intro/guild UI; exact bundled projected data and approved raw media decoded; no external snapshot or author data"
var host:Control

func _ready()->void:call_deferred("_run")
func _fail(reason:String)->void:
	printerr("FAIL VENUS_NATIVE_G3_PLAYER_BOOT: "+reason)
	get_tree().quit(1)
func _read(p:String)->Dictionary:
	var f=FileAccess.open(p,FileAccess.READ)
	if f==null:return {}
	var j=JSON.new()
	if j.parse(f.get_as_text())!=OK or not j.data is Dictionary:return {}
	return j.data
func _sha(bytes:PackedByteArray)->String:
	var c=HashingContext.new()
	if c.start(HashingContext.HASH_SHA256)!=OK or c.update(bytes)!=OK:return ""
	return c.finish().hex_encode()
func _gate()->bool:
	for pair in [[SNAP,Pins.SNAPSHOT_SHA256],[MEDIA,Pins.MEDIA_SHA256],[BINDING,Pins.BINDING_SHA256],[STAGE_MEDIA,Pins.STAGE_MEDIA_SHA256]]:
		if FileAccess.get_sha256(pair[0])!=pair[1]:return false
	var binding=_read(BINDING);var snapshot=_read(SNAP);var media=_read(MEDIA);var descriptor=_read(STAGE_MEDIA)
	if binding.get("format")!="venus-native-candidate-projection" or binding.get("allRuntimeAssetsVerified")!=true or binding.get("dataOnly")!=true:
		return false
	if binding.get("projectedSnapshotSha256")!=Pins.SNAPSHOT_SHA256 or binding.get("projectedMediaManifestSha256")!=Pins.MEDIA_SHA256:
		return false
	if binding.get("sourceSnapshotSha256")==Pins.SNAPSHOT_SHA256 or snapshot.has("author"):
		return false
	var p:Dictionary=snapshot.get("presentation",{})
	var stamp:Dictionary=p.get("playerProjection",{})
	if stamp.get("classification")!="internal-candidate-only" or p.get("mediaManifest")!=media or media.get("assets",[]).size()!=117:
		return false
	if descriptor.get("format")!="venus-g3-private-projected-media-bundle" or descriptor.get("schemaVersion")!=1 or descriptor.get("classification")!="internal-candidate-only":
		return false
	if descriptor.get("projectedSnapshotSha256")!=Pins.SNAPSHOT_SHA256 or descriptor.get("projectedMediaManifestSha256")!=Pins.MEDIA_SHA256 or descriptor.get("projectionManifestSha256")!=Pins.BINDING_SHA256:
		return false
	if descriptor.get("sourceSnapshotSha256")!=binding.get("sourceSnapshotSha256"):return false
	for proof in [binding,stamp,descriptor]:
		for flag in ["formalReleaseApproved","externalShareAllowed"]:
			if proof.get(flag)!=false:return false
	var by_id:Dictionary={}
	for record in media["assets"]:
		if not record.get("id") is String or by_id.has(record["id"]) or record.get("usage") not in ["runtime-existing","runtime-candidate"]:
			return false
		by_id[record["id"]]=record
	var observed:Array=[]
	# Actual exported pack must contain the raw source PNG bytes, not only
	# Godot imported textures. Compare decoded RGBA independently pinned by
	# Art's verified descriptor; the real journey adapter separately mounts
	# these on its actual validated state.
	for item in descriptor.get("assets",[]):
		var id:Variant=item.get("id")
		if not id is String or observed.has(id) or not by_id.has(id):return false
		if not id in Pins.MEDIA_IDS:return false
		var r:Dictionary=by_id[id]
		if r.get("usage")!="runtime-existing" or r.get("privatePlayerEligible")!=true or item.get("sourcePath")!=r["path"] or item.get("sha256")!=r["sha256"] or item.get("gitBlobSha1")!=r["gitBlobSha1"] or int(item.get("bytes",-1))!=int(r["bytes"]):
			return false
		var rel:String="data/media/"+id+".png.bin"
		if item.get("packagePath")!=rel:return false
		var bytes=FileAccess.get_file_as_bytes("res://"+rel)
		if bytes.size()!=int(item["bytes"]) or _sha(bytes)!=item["sha256"]:return false
		var image=Image.new()
		if image.load_png_from_buffer(bytes)!=OK or image.is_empty():return false
		image.convert(Image.FORMAT_RGBA8)
		if image.get_width()!=int(item["width"]) or image.get_height()!=int(item["height"]) or _sha(image.get_data())!=item["rgbaSha256"]:return false
		observed.append(id)
	observed.sort()
	var expected:Array=Pins.MEDIA_IDS.duplicate();expected.sort()
	return observed==expected and ProjectSettings.get_setting("application/config/use_custom_user_dir")==true and ProjectSettings.get_setting("application/config/custom_user_dir_name")==Pins.USER_DIR

func _run()->void:
	var args=OS.get_cmdline_user_args()
	var smoke=args.size()==1 and args[0]=="--smoke"
	if not args.is_empty() and not smoke:_fail("unsupported player argument");return
	if smoke and DisplayServer.get_name().to_lower()!="headless":_fail("smoke requires headless");return
	if not _gate():_fail("bundle identity or decoded approved media refused");return
	# Preserve the exact full-rect chapter/journey sibling layout verified
	# by the native desktop tests. Candidate status is the window/app title,
	# not an extra banner reducing the verified 1000x700 viewport.
	host=Chapter.instantiate();add_child(host);host.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	if not host.configure(SNAP,Pins.SNAPSHOT_SHA256):_fail("reviewed native host refused bundled projection");return
	# Actual integrated product host must accept the separately pinned raw
	# stage descriptor and propagate it into the real journey renderer.
	# Do not fall back to an original-source QA adapter or no-media host.
	if not host.has_method("configure_projected_media"):_fail("projected media host API absent");return
	if host.configure_projected_media(STAGE_MEDIA,Pins.STAGE_MEDIA_SHA256)!=true:_fail("projected media host refused descriptor");return
	if smoke:
		if not await _smoke():_fail("actual native prologue/guild controls differed");return
		print(MARKER);get_tree().quit(0)
func _smoke()->bool:
	await get_tree().process_frame
	if host.phase!="prologue" or host.body.text.is_empty():return false
	for id in INTRO:
		var b:Button=null
		for option in host.options.get_children():
			if option is Button and not option.disabled and option.get_meta("selector")=={"kind":"choice","choiceId":id}:b=option;break
		if b==null:return false
		b.pressed.emit();await get_tree().process_frame
	if host.phase!="chapter1" or host.state.get("node")!="guild" or host.options.get_child_count()!=7:return false
	for option in host.options.get_children():
		if option.disabled or option.text.is_empty():return false
	return host.entry_path==INTRO
