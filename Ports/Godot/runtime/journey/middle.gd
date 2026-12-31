extends RefCounted
## Actual fourth-feast tax and Part III preparation bridge from campaign.js.
## Independent reducer; complete sync provided only by reviewed state coordinator.
const Travel=preload("res://runtime/journey/travel.gd")
const Routes=preload("res://runtime/journey/routes.gd")
const P2=["night","ledger","sea","call"]
const P3=["report","scarlet","wedding","sword","apple","mirror","prepare"]
const PEERS=["elin","philo","vera","lucien","lorin"]
# Genuine source-connected middle journey preparation branches. Other
# source offers remain visible/read-only until native state parity.
const VERIFIED={"night":["ledger"],"ledger":["sea"],"sea":["call","quiet"],"call":["capital"],"report":["wedding","lodger","officer","scarlet"],"scarlet":["carryMessage","report"],"wedding":["sword","saint"],"sword":["mirror","apple"],"apple":["mirror"],"mirror":["prepare","imitate"],"prepare":["prayer","lime","clay","box","marrow","order","trial"]}
var book:Dictionary
var journey:Dictionary
var b3:Dictionary
var writing:Dictionary
var season:RefCounted
var routes:RefCounted
func _init(snapshot:Dictionary)->void:
	book=snapshot
	journey=book.get("content",{}).get("journey",{})
	b3=journey.get("continuity",{})
	writing=book.get("content",{}).get("journeyWriting",{})
	season=Travel.new(book);routes=Routes.new(book)
func _reject(reason:String)->Dictionary:return {"ok":false,"not_supported":true,"error":reason,"rngCalls":0}
func _truth(v:Variant)->bool:
	if v==null:return false
	if v is bool:return v
	if v is int or v is float:return v!=0
	if v is String:return not v.is_empty()
	return v is Array or v is Dictionary
func _f(d:Dictionary,k:String)->bool:return _truth(d.get(k))
func _int(v:Variant)->bool:return (v is int or v is float) and is_finite(float(v)) and float(int(v))==float(v)
func _present(s:Dictionary,k:String)->bool:
	return not _truth(s["life"]["left"].get(k)) and s["web"]["visits"].get(k)!=-1 and not (k=="lucien" and (_f(s["flags"],"lucienBreak") or _f(s["flags"],"prayerGiven"))) and not (k=="vera" and _f(s["flags"],"Vera_SelfSave"))
func _memory(f:Dictionary)->String:return "missed" if not _f(f,"miloKept") else "shared" if _f(f,"miloShared") else "bread" if _f(f,"miloBread350") or _f(f,"breadHanded") else "kept"
func accepts(s:Dictionary)->bool:
	if s.get("node")!="journey" or not s.get("arc") is Dictionary:return false
	var a:Dictionary=s["arc"]
	return (a.get("part")==2 and (a.get("id") in P2 or (a.get("id")=="feast" and a.get("season")==3) or (a.get("id")=="final" and a.get("final")=="mortal"))) or (a.get("part")==3 and a.get("id") in P3)
