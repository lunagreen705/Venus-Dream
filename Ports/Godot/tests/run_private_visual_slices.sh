#!/bin/sh
# Private headless source-resource checks only. No artifact uploads and no
# Windows/pixel/sound/listening/playtest/public-release claims.
set -eu
self=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
repo=$(CDPATH= cd -- "$self/../../.." && pwd)
if [ "$#" -gt 1 ]; then echo "Usage: run_private_visual_slices.sh [built-repo]" >&2; exit 2; fi
if [ "$#" -eq 1 ]; then repo=$(CDPATH= cd -- "$1" && pwd); fi
godot_bin=${GODOT:-godot}
command -v "$godot_bin" >/dev/null 2>&1 || { echo "GODOT binary unavailable" >&2; exit 1; }
snapshot="$repo/App/venus.json"
game="$repo/App/game.html"
manifest="$repo/Content/presentation/media-manifest.json"
test -f "$snapshot" && test -f "$game" && test -f "$manifest" || { echo "Build the actual private App first" >&2; exit 1; }
sha() { node -e 'const fs=require("node:fs"),crypto=require("node:crypto");process.stdout.write(crypto.createHash("sha256").update(fs.readFileSync(process.argv[1])).digest("hex"))' "$1"; }
snap_sha=$(sha "$snapshot")
game_sha=$(sha "$game")
media_sha=$(sha "$manifest")
work=$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/venus-private-visual.XXXXXX")
trap 'rm -rf -- "$work"' EXIT HUP INT TERM
export XDG_CONFIG_HOME="$work/xdg-config" XDG_DATA_HOME="$work/xdg-data" XDG_CACHE_HOME="$work/xdg-cache" XDG_STATE_HOME="$work/xdg-state" XDG_RUNTIME_DIR="$work/xdg-runtime"
mkdir -p "$XDG_CONFIG_HOME" "$XDG_DATA_HOME" "$XDG_CACHE_HOME" "$XDG_STATE_HOME" "$XDG_RUNTIME_DIR"
chmod 700 "$XDG_RUNTIME_DIR"
# Copy only native source code for tests into the temporary Godot project;
# authoritative App snapshot, author data, Assets and procedural source stay in repo.
project="$work/Godot"
mkdir -p "$project"
cp "$repo/Ports/Godot/project.godot" "$project/project.godot"
cp -R "$repo/Ports/Godot/runtime" "$project/runtime"
cp -R "$repo/Ports/Godot/tests" "$project/tests"
if [ -d "$repo/Ports/Godot/ui" ]; then cp -R "$repo/Ports/Godot/ui" "$project/ui"; fi
# Regenerate the exact procedural vector at packaging, twice for deterministic
# hashes; test-only extra/linked/broken artifacts contain no real author files.
fixtures="$work/stage-fixtures"
node "$repo/Source/testG1StagePackage.cjs" --repo "$repo" --output "$fixtures"
pkg="$fixtures/package-a"
pkg_sha=$(sha "$pkg/stage-package.json")
svg_sha=$(sha "$pkg/hearth.json")
# Native media contract verifies the actual historical film in full CI checkout.
# The only deliberately altered file is an equal-size temporary all-zero fixture.
corrupt="$work/corrupt-media"
mkdir -p "$corrupt/Assets/Audio"
node -e 'require("node:fs").writeFileSync(process.argv[1],Buffer.alloc(12524),{flag:"wx"})' "$corrupt/Assets/Audio/fx_tap.wav"
"$godot_bin" --headless --path "$project" --script res://tests/check_media_manifest.gd -- \
  "$manifest" "$media_sha" "$repo" "$corrupt"
"$godot_bin" --headless --path "$project" --script res://tests/check_g1_presentation.gd -- \
  "$snapshot" "$snap_sha" "$repo" "$fixtures/empty-assets"
"$godot_bin" --headless --path "$project" --script res://tests/check_hearth_presentation.gd -- \
  "$pkg/hearth.json" "$svg_sha" "$snapshot" "$snap_sha" "$game_sha" "$work/altered-svg.json"
# CI has only the current pinned build by default. A synthetic wrong snapshot
# pin exercises cross-source refusal without fetching or publishing old author data.
old_snapshot="$snapshot"
old_sha=0000000000000000000000000000000000000000000000000000000000000000
if [ -n "${OLD_SNAPSHOT:-}" ] || [ -n "${OLD_SNAPSHOT_SHA256:-}" ]; then
  test -n "${OLD_SNAPSHOT:-}" && test -n "${OLD_SNAPSHOT_SHA256:-}" && test -f "$OLD_SNAPSHOT" || { echo "Both independently pinned old snapshot inputs are required" >&2; exit 1; }
  test "$(sha "$OLD_SNAPSHOT")" = "$OLD_SNAPSHOT_SHA256" && test "$OLD_SNAPSHOT_SHA256" != "$snap_sha" || { echo "Old snapshot pin does not verify or is not distinct" >&2; exit 1; }
  old_snapshot="$OLD_SNAPSHOT"
  old_sha="$OLD_SNAPSHOT_SHA256"
  echo "Independent distinct old snapshot negative case."
else
  echo "Synthetic wrong snapshot pin negative case; no old author artifact copied."
fi
"$godot_bin" --headless --path "$project" --script res://tests/check_g1_stage_host.gd -- \
  "$snapshot" "$snap_sha" "$old_snapshot" "$old_sha" "$repo" "$pkg" "$pkg_sha" "$game_sha" \
  "$fixtures/tampered" "$fixtures/extra" "$fixtures/linked" "$fixtures/empty-assets"
echo "PASS private native visual source resources + 12 mounted controls and explicit rejection cases. No art/fixture uploads, rendered-window comparison, audio/film playback, Windows or public-release verification."

