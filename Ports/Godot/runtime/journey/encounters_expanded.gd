extends RefCounted
## Opt-in source-derived original nine-boss reducer (encounters.js).
## Independently validated only for actual gearless warrior profiles,
## empty team, optional original pendulum, no field relic effects. Native
## world coordinator owns all post-command journal projection. Never use
## a fixture or synthetic boss stat table as input to the player.
const NODES=["","tale","tale","doll","breakout","wax","cellar","horse","gate","choice"]
const NEXT=["","village","kiln","village","wax","rain","letter","gate","cassius","choice"]
const PART=[0,2,2,2,3,3,4,4,4,4]
const FACE=[0,109,110,150,111,"067wax",61,112,113,108]
const ART_FORCE=[0,8,5,7,5,8,6,6,8,5]
const ART_NAMES=["","引魂燈","石灰反制","奧術破綻","反詠","火曜餘燼","火曜餘燼","繫索箭","斷潮槳與引魂燈","回岸"]
const ATTR_PROFILES=[
	{"attr":{"str":11,"dex":12,"con":10,"int":13,"wis":12,"cha":12},"maxhp":31},
	{"attr":{"str":11,"dex":11,"con":10,"int":13,"wis":12,"cha":12},"maxhp":31},
	{"attr":{"str":12,"dex":11,"con":11,"int":14,"wis":13,"cha":12},"maxhp":33}]
const BATTLE_KEYS=["n","next","life","full","turn","energy","meds","will","shield","runes","warmth","log","healthRatio","poiseRatio","hp","poise","max","cap","easy","status","sealed","line","exposed","fear","mark","bleed","clockStruck","hearthLit"]
const STATUS=["fear","blind","bleed","mark","counter","chill","seal","push","net","erase","true"]
var data:Dictionary={}
var ready:=false
var _rng:Callable
var _draws:=0
var _rng_bad:=false

func _init(book:Dictionary)->void:
	if book.get("format")!="venus-dream" or book.get("schemaVersion")!=1 or book.get("version")!="3.7.5" or not book.get("content") is Dictionary or not book.get("project") is Dictionary or book["project"].has("journeyPatches"):return
	data=book["content"].get("journey",{})
	if not data.get("bosses") is Array or data["bosses"].size()!=9 or not data.get("spoils") is Array or data["spoils"].size()!=9:return
	for i in range(9):
		var row:Variant=data["bosses"][i]
		if not row is Dictionary or not row.get("name") is String or not _int(row.get("hp"),1,1000000) or not row.get("poise") is Array or row["poise"].size()!=(2 if i==3 else 1) or not data["spoils"][i] is String:return
		for cap in row["poise"]:
			if not _int(cap,2,1000000):return
	ready=true

func _norm(v:Variant)->Variant:
	if v is Array:
		var arr:Array=[]
		for i in v:arr.append(_norm(i))
		return arr
	if v is Dictionary:
		var d:Dictionary={}
		for k in v:d[k]=_norm(v[k])
		return d
	if v is float and is_finite(v) and v==floor(v) and abs(v)<=9007199254740991:return int(v)
	return v
func _eq(a:Variant,b:Variant)->bool:return JSON.stringify(_norm(a))==JSON.stringify(_norm(b))
func _int(v:Variant,lo:int,hi:int)->bool:return (v is int or v is float) and is_finite(float(v)) and floor(float(v))==float(v) and v>=lo and v<=hi
func _truth(v:Variant)->bool:
	if v==null:return false
	if v is bool:return v
	if v is int or v is float:return v!=0
	if v is String:return not v.is_empty()
	return v is Dictionary or v is Array
func _reject(reason:String,draws:int=0)->Dictionary:return {"ok":false,"not_supported":true,"error":reason,"rngCalls":draws}
func _result(s:Dictionary,draws:int=0)->Dictionary:return {"ok":true,"state":s,"error":"","rngCalls":draws,"requiresWorldSync":true,"scope":"opt-in-nine-warrior-original-encounters-local-only"}

