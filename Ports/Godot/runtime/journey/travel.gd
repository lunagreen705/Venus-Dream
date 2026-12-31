extends RefCounted
## P2a four seasons, independent pure reducer. Text from the portable content
## plus exact campaign.js literals. No global journal/continuity transaction.
var book:Dictionary
var journey:Dictionary
var writing:Dictionary
var b3:Dictionary
const NODES=["out","work","forge","god","village","tale","feast"]
const JOBS=["inn","craft","family","cult"]
const CHORES=["neighbor","want","rest"]
const QUEST_RESULTS=["first","second","late-first","late-second","missed"]
const OUT_ENDINGS={"invite":"那把空椅子還在等人。","pilgrimage":"路還沒有走完。","awake":"醒來後留下的空欄，正好夾進行囊。","reversed":"橋另一頭，有人先移開了視線。"}
const NEWS=["紅絲劇團把西郊的鐘聲演成勝仗。","兩國商隊帶來了蓋著不同國璽的同一張戰報。","送皮革的人說，鐵堰工錢早從冬糧裡扣了。","第一批戴罪士兵將在初雪後開拔。"]
func _init(snapshot:Dictionary)->void:
	book=snapshot
	var c:Variant=book.get("content")
	journey=c["journey"] if c is Dictionary and c.get("journey") is Dictionary else {}
	writing=c["journeyWriting"] if c is Dictionary and c.get("journeyWriting") is Dictionary else {}
	b3=journey.get("continuity",{}) if journey.get("continuity") is Dictionary else {}
func _reject(reason:String)->Dictionary:return {"ok":false,"not_supported":true,"error":reason,"rngCalls":0}
func _int(v:Variant)->bool:return (v is int or v is float) and is_finite(float(v)) and float(int(v))==float(v)
func _truth(v:Variant)->bool:
	if v==null:return false
	if v is bool:return v
	if v is int or v is float:return v!=0
	if v is String:return not v.is_empty()
	return v is Array or v is Dictionary
func _present(s:Dictionary,k:String)->bool:
	return not _truth(s["life"]["left"].get(k)) and s["web"]["visits"].get(k)!=-1 and not (k=="lucien" and (_truth(s["flags"].get("lucienBreak")) or _truth(s["flags"].get("prayerGiven")))) and not (k=="vera" and _truth(s["flags"].get("Vera_SelfSave")))
func _source_ok()->bool:
	if book.get("format")!="venus-dream" or book.get("schemaVersion")!=1 or book.get("version")!="3.7.5":return false
	if not book.get("project") is Dictionary or book["project"].has("journeyPatches"):return false
	if not journey.get("seasons") is Array or journey["seasons"].size()!=4 or not writing.get("seasons") is Array or writing["seasons"].size()!=4:return false
	if not journey.get("tales") is Array or journey["tales"].size()!=8 or not writing.get("tales") is Array or writing["tales"].size()!=8:return false
	for i in range(4):
		var row:Variant=journey["seasons"][i]
		if not row is Array or row.size()<3 or not row[0] is String or not row[1] is String or not row[2] is String or not writing["seasons"][i] is String:return false
	for i in range(8):
		var row:Variant=journey["tales"][i]
		if not row is Array or row.size()!=8 or not _int(row[7]) or not writing["tales"][i] is String:return false
		for k in range(7):
			if not row[k] is String:return false
	if not b3.get("late") is Array or b3["late"].size()!=8:return false
	for line in b3["late"]:
		if not line is String:return false
	var continuity_fields:Dictionary={"spring":["philo","page","copy","vera","ash","lucien","prayer","ward","lorin","scar"],"echo":["alone","scar","loaf"],"follow":["faeSold","faeKept","kiln","order"]}
	for k in continuity_fields:
		if not b3.get(k) is Dictionary:return false
		for field in continuity_fields[k]:
			if not b3[k].get(field) is String:return false
	return true
