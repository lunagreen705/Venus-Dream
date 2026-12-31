extends "res://runtime/chapter1/events_streets.gd"
## Exact original watch/rest and party changes, restricted to actual
## independent source trajectories. No new fatigue or party state rules.
const WATCH_STREETS=["dragon","fae","giant","dead","sea","blood"]
const PARTY_IDS=["elin","philo","vera","lucien"]
func _allowed_flags()->Array:
	var out:Array=super._allowed_flags()
	for key in ["veraMet","shortcut","Loin_PrepaidDeath"]:
		if not out.has(key):out.append(key)
	return out

func _valid(s:Dictionary)->bool:
	if not s.get("life") is Dictionary or not s["life"].get("team") is Array or s["life"]["team"].size()>2 or not s["life"].get("left") is Dictionary or not s["life"].get("work") is Dictionary or not s["life"].get("diary") is Array:return false
	if not s.get("WorldState") is Dictionary or not s["WorldState"].get("encounters") is Dictionary or not s["WorldState"].get("shortUsed") is Array:return false
	if not s.get("ItemLedger") is Dictionary or not s.get("path") is Dictionary or not s["path"].get("fights") is Array:return false
	if not s.get("quill") is Dictionary or not s["quill"].get("done") is Dictionary or not s["quill"].get("tags") is Dictionary:return false
	var seen:Array=[]
	for id in s["life"]["team"]:
		if id not in PARTY_IDS or seen.has(id):return false
		seen.append(id)
	var frame:Dictionary=s.duplicate(true);frame["life"]["team"]=[]
	if not super._valid(frame):return false
	for id in s["life"]["left"]:
		if id not in ["elin","philo"] or s["life"]["left"][id]!=("歸隊執勤" if id=="elin" else "北上送稿"):return false
	return true

func _watch_profile(s:Dictionary)->bool:
	var q:Dictionary=s["web"]["cases"];var f:Dictionary=s["flags"];var a:int=s["actions"]
	if a<0 or a>6 or not s["web"]["posts"].is_empty() or not s["web"]["visits"].is_empty() or not s["life"]["team"].is_empty() or not s["life"]["left"].is_empty():return false
	for id in PARTY_IDS:
		if _truth(f.get(id+"Met")):return false
	var count:int=q.size()
	if count not in [a,a+1] or count>6 or (a==0 and count==0):return false
	var used:Array=[]
	for i in range(count):
		if q.get(WATCH_STREETS[i])!=1:return false
		used.append(i)
	return s["WorldState"]["shortUsed"]==used and s["path"]["xp"]==0

func _party_profile(s:Dictionary)->bool:
	var f:Dictionary=s["flags"];var a:int=s["actions"];var met:Array=[]
	for id in PARTY_IDS:
		if _truth(f.get(id+"Met")):met.append(id)
	if met not in [["elin","lucien"],["philo"],["vera"],["lucien"]]:return false
	if a<1 or a>6 or s["path"]["xp"]!=(4 if met.size()==2 else 2) or not s["web"]["cases"].is_empty() or not s["web"]["posts"].is_empty() or not s["web"]["visits"].is_empty() or not s["WorldState"]["shortUsed"].is_empty():return false
	for id in s["life"]["team"]:
		if id not in met:return false
	for id in s["life"]["left"]:
		if id not in met or id in s["life"]["team"]:return false
	return true

func _party_used(s:Dictionary)->bool:
	# Source remember() is the original accepted party history, not a
	# new flag. Existing solo initial encounter/rest routing stays intact.
	for item in s["life"]["diary"]:
		var actor:String=item.get("id","")
		if actor not in PARTY_IDS:continue
		if item.get("text")==content["actors"]["companions"][actor]["join"] or item.get("text")=="暫別。若行程允許，可以再會合。":return true
	return false

func scene_supported(s:Dictionary)->bool:
	last_error=""
	return _valid(s) and _capability(s).is_empty()

