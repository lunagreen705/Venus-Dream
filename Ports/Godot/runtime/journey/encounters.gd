extends RefCounted
## Narrow source-proven Part III breakout / Part IV colossus pathway.
## Source: encounters.js (startEncounter, forecast, encounterScene,
## encounterTurn), relics372.js (combatMenu/use/survive), campaign.js
## (advanceArc). This is a true source rule reducer, not a state jump or
## fixture runtime. Only the audited 13 deterministic commands on the
## genuine initially unarmed warrior route may execute; other real source
## options remain visible but explicitly not supported. Shared state
## coordinator must reproject journal337/syncArc for each accepted action.
const PATHS={4:["art","guard","art","art"],8:["rune","rune","rune","art","guard","burst","art","art","art"],9:["art","guard","art","art","guard","burst","art","art"]}
const PROFILE_ATTR={"str":12,"dex":11,"con":11,"int":14,"wis":13,"cha":12}
const REVERSED_ATTR={"str":11,"dex":11,"con":10,"int":13,"wis":13,"cha":12}
const BLANK_NOTE_ATTR={"str":11,"dex":12,"con":10,"int":13,"wis":12,"cha":12}
const COIN_ATTR={"str":11,"dex":11,"con":10,"int":13,"wis":12,"cha":12}
const PROOFS=["prayerKept","lime","clay","clay","box","neighbor"]
const BASE_ARGS={"autonomyIntact":true,"weirDestroyed":false,"settled":true,"honestReunion":true,"respectedIdentity":true}
const LATE_ARGS={"autonomyIntact":true,"weirDestroyed":false,"settled":true,"honestReunion":true,"respectedIdentity":true,"leftRainOpen":true,"vessel":true,"regentDeal":true,"stance":"mediate"}
var book:Dictionary
var data:Dictionary
var ready:=false

func _init(snapshot:Dictionary)->void:
	book=snapshot
	if book.get("format")!="venus-dream" or book.get("schemaVersion")!=1 or book.get("version")!="3.7.5" or not book.get("content") is Dictionary or not book.get("project") is Dictionary:return
	if book["project"].has("journeyPatches"):return
	data=book["content"].get("journey",{})
	if not data.get("trials") is Array or data["trials"].size()!=3:return
	for row in data["trials"]:
		if not row is Array or row.size()<4 or not (row[3] is int or row[3] is float):return
	if not data.get("bosses") is Array or data["bosses"].size()!=9 or not data.get("spoils") is Array or data["spoils"].size()!=9:return
	# The source cap is consumed directly below, but only the presently
	# validated two-phase / three-rune boss definitions are authorized.
	var row4:Variant=data["bosses"][3];var row8:Variant=data["bosses"][7];var row9:Variant=data["bosses"][8]
	if not row4 is Dictionary or not row8 is Dictionary or not row9 is Dictionary:return
	if not row4.get("name") is String or not row8.get("name") is String or not data["spoils"][3] is String or not data["spoils"][7] is String or not row9.get("name") is String or not data["spoils"][8] is String:return
	if row4.get("hp")!=96 or _normalize(row4.get("poise"))!=[5,5] or row8.get("hp")!=180 or _normalize(row8.get("poise"))!=[10] or row9.get("hp")!=220 or _normalize(row9.get("poise"))!=[12]:return
	ready=true

func _normalize(value:Variant)->Variant:
	if value is Dictionary:
		var out:Dictionary={}
		for key in value:out[key]=_normalize(value[key])
		return out
	if value is Array:
		var out:Array=[]
		for item in value:out.append(_normalize(item))
		return out
	if value is float and is_finite(value) and value==floor(value) and abs(value)<=9007199254740991:return int(value)
	return value

func _signature(v:Variant)->String:return JSON.stringify(_normalize(v))
func _eq(a:Variant,b:Variant)->bool:return _signature(a)==_signature(b)
func _reject(reason:String)->Dictionary:return {"ok":false,"not_supported":true,"error":reason,"rngCalls":0}
func _result(state:Dictionary)->Dictionary:return {"ok":true,"state":state,"error":"","rngCalls":0,"requiresWorldSync":true,"scope":"verified-ordinary-journey-encounters-local-only"}
func _truth(v:Variant)->bool:
	if v==null:return false
	if v is bool:return v
	if v is int or v is float:return v!=0
	if v is String:return not v.is_empty()
	return v is Dictionary or v is Array

