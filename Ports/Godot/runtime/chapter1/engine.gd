extends RefCounted
## G2d orchestrator. Frozen G1 remains unchanged. Future city, event,
## economy, battle and journey modules are explicit, independent capabilities.

const Prologue=preload("res://runtime/prologue.gd")
const StateCore=preload("res://runtime/chapter1/state.gd")
const Registration=preload("res://runtime/chapter1/registration.gd")
const CitySchedule=preload("res://runtime/chapter1/city_schedule.gd")
const Events=preload("res://runtime/chapter1/events.gd")
const Temple=preload("res://runtime/chapter1/events_temple.gd")
const Revisit=preload("res://runtime/chapter1/events_temple_revisit.gd")
const Departure=preload("res://runtime/chapter1/events_departure.gd")
const Blank=preload("res://runtime/chapter1/events_blank_note.gd")
const WatchParty=preload("res://runtime/chapter1/events_watch_party.gd")
const Streets=preload("res://runtime/chapter1/events_streets.gd")
const Combat=preload("res://runtime/chapter1/combat.gd")
const Economy=preload("res://runtime/chapter1/economy.gd")
const JourneyOriginState=preload("res://runtime/journey/state.gd")
var reader=Prologue.new()
var book: Dictionary={}
var snapshot_path: String=""
var core: RefCounted
var registration: RefCounted
var city: RefCounted
var events: RefCounted
var temple: RefCounted
var revisit: RefCounted
var departure: RefCounted
var blank: RefCounted
var watch_party: RefCounted
var streets: RefCounted
var combat: RefCounted
var economy: RefCounted
var last_error: String=""
var _trade_anchor_attempted:bool=false
var _origin_authority:RefCounted

func _reject(message: String) -> Dictionary:
	last_error=message
	return {"ok":false,"error":message}

func load_snapshot(path: String, expected_sha256: String) -> bool:
	last_error=""
	book={}
	snapshot_path=""
	core=null
	registration=null
	city=null
	events=null
	temple=null
	revisit=null
	departure=null
	_trade_anchor_attempted=false
	_origin_authority=null
	blank=null
	watch_party=null
	streets=null
	combat=null
	economy=null
	if not reader.load_snapshot(path,expected_sha256):
		last_error=reader.last_error
		return false
	var file=FileAccess.open(path,FileAccess.READ)
	if file==null or FileAccess.get_sha256(path)!=reader.snapshot_sha256:
		last_error="Snapshot changed during G2a initialization."
		return false
	var parsed: Variant=JSON.parse_string(file.get_as_text())
	if not parsed is Dictionary:
		last_error="Invalid G2a snapshot."
		return false
	book=parsed
	snapshot_path=path
	core=StateCore.new(book)
	registration=Registration.new(book,core)
	connect_city(CitySchedule.new(book))
	economy=Economy.new(book)
	combat=Combat.new(book,true,true)
	return true

func enter_from_g1(path_ids: Array) -> Dictionary:
	if core==null: return _reject("No validated data.")
	var s: Dictionary=core.from_prologue(reader,path_ids)
	if s.is_empty(): return _reject(core.last_error)
	return {"ok":true,"state":s,"error":""}

func connect_city(module: RefCounted) -> void:
	# Integration must explicitly install a reviewed city capability.
	city=module
	events=Events.new(book,core,city) if city!=null else null
	temple=Temple.new(book,core,city) if city!=null else null
	revisit=Revisit.new(book,core,city) if city!=null else null
	departure=Departure.new(book,core,city,true,true) if city!=null else null
	_trade_anchor_attempted=false
	blank=Blank.new(book,core,city) if city!=null else null
	streets=Streets.new(book,core,city) if city!=null else null
	watch_party=WatchParty.new(book,core,city) if city!=null else null

