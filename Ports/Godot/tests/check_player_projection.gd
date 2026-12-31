extends SceneTree
## Compare native development and sanitized data using unchanged independent JS
## source oracles. Do not rewrite oracle source identity; emit a distinct evidence
## file only after all tested supported slices agree. No host/export authorization.

const G1=preload("res://runtime/prologue.gd")
const G2=preload("res://runtime/chapter1/engine.gd")
const Registration=preload("res://runtime/chapter1/registration.gd")
const Economy=preload("res://runtime/chapter1/economy.gd")
const Combat=preload("res://runtime/chapter1/combat.gd")
const Media=preload("res://runtime/media_manifest.gd")
var error: String=""
var src1=G1.new()
var dst1=G1.new()
var src2=G2.new()
var dst2=G2.new()
var nodes: Array=[]
var seen: Dictionary={}
var choices_seen: Dictionary={}
var paths: int=0
var careers: int=0
var motives: int=0
var seventh: int=0
var visits: int=0
var events_count: int=0
var economy_good: int=0
var economy_bad: int=0
var combat_good: int=0
var combat_bad: int=0
var checks: int=0
var media_count: int=0
var src_book: Dictionary={}
var dst_book: Dictionary={}
var chain: Dictionary={}

func _initialize()->void: call_deferred("_run")
func need(ok:bool,msg:String)->bool:
	if not ok and error.is_empty(): error=msg
	return ok
func no_rng()->float:
	error="Unexpected RNG in deterministic native comparison."
	return 0.93
func read(path:String)->Dictionary:
	var f=FileAccess.open(path,FileAccess.READ)
	if f==null:return {}
	var parser=JSON.new()
	if parser.parse(f.get_as_text())!=OK or not parser.data is Dictionary:return {}
	return parser.data
func normalize(value:Variant)->Variant:
	if value is Dictionary:
		var out:Dictionary={}
		for key in value:out[key]=normalize(value[key])
		return out
	if value is Array:
		var out:Array=[]
		for item in value:out.append(normalize(item))
		return out
	if value is float and is_finite(value) and value==floor(value) and abs(value)<=9007199254740991:return int(value)
	return value
func eq(a:Variant,b:Variant)->bool:
	return JSON.stringify(normalize(a))==JSON.stringify(normalize(b))
func cmd(id:String)->Dictionary:return {"kind":"choice","choiceId":id}
func _finish()->void:
	if error.is_empty():
		print("PASS projected native data G1 ",paths," paths / ",seen.size()," prefixes; G2 ",careers," career / ",motives," motives (",seventh," seventh branch), ",visits," visits, ",events_count," event transitions, ",economy_good,"/",economy_bad," economy, ",combat_good,"/",combat_bad," combat, ",checks," checks; ",media_count," verified runtime media; not native export.")
		quit(0)
	else:printerr("FAIL native player projection: "+error);quit(1)

func groups(s: Dictionary, expected: Dictionary,label:String)->bool:
	if not need(s.size()==expected.size(),"State group count at "+label):return false
	for k in expected:
		if not need(s.has(k) and JSON.stringify(s[k]).sha256_text()==expected[k],"State group hash mismatch "+label+"/"+k):return false
	return true
func g1_hash(v:Dictionary)->Dictionary:
	return {"titleSha256":v["title"].sha256_text(),"speakerSha256":v["speaker"].sha256_text(),
		"textSha256":v["text"].sha256_text(),"actorIds":v["actorIds"]}
func reg_hash(v:Dictionary)->Dictionary:
	var opts:Array=[]
	for o in v["options"]:opts.append({"choiceId":o["selector"]["choiceId"],"textSha256":o["label"].sha256_text()})
	return {"titleSha256":v["title"].sha256_text(),"speakerSha256":v["speaker"].sha256_text(),
		"textSha256":v["text"].sha256_text(),"actorIds":v["actorIds"],"choices":opts}
func hub_hash(v:Dictionary)->Dictionary:
	var opts:Array=[]
	for o in v["options"]:opts.append({"selector":o["selector"],"textSha256":o["label"].sha256_text()})
	return {"titleSha256":v["title"].sha256_text(),"speakerSha256":v["speaker"].sha256_text(),
		"textSha256":v["text"].sha256_text(),"actorIds":v["actorIds"],"choices":opts}
func event_hash(v:Dictionary)->Dictionary:
	var opts:Array=[]
	for o in v["options"]:opts.append({"choiceId":o["selector"]["choiceId"],"textSha256":o["label"].sha256_text(),"to":o["to"]})
	return {"titleSha256":v["title"].sha256_text(),"speakerSha256":v["speaker"].sha256_text(),
		"textSha256":v["text"].sha256_text(),"actorIds":v["actorIds"],"art":v["art"],"choices":opts}
