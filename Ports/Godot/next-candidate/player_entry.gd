extends Control
## Next default-only development scope. Actual approved runtime UI owns all
## gameplay and original controls. Only exact bundled sanitized data/assets;
## no optional technical picker/replay mode, author path, film, or data seed.
const Chapter=preload("res://ui/chapter1.tscn")
const Pins=preload("res://preview/player_data_pins.gd")
const SNAP="res://data/venus-player.json"
const MODE="res://data/player-mode-contract.json"
const G3="res://data/player-stage-media.json"
const G1G2="res://data/chapter-stage-media.json"
const AUDIO="res://data/player-audio.json"
const INTRO=["fire337.01","bowl337.01","spoon337.01","dream1.01","dream2.01","past1.01","past2.01","past3.01","wake.01"]
const MARKER="PASS VENUS_NEXT_DEFAULT_DEVELOPMENT_BOOT: real intro/guild, bundled chapter/journey/audio and state-neutral actual mute control, raw PNG/SVG/WAV/MP3 and embedded PCM identities; Dummy/no delivery"
var host:Control
func _ready()->void:call_deferred("_run")
func _fail(reason:String)->void:
	printerr("FAIL VENUS_NEXT_DEFAULT_DEVELOPMENT_BOOT: "+reason)
	get_tree().quit(1)
func _sha(raw:PackedByteArray)->String:
	var c=HashingContext.new()
	if c.start(HashingContext.HASH_SHA256)!=OK or c.update(raw)!=OK:return ""
	return c.finish().hex_encode()
func _read(p:String)->Dictionary:
	var f=FileAccess.open(p,FileAccess.READ)
	if f==null:return {}
	var j=JSON.new()
	if j.parse(f.get_as_text())!=OK or not j.data is Dictionary:return {}
	return j.data
func _raw_gate()->bool:
	for rel in Pins.RAW:
		var row:Dictionary=Pins.RAW[rel]
		var raw=FileAccess.get_file_as_bytes("res://"+rel)
		if raw.size()!=int(row["bytes"]) or _sha(raw)!=row["sha256"]:return false
		if row["decoder"] in ["png","svg"]:
			var img=Image.new()
			var err=img.load_png_from_buffer(raw) if row["decoder"]=="png" else img.load_svg_from_buffer(raw)
			if err!=OK or img.is_empty():return false
			img.convert(Image.FORMAT_RGBA8)
			if img.get_width()!=int(row["width"]) or img.get_height()!=int(row["height"]) or _sha(img.get_data())!=row["rgbaSha256"]:return false
		elif row["decoder"]=="wav":
			var wav=AudioStreamWAV.load_from_buffer(raw)
			var sig:Dictionary=row["signature"]
			if wav==null or wav.stereo or wav.format!=AudioStreamWAV.FORMAT_16_BITS or wav.mix_rate!=int(sig["sampleRate"]) or wav.data.size()!=2*int(sig["samples"]) or _sha(wav.data)!=sig["pcmSha256"]:return false
		elif row["decoder"]=="mp3":
			var mp3=AudioStreamMP3.load_from_buffer(raw)
			if mp3==null or not is_equal_approx(mp3.get_length(),float(row["signature"]["seconds"])):return false
		else:
			return false
	return Pins.RAW.size()==63
