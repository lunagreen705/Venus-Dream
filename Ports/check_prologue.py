"""Compare the original runtime and Python reader from fire337 to the guild."""
import json
from pathlib import Path
import subprocess

from venus_reader import load_book, options, prologue_step, start

ROOT = Path(__file__).resolve().parents[1]

REFERENCE = """
const {loadApp}=require('./test335.cjs');
(async()=>{
 const g=await loadApp('game','vStart,getScene,choose');
 const routes=[];
 function branch(s,keys){
  const {node,flags,hidden,trait}=s;
  if(node==='guild'){routes.push([keys,node,flags,hidden,trait]);return}
  if(keys.length>=12)throw Error('Unexpected prologue loop');
  const choices=g.getScene(s).choices;
  if(!choices.length)throw Error('Dead end '+node);
  for(const c of choices)branch(g.choose(s,c,()=>0.65),[...keys,c.choiceId])
 }
 branch(g.vStart(),[]);
 process.stdout.write(JSON.stringify(routes))
})()
"""


def main():
    rows = json.loads(subprocess.check_output(["node", "-e", REFERENCE], cwd=ROOT / "Source"))
    with (ROOT / "App/venus.json").open("rb") as stream:
        book, index = load_book(stream)
    paths = set()
    for keys, *reference in rows:
        paths.add(tuple(keys))
        state = start(book)
        for key in keys:
            row = index[state["node"]]
            choices = {c["choiceId"]: c for c in options(row, state)}
            prologue_step(book, state, choices[key])
        result = [state[k] for k in ("node", "flags", "hidden", "trait")]
        if result != reference:
            raise AssertionError((keys, result, reference))
    if len(paths) != len(rows) or not rows:
        raise AssertionError("Missing or duplicate routes")
    print(f"PASS {len(rows)} prologue paths agree on node, flags, hidden values and traits")


if __name__ == "__main__":
    main()
