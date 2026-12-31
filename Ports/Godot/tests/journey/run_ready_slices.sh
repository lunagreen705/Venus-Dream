#!/usr/bin/env bash
# Independently verified G3 local slices. No complete native journey or save.
# Run after building the actual game and portable snapshot from the candidate.
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
godot="${GODOT:-godot}"
test -f "$root/App/game.html"
test -f "$root/App/venus.json"
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
for slice in hearing routes travel; do
  echo "G3 local slice ($slice; no host world transaction)"
  node "$root/Ports/Godot/tests/journey/generate_${slice}_reference.cjs" "$root" > "$scratch/$slice.json"
  "$godot" --headless --path "$root/Ports/Godot" --script "tests/journey/check_$slice.gd" -- "$root/App/venus.json" "$scratch/$slice.json"
done
echo "PASS G3 verified local slices only (hearing, outcome evaluation, four seasons)"
