extends "res://runtime/chapter1/events_temple_revisit.gd"
## Verified peaceful first-chapter closure: actual signed truce + retained
## original prayer -> hold departure -> symbol -> leave bell -> report ->
## explicit Penny skip or matched report -> original ordinary endings.
## No roll, combat, alternate side path or authored finale is executed here.
const Economy=preload("res://runtime/chapter1/economy.gd")
var _trade_scope_enabled:bool=false
var _trade_economy:RefCounted
var _trade_anchor_required:bool=false
var _trade_anchor:Dictionary={}

func _init(snapshot:Dictionary,state_core:RefCounted,city_adapter:RefCounted=null,allow_proven_bread_trade:bool=false,require_live_trade_anchor:bool=false)->void:
	super(snapshot,state_core,city_adapter)
	_trade_scope_enabled=allow_proven_bread_trade
	_trade_anchor_required=require_live_trade_anchor
	_trade_economy=Economy.new(snapshot)

const EXIT_NODES=["depart","road","altar","symbol","bargain","resolve","return","pennyDesk","after","lastDream","end"]
const EXIT_FLAGS=["departure","prayed","recognized","sawAltar","pilgrims","spared","bellLeft","chapel","sealed","matched","pennyOffered","pennySkipped","endSeat","endPilgrim","endAwake","endGaze","inviteAnswer350","seen_warmBowl","seen_lastGrain","seen_snowDoor","seen_petition","Encounter_siege_Negotiated","Encounter_bellkeeper_Negotiated"]
const EXIT_CHOICES=["depart.01","depart.02","road.01","road.04","altar.06","symbol.01","symbol.02","bargain.01","resolve.01","resolve.02","resolve.03","resolve.04","return.02","return.party7","pennyDesk.02","after.01","lastDream.01","lastDream.02","lastDream.03","lastDream.04"]

# New signed witness path is proved only through these exact source
# commands. Retained-prayer closure continues to use prior coverage.
const SIGNED_EXIT={"depart":["depart.01","depart.02"],"road":["road.01"],"altar":["altar.06"],"symbol":["symbol.01"],"bargain":["bargain.01"],"resolve":["resolve.01"],"return":["return.02"],"pennyDesk":["pennyDesk.02"],"after":["after.01"],"lastDream":["lastDream.02"],"end":[]}
func _signed_exit_option(s:Dictionary,id:Variant)->bool:
	return s.get("web",{}).get("visits",{}).get("elin")!=1 or id in SIGNED_EXIT.get(s.get("node"),[])

func _own_value(obj:Variant,k:Variant)->Variant:
	if obj is Array and k is String and k=="length":return obj.size()
	return super._own_value(obj,k)

func _eval(v:Variant,frame:Dictionary)->Variant:
	if v is Array:
		var out:Array=[]
		for row in v:
			if row is Dictionary and row.size()==1 and row.has("$spread"):
				var values:Variant=_eval(row["$spread"],frame)
				if not values is Array:last_error="Unverified source array spread";return _missing
				out.append_array(values)
			else:out.append(_eval(row,frame))
		return out
	if v is Dictionary and v.size()==1:
		if v.has("$context"):
			var key:String=v["$context"]
			if key.begins_with("licensed."):
				var id=key.trim_prefix("licensed.")
				return _truth(frame["web"]["posts"].get(id)) and int(frame["web"]["renown"].get(id,0))>=0
			match key:
				"situations":return content["world"]["situations"]
				"witness":
					for id in frame["web"]["cases"]:
						if int(frame["web"]["locals"].get(id,0))>=2:return true
					return false
				"final":return _truth(frame["quill"].get("final"))
		if v.get("$op") is Array and v["$op"].size()==3 and v["$op"][0]=="-":
			var a:Variant=_eval(v["$op"][1],frame)
			var b:Variant=_eval(v["$op"][2],frame)
			if (a is int or a is float) and (b is int or b is float):return int(a-b) if int(a-b)==a-b else a-b
	return super._eval(v,frame)

func _valid(s:Dictionary)->bool:
	# The shared early validator explicitly excludes departure/end; check its
	# structural contract on a cloned frame, retaining real state for all rules.
	if not s.get("flags") is Dictionary:return false
	var frame:Dictionary=s.duplicate(true)
	frame["flags"].erase("departure");frame["ending"]=null
	if not super._valid(frame):return false
	for patch in book["project"]["patches"]:
		if patch.get("id") in EXIT_NODES:
			last_error="Authored exit patch requires its own verified adapter"
			return false
	return true

func _allowed_flags()->Array:
	var list:Array=super._allowed_flags()
	for key in EXIT_FLAGS:
		if not list.has(key):list.append(key)
	return list