func _entry_domain(selector: Dictionary,state:Dictionary={}) -> RefCounted:
	if selector.get("kind")!="choice":return null
	if watch_party!=null and (selector.get("choiceId")=="hub.02" or str(selector.get("choiceId","")).begins_with("hub.case_")) and watch_party.entry_status(state,selector).get("ok",false):return watch_party
	# The independently verified companion branch currently covers the
	# original join/part/rejoin and watch/rest transitions only. Source
	# offers remain visible but unproved cross-domain continuations cannot
	# pass merely because another independent domain is installed.
	if watch_party!=null and state.get("life") is Dictionary and state["life"].get("diary") is Array and watch_party._party_used(state):return null
	if str(selector.get("choiceId","")).begins_with("hub.case_") or str(selector.get("choiceId","")).begins_with("hub.post_"):return streets
	if selector.get("choiceId") in ["hub.library.philo","hub.library.folio","hub.inn.philo"]:return events
	if selector.get("choiceId")=="hub.temple.lucien":return temple
	if selector.get("choiceId") in ["hub.02","hub.yard.elin","hub.visit_lucien","hub.visit_elin","hub.yard.orders"]:return revisit
	if selector.get("choiceId")=="hub.yard.drill":return combat
	if selector.get("choiceId") in ["hub.inn.vera","hub.market.merchant","hub.guild.writ"]:return blank
	if selector.get("choiceId")=="hub.03":
		if blank!=null and blank.entry_status(state,selector).get("ok",false):return blank
		return departure
	return null

func _scene_domain(node: Variant,state:Dictionary={}) -> RefCounted:
	if watch_party!=null and (node=="pause" or str(node).begins_with("case_")) and watch_party.scene_supported(state):return watch_party
	if str(node).begins_with("case_") or str(node).begins_with("post_"):return streets
	if node in ["vera","vera2","merchant","merchant2","merchantFail","writ","portraitSketch"]:return blank
	if node in ["depart","road","altar","bargain","resolve","return","pennyDesk","after","lastDream","end"] and state.get("flags",{}).get("portraitExamined",false) and state.get("flags",{}).get("canvasSeal",false):return blank
	if node in ["philo","philo2","folio"]:return events
	if node in ["lucien","lucien2"]:return temple
	if node in ["pause","elin","elin2","visit_lucien","visit_elin","orders"]:return revisit
	if node in ["drill","battle","report"]:return combat
	if node in ["depart","road","altar","symbol","bargain","resolve","return","pennyDesk","after","lastDream","end"]:return departure
	return null

func view(state: Dictionary) -> Dictionary:
	if registration==null: return _reject("No validated data.")
	if state.get("node") in ["guild","guild2"]:
		return registration.view(state)
	if state.get("node")=="hub":
		if city==null or not city.has_method("view"):
			return _reject("Initial hub reached; city view adapter is not installed.")
		var result: Dictionary=city.view(state)
		if not result.get("ok",false):return result
		for row in result["scene"]["options"]:
			var sel: Dictionary=row["selector"]
			var domain=_entry_domain(sel,state)
			if domain!=null:
				var capability: Dictionary=domain.entry_status(state,sel)
				row["supported"]=capability.get("ok",false)
				row["reason"]="" if row["supported"] else capability.get("reason","Unverified event entry")
		return result
	var domain=_scene_domain(state.get("node"),state)
	if domain!=null:return domain.view(state)
	return _reject("Unsupported G2d scene.")

func eligible_for_arc(state:Dictionary)->bool:
	# Only the reviewed chapter-one terminal domain may signal the source
	# eligibility; the journey host additionally verifies the accepted replay.
	return state.get("node")=="end" and ((departure!=null and departure.eligible_for_arc(state)) or (blank!=null and blank.eligible_for_arc(state)))

