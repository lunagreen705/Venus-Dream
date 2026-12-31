extends "res://runtime/chapter1/events_temple.gd"
## G2 bounded original prayer custody, first Elin encounter and orders.
## Rest and first Elin encounter permit an independently verified revisit at
## action 2; only deterministic orders (or free back) are executable.
const NEXT_NODES=["pause","elin","elin2","visit_lucien","visit_elin","orders"]
const NEXT_ENTRY={"hub.02":"pause","hub.yard.elin":"elin","hub.visit_lucien":"visit_lucien","hub.visit_elin":"visit_elin","hub.yard.orders":"orders"}
const NEXT_FLAGS=["elinMet","Elinor_Signed","Elinor_WitnessVoid","sawBlankRoll350","honestElin","knightAdvice","sawOrder","orderSealSource","lucienSourceHeard","Lucien_ForeheadTestimony","Lucien_Transferred","prayerGiven","truce","Loin_PrepaidDeath"]

func _has_prayer(s:Dictionary)->bool:
	return _truth(s["flags"].get("prayer")) and not _truth(s["flags"].get("prayerGiven")) and s["web"]["visits"].get("lucien",0)!=-1

func _eval(v:Variant,frame:Dictionary)->Variant:
	if v is Dictionary and v.size()==1:
		if v.has("$context"):
			match v["$context"]:
				"hasPrayer335":return _has_prayer(frame)
				"trusted":return _eval(content["systems"]["trustedByElin"],frame)
				"siteArt":return "chapel" if frame["place"]=="temple" else ("inn" if frame["place"] in ["inn","market"] else "guild")
				"hours":return content["world"]["hours"]
				"headlines":return _eval(content["world"]["headlines"][frame["actions"]],frame)
				"patrol":return _eval(content["systems"]["patrol"],frame)
		if v.get("$op") is Array and v["$op"].size()==3 and v["$op"][0] in ["+","%"]:
			var a:Variant=_eval(v["$op"][1],frame)
			var b:Variant=_eval(v["$op"][2],frame)
			if (a is int or a is float) and (b is int or b is float):
				return a+b if v["$op"][0]=="+" else int(a)%int(b)
	return super._eval(v,frame)

func _valid(s:Dictionary)->bool:
	if not super._valid(s):return false
	for patch in book["project"]["patches"]:
		if patch.get("id") in NEXT_NODES:
			last_error="Authored revisit patch not verified"
			return false
	if not s["web"]["bonds"].get("elin") is Dictionary:
		last_error="Missing Elin relationship"
		return false
	for field in ["trust","warm","guard"]:
		if not s["web"]["bonds"]["elin"].get(field) is int:
			last_error="Invalid Elin relationship"
			return false
	return true

func _allowed_flags()->Array:
	var list:Array=super._allowed_flags()
	for key in NEXT_FLAGS:
		if not list.has(key):list.append(key)
	return list

