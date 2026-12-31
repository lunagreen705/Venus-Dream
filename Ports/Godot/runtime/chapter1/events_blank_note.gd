extends "res://runtime/chapter1/events_departure.gd"
## Separate actual original Vera -> merchant investigation -> early departure
## -> portrait sketch -> linked time-rift proof -> published report -> Awake.
## Do not relax the independent retained-prayer departure adapter.
const CombatCheck=preload("res://runtime/chapter1/combat.gd")
const OPENING_IDS=["fire337.01","bowl337.01","spoon337.01","dream1.01","dream2.03","past1.01","past2.02","past3.03","wake.03","guild.01","guild2.01"]
const NODES_BLANK=["vera","vera2","merchant","merchant2","merchantFail","writ","depart","road","altar","portraitSketch","bargain","resolve","return","pennyDesk","after","lastDream","end"]
const ENTRY_BLANK={"hub.inn.vera":"vera","hub.market.merchant":"merchant","hub.guild.writ":"writ","hub.03":"depart"}
const CHOICES_BLANK={"vera":"vera.01","vera2":"vera2.01","merchant":"merchant.02","merchant2":"merchant2.01","merchantFail":"merchantFail.01","writ":"writ.01","depart":"depart.01","road":"road.01","altar":"altar.09","portraitSketch":"portraitSketch.01","bargain":"bargain.01","resolve":"resolve.01","return":"return.01","pennyDesk":"pennyDesk.02","after":"after.01","lastDream":"lastDream.03"}
const HISTORY_AFTER=["hub.inn.vera","vera.01","vera2.01","hub.market.merchant","merchant.02","merchant2.01","depart.01","road.01","altar.09","portraitSketch.01","bargain.01","resolve.01","return.01","pennyDesk.02","after.01","lastDream.03"]
const HISTORY_COUNTS={"vera":12,"vera2":13,"merchant":15,"merchant2":16,"merchantFail":16,"depart":17,"road":18,"altar":19,"portraitSketch":20,"bargain":21,"resolve":22,"return":23,"pennyDesk":24,"after":25,"lastDream":26,"end":27}
const FLAGS_BLANK=["veraMet","shortcut","coin","writ","portraitExamined","portraitMemory","canvasSeal","sawHand","merchantMet","departure","seen_snowDoor","sawAltar","portraitChanged","Encounter_bellkeeper_Negotiated","time_rift","spared","bellLeft","chapel","Loin_PrepaidDeath","published","pennyOffered","pennySkipped","endAwake","street_dragon_a","street_dragon_b","street_fae_a","street_fae_b","C3_ClaimRenewed","C3_ClaimBoughtOut","C3_ClaimReceipt","soldRain"]
var checker:RefCounted

func _init(snapshot:Dictionary,state_core:RefCounted,city_adapter:RefCounted=null)->void:
	super(snapshot,state_core,city_adapter)
	checker=CombatCheck.new(snapshot)

func _valid(s:Dictionary)->bool:
	var frame:Dictionary=s.duplicate(true)
	frame.erase("push337")
	if not super._valid(frame):return false
	for patch in book["project"]["patches"]:
		if patch.get("id") in NODES_BLANK+["hub"]:
			last_error="Authored blank-note patch unsupported";return false
	for id in ["vera","merchant","goblin","clerk","lily"]:
		if not s["web"]["bonds"].get(id) is Dictionary:
			last_error="Missing source relationship";return false
		for key in ["trust","warm","guard"]:
			if not s["web"]["bonds"][id].get(key) is int:
				last_error="Invalid source relationship";return false
	return true

# Real independent street-origin branch from source local reducer.
# Exactly one dragon/fae case at the original opening watch; no other
# unproved post, artifact, party or market combinations.
func _street_origin(s:Dictionary)->String:
	var q:Dictionary=s["web"]["cases"]
	if q.size()!=1:return ""
	var key:String=q.keys()[0]
	if key not in ["dragon","fae"] or q[key] not in [1,-1]:return ""
	var side:int=q[key]
	var f:Dictionary=s["flags"]
	if not _truth(f.get("street_"+key+("_a" if side==1 else "_b"))):return ""
	if key=="dragon":
		if s["WorldState"].get("red_scale_debt")!=("renewed" if side==1 else "bought_out") or _truth(f.get("C3_ClaimReceipt"))!=(side==1) or s["ItemLedger"]["red_scale_receipt"]["owned"]!=int(side==1):return ""
	else:
		if s["WorldState"].get("rain_contract")!=("sold" if side==1 else "released") or _truth(f.get("soldRain"))!=(side==1):return ""
	return key

func _street_offset(s:Dictionary)->int:return 0 if _street_origin(s).is_empty() else 2
func _merchant_closed(s:Dictionary)->bool:return s["WorldState"]["shortUsed"]==([0,1] if _street_offset(s)==2 else [1])