func _capability(s:Dictionary)->String:
	return _exit_capability(s,false)

func _exit_capability(s:Dictionary,allow_pending_trade:bool)->String:
	for key in s["flags"]:
		if not _allowed_flags().has(key):return "Other event flags require a separate exit adapter"
	if s["actions"]!=4 or not s["node"] in EXIT_NODES+["hub"]:return "Only the verified action-four held departure is executable"
	var signed:bool=s["web"]["visits"]=={"elin":1} and _truth(s["flags"].get("Elinor_Signed")) and _truth(s["flags"].get("sawBlankRoll350"))
	if not _truth(s["flags"].get("truce")) or not _truth(s["flags"].get("elinMet")) or (not signed and not _truth(s["flags"].get("Lucien_ForeheadTestimony"))) or not _has_prayer(s):return "Verified signed truce and original prayer required"
	if (s["web"]["visits"]!={"lucien":1} and not signed) or not s["web"]["posts"].is_empty() or not s["web"]["cases"].is_empty():return "Other local visits and missions not verified"
	if s["life"]["team"]!=[] or not s["life"].get("left") is Dictionary or not s["life"]["left"].is_empty():return "Companion departure other than solo not verified"
	if s["life"].get("work")!={"cache":true,"handoff":true,"dressing":true,"tip":true}:return "Other watch or companion-work history not verified"
	if not s["WorldState"].get("encounters") is Dictionary:return "Missing encounter ledger"
	if not s["canon336"].get("witness") is Dictionary or not s["canon336"].get("companionsLost") is Dictionary:return "Missing original witness ledger"
	if not s["Knowledge"].get("tiers") is Dictionary or not s["Knowledge"].get("cards") is Array or not s["Knowledge"].get("flags") is Array:return "Missing knowledge ledger"
	for key in ["cards","flags"]:
		for id in s["Knowledge"][key]:
			if not id is String:return "Invalid knowledge identity"
	if not s["PartyAndCast"].get("companions") is Dictionary:return "Missing companion ledger"
	for id in ["ELN","PHL","LUC"]:
		if not s["PartyAndCast"]["companions"].get(id) is Dictionary:return "Missing companion ledger entry"
	if not s.get("VenusState") is Dictionary or not s["path"].get("record") is Array:return "Missing derived ledger or XP record"
	if not s["canon336"]["witness"].get("original",false) or (not signed and (not s["Knowledge"].get("private_prayer_kept",false) or s["canon336"]["witness"].get("prayer")!=1)) or (signed and (s["Knowledge"].get("private_prayer_kept",false) or s["canon336"]["witness"].get("prayer")!=0 or not s["canon336"]["witness"].get("signed",false))):return "Original custody ledger inconsistent"
	if not s["WorldState"].get("shortUsed") is Array or not s["WorldState"]["shortUsed"].is_empty():return "Other short actions not verified"
	if not s["path"].get("fights") is Array or not s["path"]["fights"].is_empty() or s["path"].get("track")!=null:return "Other combat/specialization not verified"
	var trade_count:int=_trade_prefix(s,allow_pending_trade)
	if trade_count<0:return "Other inventory or gold ledger changes not verified"
	# Each origin is independently reviewed. Never admit signed-witness
	# plus bread ledger merely because both separate domains exist.
	if signed and trade_count>0:return "Signed-witness departure plus market trade not verified"
	if not s["quill"].get("done") is Dictionary or not s["quill"]["done"].is_empty() or not s["quill"].get("tags") is Dictionary or not s["quill"]["tags"].is_empty() or _truth(s["quill"].get("final")):return "Authored event/ending not verified"
	var f:Dictionary=s["flags"];var n:String=s["node"]
	if _truth(f.get("philoMet")) or _truth(f.get("copy")) or _truth(f.get("prayerGiven")) or _truth(f.get("pennyCase")) or _truth(f.get("pact")):return "Other event branches not verified"
	var encounters:Dictionary=s["WorldState"]["encounters"]
	if n in ["hub","depart"]:
		if not encounters.is_empty() or s["pack"]["book"].size()!=trade_count:return "Premature encounter or reward"
		if _truth(f.get("departure")) or s["path"]["xp"]!=8 or s.get("ending")!=null:return "Invalid pre-departure state"
	else:
		if f.get("departure")!="hold":return "Departure was not held by actual truce"
		if n in ["road","altar","symbol"]:
			if s["path"]["xp"]!=8 or encounters!={"siege":"negotiated"} or not _truth(f.get("Encounter_siege_Negotiated")):return "Invalid approach encounters or XP"
		else:
			if s["path"]["xp"]!=10 or encounters!={"siege":"negotiated","bellkeeper":"negotiated"} or not _truth(f.get("Encounter_bellkeeper_Negotiated")):return "Invalid peaceful settlement encounters or XP"
		if n in ["symbol","bargain","resolve","return","pennyDesk","after","lastDream","end"] and (not _truth(f.get("recognized")) or not _truth(f.get("sawAltar"))):return "Actual prayer recognition and altar visit required"
		if n in ["bargain","resolve","return","pennyDesk","after","lastDream","end"] and not _truth(f.get("pilgrims")):return "Actual symbol conversation required"
		if n in ["resolve","return","pennyDesk","after","lastDream","end"] and (not _truth(f.get("spared")) or not _truth(f.get("bellLeft"))):return "Actual peaceful bell choice required"
		if n in ["return","pennyDesk","after","lastDream","end"] and not _truth(f.get("chapel")):return "Actual chapel resolution required"
		if n in ["pennyDesk","after","lastDream","end"]:
			if not _truth(f.get("sealed")) or s["pack"]["book"].size()!=trade_count+1 or not s["pack"]["book"].back() is Dictionary or int(s["pack"]["book"].back().get("delta",0))!=12:return "Actual settled report ledger required"
			if n=="pennyDesk" and not _truth(f.get("pennyOffered")):return "Original side request not offered"
			if n!="pennyDesk" and not (_truth(f.get("matched")) or _truth(f.get("pennySkipped"))):return "Original report/side request not resolved"
		elif s["pack"]["book"].size()!=trade_count:return "Premature reward ledger"
	if n=="end" and not content["systems"]["endings337"].has(s.get("ending")):return "Invalid source ending"
	if n!="end" and s.get("ending")!=null:return "Premature ending"
	if city==null or not city.has_method("district_options") or not city.has_method("event_changes"):return "Verified city adapter required"
	return ""

