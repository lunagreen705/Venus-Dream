#!/usr/bin/env python3
"""New default-only player resource gate. Stdlib only; no playback, asset
creation, source-copying or delivery. Exact original raw bytes, bounded SVG,
PCM+metadata; actual native decoder proof is separately required in stage.
The private provenance review is structure-only, opaque payload not decoded.
"""
import argparse,base64,collections,hashlib,io,json,pathlib,re,struct,sys,wave,xml.etree.ElementTree as ET
from zlib import crc32
HEX=re.compile(r"^[a-f0-9]{64}$")
SHA1=re.compile(r"^[a-f0-9]{40}$")
G3_IDS={"bg_market","bg_temple","bg_trial","bg_village","bg_weir","bg_z2_port","p061","p065","p067","p067wax","p076","p077","p082","p085","p087","p089","p097","p108","p111","p112","p113","p142","p143","p144","p149","p153"}
CHAPTER_IDS={"atlas","bg_forest","bg_gate","bg_home","bg_market","bg_temple","bg_yard","lily","sprites"}
AUDIO_IDS={"a_horizon","fx_air","fx_back","fx_book","fx_paper","fx_river","fx_room","fx_street","fx_tap","fx_touch1","fx_touch2","fx_walk","fx_yard"}
BEDS={"fx_air","fx_book","fx_river","fx_room","fx_street","fx_yard"}
EMBED_IDS={f"{k}:{i}" for k in ("hide","page","wood") for i in (0,1)}
FLAGS=("formalReleaseApproved","externalShareAllowed","nativeExportApproved")
CHAIN={"sourceGameSha256":"App/game.html","sourceSnapshotSha256":"App/venus.json","sourceMediaManifestSha256":"Content/presentation/media-manifest.json","sourceInputPinsSha256":"Source/releaseDataPins.json"}
SVG_NS="http://www.w3.org/2000/svg"
SVG_TAGS=set("circle defs ellipse g linearGradient path pattern radialGradient rect stop svg".split())
SVG_ATTRS=set("aria-hidden aria-label class cx cy d data-prop fill height id offset opacity patternUnits preserveAspectRatio r rx ry stop-color stop-opacity stroke stroke-linejoin stroke-width style transform viewBox width x x2 y y2".split())
SAFE_STYLE="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"
class Refusal(Exception):pass
def need(v,msg):
    if not v:raise Refusal(msg)
def equal(a,b,msg):need(a==b,msg)
def sha(b):return hashlib.sha256(b).hexdigest()
def gitblob(b):return hashlib.sha1(b"blob "+str(len(b)).encode()+b"\0"+b).hexdigest()
def canonical(o):return json.dumps(o,sort_keys=True,ensure_ascii=False,separators=(",",":")).encode()
def obj(pairs):
    out={}
    for k,v in pairs:
        need(k not in out,"duplicate JSON key")
        out[k]=v
    return out
def parse(b):
    try:return json.loads(b,object_pairs_hook=obj,parse_constant=lambda _:(_ for _ in ()).throw(Refusal("non-finite JSON value")))
    except (UnicodeDecodeError,json.JSONDecodeError):raise Refusal("invalid JSON")
def root(p):
    p=pathlib.Path(p).resolve(strict=True);need(p.is_dir(),"input directory missing");return p
def read(p,limit=128*1024*1024):
    p=pathlib.Path(p);need(not p.is_symlink() and p.is_file() and p.resolve(strict=True)==p.absolute(),"nonregular or symlinked input")
    need(0<p.stat().st_size<=limit,"invalid input byte size")
    return p.read_bytes()
def read_rel(base,rel,limit=128*1024*1024):
    need(isinstance(rel,str) and all(re.fullmatch(r"[A-Za-z0-9_.-]+",x) and x not in (".","..") for x in rel.split("/")),"unsafe allowlist path")
    p=base.joinpath(*rel.split("/"));need(p.is_relative_to(base),"out-of-root path")
    return read(p,limit)
