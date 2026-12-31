extends RefCounted
## G2 combat slice: ordinary drill, unarmed unspecialized warrior, no party.
## Source: combat337.js:33-65, 67-211; world338.js:39-65; ledger337.js:124-131.
## Nonterminal G2a turns keep their exact default behavior. An explicit G2b
## opt-in permits proven *fresh regular-drill* settlement only. Entrance,
## returning to hub enabled only by a second, independent G2c flow opt-in.
## Other jobs, equipment, companions, spare/advanced drills and mid-fight
## difficulty scaling remain closed.
const State = preload("res://runtime/chapter1/state.gd")
const City = preload("res://runtime/chapter1/city_schedule.gd")
const COMMANDS = ["attack", "skill", "guard", "observe", "art", "retreat"]
const MAX_SAFE = 9007199254740991
const BATTLE_KEYS = ["kind", "story350", "enemy", "maxEnemy", "turn", "log", "observe", "poise", "energy", "lines", "struck"]
var _shared: RefCounted
var _systems: Dictionary = {}
var _chapter: Dictionary = {}
var _lines: Dictionary = {}
var _foe: Dictionary = {}
var _career: Dictionary = {}
var _ready := false
var _allow_settlement := false
var _allow_flow := false
var _city: RefCounted
var _flow_source_ready := false
var _base_trial: Dictionary = {}
var _early_flags: Dictionary = {"drill":true}
var _derived_flag_re := RegEx.new()

func _init(book: Dictionary, allow_proven_settlement: bool = false, allow_proven_flow: bool = false) -> void:
	_shared = State.new(book)
	_allow_settlement = allow_proven_settlement
	_allow_flow = allow_proven_flow and allow_proven_settlement
	_city = City.new(book) if _allow_flow else null
	if book.get("format") != "venus-dream" or book.get("schemaVersion") != 1 or book.get("version") != "3.7.5": return
	var content: Variant = book.get("content")
	var project: Variant = book.get("project")
	if not content is Dictionary or not project is Dictionary: return
	if not content.get("systems") is Dictionary or not content.get("chapter") is Dictionary or not content.get("dialogue") is Dictionary: return
	_systems = content["systems"]
	_chapter = content["chapter"]
	_lines = content["dialogue"].get("battle", {})
	_base_trial = _systems.get("trials",{}).get("drill",{}).duplicate(true)
	for row in content.get("scenes",[]):
		if row.get("id") in ["fire337","bowl337","spoon337","cloth337","salt337","dream1","dream2","past1","past2","past3","wake","guild","guild2"]:
			for choice in row.get("choices",[]):
				for flag in choice.get("flags",{}): _early_flags[flag]=true
	# A source-defined prologue memory may already have echoed during actual
	# G1 traversal. Do not mistake that flag for a later city event.
	for memory in content.get("edition",{}).get("mem",[]):
		if memory.get("node") in ["fire337","bowl337","spoon337","cloth337","salt337","dream1","dream2","past1","past2","past3","wake","guild","guild2"] and _early_flags.has(memory.get("key")):
			_early_flags["seen_"+memory["key"]]=true
	_derived_flag_re.compile("^(?:C3_|Elinor_|Philo_|Vera_|Lucien_|Loin_|Encounter_|street_|Ext_|NightMarket_|Giant_|Clay_)")
	if not project.get("foes") is Array or not project.get("careers") is Array: return
	for f in project["foes"]:
		if f is Dictionary and f.get("id") == "drill":
			if not _foe.is_empty(): return
			_foe = f.duplicate(true)
	for c in project["careers"]:
		if c is Dictionary and c.get("name") == "戰士" and c.get("template") == "戰士":
			if not _career.is_empty(): return
			_career = c.duplicate(true)
	if _foe.get("origin338") != "craft" or _foe.get("talk") != 0 or not _foe.get("pattern") is String or _foe["pattern"].is_empty(): return
	for ch in _foe["pattern"]:
		if not ch in ["重", "架", "斬"]: return
	for k in ["hp", "breakMax"]:
		if not _integer(_foe.get(k)) or _foe[k] <= 0: return
	if not _integer(_foe.get("extra")) or _foe["extra"] < 0: return
	for k in ["name", "line"]:
		if not _foe.get(k) is String: return
	for k in ["cost", "dice", "bonus"]:
		if not _integer(_career.get(k)): return
	if _career["cost"] < 0 or _career["dice"] <= 0 or not _career.get("stat") is String: return
	for k in ["skill", "art"]:
		if not _career.get(k) is String: return
	if not _systems.get("checks") is Dictionary or not _systems.get("damage") is Dictionary or not _chapter.get("story") is Dictionary or not _systems.get("thresholds") is Array: return
	if not _systems.get("stats") is Dictionary: return
	var checks: Dictionary = _systems["checks"]
	for k in ["base", "step", "normal", "advantage", "sides", "keep", "trained", "special"]:
		if not _integer(checks.get(k)): return
	if checks["step"] <= 0 or checks["keep"] <= 0 or checks["normal"] < checks["keep"] or checks["advantage"] < checks["keep"] or checks["sides"] <= 0 or not checks.get("advantageFlags") is Dictionary: return
	var damage: Dictionary = _systems["damage"]
	for k in ["skillDie", "basic", "veteranRank", "veteran", "block", "floor"]:
		if not _integer(damage.get(k)): return
	if damage["floor"] <= 0: return
	var story: Dictionary = _chapter["story"]
	for k in ["hp", "damage", "bossBreak"]:
		if not _integer(story.get(k)): return
	if story["hp"] <= 0 or story["damage"] < 0 or not story.get("bosses") is Array: return
	for k in ["note", "note_6", "note_9", "note_12", "note_16"]:
		if not _lines.get(k) is String: return
	for threshold in _systems["thresholds"]:
		if not _integer(threshold): return
	_ready = true
	if not _allow_flow: return
	# The source installs project foes over trial definitions and forces normal
	# drill gold to zero. Do not silently bypass authored scene patches.
	for patch in project.get("patches",[]):
		if patch.get("id") in ["drill","battle","report","hub"]: return
	for id in ["drill","report"]:
		if not content.get("variants",{}).get("scenes",{}).get(id,[]).is_empty(): return
	# Sole source battle variant is restricted to the siege turn-one scene,
	# never a normal drill. Fail closed if author changes its definition.
	var siege_variant=[{"when":{"$op":["&&",{"$op":["===",{"$get":"battle.kind"},"siege337"]},{"$op":["===",{"$get":"battle.turn"},1]}]},"stage":"chapter","append":["forefront"]}]
	if _shared.normalized(content.get("variants",{}).get("scenes",{}).get("battle",[]))!=siege_variant: return
	if not _base_trial.get("intro") is String: return
	if not _between(story.get("openingEnergy"),0,4): return
	var flow: Dictionary=content["dialogue"].get("flow337",{})
	var scene: Dictionary=content["dialogue"].get("combatScene",{})
	for key in ["drill","drill_2","drill_3","advancedDrill","drillRule","drillReward","note"]:
		if not flow.get(key) is String: return
	for key in ["drill","drill_7","report_2"]:
		if not scene.get(key) is String: return
	_flow_source_ready=true

