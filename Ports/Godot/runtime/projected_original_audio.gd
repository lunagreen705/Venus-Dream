extends Node
## Projected-only internal existing original audio adapter. Exact authorized
## WAV/MP3 and original embedded PCM; no author source fallback, no film,
## new music/assets or unapproved procedural/A1 substitution.
const BED_KEYS={"home":"room","gate":"air","town":"street","bridge":"river","library":"book","yard":"yard","market":"street","mine":"mine","canal":"canal"}
const EXISTING_BEDS=["room","air","street","river","book","yard"]
const EXISTING_EFFECTS=["tap","paper","back","walk","touch1","touch2"]
const VOICES=["page","wood","hide","soft","off"]
const BGM_ID="a_horizon"
var last_error:String=""
var snapshot_sha256:String=""
var _ready_source:bool=false
var _book:Dictionary={}
var _records:Dictionary={}
var _embedded:Dictionary={}
var descriptor_sha256:String=""
var _streams:Dictionary={}
var _signature:Dictionary={}
var _choice_rotation:Dictionary={}
var _effects:Array[Dictionary]=[]
var _bed:AudioStreamPlayer
var _bed_id:String=""
var _bed_level:int=0
var _bed_out:AudioStreamPlayer
var _bgm:AudioStreamPlayer
var _bgm_id:String=""
var _bgm_out:AudioStreamPlayer
var _bgm_transition:int=0
var _bed_transition:int=0
var _bgm_fade_out:int=1200
var _last_cue:String=""
var _scene:Dictionary={}
var _context:Dictionary={}
var _plan:Dictionary={}
var _master_muted:bool=false
var _quiet:bool=false
var _fx:int=68
var _choice_level:int=72
var _voice:String="page"
var _ambience:int=32
var _last_effect:String=""

func _fail(message:String)->bool:
	last_error=message
	return false
func _sha(bytes:PackedByteArray)->String:
	var c=HashingContext.new()
	if c.start(HashingContext.HASH_SHA256)!=OK or c.update(bytes)!=OK:return ""
	return c.finish().hex_encode()
func _truth(v:Variant)->bool:
	if v==null:return false
	if v is bool:return v
	if v is int or v is float:return v!=0
	if v is String:return not v.is_empty()
	return true

func _safe_stop(player:Variant)->void:
	if is_instance_valid(player) and player is AudioStreamPlayer and not player.is_queued_for_deletion():
		player.stop()
		player.queue_free()

func stop_all()->void:
	_bgm_transition+=1;_bed_transition+=1
	_safe_stop(_bgm);_safe_stop(_bgm_out);_safe_stop(_bed);_safe_stop(_bed_out)
	_bgm=null;_bgm_out=null;_bed=null;_bed_out=null
	_bgm_id="";_bed_id="";_bed_level=0
	for row in _effects:_safe_stop(row["player"])
	_effects.clear()

func _hex(s:Variant,len:int=64)->bool:
	if not s is String or s.length()!=len:return false
	var r=RegEx.new();r.compile("^[a-f0-9]+$")
	return r.search(s)!=null

func _integrity_failure(message:String)->bool:
	stop_all();_ready_source=false
	return _fail(message)

