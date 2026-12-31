extends SceneTree
## Actual native raw PNG and original derived SVG decode closure. No source
## filesystem or package fallback, no physical image/audio claim.
func _initialize()->void:call_deferred("_run")
func sha(b:PackedByteArray)->String:
	var c=HashingContext.new()
	if c.start(HashingContext.HASH_SHA256)!=OK or c.update(b)!=OK:return ""
	return c.finish().hex_encode()
func _run()->void:
	var a=OS.get_cmdline_user_args()
	if a.size()!=4 or FileAccess.get_sha256(a[0])!=a[1] or FileAccess.get_sha256(a[2])!=a[3]:printerr("Wrong actual original source oracle pin");quit(1);return
	var d:Dictionary=JSON.parse_string(FileAccess.get_file_as_string(a[0]));var legacy:Dictionary=JSON.parse_string(FileAccess.get_file_as_string(a[2]));var signatures:Dictionary={}
	for id in legacy["assets"]:d["assets"][id]=legacy["assets"][id]
	for id in legacy["vectors"]:d["vectors"][id]=legacy["vectors"][id]
	for id in d["assets"]:
		var row:Dictionary=d["assets"][id]
		var raw=FileAccess.get_file_as_bytes("res://data/media/"+id+".png.bin")
		if raw.size()!=int(row["bytes"]) or sha(raw)!=row["sha256"]:printerr("Raw original PNG differs "+id);quit(1);return
		var im=Image.new()
		if im.load_png_from_buffer(raw)!=OK or im.is_empty():printerr("Actual original PNG decode fails "+id);quit(1);return
		im.convert(Image.FORMAT_RGBA8)
		signatures[id]={"width":im.get_width(),"height":im.get_height(),"rgbaSha256":sha(im.get_data()),"sourceSha256":row["sha256"]}
	for id in d["vectors"]:
		var row:Dictionary=d["vectors"][id];var raw=FileAccess.get_file_as_bytes("res://data/chapter-vectors/"+id+".svg.bin")
		if sha(raw)!=row["portableSha256"]:printerr("Raw derived original SVG differs "+id);quit(1);return
		var im=Image.new()
		if im.load_svg_from_buffer(raw)!=OK or im.is_empty():printerr("Actual source-derived vector decode refused "+id);quit(1);return
		im.convert(Image.FORMAT_RGBA8)
		signatures[id]={"width":im.get_width(),"height":im.get_height(),"rgbaSha256":sha(im.get_data()),"sourceMarkupSha256":row["sourceMarkupSha256"],"portableSha256":row["portableSha256"]}
	var proc:Dictionary=legacy["procedural"]["drill"];var id:String=proc["id"]
	var raw=FileAccess.get_file_as_bytes("res://data/chapter-rasters/"+id+".png.bin")
	if sha(raw)!=proc["technicalPngSha256"]:printerr("Original procedural derived raster bytes differ");quit(1);return
	var im=Image.new()
	if im.load_png_from_buffer(raw)!=OK or im.is_empty():printerr("Original derived raster decode refused");quit(1);return
	im.convert(Image.FORMAT_RGBA8)
	if im.get_width()!=40 or im.get_height()!=64 or sha(im.get_data())!=proc["originalSourceRgbaSha256"]:printerr("Actual native source raster pixels differ");quit(1);return
	signatures[id]={"width":im.get_width(),"height":im.get_height(),"rgbaSha256":sha(im.get_data()),"sourceDrawFunctionSha256":proc["sourceDrawFunctionSha256"],"sourceDerivedPngSha256":proc["technicalPngSha256"]}
	if signatures.size()!=50:printerr("Unexpected original PNG/SVG media closure");quit(1);return
	print("Original source native raw signatures "+JSON.stringify(signatures))
	print("PASS expanded original native raw media decode: 38 original PNG, 1 exact source-derived original raster, 11 exact source-derived SVG, no candidate or invented media");quit(0)