def digest(s):need(isinstance(s,str) and HEX.fullmatch(s),"invalid SHA-256 pin");return s
def pinned(path,h):
    b=read(pathlib.Path(path).absolute(),8*1024*1024);equal(sha(b),digest(h),"independent proof/descriptor pin mismatch")
    q=parse(b);need(isinstance(q,dict),"expected object");return q
def flags(x):
    equal(x.get("schemaVersion"),1,"unexpected legacy probe schema")
    equal(x.get("classification"),"internal-candidate-only","not private candidate proof")
    for f in FLAGS:equal(x.get(f),False,"release flag must be explicitly false")
def check_svg(b,row):
    need(len(b)<=512*1024 and not any(x in b.lower() for x in (b"<!",b"<?",b"\x00",b"javascript:",b"data:","<!--".encode())),"portable SVG contains prohibited declarations or content")
    equal(sha(b),row["portableSha256"],"portable SVG raw SHA differs")
    try:svg=ET.fromstring(b)
    except ET.ParseError:raise Refusal("invalid portable SVG XML")
    equal(svg.tag,f"{{{SVG_NS}}}svg","unsupported SVG root/namespace")
    equal(svg.get("width"),str(row["width"]),"portable SVG width differs")
    equal(svg.get("height"),str(row["height"]),"portable SVG height differs")
    try:vb=[float(z) for z in svg.get("viewBox","").split()]
    except ValueError:raise Refusal("invalid SVG viewBox")
    equal(vb,row["viewBox"],"portable SVG viewBox differs")
    equal(svg.get("preserveAspectRatio"),row["preserveAspectRatio"],"portable SVG scaling differs")
    need(0<int(row["width"])<=4096 and 0<int(row["height"])<=4096 and int(row["width"])*int(row["height"])<=16_000_000,"portable SVG raster size")
    need(row["role"] in ("source-prop","hearth"),"unreviewed vector role")
    ids=set();refs=set();count=0
    def walk(n,depth):
        nonlocal count
        count+=1;need(depth<=32 and count<=2048,"portable SVG structure limit")
        need(n.tag.startswith("{"+SVG_NS+"}") and n.tag.split("}")[-1] in SVG_TAGS,"unreviewed SVG element")
        need(not (n.text or "").strip() and not (n.tail or "").strip(),"portable SVG unexpected free text")
        for k,value in n.attrib.items():
            need(k in SVG_ATTRS and not re.search(r"(?i)\b(?:https?|file|javascript|data|ftp):|[\x00-\x08\x0b\x0c\x0e-\x1f]",value),"unreviewed SVG attribute or external resource")
            if k=="id":
                need(re.fullmatch(r"[A-Za-z_][A-Za-z0-9_.:-]*",value) and value not in ids,"unsafe or duplicate SVG fragment id")
                ids.add(value)
            if k=="style":equal(value,SAFE_STYLE,"unreviewed SVG CSS")
            if re.search(r"(?i)url\s*\(",value):
                m=re.fullmatch(r"url\(\s*#([A-Za-z_][A-Za-z0-9_.:-]*)\s*\)",value)
                need(m is not None and k in ("fill","stroke"),"non-local original SVG resource")
                refs.add(m.group(1))
        for child in n:walk(child,depth+1)
    walk(svg,0);need(refs<=ids,"dangling portable SVG local fragment")
def check_wav(b,sign):
    need(b[:4]==b"RIFF" and b[8:12]==b"WAVE" and int.from_bytes(b[4:8],"little")+8==len(b),"invalid WAV RIFF identity")
    i=12;tags=[]
    while i<len(b):
        need(i+8<=len(b),"truncated WAV chunk")
        typ=b[i:i+4];n=int.from_bytes(b[i+4:i+8],"little");tags.append(typ);i+=8+n+(n&1)
        need(i<=len(b),"out-of-bounds WAV chunk")
    equal(tags,[b"fmt ",b"data"],"unreviewed original WAV metadata/chunks")
    with wave.open(io.BytesIO(b),"rb") as w:
        equal((w.getnchannels(),w.getsampwidth(),w.getframerate(),w.getnframes(),w.getcomptype()),(1,2,int(sign["sampleRate"]),int(sign["samples"]),"NONE"),"independent original WAV format differs")
        pcm=w.readframes(w.getnframes())
        equal(len(pcm),2*int(sign["samples"]),"independent WAV sample length differs");equal(sha(pcm),sign["pcmSha256"],"independent original WAV PCM differs")
