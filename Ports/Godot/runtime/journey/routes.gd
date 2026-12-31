extends RefCounted
## Internal P2a resolveRoutes equivalent. Never grants a choice or publishes
## an ending. State creation, choice guards, global synchronization and
## save/rewind are responsibilities of a separately verified journey host.
var book:Dictionary
var journey:Dictionary
var rows:Array
var seeds:Dictionary
var writing:Dictionary
const ROUTES=["mortal","sacrifice","mutual_fall","pure_love","godslayer","salvation","possession","fanaticism","power","desecration"]
const TAGS=[null,null,null,"mortal_venus_post_weir","godless_first_spring","throne_battle_within","dominion_backlash","dominion_backlash","dominion_backlash","dominion_backlash"]
const FATES=["ELN","PHL","VER","LUC","LOI"]
const HIDDEN=["eth","des","fai","pol"]
const FLAGS=["honestReunion","respectedIdentity","leftRainOpen","acceptedCause","leftFateOpen","forcedName","createdGod","religionFounded","intercepted","bannedFriends","specimen","sheAgrees","autonomyIntact","weirDestroyed","colossus","throne","settled","cassius","ignoredStop","regentDeal","northDeal","seizedPower","vessel","peacefulReturn"]
const ACTIONS=["farewell","stay","replace","close","release","burn","return","intercept","crown","rule","research"]
const STANCES=["war","mediate","aid","betray","save","none"]
const EXT=["Ext_OriginalThrone_Awake","Ext_Saintess_Echo","Ext_NorthThrone_Voice"]

func _init(snapshot:Dictionary)->void:
	book=snapshot
	var c:Variant=book.get("content")
	journey=c["journey"] if c is Dictionary and c.get("journey") is Dictionary else {}
	rows=journey["routes"] if journey.get("routes") is Array else []
	writing=c["journeyWriting"] if c is Dictionary and c.get("journeyWriting") is Dictionary else {}
	var cont:Variant=journey.get("continuity")
	seeds=cont["seeds"] if cont is Dictionary and cont.get("seeds") is Dictionary else {}

func _reject(reason:String)->Dictionary:return {"ok":false,"error":reason,"not_supported":true}

func _int(v:Variant)->bool:return (v is int or v is float) and is_finite(float(v)) and float(int(v))==float(v)

func _source_ok()->bool:
	if book.get("format")!="venus-dream" or book.get("schemaVersion")!=1 or book.get("version")!="3.7.5":return false
	if rows.size()!=ROUTES.size() or seeds.size()!=4 or not writing.get("nodes") is Array:return false
	for i in range(ROUTES.size()):
		var row:Variant=rows[i]
		if not row is Dictionary or row.get("id")!=ROUTES[i] or not row.has("tag") or row["tag"]!=TAGS[i] or not row.get("name") is String:return false
		if not row.get("companions") is Dictionary or row["companions"].size()!=FATES.size():return false
		for k in FATES:
			if not row["companions"].get(k) is String:return false
		var tag:Variant=row["tag"]
		if tag==null:continue
		var seed:Variant=seeds.get(tag)
		if not seed is Dictionary or not seed.get("crises") is Array or not seed.get("echo") is String:return false
		for crisis in seed["crises"]:
			if not crisis is String:return false
		var fronts:Variant=seed.get("fronts",{})
		# Three of the source's inheritance entries intentionally omit fronts:
		# JS object spread of absent 'fronts' is an empty map, not invented lore.
		if not fronts is Dictionary:return false
		for k in fronts:
			if not k in FATES or not fronts[k] is String:return false
	return true

