extends RefCounted
## G2 chapter-one city projection for a built, identified v3.7.5 snapshot.
## Only place visits are executable here. Story choices are real visible JS
## options but their actions remain unsupported until their domain is routed.
## No player state mutation, RNG, save I/O, editor execution or new choice IDs.

class Missing:
	extends RefCounted

var _missing = Missing.new()
var _book: Dictionary
var _content: Dictionary
var _project: Dictionary
var _world: Dictionary
var _systems: Dictionary
var _chapter: Dictionary
var _lines: Dictionary
var _rules: Dictionary
var _places: Dictionary
var _windows: Dictionary
var _hours: Array
var _hub: Dictionary
var _chapter_nodes: Dictionary={}
var _error: String=""
var _source_error: String=""

func _init(book: Dictionary) -> void:
	_book=book
	if book.get("format")!="venus-dream" or book.get("schemaVersion")!=1 or book.get("version")!="3.7.5":
		_source_error="Unsupported G2 city snapshot identity."
		return
	for key in ["content","project"]:
		if not book.get(key) is Dictionary:
			_source_error="Missing G2 city "+key
			return
	_content=book["content"]
	_project=book["project"]
	for key in ["world","systems","chapter","dialogue","edition","actors","defaults","variants"]:
		if not _content.get(key) is Dictionary:
			_source_error="Missing G2 city content/"+key
			return
	_world=_content["world"]
	_systems=_content["systems"]
	_chapter=_content["chapter"]
	_lines=_content["dialogue"]
	for key in ["places","windows","district","houses","visits","streets","situations"]:
		if not _world.get(key) is Dictionary:
			_source_error="Missing G2 city world/"+key
			return
	if not _world.get("hours") is Array or _world["hours"].size()!=7 or not _world.get("headlines") is Array or _world["headlines"].size()!=7:
		_source_error="Unsupported G2 watch calendar."
		return
	_hours=_world["hours"].duplicate()
	_places=_world["places"].duplicate(true)
	_windows=_world["windows"].duplicate(true)
	_windows["gate"]=_hours.size()-1
	for key in ["library","orders","merchant"]:
		if not _is_integer(_windows.get(key)):
			_source_error="Invalid G2 city deadline "+key
			return
	for key in ["zones","actors","events","patches"]:
		if not _project.get(key) is Array:
			_source_error="Missing G2 city project/"+key
			return
	# installWorld() replaces labels/coordinates and adds authored zones (e.g. z2_port).
	for zone in _project["zones"]:
		if not zone is Dictionary or not zone.get("id") is String or not zone.get("name") is String or not zone.get("desc") is String:
			_source_error="Invalid G2 city zone."
			return
		_places[zone["id"]]=[zone["name"],zone.get("x"),zone.get("y"),zone["desc"]]
	for key in _places:
		if not _places[key] is Array or _places[key].size()!=4:
			_source_error="Invalid G2 city place "+str(key)
			return
	if not _places.has("guild") or not _places.has("gate"):
		_source_error="City boundaries missing."
		return
	_rules=_project.get("rules337",_content["edition"].get("rules337",{}))
	if not _rules.get("gates") is Dictionary or not _rules.get("shortSites") is Array:
		_source_error="Invalid G2 city rules."
		return
	if not _content.get("scenes") is Array:
		_source_error="Missing G2 city scenes."
		return
	for row in _content["scenes"]:
		if not row is Dictionary or not row.get("id") is String:
			_source_error="Invalid G2 source scene ID."
			return
		_chapter_nodes[row["id"]]=true
		if row["id"]=="hub":
			_hub=row
	for event in _project["events"]:
		if not event is Dictionary or not event.get("nodes") is Array:
			_source_error="Invalid G2 event node index."
			return
		for row in event["nodes"]:
			if not row is Dictionary or not row.get("id") is String:
				_source_error="Invalid G2 authored scene ID."
				return
			_chapter_nodes["ink:"+row["id"]]=true
	# Source/core.js combatScene() builds these three chapter-one scenes dynamically.
	for id in ["drill","ferry","report"]:
		_chapter_nodes[id]=true
	if _hub.is_empty() or _hub.get("kind")!="city" or not _hub.get("choices") is Array or not _hub.get("cast") is Array:
		_source_error="Unsupported G2 hub scene."

func _begin() -> bool:
	_error=_source_error
	return _error.is_empty()

func _fail(message: String) -> Variant:
	if _error.is_empty():
		_error=message
	return _missing

