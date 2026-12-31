extends RefCounted
## G2 chapter-one pure market, inventory and equipment adapter.
## Source parity: Source/core.js installWorld, price/offer/allowed/transact;
## Source/chapter350.js FIFO lots/profit; Source/combat337.js install337;
## Source/ledger337.js economy-related ItemLedger projection.
## No chapter 2+ trade, recruitment, plot effect, or new bag capacity rule.

const MAX_SAFE = 9007199254740991
const STAT_KEYS = ["hit", "damage", "skillHit", "skillDamage", "ac", "resist", "wis", "cha", "int"]
const EQUIP_NODES = ["hub", "depart", "road", "side", "altar", "cordon", "silence", "breach"]
const USE_NODES = ["hub", "battle", "depart", "road", "altar", "side", "silence", "cordon", "breach"]
const OPS = ["buy", "sell", "equip", "remove", "use"]

var _goods: Dictionary = {}
var _vendors: Dictionary = {}
var _stores: Dictionary = {}
var _loot: Dictionary = {}
var _sockets: Dictionary = {}
var _economy: Dictionary = {}
var _trade: Dictionary = {}
var _problem: String = ""

func _intlike(v: Variant) -> bool:
	if v is int:
		return abs(v) <= MAX_SAFE
	if v is float:
		return is_finite(v) and v == floor(v) and abs(v) <= MAX_SAFE
	return false

func _nonnegative(v: Variant) -> bool:
	return _intlike(v) and v >= 0

func _positive(v: Variant) -> bool:
	return _intlike(v) and v > 0

func _truth(v: Variant) -> bool:
	if v == null:
		return false
	if v is bool:
		return v
	if v is int or v is float:
		return v != 0
	if v is String:
		return not v.is_empty()
	return true

func _bad(msg: String) -> void:
	if _problem.is_empty():
		_problem = msg