func _integer(x: Variant) -> bool:
	return (x is int or x is float) and is_finite(float(x)) and floor(float(x)) == float(x) and abs(float(x)) <= MAX_SAFE

func _between(x: Variant, low: int, high: int) -> bool:
	return _integer(x) and x >= low and x <= high

func _keys(d: Dictionary, allowed: Array) -> bool:
	for k in d:
		if not allowed.has(k): return false
	return true

func _gearless(s: Dictionary) -> bool:
	return s.get("pack") is Dictionary and s["pack"].get("worn") is Dictionary and s["pack"]["worn"].is_empty()

func _rank(s: Dictionary) -> int:
	var n := 0
	for threshold in _systems["thresholds"]:
		if threshold <= s["path"]["xp"]: n += 1
	return n

func _mod(value: int) -> int:
	return floori(float(value - int(_systems["checks"]["base"])) / float(_systems["checks"]["step"]))

func _max_enemy(story: bool) -> int:
	return ceili(float(_foe["hp"]) * float(_chapter["story"]["hp"]) / 100.0) if story else int(_foe["hp"])

func _cap(b: Dictionary) -> int:
	var reduction := int(_chapter["story"]["bossBreak"]) if b["story350"] and _chapter["story"]["bosses"].has("drill") else 0
	return maxi(1, int(_foe["breakMax"]) - reduction)

func _reason(s: Dictionary) -> String:
	if not _ready: return "Unsupported or incomplete G2 combat source snapshot."
	if s.get("node") != "battle" or s.get("arc") != null or s.get("ending") != null or s.get("push337") != null: return "Only active chapter-one battle is supported."
	if s.get("job") != "戰士" or not _gearless(s): return "Only an unequipped base warrior is supported."
	if not s.get("life") is Dictionary or not s["life"].get("team") is Array or not s["life"]["team"].is_empty(): return "Companion combat is not implemented."
	if not s.get("path") is Dictionary or not s["path"].has("track") or s["path"]["track"] != null or not _between(s["path"].get("xp"), 0, 10): return "Unsupported mastery state."
	if not s.get("flags") is Dictionary or s["flags"].get("drill") != true: return "Not a started regular drill."
	if not s.get("attr") is Dictionary or not _between(s["attr"].get("str"), 1, 20) or not _between(s["attr"].get(_career["stat"]), 1, 20): return "Invalid combat attributes."
	if not s.get("WorldState") is Dictionary or not s["WorldState"].get("difficulty") in ["iron_blood", "story"]: return "Unsupported difficulty."
	if not _between(s.get("maxhp"), 1, MAX_SAFE) or not _between(s.get("hp"), 1, int(s["maxhp"])) or not _between(s.get("maxsp"), 0, MAX_SAFE) or not _between(s.get("sp"), 0, int(s["maxsp"])): return "Invalid HP/SP."
	if not s.get("battle") is Dictionary: return "Missing battle state."
	var b: Dictionary = s["battle"]
	if not _keys(b, BATTLE_KEYS) or b.get("kind") != "drill": return "Advanced/other drills, statuses, and mid-fight difficulty scaling are unsupported."
	if not b.get("story350") is bool or b["story350"] != (s["WorldState"]["difficulty"] == "story"): return "Inconsistent difficulty state."
	if b.get("maxEnemy") != _max_enemy(b["story350"]) or not _between(b.get("enemy"), 1, int(b["maxEnemy"])): return "Invalid enemy HP."
	if not _between(b.get("poise"), 0, _cap(b)-1) or not _between(b.get("energy"), 0, 4) or not _between(s.get("energy337"), 0, 4) or s["energy337"] != b["energy"]: return "Invalid poise/energy."
	if not _between(b.get("turn"), 1, 1000000) or not b.get("observe") is bool or (b.has("struck") and b["struck"] != true): return "Invalid turn state."
	if not b.get("log") is String or not b.get("lines") is Array or b["lines"].size() > 30: return "Invalid combat log."
	for line in b["lines"]:
		if not line is String: return "Invalid combat log line."
	return ""

