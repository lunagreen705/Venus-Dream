#!/usr/bin/env python3
"""Reproduce the exact independently reviewed private ten-route visual proof.

All source/game states, oracles, logs and disposable .bin copies remain in a
fresh private temp directory. Reviewed JSON is hash-only and is never accepted
as a substitute for actual native tests. No artifacts/Windows export here.
"""
import argparse
import hashlib
import json
import os
import pathlib
import re
import shutil
import subprocess
import tempfile

SHA = lambda data: hashlib.sha256(data).hexdigest()
PINS = {
    "core-proof.json": "0baf5f1d3fd02a3b0489b55acf035526dfc6d08a2f798f0f1bd5faff35184556",
    "routes-proof.json": "f3771e449c1074e2663281e98b565c3d3cdba9bad5093b055af00712f6828031",
    "save-proof.json": "185367a8dab4680126f86acd174a8319e8f09393df22e8604b3f1de6ec5602d8",
    "visual-proof.json": "c905124634f6f8ee2c739e323e1a31ac1306f11013862f0c2f3b9fbc2ce810c7",
    "media-descriptor.json": "70c4e4f115536697348d62b161d67f69cceda9f06f953d7af711c94fc417328e",
}
PROJECTION = {
    "venus-player.json": "c891111164e3650feb25409f219ac4f777e1330c7eff9e455eb8679b623a52ef",
    "projection-manifest.json": "c6c63833384faa93de5d8217559d44aabda3bb4d1d21c8dbc9d048dd2141528b",
    "player-media-manifest.json": "66a1c4d43653d88d6e206d9003d97805904e9b8fcb3aa0a6447d175a71762099",
}
ROUTES = ("salvation", "sacrifice", "mortal", "power", "possession", "fanaticism",
          "pure_love", "mutual_fall", "godslayer", "desecration")
ENGINE = "4.8.stable.official.6b1d9928d"
BINDING = "PASS exact source-to-projected data pin binding: 117 runtime media, original oracle unchanged; no release approval"
LIVE = "PASS native live G1→G2→G3 "
SAVE = "PASS G3 native recorded-RNG replay save:"
RETURN = "PASS native retained host return:"
MEDIA_SAVE = "PASS actual configured integrated projected save media:"
MEDIA_RETURN = "PASS actual configured projected media return:"
SRC_REF = "g3a-5da42014"


def need(ok, msg):
    if not ok:
        raise RuntimeError(msg)


def pinned(root, rel, digest):
    p = pathlib.PurePosixPath(rel)
    need(p.parts and not p.is_absolute() and all(k not in (".", "..") for k in p.parts), "Unsafe checked proof path")
    at = root
    for k in p.parts:
        at = at / k
        need(not at.is_symlink(), "Linked checked proof path")
    need(at.is_file() and SHA(at.read_bytes()) == digest, "Reviewed file/hash changed: " + rel)
    return at


def only_line(lines, prefix):
    matches = [line for line in lines if line.startswith(prefix)]
    need(len(matches) == 1, "Missing/duplicate exact native coverage marker")
    return matches[0]


def exact_marker(lines, prefix, digest):
    line = only_line(lines, prefix)
    need(SHA(line.encode("utf-8")) == digest, "Reviewed actual native marker changed")
    return line