func _literal_label(id:String)->String:
	if id.begins_with("hub.case_"):
		return content["world"]["streets"].get(id.trim_prefix("hub.case_"),["","","",""])[3]
	if id.begins_with("hub."):
		for place in ["inn","market","guild"]:
			for c in content["world"]["district"]["routes"].get(place,[]):
				if c.get("choiceId")==id and c.get("text") is String:return c["text"]
	else:
		var node:String=id.split(".")[0]
		for c in core.rows.get(node,{}).get("choices",[]):
			if c.get("choiceId")==id and c.get("text") is String:return c["text"]
	return ""

func _history_ok(s:Dictionary)->bool:
	var actual:Array=s["history"]
	var expected:Array=OPENING_IDS+HISTORY_AFTER
	if _truth(s["flags"].get("coin")):expected[13]="vera2.02"
	if s["node"]=="merchantFail" or _truth(s["flags"].get("portraitMemory")):expected[16]="merchantFail.01"
	var writ_branch:bool=_truth(s["flags"].get("writ")) or s["node"]=="writ"
	if writ_branch:
		expected.insert(17,"hub.guild.writ");expected.insert(18,"writ.01")
	var street:String=_street_origin(s)
	var delta:int=_street_offset(s)
	if not street.is_empty():
		expected.insert(11,"hub.case_"+street)
		expected.insert(12,"case_"+street+(".01" if s["web"]["cases"][street]==1 else ".02"))
	if actual.size()<11 or actual.size()>expected.size():return false
	for i in range(actual.size()):
		var label:String=_literal_label(expected[i])
		if label.is_empty() or actual[i].get("text")!=label:return false
	var n:String=s["node"]
	if n=="hub":return actual.size()-delta in ([19] if writ_branch else [11,14,17])
	if n=="writ":return actual.size()==18
	return int(HISTORY_COUNTS.get(n,-1))+(2 if writ_branch else 0)+delta==actual.size()

func _short_open(s:Dictionary)->bool:
	return s["actions"]<6 and not _truth(s["flags"].get("departure")) and not s["WorldState"]["shortUsed"].has(s["actions"])

func _capability(s:Dictionary)->String:
	var f:Dictionary=s["flags"];var n:String=s["node"]
	if s["job"]!="戰士" or not _history_ok(s):return "Only the replayable verified blank-note opening and choice history is supported"
	var allowed:Array=["warmed337","spoon337","snowDoor","warmBowl","dreamWatch","letter","registered"]+FLAGS_BLANK
	for key in f:
		if not allowed.has(key):return "Other source event history not verified"
	if n not in NODES_BLANK+["hub"]:return "Unknown blank-note scene"
	if s["actions"] not in [0,1,2] or s["life"]["team"]!=[] or not s["life"]["left"].is_empty():return "Other city/party history not verified"
	for field in ["visits","posts"]:
		if not s["web"][field].is_empty():return "Other local visits/missions not verified"
	for key in ["worn","bag","bought","sold"]:
		if not s["pack"][key].is_empty():return "Other inventory changes not verified"
	if s["path"]["track"]!=null or not s["path"]["fights"].is_empty() or not s["quill"]["done"].is_empty() or not s["quill"]["tags"].is_empty() or _truth(s["quill"].get("final")):
		return "Other combat/author history not verified"
	var street:String=_street_origin(s)
	if not s["web"]["cases"].is_empty():
		if street.is_empty() or _truth(f.get("coin")) or _truth(f.get("writ")) or n=="writ" or not s["WorldState"]["shortUsed"].has(0):return "Only genuine independent dragon/fae source continuation"
	elif s["WorldState"]["shortUsed"].has(0):return "Unproved opening short action"
	var writ:bool=_truth(f.get("writ"))
	if writ or n=="writ":
		if _truth(f.get("coin")) or _truth(f.get("portraitMemory")) or not _truth(f.get("portraitExamined")) or not _truth(f.get("shortcut")) or s["WorldState"]["shortUsed"]!=[1]:return "Separate original writ acquisition requires verified successful shortcut/merchant history"
		if n=="writ" and (writ or s["actions"]!=1 or s["place"]!="guild"):return "Incorrect source writ gate"
		if writ and (s["actions"]!=2 or s["life"]["work"]!={"cache":true}):return "Missing original second watch writ history"
	elif s["actions"]==2 or not s["life"]["work"].is_empty():return "Unverified companion work"
	if n in ["vera","vera2"] and (s["place"]!="inn" or s["actions"]!=0):return "Wrong first Vera site"
	if n in ["merchant","merchant2","merchantFail"] and (s["place"]!="market" or s["actions"]!=1):return "Wrong merchant site"
	if n in ["merchant","merchant2","merchantFail"] and not _short_open(s):return "Merchant short action already used"
	if n in ["depart","road","altar","portraitSketch","bargain","resolve","return","pennyDesk","after","lastDream","end"]:
		if not _truth(f.get("portraitExamined")) or not _truth(f.get("canvasSeal")) or not _truth(f.get("merchantMet")) or not _merchant_closed(s):return "Actual merchant sketch and short-action history required"
		if n!="depart" and f.get("departure")!="early":return "Only original early departure supported"
		if n in ["bargain","resolve","return","pennyDesk","after","lastDream","end"]:
			if not _truth(f.get("portraitChanged")) or s["path"]["xp"]!=(8 if writ else 6) or s["WorldState"]["encounters"]!={"bellkeeper":"negotiated"}:return "Actual portrait-to-bell settlement required"
		if n in ["resolve","return","pennyDesk","after","lastDream","end"] and not _truth(f.get("time_rift")):return "Both original source witnesses must be linked before proceeding"
		if n=="end" and (s.get("ending")!="醒來的人" or not _truth(f.get("endAwake"))):return "Only original Awake terminal is verified"
	if s["actions"]==0 and s["path"]["xp"]!=0:return "Invalid initial XP"
	if s["actions"] in [1,2] and n not in ["bargain","resolve","return","pennyDesk","after","lastDream","end"] and s["path"]["xp"]!=2*s["actions"]:return "Invalid first-watch XP"
	return ""

