extends RefCounted
## G2 combat slice: ordinary drill, unarmed unspecialized warrior, no party.
## Source: combat337.js:33-65, 67-211; world338.js:39-65; ledger337.js:124-131.
## Nonterminal turns only. Settlement/registration/entrance, other jobs,
## equipment, companions, advanced drills, and mid-fight difficulty changes
## require the shared chapter state hooks before they can safely be enabled.
const State = preload("res://runtime/chapter1/state.gd")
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

func _init(book: Dictionary) -> void:
	_shared = State.new(book)
	if book.get("format") != "venus-dream" or book.get("schemaVersion") != 1 or book.get("version") != "3.7.5": return
	var content: Variant = book.get("content")
	var project: Variant = book.get("project")
	if not content is Dictionary or not project is Dictionary: return
	if not content.get("systems") is Dictionary or not content.get("chapter") is Dictionary or not content.get("dialogue") is Dictionary: return
	_systems = content["systems"]
	_chapter = content["chapter"]
	_lines = content["dialogue"].get("battle", {})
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
	for k in ["note", "note_9", "note_12", "note_16"]:
		if not _lines.get(k) is String: return
	for threshold in _systems["thresholds"]:
		if not _integer(threshold): return
	_ready = true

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
	if command == "retreat": return _reject(state, "Retreat settlement is outside this slice.")
	var s: Dictionary = _shared.normalized(state)
	var b: Dictionary = s["battle"]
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
	# Source battle.finish changes reports, experience, journal and encounter
	# flags. Never approximate this cross-domain transactional settlement.
	if b["enemy"] == 0: return _reject(state, "Victory settlement is outside this slice.")
	var loss := 0 if move == "架" else (8 if move == "重" else 4) + int(_foe["extra"])
	if b["story350"]: loss = ceili(float(loss) * float(_chapter["story"]["damage"]) / 100.0)
	if safe: loss = 0
	if guard: loss = floori(loss / 2.0)
	loss = maxi(0, loss)
	s["hp"] = maxi(0, int(s["hp"]) - loss)
	line += "失去 " + str(loss) + " HP。" if loss > 0 else _lines["note_16"]
	if s["hp"] == 0: return _reject(state, "Defeat settlement is outside this slice.")
	b["log"] = line
	b["lines"].append("第 " + str(b["turn"]) + _lines["note"] + line)
	if b["lines"].size() > 30: b["lines"] = b["lines"].slice(-30)
	b["turn"] += 1
	return {"ok":true,"state":s,"error":"","rngCalls":0}

func apply(state: Dictionary, selector: Dictionary, _rng: Callable = Callable()) -> Dictionary:
	var why: String = _reason(state)
	if not why.is_empty(): return _reject(state, why)
	if selector.size()!=2 or selector.get("kind")!="battle" or not selector.get("commandId") is String or not COMMANDS.has(selector["commandId"]):
		return _reject(state,"Only explicit known battle commands are supported.")
	return _turn(state,selector["commandId"])

func view(state: Dictionary) -> Dictionary:
	var why: String = _reason(state)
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