# Source ending eligibility is separate from candidate handoff readiness.
# Newly proved Chapter1 origins stay genuine and source-valid but their
# live G3 routes remain gated until the independently composed G3 runtime
# and host acceptance are connected. Never serialize this policy as state.
func continuation_origin(s:Dictionary)->String:
	var f:Dictionary=s.get("flags",{})
	var web:Dictionary=s.get("web",{})
	var p:Dictionary=s.get("pack",{})
	var origins:Array=[]
	if f.get("truce",false) and p.get("bought",{}).keys().any(func(id):return id is String and id.ends_with("-bread")):origins.append("bread_trade")
	if web.get("visits",{}).get("elin")==1 and f.get("Elinor_Signed",false):origins.append("signed_witness")
	if f.get("coin",false):origins.append("vera_coin")
	if f.get("writ",false):origins.append("writ_document")
	var cases:Dictionary=web.get("cases",{})
	if not cases.is_empty():
		if cases.size()==1 and cases.has("dragon"):origins.append("street_dragon")
		elif cases.size()==1 and cases.has("fae"):origins.append("street_fae")
		else:origins.append("unverified_combination")
	if origins.size()>1:return "unverified_combination"
	return "original" if origins.is_empty() else origins[0]

func continuation_status(s:Dictionary)->Dictionary:
	if not eligible_for_arc(s):return {"ok":false,"origin":"unverified","sourceEligible":false,"reason":"目前第一部終局未通過交接驗證。"}
	var origin:String=continuation_origin(s)
	var denied:Dictionary={"ok":false,"origin":origin,"sourceEligible":true,"reason":"已驗收此原版第一部終局；此來源後續尚未通過目前原生旅程驗收，可先保存。"}
	# Explicit independent default-runtime admission, identical pinned
	# snapshot and independently classified source origin. Do not substitute
	# a broad, proof-only or optional mode if the default gate rejects.
	if origin=="unverified_combination" or snapshot_path.is_empty() or FileAccess.get_sha256(snapshot_path)!=reader.snapshot_sha256:return denied
	if _origin_authority==null:
		var source=JourneyOriginState.new()
		if not source.load_snapshot(snapshot_path,reader.snapshot_sha256) or not source.has_method("origin_status"):return denied
		_origin_authority=source
	var proof:Dictionary=_origin_authority.origin_status(s)
	if not proof.get("ok",false) or proof.get("sourceEligible")!=true or proof.get("origin")!=origin or proof.get("modeId")!="default" or proof.get("partialOnly")!=false:return denied
	# Latest default source authority can prove both the original direct
	# family ending and a unique full continuation for the exact native
	# profile. Other combat/training/equipment contexts may retain only
	# the direct route. Do not infer a broader route from the origin ID.
	if origin=="original":
		if proof.get("provedRoute")!="original-ten":return denied
	elif origin=="bread_trade":
		if proof.get("provedRoute")!="mortal" or proof.get("provedRoutes",["mortal"])!=["mortal"]:return denied
	else:
		var routes:Variant=proof.get("provedRoutes")
		var complete:Array=["mortal","sacrifice"] if origin=="signed_witness" else ["mortal","desecration"]
		if proof.get("provedRoute")!="mortal" or not routes is Array:return denied
		if routes==complete:
			if proof.get("uniqueFeatureStatus")!="complete-source-proof":return denied
		elif routes==["mortal"]:
			if proof.get("uniqueFeatureStatus")!="source-profile-not-proved":return denied
		else:return denied
	return proof

func candidate_notice(selector:Dictionary)->String:
	var id:String=selector.get("choiceId","")
	if id in ["vera2.02","hub.guild.writ","writ.01","hub.visit_elin","visit_elin.01","hub.case_dragon","hub.case_fae"]:
		return "目前候選只驗收符合此來源的一條原版完整後續；獨有公審與其他原版後續仍待驗收，請先另存以保留其他路線。"
	if id.begins_with("hub.case_") or id.begins_with("hub.post_"):
		return "目前只開放已驗收的原地方案件／任務組合；其他交叉路線尚未驗收，請先另存。"
	return ""