func _reject(s: Dictionary, why: String) -> Dictionary:
	return {"ok":false, "state":s.duplicate(true), "error":why, "rngCalls":0}

func _available(s: Dictionary, command: String) -> bool:
	if command == "skill": return s["sp"] >= _career["cost"]
	if command == "art": return s["battle"]["energy"] >= 4
	return COMMANDS.has(command)

func _label(command: String) -> String:
	return {"attack":"普通攻擊", "skill":_career.get("skill", ""), "guard":"格擋", "observe":"觀察", "art":_career.get("art", ""), "retreat":"撤退"}.get(command, "")

func _power(s: Dictionary, b: Dictionary, delta: int) -> void:
	b["energy"] = clampi(int(b["energy"]) + delta, 0, 4)
	s["energy337"] = b["energy"]

func _sp(s: Dictionary, delta: int) -> void:
	s["sp"] = clampi(int(s["sp"]) + delta, 0, int(s["maxsp"]))

func _turn(state: Dictionary, command: String) -> Dictionary:
	if not _available(state, command): return _reject(state, "Command unavailable.")
	var s: Dictionary = _shared.normalized(state)
	var b: Dictionary = s["battle"]
	if command == "retreat":
		if not _allow_settlement: return _reject(state, "Retreat settlement is outside this slice.")
		s["last"] = null
		return _settle(state,s,b,_lines["note_6"],"leave")
	var move: String = _foe["pattern"][(int(b["turn"])-1) % _foe["pattern"].length()]
	var cap: int = _cap(b)
	var rule: Dictionary = _systems["damage"]
	var special := command == "skill"
	var guard := command == "guard"
	var art := command == "art"
	var safe := false
	var br := 0
	var dmg := 0
	var line := ""
	s["last"] = null
	if art:
		_power(s, b, -4)
		line = _career["art"] + "。"
		safe = true
		br = 2
		dmg = 12 # combat337 warrior art on a normal opponent.
	elif guard:
		line = "舉盾。"
		_sp(s, 1)
		_power(s, b, 1)
		br = 2 if move == "重" else 0
	elif command == "observe":
		line = _lines["note_9"]
		b["observe"] = true
		_power(s, b, 1)
	elif command == "attack" or special:
		if special: _sp(s, -int(_career["cost"]))
		_power(s, b, 1)
		var stat: String = _career["stat"] if special else "str"
		dmg = (int(rule["skillDie"]) * int(_career["dice"]) + int(_career["bonus"]) if special else int(rule["basic"])) + _mod(int(s["attr"][stat]))
		if _rank(s) >= int(rule["veteranRank"]): dmg += int(rule["veteran"])
		if move == "架" and not b["observe"]: dmg -= int(rule["block"])
		dmg = maxi(int(rule["floor"]), dmg)
		br = 2 if special else 1
		b["struck"] = true
		line = (_career["skill"] if special else "普通攻擊") + "。"
		b["observe"] = false
	else: return _reject(state, "Unknown combat command.")
	var broken: bool = int(b["poise"]) + br >= cap
	b["poise"] = 0 if broken else int(b["poise"]) + br
	if broken:
		safe = true
		_sp(s, 1)
		_power(s, b, 2)
		line += _lines["note_12"]
	if dmg > 0:
		if broken: dmg = ceili(dmg * 1.5)
		b["enemy"] = maxi(0,int(b["enemy"]) - dmg)
		line += "造成 " + str(dmg) + " 傷害。"
	# battle.finish occurs before the enemy counterattack. Gate the exact fresh
	# drill settlement explicitly rather than approximating later journal hooks.
	if b["enemy"] == 0:
		if not _allow_settlement: return _reject(state, "Victory settlement is outside this slice.")
		return _settle(state,s,b,line,"kill")
	var loss := 0 if move == "架" else (8 if move == "重" else 4) + int(_foe["extra"])
	if b["story350"]: loss = ceili(float(loss) * float(_chapter["story"]["damage"]) / 100.0)
	if safe: loss = 0
	if guard: loss = floori(loss / 2.0)
	loss = maxi(0, loss)
	s["hp"] = maxi(0, int(s["hp"]) - loss)
	line += "失去 " + str(loss) + " HP。" if loss > 0 else _lines["note_16"]
	if s["hp"] == 0:
		if not _allow_settlement: return _reject(state, "Defeat settlement is outside this slice.")
		return _settle(state,s,b,line,"loss")
	_note(b,line)
	b["turn"] += 1
	return {"ok":true,"state":s,"error":"","rngCalls":0}

func _note(b: Dictionary, line: String) -> void:
	b["log"]=line
	b["lines"].append("第 "+str(b["turn"])+_lines["note"]+line)
	if b["lines"].size()>30: b["lines"]=b["lines"].slice(-30)

func _empty_map(value: Variant) -> bool:
	return value is Dictionary and value.is_empty()

func _empty_list(value: Variant) -> bool:
	return value is Array and value.is_empty()

func _knowledge_flags(flags: Dictionary) -> Array:
	var projected: Array=[]
	for key in flags:
		if key is String and flags[key]==true and _derived_flag_re.search(key)!=null: projected.append(key)
	projected.sort()
	return projected

