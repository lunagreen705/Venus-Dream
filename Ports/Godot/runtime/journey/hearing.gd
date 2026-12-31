extends RefCounted
## P2a hearing-only reducer. Native host must supply verified journey state and
## complete shared world / companion / ledger sync before publishing a result.
## No fixture data, no author override interpretation and no breakout combat.
var book: Dictionary
var journey: Dictionary
var writing: Dictionary
var rules: Dictionary

func _init(snapshot: Dictionary) -> void:
	book=snapshot
	var c:Variant=book.get("content")
	journey=c["journey"] if c is Dictionary and c.get("journey") is Dictionary else {}
	writing=c["journeyWriting"] if c is Dictionary and c.get("journeyWriting") is Dictionary else {}
	rules=journey["hearing"] if journey.get("hearing") is Dictionary else {}

func _reject(reason:String)->Dictionary:
	return {"ok":false,"error":reason,"not_supported":true,"rngCalls":0}

func _integer(v:Variant)->bool:
	return (v is int or v is float) and is_finite(float(v)) and float(int(v))==float(v)

func _truth(v:Variant)->bool:
	if v==null:return false
	if v is bool:return v
	if v is int or v is float:return v!=0
	if v is String:return not v.is_empty()
	return v is Dictionary or v is Array

func _present(s:Dictionary,k:String)->bool:
	return not _truth(s["life"]["left"].get(k)) and s["web"]["visits"].get(k)!=-1 and not (k=="lucien" and (_truth(s["flags"].get("lucienBreak")) or _truth(s["flags"].get("prayerGiven"))))

func _source_ok()->bool:
	# Versioned portable data contract. A changed rule family must be reviewed,
	# rather than silently evaluated as if it were the pinned v3.7.5 hearing.
	if book.get("format")!="venus-dream" or book.get("schemaVersion")!=1 or book.get("version")!="3.7.5":return false
	if not book.get("project") is Dictionary:return false
	if book["project"].has("journeyPatches"):return false
	if not journey.get("exhibits") is Array or journey["exhibits"].size()!=6:return false
	if not journey.get("trials") is Array or journey["trials"].size()!=3:return false
	if not writing.get("evidence") is Array or writing["evidence"].size()!=6:return false
	if not writing.get("rounds") is Array or writing["rounds"].size()!=3:return false
	if not writing.get("board") is Array or writing["board"].size()!=3:return false
	if rules.get("initial")!=-4 or rules.get("threshold")!=4 or rules.get("limit")!=3:return false
	if not rules.get("sources") is Dictionary or not rules.get("result") is Dictionary:return false
	for word in ["withoutPhilo","joint","mismatch","partial","blank"]:
		if not rules.get(word) is String:return false
	if not journey.get("continuity") is Dictionary or not journey["continuity"].get("trial") is Dictionary:return false
	for word in ["names","noWitness","candle","copies"]:
		if not journey["continuity"]["trial"].get(word) is String:return false
	for i in range(6):
		if not journey["exhibits"][i] is String or not writing["evidence"][i] is String:return false
	for i in range(3):
		var row:Variant=journey["trials"][i]
		if not row is Array or row.size()!=6:return false
		if not row[0] is String or not row[1] is String or not row[4] is String or not _integer(row[5]):return false
		if not row[2] is Array or row[2].size()!=2 or row[2][0]!=2*i or row[2][1]!=2*i+1 or row[3]!=[3,3,4][i]:return false
		var entry:Variant=writing["board"][i]
		if not entry is Dictionary or not writing["rounds"][i] is String:return false
		for k in ["name","term","ask"]:
			if not entry.get(k) is String:return false
	return true

func _clean_pair(pair:Variant,held:Array)->bool:
	if not pair is Array or pair.size()>2:return false
	var used:Array=[]
	for index in pair:
		if not _integer(index) or index<0 or index>=held.size() or not held[int(index)] or used.has(int(index)):return false
		used.append(int(index))
	return true

func _ruling(round_index:int,pair:Array)->Dictionary:
	var row:Array=journey["trials"][round_index]
	var accepted:bool=pair.size()==2 and pair.has(int(row[2][0])) and pair.has(int(row[2][1]))
	var result:String=("accepted" if accepted else "mismatch") if pair.size()==2 else ("partial" if pair.size()==1 else "blank")
	return {"round":round_index,"pair":pair.duplicate(),"result":result,"delta":int(row[3]) if accepted else 0}

