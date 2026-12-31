extends RefCounted
## Narrow actual post-hearing road-to-salvation route. Other source choices
## remain visible and explicitly read-only pending independent parity.
const Routes=preload("res://runtime/journey/routes.gd")
const P3=["breakout","wax","rain","king","deal"]
const P4=["north","crossing","palace","letter","horse","gate","cassius","hearth","answer","choice","control","final"]
var book:Dictionary
var j:Dictionary
var b3:Dictionary
var mail:Dictionary
var routes:RefCounted
var encounters:RefCounted
func _init(snapshot:Dictionary,battle_adapter:RefCounted=null)->void:
	book=snapshot;j=book.get("content",{}).get("journey",{});b3=j.get("continuity",{});mail=j.get("letter734",{})
	routes=Routes.new(book);encounters=battle_adapter
func _reject(reason:String)->Dictionary:return {"ok":false,"not_supported":true,"error":reason,"rngCalls":0}
func _truth(v:Variant)->bool:
	if v==null:return false
	if v is bool:return v
	if v is int or v is float:return v!=0
	if v is String:return not v.is_empty()
	return v is Dictionary or v is Array
func _f(d:Dictionary,k:String)->bool:return _truth(d.get(k))
func _int(v:Variant)->bool:return (v is int or v is float) and is_finite(float(v)) and float(int(v))==float(v)
func _present(s:Dictionary,k:String)->bool:
	return not _truth(s["life"]["left"].get(k)) and s["web"]["visits"].get(k)!=-1 and not (k=="lucien" and (_f(s["flags"],"lucienBreak") or _f(s["flags"],"prayerGiven"))) and not (k=="vera" and _f(s["flags"],"Vera_SelfSave"))
func _clue(s:Dictionary)->bool:
	var f:Dictionary=s["flags"];var a:Dictionary=s["arc"]
	return _f(f,"coldWaxRecognized") or _f(a,"guest") or _f(f,"orderSealSource") or _f(f,"order_forgery")
func _guide(s:Dictionary)->String:
	if _present(s,"vera"):return "snow"
	return "post" if _truth(s["arc"]["cargo"]["bag"].get("bm_shadow_coin")) and _f(s["flags"],"NightMarket_Passage") else "shut"
func _positive(a:Dictionary)->bool:
	return a.get("score")==6 and a.get("flipped")==true and a.get("round")==3 and a.get("exhibits")==[true,true,true,true,true,true] and a.get("trialRecord",[]).size()==3
func _negative(a:Dictionary)->bool:
	if a.get("score")!=-4 or a.get("flipped")!=false or a.get("round")!=3 or a.get("exhibits")!=[true,false,false,false,false,false] or a.get("proofSources")!=["prayerKept",null,null,null,null,null] or a.get("trialRecord",[]).size()!=3:return false
	for i in range(3):
		var r:Variant=a["trialRecord"][i]
		if not r is Dictionary or r.get("round")!=i or r.get("pair")!=[] or r.get("result")!="blank" or r.get("delta")!=0:return false
	return true
func _blank_rulings(a:Dictionary)->bool:
	if a.get("score")!=-4 or a.get("flipped")!=false or a.get("round")!=3 or a.get("trialRecord",[]).size()!=3:return false
	for i in range(3):
		var r:Variant=a["trialRecord"][i]
		if not r is Dictionary or r.get("round")!=i or r.get("pair")!=[] or r.get("result")!="blank" or r.get("delta")!=0:return false
	return true
func _empty_hearing(a:Dictionary)->bool:
	return _blank_rulings(a) and a.get("exhibits")==[false,false,false,false,false,false] and a.get("proofSources")==[null,null,null,null,null,null]
func _blank_profile(s:Dictionary)->bool:
	var a:Dictionary=s["arc"];var f:Dictionary=s["flags"]
	if s["VenusState"].get("ch1_ending")!="awake" or s["Knowledge"].get("blank_note")!=true or not _f(f,"time_rift") or s.get("maxhp")!=31 or not _blank_rulings(a):return false
	var standard:bool=s.get("attr")=={"str":11,"dex":12,"con":10,"int":13,"wis":12,"cha":12}
	var coin:bool=s.get("attr")=={"str":11,"dex":11,"con":10,"int":13,"wis":12,"cha":12} and _f(f,"coin") and _f(s["Knowledge"],"vera_coin_owned") and a.get("tax")=="coinPass" and a.get("exhibits")==[false,false,false,false,false,true] and a.get("proofSources")==[null,null,null,null,null,"coinPass"]
	var writ:bool=standard and _f(f,"writ") and _f(s["Knowledge"],"read_drawer_original") and a.get("tax")=="ledger" and a.get("exhibits")==[false,false,false,false,true,false] and a.get("proofSources")==[null,null,null,null,"writ",null]
	return (standard and _empty_hearing(a)) or coin or writ

