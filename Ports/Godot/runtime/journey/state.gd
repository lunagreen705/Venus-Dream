extends RefCounted
## Ordinary continuation from genuine, source-verified chapter-one terminals.
## Only the default source capabilities are installed; no proof-only adapter.
const Travel=preload("res://runtime/journey/travel.gd")
const Hearing=preload("res://runtime/journey/hearing.gd")
const Routes=preload("res://runtime/journey/routes.gd")
const Middle=preload("res://runtime/journey/middle.gd")
const Late=preload("res://runtime/journey/late.gd")
const Encounters=preload("res://runtime/journey/encounters.gd")
const PEERS=["elin","philo","vera","lucien","lorin"]
const CODES=["ELN","PHL","VER","LUC","LOI"]
const FLAG_PREFIXES=["C3_","Elinor_","Philo_","Vera_","Lucien_","Loin_","Encounter_","street_","Ext_","NightMarket_","Giant_","Clay_"]
const SEASON_NODES=["out","work","forge","god","village","tale","feast"]
var book:Dictionary={}
var content:Dictionary={}
var journey:Dictionary={}
var snapshot_sha256:String=""
var travel:RefCounted
var hearing:RefCounted
var routes:RefCounted
var middle:RefCounted
var late:RefCounted
var encounters:RefCounted
var last_error:String=""
func _reject(reason:String)->Dictionary:
	last_error=reason
	return {"ok":false,"not_supported":true,"error":reason,"rngCalls":0}
func _int(v:Variant)->bool:return (v is int or v is float) and is_finite(float(v)) and float(int(v))==float(v)
func _truth(v:Variant)->bool:
	if v==null:return false
	if v is bool:return v
	if v is int or v is float:return v!=0
	if v is String:return not v.is_empty()
	return v is Dictionary or v is Array
func _f(flags:Dictionary,k:String)->bool:return _truth(flags.get(k))
func _normalized(v:Variant)->Variant:
	if v is Array:
		var a:Array=[]
		for item in v:a.append(_normalized(item))
		return a
	if v is Dictionary:
		var d:Dictionary={}
		for k in v:d[k]=_normalized(v[k])
		return d
	if v is float and is_finite(v) and v==floor(v) and abs(v)<=9007199254740991:return int(v)
	return v
func fingerprint(s:Dictionary)->String:return JSON.stringify(_normalized(s)).sha256_text()
func load_snapshot(path:String,expected_sha256:String)->bool:
	book={};content={};journey={};snapshot_sha256="";travel=null;hearing=null;routes=null;middle=null;late=null;encounters=null;last_error=""
	var f=FileAccess.open(path,FileAccess.READ)
	if f==null or expected_sha256.length()!=64 or FileAccess.get_sha256(path)!=expected_sha256:
		last_error="Missing or unverified journey snapshot";return false
	var parsed:Variant=JSON.parse_string(f.get_as_text())
	if not parsed is Dictionary or FileAccess.get_sha256(path)!=expected_sha256:
		last_error="Invalid or changed journey snapshot";return false
	book=parsed
	content=book.get("content",{}) if book.get("content") is Dictionary else {}
	journey=content.get("journey",{}) if content.get("journey") is Dictionary else {}
	if not _source_ok():
		book={};content={};journey={}
		last_error="Unsupported source snapshot or end/consent configuration";return false
	encounters=Encounters.new(book)
	travel=Travel.new(book);hearing=Hearing.new(book);routes=Routes.new(book);middle=Middle.new(book);late=Late.new(book,encounters)
	snapshot_sha256=expected_sha256
	return true
func _source_ok()->bool:
	if book.get("format")!="venus-dream" or book.get("schemaVersion")!=1 or book.get("version")!="3.7.5":return false
	if not book.get("project") is Dictionary or book["project"].has("journeyPatches"):return false
	var p:Dictionary=book["project"]
	if not p.get("patches") is Array or not p.get("rules337") is Dictionary:return false
	for patch in p["patches"]:
		if not patch is Dictionary or patch.get("id")=="end":return false
	for group in ["systems","effects","variants","world","dialogue"]:
		if not content.get(group) is Dictionary:return false
	if not content.get("scenes") is Array or not content["variants"].get("scenes") is Dictionary:return false
	var end_row:Dictionary={}
	for scene in content["scenes"]:
		if scene is Dictionary and scene.get("id")=="end":end_row=scene;break
	# Existing end scene only offers the unfinished Penny reply. Source patches
	# cannot be assumed to have kept that offer gate; fail closed if changed.
	var when:Dictionary={"$op":["&&",{"$op":["&&",{"$get":"flags.pennyCase"},{"$op":["!",{"$context":"final"}]}]},{"$op":["!",{"$get":"flags.pennyClosed"}]}]}
	if not end_row.get("choices") is Array or end_row["choices"].size()!=1 or end_row["choices"][0].get("choiceId")!="end.epilogue1" or end_row["choices"][0].get("when")!=when:return false
	for v in content["variants"]["scenes"].get("end",[]):
		if not v is Dictionary or v.has("offer") or v.get("set",{}).has("choices"):return false
	var systems:Dictionary=content["systems"]
	if systems.get("peers337")!={"elin":"ELN","philo":"PHL","vera":"VER","lucien":"LUC","lorin":"LOI"}:return false
	if not systems.get("endings337") is Dictionary or not systems.get("endKeys335") is Dictionary or not systems.get("proofs") is Array:return false
	if not content["effects"].get("consent") is Array or content["effects"]["consent"].size()!=4:return false
	var consent_keys:Array=[["pact","respect"],["invitation","stop"],["invitation","equal"],["milo","shared"]]
	for i in range(4):
		var rule:Variant=content["effects"]["consent"][i]
		if not rule is Dictionary or [rule.get("key"),rule.get("name")]!=consent_keys[i] or not _consent_shape(rule.get("when")):return false
	if not content["world"].get("money338") is Dictionary or not _int(content["world"]["money338"].get("rain")):return false
	if not content["dialogue"].get("pennySummary335") is Dictionary:return false
	if not journey.get("hearing") is Dictionary or journey["hearing"].get("initial")!=-4 or journey["hearing"].get("threshold")!=4 or not journey["hearing"].get("sources") is Dictionary or not journey["hearing"].get("result") is Dictionary:return false
	if not journey.get("exhibits") is Array or journey["exhibits"].size()!=6 or not journey.get("trials") is Array or journey["trials"].size()!=3 or not journey.get("spoils") is Array or journey["spoils"].size()!=9:return false
	if not content.get("journeyWriting") is Dictionary or not content["journeyWriting"].get("evidence") is Array or content["journeyWriting"]["evidence"].size()!=6 or not content["journeyWriting"].get("rounds") is Array or content["journeyWriting"]["rounds"].size()!=3:return false
	return true