func _arguments_ok(a:Dictionary,live:bool)->bool:
	if live and (not a.get("autonomyIntact") is bool or not a.get("weirDestroyed") is bool):return false
	for key in a:
		if key in FLAGS:
			if not a[key] is bool:return false
		elif key=="stance":
			if not a[key] is String or not a[key] in STANCES:return false
		elif key=="action":
			if not a[key] is String or not a[key] in ACTIONS:return false
		elif key=="hidden":
			# Source pure resolver supports an explicit hidden-field overlay.
			# No live action supplies it; a trusted caller must validate it.
			if not a[key] is Dictionary:return false
			for k in a[key]:
				if not k in HIDDEN or not _int(a[key][k]):return false
		else:return false
	return true

func _validate(s:Dictionary,proposed:Variant)->String:
	if not _source_ok():return "Unsupported route snapshot or inheritance data"
	if not s.get("VenusState") is Dictionary or not s.get("Knowledge") is Dictionary or not s.get("hidden") is Dictionary:return "Missing derived first-chapter authority"
	var first:Dictionary=s["VenusState"]
	if not first.get("consent_sources") is Dictionary or not first.get("ext_flags") is Array or not first.has("ch1_ending") or not _int(first.get("venus_consent")) or first["venus_consent"]<0 or first["venus_consent"]>6:return "Invalid first-chapter consent state"
	var sources:Dictionary=first["consent_sources"]
	for k in sources:
		if not k in ["pact","invitation","milo"]:return "Unknown first-chapter consent credit"
		var values:Dictionary={"pact":["respect"],"invitation":["stop","equal"],"milo":["shared"]}
		if not sources[k] in values[k]:return "Invalid consent source"
	for f in first["ext_flags"]:
		if not f is String or not f.begins_with("Ext_"):return "Invalid extension flag"
	for k in HIDDEN:
		if not _int(s["hidden"].get(k)):return "Missing hidden route statistic "+k
	if not s["Knowledge"].get("blank_note") is bool:return "Missing blank-note provenance"
	var early:bool=first["ch1_ending"]=="milo_dawn"
	if early:
		if s.get("node")!="end" or s.has("arc") or proposed!=null:return "Milo's independent ending cannot enter continuation"
		return ""
	if not first["ch1_ending"] in ["invite","pilgrimage","awake","reversed"]:return "No completed continuation-capable first chapter"
	if s.get("node")!="journey" or not s.get("arc") is Dictionary:return "Missing verified journey state"
	var a:Dictionary=s["arc"]
	if not _int(a.get("part")) or a["part"]<2 or a["part"]>4 or not a.get("id") is String or a["id"].is_empty() or a.get("sample",false) or not a.get("args") is Dictionary:return "Invalid or sample journey"
	var known_node:bool=a["id"]=="final" and a["part"] in [2,4]
	for def in writing["nodes"]:
		if def is Dictionary and def.get("node")==a["id"] and def.get("part")==a["part"]:known_node=true;break
	if not known_node:return "Unknown journey node"
	if not _arguments_ok(a["args"],true):return "Missing or invalid route flags"
	if a.has("final") and (a["id"]!="final" or not a["final"] in ROUTES or proposed!=null):return "Finalized journey cannot accept speculative route arguments"
	if a["id"]=="final" and not a.has("final"):return "Missing actual ending identity"
	if proposed!=null:
		if not proposed is Dictionary or not _arguments_ok(proposed,true):return "Proposed arguments lack verified route state"
		for k in a["args"]:
			if not proposed.has(k):return "Proposed arguments omitted existing route fact"
	return ""