func _profile(s:Dictionary,n:int)->String:
	if not ready or n not in [4,8,9]:return "Unsupported encounter definition"
	if s.get("node")!="journey" or not s.get("arc") is Dictionary or not s.get("WorldState") is Dictionary or not s.get("life") is Dictionary or not s.get("pack") is Dictionary:return "Incomplete verified journey authority"
	var a:Dictionary=s["arc"]
	if _truth(a.get("sample")) or _truth(a.get("final")) or s["WorldState"].get("difficulty")!="iron_blood" or s.get("job")!="戰士":return "Only the genuine default-iron warrior route is proved"
	var reversed:bool=_eq(s.get("attr"),REVERSED_ATTR) and s.get("maxhp")==31 and s.get("hp")==31
	var original:bool=_eq(s.get("attr"),PROFILE_ATTR) and s.get("maxhp")==33 and s.get("hp")==33
	var blank_note:bool=_eq(s.get("attr"),BLANK_NOTE_ATTR) and s.get("maxhp")==31 and s.get("hp")==31
	if not s.get("Knowledge") is Dictionary or not s.get("flags") is Dictionary:return "Missing genuine source provenance"
	var flags:Dictionary=s["flags"];var knowledge:Dictionary=s["Knowledge"]
	# Three independently sourced additional provenance profiles, all with
	# the original negative hearing verdict. A coin is not a combat item
	# (relics372.combatMenu/use); the saved aide is not a life.team helper
	# (encounters.encounterScene). The mechanical reducer is unchanged.
	var coin:bool=flags.get("coin")==true
	var writ:bool=flags.get("writ")==true
	var saved_aide:bool=flags.get("Elinor_WitnessVoid")==true
	if int(coin)+int(writ)+int(saved_aide)>1:return "Unproved combination of distinct hearing origins"
	if coin or writ or saved_aide:
		if not s.get("canon336") is Dictionary or not s["canon336"].get("witness") is Dictionary or not s.get("ItemLedger") is Dictionary or not s.get("path") is Dictionary:return "Incomplete unique original source authority"
		var witness:Dictionary=s["canon336"]["witness"]
		var path:Dictionary=s["path"]
		if path.get("track")!=null or not _eq(path.get("fights"),[]) or knowledge.get("private_prayer_kept")!=false:return "Other unique-origin source profile not proved"
		if coin:
			blank_note=_eq(s.get("attr"),COIN_ATTR) and s.get("maxhp")==31 and s.get("hp")==31
			if not blank_note or flags.get("veraMet")!=true or knowledge.get("vera_coin_owned")!=true or not _eq(s["ItemLedger"].get("faceless_coin"),{"owned":1,"currency":false}) or a.get("tax")!="coinPass" or s.get("gold")!=75 or path.get("xp")!=6:return "Unproved Vera coinPass origin"
		elif writ:
			if not blank_note or witness.get("courtOrder")!=true or a.get("tax")!="ledger" or s.get("gold")!=61 or path.get("xp")!=8:return "Unproved original writ origin"
		elif saved_aide:
			if not original or flags.get("Elinor_Signed")!=true or flags.get("elinMet")!=true or flags.get("endPilgrim")!=true or witness.get("signed")!=true or knowledge.get("ch1_ending")!="pilgrimage" or knowledge.get("blank_note")!=false or a.get("tax")!="ledger" or s.get("gold")!=61 or path.get("xp")!=10:return "Unproved signed Elinor witness origin"
		if not _eq(s["WorldState"].get("encounters"),{"siege":"negotiated","bellkeeper":"negotiated"} if saved_aide else {"bellkeeper":"negotiated"}) or not _eq(s["WorldState"].get("shortUsed"),[] if saved_aide else [1]):return "Unproved unique-origin chapter history"
	if blank_note and (knowledge.get("blank_note")!=true or flags.get("time_rift")!=true or flags.get("endAwake")!=true):return "Missing genuine blank-note source provenance"
	if (not original and not reversed and not blank_note) or not _eq(s["life"].get("team"),[]) or not _eq(s["pack"].get("worn"),{}) or not _eq(s["pack"].get("bag"),{}):return "Other attributes, wounds, equipment and companions not proved"
	var negative:bool=a.get("score")==-4
	if reversed and negative or (blank_note or saved_aide) and not negative:return "Unproved first-chapter/hearing profile combination"
	var held:Array=[false,false,false,false,writ,coin] if blank_note or saved_aide else [true,false,false,false,false,false] if negative else [true,true,true,true,true,true]
	var sources:Array=[null,null,null,null,"writ" if writ else null,"coinPass" if coin else null] if blank_note or saved_aide else ["prayerKept",null,null,null,null,null] if negative else PROOFS
	if (not negative and a.get("score")!=6) or a.get("round")!=3 or a.get("flipped")!=(not negative) or not _eq(a.get("pair"),[]) or not _eq(a.get("exhibits"),held) or not _eq(a.get("proofSources"),sources):return "Source hearing provenance absent"
	var trial:Variant=a.get("trialRecord")
	if not trial is Array or trial.size()!=3:return "Missing genuine trial history"
	for i in range(3):
		var row:Variant=trial[i]
		var pair:Array=[] if negative else [i*2,i*2+1]
		var result:String="blank" if negative else "accepted"
		var delta:int=0 if negative else int(data["trials"][i][3])
		if not row is Dictionary or row.get("round")!=i or not _eq(row.get("pair"),pair) or row.get("result")!=result or row.get("delta")!=delta:return "Unverified hearing ruling"
	if not a.get("cargo") is Dictionary or not a.get("journal") is Array or not a.get("args") is Dictionary or not a.get("fates") is Dictionary or not a.get("anchors") is Dictionary or not a["anchors"].get("2") is Dictionary:return "Missing route state"
	if _truth(a.get("armor")) or _truth(a.get("edge")) or _truth(a.get("crisis")) or _truth(a.get("pact")):return "Unproved buffs, crisis or campaign support"
	var cargo_bag:Dictionary={"bm_shadow_coin":1} if coin else {}
	if n==4:
		var allies:Array=["ally_saved_aide"] if saved_aide else [] if negative else ["ally_lantern"]
		if a.get("part")!=3 or a.get("id")!="breakout" or a.get("stress")!=2 or not _eq(a.get("allies"),allies) or not _eq(a.get("rewards"),[]) or not _eq(a.get("args"),BASE_ARGS) or not _eq(a["cargo"],{"bag":cargo_bag,"heard":{},"guard":1,"tick":24 if negative else 27}):return "Unsupported breakout route profile"
		if a.get("secret734")!="none" or _truth(a.get("letter")) or a.has("day") or not _eq(a["fates"],{"ANT_01":"regent" if negative else "challenged","ANT_02":"retained" if negative else "disgraced"}):return "Unsupported breakout provenance"
	elif n==8:
		var aid:bool=reversed and a["args"].get("stance")=="aid"
		var args:Dictionary=LATE_ARGS.duplicate(true)
		if aid:args["stance"]="aid"
		var allies:Array=["ally_ward","ally_lantern","cavalry"] if negative else ["ally_lantern","ally_snowline","cavalry"] if aid else ["ally_lantern","ally_ward","cavalry"]
		if saved_aide:allies.push_front("ally_saved_aide")
		if a.get("part")!=4 or a.get("id")!="gate" or a.get("stress")!=5 or not _eq(a.get("allies"),allies) or not _eq(a.get("rewards"),[4]) or not _eq(a.get("args"),args) or not _eq(a["cargo"],{"bag":cargo_bag,"heard":{},"guard":1,"tick":40 if negative else 43}):return "Unsupported colossus route profile"
		# Actual failed-wax blank-note path obtains the original snow letter
		# without a 734 secret. Both success and failure require the same
		# public snow letter, source fate and combat resource profile.
		var failed_wax:bool=blank_note and negative and a.get("checked")==true and a.get("spot")==false and a.get("secret734")=="none"
		if a.get("tags")!=true or a.get("roster")!=true or a.get("day")!=3 or (a.get("secret734")!="released" and not failed_wax) or a.get("letter")!=true or a.get("letterFrom")!="snow" or a.get("letterUse")!="public" or not _eq(a["fates"],{"ANT_01":"regent" if negative else "challenged","ANT_02":"retained" if negative else "disgraced","ANT_03":"fled","ANT_04":"fallen_734","ANT_05":"witnessed"}):return "Unsupported colossus provenance"
	else:
		# Exact genuine reversed-context road / consent4 throne route only.
		var args:Dictionary=LATE_ARGS.duplicate(true)
		args.merge({"colossus":true,"cassius":true,"acceptedCause":true,"leftFateOpen":true,"sheAgrees":true},true)
		if not reversed or negative or a.get("part")!=4 or a.get("id")!="choice" or a.get("stress")!=5 or not _eq(a.get("allies"),["ally_lantern","ally_ward","cavalry"]) or not _eq(a.get("rewards"),[4,8]) or not _eq(a.get("args"),args) or not _eq(a["cargo"],{"bag":{},"heard":{},"guard":1,"tick":43}):return "Unsupported throne profile"
		if not s.get("VenusState") is Dictionary or s["VenusState"].get("venus_consent")!=4 or a.get("tags")!=true or a.get("roster")!=true or a.get("day")!=3 or a.get("secret734")!="released" or a.get("letter")!=true or a.get("letterFrom")!="snow" or a.get("letterUse")!="public" or not _eq(a["fates"],{"ANT_01":"challenged","ANT_02":"disgraced","ANT_03":"fled","ANT_04":"fallen_734","ANT_05":"witnessed","ANT_06":"confessed"}):return "Unsupported throne provenance"
	return ""

