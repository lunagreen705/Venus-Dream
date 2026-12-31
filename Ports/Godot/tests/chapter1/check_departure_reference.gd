extends SceneTree
const Chapter=preload("res://runtime/chapter1/engine.gd")
const Revisit=preload("res://runtime/chapter1/events_temple_revisit.gd")
const Departure=preload("res://runtime/chapter1/events_departure.gd")
var error:String=""
var actions:int=0
var views:int=0
var terminal_views:int=0
var traces:int=0
var contexts:int=0
var rng_calls:int=0

func _initialize()->void:call_deferred("_run")
func _check(ok:bool,msg:String)->bool:
	if not ok and error.is_empty():error=msg
	return ok
func _choice(id:String)->Dictionary:return {"kind":"choice","choiceId":id}
func _visit(id:String)->Dictionary:return {"kind":"visit","placeId":id}
func _rng()->float:rng_calls+=1;return 0.93
func _groups(s:Dictionary,expected:Dictionary,at:String)->bool:
	if not _check(s.size()==expected.size(),"State groups differ "+at+" actual="+JSON.stringify(s.keys())+" expected="+JSON.stringify(expected.keys())):return false
	for key in expected:
		if not _check(s.has(key) and JSON.stringify(s[key]).sha256_text()==expected[key],"State mismatch "+at+"/"+key+" actual="+JSON.stringify(s.get(key))+" sha="+JSON.stringify(s.get(key)).sha256_text()+" expected="+expected[key]):return false
	return true
