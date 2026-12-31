extends Node
## One shared projected-only audio owner. Source stage/cue metadata, not
## native image name guessing. No replay side effects, film or author fallback.
signal changed
const Original=preload("res://runtime/projected_original_audio.gd")
const PREF_PATH="user://original-audio-preferences-v1.json"
const PREF_FORMAT="venus-native-original-audio-preferences"
const VOICES=["page","wood","hide","soft","off"]
const SOURCE_SITES=["home","gate","town","bridge","library","yard","market","mine","canal"]
var controller:Node
var configured:bool=false
var _live_valid:bool=false
var _owner_id:int=0
var _identity:String=""
var _cue_key:String=""
var _cue_suppressed_film:bool=false
var _blocked_film:bool=false
var _prefs:Dictionary={}
var prefs_issue:String=""
var last_error:String=""
var effect_activations:int=0
var physical_activations:int=0
var unsupported_activations:int=0
var scene_syncs:int=0
var restore_syncs:int=0
var owner_switches:int=0
var last_category:String=""

func _ready()->void:
	controller=Original.new();add_child(controller);_prefs=_defaults()
func _defaults()->Dictionary:
	return {"format":PREF_FORMAT,"schemaVersion":1,"muted":false,"quiet":false,"fx":68,"choice":72,"ambience":32,"voice":"page"}
func _valid_prefs(d:Variant)->bool:
	if not d is Dictionary or d.size()!=8 or not d.get("format") is String or d["format"]!=PREF_FORMAT or not (d.get("schemaVersion") is int or d.get("schemaVersion") is float) or d["schemaVersion"]!=1 or not d.get("muted") is bool or not d.get("quiet") is bool or not d.get("voice") is String or not d["voice"] in VOICES:return false
	for key in ["fx","choice","ambience"]:
		var v:Variant=d.get(key)
		if not (v is int or v is float) or not is_finite(float(v)) or float(v)!=floor(float(v)) or v<0 or v>100:return false
	return true
func _read_prefs()->Dictionary:
	var f=FileAccess.open(PREF_PATH,FileAccess.READ)
	if f==null:return {}
	if f.get_length()<1 or f.get_length()>4096:f.close();return {}
	var raw=f.get_as_text();f.close();var parser=JSON.new()
	if parser.parse(raw)!=OK:return {}
	var d:Variant=parser.data
	if not _valid_prefs(d):return {}
	for key in ["fx","choice","ambience","schemaVersion"]:d[key]=int(d[key])
	return d
func _load_prefs()->void:
	_prefs=_defaults();prefs_issue=""
	if FileAccess.file_exists(PREF_PATH):
		var prior=_read_prefs()
		if prior.is_empty():prefs_issue="原聲設定檔無法讀取，保留原檔並使用預設。"
		else:_prefs=prior
func _store_prefs()->bool:
	prefs_issue=""
	if not _valid_prefs(_prefs):prefs_issue="原聲設定無法驗證。";return false
	var existed=FileAccess.file_exists(PREF_PATH);var before=""
	if existed:
		before=FileAccess.get_sha256(PREF_PATH)
		if before.is_empty() or _read_prefs().is_empty():
			prefs_issue="舊設定檔無法驗證，保留原檔；本次設定仍生效。";return false
	var tmp=PREF_PATH+".new-"+str(OS.get_process_id())+"-"+str(Time.get_ticks_usec())
	if FileAccess.file_exists(tmp):prefs_issue="設定暫存衝突。";return false
	var f=FileAccess.open(tmp,FileAccess.WRITE)
	if f==null:prefs_issue="目前設定無法保留。";return false
	f.store_string(JSON.stringify(_prefs));f.flush();var ok=f.get_error()==OK;f.close()
	if not ok or (existed and FileAccess.get_sha256(PREF_PATH)!=before) or (not existed and FileAccess.file_exists(PREF_PATH)) or DirAccess.rename_absolute(ProjectSettings.globalize_path(tmp),ProjectSettings.globalize_path(PREF_PATH))!=OK:
		DirAccess.remove_absolute(ProjectSettings.globalize_path(tmp));prefs_issue="目前設定無法保留。";return false
	return true