func _valid(s:Dictionary)->String:
	if book.get("format")!="venus-dream" or book.get("schemaVersion")!=1 or book.get("version")!="3.7.5" or book["project"].has("journeyPatches"):return "Unsupported middle-journey source"
	if not accepts(s):return "Outside middle journey"
	var a:Dictionary=s["arc"]
	if _f(a,"sample") or _f(a,"fight") or (_f(a,"final") and not (a.get("id")=="final" and a.get("final")=="mortal")) or a.get("secret734")!="none":return "Sample, combat or later hooks unsupported"
	if a.get("id")=="feast":
		var r:Dictionary=season.view(s)
		return "" if r.get("ok",false) else r.get("error","Invalid fourth feast")
	for k in ["flags","life","web","hidden","relation","VenusState","Knowledge"]:
		if not s.get(k) is Dictionary:return "Missing authoritative state "+k
	if not s["life"].get("left") is Dictionary or not s["life"].get("team") is Array or not s["web"].get("visits") is Dictionary:return "Missing witness state"
	for k in ["eth","pol","des","fai"]:
		if not _int(s["hidden"].get(k)):return "Missing hidden attribute"
	for k in ["args","work","quests","cargo","anchors"]:
		if not a.get(k) is Dictionary:return "Missing journey data "+k
	for k in ["journal","allies","rewards","exhibits","proofSources","pair","trialRecord"]:
		if not a.get(k) is Array:return "Missing journey record "+k
	var worked:int=0
	for k in ["inn","craft","family","cult"]:
		if not _int(a["work"].get(k)) or a["work"][k]<0:return "Invalid livelihood record"
		worked+=int(a["work"][k])
	if a.get("season")!=3 or worked!=4 or a["quests"].size()!=8 or a.get("main")!=0:return "Four seasons incomplete"
	for i in range(8):
		if not a["quests"].get(str(i)) in ["first","second","late-first","late-second","missed"]:return "Unresolved seasonal tale"
	if a["id"]!="night" and not a.get("tax") in ["ledger","cache","barter","coinPass","night"]:return "Missing source levy result"
	if a.get("round")!=0 or a.get("score")!=journey["hearing"]["initial"] or not a["pair"].is_empty() or not a["trialRecord"].is_empty():return "Hearing must not have started"
	if a["exhibits"].size()!=6 or a["proofSources"].size()!=6:return "Invalid exhibit inventory"
	for i in range(6):
		if not a["exhibits"][i] is bool:return "Invalid exhibit ownership"
		if a["exhibits"][i] and (not journey["hearing"]["sources"].get(a["proofSources"][i]) is String or a["proofSources"][i]=="sample"):return "Invalid exhibit source"
		if not a["exhibits"][i] and a["proofSources"][i]!=null:return "Unheld exhibit has a source"
	var cargo:Dictionary=a["cargo"]
	if not cargo.get("bag") is Dictionary or not _int(cargo.get("tick")) or _f(cargo,"page") or _f(cargo,"wine") or (_truth(cargo["bag"].get("bm_clay_shard")) and not _f(cargo,"whisper")):return "Optional field/aging hooks unsupported"
	if not _int(a.get("tasks",0)) or a.get("tasks",0)<0 or a.get("tasks",0)>journey["hearing"]["limit"]:return "Invalid preparation budget"
	var node:String=a["id"]
	var date:String=journey["seasons"][3][0].substr(0,4)+" "+journey["seasons"][3][1] if a["part"]==2 else "743 初雪月" if node in ["report","scarlet","wedding"] else "744 融冰月" if node in ["sword","apple","mirror"] else "744 長晝月"
	var stage:int=2 if a["part"]==2 or node in ["report","scarlet"] else 3
	if a.get("date")!=date or a.get("stage")!=stage:return "Invalid source date or stage"
	if not _int(s.get("gold")) or not _int(a.get("stress")) or not a.get("note") is String:return "Missing journey resources"
	if node=="final" and not _mortal_profile(a):return "Only the genuine family farewell final profile is proved"
	return ""
func _mortal_profile(a:Dictionary)->bool:
	var g:Dictionary=a["args"]
	var levy:bool=a.get("tax")=="ledger" or (a.get("tax")=="coinPass" and a["proofSources"][5]=="coinPass")
	return a["part"]==2 and a["work"]["family"]==4 and levy and _f(g,"settled") and _f(g,"honestReunion")
func _key(a:Dictionary)->String:
	var node:String=a["id"]
	if node=="final":return "p4.final."+a["final"]
	if node=="report" and a["work"]["inn"]>0 and not _f(a,"lodger"):node+=".room"
	return "p"+str(int(a["part"]))+"."+node
func _show(sc:Dictionary,title:String,body:String,face:Variant="",speaker:String="旅途",art:String="")->void:
	sc.merge({"title":title,"text":body,"face":face,"speaker":speaker,"art":art if art!="" else "village" if sc["journeyKey"].begins_with("p2.") else "trial"},true)