func open_projected(snapshot:String,expected:String,descriptor:String,descriptor_pin:String)->bool:
	stop_all()
	_ready_source=false;_book={};_records.clear();_embedded.clear();_streams.clear();_signature.clear();_choice_rotation.clear();_last_cue="";_scene={};_context={};_plan={};_last_effect=""
	snapshot_sha256="";descriptor_sha256="";last_error=""
	if not is_inside_tree():return _fail("Projected audio must be mounted before configure.")
	if not _hex(expected) or not _hex(descriptor_pin) or FileAccess.get_sha256(snapshot)!=expected or FileAccess.get_sha256(descriptor)!=descriptor_pin:
		return _fail("Missing independently reviewed projected audio identity.")
	var book:Variant=JSON.parse_string(FileAccess.get_file_as_string(snapshot))
	var d:Variant=JSON.parse_string(FileAccess.get_file_as_string(descriptor))
	if not book is Dictionary or not book.get("presentation",{}).get("playerProjection") is Dictionary or not d is Dictionary:
		return _fail("Sanitized projected audio required; source fallback forbidden.")
	var stamp:Dictionary=book["presentation"]["playerProjection"]
	if d.get("format")!="venus-private-projected-original-audio" or d.get("schemaVersion")!=2 or d.get("scope")!="g3-default-static-audio-v2" or stamp.get("schemaVersion")!=1 or d.get("classification")!="internal-candidate-only" or stamp.get("classification")!="internal-candidate-only" or d.get("projectedSnapshotSha256")!=expected or d.get("projectionRevision")!="road-variant3-v1" or stamp.get("projectionRevision")!=d["projectionRevision"]:
		return _fail("Projected audio descriptor chain differs.")
	if not d.get("developmentOnly") is bool:return _fail("Explicit development or reviewed product media required.")
	if not d["developmentOnly"]:
		for key in ["currentCoreProofSha256","currentRoutesProofSha256","currentSaveProofSha256"]:
			if not _hex(d.get(key)):return _fail("Missing current reviewed default-scope proof.")
	for flag in ["formalReleaseApproved","externalShareAllowed","nativeExportApproved"]:
		if d.get(flag)!=false or stamp.get(flag)!=false:return _fail("Unsupported audio release state.")
	for k in ["sourceSnapshotSha256","sourceGameSha256","sourceMediaManifestSha256","projectedMediaManifestSha256","sourceInputPinsSha256","playerRoadVariantsSha256"]:
		if not _hex(d.get(k)) or d[k]!=stamp.get(k):return _fail("Projected audio source/projection identity differs.")
	if d["sourceSnapshotSha256"]==expected:return _fail("Original source cannot enter projected audio.")
	for k in ["projectionManifestSha256","sourceOriginalAudioProofSha256","sourceScopeOracleSha256","sourceScopeOracleInputPinsSha256","sourceCueMapSha256","sourceEmbeddedChoiceBankSha256"]:
		if not _hex(d.get(k)):return _fail("Missing reviewed original audio/projection evidence.")
	if d.get("sourceScopeCases")!=32 or d.get("legacyDrillCases")!=18 or d.get("legacyDrillUniqueStates")!=90 or not _hex(d.get("legacyDrillOracleSha256")) or d.get("filmPlaybackImplemented")!=false or d.get("userOriginalMaterialOnly")!=true or not d.get("assets") is Dictionary or d["assets"].size()!=13 or not d.get("embedded") is Dictionary or d["embedded"].size()!=6:
		return _fail("Projected original audio closure differs.")
	if not book.get("project",{}).get("media",{}).get("cues") is Dictionary or not book["presentation"].get("choices") is Dictionary or book["presentation"]["choices"].size()!=3:
		return _fail("Original source cues/choice bank absent.")
	var manifest:Variant=book["presentation"].get("mediaManifest")
	if not manifest is Dictionary or not manifest.get("assets") is Array or manifest["assets"].size()!=117:
		return _fail("Wrong sanitized media manifest.")
	var original:Dictionary={}
	for item in manifest["assets"]:
		if not item is Dictionary or not item.get("id") is String or item.get("usage")=="author-reference" or original.has(item["id"]):return _fail("Author/unsafe audio manifest entry.")
		original[item["id"]]=item
	for row in book["content"]["scenes"]:
		if row.has("editor"):return _fail("Author editor in projected audio data.")
	var ids:Array=[BGM_ID]
	for key in EXISTING_BEDS+EXISTING_EFFECTS:ids.append("fx_"+key)
	for id in ids:
		if not original.has(id) or not d["assets"].has(id):return _fail("Original projected audio missing: "+id)
		var item:Dictionary=original[id];var row:Dictionary=d["assets"][id]
		var ext:String=".mp3" if id==BGM_ID else ".wav"
		if item.get("usage")!="runtime-existing" or item.get("privatePlayerEligible")!=true or item.get("formalApproval")!="not-recorded" or item.get("rightsStatus")!="needs-review" or item.get("path")!="Assets/Audio/"+id+ext or row.get("sourcePath")!=item["path"] or row.get("packagePath")!="data/audio/"+id+ext+".bin" or row.get("usage")!="runtime-existing":
			return _fail("Unsafe or ineligible projected original audio.")
		for k in ["id","kind","bytes","sha256","gitBlobSha1"]:
			if row.get(k)!=item.get(k):return _fail("Projected original audio identity differs.")
		if not _hex(row.get("sha256")) or not _hex(row.get("gitBlobSha1"),40) or not row.get("signature") is Dictionary:
			return _fail("Projected audio decode identity missing.")
		var sig:Dictionary=row["signature"]
		if sig.get("sourceSha256")!=row["sha256"]:return _fail("Original decoded audio identity differs.")
		if id==BGM_ID:
			if sig.get("kind")!="mp3" or sig.get("loop")!=true or not sig.get("seconds") is float or sig["seconds"]<31.9 or sig["seconds"]>32.2:return _fail("Original BGM identity differs.")
		else:
			var bed:bool=id.substr(3) in EXISTING_BEDS
			if sig.get("kind")!="pcm16" or sig.get("sampleRate")!=(12000 if bed else 24000) or sig.get("channels")!=1 or sig.get("loop")!=bed or not _hex(sig.get("pcmSha256")) or not sig.get("samples") is float or sig["samples"]<=0:return _fail("Original PCM decode identity differs.")
		_records[id]=row.duplicate(true)
		if _raw(id).is_empty():return false
	for voice in ["page","wood","hide"]:
		var choices:Variant=book["presentation"]["choices"].get(voice)
		if not choices is Array or choices.size()!=2:return _fail("Original embedded choice bank differs.")
		for i in [0,1]:
			var id:String=voice+":"+str(i)
			if not choices[i] is String or not d["embedded"].get(id) is Dictionary:return _fail("Original embedded PCM missing.")
			var raw=Marshalls.base64_to_raw(choices[i])
			var sig:Dictionary=d["embedded"][id]
			if raw.size()!=6480 or sig.get("pcmSha256")!=_sha(raw) or sig.get("sampleRate")!=24000 or sig.get("samples")!=3240 or sig.get("channels")!=1 or sig.get("kind")!="original-embedded-pcm16" or sig.get("loop")!=false:
				return _fail("Original embedded PCM identity differs.")
			_embedded[id]=sig.duplicate(true)
	_book=book;snapshot_sha256=expected;descriptor_sha256=descriptor_pin;_ready_source=true
	return true