def validate_independent_desktop_ux(lines):
    # The actual GDScript verifies every source selector, state/log,
    # viewport, geometric focus target and modal control before printing
    # PASS. Source counts are deterministic. Tab traversal count and
    # font metrics can differ by headless window environment. The existing
    # _dialog_key explicitly records actual Enter closures and, if the
    # embedded headless window does not close, actual native button calls
    # (never direct state mutation). Keep that distinction honest.
    line = only_line(lines, "PASS independent configured desktop media UX: ")
    pattern = (
        r"PASS independent configured desktop media UX: (?P<choices>\d+) actual keyboard source selections, "
        r"(?P<frames>\d+) exact mounted/geometry checks incl (?P<portraits>\d+) portrait-only hearing, "
        r"(?P<labels>\d+) actual source label/gate checks; (?P<tabs>\d+) real Tab events max (?P<max_tabs>\d+) to target, "
        r"(?P<stamps>\d+) fresh proof-focus stamps; reading viewport min (?P<viewport>\d+(?:\.\d+)?)px; "
        r"(?P<fonts>\d+) source font/(?P<journals>\d+) journal\+recap checks; "
        r"(?P<warnings>\d+) source warning cancel/confirm; (?P<enter_closures>\d+) embedded actual dialog Enter closures; "
        r"dirty/clean Return restored actual host/save bytes \((?P<returns>\d+)\), exact saved final resume"
    )
    parsed = re.fullmatch(pattern, line)
    need(parsed is not None, "Malformed independent desktop UX coverage marker")
    # The format is now restricted to actual numeric metrics and fixed
    # safe wording. Report observed numbers, including any mismatch, before
    # rejecting changed coverage; never print raw private test logs.
    print(line)
    got = {k: (float(v) if k == "viewport" else int(v)) for k, v in parsed.groupdict().items()}
    stable = {"choices": 74, "frames": 77, "portraits": 9, "labels": 292,
              "stamps": 6, "fonts": 10, "journals": 2, "warnings": 4, "returns": 2}
    need(all(got[k] == n for k, n in stable.items()), "Source-determined independent desktop UX coverage changed")
    # _focus_choice uses actual Tab until the correct full-visible target,
    # refusing after 20. There are 74 source selections, 4 warning retries,
    # and 3 terminal Return focus attempts (dirty/canceled, confirm, clean).
    focus_attempts = got["choices"] + got["warnings"] + 3
    need(1 <= got["max_tabs"] <= 20 and
         got["max_tabs"] <= got["tabs"] <= focus_attempts * 20,
         "Actual independent desktop keyboard focus bound violated")
    # The GDScript already requires >=450 for every stage/font check at
    # 1000x700; no particular platform's exact font metric is mandatory.
    need(450 <= got["viewport"] <= 700, "Actual independent desktop reading geometry bound violated")
    # Two actual dialog-closing attempts per source warning and one dirty
    # terminal cancel. Source keyboard actions are still all required.
    # Embedded headless modal Enter may legitimately use the test's
    # actual native button fallback; never report fallback as keyboard PASS.
    dialog_attempts = 2 * got["warnings"] + 1
    need(dialog_attempts == 9 and 0 <= got["enter_closures"] <= dialog_attempts,
         "Independent desktop actual modal closure coverage differs")
    print(f"PASS independent desktop invariant: {got['enter_closures']}/{dialog_attempts} embedded dialog Enter closures; "
          f"{dialog_attempts-got['enter_closures']} actual native-control fallbacks; "
          "all source keyboard selections, exact state/log, full-visible focus and viewport assertions retained")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", required=True)
    ap.add_argument("--godot", required=True)
    ap.add_argument("--include-independent-desktop", action="store_true")
    args = ap.parse_args()
    repo = pathlib.Path(args.repo).resolve(strict=True)
    g = repo / "Ports/Godot"
    godot = pathlib.Path(args.godot).resolve(strict=True)
    scoredir = g / "g3-candidate/evidence"
    reviewed = {key: pinned(scoredir, key, digest) for key, digest in PINS.items()}
    core, routes, save, visual, descriptor = (json.loads(reviewed[k].read_bytes()) for k in PINS)
    need(set(routes["routes"]) == set(ROUTES) == set(visual["routes"]), "Wrong reviewed ten-route scope")
    need(routes["g3TerminalSaveReloads"] == 10 and save["g3SaveParity"] is True, "Missing reviewed saves")
    need(visual["descriptorSha256"] == PINS["media-descriptor.json"] and
         visual["coreProofSha256"] == PINS["core-proof.json"] and
         visual["routeProofSha256"] == PINS["routes-proof.json"] and
         visual["saveProofSha256"] == PINS["save-proof.json"], "Reviewed visual chain differs")
    need(visual["uniqueOriginalAssets"] == 26 and visual["uniqueStateBindings"] == 502 and
         visual["mountedFrames"] == 685 and visual["audioFilmPlaybackImplemented"] is False and
         visual["windowsExportVerified"] is False, "Wrong reviewed static-only scope")
    for proof in (core, routes, save, visual, descriptor):
        need(proof["classification"] == "internal-candidate-only" and
             all(proof.get(k) is False for k in ("formalReleaseApproved", "externalShareAllowed", "nativeExportApproved")),
             "Unexpected proof approval or audience")
        for field in ("nativeRuntimeSha256", "nativeUiSha256", "nativeTestsSha256",
                      "routeGeneratorsSha256", "saveGeneratorsSha256", "visualGeneratorsSha256",
                      "nativeProjectionExporterFilesSha256", "sourceGeneratorDependenciesSha256",
                      "descriptorGeneratorFilesSha256"):
            for rel, digest in proof.get(field, {}).items():
                pinned(repo if rel.startswith("Source/") else g, rel, digest)
        if "projectGodotSha256" in proof:
            pinned(g, "project.godot", proof["projectGodotSha256"])
    for key, rel in (("sourceSnapshotSha256", "App/venus.json"), ("sourceGameSha256", "App/game.html"),
                     ("sourceMediaManifestSha256", "Content/presentation/media-manifest.json"),
                     ("sourceInputPinsSha256", "Source/releaseDataPins.json")):
        pinned(repo, rel, routes[key])
        need(routes[key] == save[key] == visual[key] == descriptor[key], "Source chain differs")
    raw_snapshot = repo / "App/venus.json"
    raw_game = repo / "App/game.html"
    raw_media = repo / "Content/presentation/media-manifest.json"
    assets = {r["id"]: r for r in descriptor["assets"]}
    need(len(assets) == 26 and visual["assets"] == descriptor["assets"], "Reviewed asset set differs")
    need(visual["sourceVisualOracleSha256"] == descriptor["sourceVisualOracleSha256"] and
         visual["originalVisualOracleSetSha256"] == descriptor["originalVisualOracleSetSha256"], "Reviewed visual oracles differ")

    # The actual corruption probes explicitly require this disposable root.
    with tempfile.TemporaryDirectory(prefix="venus-g3-final-integrated.", dir="/tmp") as private:
        t = pathlib.Path(private)
        logs = t / "logs"
        logs.mkdir()
        fixtures = t / "fixtures"
        fixtures.mkdir()
        vf = t / "visual-fixtures"
        vf.mkdir()
        users = t / "users"
        users.mkdir()

        def isolated(extra=None):
            d = pathlib.Path(tempfile.mkdtemp(prefix="native.", dir=users))
            env = dict(os.environ)
            for k, v in (("XDG_DATA_HOME", "data"), ("XDG_CONFIG_HOME", "config"), ("XDG_CACHE_HOME", "cache"),
                         ("XDG_STATE_HOME", "state"), ("XDG_RUNTIME_DIR", "runtime")):
                at = d / v
                at.mkdir(mode=0o700)
                env[k] = str(at)
            if extra:
                env.update(extra)
            return env

        def cmd(label, parts, output=None, native=False, env=None, timeout=360):
            # Private stdout/stderr only. Never expose unexpected source
            # text/paths on failure; root can investigate isolated local proof.
            lp = logs / (label + ".log")
            need(not lp.exists(), "Duplicate private test label")
            try:
                if output is None:
                    with lp.open("xb") as out:
                        p = subprocess.run([str(x) for x in parts], cwd=repo, env=env, stdout=out,
                                           stderr=subprocess.STDOUT, timeout=timeout)
                else:
                    with pathlib.Path(output).open("xb") as out, lp.open("xb") as err:
                        p = subprocess.run([str(x) for x in parts], cwd=repo, env=env, stdout=out,
                                           stderr=err, timeout=timeout)
            except subprocess.TimeoutExpired:
                raise RuntimeError("Timed out: " + label) from None
            need(p.returncode == 0, "Actual test failed: " + label + " (exit " + str(p.returncode) + ")")
            lines = lp.read_text(encoding="utf-8", errors="replace").splitlines()
            if native:
                need(not any(re.search(r"(^|\s)SCRIPT ERROR:|^ERROR:", line) for line in lines), "Actual native error: " + label)
            return lines

        def native(label, project, script, *parts, extra=None):
            return cmd(label, [godot, "--headless", "--path", project, "--script", "res://" + script, "--", *parts],
                       native=True, env=isolated(extra))

        version = cmd("version", [godot, "--version"], env=isolated())
        need(version == [ENGINE], "Wrong official Godot version")
        proj = t / "projection"
        cmd("projection", ["node", repo / "Source/exportGodotPlayerG3.cjs", "--repo", repo,
                           "--out", proj, "--mode", "internal-candidate"])
        need(set(p.name for p in proj.iterdir()) == set(PROJECTION), "Projected data closure changed")
        for name, digest in PROJECTION.items():
            pinned(proj, name, digest)
        projected = proj / "venus-player.json"
        sidecar = proj / "projection-manifest.json"
        side_pin = PROJECTION[sidecar.name]
        projected_media = proj / "player-media-manifest.json"
        extras = (raw_snapshot, raw_game, raw_media, sidecar, side_pin, projected_media)
        print("PASS fresh native-only projected road data and reviewed exact source identities")

        for ending in ROUTES:
            k = "late" if ending == "salvation" else ending
            gen = ("generate_desecration_native_reference.cjs" if ending == "desecration"
                   else "generate_" + k + "_reference.cjs")
            dest = fixtures / (k + ".json")
            cmd("source-oracle-" + k, ["node", g / "tests/journey" / gen, repo], output=dest)
            need(SHA(dest.read_bytes()) == routes["routes"][ending]["oracleSha256"], "Source route oracle changed: " + ending)
        income = fixtures / "save.json"
        cmd("save-oracle", ["node", g / "tests/journey/generate_save_reference.cjs", repo], output=income)
        need(SHA(income.read_bytes()) == save["incomeSaveOracleSha256"] and
             SHA((fixtures / "late.json").read_bytes()) == save["salvationOracleSha256"], "Source save oracles changed")
        print("PASS ten fresh genuine source route and save oracle fingerprints")

        # Actual native core equivalence; reproduce exact proof bytes, not
        # just the stored marker or proof manifest.
        g1 = t / "g1.json"
        registration = t / "registration.json"
        events = t / "events.json"
        economy = t / "economy.json"
        combat = t / "combat.json"
        cp = t / "core.json"
        cmd("g1-oracle", ["node", repo / "Source/exportParity.cjs", "--repo", repo, "--ref", SRC_REF, "--output", g1])
        cmd("registration-oracle", ["node", repo / "Source/exportRegistrationParity.cjs", repo, registration])
        cmd("event-oracle", ["node", g / "tests/chapter1/generate_events_reference.cjs", repo], output=events)
        cmd("economy-oracle", ["node", g / "tests/generate_economy_fixture.cjs", "--repo", repo, "--out", economy])
        cmd("combat-oracle", ["node", repo / "Ports/contract/export_combat_slice.cjs", "--repo", repo, "--output", combat, "--ref", SRC_REF])
        lines = native("projected-core", g, "tests/check_player_projection.gd", "--source", raw_snapshot, "--projected", projected,
                       "--binding", sidecar, "--media", projected_media, "--asset-root", repo,
                       "--g1", g1, "--registration", registration, "--events", events, "--economy", economy, "--combat", combat,
                       "--evidence", cp)
        need(cp.is_file() and SHA(cp.read_bytes()) == PINS["core-proof.json"], "Fresh actual native core proof differs")
        print(only_line(lines, "PASS projected native data G1 "))

        for ending in ROUTES:
            k = "late" if ending == "salvation" else ending
            oracle = fixtures / (k + ".json")
            expected = routes["routes"][ending]["identicalMarkerSha256"]
            src = native("source-host-" + k, g, "tests/check_live_journey_chain.gd", raw_snapshot, oracle)
            pro = native("projected-host-" + k, g, "tests/check_g3_ten_projection.gd", projected, oracle, *extras)
            need(BINDING in pro, "Missing projected binding")
            sm, pm = exact_marker(src, LIVE, expected), exact_marker(pro, LIVE, expected)
            need(sm == pm, "Actual source/projected live marker differs")
            print("PASS actual source and projected host equality: " + ending)
        sv = native("source-save", g, "tests/check_g3_save.gd", raw_snapshot, income, fixtures / "late.json")
        pv = native("projected-save", g, "tests/check_g3_save_ten_projection.gd", projected, income, fixtures / "late.json", *extras)
        need(BINDING in pv, "Missing projected save binding")
        need(exact_marker(sv, SAVE, save["identicalMarkerSha256"]) == exact_marker(pv, SAVE, save["identicalMarkerSha256"]),
             "Actual source/projected save marker differs")
        print("PASS actual source and projected independent G3 replay save equality")

        # Fresh source visual oracle set. No state or prose bodies.
        oracle_hashes = {}
        for ending in (*ROUTES, "save"):
            k = "late" if ending == "salvation" else ending
            dest = vf / (k + ".json")
            cmd("visual-source-" + k, ["node", g / "tests/journey/generate_current_visual_reference.cjs",
                                      repo, fixtures / (k + ".json")], output=dest)
            oracle_hashes[ending] = SHA(dest.read_bytes())
        need(oracle_hashes == descriptor["sourceVisualOracleSha256"], "Source visual oracle bytes differ")
        set_sha = SHA(json.dumps(oracle_hashes, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode())
        need(set_sha == descriptor["originalVisualOracleSetSha256"], "Source visual oracle set pin differs")
        stage = t / "stage-data"
        cmd("fresh-stage-descriptor", ["python", repo / "Source/packageProjectedJourneyStage.py", "--repo", repo, "--runtime", g,
             "--projection", proj, "--core", cp, "--core-sha", PINS["core-proof.json"],
             "--routes", reviewed["routes-proof.json"], "--routes-sha", PINS["routes-proof.json"],
             "--save", reviewed["save-proof.json"], "--save-sha", PINS["save-proof.json"], "--sidecar-sha", side_pin,
             "--oracles", vf, "--visual-oracles-sha", set_sha, "--out", stage])
        dpath = pinned(stage, "data/player-stage-media.json", PINS["media-descriptor.json"])
        need(dpath.read_bytes() == reviewed["media-descriptor.json"].read_bytes(), "Clean descriptor not independently reviewed bytes")
        print("PASS regenerated exact private static descriptor: 26 original raw PNG, 502 source state pins")

        visual_jobs = t / "visual-jobs-final"
        visual_jobs.mkdir()

        def disposable(key):
            job = visual_jobs / key / "Godot"
            shutil.copytree(g, job, ignore=shutil.ignore_patterns(".godot", "__pycache__"))
            need(not (job / "data").exists(), "Unexpected pre-existing staged data")
            shutil.copytree(stage / "data", job / "data")
            pinned(job, "data/player-stage-media.json", PINS["media-descriptor.json"])
            return job

        union = {}
        total = {name: 0 for name in ("mountedFrames", "portraitOnlyHearingBoardFrames", "encounterFrames",
                                       "terminalReloadMounts", "failedBranchMounts", "freshFinalMounts",
                                       "desktopLayoutChecks", "atomicStageRefusals")}
        for ending in ROUTES:
            k = "late" if ending == "salvation" else ending
            m = visual["routes"][ending]
            job = disposable(k)
            lines = native("configured-media-" + k, job, "tests/check_g3_integrated_projected_media.gd",
                           projected, fixtures / (k + ".json"), *extras, vf / (k + ".json"),
                           "res://data/player-stage-media.json", PINS["media-descriptor.json"], repo)
            need(BINDING in lines, "Missing integrated projected media binding")
            exact_marker(lines, LIVE, routes["routes"][ending]["identicalMarkerSha256"])
            want = (f"PASS actual configured integrated projected G3 media {ending}: {m['mountedFrames']} mounted route frames, "
                    f"{m['uniqueOriginalAssets']} exact original raw PNG signatures, {m['portraitOnlyHearingBoardFrames']} portrait-only hearing, "
                    f"{m['encounterFrames']} encounter frames, {m['terminalReloadMounts']} terminal reload mount, "
                    f"{m['failedBranchMounts']} failed-branch mounts, {m['freshFinalMounts']} fresh final mounts, "
                    f"{m['desktopLayoutChecks']} 1000x700 desktop stage/control/focus checks, {m['atomicStageRefusals']} media refusals/text preserved")
            need(only_line(lines, "PASS actual configured integrated projected G3 media ") == want, "Actual visual route coverage differs")
            signatures = json.loads(only_line(lines, "Stage asset signatures ")[len("Stage asset signatures "):])
            need(len(signatures) == m["uniqueOriginalAssets"], "Actual visible asset count differs")
            for id, got in signatures.items():
                need(id in assets, "Actual unapproved asset mounted")
                a = assets[id]
                expected = dict(width=a["width"], height=a["height"], sourceSha256=a["sha256"], rgbaSha256=a["rgbaSha256"])
                need(got == expected and (id not in union or union[id] == got), "Actual decoded original RGBA differs")
                union[id] = got
            for key in total:
                total[key] += m[key]
            print(want)
        need(set(union) == set(assets) and all(total[k] == visual[k] for k in total), "Actual total mount/approved raw assets differ")

        # Exact source polish checks and actual configured native save/
        # parent controls all use their own fresh namespaces/temporary project.
        mfixture = fixtures / "mortal.json"
        pol = visual["sourcePolishChecks"]
        parent_src = native("source-parent", g, "tests/check_journey_host_return.gd", raw_snapshot, mfixture)
        exact_marker(parent_src, RETURN, pol["return"]["markerSha256"])
        late_ui, tenth_ui = t / "late-ui.json", t / "desecration-ui.json"
        cmd("source-reading-oracle", ["node", g / "tests/journey/generate_late_ui_reference.cjs", repo, late_ui, "salvation"])
        cmd("source-tenth-ui-oracle", ["node", g / "tests/journey/generate_desecration_ui_reference.cjs", repo, tenth_ui])
        read = native("source-reading", g, "tests/journey/check_ui_polish.gd", raw_snapshot, late_ui)
        print(exact_marker(read, "PASS G3 read-only UI polish:", pol["reading"]["markerSha256"]))
        ten = native("source-tenth-polish", g, "tests/journey/check_desecration_polish.gd", raw_snapshot, tenth_ui,
                     extra={"VENUS_TEST_REQUIRE_PARENT_RETURN": "1"})
        print(exact_marker(ten, "PASS tenth source-backed polish:", pol["tenth"]["markerSha256"]))
        media_save = native("configured-save", disposable("save"), "tests/check_g3_integrated_projected_save_media.gd",
                            projected, income, fixtures / "late.json", *extras,
                            "res://data/player-stage-media.json", PINS["media-descriptor.json"])
        need(BINDING in media_save, "Missing integrated save binding")
        exact_marker(media_save, SAVE, save["identicalMarkerSha256"])
        print(exact_marker(media_save, MEDIA_SAVE, visual["configuredSaveMedia"]["markerSha256"]))
        media_return = native("configured-parent", disposable("parent"), "tests/check_integrated_projected_host_return.gd",
                              projected, mfixture, *extras, "res://data/player-stage-media.json", PINS["media-descriptor.json"])
        need(BINDING in media_return, "Missing integrated parent binding")
        exact_marker(media_return, RETURN, pol["return"]["markerSha256"])
        print(exact_marker(media_return, MEDIA_RETURN, visual["configuredParentReturnMedia"]["markerSha256"]))
        if args.include_independent_desktop:
            pinned(g, "tests/check_independent_projected_desktop_ux.gd",
                   "9ff2df154a5ccfd52cb56cdfaa45aea3e8d97723e4a663c91a6ba002edef1500")
            ux = native("independent-desktop", disposable("independent-desktop"),
                        "tests/check_independent_projected_desktop_ux.gd", projected,
                        fixtures / "late.json", late_ui, *extras, "res://data/player-stage-media.json",
                        PINS["media-descriptor.json"])
            validate_independent_desktop_ux(ux)
        print("PASS reproduced ten-route static native product: 685 actual frames, 26 exact original PNG, 502 source bindings, 69 portrait-only hearing, 125 encounter frames, 10 reload + 3 failed branch + 1 fresh startup mounts, 29 desktop checks, 50 atomic media refusals; configured save120 and parent50; not audio/film/Windows export or physical display")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        # Exception text restricted to own fixed messages. Don't emit raw
        # exception traceback, filenames, source fixtures or private logs.
        print("FAIL integrated native static-media QA: " + str(exc) if isinstance(exc, RuntimeError)
              else "FAIL integrated native static-media QA: unexpected private verification error")
        raise SystemExit(1)