func _signed_negative(s:Dictionary)->bool:
	var a:Dictionary=s["arc"];var f:Dictionary=s["flags"]
	return s["VenusState"].get("ch1_ending")=="pilgrimage" and _f(f,"Elinor_WitnessVoid") and _f(f,"Elinor_Signed") and s["web"]["visits"].get("elin")==1 and s.get("maxhp")==33 and s.get("attr")=={"str":12,"dex":11,"con":11,"int":14,"wis":13,"cha":12} and _empty_hearing(a) and a["allies"].has("ally_saved_aide")
func _negative_profile(s:Dictionary)->bool:return _negative(s["arc"]) or _signed_negative(s)
func _proved(s:Dictionary)->bool:return _positive(s["arc"]) or _negative_profile(s) or _blank_profile(s)

func failed_snow_profile(s:Dictionary)->bool:
	var a:Dictionary=s["arc"]
	return _blank_profile(s) and _f(a,"checked") and a.get("spot")==false and a.get("secret734")=="none"
func _context1(s:Dictionary)->bool:
	return s["VenusState"].get("ch1_ending")=="reversed" and s.get("maxhp")==31 and s.get("attr")=={"str":11,"dex":11,"con":10,"int":13,"wis":13,"cha":12} and _positive(s["arc"])
func _original_profile(s:Dictionary)->bool:return s["VenusState"].get("ch1_ending")=="pilgrimage"
func accepts(s:Dictionary)->bool:
	if s.get("node")!="journey" or not s.get("arc") is Dictionary:return false
	var a:Dictionary=s["arc"]
	return (a.get("part")==3 and a.get("id") in P3) or (a.get("part")==4 and a.get("id") in P4)
func _valid(s:Dictionary)->String:
	if book.get("format")!="venus-dream" or book.get("schemaVersion")!=1 or book.get("version")!="3.7.5" or book["project"].has("journeyPatches"):return "Unsupported late-journey snapshot"
	if not accepts(s):return "Outside supported late-route scenes"
	var a:Dictionary=s["arc"];var id:String=a["id"]
	if _f(a,"sample") or _f(a,"fight"):return "Sample or active encounter requires separate reducer"
	for k in ["flags","life","web","hidden","VenusState","Knowledge","Arc1_Meta","PartyAndCast","WorldState"]:
		if not s.get(k) is Dictionary:return "Missing source state "+k
	if not s["life"].get("left") is Dictionary or not s["web"].get("visits") is Dictionary:return "Missing witness state"
	for k in ["args","work","cargo","anchors"]:
		if not a.get(k) is Dictionary:return "Missing route state "+k
	for k in ["allies","rewards","journal","exhibits","trialRecord"]:
		if not a.get(k) is Array:return "Missing route record "+k
	if not a["cargo"].get("bag") is Dictionary or not _int(a["cargo"].get("tick")) or _f(a["cargo"],"page") or _f(a["cargo"],"wine") or (_truth(a["cargo"]["bag"].get("bm_clay_shard")) and not _f(a["cargo"],"whisper")):return "Optional field or aging hook unsupported"
	if not a.get("note") is String or not a.get("date") is String or not _int(a.get("stress")):return "Missing late clock"
	if id!="breakout" and not _proved(s):return "Alternate hearing outcome continuation not proved"
	if id!="final" and a.has("final"):return "Invalid recorded ending"
	if id=="final":
		var salvation:bool=a.get("final")=="salvation" and a["args"].get("action")=="return" and _positive(a) and not _f(a["args"],"peacefulReturn")
		var sacrifice:bool=a.get("final")=="sacrifice" and a["args"].get("action")=="replace" and _negative_profile(s) and _f(a["args"],"cassius")
		var power:bool=a.get("final")=="power" and a["args"].get("action")=="rule" and _positive(a) and _f(a["args"],"regentDeal") and a["args"].get("autonomyIntact")==false
		var possession:bool=a.get("final")=="possession" and _positive(a) and _f(a["args"],"regentDeal") and _f(a["args"],"intercepted") and a["args"].get("autonomyIntact")==false and s["hidden"]["des"]>=80
		var fanaticism:bool=a.get("final")=="fanaticism" and a["args"].get("action")=="crown" and _positive(a) and _f(a["args"],"regentDeal") and _f(a["args"],"ignoredStop") and a["args"].get("autonomyIntact")==false and s["hidden"]["fai"]>=80
		var pure_love:bool=a.get("final")=="pure_love" and a["args"].get("action")=="release" and _context1(s) and a["args"].get("stance")=="mediate" and _f(a["args"],"weirDestroyed") and _f(a["args"],"sheAgrees")
		var mutual:bool=a.get("final")=="mutual_fall" and a["args"].get("action")=="close" and _context1(s) and a["args"].get("stance")=="aid" and _f(a["args"],"sheAgrees")
		var godslayer:bool=a.get("final")=="godslayer" and a["args"].get("action")=="burn" and _context1(s) and a["args"].get("stance")=="mediate" and _f(a["args"],"throne") and a["rewards"].has(9)
		var desecration:bool=a.get("final")=="desecration" and a["args"].get("action")=="research" and _blank_profile(s) and _f(a["args"],"vessel") and _f(a["args"],"specimen") and not _f(a["args"],"autonomyIntact")
		if not salvation and not sacrifice and not power and not possession and not fanaticism and not pure_love and not mutual and not godslayer and not desecration:return "Unproved actual final route"
	if id in ["wax","rain","king","deal"] and not a["rewards"].has(4):return "Missing actual breakout reward"
	if id in ["crossing","palace","cellar","letter","horse","gate","cassius","hearth","answer","choice","control","final"]:
		if not (a["args"].get("stance")=="mediate" or (a["args"].get("stance")=="aid" and _context1(s))) or not _int(a.get("day")) or a["day"]<0 or a["day"]>3 or not _int(a.get("corpses")) or not _int(a.get("cover")):return "Only actual mediate road or context1 aid snow tracker supported"
		if id=="crossing" and a["day"]>=3:return "Road crossing already complete"
		if id!="crossing" and a["day"]!=3:return "Road distance incomplete"
	if id in ["horse","gate","cassius","hearth","answer","choice","control","final"] and (not _f(a,"letter") or a.get("letterUse")!="public" or not _f(a,"roster") or not ((a.get("letterFrom")=="snow" and (a.get("secret734")=="released" or failed_snow_profile(s))))):return "Actual published letter route required"
	if id in ["cassius","hearth","answer","choice","control","final"] and not a["rewards"].has(8):return "Missing actual giant reward"
	var date:String="744 長晝月" if id in ["breakout","wax","rain"] else "744 封倉日" if id in ["king","deal"] else "745 初春" if id in ["choice","control","final"] else "744 冬"
	var stage:int=4 if id in ["hearth","answer","choice","control","final"] else 3
	if a["date"]!=date or a.get("stage")!=stage:return "Actual late-route date/stage required"
	if a["part"]==4 and a.get("pledge")!="regent":return "Alternative pledge not verified"
	if id in ["rain","king","deal","north","crossing","palace","cellar","letter"] and a.get("secret734")!="held" and not failed_snow_profile(s):return "Preserved actual wax secret required"
	return ""