## Optional verified bread-only trade bridge. Reconstruct only the actual
## source ledger using the same native Economy reducer from a cloned initial
## hub, then compare the current immutable real pack/ledger. No fixture state
## or price constants. Other gear, other stores, repeated or unsupported
## sequences remain rejected, as does any unverified G2 provenance.
func _trade_prefix(s:Dictionary,allow_pending:bool=false)->int:
	var p:Variant=s.get("pack")
	if not p is Dictionary or not p.get("book") is Array:return -1
	for k in ["bag","worn","bought","sold"]:
		if not p.get(k) is Dictionary:return -1
	var reported:bool=s["node"] in ["pennyDesk","after","lastDream","end"]
	var count:int=p["book"].size()-int(reported)
	if count<0:return -1
	if count==0:
		for k in ["bag","worn","bought","sold"]:
			if not p[k].is_empty():return -1
		return 0
	if not _trade_scope_enabled or count>3 or city==null or _trade_economy==null or not _trade_economy.ready():return -1
	if not p["worn"].is_empty() or not p["sold"].is_empty() or p["bag"].keys().any(func(x):return x!="bread") or p.get("costs",{})!={} or p.get("dailyProfit",{})!={}:return -1
	if s["actions"]!=4 or not p.get("opening") is int or p["opening"]!=content["systems"]["initial"]["gold"]:return -1
	var probe:Dictionary=s.duplicate(true)
	probe["node"]="hub";probe["place"]="guild";probe["ending"]=null
	probe["flags"].erase("departure")
	# Original return report raises Guild renown by one, after the
	# already recorded market trade. Reconstruct the earlier price rather
	# than repricing bought bread against the new reputation.
	if reported:
		var renown:Dictionary=probe["web"]["renown"]
		if not renown.get("guild") is int:return -1
		renown["guild"]-=1
	probe["gold"]=p["opening"];probe["pack"]={"bag":{},"worn":{},"sold":{},"bought":{},"book":[],"opening":p["opening"]}
	probe["ItemLedger"]["black_rye_bread"]={"owned":0,"consumed_in_combat":0,"shared_milo":false}
	var sequence:Array=[]
	for i in range(count):
		var record:Variant=p["book"][i]
		if not record is Dictionary or not record.get("delta") is int:return -1
		var op:String="buy" if record["delta"]<0 else "sell"
		if record["delta"]==0:return -1
		var before_value:int=probe["gold"]
		var result:Dictionary=_trade_economy.apply(probe,{"kind":"transact","op":op,"itemId":"bread"})
		if not result.get("ok",false) or result.get("rngCalls",-1)!=0:return -1
		probe=result["state"]
		if probe["pack"]["book"].back()!=record or probe["gold"]-before_value!=record["delta"]:return -1
		sequence.append(op)
	if sequence not in [["buy"],["buy","sell"],["buy","buy","sell"]] and not (allow_pending and s["node"]=="hub" and sequence==["buy","buy"]):return -1
	for k in ["bag","worn","sold","bought"]:
		if probe["pack"][k]!=p[k]:return -1
	for k in ["black_rye_bread","squid_ink","ginger_tea","daily_trade_bought","trade_profit"]:
		if probe["ItemLedger"].get(k)!=s["ItemLedger"].get(k):return -1
	if s["gold"]!=probe["gold"]+(12 if reported else 0):return -1
	return count

