extends RefCounted
## G2 limited Philo/folio event domain. Reads the portable snapshot, never
## fixture choices/state. Keep the shared city schedule hooks separate.
var book: Dictionary
var content: Dictionary
var core: RefCounted
var city: RefCounted
var last_error: String=""
var _missing: RefCounted=RefCounted.new()
const NODES=["philo","philo2","folio"]
const ENTRY=["hub.library.philo","hub.library.folio","hub.inn.philo"]
const CHOICE_FIELDS=["choiceId","text","to","h","rel","flags","trait","attr","skill","time","discover","free","hint","cond","when","stage"]
const PROLOGUE=["fire337","bowl337","spoon337","cloth337","salt337","dream1","dream2","past1","past2","past3","wake","guild","guild2"]
const EVENT_FLAGS=["notes","researchPact","sawManuscript","philoMet","archive","copy","Philo_Neologism"]

func _init(snapshot: Dictionary,state_core: RefCounted,city_adapter: RefCounted=null)->void:
	book=snapshot
	content=book.get("content",{})
	core=state_core
	city=city_adapter

func _reject(message:String)->Dictionary:
	last_error=message
	return {"ok":false,"error":message,"rngCalls":0}

func _truth(x:Variant)->bool:
	if x==null or (x is Object and x==_missing): return false
	if x is Array or x is Dictionary:return true
	if x is bool:return x
	if x is int or x is float:return x!=0
	if x is String:return not x.is_empty()
	return false

func _absent(x:Variant)->bool:
	return x is Object and x==_missing

func _own_value(obj:Variant,k:Variant)->Variant:
	var key:String=str(int(k)) if (k is int or k is float) and int(k)==k else str(k)
	if obj is Dictionary:return obj.get(key,_missing)
	if obj is Array and key.is_valid_int() and int(key)>=0 and int(key)<obj.size():return obj[int(key)]
	return _missing

func _lookup(frame:Dictionary,k:String)->Variant:
	var value:Variant=frame
	for piece in k.split("."):value=_own_value(value,piece)
	return value

func _eval(v:Variant,frame:Dictionary)->Variant:
	if v is Array:
		var items:Array=[]
		for row in v:items.append(_eval(row,frame))
		return items
	if not v is Dictionary:return v
	if v.has("$get") and v.size()==1 and v["$get"] is String:return _lookup(frame,v["$get"])
	if v.has("$context") and v.size()==1:
		var key:String=str(v["$context"])
		if key.begins_with("window."):
			return _own_value(content["world"]["windows"],key.trim_prefix("window."))
		if key=="places":return content["world"]["places"]
		if key=="place":return frame.get("place","guild")
		last_error="Unsupported event context "+key
		return _missing
	if v.has("$index") and v.size()==1 and v["$index"] is Array and v["$index"].size()==2:
		return _own_value(_eval(v["$index"][0],frame),_eval(v["$index"][1],frame))
	if v.has("$if") and v.size()==1 and v["$if"] is Array and v["$if"].size()==3:
		return _eval(v["$if"][1] if _truth(_eval(v["$if"][0],frame)) else v["$if"][2],frame)
	if v.has("$op") and v.size()==1 and v["$op"] is Array and v["$op"].size()>=2:
		var args:Array=v["$op"]
		var op:String=args[0]
		var left:Variant=_eval(args[1],frame)
		if op=="!" and args.size()==2:return not _truth(left)
		if args.size()!=3:
			last_error="Unsupported event operator arity"
			return _missing
		if op=="&&":return _eval(args[2],frame) if _truth(left) else left
		if op=="||":return left if _truth(left) else _eval(args[2],frame)
		var right:Variant=_eval(args[2],frame)
		if op=="===":
			if _absent(left) or _absent(right):return _absent(left) and _absent(right)
			return left==right and (typeof(left)==typeof(right) or ((left is int or left is float) and (right is int or right is float)))
		if op=="includes":
			return left.has(right) if left is Array else (left.contains(str(right)) if left is String else false)
		if op=="+" and (left is String or right is String):return str(left)+str(right)
		if op in [">=","<",">","<="]:
			if _absent(left) or _absent(right):return false
			if not (left is int or left is float) or not (right is int or right is float):
				last_error="Unsupported event comparison values"
				return _missing
			match op:
				">=":return left>=right
				"<":return left<right
				">":return left>right
				"<=":return left<=right
		last_error="Unsupported event operator "+op
		return _missing
	var obj:Dictionary={}
	for key in v:
		if str(key).begins_with("$"):
			last_error="Unknown event expression"
			return _missing
		obj[key]=_eval(v[key],frame)
	return obj