func _resolve(s:Dictionary,a:Dictionary)->Dictionary:
	var first:Dictionary=s["VenusState"]
	var c:Dictionary=first["consent_sources"]
	var credits:Array=[
		c.get("pact")=="respect",
		c.get("invitation") in ["stop","equal"],
		c.get("milo")=="shared",
		a.get("honestReunion",false),
		a.get("respectedIdentity",false) and a.get("leftRainOpen",false),
		a.get("acceptedCause",false) and a.get("leftFateOpen",false)]
	var penalty:int=2 if a.get("forcedName",false) or a.get("createdGod",false) else 0
	var points:int=credits.count(true)-penalty
	var closed:bool=a.get("intercepted",false) or a.get("bannedFriends",false) or a.get("specimen",false)
	var willing:bool=a.get("sheAgrees",false) and not a.get("forcedName",false) and a.get("autonomyIntact",true)!=false
	points=0 if closed else clampi(points,0,6)
	var h:Dictionary=s["hidden"].duplicate(true)
	h.merge(a.get("hidden",{}),true)
	var war:bool=a.get("stance") in ["war","mediate"]
	var not_taken:bool=a.get("weirDestroyed") is bool and not a["weirDestroyed"]
	var action:Variant=a.get("action")
	# Exact source precedence; consent veto selects only desecration or
	# possession, with desecration first even if other predicates hold.
	var endings:Array=[
		a.get("settled",false) and action in ["farewell","stay"],
		a.get("stance") in ["mediate","save"] and action=="replace" and (h["eth"]>=65 or a.get("cassius",false)),
		points>=4 and a.get("stance") in ["betray","aid"] and not_taken and action=="close" and willing,
		points>=4 and a.get("weirDestroyed",false) and a.get("autonomyIntact",false) and willing and (a.get("colossus",false) or a.get("throne",false)) and action=="release",
		a.get("throne",false) and action=="burn",
		war and not_taken and action=="return",
		h["des"]>=80 and (a.get("intercepted",false) or a.get("bannedFriends",false)) and points<4,
		(h["fai"]>=80 or a.get("religionFounded",false)) and action=="crown" and a.get("ignoredStop",false),
		h["pol"]>=40 and ((a.get("seizedPower",false) and a.get("stance")=="war") or a.get("regentDeal",false) or a.get("northDeal",false)) and action=="rule",
		s["Knowledge"]["blank_note"] and a.get("vessel",false) and a.get("specimen",false) and action=="research"
	]
	var early:bool=first["ch1_ending"]=="milo_dawn"
	var id:Variant=null
	if early:id="milo_dawn"
	elif closed:
		if endings[9]:id="desecration"
		elif endings[6]:id="possession"
	else:
		var slot:int=endings.find(true)
		if slot>=0:id=ROUTES[slot]
	var row:Dictionary={}
	for item in rows:
		if item["id"]==id:row=item;break
	var tag:Variant=row.get("tag")
	var seed:Dictionary={"eligible":null if id==null else tag!=null,"world_state_tag":tag,"active_crises":[],"companion_fronts":{}}
	if tag!=null:
		seed["active_crises"]=seeds[tag]["crises"].duplicate(true)
		seed["companion_fronts"]=seeds[tag].get("fronts",{}).duplicate(true)
	var ext:Array=[]
	for f in first["ext_flags"]:
		if not ext.has(f):ext.append(f)
	if not early and (a.get("throne",false) or id=="pure_love"):
		for f in EXT:
			if not ext.has(f):ext.append(f)
	return {"id":id,"breakdown":{"credits":credits,"penalty":penalty,"closed":closed},"points":int(first["venus_consent"]) if early else points,"companions":row.get("companions",{}).duplicate(true),"ext_flags":ext,"Arc2_WorldSeed":seed}

func resolve(s:Dictionary,proposed_args:Variant=null)->Dictionary:
	var reason:String=_validate(s,proposed_args)
	if not reason.is_empty():return _reject(reason)
	var args:Dictionary={} if s["VenusState"]["ch1_ending"]=="milo_dawn" else (s["arc"]["args"] if proposed_args==null else proposed_args)
	var result:Dictionary=_resolve(s,args)
	if s.has("arc") and s["arc"].get("id")=="final" and s["arc"].get("final")!=result["id"]:return _reject("Recorded ending no longer agrees with route facts")
	# This is an internal evaluation, not proof a button is offered, not
	# approval to reveal spoilers, and not a global continuity transaction.
	return {"ok":true,"outcome":result,"error":"","scope":"route-evaluation-only","requiresWorldSync":true}