func _opt(opts:Array,a:Dictionary,key:String,label:String,hint:String="",supported:bool=true,reason:String="",warning:String="")->void:
	opts.append({"selector":{"kind":"choice","choiceId":_key(a)+"/"+key},"label":label,"hint":hint,"warning":warning,"available":true,"supported":supported,"reason":reason})
func _field(opts:Array,a:Dictionary)->void:_opt(opts,a,"field372","走進暗巷，清點行囊","市集、學派奇物與門牌委託",false,"Optional field domain not installed")
func _task(opts:Array,s:Dictionary,key:String,label:String)->void:
	var a:Dictionary=s["arc"]
	var free:bool=key=="box" and _f(s["flags"],"writ")
	var left:int=int(journey["hearing"]["limit"])-int(a.get("tasks",0))
	if free or left>0:_opt(opts,a,key,label,"已有底稿 · 不耗次數" if free else "奔走 · 剩 "+str(left)+" 次")
func view(s:Dictionary)->Dictionary:
	var reason:String=_valid(s)
	if reason!="":return _reject(reason)
	var a:Dictionary=s["arc"];var node:String=a["id"]
	if node=="feast":
		var result:Dictionary=season.view(s)
		for o in result["scene"]["options"]:
			var key:String=o["selector"]["choiceId"].split("/")[-1]
			if key in ["barter","ledger","cache","night","coinPass"]:o["supported"]=true;o["reason"]=""
		return result
	var f:Dictionary=s["flags"];var g:Dictionary=a["args"];var w:Dictionary=a["work"];var opts:Array=[]
	var sc:Dictionary={"node":node,"journeyKey":_key(a),"actorIds":[],"note":a["note"],"options":opts}
	match node:
		"night":
			_show(sc,"沒有門牌的街","白骨木匠正給人刻門牌。老兵熬了一鍋湯，流浪兒用指頭替他堵住喉頭的洞。莫爾蘸著自己骨縫裡滲出的髓液，在糧單背面謄了三個蠟印。",145,"無籍夜集")
			_opt(opts,a,"ledger","替街坊把抄本帶到王都抵糧債");_field(opts,a)
		"ledger":
			_show(sc,"從七三五年起","兩本糧冊貼在一起，一行字透過紙背顯了出來。留燈日坐在空碗前的那個人，早在七三五年便被劃掉了。\n\n同一支筆在紙尾寫下急訊。艾莉諾因西郊鐘聲一案遭到拘押。聯審庭要追查禱文竄改和異端煽動。隨信附來你的證詞，字句竟與原稿不同。",144)
			_opt(opts,a,"sea","把糧冊闔上，睡前再聽一回潮聲")
		"sea":
			var known:bool=false
			for v in a["quests"].values():if v!="missed":known=true
			_show(sc,"海邊空出的一個位置","她往旁邊挪了挪。「你這一年過得怎樣？」"+("她看看你手上的木刺。「門柱上還刻了誰？」" if w["family"] else "")+("看見獻名冊，她收回了手。" if _f(g,"createdGod") else "")+"\n\n"+journey["reunion"][_memory(f)],0,"維納斯","z2_port")
			_opt(opts,a,"call","坦白告訴她，你用夢收了多少名字" if _f(g,"createdGod") else "坦白說出自己已愛上誰，和誰一起刻了門柱" if w["family"] else "從親手做過的那件小事說起" if known else "說自己沒趕上，只讀到便條")
			_opt(opts,a,"quiet","今晚先不談這些")
		"call":
			_show(sc,"回信","詔書要你回王都出庭。桌上另有一張未署名的租約。"+("門外有人替你把柴都劈好了。" if _f(g,"settled") else "房東還記不住你換過幾回工。"))
			if _f(g,"settled"):
				var args:Dictionary=g.duplicate(true);args["action"]="farewell"
				var r:Dictionary=routes.resolve(s,args)
				if not r.get("ok",false):return _reject(r.get("error","Invalid route gate"))
				if r["outcome"]["id"]!=null:_opt(opts,a,"farewell","寫下告別，留下來守這間屋","",r["outcome"]["id"]=="mortal" and _mortal_profile(a),"Alternate source final profile awaits parity")
			_opt(opts,a,"capital","揣好傳票，急騎十八日回王都")
		"report":
			if w["inn"] and not _f(a,"lodger"):
				_show(sc,"最後一間客房","軍需官一手握著徵用令，一手敲桌。留燈夜給你添過湯的舊客站在門邊，雪在他眉毛上結了霜。手上只剩一把鑰匙。",144,"邊境旅店","village")
				_opt(opts,a,"lodger","請舊客進門，自己睡在櫃檯");_opt(opts,a,"officer","把鑰匙交給軍需官，換一張通行狀","政治 +10")
			else:
				_show(sc,"報告多了一個字","你留下的西郊報告旁添了一個「必」字。馬拉基已將「必降臨」印滿王都。教堂石階下，有人拿著你的畫像替陌生人訂婚。"+("王室的買斷書壓在舊債卷上。" if _f(f,"C3_ClaimBoughtOut") else "緋鱗託人捎話，三百年的收執聯千萬別交給軍需處。" if _f(f,"C3_ClaimReceipt") else ""),82,"封蠟司","temple")
				_opt(opts,a,"wedding","沿紅線找到祭壇")
				if not _f(a,"scarletMessage"):_opt(opts,a,"scarlet",journey["scarlet"]["visit"])
			_field(opts,a)
		"scarlet":
			var m:Dictionary=journey["scarlet"]
			_show(sc,m["title"],m["request"]+"\n\n"+m["message"],31,m["speaker"],"market")
			_opt(opts,a,"carryMessage",m["accept"]);_opt(opts,a,"report",m["decline"])
		"wedding":
			_show(sc,"替身","婚儀上的姑娘咬著紅繩，嘴角滲血。維納斯從人群中走出。她只看了一眼，石壇便裂成兩半。你和同行的人鬆了一口氣，笑出聲來。她卻盯著你們挨在一起的肩。",143,"夢中婚姻教團","temple")
			_opt(opts,a,"sword","解下姑娘的紅繩，送她回家");_opt(opts,a,"saint","以聖徒的名義接收散落的香資","信仰 +25 · 20 G")
		"sword":
			_show(sc,"沒有法定證人",("賽維爾抽走你簽過名的那一頁，從釘孔慢慢撕開。「無籍者不得在軍法庭作保。」" if _f(f,"Elinor_WitnessVoid") else "書記翻到證人欄，提起筆，又蘸了一回墨。")+"\n\n馬拉基問，誰能為她作證？席上的人只說了個「不」。艾莉諾的劍當庭折成兩段。書記削去紋章，勾掉撫卹，唯獨留下軍籍本名。他在後面寫下「戴罪先鋒營」。",67,"賽維爾")
			if _f(f,"Elinor_WitnessVoid"):_opt(opts,a,"apple","拿著登記回條，趕在四十八小時內去牢房")
			else:_opt(opts,a,"mirror","撿起斷劍，送到先鋒營","連坐名冊已行刑")
		"apple":
			_show(sc,"雪從鐵窗吹進來","那張簽過名的回條讓連坐令晚走了兩天。副官一瘸一拐跨過門檻。獄窗外一隻手伸進來，捧著一顆大得塞不過欄杆的紅蘋果。",125,"副官","village")
			_opt(opts,a,"mirror","把蘋果切開，窗裡窗外各一半")
		"mirror":
			var best:String="";var relation:int=-999999
			for k in PEERS:
				var n:int=int(s["relation"].get(k,0))
				if _present(s,k) and (n>0 or _f(f,k+"Met") or s["life"]["team"].has(k) or (k=="elin" and a["allies"].has("ally_saved_aide"))) and n>relation:best=k;relation=n
			var gesture:Dictionary={"elin":"隔著欄杆遞來半顆蘋果" if a["allies"].has("ally_saved_aide") else "用拇指擦掉斷劍上的水","vera":"拋了拋半把鑰匙","philo":"把茶杯挪到稿紙以外","lucien":"往湯裡又添了一勺水","lorin":"將空碗翻扣在桌角"}
			var person:Dictionary=book["content"]["actors"]["companions"].get(best,{})
			_show(sc,"她學來的動作",("「那個人，在你家門前也能刻下名字？」她伸出自己的手指，像在找一把小刀。" if w["family"] and _f(g,"honestReunion") else "")+"她學著"+person.get("name","旅店老闆")+"的樣子，"+gesture.get(best,"替你拉開椅子")+"。動作分毫不差，手卻在抖。\n\n「七三五年的冬天，我每天黃昏都得去黑海邊。十萬個聲音，一個一個地喊。我聽完了，擦乾腳踝，回來替你添炭、數米。你怎麼從來沒問過？」"+("\n\n"+b3["echo"][_memory(f)] if _f(f,"Loin_PrepaidDeath") or _f(f,"miloKept") else ""),0,"維納斯","z2_port")
			_opt(opts,a,"prepare","「不用學誰。妳自己想坐哪裡？」");_opt(opts,a,"imitate","央她再做一次剛才那個動作","慾望 +30")
		"prepare":
			var e:Array=a["exhibits"]
			_show(sc,"開庭前的三次奔走","錄事把兩頁證物簿攤在窗下。「左邊是他們要念的。你得從右邊找出兩件能互相作證的東西。」\n\n"+("你讀過法官的底稿，知道該找哪只鐵櫃。" if _f(f,"writ") else "鐵櫃沉進水裡以前，巴爾托斯先把鑰匙塞給了船夫。"),89,"巴爾托斯")
			if not e[0] and _present(s,"lucien") and not _f(f,"prayerGiven") and not _f(f,"lucienBreak") and not _f(f,"firstAggression"):_task(opts,s,"prayer","徵得路西恩允許，聽他重背額頭的禱文")
			if not e[1]:_task(opts,s,"lime","回西郊拓下銅鐘內壁的年款")
			if not e[3] or (not e[2] and _present(s,"philo")):_task(opts,s,"clay","到譯社對讀七九號的左手信和環杖刻記")
			if not e[4]:_task(opts,s,"box","循法官底稿撈起沉水鐵櫃" if _f(f,"writ") else "找船夫打撈巴爾托斯的鐵櫃")
			if not e[5]:_task(opts,s,"marrow","去門前接莫爾的三封蠟抄本")
			if not e[3] and a["rewards"].has(3):_opt(opts,a,"order","用陶窖的秘密訂單調出七九號的左手信","持有訂單 · 不耗次數")
			var can_collect:bool=not opts.is_empty()
			var owned:PackedStringArray=[]
			for k in range(6):
				if e[k]:owned.append(journey["exhibits"][k])
			sc["text"]+="\n\n手記已收錄　"+("、".join(owned) if not owned.is_empty() else "尚無證物")+"。"
			var held:int=int(a["score"])
			for row in journey["trials"]:
				if e[int(row[2][0])] and e[int(row[2][1])]:held+=int(row[3])
			var flip:bool=held>=journey["hearing"]["threshold"]
			var hint:String="公信力 −4 起算 · +4 翻盤　·　三輪都採信才可翻盤，未翻盤仍能續行　·　持有 "+str(owned.size())+"／6　·　尚可奔走 "+str(int(journey["hearing"]["limit"])-int(a.get("tasks",0)))+" 次　·　"+("以手中證物仍有翻盤機會" if flip else "以目前證物尚無法翻盤")
			var warning:String=""
			if can_collect:warning="還有能取得的證物。入庭後不能回來補證。"+("" if flip else "以目前證物尚無法翻盤，但仍可留下證詞、續行。")
			elif not flip:warning="以手中證物已無法翻盤；入庭後無法回頭補證，但仍可留下證詞、續行。"
			_opt(opts,a,"trial","帶現有證物入庭",hint,true,"",warning);_field(opts,a)
	if node=="final":
		var row:Dictionary={}
		for r in journey["routes"]:
			if r["id"]=="mortal":row=r;break
		var epi:Array=journey["epilogues"]["mortal"]
		# Source settled374 prioritizes inn, craft, family. Only the
		# actual four-family-season farewell profile is executable.
		var home:String=b3["home"]["family"]
		var opening:String=home+"\n\n"+str(epi[0]).split("\n\n")[1]
		_show(sc,"終曲　·　"+row["name"],opening+"\n\n"+epi[1],149,"餘生","village")
		sc["after"]=row["companions"].duplicate(true);sc["outlook"]=""
		var keys:Array=a["anchors"].keys();keys.sort();keys.reverse()
		var parts:Dictionary={"2":"眾生皆有所求","3":"聖徒、異端與劊子手","4":"北境遠征"}
		for k in keys:_opt(opts,a,"back"+str(k),"回到主堰抉擇" if str(k)=="5" else "回到第"+str(k)+"部　"+parts.get(str(k),""),"回溯將替換自動存檔，保留圖鑑和手動存檔。",false,"Native rewind transaction not installed","回溯會替換自動存檔。圖鑑和手動存檔仍保留。")
	for o in opts:
		var key:String=o["selector"]["choiceId"].split("/")[-1]
		if o["supported"] and (not (key in VERIFIED.get(node,[]) or (node=="call" and key=="farewell" and _mortal_profile(a))) or (node=="prepare" and key=="clay" and not _present(s,"philo"))):
			o["supported"]=false;o["reason"]="Alternate source branch awaits its own native parity"
	return {"ok":true,"scene":sc,"error":""}