func _raw(id:String)->PackedByteArray:
	if not _records.has(id):
		_integrity_failure("Unverified original projected audio ID: "+id);return PackedByteArray()
	var row:Dictionary=_records[id]
	var bytes=FileAccess.get_file_as_bytes("res://"+row["packagePath"])
	if bytes.size()!=int(row["bytes"]) or _sha(bytes)!=row["sha256"]:
		_integrity_failure("Projected original audio raw bytes missing or changed: "+id);return PackedByteArray()
	var h=HashingContext.new()
	if h.start(HashingContext.HASH_SHA1)!=OK or h.update(("blob "+str(bytes.size())).to_utf8_buffer())!=OK or h.update(PackedByteArray([0]))!=OK or h.update(bytes)!=OK or h.finish().hex_encode()!=row["gitBlobSha1"]:
		_integrity_failure("Projected original audio Git blob differs: "+id);return PackedByteArray()
	return bytes

func _stream(id:String)->AudioStream:
	if not _ready_source:return null
	if id==BGM_ID:
		var raw=_raw(id)
		if raw.is_empty():return null
		if _streams.has(id):return _streams[id]
		var mp3=AudioStreamMP3.load_from_buffer(raw)
		if mp3==null or not is_equal_approx(mp3.get_length(),float(_records[id]["signature"]["seconds"])):
			_fail("Original MP3 decode refused.");return null
		mp3.loop=true
		mp3.loop_offset=0.0
		_streams[id]=mp3
		_signature[id]={"sourceSha256":_sha(raw),"seconds":mp3.get_length(),"kind":"mp3","loop":true}
		return mp3
	if not id.begins_with("fx_"):return null
	var kind=id.substr(3)
	var is_bed=kind in EXISTING_BEDS
	if not is_bed and not kind in EXISTING_EFFECTS:
		_fail("Unverified source foley/bed: "+id);return null
	var raw=_raw(id)
	if raw.is_empty():return null
	if _streams.has(id):return _streams[id]
	var wav=AudioStreamWAV.load_from_buffer(raw)
	if wav==null or wav.stereo or wav.mix_rate!=(12000 if is_bed else 24000) or wav.format!=AudioStreamWAV.FORMAT_16_BITS or wav.data.is_empty() or _sha(wav.data)!=_records[id]["signature"]["pcmSha256"] or wav.data.size()/2!=_records[id]["signature"]["samples"]:
		_integrity_failure("Original mono PCM WAV decode refused: "+id);return null
	if is_bed:
		wav.loop_mode=AudioStreamWAV.LOOP_FORWARD
		wav.loop_begin=0;wav.loop_end=wav.data.size()/2
	else:
		wav.loop_mode=AudioStreamWAV.LOOP_DISABLED
	_streams[id]=wav
	_signature[id]={"sourceSha256":_sha(raw),"pcmSha256":_sha(wav.data),"sampleRate":wav.mix_rate,"samples":wav.data.size()/2,"channels":1,"kind":"pcm16","loop":is_bed}
	return wav

