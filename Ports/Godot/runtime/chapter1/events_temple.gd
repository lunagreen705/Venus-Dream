extends "res://runtime/chapter1/events.gd"
## G2 temple: original first Lucien conversation, prayer reading, free cancel.
## Reuse the independently tested early event reducer/clock/XP/relationship
## frame, but override all local gates, scene construction and Lucien journal
## projection. Slot 0 and actual Philo-first slot 1 are the only paid paths.
## Later revisit/transfer, kitchen, party, other city tasks are fail-closed.

const TEMPLE_NODES=["lucien","lucien2"]
const TEMPLE_ENTRY="hub.temple.lucien"
const TEMPLE_FLAGS=["printPrayer","lucienMet","prayer","prayerRead","seen_thanksOnly","seen_courierPast"]

func _init(snapshot: Dictionary,state_core: RefCounted,city_adapter: RefCounted=null)->void:
	super(snapshot,state_core,city_adapter)

func _valid(s:Dictionary)->bool:
	# Base validator covers source state structure and the early city no-party
	# boundary. No Philo capability or later derived state is assumed.
	if not super._valid(s):
		return false
	var bond:Variant=s["web"]["bonds"].get("lucien")
	if not bond is Dictionary:
		last_error="Missing Lucien relationship state"
		return false
	for field in ["trust","warm","guard"]:
		if not bond.get(field) is int:
			last_error="Invalid Lucien relationship state"
			return false
	for patch in book.get("project",{}).get("patches",[]):
		if TEMPLE_NODES.has(patch.get("id")):
			last_error="Authored temple patch requires a separately verified adapter"
			return false
	return true

func _allowed_flags()->Array:
	var flags:Array=super._allowed_flags()
	for key in TEMPLE_FLAGS:
		if not flags.has(key):flags.append(key)
	return flags

func _capability(s:Dictionary)->String:
	for key in s["flags"]:
		if not _allowed_flags().has(key):return "Other event flags require their own reviewed hooks"
	for field in ["visits","posts","cases"]:
		if not s["web"].get(field) is Dictionary or not s["web"][field].is_empty():return "Lucien revisit/city mission effects not yet integrated"
	if not s["WorldState"].get("shortUsed") is Array or not s["WorldState"]["shortUsed"].is_empty():return "Short action visit not covered"
	if not s["life"].get("left") is Dictionary or not s["life"]["left"].is_empty():return "Departure hook not integrated"
	if not s["life"].get("work") is Dictionary or not s["life"]["work"].is_empty():return "Later companion work not yet integrated"
	if not s.get("quill",{}).get("done") is Dictionary or not s["quill"]["done"].is_empty() or not s["quill"].get("tags") is Dictionary or not s["quill"]["tags"].is_empty():return "Local author-event work not covered"
	for field in ["bag","worn","bought","sold"]:
		if not s["pack"].get(field) is Dictionary or not s["pack"][field].is_empty():return "Inventory hooks not integrated"
	if not s.get("canon336",{}).get("witness") is Dictionary or not s["Knowledge"].get("tiers") is Dictionary or not s["Knowledge"].get("cards") is Array or not s["Knowledge"].get("flags") is Array or not s["PartyAndCast"].get("companions",{}).get("LUC") is Dictionary:
		return "Missing derived Lucien state"
	if not s["path"].get("record") is Array or not s["path"].get("fights") is Array or not s["path"]["fights"].is_empty() or not s["path"].get("xp") is int:return "Combat/XP hook not integrated"
	if s["news"].is_empty():return "Chapter-one headline initialization missing"
	for card in s["Knowledge"]["cards"]:
		if not card is String:return "Invalid card identity"
	for flag in s["Knowledge"]["flags"]:
		if not flag is String:return "Invalid knowledge flag identity"
	if city==null or not city.has_method("district_options") or not city.has_method("schedule") or not city.has_method("clock_projection") or not city.has_method("event_changes"):
		return "Verified city schedule hooks required"
	if s["place"]!="temple":
		return "Bridge encounter is view-only until later watch hooks are verified"
	if s["node"] not in TEMPLE_NODES+["hub"]:
		return "Unsupported temple event scene"
	if _truth(s["flags"].get("lucienMet")) or _truth(s["flags"].get("prayer")) or _truth(s["flags"].get("prayerRead")):
		return "Lucien first reading is already completed"
	var a:int=s["actions"]
	var xp:int=s["path"]["xp"]
	var f:Dictionary=s["flags"]
	var philo_met:bool=_truth(f.get("philoMet"))
	var archive:bool=_truth(f.get("archive"))
	if a==0 and xp==0 and not philo_met and not archive and not _truth(f.get("copy")) and not _truth(f.get("Philo_Neologism")):
		return ""
	# Exact cross-domain first-Philo path: no later library/folio watch or party.
	if a==1 and xp==int(content["systems"]["bounds"]["actionXP"]) and philo_met and archive and not _truth(f.get("copy")) and not _truth(f.get("Philo_Neologism")):
		return ""
	return "Only verified initial temple reading and first-Philo slot 1 are executable"