func walk(index:int,a:Dictionary,b:Dictionary)->bool:
	if not need(index>=0 and index<nodes.size() and not seen.has(index),"Invalid G1 fixture prefix"):return false
	seen[index]=true
	var row:Dictionary=nodes[index]
	var expected=src1.projection(row["state"])
	if not need(not expected.is_empty() and eq(a,expected) and eq(a,b),"G1 state differs at prefix "+str(index)):return false
	var av=src1.view(a);var bv=dst1.view(b)
	if not need(not av.is_empty() and eq(av,bv) and eq(g1_hash(av),row["view"]),"G1 view differs at prefix "+str(index)):return false
	if a["node"]=="guild":
		if not need(row["edges"].is_empty() and av["choices"].is_empty() and av["atBoundary"] and dst1.advance(b,"guild.01").is_empty(),"G1 boundary changed"):return false
		paths+=1
		return true
	if not need(av["choices"].size()==row["edges"].size(),"G1 choice count differs"):return false
	var before_a=a.duplicate(true);var before_b=b.duplicate(true)
	for i in range(row["edges"].size()):
		var e:Dictionary=row["edges"][i]
		var id: String=e["choiceId"]
		if not need(av["choices"][i]["choiceId"]==id and av["choices"][i]["text"].sha256_text()==e["textSha256"] and int(e["rngCalls"])==0,"G1 choice differs"):return false
		choices_seen[id]=true
		var next_a=src1.advance(a,id);var next_b=dst1.advance(b,id)
		if not need(not next_a.is_empty() and not next_b.is_empty() and eq(a,before_a) and eq(b,before_b),"G1 transition/refusal differs"):return false
		if not walk(int(e["to"]),next_a,next_b):return false
	return true

func registration_test(f:Dictionary)->bool:
	if not need(f.get("format")=="venus-parity-g2a-registration" and f["source"]["App/venus.json"]==chain["sourceSnapshotSha256"] and f["source"]["App/game.html"]==chain["sourceGameSha256"],"Registration oracle source identity differs"):return false
	for sample in f["samples"]:
		var entry_a=src2.enter_from_g1(sample["prologueChoices"]);var entry_b=dst2.enter_from_g1(sample["prologueChoices"])
		if not need(entry_a.get("ok",false) and entry_b.get("ok",false) and eq(entry_a,entry_b),"Registration entry diverged"):return false
		var guild:Dictionary=entry_a["state"]
		var other:Dictionary=entry_b["state"]
		if not groups(guild,sample["atGuild"],"guild"):return false
		var va=src2.view(guild);var vb=dst2.view(other)
		if not need(va.get("ok",false) and eq(va,vb) and eq(reg_hash(va["scene"]),sample["view"]),"Guild options differ"):return false
		# Explicit negative: in projected mode never silently read raw editor metadata.
		if careers==0:
			var bad=dst_book.duplicate(true);bad["presentation"].erase("playerRegistration")
			var reg=Registration.new(bad,dst2.core)
			if not need(not reg.view(other).get("ok",false),"Missing projected label table accepted"):return false
			bad=dst_book.duplicate(true);bad["presentation"]["playerRegistration"]["labels"]["unexpected.choice"]="not authorized"
			reg=Registration.new(bad,dst2.core)
			if not need(not reg.view(other).get("ok",false),"Extra projected label accepted"):return false
		for career in sample["careers"]:
			var ca=src2.apply(guild,cmd(career["choiceId"]),no_rng);var cb=dst2.apply(other,cmd(career["choiceId"]),no_rng)
			if not need(ca.get("ok",false) and eq(ca,cb) and groups(ca["state"],career["after"],"career"),"Career transition differs"):return false
			careers+=1
			if career["choiceId"]=="guild.variant7":seventh+=1
			va=src2.view(ca["state"]);vb=dst2.view(cb["state"])
			if not need(va.get("ok",false) and eq(va,vb) and eq(reg_hash(va["scene"]),career["view"]),"Guild answer view differs"):return false
			for answer in career["answers"]:
				var aa=src2.apply(ca["state"],cmd(answer["choiceId"]),no_rng);var ab=dst2.apply(cb["state"],cmd(answer["choiceId"]),no_rng)
				if not need(aa.get("ok",false) and eq(aa,ab) and groups(aa["state"],answer["after"],"motive"),"Motive transition differs"):return false
				motives+=1
				if sample["mode"]=="first" and career["choiceId"]=="guild.variant7" and answer["choiceId"]=="guild2.02":
					var ha=src2.view(aa["state"]);var hb=dst2.view(ab["state"])
					if not need(ha.get("ok",false) and hb.get("ok",false),"Initial hub native view refused: "+ha.get("error","")+" / "+hb.get("error","")):return false
					if not need(eq(ha,hb),"Initial hub source/projected view differs"):return false
					if not eq(hub_hash(ha["scene"]),f["integratedHub"]["view"]):
						var actual=hub_hash(ha["scene"])
						for key in actual:
							if not eq(actual[key],f["integratedHub"]["view"].get(key)):printerr("Initial hub JS oracle difference key "+key)
						return need(false,"Initial hub development view vs source oracle differs")
					for visit in f["integratedHub"]["visits"]:
						var selector={"kind":"visit","placeId":visit["placeId"]}
						var xa=src2.apply(aa["state"],selector,no_rng);var xb=dst2.apply(ab["state"],selector,no_rng)
						if not need(xa.get("ok",false) and eq(xa,xb) and groups(xa["state"],visit["state"],"hub visit"),"Free visit state differs"):return false
						ha=src2.view(xa["state"]);hb=dst2.view(xb["state"])
						if not need(ha.get("ok",false) and eq(ha,hb) and eq(hub_hash(ha["scene"]),visit["view"]),"Visited hub view differs"):return false
						visits+=1
	return need(careers==21 and motives==63 and seventh==3 and visits>0,"Registration coverage differs")