func _fresh_reason(s: Dictionary, report: bool = false, pending_story: bool = false) -> String:
	for group in ["flags","path","pack","life","web","quill","WorldState","Knowledge","PartyAndCast","VenusState","Arc1_Meta","ItemLedger","canon336","hidden","trait","attr"]:
		if not s.get(group) is Dictionary: return "Incomplete registered state: "+group
	if s.get("arc")!=null or s.get("ending")!=null or s.get("push337")!=null or s.get("job")!="戰士" or s["path"].get("track")!=null: return "Not an ordinary unspecialized warrior state."
	if s.get("place")!="yard" or s.get("day")!=1 or s.get("slot")!=0 or s.get("actions")!=0 or not s["flags"].get("registered",false): return "Settlement supports only the first registered daytime drill."
	for flag in s["flags"]:
		if (not _early_flags.has(flag) and not (report and flag=="Encounter_drill_Kill")) or not s["flags"][flag] is bool: return "Prior/unrecognized flags require full journal settlement."
		if str(flag).begins_with("seen_") and not s["flags"].get(str(flag).trim_prefix("seen_"),false): return "Unproven prologue memory flag."
	if not report and (s["path"].get("xp")!=0 or not _empty_list(s["path"].get("record")) or not _empty_list(s["path"].get("fights"))): return "Prior mastery/fight settlement is outside the proven scope."
	for key in ["bag","worn","sold","bought"]:
		if not _empty_map(s["pack"].get(key)): return "Prior equipment/inventory/trade requires a wider projection."
	if not _empty_list(s["pack"].get("book")): return "Prior ledger changes require full projection."
	for key in ["left","work","used"]:
		if not _empty_map(s["life"].get(key)): return "Prior companion/work state requires full projection."
	for key in ["team","diary","outbound"]:
		if not _empty_list(s["life"].get(key)): return "Prior companion state requires full projection."
	if not s.get("web") is Dictionary or not s.get("quill") is Dictionary: return "Missing early city state."
	for key in ["visits","cases","posts","locals"]:
		if not _empty_map(s["web"].get(key)): return "Prior visits/quests require full journal projection."
	if not s["web"].get("renown") is Dictionary or not _keys(s["web"]["renown"],["guild"]): return "Prior faction changes are outside the proven scope."
	for key in ["tags","done","bonds"]:
		if not _empty_map(s["quill"].get(key)): return "Prior custom event changes are outside the proven scope."
	var w: Dictionary=s["WorldState"]
	if (not report and not _empty_map(w.get("encounters"))) or not _empty_list(w.get("shortUsed")) or w.get("day")!=1 or w.get("slot")!="day" or w.get("short_slot_left")!=1 or w.get("venus_detachment_stage")!=1: return "Previous encounter/time projection requires full journal."
	if not s.get("Knowledge") is Dictionary or not s.get("PartyAndCast") is Dictionary or not s.get("VenusState") is Dictionary or not s.get("Arc1_Meta") is Dictionary or not s.get("ItemLedger") is Dictionary or not s.get("canon336") is Dictionary: return "Missing journal groups."
	var flags: Array=_knowledge_flags(s["flags"])
	if s["Knowledge"].get("flags")!=flags or s["PartyAndCast"].get("carry_flags")!=flags or not _empty_list(s["PartyAndCast"].get("npcs_key")) or not _empty_list(s["VenusState"].get("ext_flags")): return "Unsynchronized early derived flags."
	if s["VenusState"].get("venus_consent")!=0 or not _empty_map(s["VenusState"].get("consent_sources")) or (s["Arc1_Meta"].get("difficulty")!=w["difficulty"] and not (pending_story and s["Arc1_Meta"].get("difficulty")=="iron_blood" and w["difficulty"]=="story")): return "Unverified early consent/difficulty ledger."
	if not s.get("hidden") is Dictionary or not _between(s["hidden"].get("rep"),0,100) or not s.get("trait") is Dictionary or not s.get("history") is Array or s["history"].is_empty(): return "Invalid history/personality state."
	return ""
 
func _terminal_reason(s: Dictionary) -> String:
	var fresh:=_fresh_reason(s)
	if not fresh.is_empty(): return fresh
	var last: Variant=s["history"].back()
	if not last is Dictionary or last.get("place")!="yard" or last.get("at")!=0 or last.get("scene")!="交鋒・"+_foe["name"] or last.get("text")!=_shared.content.get("dialogue",{}).get("combatScene",{}).get("drill"): return "Cannot establish real ordinary-drill entry history."
	if _systems.get("routes337",{}).get("drill")!="drill" or not _shared.content.get("dialogue",{}).get("reportTrial",{}).get("note") is String: return "Unsupported drill settlement definitions."
	return ""