func _base_valid(s:Dictionary)->String:
	if snapshot_sha256.is_empty() or routes==null:return "No hash-verified portable snapshot"
	if s.get("version")!=1 or s.get("rulesVersion")!=350:return "Unsupported first-chapter save version"
	for k in ["flags","hidden","web","life","pack","quill","WorldState","Knowledge","ItemLedger","VenusState","PartyAndCast","Arc1_Meta","Arc2_WorldSeed","canon336","attr","trait","relation","training","path"]:
		if not s.get(k) is Dictionary:return "Missing authority group: "+k
	for k in ["history","discovered","news","skills"]:
		if not s.get(k) is Array:return "Missing chapter-one history: "+k
	if s.get("canon335")!=true or not s.get("job") is String or not s.get("place") is String or not s.has("battle") or not s.has("last"):return "Incomplete source chapter-one state"
	for k in ["actions","day","slot","gold","hp","maxhp","maxsp","sp","energy337"]:
		if not _int(s.get(k)):return "Missing numeric chapter-one state: "+k
	if s["slot"]<0 or s["slot"]>2 or s["actions"]<0 or s["actions"]>6:return "Invalid chapter-one clock"
	for k in ["visits","cases"]:if not s["web"].get(k) is Dictionary:return "Missing chapter-one witness state"
	if not s["life"].get("team") is Array or not s["life"].get("left") is Dictionary or not s["life"].get("work") is Dictionary:return "Missing party data"
	for k in ["bag","bought","worn"]:
		if not s["pack"].get(k) is Dictionary:return "Missing chapter-one inventory data"
	if not s["WorldState"].get("encounters") is Dictionary or not s["WorldState"].get("shortUsed") is Array or not s["WorldState"].get("difficulty") in ["story","iron_blood"]:return "Missing chapter-one encounter state"
	if not s.get("ending") is String or not content["systems"]["endings337"].has(s["ending"]):return "Missing source first-chapter ending"
	if not _f(s["flags"],"registered") or not _f(s["flags"],"departure") or not _f(s["flags"],"chapel"):return "First-chapter progression provenance absent"
	if _truth(s.get("battle")) or _truth(s.get("push337")) or _truth(s["quill"].get("final")):return "Unresolved or custom terminal state"
	return ""
func _entry_valid(s:Dictionary)->String:
	var issue:String=_base_valid(s)
	if issue!="":return issue
	var f:Dictionary=s["flags"]
	if s.get("node")!="end" or s.has("arc"):return "Continuation entry requires completed first chapter only"
	var id:Variant=content["systems"]["endings337"].get(s["ending"])
	if not id in ["invite","pilgrimage","awake","reversed"]:return "Standalone or unsupported first-chapter ending"
	if _f(f,"pennyCase") and not _f(f,"pennyClosed"):return "Unfinished Penny reply"
	var end_flag:Variant=content["systems"]["endKeys335"].get(s["ending"])
	if not end_flag is String or not _f(f,end_flag):return "Missing actual first-chapter ending flag"
	if not s["Arc1_Meta"].get("ending_id")==null or s["Arc2_WorldSeed"].get("eligible")!=null:return "First-chapter ending already resolved"
	return ""
func _has_prayer(s:Dictionary)->bool:
	return _f(s["flags"],"prayer") and not _f(s["flags"],"prayerGiven") and s["web"]["visits"].get("lucien")!=-1
func _has_mate(s:Dictionary,k:String)->bool:return s["life"]["team"].has(k)
func _present(s:Dictionary,k:String)->bool:
	var f:Dictionary=s["flags"]
	return not _truth(s["life"]["left"].get(k)) and s["web"]["visits"].get(k)!=-1 and not (k=="lucien" and (_f(f,"lucienBreak") or _f(f,"prayerGiven"))) and not (k=="vera" and _f(f,"Vera_SelfSave"))
func _qty(s:Dictionary,k:String)->Variant:return s["pack"]["bag"].get(k,0)
func _tiers(s:Dictionary)->Dictionary:
	var f:Dictionary=s["flags"]
	var visits:Dictionary=s["web"]["visits"]
	var p:Dictionary={"elin":visits.get("elin")==1 and _f(f,"truce") and not _f(f,"concealed"),"philo":_f(f,"Philo_Neologism"),"vera":visits.get("vera")==1,"lucien":visits.get("lucien")==1 and _has_prayer(s),"lorin":_f(f,"miloShared") or _f(f,"teaLorin")}
	var tiers:Dictionary={}
	for k in PEERS:
		var meet:bool=(_f(f,"miloAccepted") or _f(f,"lorinMet350") or _f(f,"palmSeen")) if k=="lorin" else _f(f,k+"Met")
		tiers[k]=2 if p[k] else 1 if meet else 0
	return tiers
func _card(s:Dictionary,code:String,i:int)->bool:
	var f:Dictionary=s["flags"]
	var v:Dictionary=s["web"]["visits"]
	var q:Dictionary=s["web"]["cases"]
	var checks:Dictionary={
		"ELN":{4:_f(f,"writ") and _f(f,"sawOrder"),5:_f(f,"sawBlankRoll350") or v.get("elin")==1,6:_f(f,"seen_snowDoor") or _f(f,"seen_inkLine"),7:q.get("dwarf")==1 or _truth(q.get("human")),8:_f(f,"copy") and _f(f,"truce"),9:_truth(s["life"]["work"].get("stretcher")) and _f(f,"bandage")},
		"PHL":{4:v.get("philo")==1,5:s["actions"]>=2 and _f(f,"philoMet"),7:_f(f,"philoLime350"),8:_f(f,"copy") or _truth(s["life"]["work"].get("handoff")),9:_f(f,"Philo_Neologism")},
		"VER":{3:_f(f,"Vera_SelfSave") or (_has_mate(s,"elin") and _has_mate(s,"vera")),4:false,5:_f(f,"Vera_SelfSave"),7:_f(f,"Vera_SelfSave") or _f(f,"coldWaxRecognized"),8:_truth(q.get("fae")),9:_f(f,"veraCordon350")},
		"LUC":{2:_truth(f.get("lucienSourceHeard")) if f.get("lucienSourceHeard")!=null else v.get("lucien")==1,4:v.get("lucien")==1 and _has_prayer(s),5:_truth(q.get("dead")),6:_f(f,"lucienLime350"),7:_f(f,"heardWhisper"),9:_f(f,"Loin_PrepaidDeath") or (_has_mate(s,"lorin") and _has_mate(s,"lucien")),10:_f(f,"seen_thanksOnly")},
		"LOI":{2:_f(f,"lorinKey350") or _f(f,"miloAccepted"),5:false}}
	if checks[code].has(i):return checks[code][i]
	if code!="LOI":return true
	match i:
		4:return _f(f,"lorinProfession")
		7:return _f(f,"Loin_PrepaidDeath") and _f(f,"palmSeen")
		8:return _f(f,"boatFavor")
		9:return _f(f,"sawShoes") and _f(f,"boatAsked")
		10:return _f(f,"miloShared") and _f(f,"watchTold")
	return true
func _consent_shape(v:Variant)->bool:
	if v is String or v is bool:return true
	if not v is Dictionary or v.size()!=1:return false
	if v.has("$get"):return v["$get"] in ["flags.pact","flags.pactAnswer350","flags.inviteAnswer350","Knowledge.ch1_ending","flags.sharedRain","flags.miloKept","flags.miloBread350","flags.Loin_PrepaidDeath"]
	if not v.get("$op") is Array or v["$op"].is_empty():return false
	var a:Array=v["$op"]
	if a[0]=="!":return a.size()==2 and _consent_shape(a[1])
	return a[0] in ["&&","==="] and a.size()==3 and _consent_shape(a[1]) and _consent_shape(a[2])
