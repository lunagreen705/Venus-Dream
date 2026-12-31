# G3a public hearing: independent module contract

This is an isolated native candidate, not a reachable Godot journey yet.
No source text, proof condition, balance, asset ID, save, or JS application
file is changed. The exact JS reference is private P2a commit
`dbd318521eda8f0247fc14cfa5332a0138e49683`.

## Source and behavior

- `Source/campaign.js`: `baseScene375` trial branch (round display,
  held evidence toggles, submit/pass, original outcome prose, witness
  availability, allies, verdict flags); `advanceArc` (current selector
  validation, note and journal semantics). `sync373` and `syncArc` define
  the proof/score/fate projections.
- `Source/board375.js`: `hearingState375`, `outlookText375`,
  `evidence375`, `board375` (current order and public disclosure boundary).
- `Source/journey375.js`: actual `p3.trial.<round>/<local>` choice IDs,
  ordered draft `stamp375`, pass warnings; project author overrides are not
  silently ignored.
- `Source/continuity374.js`: witness availability including departed
  companions, missed visits and the prayer outcome.
- Rules and story text come from the supplied portable book
  `content.journey` / `content.journeyWriting`. The supported source
  version has 6 slots, 3 rounds, initial score -4, weights +3/+3/+4,
  threshold +4, and 3 pre-hearing collection actions. Evidence collection
  is outside this module. Changed rule families need separate review.

## Module

`runtime/journey/hearing.gd` is a pure RefCounted adapter.
Construct with the existing hash-verified portable book. It accepts a live
normalized JS-shaped trial state (not an editor sample). The common journey
host is responsible for trustworthy state creation, prior choices,
evidence sources, saved-state migration and confirmation of provenance.

`view(state)` returns `{ok,scene,error}`, with ordered source choice
selectors, source labels/hints, public score/threshold, held names/sources,
masked unheld slots, current draft, source text/portrait and outlook.
It does not expose required pairs, the unsent draft's outcome, or the
exact internal held-score calculation. The public view always exposes
only "未收錄的證物" for an unheld slot. A read-only view never rolls,
advances or mutates the record.

`apply(state, {kind:"choice", choiceId, stamp375}, rng)` accepts only a
currently offered exact selector. Selecting one or two exhibits does not
book a ruling. Withdraw by selecting the same held exhibit again
(including both in either order); there is no synthetic clear-all command
in the JS source. A full draft offers submit, not pass. A partial/blank
draft offers pass, not submit. Third evidence, stale draft/round stamps,
unheld or forged IDs, malformed records, samples, unsupported overrides
or other nodes fail closed. Accepted pairs preserve actual selected
order. Only accepted evidence contributes score and official
`Knowledge.trial_links`. Penultimate/last note variants and ally
changes are from existing source data, not added dialogue.

Successful local result:
`{ok:true,state,error:"",rngCalls:0,requiresWorldSync:true,scope:"hearing-only"}`.
The input state and portable book remain immutable. Local reducer writes
only trial-draft/ruling fields in `arc`, source note/journal, local allies
and verdict fates; proof sources/record/links/draft and exhibited names in
`Knowledge`; `WorldState.journey.public_trust`; and the mirror of
`PartyAndCast.antagonists`. The third ruling sets the actual `breakout`
boundary and existing flipped/fates, but no combat or movement.
All companion/relation/carry flags, inventory and other world/ledger/
consent/save/rewind hooks still require the common journey host's
`journal337` / `syncArc` / `sync374` equivalents. The host must not
advertise a playable trial or commit a save until transactionally running
and verifying those hooks. No `breakout` view or apply support; other
journey scenes, combat, optional cargo pages, editor override evaluation,
preview and direct round skipping explicitly unsupported.

## Reproducible test

From repository root after producing its pinned JS `App/game.html` and
`App/venus.json`:

```sh
node Ports/Godot/tests/journey/generate_hearing_reference.cjs . > /tmp/venus-hearing.json
godot --headless --path Ports/Godot --script tests/journey/check_hearing.gd -- "$PWD/App/venus.json" /tmp/venus-hearing.json
```

The generator executes the same shipped JS and isolated safe-save read
adapter as the existing JS test suite. It independently reaches trial
from real `vStart()` for full, empty and single-proof preparations; no
editor seed is substituted. All cases are **hearing-local projections of
JS state**, not player saves. It resets only prior journal/note prose in
each independent probe, comparing all subsequent note/journal text by
hash. Two isolated witness-availability variations are specifically
labeled and are not asserted reachable via the route. No raw prose or
player data is serialized to the fixture; source content hashes and
choice/stamp/projection IDs are recorded. Fixed RNG 0.93 is used during the
prior route; every trial command is verified to consume zero RNG.

Pinned source checksums:
- `App/game.html`: ae97698633b095a71f7b195c028f2550dfc56664c031e5297bf415bf77d5e56b
- `App/venus.json`: 7ff549f9bb3eaba841068d8811297aac1e54017cf06040a40ab0449c28611ff9

Native headless result: 67 cases, 236 successful local transitions,
743 rejected commands, exact public view + hearing-local projection
hashes. The 45 unordered full pair combinations (15 per round) are all
covered. Eight verdict masks, reversed order, all three blank/partial
rounds, withdrawal/replacement, wholly unheld and one-proof routes,
witness absence and vow-name variants, and actual JS stale submit are
included. No claim of complete JS/Godot journey state parity or native
UI playability.