func _valid(s:Dictionary)->String:
	if not _source_ok():return "Unsupported season snapshot or project overrides"
	if s.get("node")!="journey" or not s.get("arc") is Dictionary:return "Missing journey state"
	var a:Dictionary=s["arc"]
	if a.get("part")!=2 or not a.get("id") in NODES or _truth(a.get("sample")) or _truth(a.get("fight")) or _truth(a.get("final")):return "Only live first-four-season scenes supported"
	if not _int(a.get("season")) or a["season"]<0 or a["season"]>3:return "Invalid season"
	var i:int=int(a["season"])
	var node:String=a["id"]
	if node=="out" and i!=0:return "Invalid travel departure"
	if not s.get("VenusState") is Dictionary or not OUT_ENDINGS.has(s["VenusState"].get("ch1_ending")):return "Missing first-chapter route"
	for field in ["flags","life","web","hidden"]:
		if not s.get(field) is Dictionary:return "Missing state field: "+field
	if not s["life"].get("left") is Dictionary or not s["web"].get("visits") is Dictionary or not s["web"].get("cases") is Dictionary:return "Missing witness provenance"
	for k in ["eth","pol","fai","des"]:
		if not _int(s["hidden"].get(k)):return "Missing hidden attribute"
	if not _int(s.get("gold")) or not _int(s.get("hp")) or not _int(a.get("stress")) or a["stress"]<0:return "Missing journey resources"
	if not a.get("args") is Dictionary or not a.get("work") is Dictionary or not a.get("quests") is Dictionary or not a.get("chores") is Array or not a.get("journal") is Array or not a.get("allies") is Array or not a.get("note") is String:return "Missing season fields"
	var worked:int=0
	for k in JOBS:
		if not _int(a["work"].get(k)) or a["work"][k]<0 or a["work"][k]>4:return "Invalid livelihood record"
		worked+=int(a["work"][k])
	if worked!=(i if node in ["out","work"] else i+1):return "Season work count disagrees with clock"
	for k in a["quests"]:
		if not str(k).is_valid_int() or int(k)<0 or int(k)>2*i+1 or not a["quests"][k] in QUEST_RESULTS:return "Invalid quest record"
	for j in range(2*i):
		if not a["quests"].has(str(j)):return "Missing previous season's quest resolution"
	if not node in ["out","work"]:
		if not _int(a.get("main")) or not _int(a.get("short")) or a["main"]<0 or a["main"]>2 or a["short"]<0 or a["short"]>2:return "Invalid season action budget"
		if a["chores"].size()!=2-int(a["short"]):return "Short time inconsistent with chores"
	var used:Array=[]
	for k in a["chores"]:
		if not k in CHORES or used.has(k):return "Invalid duplicate chore"
		used.append(k)
	if node=="tale" and (not _int(a.get("tale")) or not int(a["tale"]) in [2*i,2*i+1] or a["quests"].has(str(int(a["tale"]))) or not a.get("late") is bool or a["late"]!=(a["main"]==0)):return "Invalid active tale"
	var season:Array=journey["seasons"][i]
	if a.get("date")!=(season[0].substr(0,4)+" "+season[1] if node=="feast" else season[0]) or a.get("stage")!=(1 if i==0 and node!="feast" else 2):return "Invalid source date or stage"
	if node=="feast" and (a["main"]!=0 or not a["quests"].has(str(2*i)) or not a["quests"].has(str(2*i+1))):return "Feast before local obligations resolved"
	if not a.get("exhibits") is Array or a["exhibits"].size()!=6 or not a.get("proofSources") is Array or a["proofSources"].size()!=6:return "Missing evidence provenance"
	for j in range(6):
		if not a["exhibits"][j] is bool:return "Invalid evidence slot"
		if a["exhibits"][j] and not a["proofSources"][j] is String:return "Missing held provenance"
		if not a["exhibits"][j] and a["proofSources"][j]!=null:return "Unheld evidence source"
	if not a.get("cargo") is Dictionary or not a["cargo"].get("bag") is Dictionary or not _int(a["cargo"].get("tick")) or a["cargo"]["tick"]<0:return "Missing cargo clock"
	var cargo:Dictionary=a["cargo"]
	if _truth(cargo.get("page")) or _truth(cargo.get("wine")) or (_truth(cargo["bag"].get("bm_clay_shard")) and not _truth(cargo.get("whisper"))):return "Optional cargo page or aging penalty requires its own reducer"
	return ""