func _state_result(state: Dictionary) -> Dictionary:
	return {"ok":_error.is_empty(),"state":state,"error":_error}

func _read_result(data: Dictionary) -> Dictionary:
	data["ok"]=_error.is_empty()
	data["error"]=_error
	return data

func _is_missing(v: Variant) -> bool:
	return typeof(v)==TYPE_OBJECT and v==_missing

func _is_number(v: Variant) -> bool:
	return v is int or v is float

func _is_integer(v: Variant) -> bool:
	return _is_number(v) and is_finite(float(v)) and floor(float(v))==float(v)

func _truth(v: Variant) -> bool:
	if _is_missing(v) or v==null:
		return false
	if v is bool:
		return v
	if _is_number(v):
		return v!=0
	if v is String:
		return not v.is_empty()
	if v is Array or v is Dictionary:
		return true # JavaScript does not consider empty containers false.
	return false

func _own(v: Variant,key: Variant) -> Variant:
	if v is Dictionary and v.has(key):
		return v[key]
	if v is Array and _is_integer(key) and int(key)>=0 and int(key)<v.size():
		return v[int(key)]
	return _missing

func _read_path(s: Dictionary,path: String) -> Variant:
	var v: Variant=s
	for part in path.split("."):
		v=_own(v,part)
	return v

func _flag(s: Dictionary,key: String) -> bool:
	return _truth(_read_path(s,"flags."+key))

func _zero(v: Variant) -> Variant:
	return v if _truth(v) else 0

func _eq(a: Variant,b: Variant) -> bool:
	if _is_missing(a) or _is_missing(b):
		return _is_missing(a) and _is_missing(b)
	if _is_number(a) and _is_number(b):
		return a==b
	return typeof(a)==typeof(b) and a==b

func _read(v: Variant,s: Dictionary) -> Variant:
	if v is Array:
		var out: Array=[]
		for item in v:
			if item is Dictionary and item.has("$spread"):
				var values: Variant=_read(item["$spread"],s)
				if not values is Array:
					return _fail("Unsupported G2 array spread.")
				out.append_array(values)
			else:
				out.append(_read(item,s))
		return out
	if not v is Dictionary:
		return v
	if v.has("$get"):
		if v.size()!=1 or not v["$get"] is String:
			return _fail("Invalid G2 $get.")
		return _read_path(s,v["$get"])
	if v.has("$context"):
		if v.size()!=1 or not v["$context"] is String:
			return _fail("Invalid G2 $context.")
		return _context(v["$context"],s)
	if v.has("$index"):
		var ix: Variant=v["$index"]
		if v.size()!=1 or not ix is Array or ix.size()!=2:
			return _fail("Invalid G2 $index.")
		return _own(_read(ix[0],s),_read(ix[1],s))
	if v.has("$if"):
		var args: Variant=v["$if"]
		if v.size()!=1 or not args is Array or args.size()!=3:
			return _fail("Invalid G2 $if.")
		return _read(args[1] if _truth(_read(args[0],s)) else args[2],s)
	if v.has("$op"):
		var args: Variant=v["$op"]
		if v.size()!=1 or not args is Array or args.size()<2:
			return _fail("Invalid G2 $op.")
		var a: Variant=_read(args[1],s)
		var op: Variant=args[0]
		if op=="!" and args.size()==2:
			return not _truth(a)
		if args.size()!=3:
			return _fail("Invalid G2 binary operation.")
		if op=="&&":
			return _read(args[2],s) if _truth(a) else a
		if op=="||":
			return a if _truth(a) else _read(args[2],s)
		var b: Variant=_read(args[2],s)
		match op:
			"===": return _eq(a,b)
			"includes":
				if _is_missing(a) or a==null: return false
				if a is Array: return a.any(func(item): return _eq(item,b))
				if a is String and b is String: return a.contains(b)
				return _fail("Unsupported G2 includes.")
			"+":
				if a is String and b is String: return a+b
				if _is_number(a) and _is_number(b): return a+b
				return _fail("Unsupported G2 sum.")
			"-","%","<",">","<=",">=":
				if not _is_number(a) or not _is_number(b):
					# Missing operands in a comparison never satisfy the pinned numeric gates.
					if (_is_missing(a) or _is_missing(b)) and op in ["<",">","<=",">="]: return false
					return _fail("Unsupported G2 numeric operation.")
				match op:
					"-": return a-b
					"%": return fmod(a,b) if b!=0 else _fail("G2 remainder by zero.")
					"<": return a<b
					">": return a>b
					"<=": return a<=b
					">=": return a>=b
			_: return _fail("Unsupported G2 operator "+str(op))
		return _fail("Unsupported G2 expression.")
	var object: Dictionary={}
	for key in v:
		if str(key).begins_with("$"):
			return _fail("Unsupported G2 expression "+str(key))
		object[key]=_read(v[key],s)
	return object