func _consent_expr(v:Variant,s:Dictionary)->Variant:
	# The four portable first-chapter consent rules use only these operators.
	if not v is Dictionary:return v
	if v.has("$get"):
		var item:Variant=s
		for part in str(v["$get"]).split("."):
			if not item is Dictionary:return null
			item=item.get(part)
		return item
	if v.has("$op"):
		var args:Array=v["$op"]
		match args[0]:
			"&&":return _truth(_consent_expr(args[1],s)) and _truth(_consent_expr(args[2],s))
			"!":return not _truth(_consent_expr(args[1],s))
			"===":return _consent_expr(args[1],s)==_consent_expr(args[2],s)
	return null
func _mark(f:Dictionary,k:String,on:bool)->void:
	if on:f[k]=true
	else:f.erase(k)
func _project_ch1(s:Dictionary)->void:
	# journal337 -> street338 -> journal350; no simulated choices.
	var f:Dictionary=s["flags"];var w:Dictionary=s["WorldState"];var k:Dictionary=s["Knowledge"];var l:Dictionary=s["ItemLedger"]
	w.merge({"day":s["day"],"slot":["day","dusk","night"][int(s["slot"])],"short_slot_left":int(s["actions"]<6 and not _f(f,"departure") and not w["shortUsed"].has(int(s["actions"]))),"truce_signed":_f(f,"truce_signed") or _f(f,"truce"),"library_sealed":s["actions"]>=2,"milo_guarded":_f(f,"miloKept"),"soup_delivered":_f(f,"delivered"),"vera_sent_piano_copy":_truth(s["life"]["work"].get("handoff")),"north_throne_rumor":_f(f,"northRumor"),"venus_detachment_stage":1 if _f(f,"registered") or s["node"] in ["guild","guild2"] else 0},true)
	var q:Dictionary=s["web"]["cases"]
	var debt:String="renewed" if q.get("dragon")==1 else "bought_out" if q.get("dragon")==-1 else "unseen"
	var has:bool=debt=="renewed"
	_mark(f,"C3_ClaimRenewed",has);_mark(f,"C3_ClaimBoughtOut",debt=="bought_out");_mark(f,"C3_ClaimReceipt",has)
	if q.get("fae")==1:f["soldRain"]=true
	w["red_scale_debt"]=debt;w["rain_contract"]="sold" if _f(f,"soldRain") else "released" if q.get("fae")==-1 else "open";w["night_market_priority"]=_f(f,"NightMarket_Passage")
	l["red_scale_receipt"]={"owned":int(has),"transferable":false};l["faceless_coin"]={"owned":int(_f(f,"coin")),"currency":false}
	l["rain_sale"]={"paid_G":int(content["world"]["money338"]["rain"]) if _f(f,"soldRain") else 0};l["penny_request"]={"coppers":2 if _f(f,"pennyPaid") else 0,"debited_G":0}
	var tiers:Dictionary=_tiers(s)
	var cards:Array=[]
	for index in range(5):
		var id:String=PEERS[index];var code:String=CODES[index]
		var limit:int=tiers[id]*5
		for i in range(1,11):
			var witnessed:bool=code=="LOI" and i in [7,8,9,10] and limit>0
			if (i<=limit or witnessed) and _card(s,code,i):cards.append(code+"_"+str(i).pad_zeros(2))
	if _f(f,"registered") or s["node"] in ["guild","guild2"]:
		for i in range(1,11):cards.append("V09_"+str(i).pad_zeros(2))
	var flags:Array=[]
	for id in f:
		if not _f(f,id):continue
		for prefix in FLAG_PREFIXES:
			if str(id).begins_with(prefix):flags.append(id);break
	flags.sort()
	var proofs:Array=[]
	for r in content["systems"]["proofs"]:
		if _f(f,r[0]):proofs.append(r[0])
	k.merge({"seen_painting_hand":_f(f,"sawHand") or _f(f,"portraitExamined") or _f(f,"portrait"),"read_drawer_original":_f(f,"writ"),"known_lime_marks":_f(f,"bellLime"),"saved_last_page":_f(f,"copy"),"vera_coin_owned":_f(f,"coin"),"private_prayer_kept":_has_prayer(s) and s["web"]["visits"].get("lucien")==1,"flags":flags,"linked_proofs":proofs,"venus_whisper_heard":_f(f,"heardWhisper"),"ch1_ending":content["systems"]["endings337"].get(s["ending"]),"tiers":tiers,"cards":cards},true)
	l["black_rye_bread"]={"owned":_qty(s,"bread"),"consumed_in_combat":l.get("black_rye_bread",{}).get("consumed_in_combat",0),"shared_milo":_f(f,"breadHanded") or _f(f,"miloShared")}
	l["squid_ink"]={"owned":_qty(s,"ink"),"used_for_roster":_f(f,"inkSpent") or _f(f,"inkCopy") or _f(f,"deposited")}
	l["ginger_tea"]={"owned":_qty(s,"z2_tea"),"given":_f(f,"teaLorin")}
	var today:String=str(int(s["day"]))+"-";var bought:Dictionary=s["pack"]["bought"]
	l["daily_trade_bought"]={"linen_roll":bought.get(today+"linenRoll",0),"sea_salt":bought.get(today+"salt",0),"squid_ink":bought.get(today+"ink",0)}
	var sources:Dictionary={}
	for rule in content["effects"]["consent"]:
		if _truth(_consent_expr(rule["when"],s)):sources[rule["key"]]=rule["name"]
	var ext:Array=[]
	for key in flags:
		if key.begins_with("Ext_"):ext.append(key)
	s["VenusState"].merge({"venus_detachment_stage":w["venus_detachment_stage"],"venus_consent":sources.size(),"consent_sources":sources,"ch1_ending":k["ch1_ending"],"ext_flags":ext},true)
	k["seal_source"]=f.get("orderSealSource") if _f(f,"orderSealSource") else null;k["cold_wax"]=_f(f,"coldWaxRecognized");k["escort_explained"]=_f(f,"lorinProfession");k["blank_note"]=_f(f,"endAwake") and _f(f,"time_rift")
	l["trade_profit"]=s["pack"].get("dailyProfit",{}).get(str(int(s["day"])),0)
	s["Arc1_Meta"]={"part":1,"calendar":"742-初雪月-"+str(10+int(s["day"])),"difficulty":w["difficulty"],"ending_id":"milo_dawn" if k["ch1_ending"]=="milo_dawn" else null}
	var companions:Dictionary={};var npc_keys:Array=[];var carry:Array=[]
	for i in range(5):
		var id:String=PEERS[i];companions[CODES[i]]={"tier":tiers[id],"in_party":_has_mate(s,id),"left":s["life"]["left"].get(id) if _truth(s["life"]["left"].get(id)) else null}
	for key in flags:
		if key.begins_with("NPC_"):npc_keys.append(key)
		if not key.begins_with("Ext_"):carry.append(key)
	s["PartyAndCast"]={"companions":companions,"antagonists":s["PartyAndCast"].get("antagonists",{}),"npcs_key":npc_keys,"carry_flags":carry}
	s["Arc2_WorldSeed"]={"eligible":false if k["ch1_ending"]=="milo_dawn" else null,"world_state_tag":null,"active_crises":[],"companion_fronts":{}}
	s["rulesVersion"]=350
