extends RefCounted
## G2a: source-derived guild and guild2 commands. No economy/combat/event
## execution in this module.

var book: Dictionary
var state_core: RefCounted
var last_error: String=""

func _init(snapshot: Dictionary, core: RefCounted) -> void:
	book=snapshot
	state_core=core

func _reject(message: String) -> Dictionary:
	last_error=message
	return {"ok":false,"error":message}

## Development source and internal player data are distinct envelopes. Player
## mode never reads a generic editor record or falls back to the private source.
func _variant_label(row: Dictionary, variant: String) -> String:
	var presentation: Variant=book.get("presentation",{})
	if not presentation is Dictionary:
		last_error="Invalid presentation envelope."
		return ""
	if presentation.has("playerProjection"):
		var stamp: Variant=presentation["playerProjection"]
		var table: Variant=presentation.get("playerRegistration")
		if not stamp is Dictionary or stamp.get("schemaVersion")!=1 or stamp.get("classification")!="internal-candidate-only" or stamp.get("formalReleaseApproved")!=false or stamp.get("externalShareAllowed")!=false or stamp.get("nativeExportApproved")!=false:
			last_error="Unsupported player projection envelope."
			return ""
		if row.has("editor") or not table is Dictionary or table.size()!=2 or table.get("schemaVersion")!=1 or not table.get("labels") is Dictionary:
			last_error="Player snapshot missing clean runtime registration labels."
			return ""
		var allowed: Dictionary={}
		for career in book["project"]["careers"]:
			var regular=false
			for choice in row["choices"]:
				if choice.get("job")==career["name"]:regular=true;break
			if regular:continue
			var id: Variant=book["content"]["actors"]["registration"].get(career["id"],{}).get(career["name"])
			if not id is String or id.is_empty() or allowed.has(id):
				last_error="Invalid source variant identity."
				return ""
			allowed[id]=true
		var labels: Dictionary=table["labels"]
		if labels.size()!=allowed.size():
			last_error="Player registration label scope differs."
			return ""
		for id in labels:
			if not allowed.has(id) or not labels[id] is String or labels[id].is_empty():
				last_error="Invalid player registration variant label."
				return ""
		return labels.get(variant,"")
	if presentation.has("playerRegistration"):
		last_error="Player labels lack explicit projection identity."
		return ""
	var editor: Variant=row.get("editor")
	if not editor is Dictionary or not editor.get("options") is Array:
		last_error="Missing development variant source."
		return ""
	for editor_option in editor["options"]:
		if editor_option is Dictionary and editor_option.get("choiceId")==variant and editor_option.get("text") is String:
			return editor_option["text"]
	return ""

func _choices(state: Dictionary) -> Array:
	last_error=""
	if not state_core.valid_registration_state(state):
		last_error=state_core.last_error
		return []
	var row: Dictionary=state_core.rows[state["node"]]
	var choices: Array=row["choices"].duplicate(true)
	if state["node"]=="guild2":
		for choice in choices:
			for field in choice:
				if not ["choiceId","text","to","h","trait","flags"].has(field):
					last_error="Unsupported registration answer field."
					return []
			if choice.get("to")!="hub" or choice.get("flags")!={"registered":true}:
				last_error="Unsupported registration answer."
				return []
		return choices
	var careers: Array=book["project"]["careers"]
	var names: Dictionary={}
	for career in careers:
		var name: String=career["name"]
		if names.has(name) or not state["attr"].has(career["stat"]):
			last_error="Invalid career identity/stat."
			return []
		names[name]=true
		var chosen: Dictionary={}
		for candidate in choices:
			if candidate.get("job")==name:
				chosen=candidate;break
		if chosen.is_empty():
			var variant: String=book["content"]["actors"]["registration"].get(career["id"],{}).get(name,"")
			if variant.is_empty():
				last_error="Unsupported additional career."
				return []
			var label=_variant_label(row,variant)
			if label.is_empty():
				if last_error.is_empty():last_error="Missing approved variant label."
				return []
			chosen={"choiceId":variant,"text":label,"job":name,"to":"guild2"}
			choices.append(chosen)
		chosen["attr"]={career["stat"]:1}
		chosen["skill"]=career["study"]
	for choice in choices:
		if not names.has(choice.get("job")) or choice.get("to")!="guild2":
			last_error="Unrecognized source career choice."
			return []
		for key in choice:
			if not ["choiceId","text","to","job","skill","attr"].has(key):
				last_error="Unsupported registration command field."
				return []
	return choices

func view(state: Dictionary) -> Dictionary:
	var choices=_choices(state)
	if choices.is_empty(): return _reject(last_error)
	var row: Dictionary=state_core.rows[state["node"]]
	var text: String=row["text"]
	if state["node"]=="guild2":
		# decorate335 adds the prior author memory before tell336's addition.
		for memory in book["content"]["edition"]["mem"]:
			if memory["node"]=="guild2" and state["flags"].get(memory["key"],false):
				text+="\n\n"+memory["echo"]
		text+="\n"+book["content"]["dialogue"]["tell336"]["guild2"]
	var options: Array=[]
	for choice in choices:
		options.append({"selector":{"kind":"choice","choiceId":choice["choiceId"]},"label":choice["text"],
			"available":true,"supported":true,"reason":"","to":choice["to"]})
	return {"ok":true,"scene":{"node":state["node"],"title":row["title"],"speaker":row["speaker"],"text":text,
		"actorIds":row["cast"].duplicate(),"options":options},"error":""}

func apply(state: Dictionary,selector: Dictionary,_rng: Callable) -> Dictionary:
	if selector.size()!=2 or selector.get("kind")!="choice" or not selector.get("choiceId") is String:
		return _reject("Unsupported registration selector.")
	var scene_result=view(state)
	if not scene_result["ok"]: return scene_result
	for choice in _choices(state):
		if choice["choiceId"]==selector["choiceId"]:
			var next: Dictionary=state_core.registration_transition(state,scene_result["scene"],choice)
			if next.is_empty(): return _reject(state_core.last_error)
			return {"ok":true,"state":next,"error":"","rngCalls":0}
	return _reject("Illegal registration choice.")