func _valid(s:Dictionary)->bool:
	if core==null or not core.has_method("persona"):
		last_error="Missing G2 StateCore"
		return false
	for field in ["node","actions","day","slot","job","place","gold","flags","attr","hidden","relation","trait","skills","history","news","discovered","web","life","pack","path","WorldState","Knowledge","PartyAndCast","Arc1_Meta","canon336","quill"]:
		if not s.has(field):
			last_error="Missing event state "+field
			return false
	for field in ["flags","attr","hidden","relation","trait","web","life","pack","path","WorldState","Knowledge","PartyAndCast","Arc1_Meta","canon336","quill"]:
		if not s[field] is Dictionary:
			last_error="Invalid event state "+field
			return false
	for field in ["history","news","skills","discovered"]:
		if not s[field] is Array:
			last_error="Invalid event array "+field
			return false
	for key in ["actions","day","slot","gold","hp","maxhp","sp","maxsp"]:
		if not s.get(key) is int:
			last_error="Invalid integer event state "+key
			return false
	if s["actions"]<0 or s["actions"]>6 or not s.get("job") is String or not s.get("place") is String:
		last_error="Invalid city action counter or location"
		return false
	for key in ["bonds","renown","locals","posts","cases","visits"]:
		if not s["web"].get(key) is Dictionary:
			last_error="Missing social state "+key
			return false
	if not s["web"].get("log") is Array or not s["life"].get("diary") is Array:
		last_error="Missing social/companion history arrays"
		return false
	if not s["web"]["bonds"].get("philo") is Dictionary:
		last_error="Missing Philo bond state"
		return false
	for key in ["trust","warm","guard"]:
		if not s["web"]["bonds"]["philo"].get(key) is int:
			last_error="Invalid Philo relationship state"
			return false
	for pair in [["attr",content["systems"]["initial"]["attr"]],["relation",content["systems"]["initial"]["relation"]],["hidden",core.rules["base"]]]:
		for key in pair[1]:
			if not s[pair[0]].get(key) is int:
				last_error="Missing numeric source key "+key
				return false
	for key in s["trait"]:
		if not s["trait"][key] is int:
			last_error="Invalid trait state"
			return false
	if s.get("arc")!=null or s.get("battle")!=null or s.get("ending")!=null or s.has("push337") or not _truth(s["flags"].get("registered")) or _truth(s["flags"].get("departure")):
		last_error="Event only supported during registered first-chapter city phase"
		return false
	if not s["life"].get("team") is Array or not s["life"]["team"].is_empty():
		last_error="Companion overlays not covered by this event slice"
		return false
	for p in book.get("project",{}).get("patches",[]):
		if p.get("id") in NODES+["hub"]:
			last_error="Author patch requires its own reviewed adapter"
			return false
	return true

func _allowed_flags()->Array:
	var accepted:Array=EVENT_FLAGS.duplicate()
	for n in PROLOGUE:
		for c in core.rows.get(n,{}).get("choices",[]):
			for k in c.get("flags",{}):
				if not accepted.has(k):accepted.append(k)
	return accepted