def syncsafe(b):
    need(len(b)==4 and all(x<128 for x in b),"unknown ID3 size")
    return sum(x<<(7*(3-i)) for i,x in enumerate(b))
def check_mp3_metadata(b):
    # This actual frozen original has one narrow encoder-only ID3v2.4
    # field. Keep exact source bytes; don't silently strip any provenance.
    need(b[:6]==b"ID3\x04\x00\x00" and b[-128:-125]!=b"TAG","unreviewed original MP3 metadata shape")
    n=syncsafe(b[6:10]);need(n==34 and len(b)>10+n,"unreviewed original ID3 header length")
    end=10+n;i=10;frames=[]
    while i+10<=end and b[i:i+4]!=b"\0"*4:
        fl=b[i:i+4];sz=syncsafe(b[i+4:i+8]);need(b[i+8:i+10]==b"\0\0" and i+10+sz<=end,"unreviewed ID3 frame control")
        frames.append((fl,sz));i+=10+sz
    equal(frames,[(b"TSSE",14)],"unreviewed original MP3 metadata fields")
    need(all(x==0 for x in b[i:end]) and b[end]==255,"unknown ID3 padding/stream boundary")
    return {"kind":"ID3v2.4-encoder-only","tagBytes":n,"frames":["TSSE"],"id3v1":False}
def record_check(row,rec,original,kind,source_path):
    need(rec and original and rec.get("usage")==original.get("usage")=="runtime-existing" and rec.get("privatePlayerEligible")==original.get("privatePlayerEligible")==True,"unapproved original media")
    equal(rec.get("formalApproval"),"not-recorded","unreviewed release status")
    equal(rec.get("rightsStatus"),"needs-review","unreviewed rights state")
    equal(row.get("sourcePath"),source_path,"source path differs")
    equal(rec.get("path"),source_path,"sanitized manifest source path differs")
    for k in ("id","kind","bytes","sha256","gitBlobSha1","usage"):
        equal(row.get(k),rec.get(k),"descriptor sanitized source identity differs "+k)
        equal(original.get(k),rec.get(k),"original manifest identity differs "+k)
    equal(row["kind"],kind,"unknown original media kind")
    digest(row["sha256"]);need(SHA1.fullmatch(row["gitBlobSha1"]),"invalid original git blob hash")