func _settle(before: Dictionary, s: Dictionary, b: Dictionary, line: String, mode: String) -> Dictionary:
	var why:=_terminal_reason(before)
	if not why.is_empty(): return _reject(before,why)
	if not mode in ["kill","loss","leave"]: return _reject(before,"Unsupported terminal mode.")
	_note(b,line)
	# Source: combat337.finish; recordRoute337; reportTrial; earn; persona.
	# install337 specifically clears ordinary drill gold, and this actor has
	# no previous route/record. derive336 is unchanged by the first drill on
	# this restricted state; journal337/350 change the verified Encounter flag
	# projection only. Never rebuild later state with the early projector.
	var out: String="win" if mode=="kill" else mode
	if mode=="kill":
		s["WorldState"]["encounters"]["drill"]="kill"
		s["flags"]["Encounter_drill_Kill"]=true
		s["hidden"]["rep"]=mini(100,int(s["hidden"]["rep"])+2)
	var amount: int=4 if out=="win" else (2 if out=="loss" else 0)
	var xp: int=mini(10-int(s["path"]["xp"]),amount)
	var was: int=_rank(s)
	if xp>0:
		s["path"]["xp"]+=xp
		s["path"]["record"].append({"note":_foe["name"],"delta":xp})
		if was<3 and _rank(s)>=3:
			s["maxhp"]+=3
			if s["hp"]>0: s["hp"]+=3
		if was<4 and _rank(s)>=4:
			s["maxsp"]+=1
			s["sp"]+=1
	var name: String={"win":"擊敗","loss":"落敗","leave":"撤離"}[out]
	var summary: String=_foe["name"]+" · "+name+" · "+str(b["turn"])+" 回合"
	if xp>0: summary+=_shared.content["dialogue"]["reportTrial"]["note"]+str(xp)
	s["path"]["fights"].append({"kind":"drill","outcome":out,"summary":summary,"lines":b["lines"].duplicate(true),"mode":mode,"loot":0})
	s["hp"]=s["maxhp"]
	s["sp"]=s["maxsp"]
	_shared.last_error=""
	var person: String=_shared.persona(s)
	if person.is_empty() or not _shared.last_error.is_empty(): return _reject(before,"Unsupported personality at settlement.")
	s["history"].append({"at":s["actions"],"place":s["place"],"scene":"戰鬥紀錄","text":summary,"person":person,"result":s["last"]})
	s["battle"]=null
	s["node"]="report"
	var flags: Array=_knowledge_flags(s["flags"])
	s["Knowledge"]["flags"]=flags
	s["PartyAndCast"]["carry_flags"]=flags.filter(func(x):return not x.begins_with("Ext_"))
	s["PartyAndCast"]["npcs_key"]=flags.filter(func(x):return x.begins_with("NPC_"))
	s["VenusState"]["ext_flags"]=flags.filter(func(x):return x.begins_with("Ext_"))
	return {"ok":true,"state":s,"error":"","rngCalls":0}

## The optional G2c flow uses the live city source option, not a fabricated
## trial ID. Only ordinary training, cancel, deterministic battle and the
## actual report return are enabled; advanced/spare remain explicit refusals.
func _flow_stats(s: Dictionary) -> bool:
	# Proven warrior/motive have only the source career attribute increment.
	# Reject edited attributes, skills, max resources, or gold rather than
	# opening the route to a synthetic or prior-progress state.
	var initial: Dictionary=_systems.get("initial",{})
	var attrs: Dictionary=_shared.normalized(initial.get("attr",{}))
	var career: Dictionary={}
	var motive: Dictionary={}
	for choice in _shared.rows.get("guild",{}).get("choices",[]):
		if choice.get("choiceId")=="guild.01": career=choice
	for choice in _shared.rows.get("guild2",{}).get("choices",[]):
		if choice.get("choiceId")=="guild2.01": motive=choice
	if attrs.is_empty() or career.is_empty() or motive.is_empty() or not career.get("skill") is String: return false
	for key in career.get("attr",{}):
		if not attrs.has(key) or not _integer(career["attr"][key]): return false
		attrs[key]=int(attrs[key])+int(career["attr"][key])
	if career.get("gold",0)!=0 or motive.get("gold",0)!=0 or not motive.get("attr",{}).is_empty() or motive.has("skill"): return false
	if attrs.get("con")!=initial.get("attr",{}).get("con"): return false
	return s.get("attr")==attrs and s.get("skills")==[career["skill"]] and s.get("maxhp")==initial.get("maxhp") and s.get("maxsp")==initial.get("maxsp") and s.get("gold")==initial.get("gold") and s.get("pack",{}).get("opening")==initial.get("gold")

func _flow_registration_history(s: Dictionary, tail: int) -> bool:
	# The proven flow comes from G1 and the source warrior + first motive,
	# not an arbitrary imported or synthetic combat state. Free map visits
	# do not write history; canceled introductions may repeat harmlessly.
	var guild: Dictionary=_shared.rows.get("guild",{})
	var guild2: Dictionary=_shared.rows.get("guild2",{})
	var career: Dictionary={}
	var motive: Dictionary={}
	for option in guild.get("choices",[]):
		if option.get("choiceId")=="guild.01" and option.get("job")=="戰士": career=option
	for option in guild2.get("choices",[]):
		if option.get("choiceId")=="guild2.01": motive=option
	if career.is_empty() or motive.is_empty() or not guild.get("title") is String or not guild2.get("title") is String: return false
	var history: Array=s["history"]
	var registration_end: int=-1
	for i in range(history.size()-1-tail):
		var first: Variant=history[i]
		var second: Variant=history[i+1]
		if not first is Dictionary or not second is Dictionary: return false
		if first.get("scene")==guild["title"] and first.get("text")==career.get("text") and second.get("scene")==guild2["title"] and second.get("text")==motive.get("text"):
			if registration_end>=0 or i<6 or i>9: return false
			for j in range(i+2):
				var row: Variant=history[j]
				if not row is Dictionary or row.get("at")!=0 or row.get("time")!=0 or row.get("place")!="guild" or row.get("result")!=null: return false
			registration_end=i+1
	if registration_end<0: return false
	# The district introduction is checked against the actual hub option.
	var probe: Dictionary=s.duplicate(true)
	probe["node"]="hub"
	probe["battle"]=null
	probe["flags"].erase("drill")
	# The returned hub may retain terminal encounter flags, so use the
	# source city choice from an initial clone, never a hash fixture.
	probe["flags"].erase("Encounter_drill_Kill")
	var city: Dictionary=_city.view(probe)
	if not city.get("ok",false): return false
	var intro_label: String=""
	for option in city["scene"]["options"]:
		if option["selector"]=={"kind":"choice","choiceId":"hub.yard.drill"}: intro_label=option["label"]
	if intro_label.is_empty(): return false
	for i in range(registration_end+1,history.size()-tail):
		var row: Variant=history[i]
		if not row is Dictionary or row.get("at")!=0 or row.get("place")!="yard" or row.get("time")!=0 or row.get("scene")!=city["scene"]["title"] or row.get("result")!=null or row.get("text")!=intro_label: return false
	return true