func _entry_choice(s:Dictionary,sel:Dictionary)->Dictionary:
	if s["node"]!="hub" or not ENTRY_BLANK.has(sel.get("choiceId")):return {}
	var id:String=sel["choiceId"]
	var f:Dictionary=s["flags"]
	if id=="hub.inn.vera" and (s["actions"]!=0 or s["place"]!="inn" or f.get("veraMet",false) or s["history"].size()!=11+_street_offset(s)):return {}
	if id=="hub.market.merchant" and (s["actions"]!=1 or s["place"]!="market" or not f.get("veraMet",false) or not _short_open(s) or s["history"].size()!=14+_street_offset(s)):return {}
	if id=="hub.guild.writ" and (_street_offset(s)!=0 or s["actions"]!=1 or s["place"]!="guild" or _truth(f.get("coin")) or _truth(f.get("writ")) or _truth(f.get("portraitMemory")) or not _truth(f.get("portraitExamined")) or not _truth(f.get("canvasSeal")) or not _truth(f.get("merchantMet")) or s["history"].size()!=17 or s["WorldState"]["shortUsed"]!=[1]):return {}
	if id=="hub.03":
		var writ:bool=_truth(f.get("writ"))
		if s["actions"]!=(2 if writ else 1) or s["place"]!=("guild" if writ else "market") or not f.get("portraitExamined",false) or not f.get("canvasSeal",false) or not f.get("merchantMet",false) or not _merchant_closed(s) or s["history"].size()!=(19 if writ else 17)+_street_offset(s):return {}
	var r:Dictionary=city.district_options(s)
	if not r.get("ok",false):return {}
	for o in r["options"]:
		if o["selector"]==sel and o["available"] and o["to"]==ENTRY_BLANK[id]:
			return o["source"].duplicate(true)
	return {}

func entry_status(s:Dictionary,sel:Dictionary)->Dictionary:
	last_error=""
	if not _valid(s) or not _selector_valid(sel):return {"ok":false,"reason":"Invalid blank-note entry"}
	var issue:String=_capability(s)
	if not issue.is_empty():return {"ok":false,"reason":issue}
	var c:Dictionary=_entry_choice(s,sel)
	if c.is_empty():return {"ok":false,"reason":"Verified original blank-note entry not offered"}
	if c.has("time") or c.has("roll"):return {"ok":false,"reason":"Unsupported entry timing/roll"}
	return {"ok":true,"reason":""}

func enter(s:Dictionary,sel:Dictionary)->Dictionary:
	var gate:Dictionary=entry_status(s,sel)
	if not gate["ok"]:return _reject(gate["reason"])
	var c:Dictionary=_entry_choice(s,sel)
	var row:Dictionary=core.rows["hub"]
	var scene={"title":_eval(row["title"],s),"actorIds":_eval(row["cast"],s)}
	return _transition_blank(s,scene,c,null,0)