func _capability(s:Dictionary)->String:
	for key in s["flags"]:
		if not _allowed_flags().has(key):return "Unverified other event flags"
	for key in s["web"]["visits"]:
		if not (key=="lucien" and s["web"]["visits"][key] in [-1,1] or key=="elin" and s["web"]["visits"][key]==1) or s["web"]["visits"].size()>1:return "Other visit effects not integrated"
	for key in ["posts","cases"]:
		if not s["web"][key].is_empty():return "Unverified city missions"
	if not s["WorldState"].get("shortUsed") is Array or not s["WorldState"]["shortUsed"].is_empty():return "Short action effects not verified"
	if not s["life"].get("left") is Dictionary or not s["life"]["left"].is_empty():return "Party departure not verified"
	if not s["life"].get("work") is Dictionary:return "Invalid companion work"
	for key in s["life"]["work"]:
		if key not in ["cache","handoff","dressing","tip"]:return "Other companion work not verified"
	if not s["quill"].get("done") is Dictionary or not s["quill"]["done"].is_empty() or not s["quill"].get("tags") is Dictionary or not s["quill"]["tags"].is_empty():return "Local authored event actions not verified"
	for key in ["bag","worn","sold","bought"]:
		if not s["pack"].get(key) is Dictionary or not s["pack"][key].is_empty():return "Inventory actions not verified"
	if not s["path"].get("record") is Array or not s["path"].get("fights") is Array or not s["path"]["fights"].is_empty() or not s["path"].get("xp") is int or s["path"].get("track")!=null:return "Combat or specialization not verified"
	for key in ["cards","flags"]:
		if not s["Knowledge"].get(key) is Array:return "Invalid journal"
		for id in s["Knowledge"][key]:
			if not id is String:return "Invalid journal identity"
	if not s["Knowledge"].get("tiers") is Dictionary or not s["PartyAndCast"].get("companions") is Dictionary or not s["canon336"].get("witness") is Dictionary or not s["canon336"].get("companionsLost") is Dictionary:return "Missing witness projections"
	for id in ["ELN","LUC","PHL"]:
		if not s["PartyAndCast"]["companions"].get(id) is Dictionary:return "Missing companion journal"
	if not s["pack"].get("book") is Array:return "Missing source gold ledger"
	if s["news"].is_empty():return "Missing chapter headlines"
	if city==null or not city.has_method("schedule") or not city.has_method("clock_projection") or not city.has_method("event_changes"):return "Verified city hooks required"
	var f:Dictionary=s["flags"]
	var a:int=s["actions"]
	var n:String=s["node"]
	var v:int=int(s["web"]["visits"].get("lucien",0))
	var signed:bool=s["web"]["visits"].get("elin")==1
	if not _truth(f.get("lucienMet")) or not _truth(f.get("prayerRead")) or _truth(f.get("copy")) or _truth(f.get("Philo_Neologism")):return "Original initial prayer and verified first encounters required"
	if n in ["elin","elin2","visit_elin","orders"] and s["place"]!="yard":return "Wrong yard scene location"
	if n=="visit_lucien" and s["place"]!="temple":return "Later Lucien site not verified"
	# All actually reached initial encounter routes in this slice have trust 1.
	# High-trust delivery needs the separate kitchen/delivery adapter.
	if v==0 and s["web"]["bonds"]["lucien"]["trust"]!=1:return "Other Lucien bond history not verified"
	if v>=0 and not s["pack"]["book"].is_empty():return "Other gold ledger changes not verified"
	if v==-1 and s["pack"]["book"].size()!=1:return "Unexpected transfer ledger"
	if a==1 and v==0 and _has_prayer(s) and not _truth(f.get("elinMet")) and not _truth(f.get("philoMet")) and n in ["hub","pause","elin","elin2"] and int(s["path"]["xp"])==int(content["systems"]["bounds"]["actionXP"]):return ""
	if a==2 and v==0 and _has_prayer(s) and n in ["hub","visit_lucien","visit_elin"]:
		# Three verified ways here: original paid rest, initial yard encounter,
		# or genuine Philo-first research then initial temple prayer.
		var rested:bool=s["path"]["xp"]==2 and not _truth(f.get("elinMet")) and not _truth(f.get("philoMet"))
		var yard:bool=s["path"]["xp"]==4 and _truth(f.get("elinMet")) and not _truth(f.get("philoMet"))
		var library:bool=s["path"]["xp"]==4 and not _truth(f.get("elinMet")) and _truth(f.get("philoMet")) and _truth(f.get("archive"))
		if (n=="visit_elin" and yard) or (n!="visit_elin" and (rested or yard or library)):return ""
	if a==3 and (v in [-1,1] or signed) and not _truth(f.get("philoMet")) and _truth(f.get("elinMet")) and not _truth(f.get("truce")) and n in ["hub","orders"] and s["path"]["xp"]==6:return ""
	return "Outside verified prayer custody route"

