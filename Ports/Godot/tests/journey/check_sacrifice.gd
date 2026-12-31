extends SceneTree
const Chapter=preload("res://runtime/chapter1/engine.gd")
const Revisit=preload("res://runtime/chapter1/events_temple_revisit.gd")
const Departure=preload("res://runtime/chapter1/events_departure.gd")
const State=preload("res://runtime/journey/state.gd")
var failed:String=""
var prior:int=0
var journey_steps:int=0
var middle_steps:int=0
var late_steps:int=0
var combat_steps:int=0
var blocked:int=0
var calls:int=0
func _initialize()->void:call_deferred("_run")
func check(ok:bool,msg:String)->bool:
	if not ok and failed.is_empty():failed=msg
	return ok
func normalize(v:Variant)->Variant:
	if v is Array:
		var a:Array=[]
		for item in v:a.append(normalize(item))
		return a
	if v is Dictionary:
		var d:Dictionary={}
		for k in v:d[k]=normalize(v[k])
		return d
	if v is float and is_finite(v) and v==floor(v) and abs(v)<=9007199254740991:return int(v)
	return v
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
	var fixture:Dictionary=normalize(JSON.parse_string(f.get_as_text()))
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
		var verdict:Dictionary=fixture["verdict"]
		check(s["arc"]["part"]==verdict["part"] and s["arc"]["id"]==verdict["id"] and s["arc"]["score"]==verdict["score"] and s["arc"]["flipped"]==verdict["flipped"] and s["arc"]["proofSources"]==verdict["proofSources"],"Actual hearing verdict mismatch")
	for step in fixture["later"]:
		if not failed.is_empty():break
		var sel:Dictionary=step["selector"]
		var where:String=sel.get("choiceId","encounter "+str(sel.get("encounterId"))+"/"+str(sel.get("turn"))+"/"+str(sel.get("key")))
		var view:Dictionary=journey.view(s)
		if not check(view.get("ok",false),"Native late view refused "+where+" "+view.get("error","")):break
		var scene:Dictionary=view["scene"].duplicate(true)
		var offered:bool=false
		for c in scene["options"]:
			if c["selector"]==sel and c["supported"]:offered=true
			if not c["supported"]:
				if not apply_reject(journey,s,c["selector"],"explicit "+where):break
			c.erase("supported");c.erase("reason")
		if not check(offered,"Actual native route selector not enabled "+where):break
		if step["viewSha"]!=null and not check(digest(scene)==step["viewSha"],"Late source view mismatch "+where+" actual "+JSON.stringify(scene)):break
		if not apply_reject(journey,s,{"kind":"choice","choiceId":"p4.fake/command"},"forged "+where):break
		var old:String=digest(s);calls=0
		r=journey.apply(s,sel,random)
		if not check(r.get("ok",false),"Native late transition refused "+where+" "+r.get("error","")):break
		if not check(digest(s)==old and calls==step["rngCalls"] and r["rngCalls"]==step["rngCalls"] and not r["requiresWorldSync"],"Native late transaction/RNG mismatch "+where):break
		s=r["state"];late_steps+=1
		if sel["kind"]=="encounter-key":combat_steps+=1
		if not groups(s,step["afterGroups"],"native late "+where):break
		if not check(digest(s)==step["afterSha"] and r["stateSha256"]==step["afterSha"],"Late whole-state fingerprint mismatch "+where):break
	if failed.is_empty():
		var end:Dictionary=fixture["endpoint"]
		check(s["arc"]["final"]==end["id"] and s["Arc1_Meta"]["ending_id"]==end["ending"] and s["Arc2_WorldSeed"]["eligible"]==end["eligible"] and s["Arc2_WorldSeed"]["world_state_tag"]==end["tag"] and s["arc"]["score"]==end["score"] and s["VenusState"]["venus_consent"]==end["consent"],"Actual final metadata mismatch")
		var final_view:Dictionary=journey.view(s)
		if check(final_view.get("ok",false),"Actual final view refused "+final_view.get("error","")):
			var scene:Dictionary=final_view["scene"].duplicate(true)
			for c in scene["options"]:
				check(not c["supported"],"Unproved rewind exposed")
				apply_reject(journey,s,c["selector"],"unproved rewind")
				c.erase("supported");c.erase("reason")
			check(digest(scene)==fixture["finalViewSha"],"Final source view/fate/outlook mismatch")
	check(prior==29 and journey_steps==32 and middle_steps==9 and late_steps==31 and combat_steps==13,"Wrong complete route coverage")
	_finish()
func _finish()->void:
	if failed.is_empty():
		print("PASS complete genuine G1→G2→G3 native Sacrifice route: ",prior," chapter-one + ",journey_steps," pre-verdict + ",late_steps," later commands (",combat_steps," encounter turns), actual beginArc, one actual held prayer, blank ×3, trust -4, consent 3, original sacrifice final and inheritance=false, every full-state fingerprint exact; ",blocked," rejected; all other unproved branches disabled")
		quit(0)
	else:
		printerr("FAIL complete native Sacrifice route: "+failed);quit(1)