func _short(s: Dictionary) -> bool:
	var used: Variant=_read_path(s,"WorldState.shortUsed")
	if not _is_missing(used) and not used is Array:
		_fail("Invalid G2 short-action state.")
		return false
	return int(s["actions"])<_windows["gate"] and not _flag(s,"departure") and (_is_missing(used) or not used.has(s["actions"]))

func _site(s: Dictionary,id: String) -> Variant:
	var actor: Dictionary={}
	for row in _project["actors"]:
		if row.get("id")==id:
			actor=row
			break
	if actor.is_empty() and not _content["actors"]["companions"].has(id):
		return null
	if id=="vera" and (_flag(s,"Vera_SelfSave") or _eq(_read_path(s,"web.visits.vera"),-1)):
		return null
	if s["life"]["team"].has(id):
		return s["place"]
	var at=int(s["actions"])
	if not actor.is_empty():
		var plan: Variant=actor.get("profile",{}).get("plan")
		if not plan is Array:
			return _fail("Unsupported actor schedule "+id)
		if at>=plan.size():
			return null
		var site: Variant=plan[at].get("site")
		return site if _truth(site) else null
	if id=="elin" and at>=4 and _flag(s,"truce"):
		return null
	if id=="lucien" and _flag(s,"delivered"):
		return "temple"
	var routine: Variant=_chapter.get("routines",{}).get(id,[])
	return routine[at][0] if at<routine.size() else null

func _context(key: String,s: Dictionary) -> Variant:
	if key.begins_with("window."):
		return _own(_windows,key.substr(7))
	if key.begins_with("gate."):
		return _own(_rules["gates"],key.substr(5))
	if key.begins_with("site."):
		return _site(s,key.substr(5))
	match key:
		"hasPrayer335": return _flag(s,"prayer") and not _flag(s,"prayerGiven") and not _eq(_read_path(s,"web.visits.lucien"),-1)
		"canDream","canTrade","patrol": return _read(_systems.get(key),s)
		"trusted": return _read(_systems.get("trustedByElin"),s)
		"short": return _short(s)
		"places": return _places
		"place": return s.get("place","guild")
		"hours": return _hours
		"situations": return _world["situations"]
		"headlines": return _read(_world["headlines"][int(s["actions"])],s)
		_: return _fail("Unsupported G2 city context "+key)

func _chapter_state(s: Dictionary, require_hub: bool=false) -> bool:
	if not s.get("node") is String or not _chapter_nodes.has(s["node"]) or (require_hub and s["node"]!="hub") or _truth(s.get("arc")):
		_fail("G2 city view is limited to chapter one"+(" hub." if require_hub else "."))
		return false
	if not _is_integer(s.get("actions")) or s["actions"]<0 or s["actions"]>_windows["gate"] or not _places.has(s.get("place")):
		_fail("Invalid G2 hub clock or place.")
		return false
	for key in ["flags","hidden","relation","life","web","pack"]:
		if not s.get(key) is Dictionary:
			_fail("G2 hub needs the native state map "+key)
			return false
	for key in ["work"]:
		if not s["life"].get(key) is Dictionary:
			_fail("G2 hub needs life/"+key)
			return false
	if not s["life"].get("team") is Array:
		_fail("G2 hub needs life/team.")
		return false
	for key in ["bonds","visits","cases","renown","posts"]:
		if not s["web"].get(key) is Dictionary:
			_fail("G2 hub needs web/"+key)
			return false
	if not s["pack"].get("bag") is Dictionary:
		_fail("G2 hub needs pack/bag.")
		return false
	return true