func _source_scene(s:Dictionary)->Dictionary:
	var n:String=s["node"]
	if not n in NEXT_NODES or not core.rows.has(n):
		last_error="No verified revisit row"
		return {}
	var row:Dictionary=core.rows[n]
	var sc={"node":n,"title":_eval(row["title"],s),"speaker":_eval(row["speaker"],s),"text":_eval(row["text"],s),"actorIds":_eval(row["cast"],s),"art":_eval(row["art"],s),"raw":[]}
	for variant in content["variants"]["scenes"].get(n,[]):
		if not _truth(_eval(variant["when"],s)):continue
		for key in variant:
			if key not in ["when","set","replace","stage","append"]:
				last_error="Unknown revisit variant "+key
				return {}
		if variant.get("stage")==null:
			for key in variant.get("set",{}):
				if key!="title":return {}
				sc["title"]=_eval(variant["set"][key],s)
			if variant.has("replace"):
				var words:Array=variant["replace"]
				var old:String=sc["text"]
				var i:int=old.find(words[0])
				if i>=0:sc["text"]=old.substr(0,i)+words[1]+old.substr(i+str(words[0]).length())
		elif variant["stage"]=="chapter":
			for key in variant.get("append",[]):sc["text"]+="\n"+content["chapter"]["choices"][key]
		else:
			last_error="Unknown revisit stage"
			return {}
	if n=="visit_elin" and s["web"]["bonds"]["elin"]["trust"]>=1:sc["text"]+="\n"+content["dialogue"]["tell336"]["visit_elin"]
	if n=="visit_lucien":
		if s["web"]["bonds"]["lucien"]["trust"]>=2:sc["text"]+="\n"+content["dialogue"]["tell336"]["visit_lucien"]
		sc["text"]+="\n"+content["chapter"]["choices"]["privatePrayer"]
	if n=="orders" and core.persona(s)=="權力的觀察者":sc["text"]+="\n"+content["dialogue"]["tell336"]["orders_3"]
	var album:Dictionary=book["presentation"]["album"]
	if n=="pause":sc["art"]=album["bg"].get(s["place"],"town")
	else:
		var site=album["location"].get(n)
		if site!=null and content["journey"]["backgrounds"].has(site) and not content["journey"]["backgrounds"].has(sc["art"]):
			sc["art"]=site
	var ids:Dictionary={}
	for c in row["choices"]:
		for key in c:
			if key not in CHOICE_FIELDS+["gold","effect","rest","roll"]:
				last_error="Unverified revisit choice field "+key
				return {}
		if c.has("when") and not _truth(_eval(c["when"],s)):continue
		var raw:Dictionary=_eval(c,s)
		if not raw.get("choiceId") is String or ids.has(raw["choiceId"]) or not raw.get("text") is String:
			last_error="Invalid source identity"
			return {}
		ids[raw["choiceId"]]=true
		if raw.get("to") not in ["hub","elin2","accepted"]:
			last_error="Unknown revisit destination"
			return {}
		sc["raw"].append(raw)
	return {} if not last_error.is_empty() else sc

func _entry_choice(s:Dictionary,sel:Dictionary)->Dictionary:
	if s["node"]!="hub" or not NEXT_ENTRY.has(sel.get("choiceId")) or s["actions"]>=6:return {}
	var id:String=sel["choiceId"]
	if id=="hub.02" and s["actions"]!=1:return {}
	if id=="hub.yard.elin" and (s["actions"]!=1 or s["place"]!="yard"):return {}
	if id=="hub.visit_lucien" and (s["actions"]!=2 or s["place"]!="temple"):return {}
	if id=="hub.visit_elin" and (s["actions"]!=2 or s["place"]!="yard" or not _truth(s["flags"].get("elinMet")) or not _has_prayer(s) or s["path"]["xp"]!=4 or not s["web"]["visits"].is_empty()):return {}
	if id=="hub.yard.orders" and (s["actions"]!=3 or s["place"]!="yard"):return {}
	var result:Dictionary=city.district_options(s)
	if not result.get("ok",false):return {}
	for option in result["options"]:
		if option["selector"]==sel and option["available"] and option["to"]==NEXT_ENTRY[id]:
			return option["source"].duplicate(true)
	return {}

func entry_status(s:Dictionary,sel:Dictionary)->Dictionary:
	last_error=""
	if not _valid(s) or not _selector_valid(sel):return {"ok":false,"reason":last_error if not last_error.is_empty() else "Invalid revisit selector"}
	var issue:String=_capability(s)
	if not issue.is_empty():return {"ok":false,"reason":issue}
	var c:Dictionary=_entry_choice(s,sel)
	if c.is_empty() or int(c.get("cost",0))!=1 or c.has("time"):return {"ok":false,"reason":"Revisit entry not currently available"}
	return {"ok":true,"reason":""}

func view(s:Dictionary)->Dictionary:
	var r:Dictionary=super.view(s)
	if r.get("ok",false):
		for option in r["scene"]["options"]:
			if (s["node"]=="visit_elin" and option["selector"].get("choiceId")!="visit_elin.01") or (s["node"]=="orders" and s["web"]["visits"].get("elin")==1 and option["selector"].get("choiceId")!="orders.02"):
				option["supported"]=false;option["reason"]="Other original Elin witness disposition not verified"
			if option["selector"].get("choiceId")=="orders.05":
				option["rolled"]=true
				option["supported"]=false
				option["reason"]="Negotiation roll requires a separately verified adapter"
	return r