func _gate()->bool:
	for rel in Pins.DATA:
		if FileAccess.get_sha256("res://"+rel)!=Pins.DATA[rel]:return false
	var book=_read(SNAP);var mode=_read(MODE)
	if mode.get("format")!="venus-next-default-player-mode-contract" or mode.get("schemaVersion")!=1 or mode.get("phase")!=Pins.PHASE or mode.get("modeId")!="default" or mode.get("optionalModesShipping")!=false:return false
	if mode.get("capabilityDigest")!=Pins.CAPABILITY_SHA256 or mode.get("projectedSnapshotSha256")!=Pins.DATA["data/venus-player.json"] or mode.get("saveNamespace")!=Pins.USER_DIR:return false
	if mode.get("g3SaveFormat")!="venus-godot-g3-save" or mode.get("g3ReplayVersion")!="g3-recorded-rng-v1" or mode.get("filmPlaybackImplemented")!=false:return false
	if mode.get("legacyWarriorOrdinaryDrill")!=true or mode.get("newTrainingExtensionsShipping")!=false:return false
	if book.has("author") or not book.get("presentation",{}).get("playerProjection") is Dictionary:return false
	var stamp:Dictionary=book["presentation"]["playerProjection"]
	if stamp.get("classification")!="internal-candidate-only" or stamp.get("projectionRevision")!="road-variant3-v1":return false
	if ProjectSettings.get_setting("application/config/use_custom_user_dir")!=true or ProjectSettings.get_setting("application/config/custom_user_dir_name")!=Pins.USER_DIR:return false
	if not _raw_gate():return false
	var bank:Dictionary=book["presentation"].get("choices",{})
	if bank.size()!=3:return false
	for id in Pins.EMBEDDED:
		var parts:String=id
		var pair=parts.split(":")
		if pair.size()!=2 or not bank.has(pair[0]):return false
		var i=pair[1].to_int()
		if i<0 or i>=bank[pair[0]].size():return false
		var raw=Marshalls.base64_to_raw(bank[pair[0]][i])
		var sig=Pins.EMBEDDED[id]
		if raw.size()!=2*int(sig["samples"]) or _sha(raw)!=sig["pcmSha256"]:return false
	return Pins.EMBEDDED.size()==6
func _run()->void:
	var a=OS.get_cmdline_user_args()
	var smoke=a.size()==1 and a[0]=="--smoke-next-default"
	if not a.is_empty() and not smoke:_fail("unsupported player argument");return
	if smoke and (DisplayServer.get_name().to_lower()!="headless" or AudioServer.get_driver_name()!="Dummy"):
		_fail("development smoke requires headless Dummy");return
	if not _gate():_fail("bundle, mode or approved original media identity refused");return
	host=Chapter.instantiate();add_child(host);host.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	if not host.configure(SNAP,Pins.DATA["data/venus-player.json"]):_fail("actual host refused sanitized player");return
	for pair in [["configure_projected_media",G3],["configure_projected_chapter_stage",G1G2],["configure_projected_audio",AUDIO]]:
		if not host.has_method(pair[0]) or host.call(pair[0],pair[1],Pins.DATA[pair[1].trim_prefix("res://")])!=true:
			_fail("actual integrated original stage or audio refused");return
	if smoke:
		if not await _smoke():_fail("actual default native intro/guild or configured media differed");return
		print(MARKER);get_tree().quit(0)
func _smoke()->bool:
	await get_tree().process_frame
	if host.phase!="prologue" or host.body.text.is_empty() or not host.audio_session.configured:return false
	if not is_instance_valid(host.chapter_projected_stage) or host.chapter_projected_stage.snapshot_sha256!=Pins.DATA["data/venus-player.json"]:return false
	# Actual configured production control, not a direct mixer test. Isolated
	# Dummy prefs/state only; preserve original gameplay state on both clicks.
	if not is_instance_valid(host.audio_controls) or not is_instance_valid(host.audio_controls.master) or host.audio_controls.master.disabled:return false
	var before:Dictionary=host.state.duplicate(true)
	var muted:bool=host.audio_session.preferences()["muted"]
	host.audio_controls.master.pressed.emit();await get_tree().process_frame
	if host.audio_session.preferences()["muted"]==muted or host.state!=before:return false
	host.audio_controls.master.pressed.emit();await get_tree().process_frame
	if host.audio_session.preferences()["muted"]!=muted or host.state!=before:return false
	for id in INTRO:
		var btn:Button=null
		for option in host.options.get_children():
			if option is Button and not option.disabled and option.get_meta("selector")=={"kind":"choice","choiceId":id}:btn=option;break
		if btn==null:return false
		btn.pressed.emit();await get_tree().process_frame
	if host.phase!="chapter1" or host.state.get("node")!="guild" or host.options.get_child_count()!=7 or not host.audio_session.configured:return false
	for option in host.options.get_children():
		if not option is Button or option.disabled:return false
	return true
