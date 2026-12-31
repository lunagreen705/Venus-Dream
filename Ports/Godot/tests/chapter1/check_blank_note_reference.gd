extends SceneTree
## Actual source replay. Hash fixture is assertion input, not runtime data.
const Chapter=preload("res://runtime/chapter1/engine.gd")
const Journey=preload("res://runtime/journey/state.gd")
var failed:String=""
var rng_values:Array=[]
var rng_index:int=0
var refusals:int=0
var transitions:int=0
func _initialize()->void:call_deferred("_run")
func check(ok:bool,msg:String)->bool:
	if not ok and failed.is_empty():failed=msg
	return ok
func digest(v:Variant)->String:return JSON.stringify(v).sha256_text()
func rng()->float:
	rng_index+=1
	if rng_index>rng_values.size():
		failed="Unexpected RNG draw"
		return -1.0
	return float(rng_values[rng_index-1])
func same(state:Dictionary,expected:Dictionary,label:String)->bool:
	if not check(state.size()==expected["groups"].size(),"State group number mismatch "+label):return false
	for key in expected["groups"]:
		if not check(state.has(key) and digest(state[key])==expected["groups"][key],"State group mismatch "+label+"/"+key):return false
	return check(digest(state)==expected["whole"],"Whole state mismatch "+label)
func refuse(engine:RefCounted,state:Dictionary,selector:Dictionary)->bool:
	var before:String=digest(state);rng_values=[];rng_index=0
	var result:Dictionary=engine.apply(state,selector,rng)
	if not check(not result.get("ok",false) and digest(state)==before and rng_index==0,"Unverified command mutated or consumed RNG"):return false
	refusals+=1
	return true
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Need private source snapshot and hash-only oracle");quit(1);return
	var file=FileAccess.open(args[1],FileAccess.READ)
	if file==null:printerr("Missing reference");quit(1);return
	var fixture:Dictionary=JSON.parse_string(file.get_as_text())
	if not check(fixture.get("format")=="venus-g2-blank-note-source-parity" and fixture.get("schemaVersion")==1 and fixture["steps"].size()==31,"Wrong source fixture"):_finish();return
	var engine=Chapter.new()
	if not check(engine.load_snapshot(args[0],fixture["source"]["snapshotSha256"]),engine.last_error):_finish();return
	var entered:Dictionary=engine.enter_from_g1(fixture["prologue"])
	if not check(entered.get("ok",false),"Actual native prologue replay rejected"):_finish();return
	var state:Dictionary=entered["state"]
	for i in range(fixture["prologue"].size(),fixture["steps"].size()):
		var step:Dictionary=fixture["steps"][i];var sel:Dictionary=step["selector"].duplicate(true)
		if sel.get("kind")=="visit":sel={"kind":"visit","placeId":sel["place"]}
		var label=str(i)+" "+JSON.stringify(sel)
		if not same(state,step["before"],label+" before"):_finish();return
		if not check(not engine.eligible_for_arc(state),"Premature journey admission"):_finish();return
		if not refuse(engine,state,{"kind":"choice","choiceId":"unverified.blank-note"}) or not refuse(engine,state,{"kind":"source-link","id":"not-a-source-link"}):_finish();return
		rng_values=step["rng"];rng_index=0
		var old:String=digest(state);var result:Dictionary=engine.apply(state,sel,rng)
		if not check(result.get("ok",false),"Actual native command rejected "+label+" "+result.get("error","")) or not check(rng_index==rng_values.size() and result.get("rngCalls",-1)==rng_index,"RNG replay differs "+label) or not check(digest(state)==old,"Input mutation "+label):_finish();return
		state=result["state"]
		if not same(state,step["after"],label+" after"):_finish();return
		transitions+=1
	if not check(state["node"]=="end" and state["Knowledge"]["blank_note"]==true and state["ending"]=="醒來的人" and engine.eligible_for_arc(state),"Actual blank-note Awake terminal or admission missing") or not same(state,fixture["endpoint"]["state"],"terminal"):_finish();return
	# Journey begin_from_chapter1 must separately accept the exact new terminal.
	_finish()
func _finish()->void:
	if failed.is_empty():
		print("PASS genuine native blank-note source chain with ",transitions," actual post-prologue commands, ",refusals," atomic refusals and exact source RNG/group/whole-state hashes; actual Awake terminal blank-note eligibility")
		quit(0)
	else:
		printerr("FAIL blank-note: ",failed)
		quit(1)