func clock_projection(state: Dictionary) -> Dictionary:
	if not _begin():
		return _state_result(state.duplicate(true))
	if not state.get("node") is String or not _chapter_nodes.has(state["node"]) or _truth(state.get("arc")):
		_fail("G2 clock is a chapter-one state projection.")
		return _state_result(state.duplicate(true))
	var next=state.duplicate(true)
	var a=int(next["actions"]) if _is_integer(next.get("actions")) else 0
	a=clampi(a,0,int(_windows["gate"]))
	next["actions"]=a
	next["day"]=mini(3,1+int(floor(a/2.0)))
	next["slot"]=2 if a==6 else a%2
	if not _places.has(next.get("place")):
		next["place"]="guild"
	if next["node"]=="hub" and a==6:
		next["place"]="gate"
	if not next.get("news") is Array:
		next["news"]=[]
	if next["node"]=="hub" and next["news"].is_empty():
		var headline: Variant=_context("headlines",next)
		if not headline is String:
			_fail("Invalid G2 hub headline.")
		else:
			next["news"].append({"at":a,"message":headline})
	return _state_result(next if _error.is_empty() else state.duplicate(true))

func visit_place(state: Dictionary,id: String) -> Dictionary:
	if not _begin():
		return _state_result(state.duplicate(true))
	if state.get("node")!="hub" or _truth(state.get("arc")) or not _is_integer(state.get("actions")) or state["actions"]<0 or state["actions"]>=_windows["gate"] or not _places.has(id):
		_fail("Cannot move to that city district at this watch.")
		return _state_result(state.duplicate(true))
	var next=state.duplicate(true)
	next["place"]=id
	return _state_result(next)

func _district_leads(s: Dictionary,key: String) -> Array:
	var out: Array=[]
	if s["actions"]>=_windows["gate"]:
		return out
	var a=int(s["actions"])
	var web=s["web"]
	var lines=_lines["leads"]
	for id in _world["visits"]:
		if a>=2 and a<4 and _flag(s,id+"Met") and not _truth(web["visits"].get(id)) and _eq(key,_site(s,id)):
			var bond: Variant=web["bonds"].get(id)
			if not bond is Dictionary or not _is_number(bond.get("trust")):
				_fail("Missing G2 visit relationship "+id)
				return []
			var loc=_world["visits"][id]
			out.append({"choiceId":"hub.visit_"+id,"to":"visit_"+id,"text":_content["actors"]["faces"][id][0]+" · "+loc[1],"hint":lines["note"]+(lines["note_2"] if bond["trust"]<1 else "私下談談"),"cost":1})
	for id in _world["houses"]:
		var house=_world["houses"][id]
		if house[1]==key and not _truth(web["posts"].get(id)) and _zero(web["renown"].get(id))>=2:
			out.append({"choiceId":"hub.post_"+id,"to":"post_"+id,"text":lines["note_3"]+house[2],"hint":house[3],"cost":1})
	for id in _world["streets"]:
		var street=_world["streets"][id]
		if street[2]==key and not _truth(web["cases"].get(id)) and _short(s):
			out.append({"choiceId":"hub.case_"+id,"to":"case_"+id,"text":street[3],"hint":street[0]+" · "+street[1],"cost":1})
	return out

func _district(s: Dictionary) -> Dictionary:
	var data=_world["district"]
	if s["actions"]==_windows["gate"]:
		return {"opts":[],"note":data["closed"]}
	var opts: Array=[]
	var late: Array=[]
	var note: Variant=""
	for source in data["routes"].get(s["place"],[]):
		if not _truth(_read(source.get("when"),s)):
			continue
		if _truth(source.get("note")):
			note=_read(source["note"],s)
		else:
			var choice=source.duplicate(true)
			for key in ["when","note","late"]: choice.erase(key)
			var entry: Variant=_read(choice,s)
			if _truth(source.get("late")): late.append(entry)
			else: opts.append(entry)
	opts.append_array(_district_leads(s,s["place"]))
	opts.append_array(late)
	if not note is String:
		_fail("Unsupported G2 district note.")
	return {"opts":opts,"note":note if _truth(note) else data["empty"] if opts.is_empty() else ""}

func _stage_options(s: Dictionary,stage: String,district: Dictionary) -> Array:
	var result: Array=[]
	for c in _hub["choices"]:
		if c.get("stage","")!=stage:
			continue
		if c.has("when") and not _truth(_read(c["when"],s)):
			continue
		if c.has("provide"):
			if stage!="" or c["provide"]!="district":
				_fail("Unsupported G2 hub choice provider.")
				return []
			result.append_array(district["opts"])
			continue
		var row=c.duplicate(true)
		for key in ["stage","when","provide"]: row.erase(key)
		var choice: Variant=_read(row,s)
		var cond: Variant=choice.get("cond")
		if not (cond is bool and not cond):
			result.append(choice)
	return result