# Actual production anchor is replayed once from current source reducers;
# no fixture state and no injected player save. Reconstruct each proposed
# purchase/sale prefix by the same Economy reducer; compare the FULL state
# (including all source history and actor/ledger groups), not just flags.
func set_trade_anchor(s:Dictionary)->bool:
	if not _trade_scope_enabled or not _trade_anchor_required or not _trade_anchor.is_empty():return false
	if not _valid(s) or s.get("node")!="hub" or s.get("place")!="guild" or _trade_prefix(s)!=0 or not _capability(s).is_empty():return false
	if s["gold"]!=s["pack"]["opening"] or s["pack"]["opening"]!=content["systems"]["initial"]["gold"]:return false
	_trade_anchor=s.duplicate(true)
	return true

func _bread_selector(op:String)->Dictionary:return {"kind":"transact","op":op,"itemId":"bread"}

func _prefix_sequence(s:Dictionary)->Array:
	var result:Array=[]
	var count:int=_trade_prefix(s,true)
	if count<0:return result
	for i in range(count):
		result.append("buy" if s["pack"]["book"][i]["delta"]<0 else "sell")
	return result

func _anchor_matches(s:Dictionary,seq:Array)->bool:
	if _trade_anchor.is_empty():return false
	var probe:Dictionary=_trade_anchor.duplicate(true)
	for op in seq:
		var r:Dictionary=_trade_economy.apply(probe,_bread_selector(op))
		if not r.get("ok",false) or r.get("rngCalls",-1)!=0:return false
		probe=r["state"]
	return probe==s

func market_bridge_status(s:Dictionary)->Dictionary:
	var no:Dictionary={"ok":false,"reason":"只開放已驗收的留存祈禱與停戰後公會麵包交易。"}
	if not _trade_scope_enabled or not _trade_anchor_required or _trade_anchor.is_empty() or s.get("node")!="hub" or s.get("place")!="guild" or not _valid(s):return no
	if not _exit_capability(s,true).is_empty() or _trade_prefix(s,true)<0:return no
	var seq:Array=_prefix_sequence(s)
	if not _anchor_matches(s,seq):return no
	var offered:Array=[]
	if seq.is_empty() or seq==["buy"]:
		var result:Dictionary=_trade_economy.apply(s,_bread_selector("buy"))
		if result.get("ok",false) and result.get("rngCalls",-1)==0 and _trade_prefix(result["state"],true)>=0 and _anchor_matches(result["state"],seq+["buy"]):
			# Buying a second bread is only an intermediate, verified
			# prefix if source sale can ALWAYS complete it. No new spend,
			# forced exchange, or unverified irreversible branch.
			if seq.is_empty():offered.append(_bread_selector("buy"))
			else:
				var sale:Dictionary=_trade_economy.apply(result["state"],_bread_selector("sell"))
				if sale.get("ok",false) and sale.get("rngCalls",-1)==0 and _trade_prefix(sale["state"])==3 and _anchor_matches(sale["state"],seq+["buy","sell"]):offered.append(_bread_selector("buy"))
	if seq==["buy"] or seq==["buy","buy"]:
		var result:Dictionary=_trade_economy.apply(s,_bread_selector("sell"))
		if result.get("ok",false) and result.get("rngCalls",-1)==0 and _trade_prefix(result["state"])==seq.size()+1 and _anchor_matches(result["state"],seq+["sell"]):offered.append(_bread_selector("sell"))
	var pending:bool=seq==["buy","buy"]
	if pending and offered!=[_bread_selector("sell")]:return no
	var message:String="目前候選僅驗收停戰後公會麵包交易及一條原版後續旅程。交易後即使售回，其他原版路線仍暫不可執行；若想保留其他路線，請在交易前另存。"
	if pending:message+=" 目前買了兩份麵包。請先在公會售出一份，再走已驗收的離城路線。"
	elif seq==["buy"]:message+=" 若再買一份，須在公會售出一份才能走已驗收的後續旅程。"
	elif not seq.is_empty():message+=" 此交易組合已完成，可繼續已驗收的離城路線。"
	return {"ok":true,"reason":"","scope":"post_truce_bread","sequence":seq,"pending":pending,"permitted":offered,"guidance":message}

