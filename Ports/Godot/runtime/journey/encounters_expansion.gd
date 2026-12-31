extends RefCounted
## Explicit independent adapter for source-verified broad combat. Never
## replace the default native journey reducer or alter an old proof.
## The host must opt in only after shared-world and actual route checks.
const Frozen=preload("res://runtime/journey/encounters.gd")
const Expanded=preload("res://runtime/journey/encounters_expanded.gd")
var frozen:RefCounted
var expanded:RefCounted

func _init(book:Dictionary,enable_expansion:bool=false)->void:
	frozen=Frozen.new(book)
	expanded=Expanded.new(book) if enable_expansion else null

func entry_status(state:Dictionary,n:int,next:String)->Dictionary:
	if expanded!=null:
		var capability:Dictionary=expanded.entry_status(state,n,next)
		if capability["ok"]:return capability
	return frozen.entry_status(state,n,next)

func start(state:Dictionary,n:int,next:String)->Dictionary:
	if expanded!=null and expanded.entry_status(state,n,next)["ok"]:return expanded.start(state,n,next)
	return frozen.start(state,n,next)

func view(state:Dictionary)->Dictionary:
	if expanded!=null and expanded.accepts(state):return expanded.view(state)
	return frozen.view(state)

func apply(state:Dictionary,selector:Dictionary,rng:Callable=Callable())->Dictionary:
	if expanded!=null and expanded.accepts(state):return expanded.apply(state,selector,rng)
	return frozen.apply(state,selector,rng)