func _capability(s:Dictionary)->String:
	# One narrow initial sequence; don't extrapolate the liveWatch/journal
	# hooks to other city tasks, party members, traded goods or later slots.
	for key in s["flags"]:
		if not _allowed_flags().has(key):return "Other event flags require common hooks"
	for field in ["visits","posts","cases"]:
		if not s["web"].get(field) is Dictionary or not s["web"][field].is_empty():return "Other city missions require common hooks"
	if not s["WorldState"].get("shortUsed") is Array or not s["WorldState"]["shortUsed"].is_empty():return "Short action hook not integrated"
	if not s["life"].get("left") is Dictionary or not s["life"]["left"].is_empty():return "Departure hook not integrated"
	if not s["life"].get("work") is Dictionary or not s["life"]["work"].is_empty():return "Other companion work not integrated"
	for field in ["bag","worn","bought","sold"]:
		if not s["pack"].get(field) is Dictionary or not s["pack"][field].is_empty():return "Inventory hooks not integrated"
	if not s.get("canon336",{}).get("witness") is Dictionary or not s["Knowledge"].get("tiers") is Dictionary or not s["Knowledge"].get("cards") is Array or not s["Knowledge"].get("flags") is Array or not s["PartyAndCast"].get("companions",{}).get("PHL") is Dictionary:
		return "Missing derived event projections"
	if not s["path"].get("record") is Array or not s["path"].get("fights") is Array or not s["path"]["fights"].is_empty() or not s["path"].get("xp") is int:return "Combat/XP hook not integrated"
	if s["news"].is_empty():return "Chapter-one headline initialization missing"
	for card in s["Knowledge"]["cards"]:
		if not card is String:return "Invalid card identity"
	for flag in s["Knowledge"]["flags"]:
		if not flag is String:return "Invalid knowledge flag identity"
	if city==null or not city.has_method("schedule") or not city.has_method("clock_projection") or not city.has_method("event_changes"):
		return "Verified city schedule hooks required"
	if s["place"]!="library":return "Later inn arrival is view-only until later time hooks are verified"
	var n:String=s["node"]
	if int(s["actions"])==0 and int(s["path"].get("xp",-1))==0 and n in ["hub","philo","philo2"] and not _truth(s["flags"].get("philoMet")):
		return ""
	if int(s["actions"])==1 and int(s["path"].get("xp",-1))==int(content["systems"]["bounds"]["actionXP"]) and n in ["hub","folio"] and _truth(s["flags"].get("philoMet")) and _truth(s["flags"].get("archive")) and not _truth(s["flags"].get("copy")):
		return ""
	return "Only the verified slot 0 research and slot 1 rescue sequence is executable"

func _selector(choice:Dictionary)->Dictionary:
	return {"kind":"choice","choiceId":choice["choiceId"]}

func _source_scene(s:Dictionary)->Dictionary:
	var node:String=s["node"]
	if not NODES.has(node) or not core.rows.has(node):
		last_error="No supported event row"
		return {}
	var row:Dictionary=core.rows[node]
	for key in ["title","speaker","text","cast","choices"]:
		if not row.has(key):
			last_error="Missing event scene field "+key
			return {}
	var sc:Dictionary={"node":node,"title":_eval(row["title"],s),"speaker":_eval(row["speaker"],s),"text":_eval(row["text"],s),"actorIds":_eval(row["cast"],s),"art":_eval(row.get("art"),s),"raw":[]}
	# Only the source-defined base variant is in scope; stage-specific
	# author/relationship modifications need distinct verified capability.
	for variant in content["variants"]["scenes"].get(node,[]):
		if variant.get("stage")!=null:
			last_error="Unverified staged event variant"
			return {}
		if not _truth(_eval(variant.get("when",true),s)):continue
		for key in variant:
			if not ["when","set","before","after"].has(key):
				last_error="Unverified event variant field "+key
				return {}
		for key in variant.get("set",{}):
			if not ["art","title","speaker","text","cast"].has(key):
				last_error="Unverified variant set field"
				return {}
			sc["actorIds" if key=="cast" else key]=_eval(variant["set"][key],s)
		if variant.has("before"):sc["text"]=variant["before"]+sc["text"]
		if variant.has("after"):sc["text"]+=variant["after"]
	if node=="philo" and int(s["actions"])<int(content["world"]["windows"]["library"]):
		sc["text"]+="\n"+content["dialogue"]["flow337"]["philo"]
	if node=="folio":sc["text"]+="\n"+content["dialogue"]["flow337"]["visit_philo"]
	# localStage's explicit library override; next location remains the source node.
	if sc.get("art")!="inn":
		var site:Variant=book["presentation"]["album"]["location"].get(node)
		if site!=null:sc["art"]=book["presentation"]["album"]["bg"].get(site,sc["art"])
	var ids:Dictionary={}
	for c in row["choices"]:
		if not c is Dictionary:
			last_error="Malformed event option"
			return {}
		for key in c:
			if not CHOICE_FIELDS.has(key):
				last_error="Unsupported event command field "+key
				return {}
		if c.get("stage")!=null:
			last_error="Unsupported stage in local event"
			return {}
		if c.has("when") and not _truth(_eval(c["when"],s)):continue
		if c.has("cond") and _eval(c["cond"],s)==false:continue
		var raw:Dictionary=_eval(c,s)
		if not raw.get("choiceId") is String or ids.has(raw["choiceId"]) or not raw.get("text") is String:
			last_error="Invalid event choice identity"
			return {}
		ids[raw["choiceId"]]=true
		if not raw.get("to") in ["philo2","hub"]:
			last_error="Unverified destination"
			return {}
		sc["raw"].append(raw)
	if not last_error.is_empty() or sc["raw"].is_empty():return {}
	return sc