func apply(s:Dictionary,sel:Dictionary,rng:Callable)->Dictionary:
	if (s.get("node")=="visit_elin" and sel.get("choiceId")!="visit_elin.01") or (s.get("node")=="orders" and s.get("web",{}).get("visits",{}).get("elin")==1 and sel.get("choiceId")!="orders.02"):return _reject("Only actual signed Elin witness disposition verified")
	if sel.get("choiceId")=="orders.05":return _reject("Negotiation roll not yet verified")
	return super.apply(s,sel,rng)

func _record_relationships(s:Dictionary,before:Dictionary,c:Dictionary,scene:Dictionary)->bool:
	# Parent computes base bonds/renown then logs shifts. The visit adds the
	# source deltas before the public summary, using original pre-action state.
	if not super._record_relationships(s,before,c,scene):return false
	if not c.has("effect"):return true
	var visit:Variant=c["effect"].get("visit")
	if not visit is Array or visit.size()!=2 or not (visit[0]=="lucien" and int(visit[1]) in [-1,1] or visit[0]=="elin" and int(visit[1])==1) or c["effect"].size()!=1:return false
	var n:int=visit[1]
	var actor:String=visit[0]
	var old_web:Dictionary=before["web"]
	var web:Dictionary=s["web"]
	var delta:Dictionary=content["effects"]["visit"]["positive" if n==1 else "negative"]
	var row:Array=content["world"]["visits"][actor]
	web["visits"][actor]=n
	_bond(s,actor,delta["trust"],delta["warmth"],delta["guard"],row[6 if n==1 else 7],before["actions"])
	_increment(s["relation"],{actor:delta["relation"]},[-10,10])
	_increment(web["renown"],{row[5]:delta["renown"]},[-10,10])
	_increment(web["locals"],{content["actors"]["ties"][actor]:delta["local"]},[-10,10])
	var shifts:Array=[]
	for key in content["world"]["houses"]:
		var prior:int=old_web["renown"].get(key,0)
		var current:int=web["renown"].get(key,0)
		var diff:int=current-prior
		if diff:
			var suffix:String=" · 可受任" if not web["posts"].get(key,false) and prior<2 and current>=2 else ""
			shifts.append(content["world"]["houses"][key][0]+(" +" if diff>0 else " ")+str(diff)+suffix)
	if not shifts.is_empty():web["log"].append({"at":before["actions"],"key":"public","text":" ／ ".join(shifts)})
	return true

func _watch(s:Dictionary,before:Dictionary)->bool:
	var a:int=s["actions"]
	if a!=before["actions"]+1 or a not in [2,3,4]:return false
	var w:Dictionary=s["life"]["work"]
	if a==2:
		w["cache"]=not _truth(s["flags"].get("copy")) and s["web"]["visits"].get("philo",0)!=-1
		_diary(s,"philo",content["dialogue"]["liveWatch"]["note_2" if w["cache"] else "note_3"])
	elif a==3:
		if _truth(w.get("cache")) and s["web"]["visits"].get("vera",0)!=-1 and not _truth(s["flags"].get("scrap")):
			w["handoff"]=true
			_diary(s,"vera",content["dialogue"]["liveWatch"]["scrap"])
		if not _truth(s["flags"].get("delivered")):
			w["dressing"]=true
			_diary(s,"lucien",content["dialogue"]["liveWatch"]["delivered"])
	else:
		for id in ["elin","philo"]:
			var line:String="橋頭留守" if id=="elin" and _truth(s["flags"].get("truce")) else content["chapter"]["routines"][id][a][1]
			_diary(s,id,line+"。")
		if not _truth(s["flags"].get("merchantMet")) and s["web"]["visits"].get("vera",0)!=-1:
			w["tip"]=true
			_diary(s,"vera",content["dialogue"]["liveWatch"]["merchantMet"])
	return true

func _diary(s:Dictionary,id:String,line:String)->void:
	s["life"]["diary"].append({"at":s["actions"],"id":id,"text":line})
	s["news"].append({"at":s["actions"],"message":content["actors"]["companions"][id]["name"]+" · "+line})