func _init(book: Dictionary = {}) -> void:
	var content = book.get("content")
	var project = book.get("project")
	if not content is Dictionary or not project is Dictionary:
		_bad("缺少共用內容或專案"); return
	var systems = content.get("systems")
	var chapter = content.get("chapter")
	if not systems is Dictionary or not chapter is Dictionary:
		_bad("缺少第一章規則"); return
	for key in ["goods", "vendors", "loot337", "sockets", "economy"]:
		if not systems.get(key) is Dictionary:
			_bad("缺少來源規則 " + key); return
	if not chapter.get("trade") is Dictionary:
		_bad("缺少跑商規則"); return
	for key in ["wares", "shops", "zones"]:
		if not project.get(key) is Array:
			_bad("缺少專案資料 " + key); return
	_goods = systems["goods"].duplicate(true)
	_vendors = systems["vendors"].duplicate(true)
	_loot = systems["loot337"].duplicate(true)
	_sockets = systems["sockets"].duplicate(true)
	_economy = systems["economy"].duplicate(true)
	_trade = chapter["trade"].duplicate(true)
	if not _positive(_economy.get("minimum")) or not _positive(_economy.get("shortageDay")) 		or not _nonnegative(_economy.get("shortage")) or not _intlike(_economy.get("favor")) 		or not (_economy.get("resale") is float or _economy.get("resale") is int) 		or not is_finite(float(_economy["resale"])) or float(_economy["resale"]) < 0.0 		or not _nonnegative(_trade.get("dailyProfit")) or not _trade.get("goods") is Array:
		_bad("不支援的經濟規則格式"); return
	var zones: Dictionary = {}
	for zone in project["zones"]:
		if not zone is Dictionary or not zone.get("id") is String or not zone.get("name") is String or zones.has(zone["id"]):
			_bad("地點識別碼無效或重複"); return
		zones[zone["id"]] = zone["name"]
	var shops: Dictionary = {}
	for store in project["shops"]:
		if not store is Dictionary or not store.get("id") is String or not store.get("place") is String 			or not store.get("name") is String or not store.get("faction") is String 			or not zones.has(store["place"]) or shops.has(store["id"]) or _stores.has(store["place"]) 			or not _nonnegative(store.get("discount")) or not _nonnegative(store.get("surcharge")):
			_bad("商店來源格式無效"); return
		shops[store["id"]] = store
		_stores[store["place"]] = store.duplicate(true)
		_vendors[store["place"]] = {"name":store["name"], "site":zones[store["place"]], "faction":store["faction"]}
	# Actual installWorld overwrites stable base goods with project entries.
	var seen: Dictionary = {}
	for ware in project["wares"]:
		if not ware is Dictionary or not ware.get("id") is String or not ware.get("kind") is String 			or not ware.get("name") is String or not ware.get("shop") is String or not shops.has(ware["shop"]) 			or seen.has(ware["id"]) or not _positive(ware.get("qty")) or not _positive(ware.get("price")):
			_bad("商品來源格式無效"); return
		var id: String = ware["id"]
		seen[id] = true
		var kind: String = ware["kind"]
		if not ["weapon","armor","charm","heal","sp","trade","tool"].has(kind):
			_bad("未支援商品類型 " + kind); return
		var g: Dictionary = {"name":ware["name"], "site":shops[ware["shop"]]["place"], "price":int(ware["price"]),
			"qty":int(ware["qty"]), "kind":kind}
		if ["weapon","armor","charm"].has(kind):
			g["slot"] = kind
			for prop in STAT_KEYS:
				if not _nonnegative(ware.get(prop)):
					_bad("商品加值格式無效 " + id); return
				if int(ware[prop]) != 0: g[prop] = int(ware[prop])
		elif kind == "heal" or kind == "sp":
			if not _positive(ware.get("power")):
				_bad("商品恢復量無效 " + id); return
			g[kind] = int(ware["power"])
		elif kind == "trade":
			if not ware.get("buyer") is String or not shops.has(ware["buyer"]) or not ware.get("bids") is Array or ware["bids"].size() != 3:
				_bad("跑商來源格式無效 " + id); return
			for bid in ware["bids"]:
				if not _positive(bid):
					_bad("跑商收價無效 " + id); return
			g["buyer"] = shops[ware["buyer"]]["place"]
			g["bids"] = ware["bids"].duplicate()
		else:
			g["tool"] = true
		_goods[id] = g
	# Source install337, including the two fixed loot modifiers; no market sells these.
	for id in _loot:
		var row = _loot[id]
		if not row is Array or row.size() != 3 or not row[0] is String or (row[1] != null and not _sockets.has(row[1])):
			_bad("物證來源格式無效 " + str(id)); return
		_goods[id] = {"name":row[0],"slot":row[1],"tool":row[1]==null,"site":"","qty":0,"price":0}
	if not _goods.has("bone337") or not _goods.has("shell337"):
		_bad("缺少原作戰利品識別碼"); return
	_goods["bone337"]["damage"] = 3
	_goods["shell337"]["resist"] = 3
	for id in _trade["goods"]:
		if not _goods.has(id) or not _goods[id].has("buyer"):
			_bad("跑商物品識別碼無效"); return
	# The existing data-driven registry only supports the project's declared store sites.
	for id in _goods:
		var g: Dictionary = _goods[id]
		if not _loot.has(id) and (not _stores.has(g.get("site")) or not _nonnegative(g.get("qty")) or not _positive(g.get("price"))):
			_bad("未支援商品來源 " + str(id)); return

func ready() -> bool:
	return _problem.is_empty()

