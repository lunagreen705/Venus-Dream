extends SceneTree
const Chapter=preload("res://runtime/chapter1/engine.gd")
const ChapterSave=preload("res://runtime/chapter1/save_replay.gd")
const Journey=preload("res://runtime/journey/state.gd")
const Save=preload("res://runtime/journey/save_replay.gd")
func _initialize()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Need snapshot and income oracle");quit(2);return
	var f:Dictionary=JSON.parse_string(FileAccess.get_file_as_string(args[1]))
	var chapter=Chapter.new()
	if not chapter.load_snapshot(args[0],f["source"]["snapshotSha256"]):printerr("Bad source");quit(1);return
	var g2=ChapterSave.new().replay(chapter,f["prologue"],f["chapterCommands"])
	if g2.is_empty():printerr("G2 path refused");quit(1);return
	var module=Journey.new()
	if not module.load_snapshot(args[0],chapter.reader.snapshot_sha256):printerr("Bad journey source");quit(1);return
	var save=Save.new()
	for v in [0.0,0.42,1.0-0.0000000000000001,0.00000000000000001]:
		var h:String=save.encode_draw(v)
		if h.length()!=16 or save.decode_draw(h)!=v:printerr("Exact draw codec mismatch");quit(1);return
	if not save.encode_draw(1.0).is_empty() or not save.encode_draw(-0.2).is_empty() or save.decode_draw("0000000000000080")!=null or save.decode_draw("000000000000f87f")!=null:
		printerr("Invalid RNG value accepted");quit(1);return
	var transitions:int=0
	for sample in f["cases"]:
		var r=module.begin_from_chapter1(g2["state"])
		if not r.get("ok",false):printerr("Entry failed");quit(1);return
		var state:Dictionary=r["state"]
		var log:Array=[]
		for step in [f["first"],sample["income"]]+sample["steps"]:
			var vals:Array=[]
			var draw=(float(sample["bucket"])+0.5)/7.0
			var rng=func()->float:
				vals.append(save.encode_draw(draw))
				return draw
			var next=module.apply(state,step["selector"],rng)
			if not next.get("ok",false):printerr("Native actual-source scope refused "+str(step["selector"])+" "+next.get("error",""));quit(1);return
			state=next["state"]
			if module.fingerprint(state)!=step["afterSha"]:
				printerr("Source state differs: "+str(step["selector"]));quit(1);return
			for key in step["afterGroups"]:
				if JSON.stringify(state[key]).sha256_text()!=step["afterGroups"][key]:
					printerr("Source group differs: "+key);quit(1);return
			log.append(save.command_record(step["selector"],vals,next["stateSha256"]))
			transitions+=1
		if log[1]["rngCalls"]!=1 or state["arc"]["season"]!=3 or state["arc"]["id"]!="feast":
			printerr("Four season endpoint or RNG mismatch");quit(1);return
		var record=save.encode(chapter,f["prologue"],f["chapterCommands"],f["terminalSha"],f["entrySha"],log,state)
		if record.is_empty():printerr(save.last_error);quit(1);return
		var restored=save.decode(chapter,JSON.parse_string(JSON.stringify(record,"",true,true)))
		if restored.is_empty() or module.fingerprint(state)!=module.fingerprint(restored["state"]):
			printerr("Replayed state differs "+save.last_error);quit(1);return
	print("PASS G3 exact native RNG codec and replay: ",f["cases"].size()," real random-income buckets / ",transitions," source transitions through fourth season; exact binary values and range guards")
	quit()