func _earn(s:Dictionary,scene:Dictionary)->bool:
	var job:String=s["job"]
	var has:bool=content["systems"]["vocations"].has(job)
	for career in book["project"]["careers"]:
		if career["name"]==job and content["systems"]["vocations"].has(career["template"]):has=true
	if not has:return false
	var path:Dictionary=s["path"]
	var xp:int=path["xp"]
	var delta:int=mini(10-xp,int(content["systems"]["bounds"]["actionXP"]))
	var old_rank:int=0
	var rank:int=0
	for t in content["systems"]["thresholds"]:
		if t<=xp:old_rank+=1
		if t<=xp+delta:rank+=1
	path["xp"]+=delta
	if delta>0:path["record"].append({"note":scene["title"],"delta":delta})
	if old_rank<3 and rank>=3:
		s["maxhp"]+=3
		if s["hp"]>0:s["hp"]+=3
	if old_rank<4 and rank>=4:s["maxsp"]+=1;s["sp"]+=1
	return true

func _refresh_witness(s:Dictionary)->void:
	var f:Dictionary=s["flags"]
	var visits:Dictionary=s["web"]["visits"]
	var v:int=int(visits.get("lucien",0))
	if v==1 and _has_prayer(s):f["Lucien_ForeheadTestimony"]=true
	else:f.erase("Lucien_ForeheadTestimony")
	if v==-1 or _truth(f.get("prayerGiven")):f["Lucien_Transferred"]=true
	else:f.erase("Lucien_Transferred")
	# No vow/knock progress in this verified chain; source derive336 marks a
	# missed pledge at the fourth watch only when both authored events exist.
	var vow:=false
	var knock:=false
	for event in book["project"]["events"]:
		if event["id"]=="vow":vow=true
		if event["id"]=="knock":knock=true
	var missed:bool=s["actions"]>=4 and vow and knock
	if missed:f["Loin_PrepaidDeath"]=true
	else:f.erase("Loin_PrepaidDeath")
	var signed:bool=visits.get("elin")==1
	if signed:f["Elinor_Signed"]=true
	else:f.erase("Elinor_Signed")
	var reported:bool=_truth(f.get("sealed")) or _truth(f.get("matched")) or _truth(f.get("published")) or _truth(f.get("anonymous")) or _truth(f.get("deposited")) or _truth(f.get("referral")) or _truth(f.get("audited"))
	if signed and reported and not _truth(f.get("concealed")):f["Elinor_WitnessVoid"]=true
	else:f.erase("Elinor_WitnessVoid")
	super._refresh_philo(s)
	var k:Dictionary=s["Knowledge"]
	var flags:Array=k["flags"].duplicate()
	for id in ["Lucien_ForeheadTestimony","Lucien_Transferred","Loin_PrepaidDeath","Elinor_Signed","Elinor_WitnessVoid"]:
		flags.erase(id)
		if _truth(f.get(id)):flags.append(id)
	flags.sort()
	k["flags"]=flags
	s["PartyAndCast"]["carry_flags"]=flags.duplicate()
	k["seal_source"]=f.get("orderSealSource")
	var tier:int=2 if signed and _truth(f.get("truce")) and not _truth(f.get("concealed")) else 1 if _truth(f.get("elinMet")) else 0
	k["tiers"]["elin"]=tier
	s["PartyAndCast"]["companions"]["ELN"]["tier"]=tier
	var cards:Array=[]
	for who in content["systems"]["peers337"]:
		var code:String=content["systems"]["peers337"][who]
		if code!="ELN":
			for card in k["cards"]:
				if card.begins_with(code+"_"):cards.append(card)
		else:
			for i in range(1,tier*5+1):
				if i in [1,2,3,10] or (i==4 and _truth(f.get("writ")) and _truth(f.get("sawOrder"))) or (i==5 and (signed or _truth(f.get("sawBlankRoll350")))) or (i==6 and (_truth(f.get("seen_snowDoor")) or _truth(f.get("seen_inkLine")))):cards.append("ELN_%02d"%i)
	for card in k["cards"]:
		if card.begins_with("V09_"):cards.append(card)
	k["cards"]=cards
	s["canon336"]["witness"]["signed"]=signed
	s["canon336"]["witness"]["withdrawn"]=signed and _truth(f.get("concealed"))
	s["canon336"]["witness"]["prayer"]=v
	s["canon336"]["witness"]["guildCopy"]=_truth(s["life"]["work"].get("handoff"))
	s["canon336"]["companionsLost"]["lucien"]=v==-1 or _truth(f.get("prayerGiven"))
	s["canon336"]["companionsLost"]["elin"]=s["actions"]>=4 and _truth(f.get("elinMet")) and not _truth(f.get("truce"))
	s["canon336"]["milo"]="absent" if missed else "open"
	s["WorldState"]["truce_signed"]=_truth(f.get("truce"))
	s["WorldState"]["vera_sent_piano_copy"]=_truth(s["life"]["work"].get("handoff"))

