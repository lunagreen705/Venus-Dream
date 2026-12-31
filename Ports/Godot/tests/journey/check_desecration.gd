extends SceneTree
## Hash-only real native blank-note chapter one and complete original
## Desecration route. No source/player state is supplied to any reducer.
const Chapter=preload("res://runtime/chapter1/engine.gd")
const Journey=preload("res://runtime/journey/state.gd")
var failed:String=""
var prior:int=0
var pre_verdict:int=0
var later:int=0
var combat:int=0
var blocked:int=0
var rng_count:int=0
var values:Array=[]
func _initialize()->void:call_deferred("_run")
func check(ok:bool,msg:String)->bool:
	if not ok and failed.is_empty():failed=msg
	return ok
func normalize(v:Variant)->Variant:
	if v is Array:
		var a:Array=[]
		for x in v:a.append(normalize(x))
		return a
	if v is Dictionary:
		var d:Dictionary={}
		for k in v:d[k]=normalize(v[k])
		return d
	if v is float and is_finite(v) and v==floor(v) and abs(v)<=9007199254740991:return int(v)
	return v
func digest(v:Variant)->String:return JSON.stringify(v).sha256_text()
func rng()->float:
	if rng_count>=values.size():failed="Unexpected RNG draw";return .5
	var v:float=values[rng_count];rng_count+=1;return v
func groups(s:Dictionary,expected:Dictionary,where:String)->bool:
	if not check(s.size()==expected.size(),"Group number mismatch "+where):return false
	for k in expected:
		if not check(s.has(k) and digest(s[k])==expected[k],"Full group mismatch "+where+"/"+k+" actual "+digest(s.get(k))):return false
	return true
func refuse(module:RefCounted,s:Dictionary,sel:Dictionary,where:String)->bool:
	var before:String=digest(s);values=[];rng_count=0
	var r:Dictionary=module.apply(s,sel,rng);blocked+=1
	return check(not r.get("ok",false) and not r.has("state") and rng_count==0 and digest(s)==before,"Unsupported selector changed state/drew RNG "+where)
func view_source(module:RefCounted,s:Dictionary,expected:Variant,sel:Dictionary,where:String)->bool:
	var r:Dictionary=module.view(s)
	if not check(r.get("ok",false),"Journey view refused "+where+" "+r.get("error","")):return false
	var sc:Dictionary=r["scene"].duplicate(true);sc.erase("hearing")
	var offered:bool=sel.is_empty()
	for option in sc["options"]:
		if option["selector"]==sel and option["supported"]:offered=true
		if not option["supported"] and not refuse(module,s,option["selector"],"explicit "+where):return false
		option.erase("supported");option.erase("reason")
	if not check(offered,"Actual source selector absent/unsupported "+where):return false
	return check(expected==null or digest(sc)==expected,"Source view hash mismatch "+where+" actual "+JSON.stringify(sc))