func _valid(s:Dictionary)->String:
	if not _source_ok():return "Unsupported hearing snapshot or author overrides"
	if s.get("node")!="journey" or not s.get("arc") is Dictionary:return "Hearing requires journey state"
	var a:Dictionary=s["arc"]
	if a.get("part")!=3 or a.get("id")!="trial" or _truth(a.get("fight")) or _truth(a.get("final")) or _truth(a.get("sample")):return "Only live trial scenes are supported; preview, combat, breakout and other scenes require host"
	for key in ["flags","life","web","Knowledge","WorldState","PartyAndCast"]:
		if not s.get(key) is Dictionary:return "Missing state container: "+key
	if not s["life"].get("left") is Dictionary or not s["web"].get("visits") is Dictionary or not s["WorldState"].get("journey") is Dictionary:return "Missing shared world state"
	if not a.get("cargo") is Dictionary or not a["cargo"].get("bag") is Dictionary or _truth(a["cargo"].get("page")):return "Missing cargo state or unsupported optional page"
	if not a.get("exhibits") is Array or a["exhibits"].size()!=6 or not a.get("proofSources") is Array or a["proofSources"].size()!=6:return "Missing hearing evidence"
	for i in range(6):
		if not a["exhibits"][i] is bool:return "Invalid evidence slot"
		var source:Variant=a["proofSources"][i]
		if a["exhibits"][i] and (not source is String or not rules["sources"].get(source) is String or source=="sample"):return "Unknown or sample evidence source"
		if not a["exhibits"][i] and source!=null:return "Unheld evidence cannot have provenance"
	if not _integer(a.get("round")) or a["round"]<0 or a["round"]>=journey["trials"].size() or not _integer(a.get("score")):return "Invalid hearing round or score"
	if not _clean_pair(a.get("pair"),a["exhibits"]):return "Invalid hearing draft"
	if not a.get("trialRecord") is Array or a["trialRecord"].size()!=int(a["round"]):return "Incomplete hearing history"
	var score:int=int(rules["initial"])
	for i in range(a["trialRecord"].size()):
		var r:Variant=a["trialRecord"][i]
		if not r is Dictionary or r.get("round")!=i or not _clean_pair(r.get("pair"),a["exhibits"]):return "Invalid hearing record"
		var expected:Dictionary=_ruling(i,r["pair"])
		if r.get("result")!=expected["result"] or r.get("delta")!=expected["delta"]:return "Hearing record differs from ruling"
		score+=expected["delta"]
	if score!=int(a["score"]) or _truth(a.get("flipped")):return "Invalid pre-verdict score"
	if not a.get("journal") is Array or not a.get("note") is String or not a.get("allies") is Array:return "Missing hearing journal or allies"
	if a.has("fates") and not a["fates"] is Dictionary:return "Invalid antagonist fates"
	return ""

func _stamp(a:Dictionary)->String:
	var parts:PackedStringArray=[]
	for k in a["pair"]:parts.append(str(int(k)))
	return str(int(a["round"]))+"-"+"-".join(parts)

func _journey_key(a:Dictionary)->String:
	return "p3.trial."+writing["rounds"][int(a["round"])]

func _selector(a:Dictionary,key:String)->Dictionary:
	return {"kind":"choice","choiceId":_journey_key(a)+"/"+key,"stamp375":_stamp(a)}

func _signed(n:int)->String:
	return ("+"+str(n)) if n>0 else str(n).replace("-","−")

func _outlook(a:Dictionary)->String:
	var theory:int=int(a["score"])
	var held:int=theory
	for i in range(int(a["round"]),journey["trials"].size()):
		var row:Array=journey["trials"][i]
		theory+=int(row[3])
		if a["exhibits"][int(row[2][0])] and a["exhibits"][int(row[2][1])]:held+=int(row[3])
	# The exact optimistic held score and answer pairs are deliberately private.
	return "餘下全數採信的理論最高 "+_signed(theory)+"。"+("以手中證物仍有翻盤機會。" if held>=rules["threshold"] else "以手中證物已無法翻盤；仍可留下證詞，繼續旅程。")

func _options(a:Dictionary)->Array:
	var options:Array=[]
	for k in range(6):
		if not a["exhibits"][k] or (a["pair"].size()>=2 and not a["pair"].has(k)):continue
		options.append({"selector":_selector(a,"proof_"+writing["evidence"][k]),"label":("撤回　" if a["pair"].has(k) else "")+journey["exhibits"][k],"hint":rules["sources"][a["proofSources"][k]],"warning":"","available":true,"supported":true,"reason":""})
	var submit:bool=a["pair"].size()==2
	var warning:String="" if submit else ("目前只選了一件。留白將放棄本輪，公信力不變。" if a["pair"].size()==1 else "留白將放棄本輪，公信力不變。")
	options.append({"selector":_selector(a,"submit" if submit else "pass"),"label":"拍出這兩件鐵證" if submit else "留白，讓錄事翻頁","hint":"" if submit else "此輪不再補證","warning":warning,"available":true,"supported":true,"reason":""})
	return options