func _source_scene(s:Dictionary)->Dictionary:
	var n:String=s["node"]
	if not TEMPLE_NODES.has(n) or not core.rows.has(n):
		last_error="No supported temple row"
		return {}
	if s["place"] not in ["temple","gate"]:
		last_error="Unexpected Lucien location"
		return {}
	var row:Dictionary=core.rows[n]
	for field in ["title","speaker","text","cast","choices","art"]:
		if not row.has(field):
			last_error="Missing temple source field "+field
			return {}
	if not content["variants"]["scenes"].get(n,[]).is_empty():
		last_error="Unverified temple variant"
		return {}
	var sc:Dictionary={"node":n,"title":_eval(row["title"],s),"speaker":_eval(row["speaker"],s),"text":_eval(row["text"],s),"actorIds":_eval(row["cast"],s),"art":_eval(row["art"],s),"raw":[]}
	if n=="lucien":
		# Exact withParty (bridge only), tell336 prefix and flow337 suffix.
		if s["place"]=="gate":sc["text"]=content["dialogue"]["withParty"]["lucien"]+sc["text"]
		sc["text"]=content["dialogue"]["tell336"]["lucien"]+"\n"+sc["text"]+"\n"+content["dialogue"]["flow337"]["lucien"]
	# Source/story335.js decorate335/memories335: the existing prologue
	# thanksOnly recollection resurfaces exactly here. Never infer another memory.
	for memory in content["edition"]["mem"]:
		if memory["node"]==n and _truth(s["flags"].get(memory["key"])):
			if memory["key"]!="thanksOnly" or not memory.get("echo") is String:
				last_error="Unverified temple memory branch"
				return {}
			sc["text"]+="\n\n"+memory["echo"]
	# Source/campaign.js localStage explicitly moves either scene at the gate.
	var album:Dictionary=book["presentation"]["album"]
	var site:Variant="bridge" if s["place"]=="gate" else album["location"].get(n)
	if site!=null:
		if content["journey"]["backgrounds"].has(site):sc["art"]=site
		else:sc["art"]=album["bg"].get(site,sc["art"])
	var ids:Dictionary={}
	for c in row["choices"]:
		if not c is Dictionary:
			last_error="Malformed temple option"
			return {}
		for key in c:
			if not CHOICE_FIELDS.has(key):
				last_error="Unsupported temple command field "+key
				return {}
		if c.get("stage")!=null:
			last_error="Unsupported stage in temple event"
			return {}
		if c.has("when") and not _truth(_eval(c["when"],s)):continue
		var cond:Variant=_eval(c["cond"],s) if c.has("cond") else true
		if cond is bool and not cond:continue
		var raw:Dictionary=_eval(c,s)
		if not raw.get("choiceId") is String or ids.has(raw["choiceId"]) or not raw.get("text") is String:
			last_error="Invalid temple choice identity"
			return {}
		ids[raw["choiceId"]]=true
		if raw.get("to") not in ["lucien2","hub"]:
			last_error="Unverified temple destination"
			return {}
		sc["raw"].append(raw)
	if not last_error.is_empty() or sc["raw"].is_empty():
		return {}
	return sc

func _entry_choice(s:Dictionary,sel:Dictionary)->Dictionary:
	if s["node"]!="hub" or sel.get("choiceId")!=TEMPLE_ENTRY or s["place"]!="temple" or s["actions"]>=6:
		return {}
	if city==null or not city.has_method("district_options"):
		last_error="Missing verified city projection"
		return {}
	var result:Dictionary=city.district_options(s)
	if not result.get("ok",false):
		last_error=result.get("error","District view not available")
		return {}
	for option in result["options"]:
		if option["selector"]==sel and option["available"] and option["to"]=="lucien":
			return option["source"].duplicate(true)
	return {}