func view(s:Dictionary)->Dictionary:
	last_error=""
	if not _valid(s):return _reject(last_error)
	var scene:Dictionary=_source_scene(s)
	if scene.is_empty():return _reject(last_error if not last_error.is_empty() else "No event options")
	var issue:String=_capability(s)
	var options:Array=[]
	for raw in scene["raw"]:
		options.append({"selector":_selector(raw),"label":raw["text"],"available":true,"supported":issue.is_empty(),"reason":issue,"to":raw["to"]})
	scene.erase("raw")
	scene["options"]=options
	return {"ok":true,"scene":scene,"error":""}

func _entry_choice(s:Dictionary,sel:Dictionary)->Dictionary:
	if s["node"]!="hub" or not ENTRY.has(sel.get("choiceId")) or int(s["actions"])>=6:return {}
	var candidates:Array=content["world"]["district"]["routes"].get(s["place"],[])
	for option in candidates:
		if option.get("choiceId")==sel["choiceId"] and _truth(_eval(option["when"],s)):
			var choice:Dictionary=_eval(option,s)
			choice.erase("when")
			return choice
	return {}

func _selector_valid(sel:Dictionary)->bool:
	return sel.size()==2 and sel.get("kind")=="choice" and sel.get("choiceId") is String

func entry_status(s:Dictionary,sel:Dictionary)->Dictionary:
	# Pure host capability inquiry; no speculative transition or RNG.
	last_error=""
	if not _valid(s) or not _selector_valid(sel):
		return {"ok":false,"reason":last_error if not last_error.is_empty() else "Invalid event entry selector"}
	var c:Dictionary=_entry_choice(s,sel)
	if c.is_empty() or not last_error.is_empty():return {"ok":false,"reason":"District entry not currently available"}
	var issue:String=_capability(s)
	if not issue.is_empty():return {"ok":false,"reason":issue}
	if int(c.get("cost",0))!=1 or c.has("time") or not c["to"] in NODES:return {"ok":false,"reason":"Unexpected district entry semantics"}
	return {"ok":true,"reason":""}

func enter(s:Dictionary,sel:Dictionary)->Dictionary:
	var status:Dictionary=entry_status(s,sel)
	if not status["ok"]:return _reject(status["reason"])
	var c:Dictionary=_entry_choice(s,sel)
	var raw:Dictionary=core.rows["hub"]
	var scene={"title":_eval(raw["title"],s),"actorIds":_eval(raw["cast"],s)}
	if not last_error.is_empty():return _reject(last_error)
	return _transition(s,scene,c)

func apply(s:Dictionary,sel:Dictionary,_rng:Callable)->Dictionary:
	last_error=""
	if not _valid(s) or not _selector_valid(sel):return _reject(last_error if not last_error.is_empty() else "Invalid event selector")
	var scene:Dictionary=_source_scene(s)
	if scene.is_empty():return _reject(last_error)
	var issue:String=_capability(s)
	if not issue.is_empty():return _reject(issue)
	for raw in scene["raw"]:
		if raw["choiceId"]==sel["choiceId"]:return _transition(s,scene,raw)
	return _reject("Option is not displayed in this scene")

func _increment(m:Dictionary,delta:Dictionary,b:Array)->void:
	for key in delta:m[key]=clampi(int(m.get(key,0))+int(delta[key]),int(b[0]),int(b[1]))

func _bond(s:Dictionary,id:String,t:int,w:int,g:int,line:String,at:int)->void:
	var b:Dictionary=s["web"]["bonds"][id]
	b["seen"]=true
	_increment(b,{"trust":t},[-10,10])
	_increment(b,{"warm":w,"guard":g},[0,10])
	s["web"]["log"].append({"at":at,"key":id,"text":line})

func _flags_from(s:Dictionary,before:Dictionary,c:Dictionary,group:String)->bool:
	var frame:Dictionary=before.duplicate(true)
	frame["selected"]=c
	frame["next"]=s
	frame["nextNode"]=s["node"]
	for rule in content["effects"][group]:
		if not _truth(_eval(rule["when"],frame)):continue
		if rule.has("redirect"):
			last_error="Unverified story redirect"
			return false
		var flags:Variant=_eval(rule.get("flags",{}),frame)
		if not flags is Dictionary:return false
		for k in flags:s["flags"][k]=flags[k]
		for k in rule.get("remove",[]):s["flags"].erase(k)
	return last_error.is_empty()