func _scene_key(a:Dictionary)->String:
	var id:String=a["id"]
	if id=="final":return "p4.final."+a["final"]
	if id=="crossing":
		var road:bool=a["args"].get("stance") in ["war","mediate"]
		id+=(".road." if road else ".snow.")+(["bridge","ward","gears"] if road else ["lamp","river","wax"])[int(a["day"])]
	return "p"+str(int(a["part"]))+"."+id
func _show(sc:Dictionary,title:String,body:String,face:Variant="",speaker:String="旅途",art:String="")->void:
	sc.merge({"title":title,"text":body,"face":face,"speaker":speaker,"art":art if art!="" else "trial" if sc["journeyKey"].begins_with("p3.") else "weir"},true)
func _opt(opts:Array,a:Dictionary,key:String,label:String,hint:String="",supported:bool=false,reason:String="Alternate source branch awaits parity",warning:String="")->void:
	opts.append({"selector":{"kind":"choice","choiceId":_scene_key(a)+"/"+key},"label":label,"hint":hint,"warning":warning,"available":true,"supported":supported,"reason":"" if supported else reason})
func _field(opts:Array,a:Dictionary)->void:_opt(opts,a,"field372","走進暗巷，清點行囊","市集、學派奇物與門牌委託",false,"Optional field domain not installed")
func _take(opts:Array,s:Dictionary,key:String,label:String,args:Dictionary,supported:bool=false)->String:
	var proposal:Dictionary=s["arc"]["args"].duplicate(true);proposal.merge(args,true)
	var r:Dictionary=routes.resolve(s,proposal)
	if not r.get("ok",false):return r.get("error","Invalid source route gate")
	var id:Variant=r["outcome"]["id"]
	if id!=null:
		var original:bool=_original_profile(s) and ((id=="salvation" and _positive(s["arc"])) or (id=="sacrifice" and _negative_profile(s)) or (id in ["power","possession","fanaticism"] and _positive(s["arc"]) and _f(s["arc"]["args"],"regentDeal")))
		var new_route:bool=_context1(s) and ((id=="pure_love" and s["arc"]["args"].get("stance")=="mediate") or (id=="mutual_fall" and s["arc"]["args"].get("stance")=="aid") or (id=="godslayer" and s["arc"]["args"].get("stance")=="mediate" and _f(s["arc"]["args"],"throne")))
		_opt(opts,s["arc"],key,label,"",supported and (original or new_route or (id=="desecration" and _blank_profile(s))))
	return ""
func _frontier(s:Dictionary)->String:
	var lines:PackedStringArray=[]
	if s["arc"]["args"].get("stance") in ["mediate","aid"]:lines.append(b3["north"]["flag"])
	if _present(s,"philo"):lines.append(b3["north"]["runes"]+(b3["north"]["guard"] if _present(s,"vera") else ""))
	return "\n\n"+"\n\n".join(lines) if not lines.is_empty() else ""
