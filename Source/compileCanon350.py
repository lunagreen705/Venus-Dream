"""Rebuild the author-only tables from the four original Word manuscripts.
Run with Python 3.10+ after revising the page/row mappings for any new edition.
"""
import hashlib
import json
import re
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

source = Path(__file__).resolve().parent
canon = source.parent / "Canon"
docs, hashes = {}, {}
for key, suffix in (("上", "-v9"), ("中", "-v6"), ("下", "-v6"), ("四", "核對")):
    path, = canon.glob(f"維納斯之夢_{key}*{suffix}.docx")
    hashes[path.name] = hashlib.sha256(path.read_bytes()).hexdigest()
    with ZipFile(path) as book:
        body = ET.fromstring(book.read("word/document.xml"))
    docs[key] = ["".join(t.text or "" for t in p.findall(".//{*}t")).strip() for p in body.findall(".//{*}p")]

def rows(key, start, count, width):
    a = docs[key]
    result = [a[i:i+width] for i in range(start, start + count*width, width)]
    if any(len(r) != width or not all(r) for r in result):
        raise ValueError(f"請檢查{key}冊段落 {start}")
    return result

upper, middle, lower = (docs[k] for k in "上中下")
tables = {
    "hashes": hashes,
    "layers": [[docs["四"][i+1], *docs["四"][j:j+3]] for i,j in [(8,12),(15,19),(22,27),(30,34)]],
    "powers": rows("上",919,5,3),
    "orders": rows("上",1048,18,3),
    "seals": rows("上",1653,5,4),
    "armies": rows("上",2045,12,4),
    "hero": rows("中",183,3,2),
    "memory": rows("中",194,3,3),
    "witness": rows("中",61,6,3),
    "venus": [[middle[88],middle[89]],[middle[90],middle[91]]],
    "villains": rows("中",980,6,3),
    "cast": rows("中",1002,7,2),
    "flags": rows("下",1666,7,3),
    "seasons": rows("下",1798,4,4),
    "living": rows("下",1818,4,3),
    "trial": rows("下",1840,4,4),
    "march": rows("下",1860,3,3),
    "status": rows("下",1875,8,3),
    "consent": lower[1954],
    "fronts": rows("中",1090,5,3),
    "seeds": rows("下",1961,5,3),
}
bosses = rows("下",1904,5,4)+rows("下",1933,4,4)
tables["bosses"] = []
for i,(title,values,tactics,rewards) in enumerate(bosses):
    hp,*parts = map(int, re.findall(r"\d+",values.split("（")[0]))
    if not parts: raise ValueError(title)
    tables["bosses"].append(dict(name=title,part=2 if i<3 else 3 if i<5 else 4,hp=hp,poise=parts,tactics=tactics,rewards=rewards))
keys = ["mortal","sacrifice","mutual_fall","pure_love","godslayer","salvation","possession","fanaticism","power","desecration"]
tags = [None]*3+["mortal_venus_post_weir","godless_first_spring","throne_battle_within"]+["dominion_backlash"]*4
tables["endings"] = []
for i,(row,companions) in enumerate(zip(rows("上",1379,10,4),rows("中",1025,10,6))):
    if not row[0].startswith(str(i+1)+".") or not companions[0].startswith(str(i+1)+"."):
        raise ValueError(row[0])
    tables["endings"].append(dict(id=keys[i],name=row[0],rule=row[3],tag=tags[i],companions=dict(zip(["ELN","PHL","VER","LUC","LOI"],companions[1:]))))
if "五" not in upper[1648] or "HP" not in lower[1905] or "ANT_06" not in middle[995] or "venus_consent" not in tables["consent"]:
    raise ValueError("正式文件段落已改變，請重新對照欄位。")
(source.parent/"Content"/"author"/"canon.json").write_text(json.dumps(tables,ensure_ascii=False,indent=2)+"\n",encoding="utf-8",newline="\n")