func _v_match(s: Dictionary,r: Dictionary) -> bool:
	var k: Variant=r.get("key")
	var t: Variant=r.get("type")
	if not k is String or not t is String or not _is_number(r.get("value")):
		_fail("Invalid G2 authored event condition.")
		return false
	var q: Variant=s.get("quill",{})
	if not q is Dictionary:
		_fail("Invalid G2 event memory.")
		return false
	var v: Variant
	match t:
		"memory": v=q.get("recall",{}).get(k)
		"present": v=_eq(_site(s,k),s["place"])
		"tag": v=q.get("tags",{}).get("$"+k)
		"flag": v=s["flags"].get(k)
		"mate": v=s["life"]["team"].has(k)
		"done": v=q.get("done",{}).get(k)
		"job": v=s.get("job")==k
		"at": v=s["actions"]
		"gold": v=s.get("gold")
		"rel": v=s["relation"].get(k,q.get("bonds",{}).get(k))
		"rep": v=s["web"]["renown"].get(k)
		"h": v=s["hidden"].get(k)
		"attr": v=s.get("attr",{}).get(k)
		"item": v=s["pack"]["bag"].get(k)
		_: 
			_fail("Unsupported G2 event condition "+t)
			return false
	if t in ["tag","flag","memory","present","mate","done","job"]:
		return _truth(v)==_truth(r["value"])
	v=_zero(v)
	if not _is_number(v):
		_fail("Invalid G2 event numeric condition.")
		return false
	match r.get("op"):
		"=": return _eq(v,r["value"])
		"<=": return v<=r["value"]
		">=": return v>=r["value"]
		_:
			_fail("Unsupported G2 event comparison.")
			return false

func _before_last_two(opts: Array,row: Dictionary) -> void:
	opts.insert(maxi(0,opts.size()-2),row)

func _custom_offers(s: Dictionary,opts: Array) -> void:
	if not _flag(s,"registered") or _flag(s,"departure") or s["actions"]>=_windows["gate"]:
		return
	var q=s.get("quill",{})
	if not q is Dictionary:
		_fail("Invalid G2 event memory.")
		return
	for e in _project["events"]:
		if e["place"]!=s["place"] or (e["id"]=="knock" and not _chapter["knockSlots"].has(s["actions"])) or s["actions"]<e["start"] or s["actions"]>e["stop"] or _truth(q.get("done",{}).get(e["id"])):
			continue
		if not e["when"].all(func(rule): return _v_match(s,rule)):
			continue
		if e["nodes"].is_empty() or not _is_integer(e["stop"]) or e["stop"]<0 or e["stop"]>=_content["defaults"]["V"]["times"].size():
			_fail("Unsupported G2 event entry "+e["id"])
			return
		_before_last_two(opts,{"choiceId":"hub.ink."+e["id"],"to":"ink:"+e["nodes"][0]["id"],"text":"✦ "+e["title"],"free":true,"hint":("暮色限定" if e["id"]=="knock" else "地方事件")+_lines["vScene"]["hub"]+_content["defaults"]["V"]["times"][int(e["stop"])]+"（含）"})

func _tell_hub(s: Dictionary,opts: Array) -> void:
	var d=_lines["tell336"]
	if _flag(s,"registered") and not _flag(s,"departure") and s["actions"]<_windows["gate"]:
		if s["place"]=="temple" and s["actions"]==4 and _flag(s,"Loin_PrepaidDeath") and not _flag(s,"palmSeen"):
			_before_last_two(opts,{"to":"palm336","text":d["temple"],"free":true,"hint":d["hub"]+"抄錄桌旁"})
		if s["place"]=="inn" and _flag(s,"Vera_SelfSave") and not _flag(s,"ashesSeen"):
			_before_last_two(opts,{"to":"ash336","text":d["inn"],"free":true,"hint":d["hub"]+d["inn_2"]})
		if _flag(s,"miloShared") and _flag(s,"miloKept") and not _flag(s,"watchTold") and _eq(_site(s,"lorin"),s["place"]):
			_before_last_two(opts,{"to":"vowEcho336","text":d["miloShared"],"free":true,"hint":d["hub"]+d["miloShared_2"]})
	if s["place"]=="market" and s["actions"]<_windows["gate"] and _flag(s,"ferryPeace") and (_flag(s,"miloShared") or _flag(s,"teaLorin")) and s["life"]["team"].has("lorin") and not _flag(s,"boatAsked"):
		_before_last_two(opts,{"to":"boat336","text":d["hub_2"],"free":true,"hint":d["hub_3"]})