func _new_fight(state:Dictionary,n:int,next:String)->Dictionary:
	var a:Dictionary=state["arc"]
	var boss:Dictionary=data["bosses"][n-1]
	var life:int=int(state["maxhp"])+32+4*(n-1)-mini(10,int(a["stress"]))
	# The validated profile has empty cargo, no ward/hurt, no earlier
	# opening energy reward, no militia or crisis, default difficulty.
	return {"n":n,"next":next,"life":life,"full":life,"turn":1,"energy":2,"meds":2,"will":0,"shield":30 if n==8 and a.get("tags")==true else 0,"runes":3 if n==8 else 0,"warmth":n==9 and state["VenusState"]["venus_consent"]>=4,"log":"","healthRatio":1,"poiseRatio":1,"hp":int(boss["hp"]),"poise":int(boss["poise"][0]),"max":int(boss["hp"]),"cap":int(boss["poise"][0]),"easy":false}

func entry_status(state:Dictionary,n:int,next:String)->Dictionary:
	var issue:=_profile(state,n)
	if issue.is_empty() and (state["arc"].has("fight") or next!=("wax" if n==4 else "cassius" if n==8 else "choice")):
		issue="Invalid source encounter entry or next scene"
	return {"ok":issue.is_empty(),"supported":issue.is_empty(),"reason":issue,"error":issue,"rngCalls":0}

