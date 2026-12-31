extends RefCounted
## G2a only: source-derived full early state from a validated G1 path.
## Later mutable domains must provide their own validated state transitions and
## derived projections. Never reconstruct later history from flags.

var book: Dictionary
var content: Dictionary
var project: Dictionary
var rules: Dictionary
var last_error: String=""
var rows: Dictionary={}

func _init(snapshot: Dictionary) -> void:
	book=snapshot
	content=book.get("content",{})
	project=book.get("project",{})
	rules=project.get("rules337",content.get("edition",{}).get("rules337",{}))
	for row in content.get("scenes",[]):
		rows[row["id"]]=row

func _fail(message: String) -> Dictionary:
	last_error=message
	return {}

func normalized(value: Variant) -> Variant:
	if value is Dictionary:
		var out: Dictionary={}
		for key in value: out[key]=normalized(value[key])
		return out
	if value is Array:
		var out: Array=[]
		for item in value: out.append(normalized(item))
		return out
	if value is float and is_finite(value) and value==floor(value) and abs(value)<=9007199254740991:
		return int(value)
	return value

func persona(s: Dictionary) -> String:
	var config: Dictionary=content["systems"]["personality"]
	var best=-1
	var name: String=config["default"]
	for row in config["traits"]:
		var id: String=row["trait"]
		var score: int=int(s["trait"].get(id,0))
		if score<int(config["minimum"]) or score<=best: continue
		if row.has("value"):
			var value: int=int(s["hidden"][row["value"]])
			var gate: int=int(rules["gates"][id])
			var comp: String=row["comparison"]
			if comp!=">=" and comp!="<=":
				last_error="Unsupported personality comparison."
				return ""
			if (comp==">=" and value<gate) or (comp=="<=" and value>gate): continue
		best=score
		name=row["name"]
	return name

func _copy_projected(target: Dictionary, projected: Dictionary) -> void:
	for key in projected: target[key]=normalized(projected[key])

func _record_basic(state: Dictionary,before: Dictionary,scene: Dictionary,choice: Dictionary) -> bool:
	var personality=persona(state)
	if not last_error.is_empty(): return false
	state["history"].append({"at":before["actions"],"place":before["place"],"time":int(choice.get("time",0)),
		"scene":scene["title"],"text":choice["text"],"person":personality,"result":null})
	var web: Dictionary=state["web"]
	for id in scene["actorIds"]:
		if web["bonds"].has(id): web["bonds"][id]["seen"]=true
	if before["node"] in ["dream1","dream2"]:
		var bond: Dictionary=web["bonds"]["lily"]
		bond["seen"]=true
		bond["warm"]=mini(10,bond["warm"]+(1 if choice.get("trait") in ["faith","boundary"] else 0))
		bond["guard"]=mini(10,bond["guard"]+(1 if choice.get("trait")=="hunger" else 0))
		web["log"].append({"at":before["actions"],"key":"lily","text":choice["text"]})
	return true

func from_prologue(reader: RefCounted,path_ids: Array) -> Dictionary:
	last_error=""
	var native: Dictionary=reader.start_run()
	if native.is_empty() or path_ids.size()>12:
		return _fail("Invalid G1 entry.")
	var s: Dictionary=normalized(content["systems"]["initial"])
	_copy_projected(s,native)
	var bonds: Dictionary={}
	for id in content["actors"]["faces"]:
		var n: int=s["relation"].get(id,0)
		bonds[id]={"trust":n,"warm":maxi(0,n),"guard":maxi(0,-n),"seen":n!=0 or bool(s["flags"].get(id+"Met",false))}
	for actor in project["actors"]:
		bonds[actor["id"]]={"trust":0,"guard":0,"warm":0,"seen":false}
	s["web"]={"bonds":bonds,"renown":{},"locals":{},"posts":{},"cases":{},"visits":{},"log":[]}
	s["life"]={"team":[],"left":{},"diary":[],"work":{},"used":{},"outbound":[],"pair":""}
	s["pack"]={"bag":{},"worn":{},"sold":{},"bought":{},"book":[],"opening":s["gold"]}
	s["path"]={"xp":0,"track":null,"record":[],"fights":[]}
	s["quill"]={"tags":{},"done":{},"bonds":{}}
	var intro_played=false
	for id in path_ids:
		if not id is String: return _fail("Invalid G1 path choice.")
		var scene: Dictionary=reader.view(native)
		if scene.is_empty(): return _fail(reader.last_error)
		var actual: Dictionary={}
		for candidate in rows[s["node"]]["choices"]:
			if candidate["choiceId"]==id: actual=candidate.duplicate(true);break
		if actual.is_empty(): return _fail("No source prologue command.")
		for visible in scene["choices"]:
			if visible["choiceId"]==id: actual["text"]=visible["text"]
		var next: Dictionary=reader.advance(native,id)
		if next.is_empty(): return _fail(reader.last_error)
		var before=s.duplicate(true)
		_copy_projected(s,next)
		if not _record_basic(s,before,scene,actual): return {}
		intro_played=intro_played or before["node"]=="dream1"
		native=next
	if s["node"]!="guild": return _fail("G1 path has not reached guild.")
	if not intro_played: return _fail("Prologue incomplete.")
	_derive_early(s)
	return s

