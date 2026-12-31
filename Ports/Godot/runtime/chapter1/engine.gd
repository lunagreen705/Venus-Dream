extends RefCounted
## G2a orchestrator. Frozen G1 remains unchanged. Future city, event,
## economy, battle and journey modules are explicit, independent capabilities.

const Prologue=preload("res://runtime/prologue.gd")
const StateCore=preload("res://runtime/chapter1/state.gd")
const Registration=preload("res://runtime/chapter1/registration.gd")
const CitySchedule=preload("res://runtime/chapter1/city_schedule.gd")
const Events=preload("res://runtime/chapter1/events.gd")
var reader=Prologue.new()
var book: Dictionary={}
var core: RefCounted
var registration: RefCounted
var city: RefCounted
var events: RefCounted
var last_error: String=""

func _reject(message: String) -> Dictionary:
	last_error=message
	return {"ok":false,"error":message}

func load_snapshot(path: String, expected_sha256: String) -> bool:
	last_error=""
	book={}
	core=null
	registration=null
	city=null
	events=null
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
	core=StateCore.new(book)
	registration=Registration.new(book,core)
	connect_city(CitySchedule.new(book))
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

func view(state: Dictionary) -> Dictionary:
	if registration==null: return _reject("No validated data.")
	if state.get("node") in ["guild","guild2"]:
		return registration.view(state)
	if state.get("node")=="hub":
		if city==null or not city.has_method("view"):
			return _reject("Initial hub reached; city view adapter is not installed.")
		var result: Dictionary=city.view(state)
		if not result.get("ok",false):return result
		if events!=null:
			for row in result["scene"]["options"]:
				var sel: Dictionary=row["selector"]
				if sel.get("kind")=="choice" and sel.get("choiceId") in ["hub.library.philo","hub.library.folio","hub.inn.philo"]:
					var capability: Dictionary=events.entry_status(state,sel)
					row["supported"]=capability.get("ok",false)
					row["reason"]="" if row["supported"] else capability.get("reason","Unverified event entry")
		return result
	if events!=null and state.get("node") in ["philo","philo2","folio"]:
		return events.view(state)
	return _reject("Unsupported G2a scene.")

func apply(state: Dictionary,selector: Dictionary,rng: Callable) -> Dictionary:
	if registration==null: return _reject("No validated data.")
	if state.get("node") in ["guild","guild2"]:
		return registration.apply(state,selector,rng)
	if state.get("node")=="hub" and selector.get("kind")=="visit" and selector.get("placeId") is String and city!=null and city.has_method("visit_place"):
		var result: Dictionary=city.visit_place(state,selector["placeId"])
		result["rngCalls"]=0
		return result
	if events!=null and state.get("node") in ["hub","philo","philo2","folio"]:
		# Only exact options currently exposed as both available and supported
		# may cross the host boundary; domain rechecks all state constraints.
		var current: Dictionary=view(state)
		if current.get("ok",false):
			for option in current["scene"]["options"]:
				if option["selector"]==selector and option.get("available",false) and option.get("supported",false):
					if state["node"]=="hub":
						return events.enter(state,selector)
					return events.apply(state,selector,rng)
	return _reject("No validated domain for this command; state unchanged.")