func _loadout(s:Dictionary)->Dictionary:
	var bag:Dictionary={}
	if _f(s["flags"],"coin"):bag["bm_shadow_coin"]=1
	if _truth(_qty(s,"lens")) or s["pack"]["worn"].values().has("lens"):bag["lens"]=1
	if _f(s["arc"],"pendulum"):bag["pendulum"]=1
	if s["WorldState"]["encounters"].get("red") in ["kill","subdued"]:bag["bm_quicklime"]=1
	return {"bag":bag,"heard":{},"guard":1,"tick":0}
func _penny(f:Dictionary)->String:
	var p:Dictionary=content["dialogue"]["pennySummary335"]
	var note:String
	if _f(f,"killedKeeper"):
		note=p["pennyFile"] if _f(f,"pennyFile") else p["pennyKitchen"] if _f(f,"pennyKitchen") else p["pennyPaid"] if _f(f,"pennyPaid") else p["pennyPen"] if _f(f,"pennyPen") else p["pennyPen_2"]
	else:
		note=(p["pennySigned"] if _f(f,"pennySigned") else p["pennyClosed"] if _f(f,"pennyClosed") else p["pennyClosed_2"]) if _f(f,"pennyFile") else p["pennyKitchen_2"] if _f(f,"pennyKitchen") else p["pennyPaid"] if _f(f,"pennyPaid") else p["pennyPen_3"] if _f(f,"pennyPen") else p["pennyPen_4"]
	return note+(p["bellReturned"] if _f(f,"bellReturned") else p["pennyDue"] if _f(f,"pennyDue") else p["pennyRefused"] if _f(f,"pennyRefused") else "")
func _milo(f:Dictionary)->String:
	return "missed" if not _f(f,"miloKept") else "shared" if _f(f,"miloShared") else "bread" if _f(f,"miloBread350") or _f(f,"breadHanded") else "kept"
func _arc_scope(s:Dictionary)->String:
	var issue:String=_base_valid(s)
	if issue!="":return issue
	if s.get("node")!="journey" or not s.get("arc") is Dictionary:return "Missing actual journey state"
	var a:Dictionary=s["arc"]
	var origin:String=continuation_origin(s)
	if origin=="unverified_combination":return "Unproved source origin combination"
	if origin in NEW_ORIGINS and not _new_origin_provenance(s,origin):return "New source origin provenance not verified"
	if origin in NEW_ORIGINS and a.get("part") in [3,4] and not _unique_origin_profile(s):return "This origin has only the independently verified family Mortal route"
	# Unimplemented original encounter histories are not accepted by ordinary replay.
	if a.get("rewards") is Array:
		if a["rewards"].has(10) or a.get("tax")=="collector" or _f(a,"bonds"):return "Original collector history not installed"
		for id in [1,2,3,5,6,7]:
			if a["rewards"].has(id):return "Original encounter history not installed"
	if not ((a.get("part")==2 and a.get("id") in SEASON_NODES) or (a.get("part")==3 and a.get("id") in ["trial","breakout"]) or middle.accepts(s) or late.accepts(s)):return "Unsupported journey transition domain"
	if _f(a,"sample"):return "Editor sample unsupported"
	var late_domain:bool=late.accepts(s)
	var mortal:bool=a.get("part")==2 and a.get("id")=="final" and a.get("final")=="mortal"
	if not late_domain and ((_f(a,"fight")) or (_f(a,"final") and not mortal) or a.get("secret734")!="none" or _f(a,"letter") or a.has("day")):return "Later world hooks not installed in this scene"
	if late_domain:
		if _f(a,"fight"):
			if encounters==null:return "Encounter reducer not installed"
			var encounter_view:Dictionary=encounters.view(s)
			if not encounter_view.get("ok",false):return encounter_view.get("error","Unproved encounter state")
		if a.get("final")!=null and not a.get("final") in ["salvation","sacrifice","power","possession","fanaticism","pure_love","mutual_fall","godslayer","desecration"]:return "Alternate final unsupported"
		if not a.get("secret734") in ["none","held","released"]:return "Unsupported wax custody"
		var failed_snow:bool=late.failed_snow_profile(s)
		if a.get("id")=="letter" and (a.get("secret734")!="held" or _f(a,"letter")) and not (failed_snow and _f(a,"letter") and a.get("letterFrom")=="snow" and a.get("letterUse")=="held"):return "Unproved letter handover"
		if _f(a,"letter") and (a.get("letterFrom")!="snow" or a.get("letterUse")!="public" or a.get("secret734")!="released") and not (failed_snow and a.get("letterFrom")=="snow" and (a.get("letterUse")=="public" or a.get("id")=="letter" and a.get("letterUse")=="held")):return "Unproved late letter custody"
		if a.has("day") and (not a.get("args") is Dictionary or not _int(a["day"]) or a["day"]<0 or a["day"]>3 or not a["args"].get("stance") in ["mediate","aid"]):return "Unproved road tracker"
	for key in ["args","work","quests","cargo","anchors"]:
		if not a.get(key) is Dictionary:return "Missing journey authority: "+key
	for key in ["exhibits","proofSources","trialRecord","pair","allies","rewards","journal"]:
		if not a.get(key) is Array:return "Missing journey records: "+key
	if not _int(a.get("round")) or not _int(a.get("score")) or not _int(a.get("stage")) or not a.get("date") is String or not a.get("note") is String:return "Missing journey clock or score"
	if not a["cargo"].get("bag") is Dictionary or _f(a["cargo"],"page"):return "Optional cargo page requires separate reducer"
	if a["exhibits"].size()!=6 or a["proofSources"].size()!=6:return "Invalid trial exhibit inventory"
	for i in range(6):
		if not a["exhibits"][i] is bool:return "Invalid exhibit ownership"
		if a["exhibits"][i] and (not journey["hearing"]["sources"].get(a["proofSources"][i]) is String or a["proofSources"][i]=="sample"):return "Unknown or sample exhibit provenance"
		if not a["exhibits"][i] and a["proofSources"][i]!=null:return "Unheld exhibit provenance"
	for r in a["rewards"]:
		if not _int(r) or r<1 or r>10:return "Unsupported reward projection"
	if a.has("fates") and not a["fates"] is Dictionary:return "Invalid fate map"
	if not a["anchors"].get("2") is Dictionary:return "Missing genuine journey anchor"
	if a["round"]!=a["trialRecord"].size() or a["round"]<0 or a["round"]>3:return "Invalid trial record count"
	var score:int=int(journey["hearing"]["initial"])
	for i in range(a["trialRecord"].size()):
		var rec:Variant=a["trialRecord"][i]
		if not rec is Dictionary or rec.get("round")!=i or not rec.get("pair") is Array or not _pair_valid(rec["pair"],a["exhibits"]):return "Invalid trial record pair"
		var row:Array=journey["trials"][i]
		var pair:Array=rec["pair"]
		var accepted:bool=pair.size()==2 and pair.has(int(row[2][0])) and pair.has(int(row[2][1]))
		var result:String=("accepted" if accepted else "mismatch") if pair.size()==2 else ("partial" if pair.size()==1 else "blank")
		var delta:int=int(row[3]) if accepted else 0
		if rec.get("result")!=result or rec.get("delta")!=delta:return "Trial ruling disagrees with source"
		score+=delta
	if score!=a["score"] or not _pair_valid(a["pair"],a["exhibits"]):return "Invalid hearing score or draft"
	if (a["part"]==2 or a["id"] in Middle.P3) and (a["round"]!=0 or not a["pair"].is_empty()):return "Hearing state before trial entry"
	if a["id"]=="trial" and a["round"]>=3:return "Unfinished trial round invalid"
	if a["id"]=="breakout" and (a["round"]!=3 or not a["pair"].is_empty() or a.get("flipped")!=(score>=journey["hearing"]["threshold"])):return "Invalid breakout verdict"
	return ""