func _profile(s:Dictionary,n:int)->String:
	if not ready or n<1 or n>9:return "Unproved original boss definition"
	for key in ["arc","WorldState","life","pack","flags","VenusState"]:
		if not s.get(key) is Dictionary:return "Missing source journey group "+key
	var a:Dictionary=s["arc"]
	if s.get("node")!="journey" or _truth(a.get("sample")) or _truth(a.get("final")) or s.get("job")!="戰士" or not s["WorldState"].get("difficulty") in ["iron_blood","story"]:return "Unproved warrior journey mode"
	if not s["flags"].get("registered") or not s["flags"].get("departure") or not s["flags"].get("chapel") or not a.get("anchors") is Dictionary or not a["anchors"].get("2") is Dictionary:return "Missing genuine first-chapter/arc provenance"
	var profile_id:int=-1
	for index in range(ATTR_PROFILES.size()):
		var p:Dictionary=ATTR_PROFILES[index]
		if _eq(s.get("attr"),p["attr"]) and s.get("maxhp")==p["maxhp"] and s.get("hp")==p["maxhp"]:profile_id=index
	if profile_id<0 or not _eq(s["life"].get("team"),[]) or not _eq(s["pack"].get("bag"),{}) or not _eq(s["pack"].get("worn"),{}):return "Unproved attributes, gear, wounds or companions"
	if a.get("part")!=PART[n] or a.get("id")!=NODES[n] or not a.get("cargo") is Dictionary or not a.get("journal") is Array or not a.get("args") is Dictionary or not a.get("allies") is Array or not a.get("rewards") is Array:return "Unproved actual encounter location"
	var p:Dictionary=a["cargo"]
	if not p.get("bag") is Dictionary or not _eq(p.get("heard"),{}) or p.get("guard")!=1 or not _int(p.get("tick"),0,1000):return "Unproved field cargo"
	for key in p:
		if not key in ["bag","heard","guard","tick"]:return "Unproved optional field cargo state"
	if not (_eq(p["bag"],{}) or _eq(p["bag"],{"pendulum":1})):return "Unproved optional field item"
	if not _int(a.get("stress"),0,20) or a.get("edge",0) not in [0,2] or a.get("armor",0)!=0 or not _int(s["VenusState"].get("venus_consent"),0,6):return "Unproved campaign stat profile"
	var seen:Array=[]
	for reward in a["rewards"]:
		if not _int(reward,1,9) or reward in seen or reward==n:return "Unproved prior encounter reward"
		seen.append(reward)
	if n==1 or n==2:
		var j:int=0 if n==1 else 5
		if a.get("tale")!=j or not a.get("quests") is Dictionary or not a["quests"].get(str(j)) in (["second","late-second"] if n==1 else ["first","late-first"]) or not a.get("note") is String:return "Tale choice effects must precede encounter entry"
	if n==3 and (not _truth(a.get("pendulum")) or p["bag"].get("pendulum")!=1):return "Missing source pendulum"
	if n==4 and (a.get("round")!=3 or not a.get("trialRecord") is Array or a["trialRecord"].size()!=3):return "Missing completed source hearing"
	if n==5 and (a.get("checked")!=true or a.get("spot")!=true):return "Source wax crack not found"
	if n==9 and (_truth(a["args"].get("throne")) or not _truth(a["args"].get("colossus"))):return "Source throne encounter not available"
	# Narrow actual profile whitelist for the three source-tested warrior
	# paths. These values establish scope only; all HP/damage/force/status
	# changes derive independently from rules above, never a fixture.
	var allowed:=false
	var consent:int=int(s["VenusState"]["venus_consent"])
	if profile_id==0:
		var prior:Array=[]
		for i in range(1,n):prior.append(i)
		var stress=[0,0,2,2,5,5,9,9,9,9]
		var ticks=[0,1,13,13,27,27,43,43,43,43]
		allowed=_eq(seen,prior) and a["stress"]==stress[n] and a.get("edge",0)==(0 if n<=3 else 2) and p["tick"]==ticks[n] and _eq(p["bag"],{} if n<=2 else {"pendulum":1}) and consent==0 and a.get("score")==-4 and not _truth(a.get("tags")) and _truth(a.get("crisis"))==(n>=6) and _truth(a.get("pact"))==(n>=7) and _eq(a["allies"],[] if n<=5 else ["border_militia","ally_snowline"]) and a["args"].get("stance")==(null if n<=5 else "betray") and a.get("letterFrom")==(null if n<=5 else "mercy")
	elif profile_id==1:
		allowed=n==9 and _eq(seen,[4,8]) and a["stress"]==3 and a.get("edge",0)==0 and p["tick"]==40 and _eq(p["bag"],{}) and consent==6 and a.get("score")==-4 and _truth(a.get("tags")) and not _truth(a.get("crisis")) and not _truth(a.get("pact")) and _eq(a["allies"],["border_respect","ally_ward","ally_lantern","cavalry"]) and a["args"].get("stance")=="mediate" and a.get("letterFrom")=="snow"
	elif profile_id==2 and n>=4:
		var prior:Array=[]
		for i in range(4,n):prior.append(i)
		allowed=_eq(seen,prior) and a["stress"]==(2 if n<=5 else 5) and a.get("edge",0)==0 and p["tick"]==(27 if n<=5 else 43) and _eq(p["bag"],{}) and consent==(1 if n<=5 else 3 if n==9 else 2) and a.get("score")==6 and _truth(a.get("tags"))==(n>=6) and not _truth(a.get("crisis")) and _truth(a.get("pact"))==(n>=7) and _eq(a["allies"],["ally_lantern"] if n<=5 else ["ally_lantern","ally_ward"]) and a["args"].get("stance")==(null if n<=5 else "mediate") and a.get("letterFrom")==(null if n<=5 else "mercy")
	if not allowed:return "Encounter profile not among source-proved actual routes"
	return ""

