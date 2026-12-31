extends "res://runtime/chapter1/events_temple_revisit.gd"
## Source-derived original local cases and faction appointments. Short
## opportunities consume the actual current watch's short slot, not a day.
## Only independently source-proved contexts; no injected street flags.
const LOCAL_FLAGS=["NightMarket_Passage","Philo_ClayEvidence","Giant_BorderRecord","Clay_Resignation","C3_ClaimRenewed","C3_ClaimBoughtOut","C3_ClaimReceipt","soldRain"]

func _eval(v:Variant,s:Dictionary)->Variant:
	if v is Dictionary and v.size()==1 and v.get("$context")=="rain":return content["world"]["money338"]["rain"]
	return super._eval(v,s)

func _valid(s:Dictionary)->bool:
	if not super._valid(s):return false
	for p in book["project"]["patches"]:
		if str(p.get("id","")).begins_with("case_") or str(p.get("id","")).begins_with("post_"):
			last_error="Authored local patch needs distinct verification";return false
	return true

func _allowed_flags()->Array:
	var flags:Array=super._allowed_flags()
	for key in content["world"]["streets"]:
		flags.append("street_"+key+"_a");flags.append("street_"+key+"_b")
	flags.append_array(LOCAL_FLAGS)
	return flags

func _node_known(n:String)->bool:
	return n.begins_with("case_") and content["world"]["streets"].has(n.trim_prefix("case_")) or n.begins_with("post_") and content["world"]["houses"].has(n.trim_prefix("post_"))

func _short_open(s:Dictionary)->bool:
	return s["actions"]<6 and not _truth(s["flags"].get("departure")) and not s["WorldState"]["shortUsed"].has(s["actions"])

func _capability(s:Dictionary)->String:
	for key in s["flags"]:
		if not _allowed_flags().has(key):return "Unverified prior story state"
	var n:String=s["node"]
	if n!="hub" and not _node_known(n):return "Outside local source domain"
	if city==null or not s["web"]["visits"].is_empty() or not s["life"]["left"].is_empty() or s["life"]["team"]!=[]:return "Companion effects require separate verified domain"
	if not s["WorldState"].get("shortUsed") is Array or not s["WorldState"].get("encounters") is Dictionary or not s["WorldState"]["encounters"].is_empty():return "Invalid short action or encounter history"
	if not s["path"]["fights"].is_empty() or s["path"]["track"]!=null or not s["quill"]["done"].is_empty() or not s["quill"]["tags"].is_empty() or _truth(s["quill"].get("final")):return "Combat/author events not integrated"
	for key in ["bag","worn","sold","bought"]:
		if not s["pack"][key].is_empty():return "Inventory combinations not verified"
	for id in s["web"]["cases"]:
		if not content["world"]["streets"].has(id) or s["web"]["cases"][id] not in [-1,1]:return "Unknown local case state"
	for id in s["web"]["posts"]:
		if not content["world"]["houses"].has(id) or s["web"]["posts"][id]!=true:return "Unknown post state"
	var f:Dictionary=s["flags"];var q:Dictionary=s["web"]["cases"];var posts:Dictionary=s["web"]["posts"];var a:int=s["actions"]
	var clean_city:bool=not _truth(f.get("philoMet")) and not _truth(f.get("lucienMet")) and not _truth(f.get("veraMet")) and not _truth(f.get("elinMet"))
	if a==0 and clean_city and posts.is_empty() and q.size()<=1 and s["path"]["xp"]==0:
		if n.begins_with("case_") and (not _short_open(s) or not q.is_empty()):return "Actual short action already resolved"
		if n.begins_with("post_") and (q.size()!=1 or int(s["web"]["renown"].get(n.trim_prefix("post_"),0))<2):return "No original appointment offer"
		return ""
	if a==1 and clean_city and q in [{"demon":1},{"demon":1,"gob":1}] and posts=={"north":true} and s["path"]["xp"]==2 and n in ["hub","case_gob"]:
		if n=="case_gob" and (q.has("gob") or not _short_open(s)):return "Second short action already resolved"
		return ""
	if a==2 and _truth(f.get("philoMet")) and _truth(f.get("copy")) and _truth(f.get("Philo_Neologism")) and posts.is_empty() and q in [{},{"made":1}] and s["path"]["xp"]==4 and n in ["hub","case_made"]:
		if n=="case_made" and (q.has("made") or not _short_open(s)):return "Original clay case already resolved"
		return ""
	return "Only independently verified local case/post sequence is supported"