func _flow_reason(s: Dictionary, expected_node: String) -> String:
	if not _allow_flow or not _flow_source_ready: return "Ordinary drill flow is not enabled."
	if s.get("node")!=expected_node or s.get("battle")!=null or s.get("last")!=null: return "Invalid ordinary-drill scene boundary."
	var why:=_fresh_reason(s,expected_node=="report",expected_node=="hub")
	if not why.is_empty(): return why
	if not _flow_stats(s): return "Unverified registered attributes, skills, resources or gold."
	if not _flow_registration_history(s,2 if expected_node=="report" else 0): return "Unsupported registration or prior story history."
	for key in _shared.rules.get("base",{}):
		if not _integer(s["hidden"].get(key)): return "Malformed personality state."
	if not s.get("WorldState",{}).get("difficulty") in ["iron_blood","story"]: return "Unsupported difficulty."
	if not _between(s.get("maxhp"),1,MAX_SAFE) or s.get("hp")!=s.get("maxhp") or not _between(s.get("maxsp"),0,MAX_SAFE) or s.get("sp")!=s.get("maxsp"): return "Only unspent fresh health and spirit are supported."
	if not _between(s["attr"].get("str"),1,20) or not _between(s["attr"].get(_career["stat"]),1,20): return "Invalid registered warrior attributes."
	if expected_node!="report" and (s["flags"].get("drill",false) or s.get("energy337")!=0): return "Drill was already started or initial energy is not fresh."
	if expected_node=="report" and s["flags"].get("drill")!=true: return "No ordinary-drill completion flag."
	if not s.get("news") is Array or s["news"].is_empty(): return "Missing initial city headlines."
	var clock: Dictionary=_city.clock_projection(s)
	if not clock.get("ok",false) or clock.get("state")!=s: return "Unverified clock projection."
	return ""

func _record_step(s: Dictionary, title: String, text: String) -> bool:
	_shared.last_error=""
	var person: String=_shared.persona(s)
	if person.is_empty() or not _shared.last_error.is_empty(): return false
	s["history"].append({"at":s["actions"],"place":s["place"],"time":0,"scene":title,"text":text,"person":person,"result":null})
	return true

func _flow_fail(why: String) -> Dictionary:
	return {"ok":false,"supported":false,"reason":why,"error":why}

func entry_status(state: Dictionary, selector: Dictionary) -> Dictionary:
	var why:=_flow_reason(state,"hub")
	if not why.is_empty(): return _flow_fail(why)
	if selector!={"kind":"choice","choiceId":"hub.yard.drill"}: return _flow_fail("Unknown drill entry selector.")
	var city: Dictionary=_city.view(state)
	if not city.get("ok",false): return _flow_fail("Unverified yard hub.")
	for option in city["scene"]["options"]:
		if option["selector"]==selector and option.get("available",false):
			var raw: Variant=option.get("source")
			if not raw is Dictionary or raw.get("to")!="drill" or not _keys(raw,["choiceId","text","to","hint"]): return _flow_fail("Unsupported authored drill entry fields.")
			return {"ok":true,"supported":true,"reason":"","error":"","title":city["scene"]["title"],"label":option["label"]}
	return _flow_fail("Ordinary drill is not offered at this yard hub.")

func enter(state: Dictionary, selector: Dictionary, _rng: Callable = Callable()) -> Dictionary:
	var capability:=entry_status(state,selector)
	if not capability["ok"]: return _reject(state,capability["error"])
	var next: Dictionary=_shared.normalized(state)
	if not _record_step(next,capability["title"],capability["label"]): return _reject(state,"Unverified entry personality.")
	next["node"]="drill"
	next["Arc1_Meta"]["difficulty"]=next["WorldState"]["difficulty"]
	return {"ok":true,"state":next,"error":"","rngCalls":0}

func _drill_history_valid(state: Dictionary) -> bool:
	# Verify that the last history record is the real live yard introduction.
	var before: Dictionary=state.duplicate(true)
	var entered: Variant=before["history"].pop_back()
	if not entered is Dictionary or before["history"].is_empty(): return false
	before["node"]="hub"
	var cap:=entry_status(before,{"kind":"choice","choiceId":"hub.yard.drill"})
	return cap["ok"] and entered.get("text")==cap["label"] and entered.get("scene")==cap["title"] and entered.get("at")==0 and entered.get("place")=="yard" and entered.get("time")==0 and entered.get("result")==null

func _dynamic(to: String, occurrence: int) -> Dictionary:
	return {"kind":"dynamic","key":null,"to":to,"occurrence":occurrence}

