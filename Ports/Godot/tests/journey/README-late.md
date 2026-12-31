# Verified complete native Salvation route (one original route)

Private P2a reference `dbd318521eda8f0247fc14cfa5332a0138e49683`.
This is the first **complete unbroken native source route**, not all
ten routes, all nine boss profiles, or a public/release-ready game.
No original prose, rule, ending, asset ID, score, action or balance
has been added or changed.

## Scope

The hash-verified actual G1 prologue and G2 registration, temple, yard,
revisit, signed truce, peaceful departure, report and Penny skip
reducers produce a real eligible native first-chapter ending
`未完成的朝聖`. The resulting native state (not a JS or editor seed)
enters the existing `beginArc` transaction. Four original seasons,
autumn barter, original Part III middle/three-preparation actions
and all three actual accepted hearing pairs reach score +6 with
the six existing proof sources:
`prayerKept/lime/clay/clay/box/neighbor`. The two proved encounter
profiles (4 and 8), wax custody, road mediation, three safe actions,
actual letter publication, Cassius/hearth/answer and original
`return` action reach **Salvation**. Consent is 3; the actual source's
`sheAgrees` is false and no agreement is invented. The five source
companion fates + inheritance echo are presented exactly, with actual
`Arc2_WorldSeed.eligible=true` and tag `throne_battle_within`.

- `runtime/journey/late.gd`: original campaign late source scene
  options/guards, wax clue and held→released 734 provenance, source
  rumor flag, public road stages/days/tags/allies, published letter,
  original hearth recollection and actual Salvation final gate,
  anchors and epilogue display. It delegates all combat start and
  turn handling to the separately verified encounter reducer.
- `runtime/journey/encounters.gd`: approved QA module's actual
  encounter definitions 4 and 8, fixed *proved route profile*, real
  source mechanics, exact public capability guard `entry_status`;
  dynamic source selectors `{kind:"encounter-key",key,encounterId,turn}`
  (integer context, no invented story ID). Scene speaker presents the
  actual forecast; HP/poise/resources/shields/runes/state come from
  the actual fight state. Unsupported profile, alternate source move
  and stale turns fail closed, not silently run a different command.
- `runtime/journey/state.gd`: shared source world/ledger transaction
  extended from the prior middle module, preserving source
  `journal337/journal350/syncArc/sync373/sync374` behavior for every
  accepted action, including active combat and settlement,
  source diary/anchors, road-clock projection, full final state and
  inheritance. `load_snapshot`, `begin_from_chapter1`, `view`,
  `apply` still use the verified API, return cloned transaction
  results and exact fingerprints; no fabricated entry or save.
- All other unproved source branches/encounter profiles remain visible
  where the actual source offers them, and disabled. This includes
  alternate endings, alternate travel, extra combats/options, unproved
  first-chapter paths, author overrides, optional cargo effects,
  preview, and rewind/save migration. No path jump, helper autoplay
  command, or arbitrary synthetic seed is exposed to a player.
  Complete UI and save integration require their separate approved
  source-replay host tests.

## Test

From candidate root with actual built JS game and portable book and
the reviewed G2 registration/revisit/departure dependencies:

```sh
node Ports/Godot/tests/journey/generate_late_reference.cjs . > /tmp/venus-late.json
godot --headless --path Ports/Godot --script tests/journey/check_late.gd -- "$PWD/App/venus.json" /tmp/venus-late.json
```

Default fixture is **hash-only**, not a state/save. The generator
executes actual built JS from `vStart()`, exact prior source choices
and the actual source battle choices:
- Encounter 4: art, guard, art, art.
- Encounter 8: rune, rune, rune, art, guard, burst, art, art, art.
- All 31 actual late commands consume zero RNG (wax check has a
  genuine source clue). No artificial roll/skip/difficulty substitution.

The native test replays each command from native G1 through G2
terminal eligibility and native G3 entry, never transferring a
JS state to native. It verifies every source top-level group hash,
entire portable JSON canonical fingerprint, actual source ordered
noncombat views and final epilogue/after/outlook hashes, source
offered encounter selector and no unsupported command mutation.
All 13 actual combat scene view hashes/mechanics are independently
verified by the QA encounter tests, in addition to the integrated
full-state checks. Native final scene hash:
`4de9c2fc7ce03342bcc1e230cec1909581e463851abec643fa0e0739d7ec5a0c`.

Optional **independent**, non-reachability test only:
```sh
node Ports/Godot/tests/journey/generate_late_reference.cjs . --local-probes > /tmp/venus-late-probes.json
godot --headless --path Ports/Godot --script tests/journey/check_late_probes.gd -- "$PWD/App/venus.json" /tmp/venus-late-probes.json
```
Actual source-produced post-encounter JS states are stored only in
this optional temporary test (not a player save or a native entry)
to independently verify noncombat route transactions. Regenerate
locally/private CI; never commit or distribute local probe fixture
or raw source journal logs.

**PASS complete genuine G1→G2→G3 native Salvation route**:
29 chapter-one + 42 pre-verdict + 31 later commands, including 13 real
encounter turns, 168 denied commands, every full-state hash/whole-state
fingerprint exact, actual final and inheritance. Deterministic
hash-only fixture regenerates byte-identically. Prior state
17-entry/198-season/14-hearing proofs and native middle 29+42 proof
rerun; only their former breakout boundary assertions were updated
for the exact newly verified combat capability. No preceding state,
scene, arithmetic or evidence assertions were dropped.

Pinned source artifacts:
- `App/game.html`: ae97698633b095a71f7b195c028f2550dfc56664c031e5297bf415bf77d5e56b
- `App/venus.json`: 7ff549f9bb3eaba841068d8811297aac1e54017cf06040a40ab0449c28611ff9
- Previous frozen middle state: 2df6ee3e447edb3ae41cb09145749a408dd1481a8d9256f0b70a3c6620fe2226
- QA encounter final: e8e0c83d4961bce7689ad952f8ab93fa2bea1e107822dcc801725cc9229ba95a
