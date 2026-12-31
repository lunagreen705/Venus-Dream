extends RefCounted
## Shared exact consumed RNG double encoding for versioned replay contracts.
## No state or RNG seed is stored. A valid draw is source Math.random [0,1).
static func encode_draw(value:float)->String:
	if not is_finite(value) or value<0.0 or value>=1.0:return ""
	var bytes=PackedByteArray()
	bytes.resize(8)
	bytes.encode_double(0,value)
	return "" if (bytes[7]&128)!=0 else bytes.hex_encode()

static func decode_draw(hex_value:Variant)->Variant:
	if not hex_value is String or hex_value.length()!=16:return null
	for c in hex_value:
		if not "0123456789abcdef".contains(c):return null
	var bytes=hex_value.hex_decode()
	if bytes.size()!=8 or (bytes[7]&128)!=0:return null
	var value:float=bytes.decode_double(0)
	if not is_finite(value) or value<0.0 or value>=1.0:return null
	return value