func _drill_view(state: Dictionary) -> Dictionary:
	var why:=_flow_reason(state,"drill")
	if not why.is_empty() or not _drill_history_valid(state): return {"ok":false,"scene":{},"error":why if not why.is_empty() else "Unverified opening history."}
	var c: Dictionary=_shared.content["dialogue"]["combatScene"]
	var f: Dictionary=_shared.content["dialogue"]["flow337"]
	return {"ok":true,"error":"","scene":{"node":"drill","title":"交鋒・"+_foe["name"],"speaker":"敘事","text":_base_trial["intro"]+"\n"+f["drillRule"],"actorIds":["hero","drill"],"options":[
		{"selector":_dynamic("battle",0),"label":c["drill"],"hint":f["drill"],"available":true,"supported":true,"reason":""},
		{"selector":_dynamic("hub",0),"label":f["drill_2"],"hint":f["drill_3"],"available":true,"supported":false,"reason":"Spare settlement is not implemented."},
		{"selector":_dynamic("battle",1),"label":f["advancedDrill"],"hint":f["note"]+" · "+f["drillReward"],"available":true,"supported":false,"reason":"Advanced multi-round drill is not implemented."},
		{"selector":_dynamic("hub",1),"label":c["drill_7"],"available":true,"supported":true,"reason":""}]}}

func _drill_apply(state: Dictionary, selector: Dictionary) -> Dictionary:
	var scene:=_drill_view(state)
	if not scene["ok"]: return _reject(state,scene["error"])
	var next: Dictionary=_shared.normalized(state)
	if selector==_dynamic("hub",1):
		next["node"]="hub"
	elif selector==_dynamic("battle",0):
		var label: String=scene["scene"]["options"][0]["label"]
		next["flags"]["drill"]=true
		if not _record_step(next,scene["scene"]["title"],label): return _reject(state,"Unverified battle entry personality.")
		next["node"]="battle"
		var story: bool=next["WorldState"]["difficulty"]=="story"
		if story: next["energy337"]=maxi(int(next["energy337"]),int(_chapter["story"]["openingEnergy"]))
		var enemy:=_max_enemy(story)
		next["battle"]={"kind":"drill","story350":story,"enemy":enemy,"maxEnemy":enemy,"turn":1,"log":_foe["line"],"observe":false,"poise":0,"energy":next["energy337"],"lines":[]}
		var reason:=_reason(next)
		if not reason.is_empty(): return _reject(state,reason)
		if not _terminal_reason(next).is_empty(): return _reject(state,"Ordinary drill entry cannot prove settlement scope.")
	else: return _reject(state,"Unsupported or nonexistent drill option.")
	return {"ok":true,"state":next,"error":"","rngCalls":0}

func _report_return(state: Dictionary,selector: Dictionary) -> Dictionary:
	var why:=_flow_reason(state,"report")
	if not why.is_empty(): return _reject(state,why)
	var report:=_report_view(state)
	if not report["ok"] or selector!=_dynamic("hub",0): return _reject(state,"Unverified report return.")
	var next: Dictionary=_shared.normalized(state)
	next["node"]="hub"
	return {"ok":true,"state":next,"error":"","rngCalls":0}

func _report_view(state: Dictionary) -> Dictionary:
	if not _allow_settlement or state.get("battle")!=null or not state.get("path") is Dictionary or not state["path"].get("fights") is Array or state["path"]["fights"].size()!=1:
		return {"ok":false,"scene":{},"error":"Unverified report state."}
	var r: Variant=state["path"]["fights"][0]
	if not r is Dictionary or r.get("kind")!="drill" or not r.get("outcome") in ["win","loss","leave"]: return {"ok":false,"scene":{},"error":"Unverified drill report."}
	var out: String=r["outcome"]
	var mode: String="kill" if out=="win" else out
	var xp: int=4 if out=="win" else (2 if out=="loss" else 0)
	var records: Array=[{"note":_foe["name"],"delta":xp}] if xp>0 else []
	if state.get("place")!="yard" or state.get("day")!=1 or state.get("actions")!=0 or state.get("slot")!=0 or state.get("job")!="戰士" or state.get("hp")!=state.get("maxhp") or state.get("sp")!=state.get("maxsp") or state["path"].get("xp")!=xp or state["path"].get("record")!=records or r.get("mode")!=mode or r.get("loot")!=0 or not r.get("lines") is Array or r["lines"].is_empty():
		return {"ok":false,"scene":{},"error":"Inconsistent source settlement state."}
	if not state.get("flags") is Dictionary or not state.get("WorldState") is Dictionary or not state.get("Knowledge") is Dictionary or not state.get("PartyAndCast") is Dictionary or not state.get("history") is Array or state["history"].is_empty(): return {"ok":false,"scene":{},"error":"Missing report ledger."}
	if state["WorldState"].get("encounters")!=({"drill":"kill"} if out=="win" else {}) or state["flags"].get("Encounter_drill_Kill",false)!=(out=="win"): return {"ok":false,"scene":{},"error":"Report outcome and encounter disagree."}
	var flags: Array=_knowledge_flags(state["flags"])
	if state["Knowledge"].get("flags")!=flags or state["PartyAndCast"].get("carry_flags")!=flags: return {"ok":false,"scene":{},"error":"Report and journal flags disagree."}
	var log: Variant=r["lines"].back()
	if not log is String or not log.begins_with("第 "): return {"ok":false,"scene":{},"error":"Malformed terminal turn record."}
	var turn_text: String=log.substr(2).get_slice(_lines["note"],0)
	if not turn_text.is_valid_int() or int(turn_text)<1: return {"ok":false,"scene":{},"error":"Malformed terminal turn number."}
	var summary: String=_foe["name"]+" · "+{"win":"擊敗","loss":"落敗","leave":"撤離"}[out]+" · "+turn_text+" 回合"
	if xp>0: summary+=_shared.content["dialogue"]["reportTrial"]["note"]+str(xp)
	var history: Variant=state["history"].back()
	if r.get("summary")!=summary or not history is Dictionary or history.get("scene")!="戰鬥紀錄" or history.get("text")!=summary or history.get("at")!=0 or history.get("place")!="yard": return {"ok":false,"scene":{},"error":"Terminal report and history disagree."}
	var lines: Dictionary=_shared.content.get("dialogue",{}).get("combatScene",{})
	var text: Variant=lines.get("report") if r["outcome"]=="leave" else _base_trial.get(r["outcome"])
	if not text is String or not lines.get("report_2") is String: return {"ok":false,"scene":{},"error":"Unknown report text."}
	return {"ok":true,"scene":{"node":"report","title":"交鋒・"+_foe["name"],"speaker":"敘事","text":text,"actorIds":["hero","drill"],"options":[{"selector":{"kind":"dynamic","key":null,"to":"hub","occurrence":0},"label":lines["report_2"],"available":true,"supported":_allow_flow and _flow_reason(state,"report").is_empty(),"reason":"" if _allow_flow and _flow_reason(state,"report").is_empty() else "Report-to-hub transition is not implemented or unverified."}]},"error":""}