func _pair_valid(pair:Array,held:Array)->bool:
	if pair.size()>2:return false
	var used:Array=[]
	for k in pair:
		if not _int(k) or k<0 or k>=6 or not held[int(k)] or used.has(int(k)):return false
		used.append(int(k))
	return true
func _unique(items:Array)->Array:
	var out:Array=[]
	for x in items:
		if not out.has(x):out.append(x)
	return out
func _project_journey(x:Dictionary)->String:
	var a:Dictionary=x["arc"];var f:Dictionary=x["flags"];var k:Dictionary=x["Knowledge"];var l:Dictionary=x["ItemLedger"]
	var cargo:Dictionary=a["cargo"]
	if _f(a,"pendulum"):cargo["bag"]["pendulum"]=1
	l["field_items"]=cargo["bag"].duplicate(true)
	l["field_marks"]={"etched":_f(cargo,"scar"),"sleepless":_f(cargo,"insomnia"),"resistance":-1 if _f(cargo,"whisper") else 0,"clay_weapon":_f(cargo,"clay")}
	l["faceless_coin"]={"owned":int(_truth(cargo["bag"].get("bm_shadow_coin"))),"currency":false};k["vera_coin_owned"]=_truth(cargo["bag"].get("bm_shadow_coin"))
	# Live state only, no migration/repair. Reject malformed evidence instead
	# of silently rebuilding a player's history.
	var links:Array=[]
	var draft:Array=[]
	for t in a["trialRecord"]:
		if not t is Dictionary or not _int(t.get("round")) or t["round"]<0 or t["round"]>=3 or not t.get("pair") is Array or not journey["hearing"]["result"].has(t.get("result")):return "Invalid trial history"
		var row:Array=journey["trials"][int(t["round"])]
		if t["result"]=="accepted" and t["pair"].size()==2 and t["pair"].has(int(row[2][0])) and t["pair"].has(int(row[2][1])) and a["exhibits"][int(row[2][0])] and a["exhibits"][int(row[2][1])]:
			var proofs:Array=[]
			for index in t["pair"]:proofs.append(content["journeyWriting"]["evidence"][int(index)])
			links.append({"id":content["journeyWriting"]["rounds"][int(t["round"])],"proofs":proofs,"delta":int(row[3])})
	var chosen:Array=[]
	for index in a["pair"]:
		if not _int(index) or index<0 or index>=6 or not a["exhibits"][int(index)] or chosen.has(int(index)):return "Invalid trial draft"
		chosen.append(int(index))
		if a["id"]=="trial":draft.append(content["journeyWriting"]["evidence"][int(index)])
	if chosen.size()>2:return "Invalid trial draft size"
	k["trial_sources"]=a["proofSources"].duplicate(true);k["trial_record"]=a["trialRecord"].duplicate(true);k["trial_links"]=links;k["trial_draft"]=draft;k["wax_734"]=a["secret734"]
	l["letter_734_source"]=a.get("letterFrom") if _f(a,"letterFrom") else null;l["letter_734_use"]=a.get("letterUse") if _f(a,"letterUse") else null
	var evaluation:Dictionary=routes.resolve(x)
	if not evaluation.get("ok",false):return evaluation.get("error","Unsupported route state")
	var r:Dictionary=evaluation["outcome"];var g:Dictionary=a["args"];var w:Dictionary=x["WorldState"];var c:Dictionary=x["PartyAndCast"]
	var ending:Variant=a.get("final")
	if r["id"]!=ending or (ending!=null and not ending in ["salvation","sacrifice","mortal","power","possession","fanaticism","pure_love","mutual_fall","godslayer","desecration"]):return "Actual final outcome disagrees with verified route"
	x["Arc1_Meta"].merge({"part":a["part"],"calendar":a["date"],"ending_id":ending},true)
	w.merge({"venus_detachment_stage":a["stage"],"part2_settled":_f(g,"settled"),"cult_devotion":a["work"]["cult"]},true)
	x["VenusState"].merge({"venus_detachment_stage":a["stage"],"venus_consent":r["points"],"ext_flags":r["ext_flags"],"journey_sources":{"reunion":_f(g,"honestReunion"),"identity":_f(g,"respectedIdentity") and _f(g,"leftRainOpen"),"cause":_f(g,"acceptedCause") and _f(g,"leftFateOpen")}},true)
	if ending!=null:x["Arc2_WorldSeed"]=r["Arc2_WorldSeed"]
	c["endings"]=r["companions"] if ending!=null else {}
	var rewards:Array=[];var carry_rewards:Array=[]
	for n in a["rewards"]:
		rewards.append("債券與維斯塔暗信" if n==10 else journey["spoils"][int(n)-1]);carry_rewards.append("Vista_Debt_Bonds" if n==10 else "Boss_"+str(int(n)))
	l["journey_rewards"]=rewards
	var route:Variant=null if a.get("day")==null else "road" if g.get("stance") in ["war","mediate"] else "snow"
	var days:int=0
	if route!=null:
		var index:int=3 if _f(a,"crisis") else int(a["day"])
		days=([1,12,24,35] if route=="road" else [1,5,9,12])[index]
	w["journey"]={"stance":g.get("stance") if _f(g,"stance") else null,"days":days,"public_trust":a["score"],"new_corpses":a.get("corpses") if route=="road" else null,"cover":a.get("cover") if route=="snow" else null,"roster":_f(a,"roster")}
	c["antagonists"]=a.get("fates",{}).duplicate(true)
	if _f(a,"kingFate"):c["sewnKing"]=a["kingFate"]
	l["northern_roster"]=_f(a,"roster");k["scarlet_message"]=_f(a,"scarletMessage");l["blood_pact_442"]=_f(a,"pact");l["letter_734"]=_f(a,"letter");l["vista_bonds"]=_f(a,"bonds")
	c["carry_flags"].append_array(carry_rewards);c["carry_flags"].append_array(a["allies"])
	var names:Array=[]
	for i in range(6):
		if a["exhibits"][i]:names.append(journey["exhibits"][i])
	k["trial_exhibits"]=names
	# sync374: no late route/cover/mail handoff, but actual testimony/ally
	# reactions and memory/levy fields still project exactly.
	var manuscript:bool=false
	for row in a["trialRecord"]:
		if row["round"]==1 and row["result"]=="accepted":manuscript=true
	var reactions:Dictionary={"ELN":"ally_saved_aide" if a["allies"].has("ally_saved_aide") else null,"PHL":("witnessed_neologism" if _present(x,"philo") else "transcript_only") if manuscript else null,"VER":"night_market_guide" if a["allies"].has("night_market_guide") else ("ally_snowline" if _present(x,"vera") else "night_market_guide") if a["allies"].has("ally_snowline") else null,"LUC":"ally_ward" if a["allies"].has("ally_ward") and g.get("stance") in ["war","mediate"] and _present(x,"lucien") else null,"LOI":"ally_lantern" if a["allies"].has("ally_lantern") else null}
	var carry:Array=[]
	for key in c["carry_flags"]:
		if not key in ["ally_snowline","ally_ward"]:carry.append(key)
	for code in CODES:
		c["companions"][code]["journey"]=reactions[code]
		if reactions[code]!=null:carry.append(reactions[code])
	c["carry_flags"]=_unique(carry)
	if ending=="sacrifice":
		c["antagonists"]["ANT_06"]="released"
		c["companions"]["PHL"]["journey"]="ally_staff_engraved"
		c["carry_flags"].append("ally_staff_engraved")
	var j:Dictionary=w["journey"]
	j.merge({"season_results":a["quests"].duplicate(true),"livelihoods":a["work"].duplicate(true),"tax":a.get("tax") if _f(a,"tax") else null,"route":route,"crisis":_f(a,"crisis"),"tags_removed":_f(a,"tags"),"snow_guide":reactions["VER"] if route=="snow" else null,"milo":_milo(f)},true)
	w["north_throne_rumor"]=_f(f,"northRumor") or a["part"]==4 or a["id"] in ["deal","king"] or _f(a,"rumor")
	k["penny_reply"]=_penny(f) if _f(f,"pennyClosed") else null
	x["VenusState"]["consent_breakdown"]=r["breakdown"]
	l["vista_letter"]=_f(a,"bonds");l["levy_paid"]=18 if a.get("tax")=="ledger" else 0 if _f(a,"tax") else null
	return ""
