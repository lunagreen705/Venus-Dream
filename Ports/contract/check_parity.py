"""Validate a generated prologue fixture and replay every prefix with the portable reader.

No third-party packages or player saves are required. This is a Python/JS contract
check, not Godot validation. --repo points to the matching built checkout.
"""
import argparse
import hashlib
import importlib.util
import json
import re
import sys
from copy import deepcopy
from pathlib import Path

sys.dont_write_bytecode = True
IDENT = re.compile(r"^[A-Za-z0-9_.:/-]+$")
MAPS = ("flags", "hidden", "trait", "attr", "relation")
NUMBERS = ("version", "rulesVersion", "gold", "hp", "maxhp", "sp", "maxsp", "actions", "day", "slot")
STATE_KEYS = ("node", *MAPS, *NUMBERS)


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def exact(obj, names, where):
    require(type(obj) is dict and set(obj) == set(names), f"{where}: unknown/missing fields")


def valid_id(value):
    return type(value) is str and IDENT.fullmatch(value) is not None


def valid_number(value):
    return type(value) is int and abs(value) <= 9007199254740991


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def unique_fields(pairs):
    out = {}
    for key, value in pairs:
        require(key not in out, f"duplicate JSON key: {key}")
        out[key] = value
    return out


def load_fixture(file):
    with file.open("rb") as stream:
        return json.load(stream, object_pairs_hook=unique_fields)


def reader_module(root):
    spec = importlib.util.spec_from_file_location("venus_reader_parity", root / "Ports/venus_reader.py")
    require(spec is not None and spec.loader is not None, "missing portable reader")
    reader = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(reader)
    return reader


def project_state(state):
    out = {key: state[key] for key in STATE_KEYS}
    require(valid_id(out["node"]), "invalid scene ID")
    for name in MAPS:
        value = out[name]
        require(type(value) is dict and all(valid_id(k) for k in value), f"invalid {name} identifiers")
        require(all((type(v) is bool if name == "flags" else valid_number(v)) for v in value.values()),
                f"invalid {name} values")
    require(all(valid_number(out[k]) for k in NUMBERS), "invalid integer state")
    return out


def canonical(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), sort_keys=True)