func start(state:Dictionary,n:int,next:String)->Dictionary:
	var gate:=entry_status(state,n,next)
	if not gate["ok"]:return _reject(gate["reason"])
	var x:Dictionary=_normalize(state)
	x["arc"]["note"]=""
	x["arc"]["fight"]=_new_fight(x,n,next)
	return _result(x)

func _forecast(b:Dictionary)->Dictionary:
	if b["n"]==9:
		var low:bool=b["hp"]<=b["max"]/2.0
		return {"name":"無名抹除 · 每回合須破勢 4" if low else "平等收割 · 穿透格擋","hit":32 if low else 13,"effect":"erase" if low else "true"}
	if b["n"]==4:return {"name":"銀槍 · 禁療與剝籍" if b.get("line",0) else "唱詩 · 除籍恐懼","hit":13 if b.get("line",0) else 12,"effect":"mark" if b.get("line",0) else "fear"}
	return {"name":"本名鐵網 · 拘束與回盾" if int(b["turn"])%3==0 else "萬魂捶擊","hit":15 if int(b["turn"])%3==0 else 13,"effect":"net" if int(b["turn"])%3==0 else null}

func _command_available(b:Dictionary,k:String)->bool:
	match k:
		"rune":return b["runes"]>0
		"cut":return b.get("status")!="push" and b.get("sealed")!="cut"
		"art":return b["energy"]>=2 and b.get("sealed")!="art"
		"guard":return true
		"burst":return b["will"]>=100
		"heal":return b["meds"]>0 and not _truth(b.get("mark")) and b["life"]<b["full"]
	return false

