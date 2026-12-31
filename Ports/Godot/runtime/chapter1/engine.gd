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
const Combat=preload("res://runtime/chapter1/combat.gd")
const Economy=preload("res://runtime/chapter1/economy.gd")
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
var combat: RefCounted
var economy: RefCounted
var last_error: String=""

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
	blank=null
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
	departure=Departure.new(book,core,city) if city!=null else null
	blank=Blank.new(book,core,city) if city!=null else null

func _entry_domain(selector: Dictionary,state:Dictionary={}) -> RefCounted:
	if selector.get("kind")!="choice":return null
	if selector.get("choiceId") in ["hub.library.philo","hub.library.folio","hub.inn.philo"]:return events
	if selector.get("choiceId")=="hub.temple.lucien":return temple
	if selector.get("choiceId") in ["hub.02","hub.yard.elin","hub.visit_lucien","hub.yard.orders"]:return revisit
	if selector.get("choiceId")=="hub.yard.drill":return combat
	if selector.get("choiceId") in ["hub.inn.vera","hub.market.merchant"]:return blank
	if selector.get("choiceId")=="hub.03":
		if blank!=null and blank.entry_status(state,selector).get("ok",false):return blank
		return departure
	return null

func _scene_domain(node: Variant,state:Dictionary={}) -> RefCounted:
	if node in ["vera","vera2","merchant","merchant2","merchantFail","portraitSketch"]:return blank
	if node in ["depart","road","altar","bargain","resolve","return","pennyDesk","after","lastDream","end"] and state.get("flags",{}).get("portraitExamined",false) and state.get("flags",{}).get("canvasSeal",false):return blank
	if node in ["philo","philo2","folio"]:return events
	if node in ["lucien","lucien2"]:return temple
	if node in ["pause","elin","elin2","visit_lucien","orders"]:return revisit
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
	if not path["fights"].is_empty() or flags.get("drill",false) or flags.get("lucienMet",false) or flags.get("prayerRead",false) or flags.get("elinMet",false) or flags.get("truce",false) or flags.get("veraMet",false) or flags.get("portraitExamined",false) or flags.get("merchantMet",false) or flags.get("canvasSeal",false):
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
	return result

func transaction_confirmation(state: Dictionary,selector: Dictionary) -> Dictionary:
	if not inventory_status(state)["ok"]:return {"required":false}
	return economy.transaction_confirmation(state,selector)

func apply(state: Dictionary,selector: Dictionary,rng: Callable) -> Dictionary:
	if registration==null: return _reject("No validated data.")
	if state.get("node") in ["guild","guild2"]:
		return registration.apply(state,selector,rng)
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