PHASE="g3-default-static-audio-v2"
EXTRA_PNG_PINS={"p031":"98f4eab77ca59696723f7765c21dfd9ed4f84b7052e8d03ee7f58d4a3c1e0c95","p032":"475345c6a038127287357d06d25480efe71d6475f2520a1b4941e7dd642f753c","p125":"4b23d66efea684cbc04e3afaa67d0d3bd3d4e6563032de4bc55be355ee6abbdb","p068":"8f16babafe9db28bf5aa324387e53771b0fe33033ba89cc14fb1a47434fa8854","p052":"023dcec3aaf8b452973de53957afa777ae129ba791250f68963449a188286f27"}
NEW_VECTOR_ID="svg_b77e0f6f7483dd48135b2938bf76ded72e72ec0d715a35dff6fcd8c0ff343cef"
NEW_VECTOR_PORTABLE_SHA="b7c6f6e8c400ae0587e44ebd56371375e25d2e2fc808a83b6f5f167551b9b83a"
APPROVED_VECTOR_IDS=set(['svg_5b3eb3b46cbe366cd7709be81c23ebf7c428372843badd7505214f696392bc45', 'svg_753b4c7a84921788a3836429671103af06e93f9f48265d5459040a395282bb4d', 'svg_86fd6c5727ac116a3fa118ef6319e320da0c6870db0b4fe79c5e0590575ec9f4', 'svg_8b5390923d91a38e8e82dbfb7e85ac5aa5d22bb882d68e6e8e2d50e955423d46', 'svg_8d9089f1f993fce0205eb113b9c432efd8d97fe5fe34bcea84231cddc6baf922', 'svg_9ff53cbb43fedd38d9520356ff52da00e598622f8f8ff6159f841bfad9173587', 'svg_a2e74d5f9a874107143d08cdbe5d5ef5bc10af0ed6b9e2ac85380581177f799b', 'svg_b0b5a2ecae407df79270289eae391f321db4d7ddbc2ddda2268c447e4c876f59', 'svg_b5eca94f1f3fedefc6439f3aaa96183883c9c274b4e0f64c1640411aa634b020', 'svg_b86b8849bac2fd173cd5f877b6eb31a9d4f33d45a1ed7f211e1d7ecf6e44bd1c'])|{NEW_VECTOR_ID}
APPROVED_PNG_IDS=G3_IDS|CHAPTER_IDS|set(EXTRA_PNG_PINS)
RASTER_DRAW_SHA="043fd3956c71c96b04669ec5a5386f2fc4d9d70101cf885194ab728038541dd5"
RASTER_ID="original-procedural-drill-"+RASTER_DRAW_SHA
RASTER_SHA="a44b04a35ce987d5b65d4252830e816153b1bbfd4b28cd3d8e46a2783cd810c9"
RASTER_RGBA_SHA="90479da8dff0665b1442d16b12a6475dc1801e7f37ec6c77977dbefbd1063ca8"
PROVENANCE={
 "atlas":"307a1156a7f435a683e05afa711d5c7cbaf4a760b180c1c106f32b944c5957f4",
 "lily":"67c1cfb2cc5902caac83f1a066f487545a9adbfe1f71309f8584a43bd21df076",
 "sprites":"31e4d366fd0bee1bf083bfd9ec89a4f273d58f1533f58215119d3f58feb2b270"
}
REVIEW={"audience":"owner-private-only","ownerPrivateOriginalBytesAuthorized":True,"preserveExactOriginalBytes":True,
        "structuralJumbfReviewOnly":True,"opaquePayloadExamined":False,
        "formalOrPublicMediaPrivacyReviewApproved":False,"claimNoEmbeddedMetadata":False,
        "chunkSha256ByAsset":PROVENANCE}

def structure_jumbf(b):
    counts=collections.Counter();opaque=0
    def walk(start,end,depth):
        nonlocal opaque
        need(depth<=24,"JUMBF structure depth")
        p=start
        while p<end:
            need(p+8<=end,"short JUMBF box")
            n=int.from_bytes(b[p:p+4],"big");tag=b[p+4:p+8];h=8
            if n==1:
                need(p+16<=end,"short extended JUMBF box")
                n=int.from_bytes(b[p+8:p+16],"big");h=16
            if n==0:n=end-p
            need(n>=h and p+n<=end and tag in (b"jumb",b"jumd",b"cbor",b"bfdb",b"bidb"),"unexpected original provenance box")
            counts[tag.decode("ascii")]+=1
            if tag==b"jumb":walk(p+h,p+n,depth+1)
            else:opaque+=n-h # no claims, labels, CBOR, personal text decoded
            p+=n
        equal(p,end,"JUMBF structure closure")
    walk(0,len(b),0)
    equal(dict(counts),{"jumb":8,"jumd":8,"cbor":4,"bfdb":1,"bidb":1},"original provenance structure differs")
    return {"boxCounts":dict(sorted(counts.items())),"opaquePayloadBytesNotExamined":opaque,"chunkSha256":sha(b)}