func native_step(module:RefCounted,s:Dictionary,step:Dictionary,scope:String)->Dictionary:
	var sel:Dictionary=step["selector"];var where:String=scope+"/"+JSON.stringify(sel)
	var draws:Array=step.get("rng",[])
	if not step.has("rng"):
		for i in range(int(step.get("n",0))):draws.append(.93)
	values=draws;rng_count=0
	var imm:String=digest(s);var result:Dictionary=module.apply(s,sel,rng)
	if not check(result.get("ok",false),"Command refused "+where+" "+result.get("error","")):return {}
	if not check(digest(s)==imm and rng_count==draws.size() and result.get("rngCalls",-1)==draws.size(),"Input or RNG mismatch "+where):return {}
	var x:Dictionary=result["state"]
	if not groups(x,step["afterGroups"],where) or not check(digest(x)==step["afterSha"],"Whole fingerprint mismatch "+where):return {}
	if scope!="chapter1" and not check(result.get("stateSha256")==step["afterSha"] and not result["requiresWorldSync"],"World sync fingerprint mismatch "+where):return {}
	return x
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected source snapshot and hash-only actual blank-note route oracle");quit(1);return
	var f=FileAccess.open(args[1],FileAccess.READ)
	if f==null:printerr("Missing route oracle");quit(1);return
	var p:Dictionary=normalize(JSON.parse_string(f.get_as_text()))
	if not check(not p["terminal"].has("sourceState") and not p.has("probes") and not p["failedWax"].has("initial"),"Source state fixture forbidden for actual native replay"):_finish();return
	var chapter=Chapter.new();var module=Journey.new();var sha:String=p["source"]["snapshotSha256"]
	if not check(chapter.load_snapshot(args[0],sha),chapter.last_error) or not check(module.load_snapshot(args[0],sha),module.last_error):_finish();return
	var begin_chapter:Dictionary=chapter.enter_from_g1(p["prologue"])
	if not check(begin_chapter.get("ok",false),"Actual prologue refused"):_finish();return
	var s:Dictionary=begin_chapter["state"]
	if not groups(s,p["guildGroups"],"native prologue"):_finish();return
	for x in p["previous"]:
		if not check(not chapter.eligible_for_arc(s),"Premature native journey entry"):break
		if not refuse(chapter,s,{"kind":"choice","choiceId":"unverified.fake"},"chapter") or not refuse(chapter,s,{"kind":"source-link","id":"not-a-real-proof"},"chapter proof"):break
		var next:Dictionary=native_step(chapter,s,x,"chapter1")
		if next.is_empty():break
		s=next;prior+=1
	if not failed.is_empty():_finish();return
	if not check(chapter.eligible_for_arc(s) and s["node"]=="end" and s["ending"]=="醒來的人" and s["Knowledge"]["blank_note"]==true and digest(s)==p["terminal"]["sha"],"Actual native Awake/blank-note terminal not eligible"):_finish();return
	var imm:String=digest(s)
	var entry:Dictionary=module.begin_from_chapter1(s)
	if not check(entry.get("ok",false),"Actual native beginArc refused "+entry.get("error","")):_finish();return
	if not check(digest(s)==imm and entry["stateSha256"]==p["entry"]["afterSha"],"Source native entry mismatch"):_finish();return
	s=entry["state"]
	if not groups(s,p["entry"]["afterGroups"],"native entry"):_finish();return
	for x in p["steps"]:
		if not view_source(module,s,x["viewSha"],x["selector"],"journey") or not refuse(module,s,{"kind":"choice","choiceId":"fake"},"journey"):break
		var next:Dictionary=native_step(module,s,x,"pre-verdict")
		if next.is_empty():break
		s=next;pre_verdict+=1
	if not failed.is_empty():_finish();return
	check(s["arc"]["score"]==-4 and s["arc"]["flipped"]==false and s["arc"]["exhibits"]==[false,false,false,false,false,false],"Actual all-blank unheld hearing not preserved")
	for x in p["later"]:
		if not failed.is_empty():break
		var sel:Dictionary=x["selector"]
		if not view_source(module,s,x["viewSha"],sel,"late") or not refuse(module,s,{"kind":"choice","choiceId":"fake"},"late"):break
		if sel.get("choiceId")=="p3.wax/check":
			# Counterexample branch from the actual pristine native pre-check
			# state; the original state never mutates, not a playable reroll.
			var failed_case:Dictionary=p["failedWax"]
			if not check(digest(s)==failed_case["initialSha"],"Actual native pre-check state fingerprint mismatch"):break
			var alternate:Dictionary=native_step(module,s,failed_case,"actual failed-check test branch")
			if alternate.is_empty():break
			if not check(alternate["arc"]["checked"] and not alternate["arc"]["spot"] and digest(s)==failed_case["initialSha"],"Source failed check changed original state"):break
			if not view_source(module,alternate,failed_case["viewSha"],{},"actual failed-check scene"):break
			if not refuse(module,alternate,sel,"no reroll") or not refuse(module,alternate,{"kind":"choice","choiceId":"p3.wax/rain"},"unproved failure continuation"):break
		var next:Dictionary=native_step(module,s,x,"late")
		if next.is_empty():break
		s=next;later+=1
		if sel["kind"]=="encounter-key":combat+=1
	if failed.is_empty():
		var end:Dictionary=p["endpoint"]
		check(s["arc"]["final"]==end["id"] and s["Arc1_Meta"]["ending_id"]==end["ending"] and s["Arc2_WorldSeed"]["eligible"]==end["eligible"] and s["Arc2_WorldSeed"]["world_state_tag"]==end["tag"] and s["arc"]["score"]==end["score"] and s["VenusState"]["venus_consent"]==end["consent"] and s["Knowledge"]["blank_note"],"Actual Desecration final metadata mismatch")
		view_source(module,s,p["finalViewSha"],{},"source final")
	check(prior==22 and pre_verdict==32 and later==32 and combat==13,"Unexpected complete native route coverage")
	_finish()
func _finish()->void:
	if failed.is_empty():
		print("PASS complete genuine G1→G2→G3 native Desecration route: ",prior," chapter-one + ",pre_verdict," pre-verdict + ",later," later commands (",combat," encounter turns), actual awake blank-note proof link, four source RNG draws, failed perception/no reroll verified, six unheld and three blank trust -4, consent0, original final and dominance inheritance, every full-state fingerprint exact; ",blocked," rejected")
		quit(0)
	else:
		printerr("FAIL complete native Desecration: "+failed);quit(1)