func apply(state: Dictionary, selector: Dictionary, _rng: Callable = Callable()) -> Dictionary:
	if state.get("node")=="drill" and _allow_flow: return _drill_apply(state,selector)
	if state.get("node")=="report" and _allow_flow: return _report_return(state,selector)
	var why: String = _reason(state)
	if why.is_empty() and _allow_flow:
		why=_terminal_reason(state)
		if why.is_empty() and (not _flow_stats(state) or not _flow_registration_history(state,1)): why="Unsupported battle history or statistics."
	if not why.is_empty(): return _reject(state, why)
	if selector.size()!=2 or selector.get("kind")!="battle" or not selector.get("commandId") is String or not COMMANDS.has(selector["commandId"]):
		return _reject(state,"Only explicit known battle commands are supported.")
	return _turn(state,selector["commandId"])

func view(state: Dictionary) -> Dictionary:
	if state.get("node")=="report": return _report_view(state)
	if state.get("node")=="drill" and _allow_flow: return _drill_view(state)
	if state.get("node")=="hub" and _allow_flow: return _city.view(state)
	var why: String = _reason(state)
	if why.is_empty() and _allow_flow:
		why=_terminal_reason(state)
		if why.is_empty() and (not _flow_stats(state) or not _flow_registration_history(state,1)): why="Unsupported battle history or statistics."
	if not why.is_empty(): return {"ok":false,"scene":{},"error":why}
	var options: Array = []
	for command in COMMANDS:
		var available: bool = _available(state,command)
		var outcome: Dictionary = _turn(state,command)
		options.append({"selector":{"kind":"battle","commandId":command},"label":_label(command),"available":available,"supported":outcome["ok"],"reason":outcome["error"]})
	# The current source localStage replaces the regular drill cast with hero.
	return {"ok":true,"scene":{"node":"battle","title":"交鋒・"+_foe["name"],"speaker":"敘事","text":_foe["line"],"actorIds":["hero"],"options":options},"error":""}

## Source-backed standalone draw337 check core for an empty worn equipment map.
## This does NOT execute a choice or implement near-miss expenditure/settlement.
func draw_check(state: Dictionary, roll: Dictionary, rng: Callable) -> Dictionary:
	var fail = {"ok":false,"result":{},"error":"Unsupported gearless check input.","rngCalls":0}
	if not _ready or not _gearless(state) or not rng.is_valid() or not _keys(roll,["stat","skill","dc","adv","bonus"]): return fail
	if not state.get("attr") is Dictionary or not state.get("flags") is Dictionary or not state.get("skills") is Array or not state.get("node") is String: return fail
	var stat: Variant = roll.get("stat")
	var skill: Variant = roll.get("skill")
	if not stat is String or not _systems["stats"].has(stat) or not _between(state["attr"].get(stat),1,20) or not skill is String or not _integer(roll.get("dc")): return fail
	if roll.has("adv") and not roll["adv"] is bool: return fail
	if roll.has("bonus") and not _integer(roll["bonus"]): return fail
	var rule: Dictionary = _systems["checks"]
	var tag: String = rule["advantageFlags"].get(state["node"],"")
	var adv: bool = roll.get("adv",false) or (not tag.is_empty() and bool(state["flags"].get(tag,false)))
	var num: int = int(rule["advantage"] if adv else rule["normal"])
	var dice: Array = []
	for i in range(num):
		var raw: Variant = rng.call()
		if not (raw is float or raw is int) or not is_finite(float(raw)) or raw < 0 or raw > 1:
			return {"ok":false,"result":{},"error":"Invalid injected RNG value.","rngCalls":i+1}
		dice.append(mini(int(rule["sides"]),1+floori(float(raw)*int(rule["sides"]))))
	var kept: Array = dice.duplicate()
	kept.sort()
	kept.reverse()
	var total_roll := 0
	for i in range(int(rule["keep"])): total_roll += int(kept[i])
	var bonus: int = int(roll["bonus"]) if roll.has("bonus") else _mod(int(state["attr"][stat])) + (int(rule["trained"]) if state["skills"].has(skill) else 0)
	var dc: int = int(roll["dc"])
	var total: int = total_roll + bonus
	var margin: int = total - dc
	return {"ok":true,"result":{"dice":dice,"roll":total_roll,"bonus":bonus,"total":total,"dc":dc,"margin":margin,"result":"特殊成功" if margin>=int(rule["special"]) else ("成功" if margin>=0 else "失敗"),"label":_systems["stats"][stat]+"・"+skill},"error":"","rngCalls":num}