def check_png_raw(b,row):
    need(b[:8]==b"\x89PNG\r\n\x1a\n","not original PNG")
    p=8;tags=[];provenance=None
    while p<len(b):
        need(p+12<=len(b),"truncated PNG")
        n=int.from_bytes(b[p:p+4],"big");tag=b[p+4:p+8];end=p+12+n
        need(end<=len(b),"PNG bounds")
        need(crc32(b[p+4:p+8+n])&0xffffffff==int.from_bytes(b[p+8+n:end],"big"),"PNG CRC")
        tags.append(tag);data=b[p+8:p+8+n]
        allowed=(b"IHDR",b"sBIT",b"sRGB",b"IDAT",b"IEND") if row["id"]==RASTER_ID else (b"IHDR",b"PLTE",b"tRNS",b"IDAT",b"IEND",b"caBX")
        need(tag in allowed,"unreviewed original/derived PNG metadata/chunk")
        if tag==b"IHDR":
            need(n==13,"invalid PNG header")
            equal([int.from_bytes(data[:4],"big"),int.from_bytes(data[4:8],"big")],[row["width"],row["height"]],"raw PNG dimensions differ")
        if tag==b"caBX":
            need(provenance is None and row["id"] in PROVENANCE,"unreviewed/duplicate provenance chunk")
            equal(sha(data),PROVENANCE[row["id"]],"private original provenance chunk changed")
            provenance={"bytes":len(data),**structure_jumbf(data)}
        p=end
    need(p==len(b) and tags[0]==b"IHDR" and tags[-1]==b"IEND" and tags.count(b"IHDR")==tags.count(b"IEND")==1,"PNG closure")
    need(0<int(row["width"])<=8192 and 0<int(row["height"])<=8192 and int(row["width"])*int(row["height"])<=100_000_000,"PNG dimensions bounds")
    if row["id"] in PROVENANCE:need(provenance is not None,"reviewed original missing provenance; no stripping")
    return provenance

def desc_read(f,h):
    d=pinned(f,h);equal(d["schemaVersion"],2,"new raw descriptor schemaVersion2 required");equal(d["classification"],"internal-candidate-only","new raw descriptor private scope")
    for flag in FLAGS:equal(d[flag],False,"descriptor release flag false")
    equal(d["scope"],PHASE,"new raw descriptor scope")
    equal(d["sourceScopeOracleSha256"],"3be23af4e10a5ae7ca49fca49240bcef99f1f688bc203f04ba707b374d80923c","actual canonical ordinary31+save source media oracle")
    equal(d["sourceScopeOracleInputPinsSha256"],"4cd5260182f5e6f9b300dec3daabae631df6011bfe33789c2a9523c12fc73f4a","actual canonical source media oracle input pins")
    equal((d["sourceScopeCases"],d["legacyDrillCases"],d["legacyDrillUniqueStates"]),(32,18,90),"actual ordinary and legacy source contexts")
    equal(d["legacyDrillOracleSha256"],"6d52387411bd495e94ff8528e39231768692f87193e1b78a95a6216354e68ec6","actual legacy original drill source oracle")
    return d