func _mechanical_turn(state:Dictionary,k:String)->Dictionary:
	# Independent actual source arithmetic on a copy. Scope guard
	# guarantees no optional field item, helper, fear/status, RNG or
	# scaling path can silently run; any source action outside verified
	# command subset stays refused.
	var x:Dictionary=_normalize(state)
	var a:Dictionary=x["arc"];var b:Dictionary=a["fight"]
	var n:int=b["n"];var turn:int=b["turn"]
	if not _command_available(b,k) or not k in ["rune","art","guard","burst"]:return _reject("Unproved command or unavailable resource")
	var intent:=_forecast(b)
	var art:bool=k=="art";var guard:bool=k=="guard";var burst:bool=k=="burst"
	var bonus:String=""
	if n==9 and b["warmth"] and not b.get("hearthLit",false):
		b["hearthLit"]=true;b["fear"]=0;bonus+="維納斯攏起灶火，恐懼散了。"
	var damage:int=0;var force:int=0;var energy:int=0
	match k:
		"rune":
			if n!=8:return _reject("Runes exist only in verified colossus")
			force=4;b["runes"]-=1
			# Actual field caster (no Mage / Philo). No energy restored.
			bonus="你撐住鐵網，法師唸完了古誓，一座符柱沿刻痕裂開。"
		"art":damage=23;force=8 if n==8 else 5;energy=-2
		"guard":damage=4;force=2;energy=3
		"burst":damage=42;force=12
	b.erase("healthRatio");b.erase("poiseRatio")
	b["status"]=null;b["sealed"]=null
	if damage>0:
		var max_attr:int=0
		for stat in x["attr"].values():max_attr=maxi(max_attr,int(stat))
		damage+=floori((max_attr-10)/2.0)
	if b.get("exposed",0)>0:
		force+=1;damage=ceili(damage*1.25);b["exposed"]-=1
	if art and n==8:b["exposed"]=2
	var broke:bool=force>=b["poise"]
	if broke:
		b["poise"]=b["cap"]
		if n==4 and not b.get("line",0):b["line"]=1
		damage=ceili(damage*1.5);energy+=1
	else:b["poise"]-=force
	if b["warmth"] and damage and not guard:
		damage*=2;b["warmth"]=false;bonus+="灶火餘溫，這一擊暴擊。"
	if (n==4 and not b.get("line",0)) or b["runes"]>0:damage=0
	var block:int=mini(damage,b["shield"])
	b["shield"]-=block;damage-=block
	b["hp"]=maxi(0,int(b["hp"])-damage)
	a["note"]=""
	if b["hp"]==0:
		if n==8:a["args"]["colossus"]=true
		if n==9:a["args"]["throne"]=true
		a["rewards"].append(n);a["id"]=b["next"];a.erase("fight")
		a["note"]="擊破，取得"+str(data["spoils"][n-1])+"。"+bonus
		a["journal"].append(str(data["bosses"][n-1]["name"])+"　"+a["note"])
		return _result(x)
	var stopped:bool=force>=4 if intent["effect"]=="erase" else broke
	if intent["effect"]=="erase":bonus+="無名抹除 · 本回合破勢 "+str(force)+"／4。"
	var hit:int=0 if stopped else int(intent["hit"])
	if hit>0 and intent["effect"]!="true":
		hit=maxi(1,hit)
		if guard:hit=ceili(hit*0.2)
	# All proven effects are interrupted or guarded, or have no effect.
	# Never execute an unproved status draw or defeat/retry.
	if not stopped and not guard and intent["effect"]!=null:
		if n==9 and intent["effect"]=="true":b["status"]="true"
		else:return _reject("Unproved hostile effect/status/RNG path")
	b["life"]=maxi(0,int(b["life"])-hit)
	if b["life"]<=0:return _reject("Unproved lethal/retry path")
	b["energy"]=clampi(int(b["energy"])+energy,0,6)
	b["will"]=mini(100,0 if burst else int(b["will"])+23)
	b["log"]=bonus+("截斷意圖。" if stopped else "")+"造成 "+str(damage)+" 傷害"+("，削盾 "+str(block) if block else "")+"，承受 "+str(hit)+"。"
	b["turn"]=turn+1
	return _result(x)