func _derive_early(s: Dictionary) -> void:
	# This resolver is deliberately limited to G2a: arrival, registration,
	# first hub (no paid actions, visits, trades, witnesses or fights). These
	# fields are the actual JS journal337/journal350/derive336 early projection.
	var local: Dictionary={}
	for key in content["world"]["streets"]: local[key]=0
	var tiers: Dictionary={}
	var companions: Dictionary={}
	for key in content["systems"]["peers337"]:
		tiers[key]=0
		companions[content["systems"]["peers337"][key]]={"tier":0,"in_party":false,"left":null}
	var cards: Array=[]
	for i in range(1,11): cards.append("V09_%02d"%i)
	s["WorldState"]={"encounters":{},"difficulty":rules["difficulty"],"shortUsed":[],"day":1,"slot":"day","short_slot_left":1,
		"truce_signed":false,"library_sealed":false,"milo_guarded":false,"soup_delivered":false,"vera_sent_piano_copy":false,
		"north_throne_rumor":false,"venus_detachment_stage":1,"red_scale_debt":"unseen","rain_contract":"open",
		"night_market_priority":false,"intro_played":true}
	s["Knowledge"]={"seen_painting_hand":false,"read_drawer_original":false,"known_lime_marks":false,
		"saved_last_page":false,"vera_coin_owned":false,"private_prayer_kept":false,"flags":[],"linked_proofs":[],
		"venus_whisper_heard":false,"ch1_ending":null,"tiers":tiers,"cards":cards,"seal_source":null,
		"cold_wax":false,"escort_explained":false,"blank_note":false}
	s["ItemLedger"]={"red_scale_receipt":{"owned":0,"transferable":false},"faceless_coin":{"owned":0,"currency":false},
		"rain_sale":{"paid_G":0},"penny_request":{"coppers":0,"debited_G":0},
		"black_rye_bread":{"owned":0,"consumed_in_combat":0,"shared_milo":false},
		"squid_ink":{"owned":0,"used_for_roster":false},"ginger_tea":{"owned":0,"given":false},
		"daily_trade_bought":{"linen_roll":0,"sea_salt":0,"squid_ink":0},"trade_profit":0}
	s["VenusState"]={"venus_detachment_stage":1,"venus_consent":0,"consent_sources":{},"ch1_ending":null,"ext_flags":[]}
	s["Arc1_Meta"]={"part":1,"calendar":"742-初雪月-"+str(10+s["day"]),"difficulty":rules["difficulty"],"ending_id":null}
	s["PartyAndCast"]={"companions":companions,"antagonists":{},"npcs_key":[],"carry_flags":[]}
	s["Arc2_WorldSeed"]={"eligible":null,"world_state_tag":null,"active_crises":[],"companion_fronts":{}}
	s["canon336"]={"version":1,"report":"","reportName":"","sponsor":"","local":local,
		"companionsLost":{"elin":false,"philo":false,"vera":false,"lucien":false},"milo":"open",
		"witness":{"signed":false,"withdrawn":false,"name":0,"folio":false,"guildCopy":false,"prayer":0,"original":false,
		"attacked":false,"bellTrace":false,"canvas":false,"courtOrder":false,"missing":false,"reunited":false},
		"ending":"","rain":false,"keptBell":false,"returnedBell":false}

func _increment(target: Dictionary,changes: Variant,bounds: Array) -> bool:
	if not changes is Dictionary:
		last_error="Invalid effect map."
		return false
	for key in changes:
		if not target.has(key) or not (changes[key] is int or changes[key] is float) or int(changes[key])!=changes[key]:
			last_error="Unknown or invalid effect key "+str(key)
			return false
		target[key]=clampi(int(target[key])+int(changes[key]),int(bounds[0]),int(bounds[1]))
	return true

