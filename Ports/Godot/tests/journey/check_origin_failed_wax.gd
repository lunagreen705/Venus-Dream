extends SceneTree
## Genuine original source replay; only hashes and selectors are assertions.
const Chapter=preload("res://runtime/chapter1/engine.gd")
const Journey=preload("res://runtime/journey/state.gd")
var failed:String=""
var rng_values:Array=[]
var rng_index:int=0
var refusals:int=0
var transitions:int=0
var journey_actions:int=0
var safety_actions:int=0
var views:int=0
var total_draws:int=0
func _initialize()->void:call_deferred("_run")
func need(ok:bool,msg:String)->bool:
	if not ok and failed.is_empty():failed=msg
	return ok
func normalized(v:Variant)->Variant:
	if v is Array:
		var items:Array=[]
		for x in v:items.append(normalized(x))
		return items
	if v is Dictionary:
		var out:Dictionary={}
		for k in v:out[k]=normalized(v[k])
		return out
	if v is float and is_finite(v) and v==floor(v):return int(v)
	return v
func digest(v:Variant)->String:return JSON.stringify(v).sha256_text()
func rng()->float:
	if rng_index>=rng_values.size():failed="Unexpected RNG draw";return .5
	var v:float=rng_values[rng_index];rng_index+=1;return v
func same(s:Dictionary,expected:Dictionary,whole:String,label:String)->bool:
	if not need(s.size()==expected.size(),"State group count "+label):return false
	for k in expected:
		if not need(s.has(k) and digest(s[k])==expected[k],"State group mismatch "+label+"/"+k):return false
	return need(digest(s)==whole,"Whole state mismatch "+label)
func reject(module:RefCounted,s:Dictionary,selector:Dictionary,where:String)->bool:
	var old:String=digest(s);rng_values=[];rng_index=0
	var r:Dictionary=module.apply(s,selector,rng);refusals+=1
	return need(not r.get("ok",false) and not r.has("state") and digest(s)==old and rng_index==0,"Atomic refusal failed "+where)
func chapter_view(e:RefCounted,s:Dictionary,expected:Dictionary,where:String,selector:Dictionary)->bool:
	var actual:Dictionary=e.view(s)
	if not need(actual.get("ok",false),"View refused "+where+" "+actual.get("error","")):return false
	var scene:Dictionary=actual["scene"]
	if not need(scene["title"].sha256_text()==expected["title"],"Title hash "+where):return false
	if s["node"]=="hub":
		# Compare selected entry actual label, full city view separately proven.
		if selector.get("kind")=="choice":
			var source_found=false;var native_found=false
			for row in expected["choices"]:
				if row["choiceId"]==selector["choiceId"]:
					source_found=true
					for option in scene["options"]:
						if option["selector"]==selector:native_found=option["label"].sha256_text()==row["label"] and option["supported"] and option["available"]
			return need(source_found and native_found,"Actual hub source entry unavailable "+where)
		return true
	if not need(scene["speaker"].sha256_text()==expected["speaker"],"Speaker "+where) or not need(scene["text"].sha256_text()==expected["body"],"Body "+where) or not need(scene["actorIds"]==expected["cast"] and (scene.get("art")==expected["art"] or s["node"] in ["guild","guild2"]),"Cast/art "+where):return false
	var options:Array=scene["options"]
	if not need(options.size()==expected["choices"].size(),"Option count "+where):return false
	var enabled:Array=[]
	for i in range(options.size()):
		var option:Dictionary=options[i];var src:Dictionary=expected["choices"][i]
		var sel:Dictionary=option["selector"]
		if not need((sel.get("kind")=="choice" and sel.get("choiceId")==src["choiceId"]) or (src["choiceId"]==null and sel.get("kind")=="dynamic" and sel.get("to")==src["to"]) or (src.get("push")!=null and sel=={"kind":"push","action":src["push"]}),"Source choice identity "+where):return false
		if not need(option["label"].sha256_text()==src["label"] and option["available"]==src["available"] and (option.get("to")==src["to"] or s["node"] in ["guild","guild2"]) and option.get("rolled",false)==src["rolled"],"Source label/destination/roll metadata "+where):return false
		if option["supported"] and option["available"]:enabled.append(sel)
		elif option["available"] and not reject(e,s,sel,where+"/unsupported"):return false
	views+=1
	if selector.get("kind")=="source-link":
		for link in scene.get("sourceLinks",[]):
			if link["selector"]==selector and link["supported"]:return true
		return need(false,"Actual source link not supported "+where)
	if selector.is_empty():return need(enabled.is_empty(),"End choice enabled "+where)
	return need(enabled.has(selector),"Actual source choice unavailable "+where)
func journey_view(j:RefCounted,s:Dictionary,expected:String,where:String,selector:Dictionary)->bool:
	var actual:Dictionary=j.view(s)
	if not need(actual.get("ok",false),"Journey view refused "+where+" "+actual.get("error","")):return false
	var scene:Dictionary=actual["scene"].duplicate(true);scene.erase("hearing");var offered:bool=selector.is_empty()
	for option in scene["options"]:
		if option["selector"]==selector and option["supported"]:offered=true
		if not option["supported"] and not reject(j,s,option["selector"],where+"/unsupported"):return false
		option.erase("reason");option.erase("supported")
	views+=1
	return need(offered and digest(scene)==expected,"Source journey view/choice mismatch "+where+" offer "+str(offered)+" view "+digest(scene)+" expected "+expected)