func _transition(before:Dictionary,scene:Dictionary,c:Dictionary)->Dictionary:
	if c.has("roll"):return _reject("Orders negotiation roll not verified")
	var s:Dictionary=before.duplicate(true)
	var bounds:Dictionary=content["systems"]["bounds"]
	_increment(s["hidden"],c.get("h",{}),bounds["hidden"])
	_increment(s["relation"],c.get("rel",{}),bounds["relation"])
	var con:int=s["attr"]["con"]
	_increment(s["attr"],c.get("attr",{}),bounds["attr"])
	if s["attr"]["con"]>con:
		var increase:int=(s["attr"]["con"]-con)*bounds["constitutionHP"]
		s["maxhp"]+=increase;s["hp"]=mini(s["maxhp"],s["hp"]+increase)
	if c.has("trait"):s["trait"][c["trait"]]=int(s["trait"].get(c["trait"],0))+1
	for key in c.get("flags",{}):s["flags"][key]=c["flags"][key]
	if c.has("skill") and not s["skills"].has(c["skill"]):s["skills"].append(c["skill"])
	if c.has("discover") and not s["discovered"].has(c["discover"]):s["discovered"].append(c["discover"])
	s["gold"]+=int(c.get("gold",0))
	var time:int=int(c.get("time",0))
	s["actions"]+=time
	var clock:Dictionary=city.clock_projection(s)
	if not clock.get("ok",false):return _reject(clock.get("error","Unverified clock"))
	for key in ["actions","day","slot","place"]:s[key]=clock["state"][key]
	if c.get("rest",false):s["hp"]=s["maxhp"];s["sp"]=s["maxsp"]
	s["last"]=null
	if not c.get("free",false):
		core.last_error=""
		var person:String=core.persona(s)
		if person.is_empty() or not core.last_error.is_empty():return _reject(core.last_error)
		s["history"].append({"at":before["actions"],"place":before["place"],"time":time,"scene":scene["title"],"text":c["text"],"person":person,"result":null})
	s["node"]=c["to"]
	s["quill"].erase("battleNote")
	if int(c.get("gold",0))!=0:
		s["pack"]["book"].append({"at":s["actions"],"title":c["text"],"delta":s["gold"]-before["gold"],"balance":s["gold"]})
	if not _record_relationships(s,before,c,scene):return _reject("Unverified revisit relationship effect")
	if time:
		var change:Dictionary=city.event_changes(before,s)
		if not change.get("ok",false):return _reject(change.get("error","Unverified news changes"))
		s["news"].append_array(change["news"])
		var schedule:Dictionary=city.schedule(s)
		if not schedule.get("ok",false):return _reject(schedule.get("error","Unverified headline"))
		s["news"].append({"at":s["actions"],"message":schedule["headline"]})
		if not _watch(s,before):return _reject("Unverified watch transition")
		if not c.get("rest",false) and not _earn(s,scene):return _reject("Unverified career XP")
	if not _flags_from(s,before,c,"onScene") or not _flags_from(s,before,c,"onCanon") or not _flags_from(s,before,c,"onRecord"):return _reject(last_error)
	var frame=before.duplicate(true)
	frame["selected"]=c;frame["next"]=s;frame["nextNode"]=s["node"]
	for rule in content["effects"]["afterChoice"].get(before["node"],[]):
		if not _truth(_eval(rule["when"],frame)):continue
		if rule.has("redirect"):return _reject("Unverified after-choice redirect")
		for key in rule.get("flags",{}):s["flags"][key]=_eval(rule["flags"][key],frame)
		for key in rule.get("remove",[]):s["flags"].erase(key)
	# Source completed336 news when the unaccepted promise expires.
	var prior:=_truth(before["flags"].get("Loin_PrepaidDeath"))
	_refresh_witness(s)
	if s["actions"]==4 and before["actions"]<4 and not prior and _truth(s["flags"].get("Loin_PrepaidDeath")):
		s["news"].append({"at":4,"message":content["dialogue"]["completed336"]["departure"]})
	if not last_error.is_empty():return _reject(last_error)
	return {"ok":true,"state":s,"error":"","rngCalls":0}