func _scene_key(a:Dictionary)->String:
	var node:String=a["id"]
	var i:int=int(a["season"])
	if node in ["work","village","feast"]:node+="."+writing["seasons"][i]
	elif node=="tale":node+="."+writing["tales"][int(a["tale"])]+(".late" if a["late"] else ".early")
	return "p2."+node
func _opt(options:Array,a:Dictionary,key:String,label:String,hint:String="",supported:bool=true,reason:String="",warning:String="")->void:
	options.append({"selector":{"kind":"choice","choiceId":_scene_key(a)+"/"+key},"label":label,"hint":hint,"warning":warning,"available":true,"supported":supported,"reason":reason})
func _show(sc:Dictionary,title:String,body:String,face:Variant="",speaker:String="旅途",art:String="village")->void:
	sc.merge({"title":title,"text":body,"face":face,"speaker":speaker,"art":art},true)
func _tale_letter(s:Dictionary,j:int)->String:
	var p:Dictionary=b3["spring"]
	var f:Dictionary=s["flags"]
	if j==3:return p["lucien"]+(p["prayer"] if _truth(f.get("Lucien_ForeheadTestimony")) else "") if _present(s,"lucien") else p["ward"]
	if j==4 and _present(s,"lorin"):return p["lorin"]+(p["scar"] if _truth(f.get("Loin_PrepaidDeath")) else "")
	if j==5:
		var fae:Variant=s["web"]["cases"].get("fae")
		return b3["follow"]["faeSold"] if fae==1 else b3["follow"]["faeKept"] if fae==-1 else ""
	if j==7:
		var dead:Variant=s["web"]["cases"].get("dead")
		return "她把那枝白花壓在賓客席名單裡。" if dead==1 else "巡隊代讀的賀詞，折了一次又一次。" if dead==-1 else ""
	return ""
func _spring(s:Dictionary)->String:
	var p:Dictionary=b3["spring"]
	var f:Dictionary=s["flags"]
	var copy:bool=_truth(f.get("Philo_Neologism"))
	return (p["philo"]+(p["page"] if copy else "") if _present(s,"philo") else p["copy"] if copy else "")+(p["vera"] if _present(s,"vera") else p["ash"])
func _tale_effect(state:Dictionary,key:String)->Dictionary:
	var x:Dictionary=state.duplicate(true)
	var a:Dictionary=x["arc"]
	var j:int=int(a["tale"])
	var t:Array=journey["tales"][j]
	var answer:String=t[3] if key=="first" else t[5]
	a["quests"][str(j)]=("late-" if a["late"] else "")+key
	a["journal"].append(t[0]+("　·　遲到" if a["late"] else "　·　赴約")+"　"+answer)
	a["note"]=answer
	if key=="first":_gain(x,"eth",1 if a["late"] else 3)
	else:
		_gain(x,"pol",5)
		x["gold"]+=12 if j==2 else 15 if j==4 else 0
	if j==0 and key=="first" and not a["allies"].has("border_respect"):a["allies"].append("border_respect")
	return x