func valid_registration_state(s: Dictionary) -> bool:
	last_error=""
	if not s.get("node") in ["guild","guild2"] or s.get("actions")!=0 or s.get("day")!=1 or s.get("slot")!=0 or s.get("place")!="guild":
		last_error="Registration state outside supported early clock/location."
		return false
	for key in ["attr","hidden","trait","relation","flags","web","life","pack","path"]:
		if not s.get(key) is Dictionary:
			last_error="Missing native state group "+key
			return false
	for key in ["skills","history","news","discovered"]:
		if not s.get(key) is Array:
			last_error="Missing native state group "+key
			return false
	if s["flags"].get("registered",false) or s.get("battle")!=null or s.has("arc") or s.get("ending")!=null:
		last_error="Registration is closed in this state."
		return false
	for key in ["gold","hp","maxhp","sp","maxsp"]:
		if not s.get(key) is int:
			last_error="Invalid native integer field "+key
			return false
	for key in ["str","dex","con","int","wis","cha"]:
		if not s["attr"].get(key) is int:
			last_error="Invalid attribute field "+key
			return false
	for key in rules["base"]:
		if not s["hidden"].get(key) is int:
			last_error="Invalid hidden stat "+key
			return false
	for key in ["bonds","renown","locals","posts","cases","visits"]:
		if not s["web"].get(key) is Dictionary:
			last_error="Invalid relationship group "+key
			return false
	if not s["web"].get("log") is Array or not s["life"].get("team") is Array or not s["pack"].get("bag") is Dictionary:
		last_error="Invalid native life/pack/log state."
		return false
	for id in content["actors"]["faces"]:
		if not s["web"]["bonds"].get(id) is Dictionary:
			last_error="Missing actor bond "+id
			return false
		for key in ["trust","warm","guard"]:
			if not s["web"]["bonds"][id].get(key) is int:
				last_error="Invalid actor bond value "+id
				return false
	if not s["web"]["renown"].is_empty() or not s["web"]["visits"].is_empty() or not s["web"]["cases"].is_empty() or not s["life"]["team"].is_empty() or not s["pack"]["bag"].is_empty():
		last_error="Later gameplay state cannot use early registration projector."
		return false
	return true

func registration_transition(before: Dictionary,scene: Dictionary,choice: Dictionary) -> Dictionary:
	last_error=""
	# Never use the early projection after another domain took action.
	if not valid_registration_state(before):
		return {}
	var s=before.duplicate(true)
	var bounds: Dictionary=content["systems"]["bounds"]
	if not _increment(s["hidden"],choice.get("h",{}),bounds["hidden"]):
		return {}
	if choice.has("trait"):
		var id: String=choice["trait"]
		s["trait"][id]=int(s["trait"].get(id,0))+1
	var old_con: int=s["attr"]["con"]
	if not _increment(s["attr"],choice.get("attr",{}),bounds["attr"]): return {}
	if s["attr"]["con"]>old_con:
		var delta=int(s["attr"]["con"]-old_con)*int(bounds["constitutionHP"])
		s["maxhp"]+=delta
		s["hp"]=mini(s["maxhp"],s["hp"]+delta)
	for key in choice.get("flags",{}):
		s["flags"][key]=choice["flags"][key]
	if choice.has("skill") and not s["skills"].has(choice["skill"]): s["skills"].append(choice["skill"])
	if choice.has("job"): s["job"]=choice["job"]
	s["node"]=choice["to"]
	s["last"]=null
	if not _record_basic(s,before,scene,choice): return {}
	for memory in content["edition"]["mem"]:
		if before["node"]==memory["node"] and before["flags"].get(memory["key"],false):
			s["flags"]["seen_"+memory["key"]]=true
	if s["node"]=="hub":
		var register_rule: Dictionary={}
		for row in content["effects"]["relationships"]:
			if row.get("when")=={"$get":"selected.flags.registered"}:
				register_rule=row
				break
		if register_rule.is_empty(): return _fail("Missing registration relationship rule.")
		var web: Dictionary=s["web"]
		for key in register_rule["renown"]: web["renown"][key]=clampi(int(web["renown"].get(key,0))+int(register_rule["renown"][key]),-10,10)
		var effect: Dictionary=register_rule["bond"]
		var bond: Dictionary=web["bonds"][effect["actor"]]
		bond["seen"]=true
		for k in ["trust","warm","guard"]:
			bond[k]=clampi(bond[k]+int(effect[k]),-10 if k=="trust" else 0,10)
		web["log"].append({"at":0,"key":effect["actor"],"text":content["dialogue"]["record"][effect["line"]]})
		var house: String=content["world"]["houses"]["guild"][0]
		var diff: int=web["renown"]["guild"]
		web["log"].append({"at":0,"key":"public","text":house+(" +" if diff>0 else " ")+str(diff)})
		s["news"].append({"at":0,"message":content["world"]["headlines"][0]})
	_derive_early(s)
	return s