func _road_label(row:Dictionary,id:String)->String:
	# Only author-source version may read editor labels. A new verified
	# player projection must provide the minimal separate runtime label table.
	var p:Dictionary=book.get("presentation",{})
	if p.has("playerProjection"):
		var stamp:Variant=p["playerProjection"]
		if not stamp is Dictionary or stamp.get("schemaVersion")!=1 or stamp.get("classification")!="internal-candidate-only" or stamp.get("formalReleaseApproved")!=false or stamp.get("externalShareAllowed")!=false or stamp.get("nativeExportApproved")!=false:
			return ""
		if row.has("editor") or stamp.get("projectionRevision")!="road-variant3-v1" or stamp.get("roadVariantChoiceIds")!=["road.variant3"]:
			return ""
		var t:Variant=p.get("playerRoadVariants")
		if not t is Dictionary or t.size()!=2 or t.get("schemaVersion")!=1 or not t.get("labels") is Dictionary or t["labels"].size()!=1 or not t["labels"].has("road.variant3"):
			return ""
		var label:Variant=t["labels"]["road.variant3"]
		if not label is String or label.is_empty() or id!="road.variant3":
			return ""
		# Serialize the exact one-entry schema in the same stable insertion
		# order as the Node projection; never use the source editor fallback.
		var canonical={"schemaVersion":1,"labels":{"road.variant3":label}}
		if JSON.stringify(canonical,"",false).sha256_text()!=stamp.get("playerRoadVariantsSha256"):
			return ""
		return label
	if p.has("playerRoadVariants"):
		return ""
	for option in row.get("editor",{}).get("options",[]):
		if option is Dictionary and option.get("choiceId")==id:return option.get("text","")
	return ""

func _source_scene(s:Dictionary)->Dictionary:
	var n:String=s["node"];var f:Dictionary=s["flags"]
	if not n in NODES_BLANK:return {}
	var row:Dictionary=core.rows[n]
	var sc={"node":n,"title":_eval(row["title"],s),"speaker":_eval(row["speaker"],s),"text":_eval(row["text"],s),"actorIds":_eval(row["cast"],s),"art":_eval(row["art"],s),"raw":_options_for(s,null)}
	for variant in content["variants"]["scenes"].get(n,[]):
		if variant.get("stage")!=null or not _truth(_eval(variant["when"],s)):continue
		if variant.has("choice"):
			for c in sc["raw"]:
				if c["choiceId"]==variant["choice"]:
					var id:Variant=_eval(variant["labelId"],s)
					var label:String=_road_label(row,id)
					if label.is_empty():last_error="Missing verified source variant label";return {}
					c["choiceId"]=id;c["text"]=label
		if variant.has("set"):
			for key in variant["set"]:sc["actorIds" if key=="cast" else key]=_eval(variant["set"][key],s)
		if variant.has("before"):sc["text"]=variant["before"]+sc["text"]
		if variant.has("after"):sc["text"]+=variant["after"]
		if variant.has("replace") or variant.has("offer") or variant.has("append"):
			last_error="Other scene variant not verified";return {}
	sc["raw"].append_array(_options_for(s,"color"))
	if n=="after" and _truth(f.get("Loin_PrepaidDeath")):
		var lines:Array=[content["dialogue"]["night336"]["Loin_PrepaidDeath"]]
		if not _truth(f.get("palmSeen")):lines.append(content["dialogue"]["night336"]["palmSeen"])
		sc["text"]="\n".join(lines)+"\n\n"+sc["text"]
	if n=="after" and not _street_origin(s).is_empty():
		var id:String=_street_origin(s)
		sc["text"]+=content["dialogue"]["colorScene"]["after_3"]+content["world"]["streets"][id][9 if s["web"]["cases"][id]>0 else 10]
	if n=="lastDream":
		if s["web"]["bonds"]["lily"]["guard"]>=2:
			sc["text"]+=content["dialogue"]["colorScene"]["lastDream"]
			sc["raw"]=sc["raw"].filter(func(c):return c.get("ending")!="空座之邀")
		sc["text"]+=content["dialogue"]["colorScene"]["soldRain" if _truth(f.get("soldRain")) else "soldRain_2"]
	sc["raw"].append_array(_options_for(s,"party"))
	if n=="depart":sc["text"]+="\n"+content["dialogue"]["withParty"]["depart_2"]
	if n=="writ":sc["text"]+="\n"+content["dialogue"]["tell336"]["writ"]
	sc["raw"].append_array(_options_for(s,"goods"))
	if n=="depart":sc["text"]+=content["dialogue"]["goodsScene"]["depart"]+content["dialogue"]["goodsScene"]["depart_4"]
	sc["raw"].append_array(_options_for(s,"epilogue"))
	for memory in _echoes(s):sc["text"]+="\n\n"+memory["echo"]
	sc["raw"].append_array(_options_for(s,"interlude"))
	sc["raw"].append_array(_options_for(s,"siege"))
	if n in ["merchant","merchant2","merchantFail"]:
		if not _short_open(s):
			last_error="Merchant short action unavailable";return {}
		for c in sc["raw"]:
			if c.get("time",0):
				c.erase("cost");c.erase("time");c.erase("free");c["short"]=true
				c["hint"]=content["dialogue"]["flow337"]["note"]+(" · "+c["hint"] if c.get("hint","")!="" else "")
	for c in sc["raw"]:
		# Exact source rolled DC is the approved rule table, incl. options we
		# display but do not enable.
		if c.has("roll"):
			var roll:Dictionary=c["roll"]
			var dc:int=int(roll["dc"])
			roll["dc"]=int(core.rules["dc"].get(n,11 if dc>=14 else (9 if dc>=11 else 7)))
	if n=="end" and _truth(f.get("endAwake")) and _truth(f.get("time_rift")):
		sc["text"]+="\n"+content["dialogue"]["flow337"]["end"]
	var site:Variant=book["presentation"]["album"]["location"].get(n)
	if site!=null and content["journey"]["backgrounds"].has(site) and not content["journey"]["backgrounds"].has(sc["art"]):sc["art"]=site
	return {} if not last_error.is_empty() else sc