func _entry_choice(s:Dictionary,sel:Dictionary)->Dictionary:
	if s["node"]!="hub" or not sel.get("choiceId","").begins_with("hub."):return {}
	var n:String=sel["choiceId"].trim_prefix("hub.")
	if not _node_known(n):return {}
	if n.begins_with("case_"):
		if not _short_open(s) or s["web"]["cases"].has(n.trim_prefix("case_")):return {}
		if s["actions"]==1 and n!="case_gob" or s["actions"]==2 and n!="case_made":return {}
	elif s["actions"]!=0 or s["web"]["cases"].size()!=1:return {}
	var hub:Dictionary=city.district_options(s)
	if not hub.get("ok",false):return {}
	for opt in hub["options"]:
		if opt["selector"]==sel and opt["available"] and opt["to"]==n:return opt["source"].duplicate(true)
	return {}

func entry_status(s:Dictionary,sel:Dictionary)->Dictionary:
	last_error=""
	if not _valid(s) or not _selector_valid(sel):return {"ok":false,"reason":"Invalid local selector/state"}
	var issue:String=_capability(s)
	if not issue.is_empty():return {"ok":false,"reason":issue}
	var c:Dictionary=_entry_choice(s,sel)
	return {"ok":not c.is_empty(),"reason":"Actual original local offer absent" if c.is_empty() else ""}

func _source_scene(s:Dictionary)->Dictionary:
	var n:String=s["node"]
	if not _node_known(n) or not core.rows.has(n):return {}
	var row:Dictionary=core.rows[n]
	var sc={ "node":n,"title":_eval(row["title"],s),"speaker":_eval(row["speaker"],s),"text":_eval(row["text"],s),"actorIds":_eval(row["cast"],s),"art":_eval(row["art"],s),"raw":[] }
	if n in ["case_human","case_dead","case_made","case_giant","case_dragon"]:sc["text"]+="\n"+content["dialogue"]["tell336"][n]
	for variant in content["variants"]["scenes"].get(n,[]):
		if _truth(_eval(variant["when"],s)):
			last_error="Unverified local scene variant";return {}
	for option in row["choices"]:
		if option.has("when") and not _truth(_eval(option["when"],s)):continue
		if option.has("cond") and not _truth(_eval(option["cond"],s)):continue
		var raw:Dictionary=_eval(option,s)
		if n.begins_with("case_") and raw.get("time",0):
			raw.erase("time");raw.erase("cost");raw.erase("free");raw["short"]=true
		sc["raw"].append(raw)
	var site:Variant=content["world"]["streets"][n.trim_prefix("case_")][2] if n.begins_with("case_") else content["world"]["houses"][n.trim_prefix("post_")][1]
	if site!=null and content["journey"]["backgrounds"].has(site) and not content["journey"]["backgrounds"].has(sc["art"]):sc["art"]=site
	return {} if not last_error.is_empty() else sc

func _verified_option(s:Dictionary,id:String)->bool:
	# Night market and Philo clay evidence only the source positive
	# additional-watch branches are independently proved.
	return s["actions"]==0 or id in ["case_gob.01","case_made.01"]

func view(s:Dictionary)->Dictionary:
	var r:Dictionary=super.view(s)
	if r.get("ok",false):
		for option in r["scene"]["options"]:
			if not _verified_option(s,option["selector"].get("choiceId","")):
				option["supported"]=false;option["reason"]="Additional-watch counterpart awaits exact source proof"
	return r

func apply(s:Dictionary,sel:Dictionary,rng:Callable)->Dictionary:
	if not _verified_option(s,sel.get("choiceId","")):return _reject("Unverified additional-watch local choice")
	return super.apply(s,sel,rng)