func accepts(s:Dictionary)->bool:return _battle_reason(s).is_empty()

func _new(s:Dictionary,n:int,next:String)->Dictionary:
	var a:Dictionary=s["arc"];var boss:Dictionary=data["bosses"][n-1]
	var life:int=int(s["maxhp"])+32+4*(n-1)-mini(10,int(a["stress"]))
	var easy:bool=s["WorldState"]["difficulty"]=="story"
	var hp:int=ceili(float(boss["hp"])*(0.55 if easy else 1.0))
	var cap:int=int(boss["poise"][0])-(1 if easy else 0)
	return {"n":n,"next":next,"life":life,"full":life,"turn":1,"energy":3 if a["rewards"].has(1) else 2,"meds":(1 if _truth(a.get("crisis")) else 2)+int(a["allies"].has("border_militia")),"will":50 if easy else 0,"shield":(30 if _truth(a.get("tags")) else 50) if n==8 else 0,"runes":3 if n==8 else 0,"warmth":n==9 and s["VenusState"]["venus_consent"]>=4,"log":"","healthRatio":1,"poiseRatio":1,"hp":hp,"poise":cap,"max":hp,"cap":cap,"easy":easy}

func entry_status(s:Dictionary,n:int,next:String)->Dictionary:
	var why:=_profile(s,n)
	if why.is_empty() and (s["arc"].has("fight") or next!=NEXT[n]):why="Invalid source encounter entry or exit"
	return {"ok":why.is_empty(),"supported":why.is_empty(),"reason":why,"error":why,"rngCalls":0}

func start(s:Dictionary,n:int,next:String)->Dictionary:
	var r:=entry_status(s,n,next)
	if not r["ok"]:return _reject(r["reason"])
	var x:Dictionary=_norm(s)
	# In tales 0/5, the source story choice writes the response note and
	# journal immediately before startEncounter. Caller must first apply
	# these exact tale effects, not clear or invent them here.
	if n not in [1,2]:x["arc"]["note"]=""
	x["arc"]["fight"]=_new(x,n,next)
	return _result(x)