func _sync(x:Dictionary)->String:
	var issue:String=_arc_scope(x)
	if issue!="":return issue
	_project_ch1(x)
	return _project_journey(x)
func _result(x:Dictionary,calls:int=0)->Dictionary:
	return {"ok":true,"state":x,"error":"","rngCalls":calls,"requiresWorldSync":false,"scope":"verified-journey-entry-season-middle-hearing-late-transaction","snapshotSha256":snapshot_sha256,"stateSha256":fingerprint(x)}
const NEW_ORIGINS=["signed_witness","vera_coin","writ_document","street_dragon","street_fae"]

func continuation_origin(s:Dictionary)->String:
	var f:Variant=s.get("flags");var web:Variant=s.get("web");var pack:Variant=s.get("pack")
	if not f is Dictionary or not web is Dictionary or not pack is Dictionary or not web.get("cases") is Dictionary or not web.get("visits") is Dictionary or not pack.get("bought") is Dictionary:return "unverified_combination"
	var origins:Array=[]
	if _bread_trade_origin(s):origins.append("bread_trade")
	if web["visits"].get("elin")==1 and _f(f,"Elinor_Signed"):origins.append("signed_witness")
	if _f(f,"coin"):origins.append("vera_coin")
	if _f(f,"writ"):origins.append("writ_document")
	var cases:Dictionary=web["cases"]
	if not cases.is_empty():
		if cases.size()==1 and cases.has("dragon"):origins.append("street_dragon")
		elif cases.size()==1 and cases.has("fae"):origins.append("street_fae")
		else:origins.append("unverified_combination")
	if origins.size()>1:return "unverified_combination"
	return "original" if origins.is_empty() else origins[0]

func _source_arc_eligible(s:Dictionary)->bool:
	if s.get("node")!="end" or not s.get("flags") is Dictionary or not s.get("quill") is Dictionary:return false
	var f:Dictionary=s["flags"]
	return content.get("systems",{}).get("endings337",{}).get(s.get("ending")) in ["invite","pilgrimage","awake","reversed"] and not (_f(f,"pennyCase") and not _f(f,"pennyClosed")) and not _f(s["quill"],"final")

func _new_origin_provenance(s:Dictionary,origin:String)->bool:
	var f:Dictionary=s["flags"];var k:Dictionary=s["Knowledge"];var l:Dictionary=s["ItemLedger"];var q:Dictionary=s["web"]["cases"];var w:Dictionary=s["WorldState"]
	var ending:Variant=k.get("ch1_ending")
	match origin:
		"vera_coin":return ending=="awake" and _f(f,"endAwake") and _f(f,"time_rift") and _f(k,"vera_coin_owned") and l.get("faceless_coin",{}).get("owned")==1 and l.get("faceless_coin",{}).get("currency")==false
		"writ_document":return ending=="awake" and _f(f,"endAwake") and _f(f,"time_rift") and _f(k,"read_drawer_original") and s["canon336"].get("witness",{}).get("courtOrder")==true
		"signed_witness":return ending=="pilgrimage" and _f(f,"endPilgrim") and _f(f,"Elinor_WitnessVoid") and _f(f,"truce") and s["canon336"].get("witness",{}).get("signed")==true and s["canon336"].get("report")=="sealed"
		"street_dragon":
			var side:Variant=q.get("dragon")
			return ending=="awake" and _f(f,"endAwake") and _f(f,"time_rift") and side in [-1,1] and w.get("red_scale_debt")==("renewed" if side==1 else "bought_out") and l.get("red_scale_receipt",{}).get("owned")==int(side==1)
		"street_fae":
			var side:Variant=q.get("fae")
			return ending=="awake" and _f(f,"endAwake") and _f(f,"time_rift") and side in [-1,1] and w.get("rain_contract")==("sold" if side==1 else "released") and _f(f,"soldRain")== (side==1)
	return origin in ["original","bread_trade"]

func _unique_origin_profile(s:Dictionary)->bool:
	var origin:String=continuation_origin(s)
	if origin not in NEW_ORIGINS or s.get("job")!="戰士" or not s.get("path") is Dictionary or not s.get("life") is Dictionary or not s.get("WorldState") is Dictionary or not s.get("pack") is Dictionary:return false
	if s["path"].get("fights")!=[] or s["path"].get("track")!=null or s["life"].get("team")!=[] or not s["life"].get("left",{}).is_empty() or not s["web"].get("posts",{}).is_empty():return false
	for name in ["bag","worn","bought","sold"]:
		if s["pack"].get(name)!={}:return false
	var world:Dictionary=s["WorldState"]
	if world.get("difficulty")!="iron_blood":return false
	if origin=="signed_witness":
		return s.get("attr")=={"str":12,"dex":11,"con":11,"int":14,"wis":13,"cha":12} and s.get("maxhp")==33 and s["path"].get("xp")==10 and world.get("shortUsed")==[] and world.get("encounters")=={"siege":"negotiated","bellkeeper":"negotiated"} and s["web"]["visits"]=={"elin":1}
	var attrs:Dictionary={"str":11,"dex":11 if origin=="vera_coin" else 12,"con":10,"int":13,"wis":12,"cha":12}
	var slots:Array=[0,1] if origin in ["street_dragon","street_fae"] else [1]
	var xp:int=8 if origin=="writ_document" else 6
	return s.get("attr")==attrs and s.get("maxhp")==31 and s["path"].get("xp")==xp and world.get("shortUsed")==slots and world.get("encounters")=={"bellkeeper":"negotiated"} and s["web"]["visits"]=={}