func event_test(f:Dictionary)->bool:
	if not need(f["source"]["snapshotSha256"]==chain["sourceSnapshotSha256"],"Event oracle source identity differs"):return false
	var a=src2.enter_from_g1(f["prologueChoices"]);var b=dst2.enter_from_g1(f["prologueChoices"])
	if not need(a.get("ok",false) and eq(a,b),"Event entry prologue differs"):return false
	for id in ["guild.01","guild2.01"]:
		a=src2.apply(a["state"],cmd(id),no_rng);b=dst2.apply(b["state"],cmd(id),no_rng)
		if not need(a.get("ok",false) and eq(a,b),"Event registration differs"):return false
	a=src2.city.visit_place(a["state"],"library");b=dst2.city.visit_place(b["state"],"library")
	if not need(a.get("ok",false) and eq(a,b) and groups(a["state"],f["initialLibrary"],"event hub"),"Event library visit differs"):return false
	var ha:Dictionary=a["state"];var hb:Dictionary=b["state"]
	for trace in f["traces"]:
		var xa=ha.duplicate(true);var xb=hb.duplicate(true)
		for step in trace["steps"]:
			if step["view"]!=null:
				var va=src2.events.view(xa);var vb=dst2.events.view(xb)
				if not need(va.get("ok",false) and eq(va,vb) and eq(event_hash(va["scene"]),step["view"]),"Event view differs"):return false
			a=src2.events.enter(xa,cmd(step["choiceId"])) if step["kind"]=="enter" else src2.events.apply(xa,cmd(step["choiceId"]),no_rng)
			b=dst2.events.enter(xb,cmd(step["choiceId"])) if step["kind"]=="enter" else dst2.events.apply(xb,cmd(step["choiceId"]),no_rng)
			if not need(a.get("ok",false) and eq(a,b) and groups(a["state"],step["after"],"event choice"),"Event transition differs"):return false
			xa=a["state"];xb=b["state"];events_count+=1
	return need(events_count==62,"Event oracle coverage differs")