func preferences()->Dictionary:return _prefs.duplicate(true)
func configure(snapshot:String,pin:String,descriptor:String,descriptor_pin:String)->bool:
	reset()
	if controller==null or not controller.open_projected(snapshot,pin,descriptor,descriptor_pin):
		last_error=controller.last_error if controller!=null else "原聲控制尚未初始化。";changed.emit();return false
	configured=true;_identity=pin;last_error="";_load_prefs()
	controller.set_quiet(_prefs["quiet"]);controller.set_volumes(_prefs["fx"],_prefs["choice"],_prefs["ambience"]);controller.set_choice_voice(_prefs["voice"]);controller.set_muted(_prefs["muted"])
	changed.emit();return true
func _clear_live()->void:
	_live_valid=false;_cue_key="";_cue_suppressed_film=false;_blocked_film=false
	if controller!=null:
		controller.stop_all()
		# Frozen controller's explicit source cue cache isn't allowed to
		# resurrect a scene after owner/restore/unverified-context boundary.
		controller._last_cue=""
		controller._scene={};controller._context={};controller._plan={}
func reset()->void:
	_clear_live();configured=false;_identity="";_owner_id=0;last_error="";changed.emit()
func release_owner(owner:Node)->void:
	if is_instance_valid(owner) and _owner_id==owner.get_instance_id():
		_clear_live();_owner_id=0;changed.emit()
func _refuse(msg:String)->bool:
	last_error=msg;_clear_live();changed.emit();return false
func _adopt_owner(owner:Node)->bool:
	if not configured or not is_instance_valid(owner) or not owner.is_inside_tree():return false
	var id=owner.get_instance_id()
	if id!=_owner_id:
		_clear_live();_owner_id=id;owner_switches+=1
	return true
func _sync(owner:Node,state:Dictionary,context:Dictionary,restoring:bool)->bool:
	if not _adopt_owner(owner):return false
	if restoring:
		# No foley/film or replay-time playback. After the accepted live
		# restored renderer, original source cue/bed may be resumed.
		_clear_live();restore_syncs+=1
	if not controller.status()["projectedPinned"]:return _refuse("原聲資料完整性未通過驗證。")
	var cue:String=controller.cue_key(state,false)
	if cue!=_cue_key:
		_cue_key=cue;_cue_suppressed_film=restoring or _prefs["quiet"] or not context.get("hasStage",false);_blocked_film=false
	# Actual runCue consumes the same key when quiet/restoring/no-stage.
	# Same-scene re-render cannot initiate an intro film after that guard.
	context["restoring"]=restoring or _cue_suppressed_film
	if not controller.sync_scene(state,context):return _refuse("原始音效未通過目前場景驗證："+controller.last_error)
	_blocked_film=_blocked_film or controller.status()["plan"].get("filmPlaybackBlocked",false)
	_live_valid=true;scene_syncs+=1;last_error="";changed.emit();return true
func _source_context(owner:Node,stage:Control,state:Dictionary,row:Dictionary,restoring:bool)->bool:
	if row.is_empty() or row.get("cueKey")!=controller.cue_key(state,false) or not row.get("sourceStagePresent") is bool or not row.get("sourceStageSite") is String or not row.get("hasArtOverride") is bool:return _refuse("目前原始場景音訊情境尚未驗證。")
	var context={"home":false,"hasStage":row["sourceStagePresent"],"originalStageSite":row["sourceStageSite"],"hasArtOverride":row["hasArtOverride"],"hidden":false,"reelOpen":false}
	# Independently pinned actual source ambience/cue oracle for every G2/G3
	# state. G1 uses the previous exhaustive original stage style evidence.
	var plan:Dictionary=controller.describe(state,context)
	if row.has("naturalBed") and plan.get("naturalBed")!=row["naturalBed"]:return _refuse("原版環境音情境不一致。")
	if row.has("originalBgmId") and plan.get("track",{}).get("id","")!=row["originalBgmId"]:return _refuse("原版聲軌情境不一致。")
	return _sync(owner,state,context,restoring)
func sync_chapter(owner:Node,stage:Control,phase:String,state:Dictionary,restoring:bool=false)->bool:
	if not _adopt_owner(owner):return false
	if not is_instance_valid(stage) or stage.snapshot_sha256!=_identity:return _refuse("原始場景來源尚未驗證。")
	var row:Dictionary=stage.audio_context(phase,state)
	if row.get("stateSha256")!=stage.digest_state(state):return _refuse("原始章節音訊狀態未驗證。")
	return _source_context(owner,stage,state,row,restoring)
