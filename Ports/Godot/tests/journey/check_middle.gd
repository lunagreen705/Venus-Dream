extends SceneTree
const Chapter=preload("res://runtime/chapter1/engine.gd")
const Revisit=preload("res://runtime/chapter1/events_temple_revisit.gd")
const Departure=preload("res://runtime/chapter1/events_departure.gd")
const State=preload("res://runtime/journey/state.gd")
var failed:String=""
var prior:int=0
var journey_steps:int=0
var middle_steps:int=0
var blocked:int=0
var calls:int=0
func _initialize()->void:call_deferred("_run")
func check(ok:bool,msg:String)->bool:
	if not ok and failed.is_empty():failed=msg
	return ok
func digest(v:Variant)->String:return JSON.stringify(v).sha256_text()
func random()->float:calls+=1;return .93
func groups(s:Dictionary,expected:Dictionary,where:String)->bool:
	if not check(s.size()==expected.size(),"Group count mismatch "+where):return false
	for k in expected:
		if not check(s.has(k) and digest(s[k])==expected[k],"Full-group mismatch "+where+"/"+k+" actual "+digest(s.get(k))):return false
	return true
func apply_reject(module:RefCounted,s:Dictionary,sel:Dictionary,where:String)->bool:
	var before:String=digest(s);calls=0
	var r:Dictionary=module.apply(s,sel,random);blocked+=1
	return check(not r.get("ok",false) and not r.has("state") and calls==0 and digest(s)==before,"Unsupported choice advanced "+where)
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected portable snapshot and genuine chain hash fixture");quit(1);return
	var f=FileAccess.open(args[1],FileAccess.READ)
	if f==null:printerr("Missing chain fixture");quit(1);return
	var fixture:Dictionary=JSON.parse_string(f.get_as_text())
	var chapter=Chapter.new()
	var sha:String=fixture["source"]["snapshotSha256"]
	if not check(chapter.load_snapshot(args[0],sha),chapter.last_error):_finish();return
	var revisit=Revisit.new(chapter.book,chapter.core,chapter.city)
	var depart=Departure.new(chapter.book,chapter.core,chapter.city)
	var journey=State.new()
	if not check(journey.load_snapshot(args[0],sha),journey.last_error):_finish();return
	var r:Dictionary=chapter.enter_from_g1(fixture["prologue"])
	if not check(r.get("ok",false),"Native prologue rejected"):_finish();return
	var s:Dictionary=r["state"]
	if not groups(s,fixture["guildGroups"],"native G1→guild"):_finish();return
	for step in fixture["previous"]:
		var sel:Dictionary=step["selector"];var imm:String=digest(s);calls=0
		match step["phase"]:
			"registration":r=chapter.apply(s,sel,random)
			"prelude":
				if sel["kind"]=="visit":r=chapter.apply(s,sel,random)
				else:
					var id:String=sel["choiceId"]
					if id=="hub.temple.lucien" or id.begins_with("lucien.") or id.begins_with("lucien2."):r=chapter.apply(s,sel,random)
					elif s["node"]=="hub":r=revisit.enter(s,sel)
					else:r=revisit.apply(s,sel,random)
			"departure":r=depart.enter(s,sel) if s["node"]=="hub" else depart.apply(s,sel,random)
		if not check(r.get("ok",false),"Native G2 transition refused "+JSON.stringify(sel)+" "+r.get("error","")):break
		if not check(digest(s)==imm and calls==step["n"],"Native G2 mutation/RNG"):break
		s=r["state"];prior+=1
		if not groups(s,step["afterGroups"],"native G2 "+JSON.stringify(sel)):break
		if not check(digest(s)==step["afterSha"],"Native G2 fingerprint mismatch"):break
	if not failed.is_empty():_finish();return
	if not check(depart.eligible_for_arc(s) and s["node"]=="end" and digest(s)==fixture["terminal"]["sha"],"Native terminal not eligible"):_finish();return
	# No state injection: the exact terminal produced by preceding native
	# command reducers is the only argument to begin_from_chapter1.
	var terminal_sha:String=digest(s)
	r=journey.begin_from_chapter1(s)
	if not check(r.get("ok",false),"Native continuation entry refused "+r.get("error","")):_finish();return
	if not check(digest(s)==terminal_sha and r["requiresWorldSync"]==false and r["stateSha256"]==fixture["entry"]["afterSha"],"Native entry mutation/fingerprint"):_finish();return
	s=r["state"]
	if not groups(s,fixture["entry"]["afterGroups"],"native beginArc"):_finish();return
	for step in fixture["steps"]:
		var sel:Dictionary=step["selector"];var where:String=sel["choiceId"]
		var view:Dictionary=journey.view(s)
		if not check(view.get("ok",false),"Native view refused "+where+" "+view.get("error","")):break
		var scene:Dictionary=view["scene"].duplicate(true)
		scene.erase("hearing")
		for c in scene["options"]:
			if not c["supported"]:
				if not apply_reject(journey,s,c["selector"],"explicit "+where):break
			c.erase("supported");c.erase("reason")
		if not check(digest(scene)==step["viewSha"],"Source view mismatch "+where+" actual "+JSON.stringify(scene)):break
		if not apply_reject(journey,s,{"kind":"choice","choiceId":"p3.fake/command"},"forged "+where):break
		var imm:String=digest(s);calls=0
		r=journey.apply(s,sel,random)
		if not check(r.get("ok",false),"Native journey command refused "+where+" "+r.get("error","")):break
		if not check(digest(s)==imm and calls==step["n"] and r.get("rngCalls")==step["n"] and not r["requiresWorldSync"],"Native transaction contract mismatch "+where):break
		s=r["state"];journey_steps+=1
		if step["phase"]=="middle":middle_steps+=1
		if not groups(s,step["afterGroups"],"native journey "+where):break
		if not check(digest(s)==step["afterSha"] and r["stateSha256"]==step["afterSha"],"Native journey fingerprint mismatch "+where):break
	if failed.is_empty():
		var end:Dictionary=fixture["endpoint"]
		check(s["arc"]["part"]==end["part"] and s["arc"]["id"]==end["id"] and s["arc"]["score"]==end["score"] and s["arc"]["flipped"]==end["flipped"] and s["arc"]["proofSources"]==end["proofSources"],"Final hearing verdict mismatch")
		var boundary:Dictionary=journey.view(s)
		if check(boundary.get("ok",false),"Verified breakout source scene unavailable"):
			var enabled:bool=false
			for c in boundary["scene"]["options"]:
				if c["selector"].get("choiceId")=="p3.breakout/squad" and c["supported"]:enabled=true
			check(enabled,"Actual proven encounter entry not offered")
	check(prior==29 and journey_steps==42 and middle_steps==12,"Wrong chain coverage")
	_finish()
func _finish()->void:
	if failed.is_empty():
		print("PASS genuine G1→G2→G3 native chain: ",prior," chapter-one and ",journey_steps," journey commands (",middle_steps," new middle), actual beginArc, all six sourced evidence, score +6 challenged/disgraced, every full-state hash; ",blocked," rejected; stops at verified breakout entry; complete path in late test")
		quit(0)
	else:
		printerr("FAIL native chain: "+failed);quit(1)