# Rebuild the reviewed source truce path once, at the live market
# capability boundary. Never install this comparison state as the user's
# state or load a fixture. All source transitions are independently verified.
func _ensure_trade_anchor()->void:
	if _trade_anchor_attempted or departure==null:return
	_trade_anchor_attempted=true
	var path_ids:Array=["fire337.01","bowl337.01","spoon337.01","dream1.01","dream2.01","past1.01","past2.01","past3.01","wake.01"]
	var r:Dictionary=enter_from_g1(path_ids)
	if not r.get("ok",false):return
	var source:Dictionary=r["state"]
	var steps:Array=["guild.01","guild2.01",{"kind":"visit","placeId":"temple"},"hub.temple.lucien","lucien.01","lucien2.01",{"kind":"visit","placeId":"yard"},"hub.yard.elin","elin.01","elin2.01",{"kind":"visit","placeId":"temple"},"hub.visit_lucien","visit_lucien.01",{"kind":"visit","placeId":"yard"},"hub.yard.orders","orders.02",{"kind":"visit","placeId":"guild"}]
	var calls:Array=[0]
	var no_rng=func()->float:
		calls[0]+=1
		return 0.5 # Any unexpected draw invalidates this capability anchor.
	for step in steps:
		var selector:Dictionary={"kind":"choice","choiceId":step} if step is String else step
		var before:Dictionary=source.duplicate(true)
		r=apply(source,selector,no_rng)
		if not r.get("ok",false) or r.get("rngCalls",-1)!=0 or calls[0]!=0 or before!=source:return
		source=r["state"]
	departure.set_trade_anchor(source)

func inventory_status(state:Dictionary)->Dictionary:
	if economy==null or not economy.ready() or state.get("node")!="hub":
		return {"ok":false,"reason":"Shop/bag use is supported only in the validated hub."}
	# The tested economy host is fresh registration and the supported
	# Philo/Folio sequence. New custody or drill histories must not silently
	# acquire unverified cross-domain journal effects.
	var flags:Variant=state.get("flags")
	var path:Variant=state.get("path")
	if not flags is Dictionary or not path is Dictionary or not path.get("fights") is Array:
		return {"ok":false,"reason":"Invalid inventory history."}
	var world:Variant=state.get("WorldState")
	var web:Variant=state.get("web")
	var life:Variant=state.get("life")
	if not world is Dictionary or not web is Dictionary or not life is Dictionary or not web.get("cases") is Dictionary or not web.get("posts") is Dictionary or not web.get("visits") is Dictionary or not life.get("team") is Array or not life.get("left") is Dictionary or not life.get("diary") is Array:return {"ok":false,"reason":"Invalid source city or companion ledger."}
	if not web["cases"].is_empty() or not web["posts"].is_empty() or not life["team"].is_empty() or not life["left"].is_empty() or (watch_party!=null and watch_party._party_used(state)):
		return {"ok":false,"reason":"此街道／任務／旅伴歷程之後的交易組合尚未驗收。"}
	if not path["fights"].is_empty() or flags.get("drill",false) or flags.get("lucienMet",false) or flags.get("prayerRead",false) or flags.get("elinMet",false) or flags.get("truce",false) or flags.get("veraMet",false) or flags.get("portraitExamined",false) or flags.get("merchantMet",false) or flags.get("canvasSeal",false):
		if flags.get("truce",false) and state.get("place")=="guild" and departure!=null:
			_ensure_trade_anchor()
			var bridge:Dictionary=departure.market_bridge_status(state)
			if bridge.get("ok",false):return bridge
		return {"ok":false,"reason":"此事件／交鋒後的交易組合尚未驗收。"}
	return {"ok":true,"reason":""}