func module_test(econ:Dictionary,combat:Dictionary)->bool:
	if not need(econ["source"]["snapshotSha256"]==chain["sourceSnapshotSha256"] and combat["source"]["snapshotSha256"]==chain["sourceSnapshotSha256"],"Module source identity differs"):return false
	var a=Economy.new(src_book);var b=Economy.new(dst_book)
	if not need(a.ready() and b.ready(),"Projected economy failed to initialize"):return false
	for row in econ["records"]:
		var state:Dictionary=src2.core.normalized(row["input"])
		var x=a.apply(state,row["selector"],no_rng);var y=b.apply(state,row["selector"],no_rng)
		if not need(eq(x,y) and x["ok"]==row["ok"],"Economy dual projection differs"):return false
		if row["ok"]:economy_good+=1
		else:economy_bad+=1
	var c=Combat.new(src_book);var d=Combat.new(dst_book)
	for row in combat["states"]:
		var state:Dictionary=src2.core.normalized(row["state"])
		if not need(eq(c.view(state),d.view(state)),"Combat view projection differs"):return false
		for case in row["cases"]:
			var selector={"kind":"battle","commandId":case["command"]}
			var x=c.apply(state,selector,no_rng);var y=d.apply(state,selector,no_rng)
			if not need(eq(x,y) and x["ok"]==case["ok"],"Combat dual projection differs"):return false
			if case["ok"]:combat_good+=1
			else:combat_bad+=1
	for case in combat["checks"]:
		var state:Dictionary=src2.core.normalized(case["state"])
		var ca=[0];var cb=[0];var values=case["values"]
		var x=c.draw_check(state,src2.core.normalized(case["roll"]),func():var i:int=ca[0];ca[0]+=1;return values[i])
		var y=d.draw_check(state,src2.core.normalized(case["roll"]),func():var i:int=cb[0];cb[0]+=1;return values[i])
		if not need(eq(x,y) and ca==cb,"Fixed RNG projection differs"):return false
		checks+=1
	return need(economy_good==int(econ["coverage"]["valid"]) and economy_bad==int(econ["coverage"]["rejected"]) and combat_good==int(combat["coverage"]["supported"]) and combat_bad==int(combat["coverage"]["blocked"]) and checks==combat["checks"].size(),"Module coverage differs")