def validate(repo,projection,vector_root,descriptor_paths,descriptor_pins,chain,review):
    equal(review,REVIEW,"exact private owner-only original-byte provenance review record required")
    repo=root(repo);pr=root(projection);vr=root(vector_root)
    g=desc_read(descriptor_paths["journeyDescriptor"],descriptor_pins["journeyDescriptor"])
    c=desc_read(descriptor_paths["chapterDescriptor"],descriptor_pins["chapterDescriptor"])
    a=desc_read(descriptor_paths["audioDescriptor"],descriptor_pins["audioDescriptor"])
    equal(g["format"],"venus-g3-private-projected-media-bundle","journey descriptor format")
    equal(c["format"],"venus-private-projected-chapter-stage","chapter descriptor format")
    equal(a["format"],"venus-private-projected-original-audio","audio descriptor format")
    equal(a.get("filmPlaybackImplemented"),False,"film excluded")
    equal(a.get("userOriginalMaterialOnly"),True,"only authorized original input media")
    for k,v in CHAIN.items():equal(sha(read_rel(repo,v)),chain[k],"source chain differs")
    player_bytes=read_rel(pr,"venus-player.json",8*1024*1024);media_bytes=read_rel(pr,"player-media-manifest.json",8*1024*1024);side_bytes=read_rel(pr,"projection-manifest.json",8*1024*1024)
    for k,b in [("projectedSnapshotSha256",player_bytes),("projectedMediaManifestSha256",media_bytes),("projectionManifestSha256",side_bytes)]:equal(sha(b),chain[k],"exact sanitized data bytes differ")
    for d in [g,c,a]:
        for k,v in chain.items():equal(d[k],v,"current descriptor source/player chain differs "+k)
    player=parse(player_bytes);manifest=parse(media_bytes);side=parse(side_bytes)
    need("author" not in player and not any("editor" in r for r in player["content"]["scenes"]),"raw author source in player")
    equal(player["presentation"]["mediaManifest"],manifest,"player manifest bytes/data mismatch")
    flags(player["presentation"]["playerProjection"])
    for k,v in chain.items():
        if k!="projectionManifestSha256":equal(side[k],v,"projection sidecar chain")
    equal(side.get("dataOnly"),True,"only clean data exporter")
    equal(side.get("allRuntimeAssetsVerified"),True,"all source media must be verified by projector")
    equal(player["presentation"]["playerProjection"]["projectionRevision"],"road-variant3-v1","only current verified minimal label projection supported")
    original=parse(read_rel(repo,CHAIN["sourceMediaManifestSha256"]))
    old={r["id"]:r for r in original["assets"]};new={r["id"]:r for r in manifest["assets"]}
    equal(len(new),117,"current exact clean runtime manifest")
    need(not any(x.get("usage")=="author-reference" for x in new.values()),"author media metadata prohibited")
    journey_ids={x["id"] for x in g["assets"]};chapter_ids=set(c["assets"])
    need(G3_IDS<=journey_ids<=APPROVED_PNG_IDS and CHAPTER_IDS<=chapter_ids<=APPROVED_PNG_IDS,"new current descriptors must preserve old originals and only approved exact additional originals")
    equal(journey_ids|chapter_ids,APPROVED_PNG_IDS,"exact new reviewed raw PNG union")
    equal(set(a["assets"]),AUDIO_IDS,"reviewed next original raw audio IDs")
    equal(set(a["embedded"]),EMBED_IDS,"reviewed embedded original choice IDs")
    equal(set(c["vectors"]),APPROVED_VECTOR_IDS,"exact old10 + approved source-proven Elin vector")
    files={};case=set();png_provenance={};mp3meta={}
    def add(row,origin,source_rel,b):
        pkg=row["packagePath"];h=sha(b);fp={"bytes":len(b),"sha256":h,"origin":origin,"sourceRel":source_rel,"row":row}
        if pkg in files:
            equal(files[pkg],fp,"same PNG path now has conflicting source/signature")
            return
        need(pkg.casefold() not in case,"media casefold collision")
        case.add(pkg.casefold());files[pkg]=fp
    for row in list(g["assets"])+list(c["assets"].values()):
        id=row["id"];p="Assets/Art/"+id+".png";pkg="data/media/"+id+".png.bin"
        equal(row["packagePath"],pkg,"unreviewed PNG path")
        record_check(row,new.get(id),old.get(id),row["kind"],p)
        raw=read_rel(repo,p,32*1024*1024)
        equal((len(raw),sha(raw),gitblob(raw)),(row["bytes"],row["sha256"],row["gitBlobSha1"]),"original PNG bytes")
        if id in EXTRA_PNG_PINS:equal(row["sha256"],EXTRA_PNG_PINS[id],"exact newly approved existing original PNG")
        digest(row["rgbaSha256"])
        meta=check_png_raw(raw,row)
        if meta:png_provenance[id]=meta
        add(row,"repo",p,raw)
    for id,row in c["vectors"].items():
        equal(id,"svg_"+row["sourceMarkupSha256"],"source-derived vector ID")
        equal(row["id"],id,"source vector identity")
        digest(row["sourceMarkupSha256"]);digest(row["rgbaSha256"]);digest(row["portableSha256"])
        pkg="data/chapter-vectors/"+id+".svg.bin";equal(row["packagePath"],pkg,"portable original vector path")
        raw=read_rel(vr,pkg,512*1024);check_svg(raw,row)
        if id==NEW_VECTOR_ID:equal(row["portableSha256"],NEW_VECTOR_PORTABLE_SHA,"exact newly approved source-derived Elin SVG bytes")
        add(row,"vectors",pkg,raw)
    for id,row in a["assets"].items():
        ext="mp3" if id=="a_horizon" else "wav";kind="bgm" if id=="a_horizon" else "ambience" if id in BEDS else "foley"
        p="Assets/Audio/"+id+"."+ext;pkg="data/audio/"+id+"."+ext+".bin"
        equal(row["packagePath"],pkg,"unapproved original audio raw path")
        record_check(row,new.get(id),old.get(id),kind,p)
        raw=read_rel(repo,p,8*1024*1024);sig=row["signature"]
        equal((len(raw),sha(raw),gitblob(raw)),(row["bytes"],row["sha256"],row["gitBlobSha1"]),"original audio bytes")
        equal(sig["sourceSha256"],row["sha256"],"audio source native signature mismatch")
        if ext=="mp3":
            equal((sig["kind"],sig["loop"]),("mp3",True),"original MP3 cue identity")
            need(31.9<sig["seconds"]<32.2,"original MP3 duration");mp3meta[id]=check_mp3_metadata(raw)
        else:
            equal((sig["kind"],sig["channels"],sig["sampleRate"],sig["loop"]),("pcm16",1,12000 if id in BEDS else 24000,id in BEDS),"original WAV source cue mode")
            digest(sig["pcmSha256"]);check_wav(raw,sig)
        add(row,"repo",p,raw)
    choices=player["presentation"]["choices"];cue=player["project"]["media"]["cues"]
    source_player=parse(read_rel(repo,CHAIN["sourceSnapshotSha256"],8*1024*1024))
    equal(choices,source_player["presentation"]["choices"],"original embedded bank changed in clean projection")
    equal(cue,source_player["project"]["media"]["cues"],"original source cue map changed in clean projection")
    equal(sha(canonical(choices)),a["sourceEmbeddedChoiceBankSha256"],"original choice bank canonical hash")
    equal(sha(canonical(cue)),a["sourceCueMapSha256"],"original cue map canonical hash")
    equal(set(choices),{"page","wood","hide"},"old actual original six choice streams")
    for id,sig in a["embedded"].items():
        voice,i=id.split(":")
        need(isinstance(choices[voice],list) and len(choices[voice])==2,"choice PCM bank count")
        try:b=base64.b64decode(choices[voice][int(i)],validate=True)
        except Exception:raise Refusal("invalid source choice PCM encoding")
        equal((len(b),sha(b)),(6480,sig["pcmSha256"]),"embedded original choice PCM changed")
        equal((sig["kind"],sig["sampleRate"],sig["channels"],sig["samples"],sig["loop"]),("original-embedded-pcm16",24000,1,3240,False),"original embedded PCM cue identity")
    # Exact chapter state evidence membership. Some source no-stage rows
    # are map/unported by design, and must never invent an eligible image.
    equal(len(c["g1StateBindings"]),6567,"all original G1 prefix state bindings")
    equal(len(c["chapter1Frames"]),293,"all exact expanded actual source G2 and legacy drill states required")
    equal(set(c["sourceAudioContexts"]),set(c["chapter1Frames"]),"chapter actual source audio contexts cover exact states")
    equal(len(g["frames"]),1153,"all exact expanded actual source G3 states required")
    equal(set(g["sourceAudioContexts"]),set(g["frames"]),"journey actual source audio contexts cover exact states")
    need(set(c["g1StateBindings"].values())<=set(c["g1Styles"]),"unlisted G1 source style")
    equal(set(c["sourceRasters"]),{RASTER_ID},"exact one approved source-derived legacy Canvas raster")
    raster=c["sourceRasters"][RASTER_ID];pkg="data/chapter-rasters/"+RASTER_ID+".png.bin"
    expected={"id":RASTER_ID,"kind":"source-derived-raster","sourceDerivedOnly":True,"privateCandidateEligible":True,"formalReleaseApproved":False,"externalShareAllowed":False,"sourceDrawFunctionSha256":RASTER_DRAW_SHA,"sha256":RASTER_SHA,"rgbaSha256":RASTER_RGBA_SHA,"width":40,"height":64,"bytes":748,"packagePath":pkg,"sourceDerivation":"actual original JS drawSprite(trialSprite) Canvas2D source; two exact rerenders"}
    equal(raster,expected,"exact approved original source-derived raster provenance")
    raw=read_rel(vr,pkg,64*1024);equal((len(raw),sha(raw)),(748,RASTER_SHA),"exact approved portable source-derived PNG bytes")
    equal(check_png_raw(raw,raster),None,"derived raster must not add provenance chunks")
    add(raster,"vectors",pkg,raw)
    raster_refs=0
    for r in list(c["g1Styles"].values())+list(c["chapter1Frames"].values()):
        if not r["sourceStagePresent"]:need(not r["background"] and not r["portraits"] and not r["vectors"],"source no-stage must not invent art")
        if r["background"]:need(r["background"]["id"] in chapter_ids,"unknown original chapter background")
        for x in r["portraits"]:
            if x["id"]==RASTER_ID:
                equal((x.get("sourceId"),x.get("cell"),x.get("grid")),("drill",[0,0],[1,1]),"source-derived actual original warrior drill raster binding")
                raster_refs+=1
            else:need(x["id"] in chapter_ids,"unknown original chapter portrait")
        for x in r["vectors"]:
            need(x["portable"]==True and x["id"] in c["vectors"],"unknown source portable vector")
            for k in ("sourceMarkupSha256","portableSha256","role","viewBox"):equal(x[k],c["vectors"][x["id"]][k],"source chapter vector binding")
    for k,v in g["frames"].items():
        digest(k);equal(v["stateSha256"],k,"journey actual state bind")
        for field in ("backgroundId","portraitId"):need(v[field]=="" or v[field] in journey_ids,"unknown original journey image")
        if v["hearingBoard"]:equal(v["backgroundId"],"","hearing board source no background")
    need(raster_refs>=15,"legacy source drill Canvas2D raster actual state mapping incomplete")
    equal(set(png_provenance),set(PROVENANCE),"private structural provenance review exact closure")
    equal(len(files),63,"exact currently reviewed raw media union 63; no unapproved new IDs")
    return {"format":"venus-next-default-raw-inventory-v2","schemaVersion":2,"phase":PHASE,"files":files,"rawCount":63,"rawTotalBytes":sum(x["bytes"] for x in files.values()),"embeddedOriginalPcm":6,"pngProvenanceStructuralReview":png_provenance,"originalMp3Metadata":mp3meta,"review":REVIEW,"filmPlaybackImplemented":False,"actualNativeDecodeVerified":False,"deliveryApproved":False}

def main():
    p=argparse.ArgumentParser();p.add_argument("--request",required=True);p.add_argument("--out",required=True);o=p.parse_args()
    try:
        q=parse(read(pathlib.Path(o.request).absolute(),1024*1024))
        equal(q["format"],"venus-next-default-raw-inventory-request-v2","raw inventory QA request version")
        equal(q["mode"],"development-raw-audit-only","no packaging/export/delivery in raw validator")
        v=validate(q["repo"],q["projection"],q["vectorRoot"],q["descriptorPaths"],q["descriptorPins"],q["chain"],q["provenanceReview"])
        # Rehearsal/current stage driver controls fresh temp path; only hashes
        # and exact relative source paths (no source bytes or PCM) are written.
        out=pathlib.Path(o.out).resolve()
        with out.open("xb") as f:f.write(canonical(v)+b"\n")
        print("PASS next-default raw original resource inventory 63 exact files + 6 embedded; private structural caBX review only; no native/UI/export claim")
    except (Refusal,KeyError,TypeError,OSError,ValueError,wave.Error,ET.ParseError) as e:
        print("FAIL next-default raw gate: "+(str(e) if isinstance(e,Refusal) else type(e).__name__))
        raise SystemExit(1)
if __name__=="__main__":main()