func _choice_stream(voice:String,index:int)->AudioStream:
	if voice=="soft":return _stream("fx_touch"+str(index+1))
	if not voice in ["page","wood","hide"] or not index in [0,1]:return null
	var id=voice+":"+str(index)
	if _streams.has(id):return _streams[id]
	var encoded:String=_book["presentation"]["choices"][voice][index]
	var raw=Marshalls.base64_to_raw(encoded)
	if raw.size()!=6480 or not _embedded.has(id) or _sha(raw)!=_embedded[id]["pcmSha256"]:
		_integrity_failure("Original embedded choice PCM changed.");return null
	var wav=AudioStreamWAV.new()
	wav.format=AudioStreamWAV.FORMAT_16_BITS
	wav.mix_rate=24000;wav.stereo=false;wav.data=raw
	wav.loop_mode=AudioStreamWAV.LOOP_DISABLED
	_streams[id]=wav
	_signature[id]={"pcmSha256":_sha(raw),"sampleRate":24000,"samples":raw.size()/2,"channels":1,"kind":"original-embedded-pcm16","loop":false}
	return wav

func _new_player(stream:AudioStream,linear:float)->AudioStreamPlayer:
	var player=AudioStreamPlayer.new()
	player.stream=stream
	player.volume_linear=clampf(linear,0.0,1.0)
	add_child(player)
	player.play()
	return player

func _fade(player:AudioStreamPlayer,to:float,seconds:float,dispose:bool=false)->void:
	if not is_instance_valid(player):return
	var previous:Variant=player.get_meta("managed_fade") if player.has_meta("managed_fade") else null
	if previous is Tween and previous.is_valid():previous.kill()
	if seconds<=0.0:
		player.volume_linear=to
		if dispose:_safe_stop(player)
		return
	var tween=create_tween().bind_node(player)
	player.set_meta("managed_fade",tween)
	tween.set_trans(Tween.TRANS_LINEAR)
	tween.tween_property(player,"volume_linear",to,seconds)
	if dispose:tween.tween_callback(func():_safe_stop(player))

func _stop_bgm(immediate:bool=false)->void:
	if immediate or is_instance_valid(_bgm):
		_safe_stop(_bgm_out)
		_bgm_out=null
	if is_instance_valid(_bgm):
		if immediate:_safe_stop(_bgm)
		else:
			_bgm_out=_bgm
			_fade(_bgm_out,0.0,float(_bgm_fade_out)/1000.0,true)
	_bgm=null;_bgm_id=""

func _set_bgm(track:Dictionary)->bool:
	if _master_muted:
		_stop_bgm(true);return true
	if track.is_empty():
		_stop_bgm(false);return true
	if track.get("id")!=BGM_ID or track.get("loop")!=true or not track.get("gain") is float or not track.get("fadeIn") is float or not track.get("fadeOut") is float:
		_stop_bgm(true);return _fail("Unknown original source BGM cue.")
	var target:float=clampf(float(track["gain"])/100.0,0.0,1.0)
	if is_instance_valid(_bgm) and _bgm_id==BGM_ID and _bgm.playing:
		if _raw(BGM_ID).is_empty():return false
		_bgm_fade_out=int(track["fadeOut"])
		_fade(_bgm,target,float(track["fadeIn"])/1000.0)
		return true
	var stream=_stream(BGM_ID)
	if stream==null:return false
	_stop_bgm(false)
	_bgm=_new_player(stream,0.0)
	_bgm_id=BGM_ID;_bgm_fade_out=int(track["fadeOut"])
	_fade(_bgm,target,float(track["fadeIn"])/1000.0)
	return true

func _stop_bed(immediate:bool=false)->void:
	if immediate or is_instance_valid(_bed):
		_safe_stop(_bed_out);_bed_out=null
	if is_instance_valid(_bed):
		if immediate:_safe_stop(_bed)
		else:
			_bed_out=_bed
			_fade(_bed_out,0.0,.38,true)
	_bed=null;_bed_id="";_bed_level=0