func _state_error(s: Dictionary) -> String:
	if not ready(): return _problem
	if _truth(s.get("arc")): return "第一章以外交易未支援"
	if not s.get("node") is String or not s.get("place") is String or not s.get("flags") is Dictionary:
		return "狀態或旗標無效"
	for key in ["gold","actions","day","hp","maxhp","sp","maxsp"]:
		if not _nonnegative(s.get(key)): return "數值狀態無效 " + key
	if int(s["day"]) < 1 or int(s["day"]) > 3 or int(s["actions"]) > 6 or s["hp"] > s["maxhp"] or s["sp"] > s["maxsp"]:
		return "第一章數值範圍無效"
	if s.has("energy337") and not _nonnegative(s["energy337"]): return "技能能量無效"
	var p = s.get("pack")
	var w = s.get("web")
	if not p is Dictionary or not w is Dictionary:
		return "背包或關係狀態尚未初始化"
	for key in ["bag","worn","sold","bought"]:
		if not p.get(key) is Dictionary: return "背包資料無效 " + key
	if not p.get("book") is Array or not _nonnegative(p.get("opening")):
		return "帳冊資料無效"
	for id in p["bag"]:
		if not _goods.has(id) or not _nonnegative(p["bag"][id]): return "背包物品資料無效"
	for slot in p["worn"]:
		var id = p["worn"][slot]
		if not _sockets.has(slot) or not _goods.has(id) or _goods[id].get("slot") != slot or qty(s,id) <= 0:
			return "已裝備物品資料無效"
	for table in ["sold","bought"]:
		for key in p[table]:
			if not _nonnegative(p[table][key]): return "庫存紀錄無效"
	for key in ["renown","locals"]:
		if not w.get(key) is Dictionary: return "店家關係資料無效"
		for group in w[key]:
			if not _intlike(w[key][group]): return "店家關係數值無效"
	if p.has("dailyProfit"):
		if not p["dailyProfit"] is Dictionary: return "跑商利潤紀錄無效"
		for day in p["dailyProfit"]:
			if not _nonnegative(p["dailyProfit"][day]): return "跑商利潤紀錄無效"
	if p.has("costs"):
		if not p["costs"] is Dictionary: return "批次成本紀錄無效"
		for id in p["costs"]:
			var lots = p["costs"][id]
			if not _trade["goods"].has(id) or not lots is Array or lots.size() != qty(s,id):
				return "批次成本與持有數量不符"
			for cost in lots:
				if not _nonnegative(cost): return "批次成本無效"
	if s.has("ItemLedger") and not s["ItemLedger"] is Dictionary: return "物品手記無效"
	var l = s.get("ItemLedger",{})
	if l.has("black_rye_bread") and (not l["black_rye_bread"] is Dictionary or not _nonnegative(l["black_rye_bread"].get("consumed_in_combat",0))): return "麵包消耗紀錄無效"
	var b = s.get("battle")
	if b != null and (not b is Dictionary or not _positive(b.get("turn"))): return "交鋒資料無效"
	return ""

func qty(s: Dictionary, id: String) -> int:
	return int(s.get("pack",{}).get("bag",{}).get(id,0))

func _worn(s: Dictionary, id: String) -> bool:
	var slot = _goods[id].get("slot")
	return slot != null and s["pack"]["worn"].get(slot) == id

func units(s: Dictionary) -> int:
	var total = 0
	for n in s.get("pack",{}).get("bag",{}).values(): total += int(n)
	return total

func gear_bonus(s: Dictionary, prop: String) -> int:
	var total = 0
	for id in s.get("pack",{}).get("worn",{}).values():
		if _goods.has(id): total += int(_goods[id].get(prop,0))
	return total

func market_open(s: Dictionary) -> bool:
	return s.get("node") == "hub" and _truth(s.get("flags",{}).get("registered")) and not _truth(s.get("flags",{}).get("departure")) and int(s.get("actions",6)) < 6

func _today(s: Dictionary, id: String) -> String:
	return str(int(s["day"]))+"-"+id

func _till(s: Dictionary, id: String) -> String:
	return id if _truth(_goods[id].get("slot")) else _today(s,id)

func supply(s: Dictionary, id: String) -> int:
	return int(_goods[id]["qty"]) - int(s["pack"]["bought"].get(_till(s,id),0))

func _orders_left(s: Dictionary, id: String) -> int:
	return 2 - int(s["pack"]["sold"].get(_today(s,id),0))

func price(s: Dictionary, id: String) -> int:
	var g: Dictionary = _goods[id]
	var place: String = g["site"]
	var store: Dictionary = _stores[place]
	var faction: String = _vendors[place]["faction"]
	var f = int((s["web"]["locals"] if faction=="sea" else s["web"]["renown"]).get(faction,0))
	var shortage = int(_economy["shortage"]) if int(s["day"])==int(_economy["shortageDay"]) and (g.get("slot")=="armor" or _truth(g.get("heal"))) else 0
	var reduction = int(store["discount"]) if f>=int(_economy["favor"]) else (-int(store["surcharge"]) if f<0 else 0)
	var boat = 1 if place=="z2_port" and _truth(s["flags"].get("boatFavor")) else 0
	return maxi(int(_economy["minimum"]),int(g["price"])+shortage-reduction-boat)

func offer(s: Dictionary, id: String) -> int:
	var g: Dictionary = _goods[id]
	if g.has("buyer"): return int(g["bids"][int(s["day"])-1])
	return maxi(int(_economy["minimum"]),floori(float(g["price"])*float(_economy["resale"])))