func _record_relationships(s:Dictionary,before:Dictionary,c:Dictionary,scene:Dictionary)->bool:
	var w:Dictionary=s["web"]
	var old_web:Dictionary=before["web"]
	var at:int=before["actions"]
	if not c.get("free",false):
		for id in scene["actorIds"]:
			if w["bonds"].has(id):w["bonds"][id]["seen"]=true
	for id in c.get("rel",{}):
		var n:int=int(c["rel"][id])
		if not w["bonds"].has(id):return false
		_bond(s,id,signi(n),maxi(0,n),2 if n<0 else 0,c["text"],at)
	var frame:Dictionary=before.duplicate(true)
	frame["selected"]=c
	frame["next"]=s
	for rule in content["effects"]["relationships"]:
		if not _truth(_eval(rule["when"],frame)):continue
		_increment(w["renown"],rule["renown"],[-10,10])
		_increment(w["locals"],rule["local"],[-10,10])
		if rule.has("bond"):
			var b:Dictionary=rule["bond"]
			if not w["bonds"].has(b["actor"]):return false
			var line:String=content["dialogue"]["record"][b["line"]] if b.has("line") else c["text"]
			_bond(s,b["actor"],int(b["trust"]),int(b["warm"]),int(b["guard"]),line,at)
	var shifts:Array=[]
	for h in content["world"]["houses"]:
		var was:int=int(old_web["renown"].get(h,0))
		var now:int=int(w["renown"].get(h,0))
		var diff:int=now-was
		if diff==0:continue
		var suffix:String=" · 可受任" if not w["posts"].get(h,false) and was<2 and now>=2 else ""
		shifts.append(content["world"]["houses"][h][0]+(" +" if diff>0 else " ")+str(diff)+suffix)
	if not shifts.is_empty():w["log"].append({"at":at,"key":"public","text":" ／ ".join(shifts)})
	return last_error.is_empty()

func _watch_and_xp(s:Dictionary,before:Dictionary,scene:Dictionary)->bool:
	# city_schedule owns agenda, headlines and clock. Only the exact first two
	# time effects are present here; later slots must not silently proceed.
	var a:int=int(s["actions"])
	if a!=int(before["actions"])+1 or a not in [1,2]:return false
	var id:String="elin" if a==1 else "philo"
	var line_key:String="note"
	if a==2:
		s["life"]["work"]["cache"]=not _truth(s["flags"].get("copy")) and s["web"]["visits"].get("philo",0)!=-1
		line_key="note_2" if s["life"]["work"]["cache"] else "note_3"
	var line:String=content["dialogue"]["liveWatch"][line_key]
	s["life"]["diary"].append({"at":a,"id":id,"text":line})
	s["news"].append({"at":a,"message":content["actors"]["companions"][id]["name"]+" · "+line})
	if not content["systems"]["vocations"].has(s["job"]):return false
	var p:Dictionary=s["path"]
	var xp:int=int(p["xp"])
	var delta:int=mini(10-xp,int(content["systems"]["bounds"]["actionXP"]))
	var old_rank:=0
	var rank:=0
	for t in content["systems"]["thresholds"]:
		if int(t)<=xp:old_rank+=1
		if int(t)<=xp+delta:rank+=1
	p["xp"]=xp+delta
	if delta>0:p["record"].append({"note":scene["title"],"delta":delta})
	if old_rank<3 and rank>=3:
		s["maxhp"]+=3
		if s["hp"]>0:s["hp"]+=3
	if old_rank<4 and rank>=4:
		s["maxsp"]+=1
		s["sp"]+=1
	return true

