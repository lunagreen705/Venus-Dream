extends SceneTree

const EconomyEngine = preload("res://runtime/chapter1/economy.gd")
var failure: String = ""
var calls: int = 0
const STATS = ["hit","damage","skillHit","skillDamage","ac","resist","wis","cha","int"]
const COMPARE = ["gold","hp","sp","energy337","pack","battle","ItemLedger","node","place","actions","day","slot","flags"]

func _initialize() -> void:
	call_deferred("_run")

func _need(ok: bool,msg: String) -> bool:
	if not ok and failure.is_empty(): failure=msg
	return ok

func _json(file: String) -> Variant:
	var f=FileAccess.open(file,FileAccess.READ)
	if f==null: return null
	var parser=JSON.new()
	if parser.parse(f.get_as_text())!=OK: return null
	return parser.data

func _equal(a: Variant,b: Variant) -> bool:
	if ((a is int or a is float) and (b is int or b is float)): return a==b
	if typeof(a)!=typeof(b): return false
	if a is Dictionary:
		if a.size()!=b.size(): return false
		for k in a:
			if not b.has(k) or not _equal(a[k],b[k]): return false
		return true
	if a is Array:
		if a.size()!=b.size(): return false
		for i in range(a.size()):
			if not _equal(a[i],b[i]): return false
		return true
	return a==b

func _project(s: Dictionary) -> Dictionary:
	var p: Dictionary={}
	for k in COMPARE:
		if s.has(k): p[k]=s[k]
	return p

func _rng() -> float:
	calls+=1
	return 0.5

func _run() -> void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=4 or args[0]!="--snapshot" or args[2]!="--fixture":
		printerr("Usage: --snapshot JSON --fixture ORACLE.json"); quit(1); return
	var book=_json(args[1])
	var f=_json(args[3])
	if not _need(book is Dictionary and f is Dictionary and f.get("format")=="venus-chapter1-economy-parity" and f.get("schemaVersion")==1,"invalid fixture/snapshot"):
		_finish(); return
	if not _need(FileAccess.get_sha256(args[1])==f["source"]["snapshotSha256"],"oracle snapshot hash mismatch"):
		_finish(); return
	var engine=EconomyEngine.new(book)
	if not _need(engine.ready(),"economy init failed"):
		_finish(); return
	var good=0
	var denied=0
	for row in f["records"]:
		var state: Dictionary=row["input"]
		var before=state.duplicate(true)
		var s: Dictionary=row["selector"]
		var result=engine.apply(state,s,Callable(self,"_rng"))
		if not _need(_equal(state,before),"input mutated: "+row["name"]): break
		if not _need(result["ok"]==row["ok"],"allowed mismatch: "+row["name"]+" / "+result["error"]): break
		# Unknown operation is explicitly unsupported; actual source also rejects it.
		if not _need(s["op"]=="arbitrary" or result["error"]==row["error"],"error mismatch: "+row["name"]+" / "+result["error"]+" <> "+row["error"]): break
		if not _need(_equal(_project(result["state"]),row["expected"]),"state mismatch: "+row["name"]): 
			for k in COMPARE:
				if not _equal(result["state"].get(k),row["expected"].get(k)):
					printerr("  mismatch field "+k)
			break
		if not _need(result["rngCalls"]==0,"economy unexpectedly consumed RNG"): break
		var actual: Dictionary=result["state"]
		if not _need(engine.qty(actual,s["itemId"])==row["quote"]["qty"],"quantity mismatch: "+row["name"]): break
		if not _need(engine.remaining_profit(actual)==row["quote"]["remainingProfit"],"daily trade profit mismatch: "+row["name"]): break
		for k in STATS:
			if not _need(engine.gear_bonus(actual,k)==row["quote"]["gear"][k],"gear modifier mismatch: "+row["name"]+" "+k): break
		if not failure.is_empty(): break
		if result["ok"]:
			good+=1
		else:
			denied+=1
	if not failure.is_empty(): _finish(); return
	var s: Dictionary=f["records"][0]["input"]
	var inv=engine.inventory(s)
	if not _need(inv["ok"] and inv["scene"]["gold"]==s["gold"] and inv["scene"]["options"].size()>0,"inventory view missing"):
		_finish();return
	for opt in inv["scene"]["options"]:
		if not _need(opt["available"]==engine.allowed(s,opt["selector"]["op"],opt["selector"]["itemId"]).is_empty(),"inventory availability mismatch"):
			_finish();return
	var before=s.duplicate(true)
	var bad=engine.apply(s,{"kind":"transact","op":"buy","itemId":"bread","price":0},Callable(self,"_rng"))
	if not _need(not bad["ok"] and _equal(s,before) and _equal(bad["state"],before),"forged UI price accepted"):
		_finish();return
	var arc=s.duplicate(true);arc["arc"]={"part":2}
	var blocked=engine.apply(arc,{"kind":"transact","op":"buy","itemId":"bread"},Callable(self,"_rng"))
	if not _need(not blocked["ok"] and _equal(blocked["state"],arc),"chapter two trade not fail closed"):
		_finish();return
	if not _need(calls==0 and good==int(f["coverage"]["valid"]) and denied==int(f["coverage"]["rejected"]),"coverage/RNG mismatch"):
		_finish();return
	print("PASS Godot chapter-one economy against actual JS ",good," accepted / ",denied," rejected transactions, zero RNG, atomic input, inventory and forged selector checks")
	_finish()

func _finish() -> void:
	if not failure.is_empty(): printerr(failure)
	quit(0 if failure.is_empty() else 1)