func _link_row(s:Dictionary)->Array:
	if s["node"]!="bargain" or _truth(s["flags"].get("time_rift")):return []
	for row in content["systems"]["proofs"]:
		if row[0]=="time_rift" and _truth(_eval(row[4],s)) and _truth(_eval(row[5],s)):return row
	return []

func _pending_view(s:Dictionary)->Dictionary:
	var base:Dictionary=s.duplicate(true);base.erase("push337")
	var sc:Dictionary=_source_scene(base)
	if sc.is_empty():return _reject(last_error)
	var p:Dictionary=s["push337"];var raw:Dictionary=p["raw"]
	var lines:Dictionary=content["dialogue"]["extra337"];var options:Array=[]
	if s["sp"]>0:options.append({"selector":{"kind":"push","action":"spend"},"label":lines["choices"],"available":true,"supported":true,"reason":"","to":"merchant"})
	options.append({"selector":{"kind":"push","action":"pass"},"label":lines["choices_2"],"available":true,"supported":true,"reason":"","to":"merchant"})
	return {"ok":true,"scene":{"node":"merchant","title":lines["title"],"speaker":raw["label"],"text":"還差 "+str(-int(raw["margin"]))+lines["note"],"actorIds":["hero"],"art":sc["art"],"options":options,"sourceLinks":[]},"error":""}

func view(s:Dictionary)->Dictionary:
	last_error=""
	if not _valid(s):return _reject(last_error)
	var issue:String=_capability(s)
	if s.has("push337"):
		if not issue.is_empty() or not _pending_valid(s):return _reject("Unverified pending merchant check")
		return _pending_view(s)
	var sc:Dictionary=_source_scene(s)
	if sc.is_empty():return _reject(last_error if not last_error.is_empty() else "Unverified blank-note scene")
	var options:Array=[]
	for raw in sc["raw"]:
		var id:Variant=raw.get("choiceId")
		if not id is String:return _reject("Unsupported dynamic blank-note choice")
		var supported:bool=issue.is_empty() and (CHOICES_BLANK.get(s["node"])==id or (s["node"]=="vera2" and id=="vera2.02" and _street_offset(s)==0))
		if id=="bargain.01" and not _truth(s["flags"].get("time_rift")):supported=false
		options.append({"selector":_selector(raw),"label":raw["text"],"available":true,"supported":supported,"reason":"" if supported else "Other original branch not verified","to":raw["to"],"rolled":raw.has("roll")})
	sc.erase("raw");sc["options"]=options;sc["sourceLinks"]=[];sc["linkedSourceProofs"]=[]
	var link:Array=_link_row(s)
	if not link.is_empty():
		sc["sourceLinks"].append({"selector":{"kind":"source-link","id":"time_rift"},"label":link[1],"witnessLeft":link[2],"witnessRight":link[3],"actionLabel":"對照兩頁，記下矛盾","available":true,"supported":issue.is_empty(),"reason":issue})
	elif s["node"]=="bargain" and _truth(s["flags"].get("time_rift")):
		for proof in content["systems"]["proofs"]:
			if proof[0]=="time_rift":sc["linkedSourceProofs"].append({"id":proof[0],"label":proof[1],"witnessLeft":proof[2],"witnessRight":proof[3]})
	return {"ok":true,"scene":sc,"error":""}

func _draw(s:Dictionary,c:Dictionary,rng:Callable)->Dictionary:
	var roll:Dictionary=c["roll"].duplicate(true)
	for key in ["success","fail","partial"]:roll.erase(key)
	return checker.draw_check(s,roll,rng)

func _merchant_choice(s:Dictionary)->Dictionary:
	var sc:Dictionary=_source_scene(s)
	for raw in sc.get("raw",[]):
		if raw.get("choiceId")=="merchant.02":return raw
	return {}