func _trade_item(id: String) -> bool:
	return _trade["goods"].has(id)

func _profit(s: Dictionary) -> int:
	return int(s["pack"].get("dailyProfit",{}).get(str(int(s["day"])),0))

func remaining_profit(s: Dictionary) -> int:
	return maxi(0,int(_trade["dailyProfit"])-_profit(s))

func margin(s: Dictionary, id: String) -> int:
	var lots = s["pack"].get("costs",{}).get(id,[])
	var cost = int(lots[0]) if not lots.is_empty() else int(_goods[id]["price"])
	return maxi(0,offer(s,id)-cost)

func allowed(s: Dictionary, op: String, id: String) -> String:
	var issue = _state_error(s)
	if not issue.is_empty(): return issue
	if not _goods.has(id): return "未知物品"
	var g: Dictionary = _goods[id]
	if op=="sell" and _loot.has(id): return "保留物證"
	if op=="buy" or op=="sell":
		if not market_open(s) or not _vendors.has(s["place"]): return "店鋪未開"
		if op=="buy":
			if s["place"]!=g["site"]: return "此處未出售"
			if _truth(g.get("slot")) and qty(s,id)>0: return "已持有"
			if supply(s,id)<1: return "售罄"
			var cost = price(s,id)
			if int(s["gold"])<cost: return "差 "+str(cost-int(s["gold"]))+" G"
			return ""
		if qty(s,id)==0: return "未持有"
		if _worn(s,id): return "請先卸下"
		if g.has("buyer") and g["buyer"]!=s["place"]: return "送往"+str(_vendors[g["buyer"]]["site"])
		if g.has("buyer") and _orders_left(s,id)<=0: return "今日收滿"
		if _trade_item(id) and margin(s,id)>remaining_profit(s): return "今日跑商額度僅餘 "+str(remaining_profit(s))+" G"
		return ""
	if qty(s,id)==0: return "未持有"
	if op=="equip" or op=="remove":
		if not _truth(g.get("slot")) or _worn(s,id)!=(op=="remove"): return "無法操作"
		if not EQUIP_NODES.has(s["node"]): return "請在地圖或戰前換裝"
		return ""
	if op!="use" or (not _truth(g.get("heal")) and not _truth(g.get("sp"))): return "事件使用"
	if not USE_NODES.has(s["node"]): return "此時無法使用"
	var b=s.get("battle")
	if b is Dictionary and b.get("potionTurn") == b["turn"]: return "本回合已用"
	if _truth(g.get("heal")) and s["hp"]>=s["maxhp"]: return "生命已滿"
	if _truth(g.get("sp")) and s["sp"]>=s["maxsp"] and not (id=="blue" and int(s.get("energy337",0))<4): return "技能已滿"
	return ""

func _lots(s: Dictionary,id: String,amount: int,cost: int=0) -> void:
	if not _trade_item(id) or amount==0: return
	var p: Dictionary=s["pack"]
	if not p.has("costs"): p["costs"]={}
	if not p["costs"].has(id):
		var existing: Array=[]
		existing.resize(qty(s,id))
		existing.fill(int(_goods[id]["price"]))
		p["costs"][id]=existing
	var lots: Array=p["costs"][id]
	if amount<0:
		for i in range(-amount): lots.pop_front()
	else:
		for i in range(amount): lots.append(cost)

func _take(s: Dictionary,id: String) -> void:
	_lots(s,id,-1)
	var p: Dictionary=s["pack"]
	if qty(s,id)==1: p["bag"].erase(id)
	else: p["bag"][id]=qty(s,id)-1

func _give(s: Dictionary,id: String,cost: int) -> void:
	_lots(s,id,1,cost)
	s["pack"]["bag"][id]=qty(s,id)+1