func view(s:Dictionary)->Dictionary:
	var reason:String=_valid(s)
	if reason!="":return _reject(reason)
	var a:Dictionary=s["arc"];var g:Dictionary=a["args"];var f:Dictionary=s["flags"];var w:Dictionary=a["work"]
	var node:String=a["id"];var opts:Array=[]
	var sc:Dictionary={"node":node,"journeyKey":_scene_key(a),"actorIds":[],"note":a["note"],"options":opts}
	match node:
		"breakout":
			_show(sc,"十八席同時發問" if a["flipped"] else "封存的右頁","議事席上，第一個倒下的是洛德維希的椅子。處刑騎士奉命清場，唱詩班在盾牆後吸氣。" if a["flipped"] else "控狀照原樣蓋上紅蠟。處刑騎士堵住證人席唯一的出口。有人把長凳倒過來，替你擋住第一槍。",111)
			if _present(s,"vera") and a["allies"].has("ally_saved_aide"):sc["text"]+="\n\n"+b3["trial"]["escape"]
			_opt(opts,a,"squad","打斷唱詩，帶證人破圍","",encounters!=null and _proved(s) and encounters.entry_status(s,4,"wax").get("ok",false),"Encounter 4 actual route profile not installed")
		"wax":
			_show(sc,"護心鏡下","西郊的鐘響了。賽維爾胸前的銀片跳了一下，一滴黑水沿著盔甲落在靴尖。","067wax","賽維爾")
			if not _f(a,"checked"):
				var clue:bool=_clue(s)
				_opt(opts,a,"check","循著線索查看護心鏡" if clue else "聽清護甲裡第二個心跳","線索免檢" if clue else "感知 2d6 · DC 8",clue or _blank_profile(s),"Unproved perception-roll branch")
			else:
				if _f(a,"spot"):_opt(opts,a,"duel","指向裂口，與他單挑","剩餘生命兩成以下可留手",false,"Unproved optional wax duel profile")
				_opt(opts,a,"rain","壓下這個秘密，留到北境" if _f(a,"spot") else "跟上撤退的證人","保留護心鏡的破綻。到北境可用它逼他交信。" if _f(a,"spot") else "",_f(a,"spot") or failed_snow_profile(s),"Unproved failed clue route")
		"rain":
			_show(sc,"雨巷","「妳還記得我的名字嗎？」\n\n她伸手接屋簷的水。等掌心盛滿，她才露出一點笑。「呵呵，不一定。」雨水從她的指縫一線一線流下去。",0,"維納斯","market")
			_opt(opts,a,"king","把傘往她那邊挪一點，讓問題留在雨裡","",true);_opt(opts,a,"force","逼她把本名說完","慾望 +30 · 傷害自主權")
		"king":
			_show(sc,"冰室第七日","御醫的藥單少開了一日。亨利克四世死後，三方驗屍的火漆封了冰室七天。門開時，攝政的行軍令早已出了城。\n\n"+(b3["trial"]["message"] if _present(s,"vera") else b3["trial"]["warning"])+b3["trial"]["rumor"]+"\n\n"+b3["trial"]["wagon"],76,"王室冰室")
			_opt(opts,a,"deal","查封七曜的運貨車，接管人工容器","空欄筆記有了對照物" if _f(s["Knowledge"],"blank_note") else "留下七曜的印記",true)
			_opt(opts,a,"free","割開繫帶，把裡面的人放走")
		"deal":
			_show(sc,"借來的軍印","洛德維希遞出一張空白調令。「軍糧和人命都得有人簽收。你敢不敢把名字寫在我下面？」",77,"洛德維希")
			_opt(opts,a,"regent",j["expedition"]["regent"],"政治 +40",true);_opt(opts,a,"refuse",j["expedition"]["refuse"])
		"north":
			var guide:String=_guide(s);var can_snow:bool=guide!="shut"
			_show(sc,"霜橋冷約","觀星石從中間裂開。艾莉諾的先鋒營押在最前，後頭是"+("路西恩搭起的" if _present(s,"lucien") else "一頂")+"無旗救護帳。\n\n"+b3["north"][guide],85 if can_snow else 0,"北上之前","village")
			if _f(g,"settled"):
				reason=_take(opts,s,"stay","放下行囊，回灰堰村",{"action":"stay"})
				if reason!="":return _reject(reason)
			if can_snow and _f(a,"pledge"):sc["text"]+="\n\n"+j["expedition"]["promises"][a["pledge"]]
			for k in ["war","mediate","aid","betray"]:
				var road:bool=k in ["war","mediate"]
				if road or can_snow:_opt(opts,a,k,j["expedition"][k],"聯軍官道 35 日 · 阻止十萬新屍" if road else "地下雪線 12 日 · 保留三格隱蔽度",k=="mediate" or (k=="aid" and _context1(s) and guide=="snow"))
			_field(opts,a)
		"crossing":
			var day:int=int(a["day"])
			var road:bool=g["stance"] in ["war","mediate"]
			var rows:Array=[
				["凍土上的第一面旗","督戰隊要人踩過薄冰。旗手把長靴裡的家書掏出來，交給還沒領到鞋的同鄉。","拆下糧車側板鋪橋","吹響強攻號"],
				["無旗救護帳","士兵喘著氣把軍牌遞給你。「上面還有我娘的住址。你記得住嗎？」","背熟地址，扯斷軍籍名牌","保全軍籍，放督戰隊進帳"],
				["觀星石北側","雪下埋著一排銅齒。前鋒每跨過去一人，就有一齒朝上翻。軍令末尾寫著「補足十萬」。艾莉諾把半截劍抵在那四個字上。「他們要的是我們的屍首。」","拔掉先鋒營的路標","放任後隊追上來"]
			] if road else [
				["無聲的燈","清道夫挨盞查看礦燈裡的油。無聲攤開手掌，火苗在掌心後面繼續燒。","用披風遮燈","放火燒掉追兵的貨棧"],
				["凍河裡的人","哨騎就在上游。落水的人不敢喊，只把軍牌敲得一聲比一聲輕。","潛入水中，扯掉名牌救人","撞開閘門救下整船人"],
				["黑蠟封口","一匹寒馬停在礦洞前，呼出的白霧從肋骨兩側漏出。","屏息等騎兵走遠","吹響繳來的哨子誘敵"]]
			var row:Array=rows[day]
			var orders:String=j["expedition"]["orders"][g["stance"]]+"\n\n" if day==0 else ""
			var ward:String=(b3["north"]["ward"] if _present(s,"lucien") else "")+(b3["north"]["light"] if _present(s,"lorin") else "") if day==1 and road else ""
			_show(sc,row[0],orders+(ward+"\n\n" if ward!="" else "")+row[1],0,"聯軍官道" if road else "極夜雪線","village")
			_opt(opts,a,"safe",row[2],"主堰護盾 −40%　·　疲憊 +1 · 人倫 +5" if day==1 else "疲憊 +1 · 人倫 +5",true)
			var risk:int=mini(100,int(a["corpses"])+35) if road else maxi(0,int(a["cover"])-1)
			var risk_hint:String="新屍將達 "+str(risk)+"%" if road else "隱蔽將餘 "+str(risk)+" 格"
			_opt(opts,a,"rush",row[3],("新屍 +35%" if road else "隱蔽 −1")+" · 政治 +10　·　"+risk_hint+("，立即陷入危機" if (risk>=100 if road else risk==0) else ""))
			_field(opts,a)
		"palace":
			_show(sc,"王座空著","黑蠟順著扶手往上爬。有人報了自己的名字，王座便用那人的聲音問：「下一位呢？」\n\n冰窖門後有一道馬尾線，穿過一位老人縫死的腹部。",61,"極北冰宮")
			_opt(opts,a,"cellar","舉燈下到冰窖","",false)
			_opt(opts,a,"letter","把門封好，立刻趕去死亡谷","",a.get("secret734")=="held" or failed_snow_profile(s),"Unproved letter handoff");_field(opts,a)
		"letter":
			var held:bool=not _f(a,"letter") and a.get("secret734")=="held"
			var text:String=mail["opening"] if held else mail["snow"] if not _f(a,"letter") else mail["answer"] if a.get("letterFrom")=="leverage" else mail.get(a.get("letterFrom"),mail["legacy"])
			_show(sc,"裂開的護心鏡" if held else "七三四年的密信",text+"\n\n"+("" if held else mail["paper"]+"\n\n")+j["expedition"]["roster"],"067wax" if held else 68,"賽維爾" if held else "莫爾・無籍","village")
			if held:_opt(opts,a,"press734",mail["ask"],"先取得密信，再決定交給誰。無單挑戰利品。")
			_opt(opts,a,"horse","不以此相逼，等他吐出信後交給莫爾" if held else "交給莫爾，讓他衝入中軍帳","血契與名冊同時公開，聯軍失去開戰法理" if _f(a,"pact") else "在兩軍面前公開密信",held or (failed_snow_profile(s) and _f(a,"letter") and a.get("letterFrom")=="snow" and a.get("letterUse")=="held"))
			_opt(opts,a,"private","等他自己交信，再私留換取北境權柄" if held else "收起信，拿它換北境的權柄","政治 +40")
		"horse":
			_show(sc,"死亡谷的黑鐵",("戰團長把馬勒在名冊前。" if _f(a,"roster") else "戰團長勒住寒馬。你把信往懷裡藏深了一點。")+("四四二年血契傳到最後一列，聯軍旗幟一面一面降了下來。" if _f(a,"pact") and _f(a,"roster") else "骨甲下的寒馬還在刨地。")+"他問，誰肯簽字，讓這些死人明天也能領到口糧？",112,"北境復仇派","village")
			if g.get("stance")=="war" and _f(a,"pact") and _f(a,"roster") and not _f(g,"seizedPower"):_opt(opts,a,"takeCommand","憑血契撤下軍旗，接管聯軍指揮權","政治 +25")
			if _f(a,"roster") and g.get("stance") in ["mediate","aid"]:_opt(opts,a,"gate","和莫爾一起在名冊底下簽字","",true)
			_opt(opts,a,"charge","舉盾接住衝鋒","",false,"Unproved cavalry encounter profile")
		"gate":
			_show(sc,"十二座攔魂鐵堰","每一顆鉚釘都在念名字。銅皮底下，有十萬隻手在朝不同方向扳同一根槓桿。"+("你撕下軍牌的那個位置，鐵網少了一格。" if _f(a,"tags") else "")+_frontier(s),113,"主堰核心")
			_opt(opts,a,"giant","走到鐵網下面","",encounters!=null and _f(a,"tags") and _f(a,"roster") and encounters.entry_status(s,8,"cassius").get("ok",false),"Encounter 8 actual road setup not installed")
		"cassius":
			_show(sc,"釘眉之人",j["expedition"]["cassius"],65,"卡修斯・灰鎖")
			_opt(opts,a,"hearth","問他，活栓還能不能換人","",true);_opt(opts,a,"listen","先聽完那夜離開巨石的腳步聲")
		"hearth":
			_show(sc,"最後一把炭","「那晚你在夢裡叫了一聲，維納斯。」她伸出手，像多年前那樣試著靠近火。\n\n「我離開了壓住生死的石頭。我一直聽得見外頭敲門。我還是回屋替你煮了飯。」你終於記起，最幸福的冬天，窗外的雪為什麼下了那麼久。"+("\n\n"+b3["hearthRecollections"]["lastGrain"] if _f(f,"lastGrain") else ""),0,"維納斯","village")
			_opt(opts,a,"answer","承認那個冬天也有自己的份","",true);_opt(opts,a,"absolve","「讓我只記得屋裡的事。」","慾望 +25")
		"answer":
			_show(sc,"名字之前","「在你開口以前，我叫什麼？」她問完自己也笑了。天色發白，兩個人的影子在石頭上分了開來。",0,"維納斯","z2_port")
			_opt(opts,a,"open","留著這個問題，聽她自己決定","",true);_opt(opts,a,"bind","堅持當年的相遇早有定數")
		"choice":
			_show(sc,"巨石與門","天快亮了。門這一邊放著她還沒拆的信，另一邊是等著開閘的人。"+("冷座已裂，殘火在總簿的紙邊走。" if _f(g,"throne") else "黑海深處，一隻手正要把她接回去。"),0,"主堰核心")
			for row in [["replace","以己代石，接下活栓"],["close","和她關上門，不再理會窗外"],["return","命她回到神座壓住巨石"]]:
				reason=_take(opts,s,row[0],row[1],{"action":row[0]},row[0] in ["return","replace","close"])
				if reason!="":return _reject(reason)
			if g.get("stance") in ["war","mediate"] and g.get("weirDestroyed")==false:_opt(opts,a,"askReturn",j["peacefulReturn"]["ask"])
			if _f(g,"sheAgrees"):
				reason=_take(opts,s,"release","毀掉十二鐵堰，讓她自由選自己的生活",{"action":"release","weirDestroyed":true},_context1(s))
				if reason!="":return _reject(reason)
			if not _f(g,"throne"):_opt(opts,a,"throne","逆潮迎戰原初神座殘影","終戰 · 可焚毀食名總簿",encounters!=null and _context1(s) and encounters.entry_status(s,9,"choice").get("ok",false),"Unproved throne encounter profile")
			else:
				reason=_take(opts,s,"burn","擊碎神座，焚盡洗禮總簿",{"action":"burn"},_context1(s) and a["rewards"].has(9))
				if reason!="":return _reject(reason)
			_opt(opts,a,"control","查看桌上的信件與權印","其他抉擇與尚缺的條件",(_original_profile(s) and _positive(a) or _blank_profile(s)) and _f(g,"regentDeal"))
		"control":
			var h:Dictionary=s["hidden"]
			_show(sc,"有人替她作主","「停下。」她看著伸向信堆的手。「先聽我把話說完。」\n\n"+("攔信需慾望 80。" if h["des"]<80 else "")+("加冕需信仰 80 或創教。" if h["fai"]<80 and not _f(g,"religionFounded") else "")+("稱王需政治 40 與權力交易。" if h["pol"]<40 or not (_f(g,"northDeal") or _f(g,"regentDeal") or _f(g,"seizedPower")) else "")+("研究需〈醒來的人〉空欄筆記及接管容器。" if not _f(s["Knowledge"],"blank_note") or not _f(g,"vessel") else ""),0,"維納斯")
			if h["des"]>=80:
				reason=_take(opts,s,"intercept","攔下書信，禁止旅伴來訪",{"intercepted":true,"autonomyIntact":false},_positive(a) and _f(g,"regentDeal"))
				if reason!="":return _reject(reason)
			reason=_take(opts,s,"crown","無視她的制止，加冕新聖座",{"action":"crown","ignoredStop":true,"autonomyIntact":false},_positive(a) and _f(g,"regentDeal") and h["fai"]>=80)
			if reason!="":return _reject(reason)
			reason=_take(opts,s,"rule","收編容器，奪取王權",{"action":"rule","autonomyIntact":false},_positive(a) and _f(g,"regentDeal"))
			if reason!="":return _reject(reason)
			reason=_take(opts,s,"research","把她交給學會，拆解研究神格",{"action":"research","specimen":true,"autonomyIntact":false},_blank_profile(s) and _f(g,"vessel"))
			if reason!="":return _reject(reason)
			_opt(opts,a,"choice","鬆開手，回到巨石前")
		"final":
			var row:Dictionary={}
			for r in j["routes"]:
				if r["id"]==a["final"]:row=r;break
			if row.is_empty():return _reject("Missing source ending row")
			var epi:Array=j["epilogues"][a["final"]]
			_show(sc,"終曲　·　"+row["name"],epi[0]+"\n\n"+epi[1],153 if a["final"]=="desecration" else "","餘生","z2_port")
			sc["after"]=row["companions"].duplicate(true);sc["outlook"]=b3["seeds"][row["tag"]]["echo"] if row["tag"]!=null else ""
			var keys:Array=a["anchors"].keys();keys.sort();keys.reverse()
			var parts:Dictionary={"2":"眾生皆有所求","3":"聖徒、異端與劊子手","4":"北境遠征"}
			for k in keys:
				_opt(opts,a,"back"+str(k),"回到主堰抉擇" if str(k)=="5" else "回到第"+str(k)+"部　"+parts.get(str(k),""),"回溯將替換自動存檔，保留圖鑑和手動存檔。",false,"Native rewind transaction not installed","回溯會替換自動存檔。圖鑑和手動存檔仍保留。")
	return {"ok":true,"scene":sc,"error":""}