func view(s:Dictionary)->Dictionary:
	var reason:String=_valid(s)
	if reason!="":return _reject(reason)
	var a:Dictionary=s["arc"]
	var r:int=int(a["round"])
	var row:Array=journey["trials"][r]
	var labels:PackedStringArray=[]
	for i in a["pair"]:labels.append(journey["exhibits"][int(i)])
	var slots:Array=[]
	for k in range(6):
		if not a["exhibits"][k]:
			slots.append({"held":false,"label":"未收錄的證物"})
		else:
			slots.append({"held":true,"id":writing["evidence"][k],"label":journey["exhibits"][k],"source":rules["sources"][a["proofSources"][k]],"selected":a["pair"].find(k)+1,"available":a["pair"].size()<2 or a["pair"].has(k)})
	var board:Dictionary=writing["board"][r]
	return {"ok":true,"error":"","scene":{"node":"trial","journeyKey":_journey_key(a),"title":"第"+str(r+1)+"輪　·　"+row[0],"speaker":"軍教聯合大審判","text":"左頁　「"+row[1]+"」\n\n右頁　"+(" ／ ".join(labels) if not labels.is_empty() else "選兩件證物相互印證。"),"note":a["note"],"face":int(row[5]),"art":"trial","actorIds":[],"options":_options(a),"hearing":{"round":r+1,"totalRounds":journey["trials"].size(),"score":int(a["score"]),"threshold":int(rules["threshold"]),"weight":int(row[3]),"name":board["name"],"charge":row[1],"ask":board["ask"],"term":board["term"],"outlook":_outlook(a),"slots":slots,"draft":Array(labels),"heldCount":a["exhibits"].count(true),"inkstone":_truth(a["cargo"]["bag"].get("inkstone"))}}}

func _proof_projection(x:Dictionary)->void:
	var a:Dictionary=x["arc"]
	var knowledge:Dictionary=x["Knowledge"]
	knowledge["trial_sources"]=a["proofSources"].duplicate(true)
	knowledge["trial_record"]=a["trialRecord"].duplicate(true)
	var proof_links:Array=[]
	for r in a["trialRecord"]:
		if r["result"]!="accepted":continue
		var proofs:Array=[]
		for index in r["pair"]:proofs.append(writing["evidence"][int(index)])
		proof_links.append({"id":writing["rounds"][int(r["round"])],"proofs":proofs,"delta":int(journey["trials"][int(r["round"])][3])})
	knowledge["trial_links"]=proof_links
	var draft:Array=[]
	if a["id"]=="trial":
		for index in a["pair"]:draft.append(writing["evidence"][int(index)])
	knowledge["trial_draft"]=draft
	var names:Array=[]
	for k in range(6):
		if a["exhibits"][k]:names.append(journey["exhibits"][k])
	knowledge["trial_exhibits"]=names
	x["WorldState"]["journey"]["public_trust"]=a["score"]
	x["PartyAndCast"]["antagonists"]=a.get("fates",{}).duplicate(true)

func apply(s:Dictionary,selector:Dictionary,_rng:Callable=Callable())->Dictionary:
	var reason:String=_valid(s)
	if reason!="":return _reject(reason)
	# Actual emitted selector (including ordered draft stamp) only. No arbitrary
	# proof indexes, answer-check command, synthetic clear or future combat.
	var opt:Dictionary={}
	for item in _options(s["arc"]):
		if item["selector"]==selector:opt=item;break
	if opt.is_empty():return _reject("Stale, unavailable or unsupported hearing selector")
	var x:Dictionary=s.duplicate(true)
	var a:Dictionary=x["arc"]
	var key:String=selector["choiceId"].split("/")[-1]
	if key.begins_with("proof_"):
		var index:int=writing["evidence"].find(key.trim_prefix("proof_"))
		if a["pair"].has(index):a["pair"].erase(index)
		else:a["pair"].append(index)
	else:
		var round_index:int=int(a["round"])
		var row:Array=journey["trials"][round_index]
		var record:Dictionary=_ruling(round_index,a["pair"])
		var win:bool=record["result"]=="accepted"
		a["score"]+=record["delta"]
		a["trialRecord"].append(record)
		var t:Dictionary=journey["continuity"]["trial"]
		var line:String=rules["withoutPhilo"] if round_index==1 and not _present(x,"philo") else row[4]
		if round_index==0:
			if not _present(x,"lucien"):line=t["noWitness"]
			elif _truth(x["flags"].get("Lucien_ForeheadTestimony")):line=t["names"]+line
			if win and _present(x,"lorin"):
				if not a["allies"].has("ally_lantern"):a["allies"].append("ally_lantern")
				line+="\n\n"+t["candle"]
		a["note"]=("公信力 +"+str(record["delta"])+"。"+line) if win else rules[record["result"]]
		if win and round_index==2 and a["trialRecord"][0]["result"]=="accepted":
			a["note"]+="\n\n"+(rules["joint"] if _present(x,"lucien") else t["copies"])
		a["journal"].append(row[0]+"　"+a["note"])
		a["pair"]=[]
		a["round"]+=1
		if a["round"]==journey["trials"].size():
			a["id"]="breakout"
			a["flipped"]=a["score"]>=rules["threshold"]
			if not a.has("fates"):a["fates"]={}
			a["fates"]["ANT_01"]="challenged" if a["flipped"] else "regent"
			a["fates"]["ANT_02"]="disgraced" if a["flipped"] else "retained"
		a["journal"].append(opt["label"])
	_proof_projection(x)
	# Only local hearing + proof record projection. Never call a partial result
	# global state parity; host must perform shared syncArc/journal337 hooks.
	return {"ok":true,"state":x,"error":"","rngCalls":0,"requiresWorldSync":true,"scope":"hearing-only"}