func _pending_valid(s:Dictionary)->bool:
	if s["node"]!="merchant" or not s.get("push337") is Dictionary:return false
	var pending:Dictionary=s["push337"];var raw:Variant=pending.get("raw")
	if pending.size()!=2 or not pending.get("choice") is Dictionary or not raw is Dictionary or s.get("last")!=raw:return false
	var base:Dictionary=s.duplicate(true);base.erase("push337")
	if pending["choice"]!=_merchant_choice(base) or s["sp"]<=0:return false
	var dice:Variant=raw.get("dice")
	if not dice is Array or dice.size()!=int(content["systems"]["checks"]["normal"]):return false
	var values:Array=[]
	for d in dice:
		if not d is int or d<1 or d>int(content["systems"]["checks"]["sides"]):return false
		values.append((float(d)-0.5)/float(content["systems"]["checks"]["sides"]))
	var at=[0]
	var proof:Dictionary=_draw(base,pending["choice"],func():var v:float=values[at[0]];at[0]+=1;return v)
	return proof.get("ok",false) and proof["result"]==raw and raw["margin"]<0 and raw["margin"]>=-int(content["systems"]["checks"]["pushMargin"])

func apply(s:Dictionary,sel:Dictionary,rng:Callable)->Dictionary:
	last_error=""
	if not _valid(s):return _reject(last_error)
	var issue:String=_capability(s)
	if not issue.is_empty():return _reject(issue)
	if s.has("push337"):
		if sel.size()!=2 or sel.get("kind")!="push" or sel.get("action") not in ["spend","pass"] or not _pending_valid(s):return _reject("Invalid pending check settlement")
		var old:Dictionary=s.duplicate(true);var pending:Dictionary=old["push337"];old.erase("push337")
		var raw:Dictionary=pending["raw"]
		if sel["action"]=="spend":
			old["sp"]-=1;raw["margin"]=0;raw["bonus"]+=raw["dc"]-raw["total"];raw["total"]=raw["dc"];raw["result"]="孤注一擲"
		return _transition_blank(old,_source_scene(old),pending["choice"],raw,0)
	if sel=={"kind":"source-link","id":"time_rift"}:
		var row:Array=_link_row(s)
		if row.is_empty():return _reject("Original source witnesses not both present or already linked")
		var x:Dictionary=s.duplicate(true);x["flags"][row[0]]=true;x["discovered"].append(row[1]);_refresh_blank(x)
		return {"ok":true,"state":x,"error":"","rngCalls":0}
	if not _selector_valid(sel) or (CHOICES_BLANK.get(s["node"])!=sel["choiceId"] and not (s["node"]=="vera2" and sel["choiceId"]=="vera2.02" and _street_offset(s)==0)):return _reject("Only verified blank-note command")
	if sel["choiceId"]=="bargain.01" and not _truth(s["flags"].get("time_rift")):return _reject("Link actual time-rift proof before continuing")
	var sc:Dictionary=_source_scene(s)
	if sc.is_empty():return _reject(last_error)
	for c in sc["raw"]:
		if c["choiceId"]!=sel["choiceId"]:continue
		if c.has("roll"):
			var check:Dictionary=_draw(s,c,rng)
			if not check.get("ok",false):return {"ok":false,"error":check.get("error","Invalid RNG"),"rngCalls":check.get("rngCalls",0)}
			var raw:Dictionary=check["result"]
			if raw["margin"]<0 and raw["margin"]>=-int(content["systems"]["checks"]["pushMargin"]) and s["sp"]>0:
				var x:Dictionary=s.duplicate(true);x["push337"]={"choice":c.duplicate(true),"raw":raw};x["last"]=raw
				return {"ok":true,"state":x,"error":"","rngCalls":check["rngCalls"]}
			return _transition_blank(s,sc,c,raw,check["rngCalls"])
		return _transition_blank(s,sc,c,null,0)
	return _reject("Source choice not displayed")

func _flags_from(s:Dictionary,before:Dictionary,c:Dictionary,group:String)->bool:
	var frame:Dictionary=before.duplicate(true);frame["selected"]=c;frame["next"]=s;frame["nextNode"]=s["node"]
	for rule in content["effects"][group]:
		if not _truth(_eval(rule["when"],frame)):continue
		for key in rule.get("flags",{}):s["flags"][key]=_eval(rule["flags"][key],frame)
		for key in rule.get("remove",[]):s["flags"].erase(key)
		if rule.has("redirect"):
			if group!="onScene" or c.get("choiceId")!="return.01" or rule["redirect"]!="pennyDesk":
				last_error="Unverified blank note redirect";return false
			s["node"]=rule["redirect"]
	if group=="onScene":
		for memory in _echoes(before):s["flags"]["seen_"+memory["key"]]=true
	return last_error.is_empty()