func _flow_hub(s: Dictionary,opts: Array) -> Array:
	if s["actions"]>=_windows["gate"]:
		return opts
	var d=_lines["flow337"]
	var room=_short(s)
	var filtered: Array=[]
	for row in opts:
		var short_site=false
		for site in _rules["shortSites"]:
			if str(row.get("to","")).begins_with(site):
				short_site=true
		if short_site:
			if not room: continue
			row.erase("cost")
			row.erase("free")
			row["hint"]=d["hub"]
		filtered.append(row)
	if s["place"]=="guild" and not _flag(s,"redClosed"):
		_before_last_two(filtered,{"to":"redNotice337","text":d["guild"],"hint":d["guild_2"] if room else d["guild_3"]})
	if s["place"]=="market" and room and not _flag(s,"merchantMet") and s["actions"]>0 and s["actions"]<5 and not _truth(_context("canTrade",s)):
		_before_last_two(filtered,{"to":"hub","text":d["market"],"flags":{"marketTip337":true},"short":true,"hint":d["note"]})
	if s["life"]["team"].has("lorin") and s.get("slot")==1 and _truth(s["pack"]["bag"].get("z2_tea")) and not _flag(s,"teaLorin"):
		_before_last_two(filtered,{"to":"hub","text":d["teaLorin"],"giveTea":true,"spend":"z2_tea","hint":d["teaLorin_2"]})
	for row in filtered:
		if row.get("to")=="drill":
			row.erase("cost")
			row["hint"]=d["hub_2"]
		if _truth(row.get("flags",{}).get("firstAggression")):
			row["hint"]=d["note_4"]
		if row.has("roll"):
			_fail("Unsupported G2 hub roll display; native encounter rule required.")
	return filtered

func _hub_text(s: Dictionary) -> Dictionary:
	var title: Variant=_read(_hub["title"],s)
	var text: Variant=_read(_hub["text"],s)
	if not title is String or not text is String:
		_fail("Unsupported G2 city title or body.")
		return {}
	for change in _content["variants"].get("scenes",{}).get("hub",[]):
		if change.get("stage")=="chapter" and _truth(_read(change.get("when"),s)):
			for key in change:
				if key not in ["stage","when","append"]:
					_fail("Unsupported authored G2 hub variant change "+str(key))
					return {}
			for key in change.get("append",[]):
				if not _chapter["choices"].get(key) is String:
					_fail("Missing G2 hub variant line.")
					return {}
				text+="\n"+_chapter["choices"][key]
	return {"title":title,"speaker":_hub["speaker"],"text":text}

func district_options(s: Dictionary) -> Dictionary:
	if not _begin() or not _chapter_state(s,true):
		return _read_result({"options":[]})
	for patch in _project["patches"]:
		if patch.get("id")=="hub":
			_fail("G2 city does not yet apply authored hub patches.")
			return _read_result({"options":[]})
	for c in _hub["choices"]:
		if c.get("stage","") not in ["","goods","interlude","siege"]:
			_fail("Unsupported G2 hub option stage.")
			return _read_result({"options":[]})
	var district=_district(s)
	var rows=_stage_options(s,"",district)
	rows.append_array(_stage_options(s,"goods",district))
	_custom_offers(s,rows)
	_tell_hub(s,rows)
	rows.append_array(_stage_options(s,"interlude",district))
	rows=_flow_hub(s,rows)
	rows.append_array(_stage_options(s,"siege",district))
	var result: Array=[]
	var seen: Dictionary={}
	var mapped: Dictionary={}
	for row in rows:
		if not row is Dictionary or not row.get("to") is String or not row.get("text") is String:
			_fail("Unsupported G2 hub choice shape.")
			break
		var selector: Dictionary={}
		if row.get("choiceId") is String:
			var id: String=row["choiceId"]
			if seen.has(id):
				_fail("Ambiguous G2 choice ID "+id)
				break
			seen[id]=true
			selector={"kind":"choice","choiceId":id}
		else:
			var pair=JSON.stringify([row.get("key"),row["to"]])
			var occurrence=int(mapped.get(pair,0))
			mapped[pair]=occurrence+1
			selector={"kind":"dynamic","key":row.get("key"),"to":row["to"],"occurrence":occurrence}
		result.append({"selector":selector,"label":row["text"],"to":row["to"],"hint":row.get("hint",""),"available":true,"supported":false,"reason":"G2 domain action not authorized by the city projection.","source":row})
	var text=_hub_text(s)
	var locations: Array=[]
	for id in _places:
		var loc=_places[id]
		var can_visit=s["actions"]<_windows["gate"]
		locations.append({"id":id,"label":loc[0],"description":loc[3],"x":loc[1],"y":loc[2],"selector":{"kind":"visit","placeId":id},"available":can_visit,"supported":can_visit,"current":s["place"]==id,"reason":"" if can_visit else "City gate closed."})
	return _read_result({"options":result if _error.is_empty() else [],"places":locations if _error.is_empty() else [],"note":district["note"],"title":text.get("title",""),"speaker":text.get("speaker",""),"text":text.get("text","")})

