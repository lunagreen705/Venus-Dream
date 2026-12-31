extends SceneTree
const City=preload("res://runtime/chapter1/city_schedule.gd")
var error_message: String=""
var view_count: int=0
var visit_count: int=0
var transition_count: int=0
var choice_count: int=0

func _initialize() -> void:
	call_deferred("_run")

func _check(ok: bool,message: String) -> bool:
	if not ok and error_message.is_empty():
		error_message=message
	return ok

func _same(a: Variant,b: Variant) -> bool:
	if (a is int or a is float) and (b is int or b is float):
		return a==b
	if typeof(a)!=typeof(b):
		return false
	if a is Dictionary:
		if a.size()!=b.size(): return false
		for key in a:
			if not b.has(key) or not _same(a[key],b[key]): return false
		return true
	if a is Array:
		if a.size()!=b.size(): return false
		for i in range(a.size()):
			if not _same(a[i],b[i]): return false
		return true
	return a==b

func _read(path: String) -> Dictionary:
	var f=FileAccess.open(path,FileAccess.READ)
	if f==null: return {}
	var parsed: Variant=JSON.parse_string(f.get_as_text())
	return parsed if parsed is Dictionary else {}

func _finish() -> void:
	if not error_message.is_empty():
		printerr("FAIL G2 city: "+error_message)
		quit(1)
	else:
		print("PASS G2 city: ",view_count," actual hub views, ",choice_count," ordered option comparisons, ",visit_count," free/closed/invalid visits, ",transition_count," eventChanges transitions (all from true JS source)")
		quit(0)

func _run() -> void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:
		printerr("Usage -- SNAPSHOT CITY-REFERENCE")
		quit(1)
		return
	var book=_read(args[0])
	var f=_read(args[1])
	if not _check(not book.is_empty() and not f.is_empty() and f["format"]=="venus-g2-city-js-reference" and FileAccess.get_sha256(args[0])==f["source"]["snapshotSha256"],"Invalid snapshot/reference identity."):
		_finish()
		return
	var city=City.new(book)
	for row in f["states"]:
		var state: Dictionary=row["state"]
		var original=state.duplicate(true)
		var label: String=row["label"]
		var clock=city.clock_projection(state)
		if not _check(clock["ok"] and _same(clock["state"],row["clock"]),label+" clock differs: "+clock["error"]):
			_finish();return
		var schedule=city.schedule(state)
		if not _check(schedule["ok"],label+" schedule: "+schedule["error"]):
			_finish();return
		for key in ["events","warnings","headline","patrol","watches"]:
			if not _check(_same(schedule[key],row["schedule"][key]),label+" schedule "+key+" differs. actual="+JSON.stringify(schedule[key])+" expected="+JSON.stringify(row["schedule"][key])):
				_finish();return
		if not _check(schedule["clock"]["shortAvailable"]==row["schedule"]["shortAvailable"],label+" short watch differs."):
			_finish();return
		for visit in row["visits"]:
			var result=city.visit_place(state,visit["id"])
			if not _check(result["ok"]==visit["allowed"] and _same(result["state"],visit["expected"]),label+" visit "+visit["id"]+" differs. "+result["error"]):
				_finish();return
			visit_count+=1
		if not _check(_same(state,original),label+" projection/visit mutated state."):
			_finish();return
		for view in row["views"]:
			var current=view["state"]
			var prior=current.duplicate(true)
			var result=city.district_options(current)
			if not _check(result["ok"],label+" "+view["id"]+" view failed: "+result["error"]):
				_finish();return
			for key in ["title","speaker","text","note"]:
				if not _check(_same(result[key],view[key]),label+" "+view["id"]+" "+key+" differs. actual="+str(result[key])+" expected="+str(view[key])):
					_finish();return
			if not _check(result["options"].size()==view["options"].size(),label+" "+view["id"]+" option count actual "+str(result["options"].size())+" expected "+str(view["options"].size())+" actual labels "+JSON.stringify(result["options"].map(func(e):return e["label"]))):
				_finish();return
			for i in range(result["options"].size()):
				var actual=result["options"][i]
				var expected=view["options"][i]
				for key in ["selector","label","to","hint","source"]:
					if not _check(_same(actual[key],expected[key]),label+" "+view["id"]+" option "+str(i)+" "+key+" actual="+JSON.stringify(actual[key])+" expected="+JSON.stringify(expected[key])):
						_finish();return
				if not _check(actual["available"] and not actual["supported"],label+" visible unimplemented option was allowed for execution."):
					_finish();return
				choice_count+=1
			var host_view=city.view(current)
			if not _check(host_view["ok"] and _same(host_view["scene"]["actorIds"],view["actorIds"]) and _same(host_view["scene"]["options"],result["options"]),label+" host view adapter/actual cast differs."):
				_finish();return
			var locations=city.location_options(current)
			if not _check(locations["ok"] and locations["options"].size()==f["places"].size(),label+" location adapter count differs."):
				_finish();return
			for loc in locations["options"]:
				var original_loc=f["places"][loc["id"]]
				if not _check(loc["label"]==original_loc[0] and loc["description"]==original_loc[3] and loc["selector"]=={"kind":"visit","placeId":loc["id"]} and loc["available"]==(current["actions"]<6) and loc["supported"]==loc["available"],label+" location identity/gate differs."):
					_finish();return
			if not _check(_same(current,prior),label+" district view mutated state."):
				_finish();return
			view_count+=1
	for change in f["transitions"]:
		var a=change["before"].duplicate(true)
		var b=change["after"].duplicate(true)
		var result=city.event_changes(a,b)
		if not _check(result["ok"] and _same(result["news"],change["news"]),change["label"]+" eventChanges differs: "+result["error"]+" actual="+JSON.stringify(result["news"])+" expected="+JSON.stringify(change["news"])):
			_finish();return
		if not _check(_same(a,change["before"]) and _same(b,change["after"]),change["label"]+" eventChanges mutated state."):
			_finish();return
		transition_count+=1
	# Malformed clock repair is a projection test, never a claimed reachable outcome.
	for repair in f["clockCases"]:
		var result=city.clock_projection(repair["state"])
		if not _check(result["ok"] and _same(result["state"],repair["expected"]),"Malformed clock projection differs from JS: "+result["error"]):
			_finish();return
	# Negative synthetic data only, not asserted to be a reachable outcome.
	var outside=f["states"][0]["state"].duplicate(true)
	outside["node"]="unsupported.post-chapter"
	if not _check(not city.district_options(outside)["ok"] and not city.visit_place(outside,"guild")["ok"] and not city.schedule(outside)["ok"] and not city.clock_projection(outside)["ok"],"G2 city accepted a node beyond its supported hub."):
		_finish();return
	var bad=f["states"][0]["state"].duplicate(true)
	bad["arc"]={"part":3}
	if not _check(not city.schedule(bad)["ok"] and not city.clock_projection(bad)["ok"],"G2 city accepted a later-part state."):
		_finish();return
	_finish()