func _set_bed(id:String,immediate:bool=false)->bool:
	if _master_muted or _ambience==0:
		id="";immediate=true
	if id.is_empty():
		_stop_bed(immediate);return true
	if not id in EXISTING_BEDS:
		_stop_bed(true);return _fail("Source requests pending/unverified ambience; no substitute.")
	if is_instance_valid(_bed) and _bed_id==id and _bed.playing:
		if _raw("fx_"+id).is_empty():return false
		if _bed_level!=_ambience:
			_bed_level=_ambience
			_fade(_bed,float(_ambience)/100.0,.025)
		return true
	var stream=_stream("fx_"+id)
	if stream==null:return false
	_stop_bed(immediate)
	_bed=_new_player(stream,0.0);_bed_id=id;_bed_level=_ambience
	_fade(_bed,float(_ambience)/100.0,.48)
	return true

func cue_key(state:Dictionary,home:bool)->String:
	if home or not state.get("node") is String:return ""
	var node:String=state["node"]
	if node=="battle":
		var kind:String=str(state.get("battle",{}).get("kind","bell")).trim_prefix("duel_")
		return "battle:"+kind
	if node.begins_with("ink:"):return node
	return "orig:"+node

## The caller supplies only factual original context from the verified renderer.
## No derived/guessed stage site. Film intent is metadata: never play film, never
## set intro_played or auto-pretend completion in this audio slice.
func describe(state:Dictionary,context:Dictionary)->Dictionary:
	if not _ready_source:return {}
	var key=cue_key(state,context.get("home",false))
	var cue:Dictionary=_book["project"]["media"]["cues"].get(key,{})
	var film:bool=not key.is_empty() and context.get("hasStage",false) and not context.get("restoring",false) and not _quiet and _truth(cue.get("film")) and not (state.get("node")=="dream1" and _truth(state.get("WorldState",{}).get("intro_played"))) and (not _truth(cue.get("filmWhen")) or _truth(state.get("trait",{}).get(cue.get("filmWhen",""))))
	var bed:String=""
	if not key.is_empty() and not _truth(state.get("arc")) and not _truth(cue.get("tracks",{}).get("amb",{}).get("id")) and not _truth(cue.get("background")) and not _truth(cue.get("cg")):
		if state.get("node")=="hub":bed=BED_KEYS.get(state.get("place",""),"street")
		elif context.get("hasStage",false) and not context.get("hasArtOverride",false):bed=BED_KEYS.get(context.get("originalStageSite",""),"")
	var suppress:bool=context.get("hidden",false) or context.get("reelOpen",false) or _master_muted or _ambience==0
	return {"cueKey":key,"track":cue.get("tracks",{}).get("bgm",{}).duplicate(true),"galleryOnly":cue.get("galleryOnly",false),"cgId":cue.get("cg",""),"filmId":cue.get("film",""),"filmStart":cue.get("filmStart",0),"filmEnd":cue.get("filmEnd",0),"sourceFilmWouldTrigger":film,"filmPlaybackImplemented":false,"naturalBed":bed,"bedSuppressed":suppress,"bedEligible":bed.is_empty() or bed in EXISTING_BEDS,"quiet":_quiet,"muted":_master_muted}

func sync_scene(state:Dictionary,context:Dictionary)->bool:
	last_error=""
	if not _ready_source:return _fail("No verified projected original audio.")
	if is_instance_valid(_bgm) and _bgm.playing and _raw(BGM_ID).is_empty():return false
	if is_instance_valid(_bed) and _bed.playing and _raw("fx_"+_bed_id).is_empty():return false
	_scene=state.duplicate(true);_context=context.duplicate(true)
	_plan=describe(_scene,_context)
	var key:String=_plan["cueKey"]
	if _context.get("reelOpen",false):
		# Original showFilm stops the mixer and room bed. This slice never
		# closes a reel, mutates intro state, or fabricates a resume event.
		_last_cue=key
		_stop_bgm(true);_stop_bed(true)
		_plan["reelSuppressed"]=true
		return true
	if _last_cue!=key:
		_last_cue=key
		if _plan["sourceFilmWouldTrigger"]:
			# Original would stop mixer/bed and resume only when reel closes.
			# No film decoder/replay event exists here: stop, do not auto-resume.
			_stop_bgm(true);_stop_bed(true)
			_plan["filmPlaybackBlocked"]=true
			return true
		if not _set_bgm(_plan["track"]):return false
	elif _plan.get("sourceFilmWouldTrigger") and _plan.get("filmId","")!="":
		_stop_bgm(true);_stop_bed(true);_plan["filmPlaybackBlocked"]=true;return true
	return _set_bed("" if _plan["bedSuppressed"] else _plan["naturalBed"],_plan["bedSuppressed"])