func _agenda_row(s: Dictionary, rows: Array,id: String,title: String,place_id: String,until: int,done: bool,detail: String,miss: String,steps: int=1,ready: bool=true) -> void:
	var remaining=until-int(s["actions"])
	var status="完成" if done else "錯過" if remaining<steps else "離城" if _flag(s,"departure") else "待機" if not ready else "限時" if remaining==steps else "可行動"
	rows.append({"id":id,"title":title,"place":place_id,"until":until,"state":status,"detail":miss if status=="錯過" else detail})

func _agenda(s: Dictionary) -> Array:
	var d=_lines["agenda"]
	var rows: Array=[]
	var a=int(s["actions"])
	var at_inn=a>=_windows["library"]
	var trade_value: Variant=_context("canTrade",s)
	var can_trade=_truth(trade_value)
	# In JS an undefined final operand triggers add(...,ready=true)'s default,
	# unlike explicit false. Preserve that historical agenda/offer distinction.
	var trade_ready=a>=1 and (can_trade or _is_missing(trade_value))
	var can_dream=_truth(_context("canDream",s))
	_agenda_row(s,rows,"book",d["note"],"library",_windows["library"],_flag(s,"copy"),d["copy"] if _flag(s,"copy") else d["archive"] if _flag(s,"archive") else d["archive_2"],d["note_2"] if a<2 else d["note_3"],1 if _flag(s,"archive") else 2)
	_agenda_row(s,rows,"philo",d["note_4"],"inn" if at_inn else "library",_windows["orders"],_flag(s,"philoMet"),d["philoMet"] if _flag(s,"philoMet") else d["philoMet_2"] if at_inn else d["philoMet_3"],d["philoMet_4"])
	_agenda_row(s,rows,"truce","暫緩討伐","yard",_windows["orders"],_flag(s,"truce"),d["truce"] if _flag(s,"truce") else d["elinMet"] if not _flag(s,"elinMet") else d["elinMet_2"] if _truth(_context("trusted",s)) else d["elinMet_3"],d["note_5"] if a<4 else d["note_6"],1 if _flag(s,"elinMet") else 2)
	_agenda_row(s,rows,"merchant","肖像畫商","market",_windows["merchant"],_flag(s,"merchantMet"),d["merchantMet"] if _flag(s,"merchantMet") else d["merchantMet_2"] if a<1 else d["merchantMet_3"] if can_trade else d["merchantMet_4"],d["note_7"] if a<5 else d["note_8"],2 if a>=1 and not can_trade else 1,trade_ready)
	_agenda_row(s,rows,"soup",d["note_9"],"gate" if _flag(s,"soup") else "temple",_windows["gate"],_flag(s,"delivered"),d["delivered"] if _flag(s,"delivered") else d["soup"] if _flag(s,"soup") else d["soup_2"],d["soup_3"] if _flag(s,"soup") else d["soup_4"],1 if _flag(s,"soup") else 2)
	if can_dream or _flag(s,"dreamSide"):
		_agenda_row(s,rows,"dream","閣樓的夢","inn",_windows["gate"],_flag(s,"dreamSide"),d["dreamSide"] if _flag(s,"dreamSide") else d["dreamSide_2"],d["dreamSide_3"],1,a%2==1)
	return rows