func _battle_reason(s:Dictionary)->String:
	if not s.get("arc") is Dictionary or not s["arc"].get("fight") is Dictionary:return "Missing live encounter"
	var b:Dictionary=s["arc"]["fight"]
	var n:Variant=b.get("n")
	if n not in [4,8,9]:return "Other encounter not implemented"
	var why:=_profile(s,int(n))
	if why!="":return why
	var turn:Variant=_normalize(b.get("turn"))
	if not turn is int or turn<1 or turn>PATHS[int(n)].size():return "Unproved or stale turn"
	# Recompute exact battle state from the live route profile and the
	# allowed audited command prefix. No stored expected HP/fixture state.
	var x:Dictionary=_normalize(s)
	x["arc"]["fight"]=_new_fight(x,int(n),"wax" if n==4 else "cassius" if n==8 else "choice")
	for i in range(turn-1):
		var step:=_mechanical_turn(x,PATHS[int(n)][i])
		if not step.get("ok",false):return "Cannot re-establish source turn prefix"
		x=step["state"]
	if not x["arc"].has("fight") or not _eq(x["arc"]["fight"],b) or s["arc"].get("note")!="":return "Encounter state is not a proven source turn"
	return ""

func _option(b:Dictionary,key:String,label:String,hint:String)->Dictionary:
	var supported:bool=PATHS[int(b["n"])][int(b["turn"])-1]==key
	return {"selector":{"kind":"encounter-key","key":key,"encounterId":int(b["n"]),"turn":int(b["turn"])},"label":label,"hint":hint,"warning":"","available":true,"supported":supported,"reason":"" if supported else "Source option visible; route variant not yet proved natively"}

func view(state:Dictionary)->Dictionary:
	var issue:=_battle_reason(state)
	if issue!="":return _reject(issue)
	var b:Dictionary=state["arc"]["fight"];var n:int=int(b["n"]);var intent:=_forecast(b)
	var opts:Array=[]
	if _command_available(b,"rune"):opts.append(_option(b,"rune","掩護受傷的法師，請他解開古誓","拆除 1 柱 · 破勢 4 · 掩護占用本回合，招式不回復資源"))
	if _command_available(b,"cut"):opts.append(_option(b,"cut","試探斬擊","破勢 2 · 回復 2 資源"))
	if _command_available(b,"art"):opts.append(_option(b,"art","反詠" if n==4 else "斷潮槳與引魂燈" if n==8 else "回岸","消耗 2 資源 · 破勢 "+("8" if n==8 else "5")))
	opts.append(_option(b,"guard","重盾格擋","回復 3 資源 · 破勢 2 · 減傷八成"))
	if _command_available(b,"burst"):opts.append(_option(b,"burst","奧義　·　逆潮","耗盡奧義 · 破勢 12"))
	if _command_available(b,"heal"):opts.append(_option(b,"heal","包紮傷口　× "+str(int(b["meds"])),"恢復 32 生命 · 回復 1 資源"))
	var tip:String=("前排銀槍會在傷口上留下禁療的印。" if b.get("line",0) else "先破後排唱詩班的詠唱，再攻前排。") if n==4 else "先用解咒拆去三座古誓柱，再打碎護盾。"
	var text:String=(str(b["log"])+"\n" if not str(b["log"]).is_empty() else "")+tip
	if n==9:tip="無名抹除時，回岸或奧義能把她帶回來。"
	text=(str(b["log"])+"\n" if not str(b["log"]).is_empty() else "")+tip
	if b["runes"]>0:text+="\n柱後的法師舉起受傷的手。「替我擋住它。我還能念。」"
	if n==9 and b["warmth"]:text+="\n維納斯 · 灶火餘溫　驅散恐懼，下一次親自出手必定暴擊。"
	return {"ok":true,"error":"","scene":{"node":state["arc"]["id"],"title":data["bosses"][n-1]["name"],"speaker":"第 "+str(int(b["turn"]))+" 回合　·　"+intent["name"]+"　"+str(intent["hit"])+" 傷害","text":text,"note":state["arc"]["note"],"face":111 if n==4 else 113 if n==8 else 108,"art":"trial" if n==4 else "weir","actorIds":[],"options":opts}}

func apply(state:Dictionary,selector:Dictionary,_rng:Callable=Callable())->Dictionary:
	var issue:=_battle_reason(state)
	if issue!="":return _reject(issue)
	var b:Dictionary=state["arc"]["fight"]
	if selector.size()!=4 or selector.get("kind")!="encounter-key" or selector.get("encounterId")!=b["n"] or selector.get("turn")!=b["turn"] or selector.get("key")!=PATHS[int(b["n"])][int(b["turn"])-1]:return _reject("Stale, forged or unproved encounter selector")
	return _mechanical_turn(state,selector["key"])