func origin_status(s:Dictionary)->Dictionary:
	var origin:String=continuation_origin(s);var source_eligible:bool=_source_arc_eligible(s)
	var result:Dictionary={"ok":false,"sourceEligible":source_eligible,"origin":origin,"provedRoute":null,"partialOnly":false,"modeId":"default","reason":""}
	var issue:String=_entry_valid(s)
	if not issue.is_empty():result["reason"]=issue;return result
	if origin=="unverified_combination":
		result["reason"]="第一部終局具原作資格，此來源組合的原生後續尚未驗收。";return result
	if not _new_origin_provenance(s,origin):
		result["reason"]="原作具備續行資格；目前來源的完整原生證明尚未符合。";return result
	if _bread_trade_origin(s) and content["systems"]["endings337"].get(s["ending"])!="pilgrimage":
		result["reason"]="此交易後的第一部終幕尚未驗收。";return result
	var x:Dictionary=s.duplicate(true);_project_ch1(x)
	if fingerprint(x)!=fingerprint(s):
		result["reason"]="First-chapter authoritative ledger does not reproduce";return result
	result["ok"]=true
	if origin in NEW_ORIGINS:
		result["provedRoute"]="mortal"
		result["provedRoutes"]=["mortal"]
		if _unique_origin_profile(s):
			result["provedRoutes"].append("sacrifice" if origin=="signed_witness" else "desecration")
			result["uniqueFeatureStatus"]="complete-source-proof"
			result["reason"]="已驗收原作家業終局及此來源獨有後續的完整旅程；其餘原作分支仍不開放。"
		else:
			result["uniqueFeatureStatus"]="source-profile-not-proved"
			result["reason"]="已驗收此來源的原作家業／凡人終局；此戰鬥或職業來源的其他後續尚未驗收。"
	elif origin=="bread_trade":result["provedRoute"]="mortal"
	else:result["provedRoute"]="original-ten"
	return result

func _new_origin_gate(s:Dictionary)->bool:return continuation_origin(s) in NEW_ORIGINS

func _new_origin_mortal_choice(s:Dictionary)->Dictionary:
	var selected:Dictionary=_trade_mortal_choice(s)
	if continuation_origin(s)=="vera_coin" and selected.get("choiceId")=="p2.feast.autumn/ledger":
		selected["choiceId"]="p2.feast.autumn/coinPass"
	return selected

func _unique_origin_choice(s:Dictionary)->Dictionary:
	if not _unique_origin_profile(s):return {}
	var a:Dictionary=s["arc"];var origin:String=continuation_origin(s);var key:String=""
	if a.get("part")==3:
		match a["id"]:
			"report":key="p3.report/wedding"
			"wedding":key="p3.wedding/sword"
			"sword":key="p3.sword/apple" if origin=="signed_witness" else "p3.sword/mirror"
			"apple":
				if origin!="signed_witness":return {}
				key="p3.apple/mirror"
			"mirror":key="p3.mirror/prepare"
			"prepare":
				key="p3.prepare/box" if origin=="writ_document" and not a["exhibits"][4] else "p3.prepare/trial"
			"trial":
				if not a["pair"].is_empty():return {}
				return hearing._selector(a,"pass")
			"breakout":key="p3.breakout/squad"
			"wax":key="p3.wax/rain" if _f(a,"checked") else "p3.wax/check"
			"rain":key="p3.rain/king"
			"king":key="p3.king/deal"
			"deal":key="p3.deal/regent"
			_:return {}
	elif a.get("part")==4:
		match a["id"]:
			"north":key="p4.north/mediate"
			"crossing":
				if a["args"].get("stance")!="mediate" or not _int(a.get("day")) or int(a["day"]) not in [0,1,2]:return {}
				key=late._scene_key(a)+"/safe"
			"palace":key="p4.palace/letter"
			"letter":key="p4.letter/horse"
			"horse":key="p4.horse/gate"
			"gate":key="p4.gate/giant"
			"cassius":key="p4.cassius/hearth"
			"hearth":key="p4.hearth/answer"
			"answer":key="p4.answer/open"
			"choice":key="p4.choice/replace" if origin=="signed_witness" else "p4.choice/control"
			"control":
				if origin=="signed_witness":return {}
				key="p4.control/research"
			_:return {}
	else:return {}
	return {"kind":"choice","choiceId":key}

func _new_origin_options(s:Dictionary)->Array:
	var a:Dictionary=s["arc"];var exact:Array=[]
	if a.get("part")==2:
		var familiar:Dictionary=_new_origin_mortal_choice(s)
		if not familiar.is_empty():exact.append(familiar)
		if a.get("id")=="call" and _unique_origin_profile(s):exact.append({"kind":"choice","choiceId":"p2.call/capital"})
	else:
		var unique:Dictionary=_unique_origin_choice(s)
		if not unique.is_empty():exact.append(unique)
	return exact

func _new_origin_view(s:Dictionary,r:Dictionary)->Dictionary:
	if not _new_origin_gate(s) or not r.get("ok",false) or _f(s["arc"],"fight"):return r
	var a:Dictionary=s["arc"]
	var origin:String=continuation_origin(s)
	var terminal:bool=a.get("id")=="final" and (a.get("final")=="mortal" or _unique_origin_profile(s) and a.get("final")==("sacrifice" if origin=="signed_witness" else "desecration"))
	var expected:Array=_new_origin_options(s);var shown:Array=[]
	if expected.is_empty() and not terminal:return _reject("此來源的其他後續尚未完成原生驗收。")
	for row in r["scene"]["options"]:
		if not terminal and row["selector"] in expected and row["supported"] and row["available"]:shown.append(row["selector"])
		else:row["supported"]=false;row["reason"]="此來源僅開放已驗收的原作完整旅程，其餘原作選項保留顯示。"
	return r if terminal or shown.size()==expected.size() else _reject("已驗收的原作來源路線選項目前不可用。")