func _battle_reason(s:Dictionary)->String:
	if not s.get("arc") is Dictionary or not s["arc"].get("fight") is Dictionary:return "Missing source encounter"
	var b:Dictionary=s["arc"]["fight"];var n:Variant=b.get("n")
	if not _int(n,1,9):return "Unproved boss"
	var why:=_profile(s,int(n))
	if why!="":return why
	for key in b:
		if not key in BATTLE_KEYS:return "Unproved battle field "+str(key)
	if b.get("next")!=NEXT[int(n)] or b.get("easy")!=(s["WorldState"]["difficulty"]=="story") or not b.get("log") is String or not b.get("warmth") is bool:return "Bad encounter identity"
	var init:=_new(s,int(n),b["next"])
	if b.get("full")!=init["full"] or b.get("max")!=init["max"] or b.get("cap")!=init["cap"]:return "Unproved max resource or source boss cap"
	if not _int(b.get("life"),0,int(b["full"])) or not _int(b.get("hp"),1,int(b["max"])) or not _int(b.get("poise"),1,int(b["cap"])) or not _int(b.get("turn"),1,100000) or not _int(b.get("energy"),0,6) or not _int(b.get("will"),0,100) or not _int(b.get("meds"),0,int(init["meds"])) or not _int(b.get("shield"),0,1200000) or not _int(b.get("runes"),0,3):return "Malformed live battle resources"
	if n!=8 and (b["shield"]!=0 or b["runes"]!=0):return "Shield/runes not source boss"
	if n!=9 and b["warmth"]:return "Unproved hearth warmth"
	if b.has("status") and b["status"]!=null and not b["status"] in STATUS:return "Unproved enemy status"
	if b.has("sealed") and b["sealed"]!=null and not b["sealed"] in ["art","cut"]:return "Invalid enemy seal"
	if b.has("line") and (n!=4 or b["line"]!=1):return "Invalid source squad phase"
	for key in ["clockStruck","hearthLit"]:
		if b.has(key) and b[key]!=true:return "Invalid boolean battle hook"
	if b.has("clockStruck") and n!=3 or b.has("hearthLit") and n!=9:return "Unsupported boss hook"
	for key in ["fear","mark","exposed"]:
		if b.has(key) and not _int(b[key],0,3):return "Invalid status duration"
	if b.has("bleed"):
		if not b["bleed"] is Array or b["bleed"].size()>3:return "Invalid bleed"
		for tick in b["bleed"]:
			if not _int(tick,1,3):return "Invalid bleed duration"
	for ratio in ["healthRatio","poiseRatio"]:
		if b.has(ratio) and (not (b[ratio] is float or b[ratio] is int) or not is_finite(float(b[ratio])) or b[ratio]<0 or b[ratio]>1):return "Invalid difficulty ratio"
	return ""

func _plan(b:Dictionary)->Dictionary:
	var n:int=int(b["n"]);var t:int=int(b["turn"]);var low:bool=b["hp"]<=b["max"]/2.0;var even:bool=t%2==0
	var a:Array=[]
	match n:
		1:a=["硬拉原魂",14,"fear"] if even else ["兩聲哭喊",6,null]
		2:a=["殘沫迷霧",8,"blind"]
		3:a=["排斥暴走 · 連擊與流血",16,"bleed"] if low else ["陶臂碾壓",9,null]
		4:a=["銀槍 · 禁療與剝籍",13,"mark"] if b.get("line",0) else ["唱詩 · 除籍恐懼",12,"fear"]
		5:a=["孤注狂攻",22,null] if b["hp"]<=b["max"]*0.25 else (["寒蠟重劈",20,"chill"] if even else ["冰水滲漏",10,"chill"]) if low else ["盾牆反擊",11,"counter"]
		6:a=["灰原血誓 · 流血與封印",15,"seal"] if low else ["冰霜橫斬",12,"chill"]
		7:a=["鐵蹄踏碎 · 擊退",26,"push"] if even else ["寒馬蓄力",4,null]
		8:a=["本名鐵網 · 拘束與回盾",15,"net"] if t%3==0 else ["萬魂捶擊",13,null]
		9:a=["無名抹除 · 每回合須破勢 4",32,"erase"] if low else ["平等收割 · 穿透格擋",13,"true"]
	return {"name":a[0],"hit":ceili(float(a[1])*(0.6 if b["easy"] else 1.0)),"effect":a[2]}

func _opt(b:Dictionary,key:String,label:String,hint:String)->Dictionary:
	return {"selector":{"kind":"encounter-key","key":key,"encounterId":int(b["n"]),"turn":int(b["turn"])},"label":label,"hint":hint,"warning":"","available":true,"supported":true,"reason":""}