func _refresh_philo(s:Dictionary)->void:
	# Partial journal337/journal350/derive336 projection: all other domains
	# are excluded by capability. Extract into shared projector when broader
	# event effects receive independent verification.
	var f:Dictionary=s["flags"]
	var known:bool=_truth(f.get("copy")) or s["web"]["visits"].get("philo",0)==1
	if known:f["Philo_Neologism"]=true
	else:f.erase("Philo_Neologism")
	var tier:int=2 if known else (1 if _truth(f.get("philoMet")) else 0)
	var k:Dictionary=s["Knowledge"]
	k["saved_last_page"]=_truth(f.get("copy"))
	k["tiers"]["philo"]=tier
	var ff:Array=k["flags"].duplicate()
	ff.erase("Philo_Neologism")
	if known:ff.append("Philo_Neologism")
	ff.sort()
	k["flags"]=ff
	var cards:Array=[]
	for who in content["systems"]["peers337"]:
		var code:String=content["systems"]["peers337"][who]
		if code!="PHL":
			for card in k["cards"]:
				if card.begins_with(code+"_"):cards.append(card)
			continue
		for i in range(1,tier*5+1):
			var visible:=true
			match i:
				4:visible=s["web"]["visits"].get("philo",0)==1
				5:visible=s["actions"]>=2 and _truth(f.get("philoMet"))
				7:visible=_truth(f.get("philoLime350"))
				8:visible=_truth(f.get("copy")) or _truth(s["life"]["work"].get("handoff"))
				9:visible=known
			if visible:cards.append("PHL_%02d"%i)
	for card in k["cards"]:
		if card.begins_with("V09_"):cards.append(card)
	k["cards"]=cards
	s["PartyAndCast"]["companions"]["PHL"]["tier"]=tier
	var carry:Array=[]
	for name in ff:
		if not name.begins_with("Ext_"):carry.append(name)
	s["PartyAndCast"]["carry_flags"]=carry
	s["canon336"]["witness"]["folio"]=_truth(f.get("copy"))
	var w:Dictionary=s["WorldState"]
	w["day"]=s["day"]
	w["slot"]=["day","dusk","night"][s["slot"]]
	w["library_sealed"]=s["actions"]>=int(content["world"]["windows"]["library"])
	w["short_slot_left"]=1 if s["actions"]<6 and not w["shortUsed"].has(s["actions"]) else 0
	s["Arc1_Meta"]["calendar"]="742-初雪月-"+str(10+s["day"])

func _transition(before:Dictionary,scene:Dictionary,c:Dictionary)->Dictionary:
	var s:Dictionary=before.duplicate(true)
	var bounds:Dictionary=content["systems"]["bounds"]
	_increment(s["hidden"],c.get("h",{}),bounds["hidden"])
	_increment(s["relation"],c.get("rel",{}),bounds["relation"])
	_increment(s["attr"],c.get("attr",{}),bounds["attr"])
	if c.has("trait"):s["trait"][c["trait"]]=int(s["trait"].get(c["trait"],0))+1
	for k in c.get("flags",{}):s["flags"][k]=c["flags"][k]
	if c.has("skill") and not s["skills"].has(c["skill"]):s["skills"].append(c["skill"])
	if c.has("discover") and not s["discovered"].has(c["discover"]):s["discovered"].append(c["discover"])
	var time:int=int(c.get("time",0))
	s["actions"]+=time
	# clock_projection supplies state, not a second action.
	var clock:Dictionary=city.clock_projection(s)
	if not clock.get("ok",false):return _reject(clock.get("error","Unverified clock"))
	# actual clock return contract will be used for time-dependent node state.
	for key in ["actions","day","slot","place"]:
		if not clock.get("state",{}).has(key):return _reject("Clock adapter missing "+key)
		s[key]=clock["state"][key]
	s["last"]=null
	if not c.get("free",false):
		core.last_error=""
		var person:String=core.persona(s)
		if person.is_empty() or not core.last_error.is_empty():return _reject(core.last_error)
		s["history"].append({"at":before["actions"],"place":before["place"],"time":time,"scene":scene["title"],"text":c["text"],"person":person,"result":null})
	s["node"]=c["to"]
	s["quill"].erase("battleNote")
	if not _record_relationships(s,before,c,scene):return _reject("Unverified local relationship hook")
	if time:
		var change:Dictionary=city.event_changes(before,s)
		if not change.get("ok",false):return _reject(change.get("error","Unverified event changes"))
		s["news"].append_array(change["news"])
		var schedule:Dictionary=city.schedule(s)
		if not schedule.get("ok",false):return _reject(schedule.get("error","Unverified schedule"))
		s["news"].append({"at":s["actions"],"message":schedule["headline"]})
		if not _watch_and_xp(s,before,scene):return _reject("Unverified time or XP hook")
	if not _flags_from(s,before,c,"onScene") or not _flags_from(s,before,c,"onCanon") or not _flags_from(s,before,c,"onRecord"):return _reject(last_error)
	_refresh_philo(s)
	return {"ok":true,"state":s,"error":"","rngCalls":0}
