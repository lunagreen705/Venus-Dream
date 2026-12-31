extends SceneTree
const Encounter=preload("res://runtime/journey/encounters_expansion.gd")
const SYNC=["WorldState","Knowledge","ItemLedger","VenusState","PartyAndCast","Arc1_Meta","Arc2_WorldSeed"]
var failed:String=""
var counts={"starts":0,"states":0,"commands":0,"draws":0,"terminal":0,"retry":0,"refusals":0,"groups":0,"syncDifferences":0,"entryRefusals":0,"defaultRefusals":0,"rngRefusals":0}
var sync_groups:Dictionary={}
var draws:Array=[]
var used:=0

func norm(v:Variant)->Variant:
	if v is Array:
		var a:Array=[]
		for i in v:a.append(norm(i))
		return a
	if v is Dictionary:
		var d:Dictionary={}
		for k in v:d[k]=norm(v[k])
		return d
	if v is float and is_finite(v) and v==floor(v) and abs(v)<=9007199254740991:return int(v)
	return v
func digest(v:Variant)->String:return JSON.stringify(norm(v)).sha256_text()
func check(ok:bool,msg:String)->bool:
	if not ok and failed.is_empty():failed=msg
	return ok
func rng()->float:
	var raw:float=draws[used] if used<draws.size() else -1.0
	used+=1;return raw
func denied(model:RefCounted,state:Dictionary,sel:Dictionary)->bool:
	draws=[];used=0;var imm=digest(state);var r:Dictionary=model.apply(state,sel,rng)
	counts.refusals+=1
	return check(not r.get("ok",false) and not r.has("state") and r.get("rngCalls")==0 and used==0 and digest(state)==imm,"Forged/unavailable battle command advanced")
func groups(s:Dictionary,expected:Dictionary,label:String)->bool:
	if not check(s.size()==expected.size(),"State-group count "+label):return false
	for key in expected:
		if not check(s.has(key),"Missing source group "+key):return false
		if digest(s[key])==expected[key]:
			counts.groups+=1;continue
		if key in SYNC:
			counts.syncDifferences+=1;sync_groups[key]=int(sync_groups.get(key,0))+1;continue
		return check(false,"Group mismatch "+label+"/"+key)
	return true