func _run()->void:
	var args=OS.get_cmdline_user_args()
	var files:Dictionary={}
	var i=0
	while i+1<args.size():files[args[i]]=args[i+1];i+=2
	for k in ["--source","--projected","--binding","--media","--asset-root","--g1","--registration","--events","--economy","--combat","--evidence"]:
		if not need(files.has(k),"Missing test argument "+k):_finish();return
	chain=read(files["--binding"])
	src_book=read(files["--source"]);dst_book=read(files["--projected"])
	var media=read(files["--media"])
	if not need(chain.get("format")=="venus-native-candidate-projection" and chain.get("proofMode")=="source-bytes-verified" and chain.get("allRuntimeAssetsVerified")==true and chain.get("stageHostEquivalent")==false and chain.get("nativeExportApproved")==false,"Not strict internal data proof"):_finish();return
	if not need(FileAccess.get_sha256(files["--source"])==chain["sourceSnapshotSha256"] and FileAccess.get_sha256(files["--projected"])==chain["projectedSnapshotSha256"] and chain["sourceSnapshotSha256"]!=chain["projectedSnapshotSha256"] and FileAccess.get_sha256(files["--media"])==chain["projectedMediaManifestSha256"],"Source/projected fingerprint chain differs"):_finish();return
	if not need(eq(dst_book["presentation"]["mediaManifest"],media) and media["assets"].size()==117 and not dst_book.has("author") and dst_book["project"]["patches"].is_empty(), "Projected data is not clean"):_finish();return
	var meta:Dictionary=dst_book["presentation"]["playerProjection"]
	for key in ["sourceGameSha256","sourceSnapshotSha256","sourceMediaManifestSha256","projectedMediaManifestSha256","sourceInputPinsSha256"]:
		if not need(meta.get(key)==chain.get(key),"Embedded source/projection binding differs "+key):_finish();return
	if not need(FileAccess.get_sha256(files["--asset-root"].path_join("App/game.html"))==chain["sourceGameSha256"] and FileAccess.get_sha256(files["--asset-root"].path_join("Content/presentation/media-manifest.json"))==chain["sourceMediaManifestSha256"] and FileAccess.get_sha256(files["--asset-root"].path_join("Source/releaseDataPins.json"))==chain["sourceInputPinsSha256"],"Original pinned source bytes differ"):_finish();return
	for row in dst_book["content"]["scenes"]:
		if not need(not row.has("editor"),"Editor scene metadata leaked"):_finish();return
	for item in media["assets"]:
		if not need(item["usage"]!="author-reference" and not item.has("projectMetadata") and not item.has("provenanceRef"),"Author media metadata leaked"):_finish();return
	# Verify actual full runtime assets via the native media contract on projected envelope.
	var verifier=Media.new()
	if not need(verifier.open_contract(files["--projected"],chain["projectedSnapshotSha256"],files["--asset-root"],"internal-candidate","snapshot"),"Native projected media contract rejected"):_finish();return
	var measured:Dictionary={}
	for row in chain["verifiedRuntimeAssets"]:
		if not need(not measured.has(row["id"]),"Duplicate sidecar media identity"):_finish();return
		measured[row["id"]]=row
	if not need(measured.size()==117,"Strict measured asset evidence missing"):_finish();return
	for item in media["assets"]:
		var v=verifier.verify_id(item["id"])
		if not need(not v.is_empty() and v["gitBlobSha1"]==item["gitBlobSha1"] and measured.has(item["id"]),"Native projected media verify failed for "+item["id"]):_finish();return
		for key in ["id","path","bytes","sha256","usage"]:
			if not need(eq(v[key],measured[item["id"]][key]),"Measured native/source media differs "+item["id"]+" "+key):_finish();return
		media_count+=1
	if not need(verifier.verify_id("unknown-author-reference").is_empty(),"Unknown media accepted"):_finish();return
	if not need(src1.load_snapshot(files["--source"],chain["sourceSnapshotSha256"]) and dst1.load_snapshot(files["--projected"],chain["projectedSnapshotSha256"]),"G1 readers rejected source/projected identity"):_finish();return
	if not need(src2.load_snapshot(files["--source"],chain["sourceSnapshotSha256"]) and dst2.load_snapshot(files["--projected"],chain["projectedSnapshotSha256"]),"G2 readers rejected source/projected identity"):_finish();return
	var g1=read(files["--g1"])
	if not need(g1["source"]["snapshotSha256"]==chain["sourceSnapshotSha256"] and g1["source"]["gameSha256"]==chain["sourceGameSha256"],"G1 source oracle identity differs"):_finish();return
	nodes=g1["nodes"]
	if not walk(int(g1["rootIndex"]),src1.start_run(),dst1.start_run()):_finish();return
	if not need(paths==int(g1["coverage"]["paths"]) and seen.size()==nodes.size(),"G1 coverage differs"):_finish();return
	if not registration_test(read(files["--registration"])):_finish();return
	if not event_test(read(files["--events"])):_finish();return
	if not module_test(read(files["--economy"]),read(files["--combat"])):_finish();return
	if not need(error.is_empty() and media_count==117,"Unfinished projection proof"):_finish();return
	# Distinct equivalence evidence, never a rewritten fixture source hash and not a native package permit.
	var runtime_hashes:Dictionary={}
	for rel in ["runtime/prologue.gd","runtime/chapter1/engine.gd","runtime/chapter1/state.gd","runtime/chapter1/registration.gd","runtime/chapter1/city_schedule.gd","runtime/chapter1/events.gd","runtime/chapter1/economy.gd","runtime/chapter1/combat.gd","runtime/media_manifest.gd"]:
		var digest=FileAccess.get_sha256("res://"+rel)
		if not need(digest.length()==64,"Tested runtime source hash unavailable"):_finish();return
		runtime_hashes[rel]=digest
	var proof={"schemaVersion":1,"format":"venus-native-projection-equivalence","status":"PASS","classification":"internal-candidate-only",
		"nativeRuntimeSha256":runtime_hashes,"equivalenceTestSha256":FileAccess.get_sha256("res://tests/check_player_projection.gd"),
		"sourceGameSha256":chain["sourceGameSha256"],"sourceSnapshotSha256":chain["sourceSnapshotSha256"],
		"projectedSnapshotSha256":chain["projectedSnapshotSha256"],"sourceMediaManifestSha256":chain["sourceMediaManifestSha256"],
		"projectedMediaManifestSha256":chain["projectedMediaManifestSha256"],"projectionManifestSha256":FileAccess.get_sha256(files["--binding"]),"nativeEngineVersion":Engine.get_version_info()["string"],
		"g1":{"paths":paths,"prefixStates":seen.size(),"choiceIds":choices_seen.size()},
		"g2a":{"careerSelections":careers,"motiveSelections":motives,"seventhCareerSelections":seventh,"freeVisits":visits,
			"eventTransitions":events_count,"economyAccepted":economy_good,"economyRejected":economy_bad,
			"combatAccepted":combat_good,"combatRejected":combat_bad,"fixedRngChecks":checks},
		"verifiedRuntimeMedia":media_count,"stageHostMounted":false,"nativeExportApproved":false,"formalReleaseApproved":false,"externalShareAllowed":false}
	if not need(not FileAccess.file_exists(files["--evidence"]),"Evidence path exists"):_finish();return
	var out=FileAccess.open(files["--evidence"],FileAccess.WRITE)
	if not need(out!=null,"Evidence path not writable"):_finish();return
	out.store_string(JSON.stringify(proof,"  ")+"\n")
	out.close()
	print("Projection equivalence evidence SHA-256 ",FileAccess.get_sha256(files["--evidence"]))
	_finish()