func _trade_exit_choice(s:Dictionary,id:Variant)->bool:
	if _trade_prefix(s)==0:return true
	if _trade_prefix(s)<0:return false
	# Exact source bread-to-Mortal departure scope. Other ordinary exit
	# variations remain visible when present but require separate parity.
	var allowed:Dictionary={"depart":["depart.01","depart.02"],"road":["road.01"],"altar":["altar.06"],"symbol":["symbol.01"],"bargain":["bargain.01"],"resolve":["resolve.01"],"return":["return.02"],"pennyDesk":["pennyDesk.02"],"after":["after.01"],"lastDream":["lastDream.02"]}
	return id in allowed.get(s["node"],[])

func _entry_choice(s:Dictionary,sel:Dictionary)->Dictionary:
	if s["node"]!="hub" or sel.get("choiceId")!="hub.03":return {}
	var result:Dictionary=city.district_options(s)
	if not result.get("ok",false):return {}
	for option in result["options"]:
		if option["selector"]==sel and option["available"] and option["to"]=="depart":
			return option["source"].duplicate(true)
	return {}

func entry_status(s:Dictionary,sel:Dictionary)->Dictionary:
	last_error=""
	if not _valid(s) or not _selector_valid(sel):return {"ok":false,"reason":last_error if not last_error.is_empty() else "Invalid departure selector"}
	if _trade_anchor_required and s.get("node")=="hub" and not s["pack"]["book"].is_empty():
		if s.get("place")!="guild":return {"ok":false,"reason":"此麵包交易組合僅驗收由公會離城；請先返回公會。"}
		var bridge:Dictionary=market_bridge_status(s)
		if not bridge.get("ok",false):return {"ok":false,"reason":bridge["reason"]}
		if bridge.get("pending",false):return {"ok":false,"reason":bridge["guidance"]}
	var issue:String=_capability(s)
	if not issue.is_empty():return {"ok":false,"reason":issue}
	var c:Dictionary=_entry_choice(s,sel)
	if c.is_empty() or not c.get("free",false) or c.has("time"):return {"ok":false,"reason":"Departure not currently offered"}
	return {"ok":true,"reason":""}

func _options_for(s:Dictionary,stage:Variant)->Array:
	var out:Array=[]
	for c in core.rows[s["node"]]["choices"]:
		if c.get("stage")!=stage:continue
		if c.has("when") and not _truth(_eval(c["when"],s)):continue
		if c.has("cond") and _eval(c["cond"],s)==false:continue
		var raw:Dictionary=_eval(c,s)
		if not raw.get("choiceId") is String or not raw.get("text") is String:
			last_error="Invalid source option";return []
		out.append(raw)
	return out

func _echoes(s:Dictionary)->Array:
	var list:Array=[]
	for memory in content["edition"]["mem"]:
		if memory["node"]!=s["node"] or not _truth(s["flags"].get(memory["key"])):continue
		if memory["key"]=="warmBowl" and s["web"]["bonds"]["lily"]["guard"]<2:continue
		if memory["key"] not in ["warmBowl","lastGrain","snowDoor","petition"]:
			last_error="Unverified exit memory";return []
		list.append(memory)
	return list