func view(s:Dictionary)->Dictionary:
	var reason:String=_valid(s)
	if reason!="":return _reject(reason)
	var a:Dictionary=s["arc"]
	var i:int=int(a["season"])
	var node:String=a["id"]
	var season:Array=journey["seasons"][i]
	var tales:Array=journey["tales"]
	var w:Dictionary=a["work"]
	var f:Dictionary=s["flags"]
	var options:Array=[]
	var sc:Dictionary={"node":node,"journeyKey":_scene_key(a),"actorIds":[],"note":a["note"],"options":options}
	match node:
		"out":
			_show(sc,"離開王都","橋頭市集的車轍裡有碎冰。車夫抬起油布，讓你把行李塞到籠子底下。「過了這座橋，公文上就找不到你的住處了。」\n\n你回頭看了一眼。"+OUT_ENDINGS[s["VenusState"]["ch1_ending"]],0,"車夫","market")
			if s["gold"]>=15:_opt(options,a,"cart","搭車去灰堰村","40 日 · 15 G")
			_opt(options,a,"escort","沿路替商隊守夜","50 日 · 免車資")
		"work":
			_show(sc,"灰堰村　·　"+season[0],season[2]+"\n\n旅店、手藝或家業，任一項累積三季，封倉後就能留下來。村長把空白的那一行轉向你。「這一季，打算怎麼過？」",97,"雙刻門柱的老木匠")
			var names:Array=["開一間旅店","替商隊修補裝備","與家人重刻門柱","把夢寫成新教義"]
			var hints:Array=["12–18 G · 收聽行商戰報","10 G · 永久強化一件裝備","壓力歸零 · 人倫 +5","25–40 G · 信仰 +6 · 三季獻名成教"]
			for j in range(4):
				var k:String=JOBS[j]
				var hint:String=hints[j]+(("　·　"+("本季成教，不能藉此扎根" if k=="cult" else "本季做滿三季，封倉後可留下")) if w[k]==2 else "")
				_opt(options,a,k,names[j]+"　·　"+str(int(w[k]))+" 季",hint)
		"forge":
			_show(sc,"第七枚暗鉚","新靴只走了半里，鞋底就張了嘴。軍需處照著死去師傅的記號打了六枚鉚釘，藏在內裡的第七枚卻省掉了。")
			_opt(options,a,"village","把暗鉚敲回護腕","後續交鋒每擊減傷 1")
			_opt(options,a,"edge","取銼刀磨出一線新鋒","後續交鋒出手傷害 +2")
		"god":
			_show(sc,"潮間帶的第一聲啼哭","泥裡多了一行光腳印。第一個捐錢救親的人拿著康復證來找你。「那一條戒律，可以收回嗎？她好了，想跟我回家。」")
			_opt(options,a,"village","塗掉紙上那一條","潮間帶已記住獻名 · 同意 −2")
			_opt(options,a,"command","把康復證釘上新祭壇","信仰 +20 · 獻名的代價仍在")
		"village":
			var missed:PackedStringArray=[]
			for j in [2*i,2*i+1]:
				if not a["quests"].has(str(j)):missed.append(tales[j][0])
			var body:String=season[2]+"\n\n"+("來得晚，便有人先替你把話說了。季末沒去的地方只會留下便條。" if a["main"] else "村口的長桌已經搬出來了。還能在附近走走。")
			if a["main"]==0 and not missed.is_empty():body+="\n\n未赴約　"+"、".join(missed)+"。季末可讀便條。"
			_show(sc,"等回音的人",body,0,season[1]+"之前")
			if a["main"]>0:
				for j in [2*i,2*i+1]:
					if not a["quests"].has(str(j)):_opt(options,a,"tale_"+writing["tales"][j],tales[j][0],"主行動"+(" · 晚到" if a["main"]==1 else ""))
				var hint:String="主行動 · 8 G · 政治 +10"
				var warning:String=""
				if a["main"]==1 and not missed.is_empty():
					var names:PackedStringArray=[]
					for n in missed:names.append("〈"+n+"〉")
					hint+="　·　代班後將錯過"+"、".join(names)
					warning="這是本季最後一次主行動。代班後將錯過"+"、".join(names)+"。"
				_opt(options,a,"day","去軍需處代班",hint,true,"",warning)
			if a["short"]>0:
				if not a["chores"].has("neighbor"):_opt(options,a,"neighbor",["替空椅添湯","隨施濟所往渡船送藥","摸索井壁的暗格","去無籍夜集換糧"][i],"短時 · 人倫 +5")
				if not a["chores"].has("want"):_opt(options,a,"want","抄下她在夢裡說過的每一句","短時 · 慾望 +25")
				if not a["chores"].has("rest"):_opt(options,a,"rest","回灶邊歇一晚","短時 · 清除疲憊")
			if a["main"]==0:_opt(options,a,"feast","赴"+season[1]+"的約","結束本季，剩餘短時不保留" if a["short"] else "結束本季")
			_opt(options,a,"field372","走進暗巷，清點行囊","市集、學派奇物與門牌委託",false,"Optional field domain not installed")
		"tale":
			var j:int=int(a["tale"])
			var t:Array=tales[j]
			var letter:String=_tale_letter(s,j)
			var body:String=(letter+"\n\n" if not letter.is_empty() else "")+("來遲一步。"+b3["late"][j] if a["late"] else t[1])+(b3["follow"]["kiln"] if j==5 else "")
			_show(sc,t[0],body,int(t[7]),"灰堰村與鄰鎮")
			_opt(options,a,"first",t[2],"",j!=5,"Unproved actual encounter 2 source profile" if j==5 else "")
			_opt(options,a,"second",t[4],"",j!=0,"Unproved actual encounter 1 source profile" if j==0 else "")
		"feast":
			var reversed:bool=s["VenusState"]["ch1_ending"]=="reversed"
			var second:String="船頭空位多了半塊黑麥麵包。"+("茶攤邊，一角灰斗篷很快轉過去。" if reversed else "")+(b3["echo"]["alone"] if not _present(s,"lorin") else b3["echo"]["scar"] if _truth(f.get("Loin_PrepaidDeath")) else b3["echo"]["loaf"] if _truth(f.get("miloShared")) else "洛茵把麵包分了，船靠岸時，最小的一塊還在她手裡。")
			var lines:Array=["空椅前的碗還熱著。屋主隔一會就添一勺，說怕有人回來只喝得到油皮。你在門閂上摸到一層海鹽。",second,"井水裡閃過兩個下雨的冬夜。一夜，她伸手去端粥，燙紅了手指才笑。另一夜，炭熄了，她學你捧著碗，小口小口吹著粥。","九十一日的第一張稅單要八枚，最後一張要十枚。兩方的紅蠟都封在同一塊倉門板上。"]
			_show(sc,season[1],lines[i]+("茶館裡那位借用別人名字的灰衣客，在你轉頭前收起了杯子。" if i==3 and reversed else ""),[144,0,0,142][i],season[0],"z2_port" if i==1 else "village")
			if i<3:_opt(options,a,"work","等下一季的第一封信")
			else:
				var why:String="Levy and next chapter handoff not installed"
				if s["gold"]>=18:_opt(options,a,"ledger","分付兩方稅吏","8 + 10 G",false,why)
				if _truth(a.get("cache")):_opt(options,a,"cache","從洗井日的暗格取出糧票","",false,why)
				if _truth(a.get("barter")):_opt(options,a,"barter","交上夜集換來的糧袋","",false,why)
				_opt(options,a,"collector","亮刃打退夜巡催債團","爭奪債券與維斯塔暗信",false,"Encounter 10 not installed")
				if _truth(a["cargo"]["bag"].get("bm_shadow_coin")):_opt(options,a,"coinPass","向無聲出示無面銅幣，走夜集換糧","安全通行 · 帶走莫爾的抄本",false,why)
				_opt(options,a,"night","沿地窖的梯子下去，找人換糧","留一筆人情債",false,why)
	return {"ok":true,"scene":sc,"error":""}