func _capability(s:Dictionary)->String:
	for key in s["flags"]:
		if not _allowed_flags().has(key):return "Unproved prior party/watch event"
	if not s["path"]["fights"].is_empty() or s["path"]["track"]!=null or not s["quill"]["done"].is_empty() or not s["quill"]["tags"].is_empty() or _truth(s["quill"].get("final")):return "Other campaign domain not installed"
	if not s["WorldState"]["encounters"].is_empty():return "Encounter history not verified"
	for key in ["bag","worn","sold","bought"]:
		if not s["pack"][key].is_empty():return "Unverified inventory interaction"
	var n:String=s["node"]
	if _watch_profile(s):
		if n in ["hub","pause"]:return ""
		if s["actions"]<6 and n=="case_"+WATCH_STREETS[s["actions"]] and _short_open(s) and s["web"]["cases"].size()==s["actions"]:return ""
	if _party_profile(s) and (n=="hub" or n=="pause" and _party_used(s)):return ""
	return "Outside verified source watch/party profile"

func _entry_choice(s:Dictionary,sel:Dictionary)->Dictionary:
	if s["node"]!="hub" or s["actions"]>=6:return {}
	var id:String=sel.get("choiceId","")
	var next:String=""
	if id=="hub.02":
		if not _watch_profile(s) and not _party_used(s):return {}
		next="pause"
	elif _watch_profile(s) and _short_open(s) and s["web"]["cases"].size()==s["actions"] and id=="hub.case_"+WATCH_STREETS[s["actions"]]:next=id.trim_prefix("hub.")
	if next.is_empty():return {}
	# The reset proof consumes exactly one original short case each watch.
	if _watch_profile(s) and next=="pause" and s["web"]["cases"].size()!=s["actions"]+1:return {}
	var hub:Dictionary=city.district_options(s)
	if not hub.get("ok",false):return {}
	for opt in hub["options"]:
		if opt["selector"]==sel and opt["available"] and opt["to"]==next:return opt["source"].duplicate(true)
	return {}

func _source_scene(s:Dictionary)->Dictionary:
	if s["node"]!="pause":return super._source_scene(s)
	var row:Dictionary=core.rows["pause"]
	var sc={"node":"pause","title":_eval(row["title"],s),"speaker":_eval(row["speaker"],s),"text":_eval(row["text"],s),"actorIds":_eval(row["cast"],s),"art":book["presentation"]["album"]["bg"].get(s["place"],"town"),"raw":[]}
	for c in row["choices"]:sc["raw"].append(_eval(c,s))
	return {} if not last_error.is_empty() else sc

func _verified_option(s:Dictionary,id:String)->bool:
	if s.get("node")=="pause":return id=="pause.01"
	if str(s.get("node","")).begins_with("case_"):
		var a:Variant=s.get("actions")
		return a is int and a>=0 and a<6 and id=="case_"+WATCH_STREETS[a]+".01"
	return false

func _routine(s:Dictionary,id:String,a:int)->Array:
	if id=="elin" and a>=4 and _truth(s["flags"].get("truce")):return [null,"橋頭留守"]
	if id=="lucien" and _truth(s["flags"].get("delivered")):return ["temple",content["dialogue"]["routine"]["lucien"]]
	var plan:Array=content["chapter"]["routines"].get(id,[])
	return plan[a] if a>=0 and a<plan.size() else [null,"已離開"]

func _remember_party(s:Dictionary,id:String,line:String)->void:
	s["web"]["log"].append({"at":s["actions"],"key":id,"text":line})
	_diary(s,id,line)

func _leave(s:Dictionary,id:String,why:String)->void:
	if not s["life"]["team"].has(id):return
	s["life"]["team"].erase(id);s["life"]["left"][id]=why
	_remember_party(s,id,content["actors"]["companions"][id]["exit"])

func party_status(s:Dictionary,sel:Dictionary)->Dictionary:
	last_error=""
	if not _valid(s) or not _party_profile(s) or not _capability(s).is_empty() or s["node"]!="hub" or s["actions"]>=6 or sel.size()!=3 or sel.get("kind")!="party" or sel.get("actorId") not in PARTY_IDS or sel.get("action") not in ["join","part"]:return {"ok":false,"reason":"Unsupported original party context"}
	var id:String=sel["actorId"]
	var team:Array=s["life"]["team"]
	if sel["action"]=="part":return {"ok":team.has(id),"reason":"Not a current companion"}
	var b:Dictionary=s["web"]["bonds"][id]
	if _truth(s["life"]["left"].get(id)) or team.has(id) or _routine(s,id,s["actions"])[0]!=s["place"] or not _truth(s["flags"].get(id+"Met")) or b["guard"]>=3 or s["web"]["visits"].get(id)==-1 or b["trust"]<1 or team.size()>=2:return {"ok":false,"reason":"Original companion eligibility not met"}
	return {"ok":true,"reason":""}