func _gain(s:Dictionary,k:String,n:int)->void:s["hidden"][k]=mini(100,int(s["hidden"][k])+n)
func _ally(a:Dictionary,k:String)->void:
	if not a["allies"].has(k):a["allies"].append(k)
func _mark(a:Dictionary,k:String,v:String)->void:
	if not a.has("fates"):a["fates"]={}
	a["fates"][k]=v
func _anchor(x:Dictionary,key:String)->void:
	var a:Dictionary=x["arc"];var copy:Dictionary=a.duplicate(true);copy.erase("anchors")
	a["anchors"][key]={"arc":copy,"gold":x["gold"],"hp":x["hp"],"hidden":x["hidden"].duplicate(true),"web":x["web"].duplicate(true),"reading":x.get("reading",[]).duplicate(true)}
func apply(s:Dictionary,selector:Dictionary,rng:Callable=Callable())->Dictionary:
	var view_r:Dictionary=view(s)
	if not view_r.get("ok",false):return view_r
	var opt:Dictionary={}
	for c in view_r["scene"]["options"]:
		if c["selector"]==selector:opt=c;break
	if opt.is_empty():return _reject("Unavailable or forged late-journey selector")
	if not opt["supported"]:return _reject(opt["reason"])
	var key:String=selector["choiceId"].split("/")[-1]
	if key=="squad":return encounters.start(s,4,"wax")
	if key=="giant":return encounters.start(s,8,"cassius")
	if key=="throne":return encounters.start(s,9,"choice")
	var x:Dictionary=s.duplicate(true);var a:Dictionary=x["arc"];var g:Dictionary=a["args"];var f:Dictionary=x["flags"];var w:Dictionary=a["work"]
	var node:String=a["id"];var rng_calls:int=0
	a["note"]=""
	match node:
		"wax":
			if key=="check":
				a["checked"]=true
				if _clue(x):
					a["spot"]=true;a["note"]=mail["scent"] if _f(a,"guest") or _f(f,"coldWaxRecognized") else mail["clue"]
				else:
					if not _blank_profile(x) or not rng.is_valid():return _reject("Actual source perception roll requires valid RNG")
					var first:Variant=rng.call();var second:Variant=rng.call()
					if not (first is int or first is float) or not (second is int or second is float) or not is_finite(float(first)) or not is_finite(float(second)) or first<0 or first>=1 or second<0 or second>=1:return _reject("Invalid source perception dice")
					rng_calls=2
					var roll:int=2+floori(float(first)*6)+floori(float(second)*6)
					a["spot"]=roll>=mail["dc"]
					a["note"]="感知 "+str(roll)+" ／ "+str(int(mail["dc"]))+"　"+(mail["seen"] if a["spot"] else "鐘聲蓋過了呼吸。")
			else:
				a["id"]="rain"
				if _f(a,"spot"):a["secret734"]="held";a["note"]=mail["promise"]
		"rain":g["leftRainOpen"]=true;a["id"]="king";a["date"]="744 封倉日"
		"king":g["vessel"]=true;a["id"]="deal";a["rumor"]=true;_mark(a,"ANT_03","fled")
		"deal":g["regentDeal"]=true;a["pledge"]="regent";_gain(x,"pol",40);a["part"]=4;a["id"]="north";a["date"]="744 冬"
		"north":
			g["stance"]=key;a["id"]="crossing";a["day"]=0;a["corpses"]=30;a["cover"]=3
			if w["craft"]:_ally(a,"border_militia");a["note"]="黑鐵民兵把帶著第七枚暗鉚的藥匣遞上來。交鋒多一份傷藥。"
			if key in ["war","mediate"] and a["allies"].has("ally_saved_aide"):a["corpses"]-=20;a["note"]+="副官駕著糧車趕到，把地形圖塞進你手裡。新屍倒數 −20%。"
			if not key in ["war","mediate"]:_ally(a,"night_market_guide" if _guide(x)=="post" else "ally_snowline")
		"crossing":
			if a["day"]==1:
				a["tags"]=true
				if g["stance"] in ["war","mediate"] and _present(x,"lucien"):_ally(a,"ally_ward")
				if g["stance"] in ["war","mediate"] and _present(x,"lorin"):_ally(a,"ally_lantern")
			a["stress"]+=1;_gain(x,"eth",5);a["day"]+=1
			if a["day"]==3:a["id"]="palace"
		"palace":a["id"]=key
		"letter":
			# Exact source send(true): preserve a letter already held by the
			# genuine failed clue route; do not regrant or rewrite its source.
			if not _f(a,"letter"):
				a["letter"]=true;a["letterFrom"]="snow";a["letterUse"]="held";_mark(a,"ANT_04","fallen_734");a["secret734"]="released"
				a["journal"].append(mail["sources"]["snow"]+"　·　"+mail["snow"])
				a["note"]=mail["snow"]+"\n"+mail["paper"]
			a["letterUse"]="public";a["roster"]=true;_mark(a,"ANT_05","witnessed");a["id"]="horse"
		"horse":a["id"]="gate";_ally(a,"cavalry");a["note"]="巨騎轉身，為抬名冊的人開道。"
		"cassius":g["cassius"]=true;a["stage"]=4;a["id"]="hearth";_mark(a,"ANT_06","confessed")
		"hearth":g["acceptedCause"]=true;a["id"]="answer"
		"answer":
			g["leftFateOpen"]=true;a["date"]="745 初春";a["id"]="choice"
			var evaluation:Dictionary=routes.resolve(x)
			if not evaluation.get("ok",false):return _reject(evaluation.get("error","Invalid consent source"))
			g["sheAgrees"]=evaluation["outcome"]["points"]>=4 and _f(g,"autonomyIntact")
			a["note"]="她自己點了頭。「如果能選，我願意和你一起走。」" if g["sheAgrees"] else "她把掌心收了回去。「我還沒有答應。」"
		"choice":
			if key=="control":a["id"]="control"
			else:
				var args:Dictionary={"action":key}
				if key=="release":args["weirDestroyed"]=true
				var proposal:Dictionary=g.duplicate(true);proposal.merge(args,true)
				var result:Dictionary=routes.resolve(x,proposal)
				var endings:Dictionary={"return":"salvation","replace":"sacrifice","release":"pure_love","close":"mutual_fall","burn":"godslayer"}
				if not endings.has(key):return _reject("Unproved source final selector")
				var expected:String=endings[key]
				if not result.get("ok",false) or result["outcome"]["id"]!=expected:return _reject("Actual verified source final gate not met")
				g.merge(args,true);a["id"]="final";a["final"]=expected
		"control":
			var actions:Dictionary={"rule":{"action":"rule","autonomyIntact":false},"intercept":{"intercepted":true,"autonomyIntact":false},"crown":{"action":"crown","ignoredStop":true,"autonomyIntact":false},"research":{"action":"research","specimen":true,"autonomyIntact":false}}
			var outcomes:Dictionary={"rule":"power","intercept":"possession","crown":"fanaticism","research":"desecration"}
			if not actions.has(key):return _reject("Unproved control command")
			var proposal:Dictionary=g.duplicate(true);proposal.merge(actions[key],true)
			var result:Dictionary=routes.resolve(x,proposal)
			if not result.get("ok",false) or result["outcome"]["id"]!=outcomes[key] or not (_blank_profile(x) if key=="research" else _positive(a)) or not _f(g,"regentDeal"):return _reject("Verified source control outcome condition not met")
			g.merge(actions[key],true);a["id"]="final";a["final"]=outcomes[key]
	var changed_part:bool=a["part"]!=s["arc"]["part"]
	if not _f(a,"final"):
		if changed_part or node=="crossing":a["cargo"]["tick"]+=4
		a["journal"].append(opt["label"])
	if changed_part:_anchor(x,str(int(a["part"])))
	if node=="answer":_anchor(x,"5")
	return {"ok":true,"state":x,"error":"","rngCalls":rng_calls,"requiresWorldSync":true,"scope":"verified-late-route-local-only"}