func inventory(state: Dictionary) -> Dictionary:
	var status:Dictionary=inventory_status(state)
	if not status["ok"]:return _reject(status["reason"])
	var result: Dictionary=economy.view(state)
	if not result.get("ok",false):return result
	var details: Dictionary=economy.inventory_details(state)
	if not details.get("ok",false):return details
	result["details"]=details
	if status.get("scope")=="post_truce_bread":
		for option in result["scene"]["options"]:
			if option["selector"] not in status["permitted"]:
				option["supported"]=false
				option["reason"]="此停戰後交易組合尚未驗收。"
		result["guidance"]=status["guidance"]
	return result

func transaction_confirmation(state: Dictionary,selector: Dictionary) -> Dictionary:
	var status:Dictionary=inventory_status(state)
	if not status["ok"] or (status.get("scope")=="post_truce_bread" and selector not in status["permitted"]):return {"required":false}
	return economy.transaction_confirmation(state,selector)

func party_view(state:Dictionary)->Dictionary:
	if watch_party==null or state.get("node")!="hub" or not watch_party.scene_supported(state) or not watch_party._party_profile(state):return {"ok":false,"options":[],"team":[],"left":{}}
	var options:Array=[]
	var team:Array=state["life"]["team"]
	for id in watch_party.PARTY_IDS:
		if not state["flags"].get(id+"Met",false):continue
		var action:String="part" if team.has(id) else "join"
		var selector:Dictionary={"kind":"party","actorId":id,"action":action}
		var gate:Dictionary=watch_party.party_status(state,selector)
		var actor:Dictionary=book["content"]["actors"]["companions"][id]
		options.append({"selector":selector,"actorName":actor["name"],"label":"暫別" if action=="part" else "邀請同行","available":gate.get("ok",false),"supported":gate.get("ok",false),"reason":"" if gate.get("ok",false) else gate.get("reason","尚未驗收")})
	return {"ok":true,"options":options,"team":team.duplicate(),"left":state["life"]["left"].duplicate(true)}

func apply(state: Dictionary,selector: Dictionary,rng: Callable) -> Dictionary:
	if registration==null: return _reject("No validated data.")
	if state.get("node") in ["guild","guild2"]:
		return registration.apply(state,selector,rng)
	if selector.get("kind")=="party":
		var party:Dictionary=party_view(state)
		for row in party["options"]:
			if row["selector"]==selector and row["available"] and row["supported"]:return watch_party.party_apply(state,selector)
		return _reject("No verified original companion command in this live state.")
	if state.get("node")=="hub" and selector.get("kind")=="transact":
		var market: Dictionary=inventory(state)
		if not market.get("ok",false):return market
		for option in market["scene"]["options"]:
			if option["selector"]==selector:
				if not option.get("available",false) or not option.get("supported",false):
					return _reject(option.get("reason","Unavailable economy command."))
				# Source transact() is a free hub operation and returns journal337
				# projection. Economy owns its affected ItemLedger fields; keep
				# all other verified current groups unchanged.
				return economy.apply(state,selector,rng)
		return _reject("Economy command not offered in the live inventory.")
	if state.get("node")=="hub" and selector.get("kind")=="visit" and selector.get("placeId") is String and city!=null and city.has_method("visit_place"):
		var result: Dictionary=city.visit_place(state,selector["placeId"])
		result["rngCalls"]=0
		return result
	var domain=_entry_domain(selector,state) if state.get("node")=="hub" else _scene_domain(state.get("node"),state)
	if domain!=null:
		# Only exact options currently exposed as both available and supported
		# may cross the host boundary; domain rechecks all state constraints.
		var current: Dictionary=view(state)
		if current.get("ok",false):
			for option in current["scene"]["options"]+current["scene"].get("sourceLinks",[]):
				if option["selector"]==selector and option.get("available",false) and option.get("supported",false):
					if state["node"]=="hub":
						return domain.enter(state,selector,rng) if domain==combat else domain.enter(state,selector)
					return domain.apply(state,selector,rng)
	return _reject("No validated domain for this command; state unchanged.")