def compare(fixture, root):
    exact(fixture, ("format", "schemaVersion", "source", "contract", "coverage", "rootIndex", "nodes"), "fixture")
    require(fixture["format"] == "venus-parity-prologue" and type(fixture["schemaVersion"]) is int
            and fixture["schemaVersion"] == 2, "unsupported fixture")
    source = fixture["source"]
    exact(source, ("referenceLabel", "gameVersion", "projectId", "snapshotSchemaVersion", "gameSha256",
                   "snapshotSha256", "projectSha256"), "source")
    require(valid_id(source["referenceLabel"]) and len(source["referenceLabel"]) <= 120
            and source["gameVersion"] == "3.7.5" and source["snapshotSchemaVersion"] == 1,
            "unsupported source")
    for field, rel in (("gameSha256", "App/game.html"), ("snapshotSha256", "App/venus.json"),
                       ("projectSha256", "Project/project.json")):
        require(source[field] == digest(root / rel), f"Fingerprint mismatch: {rel}")
    contract = fixture["contract"]
    require(canonical(contract) == canonical({"startNode": "fire337", "terminalNode": "guild",
                                              "rngConstant": 0.65, "maxDepthLimit": 12}), "unsupported contract")
    require(type(fixture["rootIndex"]) is int and fixture["rootIndex"] == 0, "invalid root index")
    nodes = fixture["nodes"]
    require(type(nodes) is list and nodes, "missing prefix states")
    reader = reader_module(root)
    with (root / "App/venus.json").open("rb") as stream:
        book, index = reader.load_book(stream)
    require(book["version"] == source["gameVersion"] and book["project"]["id"] == source["projectId"],
            "snapshot project/version mismatch")

    seen, scenes, choices = set(), set(), set()
    paths, max_depth, rng_calls = 0, 0, 0

    def replay(i, state, depth, route):
        nonlocal paths, max_depth, rng_calls
        require(type(i) is int and 0 <= i < len(nodes) and i not in seen, f"invalid/repeated node {i}")
        seen.add(i)
        require(depth <= contract["maxDepthLimit"], f"depth exceeded: {route}")
        max_depth = max(max_depth, depth)
        row = nodes[i]
        exact(row, ("index", "state", "view", "edges"), f"node {i}")
        require(type(row["index"]) is int and row["index"] == i, f"incorrect node index {i}")
        expected = row["state"]
        exact(expected, STATE_KEYS, f"node {i} state")
        project_state(expected)
        require(canonical(project_state(state)) == canonical(expected), f"state mismatch at {route}")
        name = expected["node"]
        scenes.add(name)
        source_scene = index[name]
        # The current JS tell336 presentation adds these two existing source
        # strings. The fixture carries hashes only, never their raw prose.
        view = {k: reader.resolve(source_scene[k], state) for k in ("title", "speaker", "text", "cast")}
        additions = book["content"]["dialogue"]["tell336"]
        if name == "past1":
            view["text"] = additions["past1"] + "\n\n" + view["text"]
        elif name == "wake":
            view["text"] += "\n" + additions["wake"]
        def text_hash(value):
            require(type(value) is str, "non-string display value")
            return hashlib.sha256(value.encode("utf-8")).hexdigest()
        expected_view = {"titleSha256": text_hash(view["title"]), "speakerSha256": text_hash(view["speaker"]),
                         "textSha256": text_hash(view["text"]), "actorIds": view["cast"]}
        require(canonical(row["view"]) == canonical(expected_view), f"display hash/cast mismatch at {route}")
        edges = row["edges"]
        require(type(edges) is list, f"edges wrong type at {route}")
        if name == contract["terminalNode"]:
            require(not edges, f"terminal has edges at {route}")
            paths += 1
            return
        visible = list(reader.options(index[name], state))
        observed = [option["choiceId"] for option in visible]
        expected_ids = []
        for edge in edges:
            exact(edge, ("choiceId", "to", "rngCalls", "textSha256"), f"edge at {route}")
            ident = edge["choiceId"]
            require(valid_id(ident), "invalid choice id")
            expected_ids.append(ident)
            require(type(edge["to"]) is int and edge["to"] > i, f"non-forward edge at {route}")
            require(type(edge["rngCalls"]) is int and edge["rngCalls"] == 0, "unexpected RNG")
            rng_calls += edge["rngCalls"]
        require(observed and observed == expected_ids and len(set(observed)) == len(observed),
                f"ordered visible choices mismatch at {route}")
        for edge, choice in zip(edges, visible):
            ident = edge["choiceId"]
            require(edge["textSha256"] == text_hash(choice["text"]), f"choice label hash mismatch at {route}")
            choices.add(ident)
            new_state = deepcopy(state)
            reader.prologue_step(book, new_state, choice)
            replay(edge["to"], new_state, depth + 1, (*route, ident))

    initial = reader.start(book)
    require(initial["node"] == contract["startNode"], "initial scene mismatch")
    replay(fixture["rootIndex"], initial, 0, ())
    require(len(seen) == len(nodes), "unreachable prefix nodes")
    require(paths == 4374 and rng_calls == 0, "unexpected prologue coverage")
    observed = {"nodes": len(seen), "paths": paths, "sceneIds": sorted(scenes), "choiceIds": sorted(choices),
                "maxDepth": max_depth, "rngCalls": rng_calls}
    require(canonical(fixture["coverage"]) == canonical(observed), "coverage summary mismatch")
    return observed


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, default=Path(__file__).resolve().parents[2])
    parser.add_argument("--fixture", type=Path, required=True)
    args = parser.parse_args()
    result = compare(load_fixture(args.fixture), args.repo.resolve())
    print(f"PASS parity: {result['paths']} terminal paths, {result['nodes']} prefix states, "
          f"{len(result['choiceIds'])} choice IDs; text hashes/cast, exact source fingerprints and zero RNG calls")


if __name__ == "__main__":
    main()