func entry_status(s:Dictionary,sel:Dictionary)->Dictionary:
	last_error=""
	if not _valid(s) or not _selector_valid(sel):
		return {"ok":false,"reason":last_error if not last_error.is_empty() else "Invalid temple entry selector"}
	var c:Dictionary=_entry_choice(s,sel)
	if c.is_empty() or not last_error.is_empty():
		return {"ok":false,"reason":"Lucien temple entry not currently available"}
	var issue=_capability(s)
	if not issue.is_empty():
		return {"ok":false,"reason":issue}
	if int(c.get("cost",0))!=1 or c.has("time") or c.get("to")!="lucien":
		return {"ok":false,"reason":"Unexpected temple entry semantics"}
	return {"ok":true,"reason":""}

func _flags_from(s:Dictionary,before:Dictionary,c:Dictionary,group:String)->bool:
	if not super._flags_from(s,before,c,group):return false
	# Source/story335.js completed335: perceiving this echo, not merely carrying
	# the original prologue flag, unlocks its witnessed marker.
	if group=="onScene":
		for memory in content["edition"]["mem"]:
			if memory["node"]==before["node"] and _truth(before["flags"].get(memory["key"])):
				if memory["key"]!="thanksOnly":
					last_error="Unverified temple memory record"
					return false
				s["flags"]["seen_"+memory["key"]]=true
	return true

func _watch_and_xp(s:Dictionary,before:Dictionary,scene:Dictionary)->bool:
	if content["systems"]["vocations"].has(s["job"]):
		return super._watch_and_xp(s,before,scene)
	# JS installWorld builds vocations by each project career's source
	# template. The early shared helper uses the vocation key only as a
	# guard; pass that actual template to the guard and restore the job
	# immediately. XP/watch effects remain the shared reducer, not a replay.
	for career in book["project"]["careers"]:
		if career["name"]==s["job"] and content["systems"]["vocations"].has(career["template"]):
			var original_job:String=s["job"]
			s["job"]=career["template"]
			var ok:bool=super._watch_and_xp(s,before,scene)
			s["job"]=original_job
			return ok
	return false

func _refresh_philo(s:Dictionary)->void:
	# The base reducer's final hook updates the exact already-proven PHL and
	# watch calendar pieces. In this narrow slot-0/1 adapter those are safe and
	# relevant when arriving after Philo; don't re-run G2a initial state.
	super._refresh_philo(s)
	var f:Dictionary=s["flags"]
	var original:bool=_truth(f.get("prayer")) and not _truth(f.get("prayerGiven")) and s["web"]["visits"].get("lucien",0)!=-1
	var retained:bool=s["web"]["visits"].get("lucien",0)==1 and original
	var tier:int=2 if retained else (1 if _truth(f.get("lucienMet")) else 0)
	var k:Dictionary=s["Knowledge"]
	k["private_prayer_kept"]=retained
	k["tiers"]["lucien"]=tier
	# First reading is possession, not the later forehead testimony.
	var cards:Array=[]
	for who in content["systems"]["peers337"]:
		var code:String=content["systems"]["peers337"][who]
		if code!="LUC":
			for card in k["cards"]:
				if card.begins_with(code+"_"):cards.append(card)
			continue
		for i in range(1,tier*5+1):
			var visible:=true
			match i:
				2: visible=_truth(f.get("lucienSourceHeard",s["web"]["visits"].get("lucien",0)==1))
				4: visible=retained
				5: visible=_truth(s["web"]["cases"].get("dead"))
				6: visible=_truth(f.get("lucienLime350"))
				7: visible=_truth(f.get("heardWhisper"))
				9: visible=_truth(f.get("Loin_PrepaidDeath")) or (s["life"]["team"].has("lorin") and s["life"]["team"].has("lucien"))
				10: visible=_truth(f.get("seen_thanksOnly"))
			if visible:cards.append("LUC_%02d"%i)
	for card in k["cards"]:
		if card.begins_with("V09_"):cards.append(card)
	k["cards"]=cards
	s["PartyAndCast"]["companions"]["LUC"]["tier"]=tier
	s["canon336"]["witness"]["original"]=original