func _options(b:Dictionary)->Array:
	var n:int=int(b["n"]);var opts:Array=[]
	if b["life"]==0:return [_opt(b,"retry","整隊重戰","可在設定切換敘事巡禮")]
	if n in [2,5] and b["hp"]*5<=b["max"]:opts.append(_opt(b,"mercy","刀背壓服","封存編號帳本" if n==2 else "取出 734 密信，留下體面"))
	if b.get("status")=="net":
		opts.append(_opt(b,"free","扯開鐵網","解除拘束 · 回復 2 資源"));return opts
	if b["runes"]>0:opts.append(_opt(b,"rune","掩護受傷的法師，請他解開古誓","拆除 1 柱 · 破勢 4 · 掩護占用本回合，招式不回復資源"))
	if b.get("status")!="push" and b.get("sealed")!="cut":opts.append(_opt(b,"cut","試探斬擊","破勢 2 · 回復 2 資源"))
	if b["energy"]>=2 and b.get("sealed")!="art":opts.append(_opt(b,"art",ART_NAMES[n],"消耗 2 資源 · 破勢 "+str(ART_FORCE[n])))
	opts.append(_opt(b,"guard","重盾格擋","回復 3 資源 · 破勢 2 · 減傷八成"))
	if b["will"]>=100:opts.append(_opt(b,"burst","奧義　·　逆潮","耗盡奧義 · 破勢 12"))
	if _truth(b.get("mark")) or _truth(b.get("fear")) or not b.get("bleed",[]).is_empty():opts.append(_opt(b,"clean","淨化傷勢","解除禁療、流血與恐懼 · 破勢 3"))
	if b["meds"]>0 and not _truth(b.get("mark")) and b["life"]<b["full"]:opts.append(_opt(b,"heal","包紮傷口　× "+str(int(b["meds"])),"恢復 32 生命 · 回復 1 資源"))
	return opts

func view(s:Dictionary)->Dictionary:
	var why:=_battle_reason(s)
	if why!="":return _reject(why)
	var a:Dictionary=s["arc"];var b:Dictionary=_norm(a["fight"]);var n:int=b["n"];var plan:=_plan(b)
	var tips=["","引魂燈可以拉開纏在一起的兩道影子。","趁霧還薄，揚起石灰。留手需壓到兩成生命。","鐘擺指向排斥點，奧術能穿透厚陶甲。","前排銀槍會在傷口上留下禁療的印。" if b.get("line",0) else "先破後排唱詩班的詠唱，再攻前排。","火能融蠟。剩下兩成生命時可用刀背壓服。","血誓會封住一項招式。","寒馬骨甲抵擋四成物理傷害，繫索能截斷衝鋒。","先用解咒拆去三座古誓柱，再打碎護盾。","無名抹除時，回岸或奧義能把她帶回來。"]
	var desc={"blind":"致盲 · 普攻落空","chill":"寒冷 · 破勢 −1","push":"擊退 · 封鎖普攻","net":"鐵網 · 先掙脫","seal":"封印 · 一式失效"}
	var lines:PackedStringArray=[]
	if b["log"]!="":lines.append(b["log"])
	if b.get("status")!=null and desc.has(b["status"]):lines.append(desc[b["status"]])
	if b.get("mark",0):lines.append("禁療與受擊增傷 · "+str(b["mark"])+" 回合")
	if b.get("fear",0):lines.append("恐懼 · 傷害 −20% · "+str(b["fear"])+" 回合")
	if not b.get("bleed",[]).is_empty():lines.append("流血 "+str(b["bleed"].size())+" 層")
	lines.append(tips[n])
	if b["runes"]>0:lines.append("柱後的法師舉起受傷的手。「替我擋住它。我還能念。」")
	if n==9 and b["warmth"]:lines.append("維納斯 · 灶火餘溫　驅散恐懼，下一次親自出手必定暴擊。")
	var speaker:String="第 "+str(b["turn"])+" 回合　·　"+plan["name"]+"　"+str(plan["hit"])+" 傷害"
	var text:String="\n".join(lines)
	if not b["life"]:speaker="退回上一道門";text="有一隻手抓住你的衣領，硬把你拖回了門內。"+b["log"]
	return {"ok":true,"error":"","scene":{"node":a["id"],"title":data["bosses"][n-1]["name"],"speaker":speaker,"text":text,"note":a["note"],"face":FACE[n],"art":"village" if a["part"]==2 else "trial" if a["part"]==3 else "weir","actorIds":[],"options":_options(b)}}