func set_quiet(value:bool)->void:
	_quiet=value
	# Quiet is reduced motion/auto-film suppression, not master mute.
func set_volumes(fx:int,choice:int,ambience:int)->bool:
	if fx<0 or fx>100 or choice<0 or choice>100 or ambience<0 or ambience>100:return false
	_fx=fx;_choice_level=choice;_ambience=ambience
	for row in _effects.duplicate():
		if _fx==0:_safe_stop(row["player"]);_effects.erase(row)
		elif is_instance_valid(row["player"]):row["player"].volume_linear=float(_fx)/100.0*(float(_choice_level)/100.0 if row["choice"] and _voice!="off" else (0.0 if row["choice"] else 1.0))
	if not _scene.is_empty():_set_bed("" if _master_muted or _ambience==0 or _context.get("hidden",false) or _context.get("reelOpen",false) or _plan.get("filmPlaybackBlocked",false) else _plan.get("naturalBed",""),_ambience==0)
	return true
func set_choice_voice(voice:String)->bool:
	if not voice in VOICES:return false
	_voice=voice
	for row in _effects:
		if row["choice"] and is_instance_valid(row["player"]):row["player"].volume_linear=0.0 if voice=="off" else float(_fx*_choice_level)/10000.0
	return true
func set_muted(value:bool)->void:
	if value==_master_muted:return
	_master_muted=value
	if value:stop_all()
	elif _ready_source and not _scene.is_empty():
		# Source master unmute can re-enable original cue after safe activation,
		# but never leap over the blocked film gate.
		_last_cue="";sync_scene(_scene,_context)

func _played(stream:AudioStream,id:String,choice:bool,gain:float)->bool:
	if stream==null:return false
	if _effects.size()>=5:
		var old=_effects.pop_front();_safe_stop(old["player"])
	var player=_new_player(stream,gain)
	_effects.append({"player":player,"choice":choice,"id":id})
	player.finished.connect(func():
		for row in _effects.duplicate():
			if row["player"]==player:_effects.erase(row)
		_safe_stop(player))
	_last_effect=id
	return true
func play_choice()->bool:
	if not _ready_source or _master_muted or _fx==0 or _choice_level==0 or _voice=="off" or _context.get("reelOpen",false) or _plan.get("filmPlaybackBlocked",false):return false
	var index:int=int(_choice_rotation.get(_voice,0))
	var stream=_choice_stream(_voice,index)
	if stream==null:return false
	var id:String=_voice+":"+str(index)
	if not _played(stream,id,true,float(_fx*_choice_level)/10000.0):return false
	_choice_rotation[_voice]=(index+1)%2
	return true
func play_operation(kind:String)->bool:
	if not _ready_source or _master_muted or _fx==0 or _context.get("reelOpen",false) or _plan.get("filmPlaybackBlocked",false):return false
	if not kind in ["tap","paper","back","walk"]:
		_fail("Source procedural/other operation sound not implemented; no substitute.")
		return false
	return _played(_stream("fx_"+kind),kind,false,float(_fx)/100.0)
func status()->Dictionary:
	return {"projectedPinned":_ready_source,"snapshotSha256":snapshot_sha256,"descriptorSha256":descriptor_sha256,"muted":_master_muted,"quiet":_quiet,"fx":_fx,"choiceLevel":_choice_level,"choiceVoice":_voice,"ambience":_ambience,"bgmId":_bgm_id,"bgmPlaying":is_instance_valid(_bgm) and _bgm.playing,"bedId":_bed_id,"bedPlaying":is_instance_valid(_bed) and _bed.playing,"effectPlayers":_effects.size(),"lastEffect":_last_effect,"rotation":_choice_rotation.duplicate(),"plan":_plan.duplicate(true),"verifiedAudio":_signature.duplicate(true),"filmPlaybackImplemented":false}