func _warnings(s: Dictionary) -> Array:
	var a=int(s["actions"])
	if a>=_windows["gate"] or _flag(s,"departure") or not _flag(s,"registered"):
		return []
	var d=_lines["warnings"]
	var out: Array=[]
	if a==0 and not _flag(s,"archive"): out.append(d["archive"])
	if a==1: out.append(d["note"])
	if a==2 and not _flag(s,"elinMet"): out.append(d["elinMet"])
	if a==3:
		if not _truth(_read_path(s,"quill.done.vow")) and _project["events"].any(func(e): return e["id"]=="vow"):
			out.append(d["vow"])
		if not _flag(s,"truce"):
			out.append(d["elinMet_2"] if _flag(s,"elinMet") else d["elinMet_3"])
		if not _flag(s,"philoMet"):
			out.append(d["philoMet"])
	if a==3 and not _flag(s,"merchantMet") and not _truth(_context("canTrade",s)):
		out.append(d["merchantMet"])
	if a==4 and not _flag(s,"soup"):
		out.append(d["soup"])
	if a==4 and not _flag(s,"merchantMet") and _truth(_context("canTrade",s)):
		out.append(d["merchantMet_2"])
	if a==5:
		out.append(d["truce"] if _flag(s,"truce") else d["truce_2"])
		if _flag(s,"soup") and not _flag(s,"delivered"): out.append(d["soup_2"])
		if _truth(_context("canDream",s)) and not _flag(s,"dreamSide"): out.append(d["dreamSide"])
	return out

func schedule(s: Dictionary) -> Dictionary:
	if not _begin() or not _chapter_state(s):
		return _read_result({"events":[],"warnings":[],"watches":[]})
	if not s.get("history") is Array:
		_fail("G2 schedule needs history.")
		return _read_result({"events":[],"warnings":[],"watches":[]})
	var events=_agenda(s)
	var warnings=_warnings(s)
	var patrol: Variant=_context("patrol",s)
	var headline: Variant=_context("headlines",s)
	var situation: Variant=_own(_world["situations"],patrol)
	if not headline is String or not patrol is String or not situation is String:
		_fail("Invalid G2 city bulletin or patrol.")
	var watches: Array=[]
	var steps=["公會受理西郊委託","畫商抵達橋頭","古籍館封館","騎士整裝，北上船隻即將離港","騎士在橋頭待命" if _flag(s,"truce") else "騎士出兵，北上船隻離港","畫商收攤","守約至入夜，須出城" if _flag(s,"truce") else "騎士破門，須出城"]
	var a=int(s["actions"])
	for i in range(_hours.size()):
		var text: Variant=null
		for action in s["history"]:
			if _truth(action.get("time")) and _eq(action.get("at"),i):
				text=action.get("text")
				break
		watches.append({"watch":i,"label":_hours[i],"mark":"現在" if i==a else "已過" if i<a else "","step":steps[i],"actionText":text})
	return _read_result({"events":events if _error.is_empty() else [],"warnings":warnings if _error.is_empty() else [],"watches":watches if _error.is_empty() else [],"patrol":patrol if _error.is_empty() else null,"situation":situation if _error.is_empty() else null,"headline":headline if _error.is_empty() else null,"clock":{"actions":a,"day":s.get("day"),"slot":s.get("slot"),"mainAvailable":a<_windows["gate"] and not _flag(s,"departure"),"shortAvailable":_short(s)}})

func event_changes(before: Dictionary,after: Dictionary) -> Dictionary:
	# Only returns existing chronicle events. Action reducer remains responsible
	# for appending these and any time-action bulletin; this function is pure.
	if not _begin() or not _chapter_state(before) or not _chapter_state(after):
		return _read_result({"news":[]})
	if not _flag(before,"registered") or _flag(before,"departure"):
		return _read_result({"news":[]})
	var old=_agenda(before)
	var news: Array=[]
	if _flag(after,"departure"):
		var remaining: PackedStringArray=[]
		for event in old:
			if event["state"] not in ["完成","錯過"]:
				remaining.append(event["title"])
		if not remaining.is_empty():
			news.append({"at":after["actions"],"message":_lines["eventChanges"]["message"]+"、".join(remaining)})
	else:
		var prior: Dictionary={}
		for event in old: prior[event["id"]]=event["state"]
		for event in _agenda(after):
			if prior.get(event["id"])!=event["state"] and event["state"] in ["完成","錯過"]:
				news.append({"at":after["actions"],"message":event["title"]+" · "+event["state"]+"。"+event["detail"]})
	return _read_result({"news":news if _error.is_empty() else []})

# Host-facing view contract; keep district_options public for independent tests.
func view(state: Dictionary) -> Dictionary:
	var result=district_options(state)
	if not result["ok"]:
		return {"ok":false,"scene":{},"error":result["error"]}
	return {"ok":true,"scene":{"node":"hub","title":result["title"],"speaker":result["speaker"],"text":result["text"],"actorIds":_hub["cast"].duplicate(),"options":result["options"]},"error":""}

func location_options(state: Dictionary) -> Dictionary:
	var result=district_options(state)
	return {"ok":result["ok"],"options":result.get("places",[]),"error":result["error"]}