func sync_journey(owner:Node,stage:Control,state:Dictionary,expected_fingerprint:String,restoring:bool=false)->bool:
	if not _adopt_owner(owner):return false
	if not is_instance_valid(stage) or stage.snapshot_sha256!=_identity or not state.get("arc") is Dictionary:return _refuse("旅程原始音訊情境尚未驗證。")
	var frame:Dictionary=stage.frame_metadata()
	var row:Dictionary=stage.audio_context(state)
	if frame.is_empty() or frame.get("stateSha256")!=expected_fingerprint or row.get("stateSha256")!=expected_fingerprint or row.get("sourceStagePresent")!=false or row.get("naturalBed")!="":return _refuse("旅程原始場景／聲音來源尚未驗證。")
	# Actual original arcPage and hearing board have no .stage element.
	return _source_context(owner,stage,state,row,restoring)
func _live(owner:Node)->bool:
	return configured and _live_valid and is_instance_valid(owner) and owner.is_inside_tree() and _owner_id==owner.get_instance_id() and controller.status()["projectedPinned"]
func source_selector(owner:Node,selector:Dictionary)->bool:
	if not _live(owner):return false
	var category:String=""
	match selector.get("kind"):
		"choice","dynamic","encounter-key":category="choice"
		"visit":category="walk"
		"battle":category="metal" if selector.get("commandId") in ["attack","skill","art","guard","kill","subdued"] else ("tap" if selector.get("commandId") in ["observe","retreat"] else "unsupported")
		"transact":category="coin" if selector.get("op") in ["buy","sell"] else "seal"
		"source-link":category="seal"
		_:category="unsupported"
	return source_operation(owner,category)
func source_operation(owner:Node,category:String)->bool:
	if not _live(owner):return false
	physical_activations+=1;last_category=category
	if _blocked_film:return false
	if category not in ["choice","walk","paper","back","tap"]:
		# Source procedural coin/seal/metal are expressly not implemented.
		unsupported_activations+=1;return false
	var played:bool=controller.play_choice() if category=="choice" else controller.play_operation(category)
	if played:effect_activations+=1
	return played
func set_muted(owner:Node,value:bool)->bool:
	if not configured or not is_instance_valid(owner) or owner.get_instance_id()!=_owner_id:return false
	var before:bool=_prefs["muted"]
	_prefs["muted"]=value;controller.set_muted(value)
	if before and not value and _live(owner):source_operation(owner,"tap")
	_store_prefs();changed.emit();return true
func set_quiet(owner:Node,value:bool)->bool:
	if not configured or not is_instance_valid(owner) or owner.get_instance_id()!=_owner_id:return false
	_prefs["quiet"]=value;controller.set_quiet(value);_store_prefs();changed.emit();return true
func set_levels(owner:Node,fx:int,choice:int,ambience:int)->bool:
	if not configured or not is_instance_valid(owner) or owner.get_instance_id()!=_owner_id or not controller.set_volumes(fx,choice,ambience):return false
	_prefs["fx"]=fx;_prefs["choice"]=choice;_prefs["ambience"]=ambience
	_store_prefs();changed.emit();return true
func set_voice(owner:Node,voice:String)->bool:
	if not configured or not is_instance_valid(owner) or owner.get_instance_id()!=_owner_id or not controller.set_choice_voice(voice):return false
	_prefs["voice"]=voice;_store_prefs();changed.emit();return true
func status()->Dictionary:
	return {"ready":configured,"liveValid":_live_valid,"blockedFilm":_blocked_film,"ownerId":_owner_id,"snapshotSha256":_identity,"prefs":preferences(),"prefsIssue":prefs_issue,"error":last_error,
		"sceneSyncs":scene_syncs,"restoreSyncs":restore_syncs,"ownerSwitches":owner_switches,"effectActivations":effect_activations,"physicalActivations":physical_activations,"unsupportedActivations":unsupported_activations,"lastCategory":last_category,"controller":controller.status() if controller!=null else {}}