func _view(adapter:RefCounted,s:Dictionary,expected:Dictionary,at:String)->bool:
	var result:Dictionary=adapter.view(s)
	if not _check(result.get("ok",false),"View failed "+at+" "+result.get("error","")):return false
	var sc:Dictionary=result["scene"]
	var opts:Array=[]
	for c in sc["options"]:
		if not _check(c["available"],"Source choice hidden "+at):return false
		opts.append({"choiceId":c["selector"].get("choiceId"),"to":c["to"],"textSha256":c["label"].sha256_text(),"supported":c["supported"]})
		if not c["supported"]:
			var original=JSON.stringify(s)
			if not _check(not adapter.apply(s,c["selector"],_rng).get("ok",false) and JSON.stringify(s)==original,"Unsupported exit option accepted "+at):return false
	var actual={"titleSha256":sc["title"].sha256_text(),"speakerSha256":sc["speaker"].sha256_text(),"textSha256":sc["text"].sha256_text(),"actorIds":sc["actorIds"],"art":sc["art"],"choices":opts}
	return _check(JSON.stringify(actual)==JSON.stringify(expected),"View mismatch "+at+" actual="+JSON.stringify(actual)+" expected="+JSON.stringify(expected))
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected snapshot and hash reference");quit(1);return
	var file=FileAccess.open(args[1],FileAccess.READ)
	if file==null:printerr("Missing reference");quit(1);return
	var fixture:Dictionary=JSON.parse_string(file.get_as_text())
	if not _check(fixture.get("format")=="venus-g2-departure-sha-parity","Wrong hash reference"):_finish();return
	var engine=Chapter.new()
	if not _check(engine.load_snapshot(args[0],fixture["source"]["snapshotSha256"]),engine.last_error):_finish();return
	var revisit=Revisit.new(engine.book,engine.core,engine.city)
	var adapter=Departure.new(engine.book,engine.core,engine.city)
	for case in fixture["cases"]:
		var r=engine.enter_from_g1(case["prologue"])
		if not _check(r.get("ok",false),r.get("error","")):break
		for id in [case["career"],case["motive"]]:
			r=engine.apply(r["state"],_choice(id),_rng)
			if not _check(r.get("ok",false),r.get("error","")):break
		if not error.is_empty():break
		if not _check(not adapter.entry_status(r["state"],_choice("hub.03")).get("ok",false),"Premature departure enabled"):break
		for action in case["prelude"]:
			var s:Dictionary=r["state"]
			if action.has("place"):r=engine.apply(s,_visit(action["place"]),_rng)
			else:
				var id:String=action["choiceId"]
				if id=="hub.temple.lucien" or id.begins_with("lucien.") or id.begins_with("lucien2."):
					r=engine.apply(s,_choice(id),_rng)
				elif s["node"]=="hub":r=revisit.enter(s,_choice(id))
				else:r=revisit.apply(s,_choice(id),_rng)
			if not _check(r.get("ok",false),"Original prelude failed "+JSON.stringify(action)+" "+r.get("error","")):break
		if not error.is_empty():break
		var truce:Dictionary=r["state"]
		if not _groups(truce,case["initial"],"original truce "+str(contexts)):break
		if not _check(not adapter.eligible_for_arc(truce),"Handoff allowed before terminal"):break
		var malformed=truce.duplicate(true);malformed["WorldState"].erase("encounters")
		if not _check(not adapter.entry_status(malformed,_choice("hub.03")).get("ok",false),"Malformed encounter ledger accepted"):break
		var transfer=truce.duplicate(true);transfer["flags"].erase("prayer");transfer["flags"]["prayerGiven"]=true;transfer["web"]["visits"]["lucien"]=-1
		if not _check(not adapter.entry_status(transfer,_choice("hub.03")).get("ok",false),"Transferred prayer accepted into unproved exit route"):break
		for trace in case["traces"]:
			var s:Dictionary=truce.duplicate(true)
			for step in trace["steps"]:
				var id:String=step["choiceId"]
				var at:String="context "+str(contexts)+" trace "+str(traces)+" "+id
				if step["view"]!=null:
					if not _view(adapter,s,step["view"],at):break
					views+=1
				var original=JSON.stringify(s)
				if s["node"]=="hub":
					var status:Dictionary=adapter.entry_status(s,_choice(id))
					if not _check(status.get("ok",false),"Entry guard failed "+at+" "+JSON.stringify(status)):break
					if not _check(not adapter.enter(s,_choice("unknown.exit")).get("ok",false),"Unproved entry accepted"):break
					r=adapter.enter(s,_choice(id))
				else:
					if not _check(not adapter.apply(s,_choice("unknown.exit"),_rng).get("ok",false),"Unproved option accepted"):break
					r=adapter.apply(s,_choice(id),_rng)
				if not _check(r.get("ok",false),"Transition failed "+at+" "+r.get("error","")):break
				if not _check(JSON.stringify(s)==original and r.get("rngCalls",0)==0,"Mutated input or consumed RNG "+at):break
				s=r["state"]
				if not _groups(s,step["after"],at):break
				if s["node"]!="end" and not _check(not adapter.eligible_for_arc(s),"Premature G3 handoff "+at):break
				actions+=1
			if not error.is_empty():break
			if not _check(s["node"]=="end" and s["ending"]==trace["endId"] and adapter.eligible_for_arc(s),"Genuine terminal eligibility refused"):break
			if not _view(adapter,s,trace["end"],"terminal "+str(traces)):break
			var invalid=s.duplicate(true);invalid["flags"]["pennyCase"]=true
			if not _check(not adapter.eligible_for_arc(invalid),"Unresolved side request accepted as handoff"):break
			var no_report=s.duplicate(true);no_report["pack"]["book"].clear()
			if not _check(not adapter.eligible_for_arc(no_report),"Terminal without actual report ledger accepted"):break
			var forged=s.duplicate(true);forged["flags"].erase("departure")
			if not _check(not adapter.eligible_for_arc(forged),"Forged terminal accepted as handoff"):break
			terminal_views+=1;traces+=1
		if not error.is_empty():break
		contexts+=1
	_check(contexts==fixture["totals"]["contexts"] and traces==fixture["totals"]["traces"] and actions==fixture["totals"]["transitions"] and views==fixture["totals"]["views"] and terminal_views==fixture["totals"]["terminalViews"] and rng_calls==0,"Unexpected coverage or RNG")
	_finish()
func _finish()->void:
	if error.is_empty():
		print("PASS G2 genuine peaceful exit: ",contexts," contexts, ",traces," terminal paths, ",actions," full-group transitions, ",views," intermediate scene hashes + ",terminal_views," terminal views, zero RNG")
		quit(0)
	else:printerr("FAIL G2 departure: "+error);quit(1)