func advance(e:RefCounted,s:Dictionary,step:Dictionary,where:String,world:bool)->Dictionary:
	var sel:Dictionary=step["selector"];var hash:String=digest(s);rng_values=step["rng"];rng_index=0
	var r:Dictionary=e.apply(s,sel,rng)
	if not need(r.get("ok",false),"Command refused "+where+" "+r.get("error","")):return {}
	if not need(digest(s)==hash and rng_index==rng_values.size() and r.get("rngCalls",-1)==rng_index,"RNG or mutation "+where):return {}
	var next:Dictionary=r["state"]
	if not same(next,step["afterGroups"],step["afterSha"],where):return {}
	if world and not need(not r["requiresWorldSync"] and r["stateSha256"]==step["afterSha"],"World sync "+where):return {}
	total_draws+=rng_index
	return next
func _run()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()<2 or args.size()>3:printerr("Need source snapshot, hash-only reference, optional case ID");quit(1);return
	var f=FileAccess.open(args[1],FileAccess.READ)
	if f==null:printerr("Missing oracle");quit(1);return
	var p:Dictionary=normalized(JSON.parse_string(f.get_as_text()))
	if not need(not p["synthetic"],"Do not consume source state probes"):_finish();return
	for c in p["cases"]:
		if args.size()==3 and c["id"]!=args[2]:continue
		var chapter=Chapter.new();var journey=Journey.new()
		if not need(chapter.load_snapshot(args[0],p["source"]["snapshotSha256"]) and journey.load_snapshot(args[0],p["source"]["snapshotSha256"]),"Load failed"):break
		var r:Dictionary=chapter.enter_from_g1(c["prologue"])
		if not need(r.get("ok",false),"Prologue failed "+c["id"]):break
		var s:Dictionary=r["state"]
		if not same(s,c["guildGroups"],c["guildSha"],c["id"]+"/guild"):break
		for step in c["steps"]:
			var where:String=c["id"]+"/"+JSON.stringify(step["selector"])
			if not need(not chapter.eligible_for_arc(s),"Premature entry "+where):break
			if not chapter_view(chapter,s,step["view"],where,step["selector"]) or not reject(chapter,s,{"kind":"choice","choiceId":"fake.artifact"},where):break
			var next:Dictionary=advance(chapter,s,step,where,false)
			if next.is_empty():break
			s=next;transitions+=1
		if not failed.is_empty():break
		if not need(chapter.eligible_for_arc(s),"Actual terminal not eligible "+c["id"]) or not same(s,c["terminal"]["groups"],c["terminal"]["sha"],c["id"]+"/terminal") or not chapter_view(chapter,s,c["terminal"]["view"],c["id"]+"/terminal",{}):break
		var status:Dictionary=journey.origin_status(s)
		if not need(status["ok"] and status["sourceEligible"] and status["origin"]==c["origin"] and (status["provedRoute"]=="mortal" and not status["partialOnly"] and status["modeId"]=="default" and c["tail"]["ending"] in status["provedRoutes"] if c["origin"]!="original" else status["provedRoute"]=="original-ten" and not status["partialOnly"]),"Actual source origin handshake "+c["id"]):break
		var old:String=digest(s);r=journey.begin_from_chapter1(s)
		if not need(r.get("ok",false) and digest(s)==old,"Actual native journey entry refused "+c["id"]):break
		s=r["state"]
		if not same(s,c["entry"]["afterGroups"],c["entry"]["afterSha"],c["id"]+"/entry"):break
		for step in c["later"]:
			var where:String=c["id"]+"/"+JSON.stringify(step["selector"])
			if not journey_view(journey,s,step["view"],where,step["selector"]) or not reject(journey,s,{"kind":"choice","choiceId":"fake.journey-artifact"},where):break
			var next:Dictionary=advance(journey,s,step,where,true)
			if next.is_empty():break
			s=next;journey_actions+=1
			if step["selector"].get("choiceId")=="p3.wax/check":
				if not need(s["arc"]["checked"] and not s["arc"]["spot"],"Source failed check not preserved") or not reject(journey,s,step["selector"],where+"/no-reroll"):break
		if not failed.is_empty():break
		if not need(s["arc"]["final"]==c["tail"]["ending"] and s["Arc2_WorldSeed"]["eligible"]==c["tail"]["eligible"] and s["VenusState"]["venus_consent"]==c["tail"]["consent"],"Actual original artifact-specific ending "+c["id"]):break
		if not same(s,c["tail"]["groups"],c["tail"]["sha"],c["id"]+"/tail") or not journey_view(journey,s,c["tail"]["view"],c["id"]+"/tail",{}):break
	_finish()
func _finish()->void:
	if failed.is_empty():
		print("PASS default complete genuine failed-wax original source endings: ",transitions," G2 commands, ",journey_actions," G3 commands, ",views," source views, ",total_draws," exact RNG draws, ",refusals," atomic refusals; whole-state hashes exact.")
		quit(0)
	else:printerr("FAIL native artifact: "+failed);quit(1)
