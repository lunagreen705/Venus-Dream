extends SceneTree
const Audio=preload("res://runtime/projected_original_audio.gd")
func _initialize()->void:call_deferred("_run")
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=7 or FileAccess.get_sha256(args[0])!=args[1] or FileAccess.get_sha256(args[2])!=args[3] or FileAccess.get_sha256(args[5])!=args[6]:printerr("Refused independent exact current audio pins");quit(1);return
	var d:Dictionary=JSON.parse_string(FileAccess.get_file_as_string(args[2]));var proof:Dictionary=JSON.parse_string(FileAccess.get_file_as_string(args[5]))
	if d["developmentOnly"] or d["sourceOriginalAudioProofSha256"]!=args[6] or proof["status"]!="PASS":printerr("Current raw audio role binding refused");quit(1);return
	var a=Audio.new();root.add_child(a)
	if not a.open_projected(args[0],args[1],args[2],args[3]):printerr(a.last_error);quit(1);return
	for id in d["assets"]:
		var row:Dictionary=d["assets"][id]
		if FileAccess.get_file_as_bytes(args[4].path_join(row["sourcePath"]))!=FileAccess.get_file_as_bytes("res://"+row["packagePath"]) or a._stream(id)==null:printerr("Original raw native audio differs "+id);quit(1);return
	for voice in ["page","wood","hide"]:
		if not a.set_choice_voice(voice):printerr("Original embedded native PCM voice failed "+voice);quit(1);return
		for index in range(2):
			if not a.play_choice():printerr("Original embedded native PCM failed "+voice);quit(1);return
			await create_timer(.24).timeout
	var sig:Dictionary=a.status()["verifiedAudio"]
	if sig.size()!=19:printerr("Current exact native raw+PCM audio closure differs "+str(sig.keys()));quit(1);return
	for id in sig:
		var expected:Dictionary=proof["originalAudioSignatures"][id].duplicate(true);expected.erase("independentOriginalByteCheck")
		if expected.size()!=sig[id].size():printerr("Independent audio shape differs "+id);quit(1);return
		for key in expected:
			if not sig[id].has(key) or not (is_equal_approx(float(expected[key]),float(sig[id][key])) if key=="seconds" else expected[key]==sig[id][key]):printerr("Independent original actual native audio signature differs "+id+"/"+key);quit(1);return
	a.set_muted(true)
	if a.status()["effectPlayers"]!=0 or a.status()["bedPlaying"] or a.status()["bgmPlaying"]:printerr("Current native mute failed");quit(1);return
	print("Current native original audio signatures "+JSON.stringify(sig))
	print("PASS current projected original raw native audio: 13 raw original MP3/WAV + 6 original embedded PCM, exact independent source native signatures, actual mute; no physical listening or film")
	a.queue_free()
	await process_frame
	await process_frame
	quit(0)