func _draw()->float:
	if not _rng.is_valid():
		_rng_bad=true;return 0.0
	var v:Variant=_rng.call();_draws+=1
	if not (v is int or v is float) or not is_finite(float(v)) or v<0 or v>=1:
		_rng_bad=true;return 0.0
	return float(v)

func apply(s:Dictionary,selector:Dictionary,rng:Callable=Callable())->Dictionary:
	var why:=_battle_reason(s)
	if why!="":return _reject(why)
	var b0:Dictionary=_norm(s["arc"]["fight"])
	var offered:=false
	for option in _options(b0):
		if _eq(option["selector"],selector):offered=true
	if not offered:return _reject("Unavailable, forged or stale source combat selector")
	_rng=rng;_draws=0;_rng_bad=false
	var k:String=selector["key"]
	var x:Dictionary=_norm(s);var a:Dictionary=x["arc"];var b:Dictionary=a["fight"];var n:int=b["n"]
	var has_reward:Array=a["rewards"]
	a["note"]=""
	if k=="retry":
		a["fight"]=_new(x,n,b["next"])
		return _result(x)
	var plan:=_plan(b);var old_status:Variant=b.get("status")
	var art:bool=k=="art";var guard:bool=k=="guard";var mercy:bool=k=="mercy";var burst:bool=k=="burst"
	var bonus:String=""
	if n==9 and b["warmth"] and not _truth(b.get("hearthLit")):
		b["hearthLit"]=true;b["fear"]=0;bonus+="維納斯攏起灶火，恐懼散了。"
	b.erase("healthRatio");b.erase("poiseRatio")
	var values:Dictionary={"cut":[14,2,2],"art":[23,ART_FORCE[n],-2],"guard":[4,2,3],"burst":[42,12,0],"heal":[0,0,1],"clean":[0,3,2],"free":[0,0,2],"rune":[0,4,1],"mercy":[0,0,0]}
	var dmg:int=values[k][0];var force:int=values[k][1];var energy:int=values[k][2]
	b["status"]=null;b["sealed"]=null
	if k=="clean":b["fear"]=0;b["mark"]=0;b["bleed"]=[]
	if k=="heal":b["meds"]-=1;b["life"]=mini(b["full"],b["life"]+32)
	if k=="rune":
		energy=0;b["runes"]-=1;bonus+="你撐住鐵網，法師唸完了古誓，一座符柱沿刻痕裂開。"
	if guard and has_reward.has(5):force+=2
	if k=="cut":force+=1 # proved warrior specialty, not other careers
	if dmg:
		var m:int=0
		for v in x["attr"].values():m=maxi(m,int(v))
		dmg+=floori((m-10)/2.0)+int(a.get("edge",0))
	if not burst and not art and n in [3,7]:dmg=ceili(dmg*(0.6 if n==7 else 0.65))
	if art and n in [3,7] and not _truth(b.get("exposed")):dmg=ceili(dmg*(1-0.2*(0.7 if has_reward.has(3) else 1.0)))
	if b.get("fear",0):dmg=ceili(dmg*0.8);b["fear"]-=1
	if b.get("mark",0):b["mark"]-=1
	if b.get("exposed",0):force+=1;dmg=ceili(dmg*1.25);b["exposed"]-=1
	if art and n in [1,3,6,8]:b["exposed"]=2
	if old_status=="chill":force=maxi(0,force-1)
	if has_reward.has(2) and b["turn"]==1:force+=1
	if n==3 and (_truth(a.get("pendulum")) or _truth(a["cargo"]["bag"].get("pendulum"))) and dmg and not _truth(b.get("clockStruck")):b["clockStruck"]=true;force=maxi(force,b["cap"])
	if k=="cut" and (old_status=="blind" or n==2 and _draw()<0.2):dmg=0;force=0
	var broke:bool=force>=b["poise"]
	if broke:
		b["poise"]=b["cap"]
		if n==4 and not b.get("line",0):b["line"]=1;b["poise"]=b["cap"]
		dmg=ceili(dmg*(1.75 if has_reward.has(6) else 1.5));energy+=1
	else:b["poise"]-=force
	if b["warmth"] and dmg and not guard:
		dmg*=2;b["warmth"]=false;bonus+="灶火餘溫，這一擊暴擊。"
	if (n==4 and not b.get("line",0)) or b["runes"]>0:dmg=0
	var block:int=mini(dmg,b["shield"]);b["shield"]-=block;dmg-=block
	if n in [2,5] and b["hp"]>b["max"]*0.2 and not burst and dmg>=b["hp"]:dmg=b["hp"]-maxi(1,floori(b["max"]*0.2))
	b["hp"]=maxi(0,b["hp"]-dmg)
	if mercy or b["hp"]==0:
		if _rng_bad:return _reject("Missing or invalid supplied source RNG",_draws)
		match n:
			2:a["privacy"]=mercy
			5:
				a["letter"]=true;a["letterFrom"]="mercy" if mercy else "defeat";a["letterUse"]="held";a["secret734"]="none"
				if not a.get("fates") is Dictionary:a["fates"]={}
				a["fates"]["ANT_04"]="subdued_734" if mercy else "fallen_734"
			6:a["pact"]=true;a["kingFate"]="defeated"
			8:a["args"]["colossus"]=true
			9:a["args"]["throne"]=true
		a["rewards"].append(n);a["id"]=b["next"];a.erase("fight")
		a["note"]=("刀背壓服，" if mercy else "擊破，")+"取得"+str(data["spoils"][n-1])+"。"+bonus
		a["journal"].append(str(data["bosses"][n-1]["name"])+"　"+a["note"])
		return _result(x,_draws)
	var effect:Variant=plan["effect"]
	var stopped:bool=force>=4 if effect=="erase" else (k=="clean" or broke or (has_reward.has(2) and b["turn"]==1) or (art and (n==2 or n==7 and effect=="push")))
	if effect=="erase":bonus+="無名抹除 · 本回合破勢 "+str(force)+"／4。"
	var hit:int=0 if stopped else int(plan["hit"])
	if b.get("mark",0) and hit:hit=ceili(hit*1.35)
	if hit and effect!="true":
		hit=maxi(1,hit-int(a.get("armor",0)))
		if guard:hit=ceili(hit*0.2)
	if not stopped and not guard and effect!=null and not (has_reward.has(6) and _draw()<0.5):
		if effect in ["seal","bleed"]:
			var bleed:Array=b.get("bleed",[]).duplicate();bleed.append(3)
			b["bleed"]=bleed.slice(maxi(0,bleed.size()-3))
		if effect=="fear" and not has_reward.has(1):b["fear"]=2
		if effect=="mark":b["mark"]=2
		if effect=="seal":b["sealed"]="art" if _draw()<0.5 else "cut"
		if effect=="net":b["shield"]+=12
		if effect=="blind":energy-=1
		if effect=="counter" and k=="cut":hit+=3
		if not (effect=="chill" and has_reward.has(5) or effect=="fear" and has_reward.has(1)):b["status"]=effect
	if _rng_bad:return _reject("Missing or invalid supplied source RNG",_draws)
	if not b.get("bleed",[]).is_empty():
		hit+=b["bleed"].size()*3
		var ticks:Array=[]
		for tick in b["bleed"]:
			if tick-1>0:ticks.append(tick-1)
		b["bleed"]=ticks
	b["life"]=maxi(0,b["life"]-hit);b["energy"]=mini(5 if b.get("fear",0) else 6,maxi(0,b["energy"]+energy))
	b["will"]=mini(100,(0 if burst else b["will"]+23)+(30 if guard and has_reward.has(7) else 0))
	b["log"]=bonus+("截斷意圖。" if stopped else "")+"造成 "+str(dmg)+" 傷害"+("，削盾 "+str(block) if block else "")+"，承受 "+str(hit)+"。";b["turn"]+=1
	return _result(x,_draws)