func _record_relationships(s:Dictionary,before:Dictionary,c:Dictionary,sc:Dictionary)->bool:
	var base:Dictionary=c.duplicate(true);base.erase("effect")
	if not super._record_relationships(s,before,base,sc):return false
	var effect:Dictionary=c.get("effect",{})
	var w:Dictionary=s["web"];var at:int=before["actions"]
	if effect.has("local"):
		var l:Array=effect["local"];var id:String=l[0];var side:int=l[1];var r:Array=content["world"]["streets"][id]
		if w["cases"].has(id) or not _short_open(before) or side not in [-1,1]:return false
		w["cases"][id]=side
		_increment(w["locals"],{id:2*side},[-10,10])
		var sponsor:String=r[7 if side==1 else 8];var rival:String=r[8 if side==1 else 7]
		_increment(w["renown"],{sponsor:2,rival:-1},[-10,10])
		var houses:Dictionary=content["world"]["houses"]
		w["log"].append({"at":at,"key":"case_"+id,"text":r[5 if side==1 else 6]+"　"+houses[sponsor][0]+" +2 ／ "+houses[rival][0]+" −1"})
	elif effect.has("post"):
		var id:String=effect["post"]
		if w["posts"].has(id) or int(before["web"]["renown"].get(id,0))<2:return false
		w["posts"][id]=true
		w["log"].append({"at":at,"key":"post_"+id,"text":"受任為"+content["world"]["houses"][id][2]+"。"})
	elif not effect.is_empty():return false
	return true

func _watch(s:Dictionary,before:Dictionary)->bool:
	if s["actions"]==1 and before["actions"]==0:
		_diary(s,"elin",content["dialogue"]["liveWatch"]["note"]);return true
	return super._watch(s,before)

func _mark_street(f:Dictionary,id:String,on:bool)->void:
	if on:f[id]=true
	else:f.erase(id)

func _refresh_witness(s:Dictionary)->void:
	super._refresh_witness(s)
	var q:Dictionary=s["web"]["cases"];var f:Dictionary=s["flags"];var w:Dictionary=s["WorldState"];var l:Dictionary=s["ItemLedger"]
	for id in content["world"]["streets"]:
		var side:int=int(q.get(id,0));s["canon336"]["local"][id]=side
		_mark_street(f,"street_"+id+"_a",side==1);_mark_street(f,"street_"+id+"_b",side==-1)
	_mark_street(f,"NightMarket_Passage",q.get("demon")==1 and q.get("gob")==1)
	_mark_street(f,"Philo_ClayEvidence",_truth(f.get("Philo_Neologism")) and q.get("made")==1)
	_mark_street(f,"Giant_BorderRecord",q.get("giant")==1)
	_mark_street(f,"Clay_Resignation",q.get("made")==1)
	var debt:String="renewed" if q.get("dragon")==1 else "bought_out" if q.get("dragon")==-1 else "unseen"
	_mark_street(f,"C3_ClaimRenewed",debt=="renewed");_mark_street(f,"C3_ClaimReceipt",debt=="renewed");_mark_street(f,"C3_ClaimBoughtOut",debt=="bought_out")
	if q.get("fae")==1:f["soldRain"]=true
	w["red_scale_debt"]=debt;w["rain_contract"]="sold" if _truth(f.get("soldRain")) else "released" if q.get("fae")==-1 else "open";w["night_market_priority"]=_truth(f.get("NightMarket_Passage"))
	l["red_scale_receipt"]={"owned":int(debt=="renewed"),"transferable":false};l["rain_sale"]={"paid_G":int(content["world"]["money338"]["rain"]) if _truth(f.get("soldRain")) else 0}
	var flags:Array=[]
	for key in f:
		if not _truth(f[key]):continue
		for prefix in ["C3_","Elinor_","Philo_","Vera_","Lucien_","Loin_","Encounter_","street_","Ext_","NightMarket_","Giant_","Clay_"]:
			if key.begins_with(prefix):flags.append(key);break
	flags.sort();s["Knowledge"]["flags"]=flags;s["PartyAndCast"]["carry_flags"]=flags.duplicate()

func _transition(before:Dictionary,sc:Dictionary,c:Dictionary)->Dictionary:
	if c.get("short",false) and not _short_open(before):return _reject("Original short slot used")
	var r:Dictionary=super._transition(before,sc,c)
	if not r.get("ok",false):return r
	var s:Dictionary=r["state"]
	if c.get("short",false):
		s["WorldState"]["shortUsed"].append(before["actions"])
		s["WorldState"]["short_slot_left"]=0
	return r