func _record_relationships(s:Dictionary,before:Dictionary,c:Dictionary,scene:Dictionary)->bool:
	if not super._record_relationships(s,before,c,scene):return false
	if before["node"]=="merchant":
		_bond(s,"merchant",2 if _truth(c.get("flags",{}).get("portrait")) else 0,1,2 if _truth(s["flags"].get("portraitExamined")) else 0,c["text"],before["actions"])
	if before["node"]=="return" and c["choiceId"]=="return.01":
		var w:Dictionary=s["web"]
		_increment(w["renown"],{"crown":2,"north":-1},[-10,10]);_increment(w["locals"],{"gob":-2},[-10,10])
		if not w["log"].is_empty() and w["log"].back()["key"]=="public":w["log"].pop_back()
		var shifts:Array=[]
		for key in content["world"]["houses"]:
			var a:int=before["web"]["renown"].get(key,0);var b:int=w["renown"].get(key,0)
			if a!=b:
				var suffix:String=" · 可受任" if a<2 and b>=2 and not w["posts"].get(key,false) else ""
				shifts.append(content["world"]["houses"][key][0]+(" +" if b>a else " ")+str(b-a)+suffix)
		if not shifts.is_empty():w["log"].append({"at":before["actions"],"key":"public","text":" ／ ".join(shifts)})
	return true

func _refresh_blank(s:Dictionary)->void:
	super._refresh_exit(s)
	var f:Dictionary=s["flags"];var k:Dictionary=s["Knowledge"];var canon:Dictionary=s["canon336"]
	# Source derive336 marks the unaccepted unkept promise missed on chapel
	# or report even on the early first-watch route.
	var vow=false;var knock=false
	for event in book["project"]["events"]:
		if event["id"]=="vow":vow=true
		if event["id"]=="knock":knock=true
	if vow and knock and (_truth(f.get("chapel")) or _truth(f.get("published"))):
		f["Loin_PrepaidDeath"]=true;canon["milo"]="absent"
	k["seen_painting_hand"]=_truth(f.get("sawHand")) or _truth(f.get("portraitExamined")) or _truth(f.get("portrait"))
	k["linked_proofs"]=[]
	for row in content["systems"]["proofs"]:
		if _truth(f.get(row[0])):k["linked_proofs"].append(row[0])
	s["ItemLedger"]["faceless_coin"]["owned"]=int(_truth(f.get("coin")))
	k["vera_coin_owned"]=_truth(f.get("coin"))
	k["blank_note"]=_truth(f.get("endAwake")) and _truth(f.get("time_rift"))
	var tier:int=1 if _truth(f.get("veraMet")) else 0
	k["tiers"]["vera"]=tier;s["PartyAndCast"]["companions"]["VER"]["tier"]=tier
	var cards:Array=[]
	for who in content["systems"]["peers337"]:
		var code:String=content["systems"]["peers337"][who]
		if code=="VER":
			if tier>0:cards.append_array(["VER_01","VER_02"])
		else:
			for card in k["cards"]:
				if card.begins_with(code+"_"):cards.append(card)
	for card in k["cards"]:
		if card.begins_with("V09_"):cards.append(card)
	k["cards"]=cards
	var flags:Array=[]
	for id in f:
		if _truth(f[id]) and (id.begins_with("C3_") or id.begins_with("Elinor_") or id.begins_with("Philo_") or id.begins_with("Vera_") or id.begins_with("Lucien_") or id.begins_with("Loin_") or id.begins_with("Encounter_") or id.begins_with("street_") or id.begins_with("Ext_") or id.begins_with("NightMarket_") or id.begins_with("Giant_") or id.begins_with("Clay_")):
			flags.append(id)
	flags.sort();k["flags"]=flags;s["PartyAndCast"]["carry_flags"]=flags.duplicate()
	k["read_drawer_original"]=_truth(f.get("writ"))
	canon["witness"]["courtOrder"]=_truth(f.get("writ"))
	canon["witness"]["canvas"]=_truth(f.get("canvasSeal"))
	if _truth(f.get("published")):
		canon["report"]="published";canon["reportName"]="具名公開"

func _earn_bell(s:Dictionary)->void:
	var p:Dictionary=s["path"];var old:int=p["xp"]
	var delta:int=mini(4,10-old);p["xp"]+=delta
	if delta>0:p["record"].append({"note":content["dialogue"]["complete337"]["bell"],"delta":delta})
	var r0=0;var r1=0
	for t in content["systems"]["thresholds"]:
		if t<=old:r0+=1
		if t<=p["xp"]:r1+=1
	if r0<3 and r1>=3:s["maxhp"]+=3;s["hp"]+=3
	if r0<4 and r1>=4:s["maxsp"]+=1;s["sp"]+=1