func _gain(s:Dictionary,k:String,n:int)->void:s["hidden"][k]=mini(100,int(s["hidden"][k])+n)
func _proof(a:Dictionary,k:int,source:String)->void:
	if not a["exhibits"][k]:a["exhibits"][k]=true;a["proofSources"][k]=source
func _ally(a:Dictionary,k:String)->void:
	if not a["allies"].has(k):a["allies"].append(k)
func apply(s:Dictionary,selector:Dictionary,_rng:Callable=Callable())->Dictionary:
	var r:Dictionary=view(s)
	if not r.get("ok",false):return r
	var opt:Dictionary={}
	for c in r["scene"]["options"]:
		if c["selector"]==selector:opt=c;break
	if opt.is_empty():return _reject("Unavailable or forged middle-journey command")
	if not opt["supported"]:return _reject(opt["reason"])
	var x:Dictionary=s.duplicate(true);var a:Dictionary=x["arc"];var f:Dictionary=x["flags"];var g:Dictionary=a["args"];var w:Dictionary=a["work"]
	var node:String=a["id"];var key:String=selector["choiceId"].split("/")[-1]
	a["note"]=""
	match node:
		"feast":
			if key=="collector":return _reject("Collector encounter not installed")
			if key=="night":a["id"]="night"
			else:
				a["id"]="ledger"
				match key:
					"ledger":x["gold"]-=18
					"cache":a["cache"]=false
					"coinPass":_proof(a,5,"coinPass");a["note"]="無聲替你在木牌上刻了一道痕。"
		"night":a["id"]="ledger";_proof(a,5,"night");a["stress"]+=1
		"ledger":a["id"]="sea"
		"sea":
			a["id"]="call"
			if key=="call":
				g["honestReunion"]=true
				var known:bool=false
				for v in a["quests"].values():if v!="missed":known=true
				a["note"]="她聽完才把空位上那一把細沙拂掉。" if known or w["family"] or _f(g,"createdGod") else b3["follow"]["blank"]
			else:a["note"]="她點點頭，也就沒有接著問。"
		"call":
			if key=="farewell":
				var proposed:Dictionary=g.duplicate(true);proposed["action"]="farewell"
				var outcome:Dictionary=routes.resolve(x,proposed)
				if not outcome.get("ok",false) or outcome["outcome"]["id"]!="mortal" or not _mortal_profile(a):return _reject("Actual mortal final gate not met")
				g["action"]="farewell";a["id"]="final";a["final"]="mortal"
			else:a["part"]=3;a["id"]="report";a["date"]="743 初雪月"
		"report":
			match key:
				"lodger":a["lodger"]="guest";a["guest"]=true;_ally(a,"guest_safe");a["note"]="臨別時，他拿一盒丁香冷蠟替你補了靴底。"
				"officer":a["lodger"]="officer";_gain(x,"pol",10);a["note"]="清早你在棚下找到一隻碗。碗底還有一層薄冰。"
				"wedding":a["id"]="wedding";a["stage"]=3
				"scarlet":a["id"]="scarlet"
		"scarlet":
			a["id"]="report"
			if key=="carryMessage":a["scarletMessage"]=true;a["note"]=journey["scarlet"]["message"]
		"wedding":
			a["id"]="sword";a["date"]="744 融冰月"
			if key=="sword":_gain(x,"eth",5)
			else:x["gold"]+=20;_gain(x,"fai",25)
		"sword":
			a["id"]=key
			if key=="apple":_ally(a,"ally_saved_aide")
		"apple":a["id"]="mirror"
		"mirror":
			a["id"]="prepare";a["date"]="744 長晝月"
			if key=="prepare":g["respectedIdentity"]=true
			else:_gain(x,"des",30)
		"prepare":
			if key=="trial":a["id"]="trial"
			else:
				if key!="order" and not (key=="box" and _f(f,"writ")):a["tasks"]=int(a.get("tasks",0))+1
				match key:
					"prayer":_proof(a,0,"prayer");a["note"]="他把額頭抵上你的手背。「別來。只有這兩個字。」"
					"lime":_proof(a,1,"lime");a["note"]="七三二年的刻痕吃進石灰裡。"
					"clay":
						_proof(a,3,"clay")
						if _present(x,"philo"):_proof(a,2,"clay")
						a["note"]="左手的筆勢往回勾。"+("杖上同一個詞，才刻了三十年。" if a["exhibits"][2] else "信裡的詞還沒有人能定年。")
					"box":_proof(a,4,"writ" if _f(f,"writ") else "box");a["note"]="保全證人。原稿在水底泡得發白，這四個字卻極清楚。"
					"marrow":_proof(a,5,"marrow");a["note"]="髓墨還沒乾。他伸出手，要你替他把紙按住。"
					"order":_proof(a,3,"order");a["note"]="訂單的封條與陶偶的落款同號。"
	# advanceArc ordering: tax note, after372 age, choice label, part anchor.
	if a["id"]=="ledger" and not _f(a,"tax"):
		var method:String="night" if node=="night" else key
		if b3["tax"].has(method):a["tax"]=method;a["journal"].append(b3["tax"][method])
	var part_changed:bool=a["part"]!=s["arc"]["part"]
	if part_changed:a["cargo"]["tick"]+=4
	elif node=="prepare" and a.get("tasks",0)>s["arc"].get("tasks",0):a["cargo"]["tick"]+=1
	if not _f(a,"final"):a["journal"].append(opt["label"])
	if part_changed:
		var anchor:Dictionary=a.duplicate(true);anchor.erase("anchors")
		a["anchors"][str(int(a["part"]))]={"arc":anchor,"gold":x["gold"],"hp":x["hp"],"hidden":x["hidden"].duplicate(true),"web":x["web"].duplicate(true),"reading":x.get("reading",[]).duplicate(true)}
	return {"ok":true,"state":x,"error":"","rngCalls":0,"requiresWorldSync":true,"scope":"middle-journey-local-only"}