func begin_from_chapter1(state:Dictionary)->Dictionary:
	var issue:String=_entry_valid(state)
	if issue!="":return _reject(issue)
	var admission:Dictionary=origin_status(state)
	if not admission["ok"]:return _reject(admission["reason"])
	if _bread_trade_origin(state) and content["systems"]["endings337"].get(state["ending"])!="pilgrimage":return _reject("此交易後的第一部終幕尚未驗收。")
	var x:Dictionary=state.duplicate(true)
	_project_ch1(x)
	if fingerprint(x)!=fingerprint(state):return _reject("First-chapter authoritative ledger does not reproduce")
	var f:Dictionary=x["flags"]
	x["node"]="journey"
	var arc:Dictionary={"part":2,"id":"out","season":0,"stage":1,"date":"742 長夜月","args":{"autonomyIntact":true,"weirDestroyed":false},"journal":[],"anchors":{},"work":{"inn":0,"craft":0,"family":0,"cult":0},"quests":{},"chores":[],"rewards":[],"stress":0,"exhibits":[_f(f,"Lucien_ForeheadTestimony"),_f(f,"bellLime"),_f(f,"Philo_Neologism"),false,false,false],"note":"","allies":[],"score":int(journey["hearing"]["initial"]),"round":0,"pair":[],"trialRecord":[],"secret734":"none"}
	x["arc"]=arc
	var sources:Array=[]
	for i in range(6):sources.append((["prayerKept","bellWall","page" if _f(f,"copy") else "name"][i] if i<3 else null) if arc["exhibits"][i] else null)
	arc["proofSources"]=sources;arc["cargo"]=_loadout(x)
	var anchored:Dictionary=arc.duplicate(true);anchored.erase("anchors")
	arc["anchors"]["2"]={"arc":anchored,"gold":x["gold"],"hp":x["hp"],"hidden":x["hidden"].duplicate(true),"web":x["web"].duplicate(true),"reading":x.get("reading",[]).duplicate(true)}
	issue=_sync(x)
	if issue!="":return _reject(issue)
	return _result(x)
func _verified(state:Dictionary)->String:
	var x:Dictionary=state.duplicate(true)
	var issue:String=_sync(x)
	if issue!="":return issue
	if fingerprint(x)!=fingerprint(state):return "Journey state does not match source world projection"
	return ""
# The first verified carried-bread trade chain reaches the original Mortal
# ending. Its original source options remain visible, but other combinations
# have not yet been proved with this source inventory/ledger history.
# Historic no-trade state/replay and every ten-ending route remain unchanged.
func _bread_trade_origin(s:Dictionary)->bool:
	if not s.get("flags") is Dictionary or not _f(s["flags"],"truce") or not s.get("pack") is Dictionary or not s["pack"].get("bought") is Dictionary:return false
	for key in s["pack"]["bought"]:
		if key is String and key.ends_with("-bread"):return true
	return false

func _trade_mortal_choice(s:Dictionary)->Dictionary:
	var a:Dictionary=s["arc"]
	if a.get("part")!=2 or not a.get("season") is int or not a["season"] in [0,1,2,3] or not a.get("work") is Dictionary or not a.get("chores") is Array:return {}
	var season:int=a["season"]
	var i:String=["winter","spring","summer","autumn"][season]
	var key:String=""
	var w:Dictionary=a["work"]
	for other in ["inn","craft","cult"]:
		if w.get(other)!=0:return {}
	if not a["chores"].is_empty():return {}
	match a["id"]:
		"out":
			if season!=0 or w.get("family")!=0:return {}
			key="p2.out/cart"
		"work":
			if w.get("family")!=season:return {}
			key="p2.work."+i+"/family"
		"village":
			if w.get("family")!=season+1 or not a.get("main") is int or not a["main"] in [0,1,2]:return {}
			key="p2.village."+i+("/day" if a["main"]>0 else "/feast")
		"feast":
			if w.get("family")!=season+1 or a.get("main")!=0:return {}
			key="p2.feast."+i+("/work" if season<3 else "/ledger")
		"ledger":
			if season!=3 or w.get("family")!=4:return {}
			key="p2.ledger/sea"
		"sea":
			if season!=3 or w.get("family")!=4:return {}
			key="p2.sea/call"
		"call":
			if season!=3 or w.get("family")!=4:return {}
			key="p2.call/farewell"
		_:return {}
	return {"kind":"choice","choiceId":key}

func _trade_mortal_view(s:Dictionary,result:Dictionary)->Dictionary:
	if not _bread_trade_origin(s) or not result.get("ok",false):return result
	var selector:Dictionary=_trade_mortal_choice(s)
	var terminal:bool=s["arc"].get("part")==2 and s["arc"].get("id")=="final" and s["arc"].get("final")=="mortal"
	if selector.is_empty() and not terminal:return _reject("麵包交易後的這個旅程分支尚未驗收。")
	var found:bool=terminal
	for row in result["scene"]["options"]:
		if row["selector"]==selector and row["available"] and row["supported"]:found=true
		else:
			row["supported"]=false
			row["reason"]="停戰後麵包交易僅驗收目前的原始旅程分支；其他選項尚未驗收。"
	return result if found else _reject("已驗收的原始麵包交易後旅程選項目前不存在。")

func view(state:Dictionary)->Dictionary:
	var issue:String=_verified(state)
	if issue!="":return _reject(issue)
	var r:Dictionary
	if _f(state["arc"],"fight"):
		r=encounters.view(state) if encounters!=null else _reject("Encounter reducer not installed")
	elif late.accepts(state):r=late.view(state)
	elif middle.accepts(state):r=middle.view(state)
	elif state["arc"]["part"]==2:r=travel.view(state)
	elif state["arc"]["id"]=="trial":r=hearing.view(state)
	else:return _reject("Breakout combat not installed")
	return _new_origin_view(state,_trade_mortal_view(state,r))
func apply(state:Dictionary,selector:Dictionary,rng:Callable=Callable())->Dictionary:
	var issue:String=_verified(state)
	if issue!="":return _reject(issue)
	if _bread_trade_origin(state) and (selector.is_empty() or selector!=_trade_mortal_choice(state)):return _reject("停戰後麵包交易的其他旅程分支尚未驗收。")
	if _new_origin_gate(state) and not _f(state["arc"],"fight") and (selector.is_empty() or selector not in _new_origin_options(state)):return _reject("此來源的其他原作分支尚未完成原生等價驗收。")
	var r:Dictionary
	if _f(state["arc"],"fight"):
		if encounters==null:return _reject("Encounter reducer not installed")
		r=encounters.apply(state,selector,rng)
	elif late.accepts(state):r=late.apply(state,selector,rng)
	elif middle.accepts(state):r=middle.apply(state,selector,rng)
	elif state["arc"]["part"]==2:r=travel.apply(state,selector,rng)
	elif state["arc"]["id"]=="trial":r=hearing.apply(state,selector,rng)
	else:return _reject("Breakout combat not installed")
	if not r.get("ok",false):return r
	if not r.get("requiresWorldSync",false):return _reject("Unverified local transition adapter")
	var next:Dictionary=r["state"]
	var before_arc:Dictionary=state["arc"];var next_arc:Dictionary=next["arc"]
	# Original sync373 grants the snow letter on arrival when the checked
	# actual perception failed. Preserve the absent secret, original
	# journal ordering and held custody until player publishes.
	if before_arc.get("id")=="palace" and next_arc.get("id")=="letter" and late.failed_snow_profile(next) and not _f(next_arc,"letter"):
		var mail:Dictionary=journey["letter734"]
		next_arc["letter"]=true;next_arc["letterFrom"]="snow";next_arc["letterUse"]="held";next_arc["fates"]["ANT_04"]="fallen_734"
		next_arc["journal"].append(mail["sources"]["snow"]+"　·　"+mail["snow"])
	issue=_sync(next)
	if issue!="":return _reject(issue)
	return _result(next,r["rngCalls"])
