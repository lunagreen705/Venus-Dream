"""Portable JSON reader. The example follows native prologue decisions only."""
import json
from copy import deepcopy
from pathlib import Path


def load_book(stream):
    """Accept a text/binary stream, including a file supplied by renpy.file."""
    book = json.load(stream)
    if book.get("format") != "venus-dream" or book.get("schemaVersion") != 1:
        raise ValueError("不支援的資料格式")
    rows = book["content"]["scenes"]
    index = {r["id"]: r for r in rows}
    if len(rows) != len(index):
        raise ValueError("重複的場景編號")
    return book, index


def lookup(value, key):
    if isinstance(value, dict):
        return value.get(key)
    if isinstance(value, (list, str)):
        if key == "length":
            return len(value)
        if isinstance(key, int) and 0 <= key < len(value):
            return value[key]
    return None


def truth(v):
    # Empty collections are true in this content format.
    return isinstance(v, (dict, list)) or bool(v)


def resolve(v, state, query=None):
    def read(x):
        return resolve(x, state, query)

    if isinstance(v, list):
        out = []
        for item in v:
            if isinstance(item, dict) and "$spread" in item:
                out.extend(read(item["$spread"]))
            else:
                out.append(read(item))
        return out
    if not isinstance(v, dict):
        return v
    if "$get" in v:
        result = state
        for key in v["$get"].split("."):
            result = lookup(result, key)
        return result
    if "$context" in v:
        if query is None:
            raise NotImplementedError("此場景需要平台查詢 " + v["$context"])
        return query(v["$context"], state)
    if "$index" in v:
        obj, key = v["$index"]
        return lookup(read(obj), read(key))
    if "$if" in v:
        cond, yes, no = v["$if"]
        return read(yes if truth(read(cond)) else no)
    if "$op" in v:
        op, left, *right = v["$op"]
        a = read(left)
        if op == "!":
            return not truth(a)
        if op == "&&":
            return read(right[0]) if truth(a) else a
        if op == "||":
            return a if truth(a) else read(right[0])
        b = read(right[0])
        if op == "===":
            return type(a) is type(b) and a == b
        if op == "includes":
            return a is not None and b in a
        if op in ("<", ">", ">=", "<=") and (a is None or b is None):
            return False
        if op == "+" and (isinstance(a, str) or isinstance(b, str)):
            return str(a) + str(b)
        operations = {
            "<": lambda: a < b, ">": lambda: a > b,
            ">=": lambda: a >= b, "<=": lambda: a <= b,
            "+": lambda: a + b, "-": lambda: a - b, "%": lambda: a % b,
        }
        if op not in operations:
            raise ValueError("未知運算 " + op)
        return operations[op]()
    if any(k.startswith("$") for k in v):
        raise ValueError("未知表達式")
    return {k: read(x) for k, x in v.items()}


def start(book):
    content = book["content"]
    state = deepcopy(content["systems"]["initial"])
    state["node"] = content["systems"]["entry"]
    rules = book["project"].get("rules337", content["edition"]["rules337"])
    state["hidden"] = dict(rules["base"])
    return state


def options(row, state, query=None, stage=None):
    for item in row["choices"]:
        if item.get("stage") != stage:
            continue
        if not truth(resolve(item.get("when", True), state, query)):
            continue
        if "provide" in item:
            raise NotImplementedError("需要動態選項 " + item["provide"])
        option = resolve({k: v for k, v in item.items() if k not in ("when", "stage")}, state, query)
        if option.get("cond") is not False:
            yield option


def prologue_step(book, state, choice):
    """Only apply the effects used between dream1 and guild."""
    unknown = choice.keys() - {"choiceId", "text", "to", "cond", "flags", "h", "trait"}
    if unknown:
        raise NotImplementedError("尚未支援的選項欄位 " + str(sorted(unknown)))
    low, high = book["content"]["systems"]["bounds"]["hidden"]
    for key, delta in choice.get("h", {}).items():
        state["hidden"][key] = max(low, min(high, state["hidden"][key] + delta))
    if "trait" in choice:
        key = choice["trait"]
        state["trait"][key] = state["trait"].get(key, 0) + 1
    state["flags"].update(choice.get("flags", {}))
    state["node"] = choice["to"]


def example(book, index):
    state = start(book)
    for _ in range(12):
        row = index[state["node"]]
        print(row["id"], resolve(row["title"], state))
        if row["id"] == "guild":
            return state
        choice = next(options(row, state))
        print(choice["choiceId"], choice["text"])
        prologue_step(book, state, choice)
    raise ValueError("範例路徑未抵達公會")


if __name__ == "__main__":
    import sys
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / "App/venus.json"
    with path.open("rb") as source:
        book, index = load_book(source)
    print(book["version"], len(index))
    print(example(book, index)["hidden"])
