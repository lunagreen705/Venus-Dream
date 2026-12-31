extends RefCounted
## Read-only, source-backed hand journal. Deliberately omits inaccessible
## proof pairs, future scenes, other playthroughs and web-only save history.

static func _section(lines:Array[String],title:String,rows:Array[String])->void:
	if rows.is_empty():return
	lines.append("")
	lines.append(title)
	lines.append_array(rows)

static func _marks(s:Dictionary,a:Dictionary,c:Dictionary)->Array[String]:
	var rows:Array[String]=[]
	var names:Dictionary={}
	for group in [c["relics"]["goods"],c["relics"]["relics"]]:
		for item in group:names[item["id"]]=item["name"]
	for id in c["systems"]["goods"]:
		if not names.has(id):names[id]=c["systems"]["goods"][id]["name"]
	var cargo:Dictionary=a.get("cargo",{})
	var bag:Dictionary=cargo.get("bag",{})
	var carried:Array[String]=[]
	for id in bag:
		if int(bag[id])>0:
			carried.append(str(names.get(id,id))+(" × "+str(int(bag[id])) if int(bag[id])>1 else ""))
	rows.append("行囊："+("、".join(carried) if not carried.is_empty() else "行囊空著。"))
	var cost:Array[String]=[]
	for pair in [["scar","手指蝕疤"],["clay","黑陶嵌刃"],["whisper","低語 · 精神抗性 −1"],["insomnia","失眠 · 感知 −1"],["wine","借來的熟練 +2"]]:
		if cargo.get(pair[0],false):cost.append(pair[1])
	if cargo.get("hurt",0):cost.append("幻痛 · 下戰起始生命 −"+str(int(cargo["hurt"])))
	if not cost.is_empty():rows.append("　".join(cost))
	var pack:Dictionary=s.get("pack",{})
	for id in pack.get("worn",{}).values():
		if id is String and not id.is_empty():rows.append("第一章裝備："+str(names.get(id,id)))
	if bag.get("needles",0):rows.append("活人削憶儀 · 無眠修會抄本\n"+c["relics"]["scenes"]["needles"])
	if bag.get("inkstone",0):
		var clues:Array=[[(s["flags"].get("writ",false) or a["exhibits"][4]),"保全證人","討伐"],[a["exhibits"][0],"別來","降臨"],[a["exhibits"][2],"三十年新詞","三百年前的佚名文獻"]]
		for clue in clues:
			if clue[0]:rows.append("洗名硯 · 紙背異文　原跡 "+clue[1]+"　謄本 "+clue[2])
	return rows

static func project(s:Dictionary,book:Dictionary)->String:
	if not s.get("arc") is Dictionary:return ""
	var a:Dictionary=s["arc"];var c:Dictionary=book["content"];var j:Dictionary=c["journey"];var h:Dictionary=j["hearing"]
	var lines:Array[String]=["朝聖者手記",str(["","","眾生皆有所求","聖徒、異端與劊子手","北境遠征"][int(a["part"])])+"　·　"+a["date"],str(s["ending"])]
	var hidden:Dictionary=s["hidden"]
	lines.append("人倫 "+str(hidden["eth"])+"　政治 "+str(hidden["pol"])+"　信仰 "+str(hidden["fai"])+"　慾望 "+str(hidden["des"])+"　疲憊 "+str(a["stress"]))
	lines.append("維納斯的同意 "+str(s["VenusState"]["venus_consent"])+" ／ 6　·　"+("自主仍在" if a["args"].get("autonomyIntact",false) else "自主受損")+"　·　"+("已扎根" if a["args"].get("settled",false) else "未扎根"))
	var tokens:Array[String]=[]
	for n in a["rewards"]:
		if int(n)==10:tokens.append("債券與維斯塔暗信")
		elif int(n)>0 and int(n)<=j["spoils"].size():tokens.append(j["spoils"][int(n)-1])
	if s["flags"].get("C3_ClaimReceipt",false):tokens.append("赤鱗收執聯")
	if a.get("scarletMessage",false):tokens.append(j["scarlet"]["token"])
	if s["Knowledge"].get("blank_note",false):tokens.append("空欄筆記")
	if a.get("pact",false):tokens.append("442 血契")
	if tokens.is_empty():tokens.append("尚無")
	_section(lines,"證物與信物",tokens)
	var held:Array[String]=[]
	for i in range(a["exhibits"].size()):
		if a["exhibits"][i]:held.append(j["exhibits"][i]+"　·　"+h["sources"].get(a["proofSources"][i],h["sources"]["legacy"]))
	_section(lines,"證物來源",held)
	var records:Array[String]=[]
	for row in a["trialRecord"]:
		var selected:Array[String]=[]
		for i in row["pair"]:selected.append(j["exhibits"][int(i)])
		records.append(j["trials"][int(row["round"])][0]+"　"+h["result"][row["result"]]+"　+"+str(int(row["delta"]))+("　"+"、".join(selected) if not selected.is_empty() else ""))
	_section(lines,"終審紀錄",records)
	if a.get("letter",false):
		_section(lines,"霜血舊戰場",["734 密信　"+j["letter734"]["sources"].get(a.get("letterFrom","legacy"),j["letter734"]["sources"]["legacy"])+"　·　"+j["letter734"]["uses"].get(a.get("letterUse","legacy"),j["letter734"]["uses"]["legacy"])])
	elif a.get("secret734","none")=="held":
		_section(lines,"霜血舊戰場",["護心鏡的裂口　·　已保密，尚未取得信件"])
	var archive:Array[String]=[]
	for row in c["systems"]["proofs"]:
		if row[0] in s["Knowledge"].get("linked_proofs",[]):archive.append(row[1]+"\n"+row[2]+"\n"+row[3])
	_section(lines,"第一章手記",archive)
	_section(lines,"隨身物與代價",_marks(s,a,c))
	var dates:Array[String]=[]
	for k in a["quests"]:
		var v:String=a["quests"][k]
		var i:int=int(k)
		if i>=0 and i<j["tales"].size():
			dates.append(j["tales"][i][0]+"　·　"+("未赴約" if v=="missed" else "遲到" if v.begins_with("late-") else "赴約"))
	_section(lines,"四季赴約",dates)
	var journal:Array[String]=[]
	for n in range(a["journal"].size()-1,-1,-1):journal.append(a["journal"][n])
	_section(lines,"旅途記錄",journal)
	var history:Array[String]=[]
	for n in range(s.get("history",[]).size()-1,-1,-1):
		var item:Dictionary=s["history"][n]
		history.append(str(item.get("scene",""))+"　"+str(item.get("text","")))
	_section(lines,"第一章行動紀錄",history)
	return "\n".join(lines)

static func recap(s:Dictionary)->String:
	var lines:Array[String]=["保留最近已選擇的對話。回顧不改變進度。"]
	var rows:Array=s.get("reading",[])
	if rows.is_empty():lines.append("尚無對話紀錄。")
	for i in range(rows.size()-1,-1,-1):
		var row:Dictionary=rows[i]
		lines.append("\n"+str(row.get("title",""))+" / "+str(row.get("who",""))+"\n"+str(row.get("text",""))+"\n› "+str(row.get("answer","")))
	return "\n".join(lines)