func _sync_ledger(s: Dictionary,bread_combat: bool) -> void:
	# Other journal337 projections are owned by the shared chapter-one orchestrator.
	if not s.has("ItemLedger"): s["ItemLedger"]={}
	var l: Dictionary=s["ItemLedger"]
	var f: Dictionary=s["flags"]
	var consumed:int=int(l.get("black_rye_bread",{}).get("consumed_in_combat",0))
	l["black_rye_bread"]={"owned":qty(s,"bread"),"consumed_in_combat":consumed+(1 if bread_combat else 0),"shared_milo":_truth(f.get("breadHanded")) or _truth(f.get("miloShared"))}
	l["squid_ink"]={"owned":qty(s,"ink"),"used_for_roster":_truth(f.get("inkSpent")) or _truth(f.get("inkCopy")) or _truth(f.get("deposited"))}
	l["ginger_tea"]={"owned":qty(s,"z2_tea"),"given":_truth(f.get("teaLorin"))}
	var bought: Dictionary=s["pack"]["bought"]
	l["daily_trade_bought"]={"linen_roll":int(bought.get(_today(s,"linenRoll"),0)),"sea_salt":int(bought.get(_today(s,"salt"),0)),
		"squid_ink":int(bought.get(_today(s,"ink"),0))}
	l["trade_profit"]=_profit(s)
	# Source transact returns journal337 -> journal350, so an already
	# selected source difficulty is reflected in the existing Arc1_Meta.
	# Never create metadata when using a deliberately projected pure probe.
	if s.get("Arc1_Meta") is Dictionary and s.get("WorldState") is Dictionary and s["WorldState"].get("difficulty") in ["story","iron_blood"]:
		s["Arc1_Meta"]["difficulty"]=s["WorldState"]["difficulty"]

func _reject(state: Dictionary,error: String) -> Dictionary:
	return {"ok":false,"state":state.duplicate(true),"error":error,"rngCalls":0}

func apply(state: Dictionary, selector: Dictionary, _rng: Callable=Callable()) -> Dictionary:
	if selector.size()!=3 or selector.get("kind")!="transact" or not selector.get("op") is String or not selector.get("itemId") is String 		or not OPS.has(selector["op"]):
		return _reject(state,"未支援的交易命令")
	var op: String=selector["op"]
	var id: String=selector["itemId"]
	var reason=allowed(state,op,id)
	if not reason.is_empty(): return _reject(state,reason)
	# Exactly one clone, live source values, no user-supplied price or RNG.
	var s=state.duplicate(true)
	var p: Dictionary=s["pack"]
	var g: Dictionary=_goods[id]
	var msg: String=""
	var delta: int=0
	var bread_combat=false
	match op:
		"buy":
			delta=-price(s,id)
			_give(s,id,-delta)
			var key=_till(s,id)
			p["bought"][key]=int(p["bought"].get(key,0))+1
			msg=str(_vendors[s["place"]]["name"])+" · 買入"+str(g["name"])
		"sell":
			if _trade_item(id):
				if not p.has("dailyProfit"): p["dailyProfit"]={}
				p["dailyProfit"][str(int(s["day"]))]=_profit(s)+margin(s,id)
			delta=offer(s,id)
			_take(s,id)
			if g.has("buyer"):
				var key=_today(s,id)
				p["sold"][key]=int(p["sold"].get(key,0))+1
			elif _truth(g.get("slot")):
				p["bought"][id]=0
			msg=str(_vendors[s["place"]]["name"])+" · 售出"+str(g["name"])
		"equip":
			p["worn"][g["slot"]]=id
			msg="裝備"+str(g["name"])
		"remove":
			p["worn"].erase(g["slot"])
			msg="卸下"+str(g["name"])
		"use":
			_take(s,id)
			var k="hp" if _truth(g.get("heal")) else "sp"
			var n=mini(int(g.get("heal",g.get("sp",0))),int(s["max"+k])-int(s[k]))
			s[k]=int(s[k])+n
			msg="使用"+str(g["name"])+" · "+k.to_upper()+" +"+str(n)
			if s.get("battle") is Dictionary: s["battle"]["potionTurn"]=s["battle"]["turn"]
			if id=="blue":
				s["energy337"]=mini(4,int(s.get("energy337",0))+2)
				if s.get("battle") is Dictionary: s["battle"]["energy"]=s["energy337"]
			bread_combat=id=="bread" and s.get("battle") is Dictionary
	s["gold"]=int(s["gold"])+delta
	p["book"].append({"at":int(s["actions"]),"title":msg,"delta":delta,"balance":s["gold"]})
	_sync_ledger(s,bread_combat)
	var after_issue=_state_error(s)
	if not after_issue.is_empty(): return _reject(state,after_issue)
	return {"ok":true,"state":s,"error":"","rngCalls":0}