func _initialize()->void:
	var args=OS.get_cmdline_user_args()
	if args.size()!=2:printerr("Expected source snapshot and private actual expanded oracle");quit(2);return
	var book:Variant=JSON.parse_string(FileAccess.get_file_as_string(args[0]))
	var fixture:Variant=JSON.parse_string(FileAccess.get_file_as_string(args[1]))
	if not book is Dictionary or not fixture is Dictionary or fixture.get("format")!="venus-g3-expanded-encounters" or fixture.get("schemaVersion")!=1 or FileAccess.get_sha256(args[0])!=fixture.get("source",{}).get("snapshotSha256"):printerr("Wrong source proof");quit(2);return
	var model=Encounter.new(book,true)
	var old_default=Encounter.new(book)
	var bosses:Dictionary={}
	var terminal_bosses:Dictionary={}
	var source_actions:Dictionary={}
	var iron_states:=0
	var story_states:=0
	for row in fixture["entry"]:
		var started:Dictionary=norm(row["initial"])
		if not check(digest(started)==row["initialSha"],"Tampered actual entry"):break
		var state:=started.duplicate(true);var next:String=state["arc"]["fight"]["next"];state["arc"].erase("fight")
		# Mechanical start from actual source post-choice/pre-battle state.
		# Tale choice/journal effects belong to the story reducer; not claim
		# this fixture is a complete native entry history.
		var n:int=int(row["n"])
		var gate:Dictionary=model.entry_status(state,n,next)
		if not check(gate.get("supported",false) and gate.get("rngCalls")==0,"Actual source entry capability refused"):break
		for tamper in ["stress","other_career","gear","unproved_cargo","invalid_exit"]:
			var bad:=state.duplicate(true);var to:String=next
			match tamper:
				"stress":bad["arc"]["stress"]+=1
				"other_career":bad["job"]="法師"
				"gear":bad["pack"]["worn"]["weapon"]="unproved"
				"unproved_cargo":bad["arc"]["cargo"]["bag"]["prism"]=1
				"invalid_exit":to="final"
			var imm_bad:=digest(bad);var refused:Dictionary=model.entry_status(bad,n,to)
			var attempted:Dictionary=model.start(bad,n,to)
			counts.entryRefusals+=1
			if not check(not refused.get("supported",false) and not attempted.get("ok",false) and not attempted.has("state") and digest(bad)==imm_bad and attempted.get("rngCalls")==0,"Forged entry profile enabled"):break
		if failed!="":break
		# Old default must NOT open the broader scope. Only the exact original
		# proven positive n4 entry was already accepted in this source set.
		var old:Dictionary=old_default.entry_status(state,n,next)
		var narrow:bool=n==4 and state["arc"]["score"]==6 and state["arc"]["rewards"].is_empty() and state["maxhp"]==33
		if not check(old.get("supported",false)==narrow,"Default capability widened with opt-in"):break
		if not narrow:counts.defaultRefusals+=1
		var r:Dictionary=model.start(state,n,next)
		if not check(r.get("ok",false),"Start refused "+str(row["n"])+": "+r.get("error","")):break
		if not check(digest(r["state"])==digest(started) and r["rngCalls"]==0 and r["requiresWorldSync"],"Start exact state mismatch "+str(row["n"])):break
		counts.starts+=1;bosses[int(row["n"])]=true
	if not failed.is_empty():finish();return
	for row in fixture["records"]:
		var state:Dictionary=norm(row["input"]);var b:Dictionary=state["arc"]["fight"]
		var label:String="boss "+str(b["n"])+"/"+str(b["turn"])+"/"+str(b["easy"])
		var imm=digest(state)
		if not check(imm==row["inputSha"],"Tampered state "+label):break
		var view:Dictionary=model.view(state)
		if not check(view.get("ok",false),"View refused "+label+": "+view.get("error","")):break
		var scene:Dictionary=view["scene"].duplicate(true)
		var selectors:Array=[]
		for opt in scene["options"]:
			if not check(opt["supported"] and opt["available"],"Legal source option was not enabled "+label):break
			selectors.append(opt["selector"]);opt.erase("supported");opt.erase("reason")
		if not failed.is_empty():break
		if not check(digest(scene)==row["viewSha"],"View source hash mismatch "+label):break
		counts.states+=1
		if b["easy"]:story_states+=1
		else:iron_states+=1
		var first:Dictionary=selectors[0].duplicate(true);var stale=first.duplicate(true);stale["turn"]+=1
		var fake=first.duplicate(true);fake["key"]="not-source-option"
		if not denied(model,state,stale) or not denied(model,state,fake):break
		var forged=state.duplicate(true);forged["arc"]["fight"]["hp"]+=int(b["max"])+1
		if not denied(model,forged,first):break
		for action in row["commands"]:
			var key:String=action["selector"]["key"]
			source_actions[key]=true
			# Additional explicit missing/invalid RNG gates on actual source
			# actions known to draw; no state change and no silent zero seed.
			if not action["rngValues"].is_empty() and counts.rngRefusals<20:
				var no_rng:Dictionary=model.apply(state,action["selector"],Callable())
				var bad_rng:Dictionary=model.apply(state,action["selector"],func():return -1.0)
				if not check(not no_rng.get("ok",false) and not no_rng.has("state") and not bad_rng.get("ok",false) and not bad_rng.has("state") and no_rng.get("rngCalls")==0 and bad_rng.get("rngCalls")>0 and digest(state)==imm,"Missing/invalid RNG failed atomic gate"):break
				counts.rngRefusals+=2
			draws=action["rngValues"];used=0
			var r:Dictionary=model.apply(state,action["selector"],rng)
			if not check(r.get("ok",false),"Source action rejected "+label+"/"+str(action["selector"]["key"])+": "+r.get("error","")):break
			if not check(used==draws.size() and r["rngCalls"]==used and r["requiresWorldSync"] and digest(state)==imm,"Source RNG/atomic/sync mismatch "+label+"/"+str(action["selector"]["key"])):
				break
			if not groups(r["state"],action["afterGroups"],label+"/"+str(action["selector"]["key"])):break
			counts.commands+=1;counts.draws+=used
			if action["terminal"]:counts.terminal+=1;terminal_bosses[int(b["n"])]=true
			if action["selector"]["key"]=="retry":counts.retry+=1
		if not failed.is_empty():break
	if failed.is_empty():
		var expect:Dictionary=fixture["coverage"]
		check(bosses.size()==9 and counts.starts==fixture["entry"].size() and counts.states==expect["states"] and counts.commands==expect["commands"] and counts.draws==expect["draws"] and counts.terminal==expect["terminal"] and counts.retry==expect["retry"] and iron_states==expect["ironStates"] and story_states==expect["storyStates"] and terminal_bosses.size()==9 and source_actions.size()==10 and counts.entryRefusals==80 and counts.defaultRefusals==15 and counts.rngRefusals==20,"Wrong actual expanded fixture coverage")
	finish()
func finish()->void:
	if failed!="":
		printerr("FAIL expanded encounters: "+failed);quit(1)
	else:
		print("PASS expanded original nine bosses: ",counts.starts," actual source starts, ",counts.states," source views, ",counts.commands," actual allowed action/branch results, ",counts.draws," injected source RNG draws, ",counts.terminal," terminal cases, ",counts.retry," retries, ",counts.refusals," atomic refusals + ",counts.entryRefusals," profile / ",counts.defaultRefusals," default / ",counts.rngRefusals," invalid RNG gates; ",counts.groups," exact group hashes, ",counts.syncDifferences," explicit shared-sync differences ",JSON.stringify(sync_groups),"; unproved gear/team/jobs/field items blocked")
		quit(0)