func _transition_blank(before:Dictionary,scene:Dictionary,c:Dictionary,raw:Variant,calls:int)->Dictionary:
	var s:Dictionary=before.duplicate(true)
	var bounds:Dictionary=content["systems"]["bounds"]
	_increment(s["hidden"],c.get("h",{}),bounds["hidden"])
	_increment(s["relation"],c.get("rel",{}),bounds["relation"])
	_increment(s["attr"],c.get("attr",{}),bounds["attr"])
	if c.has("trait"):s["trait"][c["trait"]]=int(s["trait"].get(c["trait"],0))+1
	for key in c.get("flags",{}):s["flags"][key]=c["flags"][key]
	if c.has("skill") and not s["skills"].has(c["skill"]):s["skills"].append(c["skill"])
	if c.has("discover") and not s["discovered"].has(c["discover"]):s["discovered"].append(c["discover"])
	s["gold"]+=int(c.get("gold",0))
	var time:int=int(c.get("time",0));s["actions"]+=time
	var clock:Dictionary=city.clock_projection(s)
	if not clock.get("ok",false):return _reject("Unverified source clock")
	for key in ["actions","day","slot","place"]:s[key]=clock["state"][key]
	s["last"]=raw
	var to:String=c["to"]
	if raw!=null:
		to=c["roll"]["success"] if int(raw["margin"])>=0 else c["roll"]["fail"]
		if int(raw["margin"])>=0:s["flags"]["portraitExamined"]=true
	if c.has("ending"):s["ending"]=c["ending"]
	if not c.get("free",false):
		core.last_error=""
		var person:String=core.persona(s)
		if person.is_empty() or not core.last_error.is_empty():return _reject(core.last_error)
		s["history"].append({"at":before["actions"],"place":before["place"],"time":time,"scene":scene["title"],"text":c["text"],"person":person,"result":raw})
	s["node"]=to;s["quill"].erase("battleNote")
	if not _record_relationships(s,before,c,scene):return _reject("Unverified relationships")
	var changes:Dictionary=city.event_changes(before,s)
	if not changes.get("ok",false):return _reject(changes.get("error","Unverified event changes"))
	s["news"].append_array(changes["news"])
	if time:
		var schedule:Dictionary=city.schedule(s)
		if not schedule.get("ok",false):return _reject("Unverified source headline")
		s["news"].append({"at":s["actions"],"message":schedule["headline"]})
		if s["actions"]==1 and before["actions"]==0:_diary(s,"elin",content["dialogue"]["liveWatch"]["note"])
		elif c.get("choiceId")=="writ.01" and s["actions"]==2 and before["actions"]==1:
			if not _watch(s,before):return _reject("Unsupported original writ watch")
		else:return _reject("Unsupported paid watch")
		if not _earn(s,scene):return _reject("Unverified source vocation XP")
	if _truth(c.get("flags",{}).get("departure")):
		s["news"].append({"at":s["actions"],"message":"離城。"+content["world"]["situations"][s["flags"]["departure"]]})
		s["life"]["outbound"]=[];s["life"]["pair"]=""
	if c.has("ending"):
		s["life"]["finished"]=[];s["life"]["team"]=[]
	if int(c.get("gold",0))!=0:s["pack"]["book"].append({"at":s["actions"],"title":c["text"],"delta":s["gold"]-before["gold"],"balance":s["gold"]})
	if c.get("choiceId")=="return.01":c=c.duplicate(true);c["standardReport"]=true
	if c.has("ending"):s["flags"][content["systems"]["endKeys335"][c["ending"]]]=true
	if not _flags_from(s,before,c,"onScene") or not _flags_from(s,before,c,"onCanon"):return _reject(last_error)
	if c.get("short",false):
		if not _short_open(before):return _reject("Source short action unavailable")
		s["WorldState"]["shortUsed"].append(before["actions"])
	if not _flags_from(s,before,c,"onRecord"):return _reject(last_error)
	if s["node"]=="bargain" and not s["WorldState"]["encounters"].has("bellkeeper"):
		_route(s,"bell");_earn_bell(s)
	var frame:Dictionary=before.duplicate(true);frame["selected"]=c;frame["next"]=s;frame["nextNode"]=s["node"]
	for rule in content["effects"]["afterChoice"].get(before["node"],[]):
		if _truth(_eval(rule["when"],frame)):
			if rule.has("redirect"):return _reject("Unverified afterChoice redirect")
			for key in rule.get("flags",{}):s["flags"][key]=_eval(rule["flags"][key],frame)
			for key in rule.get("remove",[]):s["flags"].erase(key)
	if _truth(s["flags"].get("endAwake")) and _truth(s["flags"].get("time_rift")):
		var note:String=content["dialogue"]["complete337"]["endAwake"]
		if not s["discovered"].has(note):s["discovered"].append(note)
	_refresh_blank(s)
	if not last_error.is_empty():return _reject(last_error)
	return {"ok":true,"state":s,"error":"","rngCalls":calls}

func eligible_for_arc(s:Dictionary)->bool:
	if s.get("node")!="end" or not _valid(s) or not _capability(s).is_empty() or s.has("push337"):return false
	if s.get("ending")!="醒來的人" or not s["Knowledge"].get("blank_note",false) or not _truth(s["flags"].get("endAwake")) or not _truth(s["flags"].get("time_rift")):return false
	if _truth(s["flags"].get("pennyCase")) or _truth(s["quill"].get("final")):return false
	var v:Dictionary=view(s)
	return v.get("ok",false) and v["scene"]["options"].is_empty()