func _source_scene(s:Dictionary)->Dictionary:
	var n:String=s["node"];var f:Dictionary=s["flags"]
	if not n in EXIT_NODES or not core.rows.has(n):last_error="No exit source row";return {}
	var row:Dictionary=core.rows[n]
	var sc={"node":n,"title":_eval(row["title"],s),"speaker":_eval(row["speaker"],s),"text":_eval(row["text"],s),"actorIds":_eval(row["cast"],s),"art":_eval(row["art"],s),"raw":_options_for(s,null)}
	for variant in content["variants"]["scenes"].get(n,[]):
		if not _truth(_eval(variant["when"],s)):continue
		if variant.get("stage")!=null:
			last_error="Unverified exit staged variant";return {}
		for key in variant:
			if key not in ["when","before","after","set"]:
				last_error="Unverified exit variant "+key;return {}
		for key in variant.get("set",{}):sc["actorIds" if key=="cast" else key]=_eval(variant["set"][key],s)
		if variant.has("before"):sc["text"]=variant["before"]+sc["text"]
		if variant.has("after"):sc["text"]+=variant["after"]
	sc["raw"].append_array(_options_for(s,"color"))
	var color:Dictionary=content["dialogue"]["colorScene"]
	if n=="return" and s["web"]["visits"].get("elin",0)>0:sc["text"]+=color["return"]
	if n=="after":
		# In the verified retained-prayer branch no companion has withdrawn,
		# no local case or other negative visit exists. Apply exact night336.
		var lines:Array=[]
		if _truth(f.get("truce")):lines.append(content["dialogue"]["night336"]["truce"])
		if _truth(f.get("Loin_PrepaidDeath")):
			lines.append(content["dialogue"]["night336"]["Loin_PrepaidDeath"])
			lines.append(content["dialogue"]["night336"]["palmSeen"])
		if not lines.is_empty():sc["text"]="\n".join(lines)+"\n\n"+sc["text"]
		for id in s["web"]["visits"]:
			if id not in ["lucien","elin"]:continue
			var bond:Dictionary=s["web"]["bonds"][id]
			if s["web"]["visits"][id]==1 and bond["trust"]>=2 and bond["warm"]>=2 and bond["guard"]<3:
				var label:String="找"+content["actors"]["faces"][id][0]+"談談"+color["after_4"]
				sc["raw"].append({"text":label,"to":"lastDream","flags":{"confidant":id},"rel":{id:1}})
	if n=="lastDream":
		if s["web"]["bonds"]["lily"]["guard"]>=2:
			sc["text"]+=color["lastDream"]
			sc["raw"]=sc["raw"].filter(func(c):return c.get("ending")!="空座之邀")
		sc["text"]+=color["soldRain_2"]
	sc["raw"].append_array(_options_for(s,"party"))
	if n=="depart":sc["text"]+="\n"+content["dialogue"]["withParty"]["depart_2"]
	if n=="after" and _truth(f.get("matched")):sc["text"]=content["dialogue"]["withParty"]["after"]+sc["text"]
	sc["raw"].append_array(_options_for(s,"goods"))
	if n=="altar" and _trade_economy.qty(s,"bread")>0:
		var bread:Dictionary=_trade_economy._goods["bread"]
		sc["raw"].append({"text":content["dialogue"]["goodsScene"]["altar"],"to":"bargain","flags":{"breadGift":true},"spend":"bread","hint":"消耗 "+bread["name"]+" ×1"})
	if n=="depart":
		var goods_lines:Dictionary=content["dialogue"]["goodsScene"]
		var units:int=_trade_economy.units(s)
		sc["text"]+=goods_lines["depart"]+(goods_lines["depart_2"]+str(units)+goods_lines["depart_3"] if units>0 else goods_lines["depart_4"])
	sc["raw"].append_array(_options_for(s,"epilogue"))
	for memory in _echoes(s):sc["text"]+="\n\n"+memory["echo"]
	sc["raw"].append_array(_options_for(s,"interlude"))
	sc["raw"].append_array(_options_for(s,"siege"))
	# Original art uses a real site plate only when the base art has none.
	var site:Variant=book["presentation"]["album"]["location"].get(n)
	if site!=null and content["journey"]["backgrounds"].has(site) and not content["journey"]["backgrounds"].has(sc["art"]):sc["art"]=site
	return {} if not last_error.is_empty() else sc

func view(s:Dictionary)->Dictionary:
	last_error=""
	if not _valid(s):return _reject(last_error)
	var scene:Dictionary=_source_scene(s)
	if scene.is_empty():return _reject(last_error if not last_error.is_empty() else "No exit source scene")
	var issue:String=_capability(s)
	var options:Array=[]
	var seen:Dictionary={}
	for raw in scene["raw"]:
		var id:Variant=raw.get("choiceId")
		var sel:Dictionary={}
		if id is String:sel=_selector(raw)
		else:
			var to:String=raw["to"]
			var occurrence:int=seen.get(to,0);seen[to]=occurrence+1
			sel={"kind":"dynamic","key":null,"to":to,"occurrence":occurrence}
		var supported:bool=issue.is_empty() and id in EXIT_CHOICES and not raw.has("roll") and _signed_exit_option(s,id) and _trade_exit_choice(s,id)
		options.append({"selector":sel,"label":raw["text"],"available":true,"supported":supported, "reason":"" if supported else (issue if not issue.is_empty() else "Other original branch requires separately verified effects"),"to":raw["to"],"rolled":raw.has("roll")})
		if raw.get("spend")=="bread":options.back()["hint"]=raw.get("hint","")
	scene.erase("raw");scene["options"]=options
	return {"ok":true,"scene":scene,"error":""}

func apply(s:Dictionary,sel:Dictionary,rng:Callable)->Dictionary:
	if not _valid(s) or not sel.get("choiceId") in EXIT_CHOICES or not _signed_exit_option(s,sel.get("choiceId")) or not _trade_exit_choice(s,sel.get("choiceId")):return _reject("Other original branch is not yet verified")
	return super.apply(s,sel,rng)

