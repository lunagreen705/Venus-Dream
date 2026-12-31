extends SceneTree
const Chapter=preload("res://runtime/chapter1/engine.gd")
const Revisit=preload("res://runtime/chapter1/events_temple_revisit.gd")
var error:String=""
var actions:int=0
var views:int=0
var contexts:int=0
var traces:int=0
var rng_calls:int=0
var negative_checked:=false

func _initialize()->void:call_deferred("_run")
func _check(ok:bool,msg:String)->bool:
	if not ok and error.is_empty():error=msg
	return ok
func _choice(id:String)->Dictionary:return {"kind":"choice","choiceId":id}
func _visit(id:String)->Dictionary:return {"kind":"visit","placeId":id}
func _rng()->float:rng_calls+=1;return 0.93
func _groups(s:Dictionary,expected:Dictionary,at:String)->bool:
	if not _check(s.size()==expected.size(),"State groups differ "+at):return false
	for key in expected:
		if not _check(s.has(key) and JSON.stringify(s[key]).sha256_text()==expected[key],"State mismatch "+at+" / "+key+" actual="+JSON.stringify(s.get(key))+" sha="+JSON.stringify(s.get(key)).sha256_text()+" expected="+expected[key]):return false
	return true
func _view(adapter:RefCounted,s:Dictionary,expected:Dictionary,at:String)->bool:
	var result:Dictionary=adapter.view(s)
	if not _check(result.get("ok",false),"View failed "+at+" "+result.get("error","")):return false
	var scene:Dictionary=result["scene"]
	var options:Array=[]
	for c in scene["options"]:
		if not _check(c["available"],"Actual source displayed option suppressed "+at):return false
		options.append({"choiceId":c["selector"]["choiceId"],"to":c["to"],"textSha256":c["label"].sha256_text(),"supported":c["supported"]})
		if not c["supported"]:
			if not _check(c["selector"]["choiceId"]=="orders.05" and not adapter.apply(s,c["selector"],_rng).get("ok",false),"Unverified roll enabled or another option disabled "+at):return false
	var actual={"titleSha256":scene["title"].sha256_text(),"speakerSha256":scene["speaker"].sha256_text(),"textSha256":scene["text"].sha256_text(),"actorIds":scene["actorIds"],"art":scene["art"],"choices":options}
	views+=1
	return _check(JSON.stringify(actual)==JSON.stringify(expected),"View mismatch "+at+" actual="+JSON.stringify(actual)+" expected="+JSON.stringify(expected))
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected snapshot and hash fixture");quit(1);return
	var file=FileAccess.open(args[1],FileAccess.READ)
	if file==null:printerr("Missing hash fixture");quit(1);return
	var fixture:Dictionary=JSON.parse_string(file.get_as_text())
	if not _check(fixture.get("format")=="venus-g2-prayer-revisit-sha-parity","Wrong hash reference"):_finish();return
	var engine=Chapter.new()
	if not _check(engine.load_snapshot(args[0],fixture["source"]["snapshotSha256"]),engine.last_error):_finish();return
	var adapter=Revisit.new(engine.book,engine.core,engine.city)
	for case in fixture["cases"]:
		var r=engine.enter_from_g1(case["prologue"])
		if not _check(r.get("ok",false),r.get("error","")):break
		for id in [case["career"],case["motive"]]:
			r=engine.apply(r["state"],_choice(id),_rng)
			if not _check(r.get("ok",false),r.get("error","")):break
		if not error.is_empty():break
		var initial:Dictionary=r["state"]
		if not _check(not adapter.entry_status(initial,_choice("hub.02")).get("ok",false),"Premature rest enabled"):break
		for action in case["prelude"]+case["temple"]:
			var selector=_visit(action["place"]) if action.has("place") else _choice(action["choiceId"])
			r=engine.apply(r["state"],selector,_rng)
			if not _check(r.get("ok",false),"Prior actual temple entry failed "+r.get("error","")):break
		if not error.is_empty():break
		var prayer:Dictionary=r["state"]
		if not _groups(prayer,case["initial"],"original prayer context="+str(contexts)):break
		if contexts==0:
			var malformed=prayer.duplicate(true);malformed["canon336"].erase("companionsLost")
			if not _check(not adapter.entry_status(malformed,_choice("hub.02")).get("ok",false),"Missing witness state accepted"):break
			var party=prayer.duplicate(true);party["life"]["team"].append("lucien")
			if not _check(not adapter.entry_status(party,_choice("hub.02")).get("ok",false),"Unverified party accepted"):break
		for trace in case["traces"]:
			var s:Dictionary=prayer.duplicate(true)
			for step in trace:
				var action:Dictionary=step["action"]
				var at:String="context "+str(contexts)+" trace "+str(traces)+" "+JSON.stringify(action)
				var original=JSON.stringify(s)
				if s["node"]=="visit_lucien" and not negative_checked:
					var low=s.duplicate(true);low["web"]["bonds"]["lucien"]["trust"]=0
					var low_view=adapter.view(low)
					if not _check(low_view.get("ok",false),"Low-trust source view refused"):break
					for option in low_view["scene"]["options"]:
						if not _check(option["selector"]["choiceId"]!="visit_lucien.01" and not option["supported"],"Unreachable low trust exposed retention"):break
					if not _check(not adapter.apply(low,_choice("visit_lucien.01"),_rng).get("ok",false),"Unavailable retention accepted"):break
					var high=s.duplicate(true);high["web"]["bonds"]["lucien"]["trust"]=2
					if not _check(not adapter.apply(high,_choice("visit_lucien.01"),_rng).get("ok",false),"Unverified delivery bond route accepted"):break
					var gate=s.duplicate(true);gate["place"]="gate"
					if not _check(not adapter.apply(gate,_choice("visit_lucien.01"),_rng).get("ok",false),"Unverified location accepted"):break
					negative_checked=true
				if step["view"]!=null and not _view(adapter,s,step["view"],at):break
				if action.has("place"):
					r=engine.apply(s,_visit(action["place"]),_rng)
				else:
					var selector=_choice(action["choiceId"])
					var unknown=_choice("unverified.revisit")
					if s["node"]=="hub":
						if not _check(not adapter.enter(s,unknown).get("ok",false),"Unknown entry accepted "+at):break
						var status:Dictionary=adapter.entry_status(s,selector)
						if not _check(status.get("ok",false),"Entry guard failed "+at+" "+JSON.stringify(status)):break
						r=adapter.enter(s,selector)
					else:
						if not _check(not adapter.apply(s,unknown,_rng).get("ok",false),"Unknown source action accepted "+at):break
						r=adapter.apply(s,selector,_rng)
				if not _check(r.get("ok",false),"Transition failed "+at+" "+r.get("error","")):break
				if not _check(JSON.stringify(s)==original and r.get("rngCalls",0)==0,"Input mutation or RNG "+at):break
				s=r["state"]
				if not _groups(s,step["after"],at):break
				actions+=1
			if not error.is_empty():break
			if not _check(s["node"]=="hub","Trace failed to return to real city"):break
			if s["flags"].get("Lucien_Transferred",false) and not _check(not s["flags"].has("prayer") and s["flags"]["prayerRead"] and not s["flags"].has("Lucien_ForeheadTestimony") and not s["Knowledge"]["private_prayer_kept"] and s["canon336"]["companionsLost"]["lucien"],"Custody loss incorrectly retained testimony"):break
			if s["flags"].get("Lucien_ForeheadTestimony",false) and not _check(s["Knowledge"]["private_prayer_kept"] and not s["Knowledge"]["cards"].has("LUC_02"),"Low-trust reading granted source-history card"):break
			traces+=1
		if not error.is_empty():break
		contexts+=1
	_check(contexts==fixture["totals"]["contexts"] and traces==fixture["totals"]["traces"] and actions==fixture["totals"]["transitions"] and views==fixture["totals"]["views"] and rng_calls==0 and negative_checked,"Unexpected coverage, negative case or RNG")
	_finish()
func _finish()->void:
	if error.is_empty():
		print("PASS G2 prayer revisit: ",contexts," contexts, ",traces," actual traces, ",actions," exact full group transitions, ",views," views, zero RNG and guarded orders")
		quit(0)
	else:printerr("FAIL G2 prayer revisit: "+error);quit(1)
