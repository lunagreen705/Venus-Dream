extends Control
## Separate player-only preview host. No external snapshot option, no media
## loaders, no save/migration, no test fixture bundled. Actual G2b UI remains
## unchanged and must be hash-verified by the staging command.
const Chapter=preload("res://ui/chapter1.tscn")
const Pins=preload("res://preview/projected_data_pins.gd")
const SNAPSHOT="res://data/venus-player.json"
const MEDIA="res://data/player-media-manifest.json"
const BINDING="res://data/projection-manifest.json"
const SMOKE_PATH=["fire337.01","bowl337.01","spoon337.01","dream1.01","dream2.01","past1.01","past2.01","past3.01","wake.01"]
const SMOKE_MARKER="PASS VENUS_NATIVE_G2B_TEXT_PREVIEW_SMOKE: 9 real UI choices; guild 7 career options; bundled projected SHA verified; no save or media execution"
var banner: Label
var host: Control

func _ready()->void:
	call_deferred("_run")

func fail(reason:String)->void:
	printerr("FAIL VENUS_NATIVE_G2B_TEXT_PREVIEW_SMOKE: "+reason)
	get_tree().quit(1)

func _read(file_path:String)->Dictionary:
	var f=FileAccess.open(file_path,FileAccess.READ)
	if f==null:return {}
	var parser=JSON.new()
	if parser.parse(f.get_as_text())!=OK or not parser.data is Dictionary:return {}
	return parser.data

func _check_bundle()->bool:
	if FileAccess.get_sha256(SNAPSHOT)!=Pins.SNAPSHOT_SHA256 or FileAccess.get_sha256(MEDIA)!=Pins.MEDIA_SHA256 or FileAccess.get_sha256(BINDING)!=Pins.BINDING_SHA256:
		return false
	var binding=_read(BINDING)
	var data=_read(SNAPSHOT)
	var media=_read(MEDIA)
	if binding.get("format")!="venus-native-candidate-projection" or binding.get("proofMode")!="source-bytes-verified" or binding.get("allRuntimeAssetsVerified")!=true or binding.get("dataOnly")!=true:
		return false
	if binding.get("projectedSnapshotSha256")!=Pins.SNAPSHOT_SHA256 or binding.get("projectedMediaManifestSha256")!=Pins.MEDIA_SHA256 or binding.get("sourceSnapshotSha256")==Pins.SNAPSHOT_SHA256:
		return false
	for key in ["nativeExportApproved","formalReleaseApproved","externalShareAllowed","stageHostEquivalent"]:
		if binding.get(key)!=false:return false
	var presentation:Dictionary=data.get("presentation",{})
	var meta:Dictionary=presentation.get("playerProjection",{})
	if meta.get("classification")!="internal-candidate-only" or meta.get("projectedMediaManifestSha256")!=Pins.MEDIA_SHA256 or meta.get("sourceSnapshotSha256")!=binding.get("sourceSnapshotSha256"):
		return false
	if data.has("author") or presentation.get("mediaManifest")!=media or media.get("assets",[]).size()!=117:
		return false
	for asset in media["assets"]:
		if asset.get("usage") not in ["runtime-existing","runtime-candidate"]:return false
	return ProjectSettings.get_setting("application/config/use_custom_user_dir")==true and ProjectSettings.get_setting("application/config/custom_user_dir_name")==Pins.USER_DIR

func _run()->void:
	var args=OS.get_cmdline_user_args()
	var smoke=args.size()==1 and args[0]=="--smoke"
	# In particular do not allow old development --snapshot/--sha256 options.
	if not args.is_empty() and not smoke:fail("unsupported player argument");return
	if smoke and DisplayServer.get_name().to_lower()!="headless":
		fail("smoke requires headless mode");return
	if not _check_bundle():
		fail("bundled data or preview identity rejected");return
	var col=VBoxContainer.new()
	col.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(col)
	banner=Label.new()
	banner.text="維納斯之夢｜私人 G2b 文字預覽：無圖像／聲音、存檔、未驗收戰鬥及旅途，非正式版。"
	banner.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	col.add_child(banner)
	host=Chapter.instantiate()
	host.size_flags_vertical=Control.SIZE_EXPAND_FILL
	col.add_child(host)
	if not host.configure(SNAPSHOT,Pins.SNAPSHOT_SHA256):
		fail("G2b host refused the pinned projection");return
	if smoke:
		var result=await _smoke()
		if not result:fail("actual preview UI route or guild boundary differed");return
		print(SMOKE_MARKER)
		get_tree().quit(0)

func _smoke()->bool:
	await get_tree().process_frame
	if host.phase!="prologue" or host.state.is_empty() or host.body.text.is_empty():return false
	for id in SMOKE_PATH:
		var selected:Button=null
		for button in host.options.get_children():
			if button is Button and button.get_meta("selector")=={"kind":"choice","choiceId":id} and not button.disabled:
				selected=button;break
		if selected==null:return false
		selected.pressed.emit()
		await get_tree().process_frame
	if host.phase!="chapter1" or host.state.get("node")!="guild" or host.options.get_child_count()!=7 or host.entry_path!=SMOKE_PATH:return false
	var seventh=false
	for button in host.options.get_children():
		if button.disabled or button.text.is_empty():return false
		if button.get_meta("selector")=={"kind":"choice","choiceId":"guild.variant7"}:seventh=true
	return seventh and host.locations.get_child_count()==0 and host.inventory_button.disabled