func eligible_for_arc(s:Dictionary)->bool:
	# Actual source arcReady + beginArc no remaining options; this does not
	# seed or open Part II, which its independent journey module owns.
	if s.get("node")!="end" or not _valid(s) or not _capability(s).is_empty() or _truth(s["flags"].get("pennyCase")) or _truth(s["quill"].get("final")):return false
	var key:Variant=content["systems"]["endings337"].get(s.get("ending"))
	if key not in ["invite","pilgrimage","awake","reversed"]:return false
	if _trade_prefix(s)>0 and key!="pilgrimage":return false
	var flag:Variant=content["systems"]["endKeys335"].get(s["ending"])
	if not _truth(s["flags"].get(flag)):return false
	var view_result:Dictionary=view(s)
	return view_result.get("ok",false) and view_result["scene"]["options"].is_empty()

func _flags_from(s:Dictionary,before:Dictionary,c:Dictionary,group:String)->bool:
	var frame:Dictionary=before.duplicate(true)
	frame["selected"]=c;frame["next"]=s;frame["nextNode"]=s["node"]
	for rule in content["effects"][group]:
		if not _truth(_eval(rule["when"],frame)):continue
		for key in rule.get("flags",{}):s["flags"][key]=_eval(rule["flags"][key],frame)
		for key in rule.get("remove",[]):s["flags"].erase(key)
		if rule.has("redirect"):
			if group!="onScene" or before["node"]!="return" or rule["redirect"]!="pennyDesk" or c.get("choiceId")!="return.02":
				last_error="Unverified exit redirect";return false
			s["node"]=rule["redirect"]
	if group=="onScene":
		for memory in _echoes(before):s["flags"]["seen_"+memory["key"]]=true
	return last_error.is_empty()

func _record_relationships(s:Dictionary,before:Dictionary,c:Dictionary,scene:Dictionary)->bool:
	# In this peaceful slice the only new source record branches are arrival at
	# bargain, leaving the bell, standard/matched report and original ending.
	if not super._record_relationships(s,before,c,scene):return false
	var w:Dictionary=s["web"];var at:int=before["actions"];var f:Dictionary=c.get("flags",{})
	if s["node"]=="bargain":_bond(s,"goblin",1,1,-1,c["text"],at)
	if _truth(f.get("bellLeft")):
		_increment(w["locals"],{"gob":1},[-10,10])
		_bond(s,"goblin",1,1,0,c["text"],at)
	if before["node"]=="return" and s["node"]=="after":
		_increment(w["renown"],{"guild":1},[-10,10])
		_bond(s,"clerk",1,0,0,c["text"],at)
		if _truth(f.get("sealed")):
			_increment(w["renown"],{"north":1},[-10,10]);_increment(w["locals"],{"gob":1},[-10,10])
		if w["visits"].get("elin")==1:_bond(s,"elin",1,0,0,content["dialogue"]["record"]["concealed_2"],at)
		var shifts:Array=[]
		for key in content["world"]["houses"]:
			var prior:int=before["web"]["renown"].get(key,0);var current:int=w["renown"].get(key,0);var diff:int=current-prior
			if diff:
				var suffix:String=" · 可受任" if not w["posts"].get(key,false) and prior<2 and current>=2 else ""
				shifts.append(content["world"]["houses"][key][0]+(" +" if diff>0 else " ")+str(diff)+suffix)
		if not shifts.is_empty():w["log"].append({"at":at,"key":"public","text":" ／ ".join(shifts)})
	if c.has("ending"):_bond(s,"lily",0,1 if c.get("trait")=="boundary" else 0,2 if c.get("trait")=="power" else 0,c["text"],at)
	return true

func _route(s:Dictionary,id:String)->void:
	var encounter:String=content["systems"]["routes337"][id]
	if not s["WorldState"]["encounters"].has(encounter):
		s["WorldState"]["encounters"][encounter]="negotiated"
		s["flags"]["Encounter_"+encounter+"_Negotiated"]=true

func _refresh_exit(s:Dictionary)->void:
	super._refresh_witness(s)
	if _truth(s["flags"].get("departure")):s["WorldState"]["short_slot_left"]=0
	var f:Dictionary=s["flags"];var k:Dictionary=s["Knowledge"];var canon:Dictionary=s["canon336"]
	var report:String="matched" if _truth(f.get("matched")) else ("sealed" if _truth(f.get("sealed")) else "")
	canon["report"]=report
	canon["reportName"]=content["dialogue"]["derive336"]["matched"] if report=="matched" else ("密封" if report=="sealed" else "")
	canon["ending"]=s["ending"] if s.get("ending")!=null else ""
	canon["rain"]=_truth(f.get("sharedRain"));canon["keptBell"]=_truth(f.get("keptBell"));canon["returnedBell"]=_truth(f.get("bellReturned"))
	var flags:Array=k["flags"].duplicate()
	for id in ["Encounter_siege_Negotiated","Encounter_bellkeeper_Negotiated"]:
		if _truth(f.get(id)) and not flags.has(id):flags.append(id)
	flags.sort();k["flags"]=flags;s["PartyAndCast"]["carry_flags"]=flags.duplicate()
	k["ch1_ending"]=content["systems"]["endings337"].get(s.get("ending"))
	var sources:Dictionary={}
	for rule in content["effects"]["consent"]:
		if _truth(_eval(rule["when"],s)):sources[rule["key"]]=rule["name"]
	s["VenusState"]["venus_consent"]=sources.size()
	s["VenusState"]["consent_sources"]=sources
	s["VenusState"]["ch1_ending"]=k["ch1_ending"]