func inventory(state: Dictionary) -> Dictionary:
	var issue=_state_error(state)
	if not issue.is_empty(): return {"ok":false,"scene":{},"error":issue}
	var options: Array=[]
	for id in _goods:
		var g: Dictionary=_goods[id]
		var ops: Array=[]
		if market_open(state) and g["site"]==state["place"]: ops.append("buy")
		if qty(state,id)>0:
			if market_open(state) and _vendors.has(state["place"]): ops.append("sell")
			if _truth(g.get("slot")): ops.append("remove" if _worn(state,id) else "equip")
			elif _truth(g.get("heal")) or _truth(g.get("sp")): ops.append("use")
		for op in ops:
			var reason=allowed(state,op,id)
			var label=str({"buy":"買入","sell":"售出","equip":"裝備","remove":"卸下","use":"使用"}[op])+" "+str(g["name"])
			options.append({"selector":{"kind":"transact","op":op,"itemId":id},"label":label,"available":reason.is_empty(),"supported":true,"reason":reason})
	var scene={"node":state["node"],"title":"背包","speaker":"","text":"","actorIds":[],"options":options,
		"gold":int(state["gold"]),"units":units(state),"worn":state["pack"]["worn"].duplicate(true)}
	return {"ok":true,"scene":scene,"error":""}

func view(state: Dictionary) -> Dictionary:
	return inventory(state)

# Native host projection. Separate from transaction validation: prices and
# quantities always originate from live state/registry, never UI selectors.
func inventory_details(state: Dictionary) -> Dictionary:
	var issue=_state_error(state)
	if not issue.is_empty():return {"ok":false,"error":issue}
	var items: Array=[]
	for id in _goods:
		var g: Dictionary=_goods[id]
		var at_store=market_open(state) and g["site"]==state["place"]
		var owned=qty(state,id)
		if not at_store and owned<=0:continue
		var row={"itemId":id,"name":g["name"],"owned":owned,"equipped":_worn(state,id),
			"slot":g.get("slot"),"buySite":g.get("site"),"buyPrice":null,"stock":null,"offer":null,"buyer":null}
		if at_store:
			row["buyPrice"]=price(state,id)
			row["stock"]=supply(state,id)
		if owned>0 and not _loot.has(id):
			row["offer"]=offer(state,id)
			if g.has("buyer"):row["buyer"]={"placeId":g["buyer"],"name":_vendors[g["buyer"]]["site"],
				"ordersLeft":_orders_left(state,id)}
		items.append(row)
	var gear: Array=[]
	for slot in state["pack"]["worn"]:
		var id: String=state["pack"]["worn"][slot]
		gear.append({"slot":slot,"itemId":id,"name":_goods[id]["name"]})
	var bonuses: Dictionary={}
	for prop in STAT_KEYS:
		var value=gear_bonus(state,prop)
		if value!=0:bonuses[prop]=value
	var store: Variant=_vendors.get(state["place"])
	return {"ok":true,"error":"","items":items,"worn":gear,"bonuses":bonuses,"gold":int(state["gold"]),
		"units":units(state),"locationId":state["place"],"store":store.get("name") if store is Dictionary else null,
		"remainingProfit":remaining_profit(state),"tradeProfit":_profit(state),"ledger":state["pack"]["book"].duplicate(true)}

func transaction_confirmation(state: Dictionary,selector: Dictionary) -> Dictionary:
	# Mirrors the confirmed JS UI boundary. The pure reducer itself still
	# validates source availability on acceptance.
	if selector.get("kind")!="transact" or not selector.get("itemId") is String or not selector.get("op") is String:
		return {"required":false}
	var id: String=selector["itemId"]
	var op: String=selector["op"]
	if not _goods.has(id) or not allowed(state,op,id).is_empty():
		return {"required":false}
	var g: Dictionary=_goods[id]
	if qty(state,id)==1 and op in ["use","sell"] and id in ["bread","ink","z2_tea"]:
		return {"required":true,"title":"最後一份"+str(g["name"])+"，確定"+("出售" if op=="sell" else "使用")+"？",
			"body":("售出 "+str(offer(state,id))+" G。" if op=="sell" else "本次會用掉最後一份。")}
	if op=="sell" and _truth(g.get("slot")):
		return {"required":true,"title":"出售裝備？","body":str(g["name"])+" 將換得 "+str(offer(state,id))+" G。重新購買須按店價付款。"}
	return {"required":false}