func _gain(s:Dictionary,k:String,n:int)->void:s["hidden"][k]=mini(100,int(s["hidden"][k])+n)
func apply(s:Dictionary,selector:Dictionary,rng:Callable=Callable())->Dictionary:
	var before:Dictionary=view(s)
	if not before.get("ok",false):return before
	var opt:Dictionary={}
	for c in before["scene"]["options"]:
		if c["selector"]==selector:opt=c;break
	if opt.is_empty():return _reject("Unavailable or forged season selector")
	if not opt["supported"]:return _reject(opt["reason"])
	var key:String=selector["choiceId"].split("/")[-1]
	var x:Dictionary=s.duplicate(true)
	var a:Dictionary=x["arc"]
	var g:Dictionary=a["args"]
	var w:Dictionary=a["work"]
	var node:String=a["id"]
	var i:int=int(a["season"])
	var season:Array=journey["seasons"][i]
	var tales:Array=journey["tales"]
	var rng_calls:int=0
	a["note"]=""
	match node:
		"out":
			a["id"]="work"
			if key=="cart":x["gold"]-=15
			else:a["stress"]+=1;a["note"]="五十天裡，你學會隔著手套分辨磨損的鉚釘。"
		"work":
			var n:int=0
			if key in ["inn","cult"]:
				if not rng.is_valid():return _reject("RNG required for source income")
				var value:Variant=rng.call()
				if not (value is int or value is float) or not is_finite(float(value)) or value<0 or value>=1:return _reject("Invalid income RNG")
				rng_calls=1
				n=12+floori(float(value)*7) if key=="inn" else 25+floori(float(value)*16)
			w[key]+=1;a["id"]="village";a["chores"]=[];a["main"]=2;a["short"]=2
			match key:
				"inn":x["gold"]+=n;a["note"]="入帳 "+str(n)+" G。"+NEWS[i];a["journal"].append(NEWS[i])
				"craft":x["gold"]+=10;a["id"]="forge"
				"family":_gain(x,"eth",5);a["stress"]=0;a["note"]="第二個名字比你的高了一截。刻字的人說，墊腳的磚還沒撤。"
				"cult":
					x["gold"]+=n;_gain(x,"fai",6);a["note"]="香資 "+str(n)+" G。紙上又添一個名字。"
					if w["cult"]==3:g["createdGod"]=true;g["religionFounded"]=true;a["id"]="god"
			g["settled"]=maxi(int(w["inn"]),maxi(int(w["craft"]),int(w["family"])))>=3
		"forge":
			a["id"]="village"
			if key=="village":a["armor"]=int(a.get("armor",0))+1
			else:a["edge"]=int(a.get("edge",0))+2
		"god":
			a["id"]="village"
			if key=="village":_gain(x,"eth",5)
			else:_gain(x,"fai",20)
		"village":
			if key.begins_with("tale_"):
				var j:int=writing["tales"].find(key.trim_prefix("tale_"))
				a["tale"]=j;a["late"]=a["main"]==1;a["main"]-=1;a["id"]="tale"
			elif key=="day":
				a["main"]-=1;x["gold"]+=8;a["stress"]+=1;_gain(x,"pol",10);a["note"]="你替缺勤的書記簽了名。他的錢袋還掛在桌腳。"
			elif key=="feast":
				a["id"]="feast";a["date"]=season[0].substr(0,4)+" "+season[1]
				if i==0:a["stage"]=2
				for j in [2*i,2*i+1]:
					if not a["quests"].has(str(j)):
						a["quests"][str(j)]="missed"
						a["journal"].append(tales[j][0]+"　·　未赴約　"+tales[j][6])
			else:
				a["short"]-=1;a["chores"].append(key)
				match key:
					"neighbor":
						_gain(x,"eth",5)
						a["note"]=["碗沿一圈細白的海鹽，嚐起來是甜的。","路西恩替你挪出半張板凳，繃帶在膝頭曬著。" if _present(x,"lucien") else "施濟所的藥箱上蓋著一張乾毛巾。","暗格裡的糧票還能抵一次稅。","老兵端來湯，自己先喝一口，湯從喉嚨漏回碗裡。莫爾把骨髓抄本捲好，託你帶去王都。"][i]
						if i==1:a["note"]+=_spring(x);a["journal"].append(a["note"])
						if i==2:a["cache"]=true
						if i==3:
							if not a["exhibits"][5]:a["exhibits"][5]=true;a["proofSources"][5]="neighbor"
							a["barter"]=true
					"want":_gain(x,"des",25);a["note"]="字越寫越小。你怕忘記，連她停下來呼吸的地方也圈了起來。"
					"rest":a["stress"]=0;a["note"]="醒來時衣服已經乾了。"
		"tale":
			x=_tale_effect(s,key);a=x["arc"]
			var j:int=int(a["tale"])
			if j==0 and key=="second":return _reject("Unproved actual encounter 1 source profile")
			if j==5 and key=="first":return _reject("Unproved actual encounter 2 source profile")
			a["id"]="village"
		"feast":
			a["id"]="work";a["stage"]=2;a["season"]+=1;a["date"]=journey["seasons"][int(a["season"])][0]
	# Exact supported portion of after372: only main action / season rollover
	# ages cargo. Pending wine/clay penalty and optional pages rejected above.
	if a["season"]!=i:a["cargo"]["tick"]+=4
	elif node=="village" and a["main"]<s["arc"]["main"]:a["cargo"]["tick"]+=1
	a["journal"].append(opt["label"])
	return {"ok":true,"state":x,"error":"","rngCalls":rng_calls,"requiresWorldSync":true,"scope":"four-seasons-local-only"}