func _transition(before:Dictionary,scene:Dictionary,c:Dictionary)->Dictionary:
	if c.has("roll") or c.has("time"):return _reject("Unverified paid/rolled exit behavior")
	if before["node"]!="hub" and c.get("choiceId") not in EXIT_CHOICES:return _reject("Other exit branch not verified")
	var s:Dictionary=before.duplicate(true)
	var bounds:Dictionary=content["systems"]["bounds"]
	_increment(s["hidden"],c.get("h",{}),bounds["hidden"])
	_increment(s["relation"],c.get("rel",{}),bounds["relation"])
	_increment(s["attr"],c.get("attr",{}),bounds["attr"])
	if c.has("trait"):s["trait"][c["trait"]]=int(s["trait"].get(c["trait"],0))+1
	for key in c.get("flags",{}):s["flags"][key]=c["flags"][key]
	if c.has("discover") and not s["discovered"].has(c["discover"]):s["discovered"].append(c["discover"])
	s["last"]=null;s["gold"]+=int(c.get("gold",0))
	if c.has("ending"):s["ending"]=c["ending"]
	if not c.get("free",false):
		core.last_error=""
		var person:String=core.persona(s)
		if person.is_empty() or not core.last_error.is_empty():return _reject(core.last_error)
		s["history"].append({"at":before["actions"],"place":before["place"],"time":0,"scene":scene["title"],"text":c["text"],"person":person,"result":null})
	s["node"]=c["to"];s["quill"].erase("battleNote")
	if not _record_relationships(s,before,c,scene):return _reject("Exit relationship effect not verified")
	var change:Dictionary=city.event_changes(before,s)
	if not change.get("ok",false):return _reject(change.get("error","Unverified event changes"))
	s["news"].append_array(change["news"])
	if _truth(c.get("flags",{}).get("departure")):
		s["news"].append({"at":s["actions"],"message":"離城。"+content["world"]["situations"][s["flags"]["departure"]]})
		s["life"]["outbound"]=[];s["life"]["pair"]=""
	if c.has("ending"):
		s["life"]["finished"]=[];s["life"]["team"]=[]
	if int(c.get("gold",0))!=0:s["pack"]["book"].append({"at":s["actions"],"title":c["text"],"delta":s["gold"]-before["gold"],"balance":s["gold"]})
	if c.get("choiceId")=="return.02":c=c.duplicate(true);c["standardReport"]=true
	if c.has("ending"):
		var flag:Variant=content["systems"]["endKeys335"].get(c["ending"])
		if not flag is String:return _reject("Unknown source ending")
		s["flags"][flag]=true
	if not _flags_from(s,before,c,"onScene") or not _flags_from(s,before,c,"onCanon") or not _flags_from(s,before,c,"onRecord"):return _reject(last_error)
	if _truth(c.get("flags",{}).get("departure")) and _truth(s["flags"].get("truce")):_route(s,"siege337")
	if s["node"]=="bargain" and not s["WorldState"]["encounters"].has("bellkeeper"):
		_route(s,"bell")
		# Source complete337 awards 4 XP, capped at ten; this exact verified
		# path starts with eight from the four paid city actions.
		if s["path"]["xp"]!=8:return _reject("Unexpected pre-settlement XP")
		s["path"]["xp"]=10;s["path"]["record"].append({"note":content["dialogue"]["complete337"]["bell"],"delta":2})
		s["maxsp"]+=1;s["sp"]+=1
	var frame:Dictionary=before.duplicate(true);frame["selected"]=c;frame["next"]=s;frame["nextNode"]=s["node"]
	for rule in content["effects"]["afterChoice"].get(before["node"],[]):
		if not _truth(_eval(rule["when"],frame)):continue
		if rule.has("redirect"):return _reject("Unverified exit afterChoice redirect")
		for key in rule.get("flags",{}):s["flags"][key]=_eval(rule["flags"][key],frame)
		for key in rule.get("remove",[]):s["flags"].erase(key)
	_refresh_exit(s)
	if not last_error.is_empty():return _reject(last_error)
	return {"ok":true,"state":s,"error":"","rngCalls":0}