func party_apply(s:Dictionary,sel:Dictionary)->Dictionary:
	var gate:Dictionary=party_status(s,sel)
	if not gate["ok"]:return _reject(gate["reason"])
	var x:Dictionary=s.duplicate(true);var id:String=sel["actorId"]
	if sel["action"]=="join":
		x["life"]["team"].append(id)
		_remember_party(x,id,content["actors"]["companions"][id]["join"])
	else:
		x["life"]["team"].erase(id)
		_remember_party(x,id,"暫別。若行程允許，可以再會合。")
	# Original rearrange() returns after remember() without regenerating
	# derived journal groups. The next original choice projects those.
	return {"ok":true,"state":x,"error":"","rngCalls":0}

func _watch(s:Dictionary,before:Dictionary)->bool:
	var a:int=s["actions"]
	if a!=before["actions"]+1 or a not in [1,2,3,4,5,6]:return false
	var l:Dictionary=s["life"];var w:Dictionary=l["work"];var f:Dictionary=s["flags"];var team:Array=l["team"];var lines:Dictionary=content["dialogue"]["liveWatch"]
	if a==1 and not team.has("elin"):_diary(s,"elin",lines["note"])
	if a==2:
		if not team.has("philo"):
			w["cache"]=not _truth(f.get("copy")) and s["web"]["visits"].get("philo")!=-1
			_diary(s,"philo",lines["note_2" if w["cache"] else "note_3"])
		else:_diary(s,"philo",lines["note_4"])
	if a==3 and _truth(w.get("cache")) and not team.has("vera") and s["web"]["visits"].get("vera")!=-1 and not _truth(f.get("scrap")):
		w["handoff"]=true;_diary(s,"vera",lines["scrap"])
	if a==3 and not team.has("lucien") and not _truth(f.get("delivered")):
		w["dressing"]=true;_diary(s,"lucien",lines["delivered"])
	if a==4:
		for id in ["elin","philo"]:
			var settled:bool=_truth(f.get("truce")) if id=="elin" else _truth(f.get("copy")) or s["web"]["visits"].get("philo")==1
			if team.has(id) and not settled:_leave(s,id,"歸隊執勤" if id=="elin" else "北上送稿")
			elif team.has(id):_diary(s,id,lines["elin_2" if id=="elin" else "elin_3"])
			else:_diary(s,id,str(_routine(s,id,a)[1])+"。")
		if not team.has("vera") and not _truth(f.get("merchantMet")) and s["web"]["visits"].get("vera")!=-1:
			w["tip"]=true;_diary(s,"vera",lines["merchantMet"])
	if a==5 and not team.has("elin") and _truth(w.get("dressing")) and not _truth(f.get("truce")) and s["web"]["visits"].get("elin")!=-1:
		w["stretcher"]=true;_diary(s,"elin",lines["truce"])
	if a==5 and _truth(w.get("tip")) and not _truth(f.get("merchantMet")):_diary(s,"vera",lines["merchantMet_2"])
	if a==6 and not team.has("lucien") and _truth(f.get("soup")) and not _truth(f.get("delivered")):_diary(s,"lucien",lines["soup"])
	return true

func _refresh_witness(s:Dictionary)->void:
	super._refresh_witness(s)
	for actor in content["systems"]["peers337"]:
		var code:String=content["systems"]["peers337"][actor]
		var row:Dictionary=s["PartyAndCast"]["companions"][code]
		row["in_party"]=s["life"]["team"].has(actor)
		row["left"]=s["life"]["left"].get(actor)

func _transition(before:Dictionary,sc:Dictionary,c:Dictionary)->Dictionary:
	var r:Dictionary=super._transition(before,sc,c)
	if not r.get("ok",false):return r
	# Original chooseCore337 calls syncClock again after changing node.
	# At final watch the hub relocates to gate; a pre-transition pause
	# clock alone cannot apply that source location rule.
	if r["state"]["node"]=="hub" and r["state"]["actions"]==6:
		var clock:Dictionary=city.clock_projection(r["state"])
		if not clock.get("ok",false):return _reject("Final original clock projection failed")
		r["state"]=clock["state"]
	return r
