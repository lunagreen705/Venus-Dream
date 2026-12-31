# G3a first four seasons: independent native travel reducer

Private P2a reference `dbd318521eda8f0247fc14cfa5332a0138e49683`.
This source-derived module is not a playable native route and must not
be connected to a save/UI without the common journey transaction.

## Local scope and evidence

The `runtime/journey/travel.gd` RefCounted module preserves the source
`campaign.js` branches from `out` through the fourth `feast`, including:

- original cart/escort condition and gold/stress effect, all four
  livelihood choices and income RNG, forge and god choices, three-season
  settled/created-god flags;
- source four dates and four feast dates, stage change, two main and
  two short actions per season, unique chores, early/late tale entry,
  all eight story IDs, existing witness-dependent prose from
  `continuity374.js`, ordinary tale outcomes, skipped quest letters;
- actual source notes and journal order, family/chores/attributes and
  gold/stress/reward changes; the existing summer cache and autumn
  barter/neighbor evidence, and exact cargo tick for main actions versus
  seasonal rollover (`relics372.js` `after372`);
- actual source `journey375.js` scene/choice IDs, ordered choices,
  source hints/warnings, unavailable thresholds, evidence of missed
  appointments, and existing dialogue/cast/portrait/art. No new prose,
  rules or balance changes. Literals in the original campaign source
  are reproduced exactly; story-table fields are read from the book.

`view(state)` produces `{ok,scene,error}`. `apply(state,selector,rng)`
accepts only exact available, supported source selector
`{kind:"choice",choiceId:...}`, and returns a cloned
`{ok,state,error,rngCalls,requiresWorldSync:true,scope:"four-seasons-local-only"}`.
Every valid local result must still go through the shared
`journal337/syncArc/sync374` transaction before publication. It requires
a validated real beginning-of-journey state, complete source clock,
witness and cargo fields, and rejects editor samples, project author
overrides, unknown scenes, inconsistent dates/budgets/prior quests,
invalid selectors and missing RNG. No standalone state manufacture,
fake chapter-one entry, restoration or save.

Two tale choices start encounters 1 and 2. Those choices are **still
visible exactly where the actual source offers them**, but module marks
unsupported and cannot execute them. The optional field entrance and
any active optional cargo page or pending wine/clay penalty are also
unsupported; no silent omission of a side effect. Fourth feast's
actual ledger/cache/barter/collector/coinPass/night offer gates are
preserved in view, with all levy/handoff commands explicitly unsupported.
No levy, combat, later travel, or final route assignment here.

The reducer owns full `arc`, `gold`, `hidden`, `hp` groups locally.
The actual compiled JS transitions also change exactly five verified
host-projection groups: `Arc1_Meta`, `Knowledge`, `PartyAndCast`,
`VenusState`, `WorldState`. The local reducer must leave those groups
unchanged, not publish stale copies as finished game state. All other
full JSON-defined groups match JS exactly in tests. The oracle records
**every** actual JS top-level group hash, including the deferred groups,
for later full host tests. Source-generated optional undefined fields
are compared in their portable JSON representation, not guessed.

## Reproduce

After building pinned `App/game.html` and `App/venus.json`, repository
root:

```sh
node Ports/Godot/tests/journey/generate_travel_reference.cjs . > /tmp/venus-travel.json
godot --headless --path Ports/Godot --script tests/journey/check_travel.gd -- "$PWD/App/venus.json" /tmp/venus-travel.json
```

The generator reaches actual starts through full `vStart()` first-chapter
choices (the existing P2a fresh-route trace) and independently through
existing test372 helpers from ordinary base/dream1 choices for several
witness/coin branches. Like test3743, it tests four work types through
four seasons, early/late/missed tales, short actions and varied income.
Every native seed is a synthetic state produced by actual game choices,
not an editor seed, manufactured native route, or player save. The
local temporary fixture contains complete synthetic source-generated
state only to compare full state-group hashes; it can include in-game
journal text and must be **regenerated locally, not committed or
distributed**. No original manuscript or player data is read. The safe
save adapter permits only empty temporary save containers.

Fixed 0.93 RNG and isolated actual income tests 0 and 0.999. Exact RNG
call counts; no RNG consumption for forged or unsupported commands.
Actual scene view text/choice/hint/warning hashes and all owned plus
unchanged state-group hashes match. Native result: 58 cases, 263 local
transitions, 526 blocked commands, exact source date/quest progression
within this domain, five host-projection groups deferred. Not complete
JS/Godot playthrough parity.

Pinned artifacts:
- `App/game.html`: ae97698633b095a71f7b195c028f2550dfc56664c031e5297bf415bf77d5e56b
- `App/venus.json`: 7ff549f9bb3eaba841068d8811297aac1e54017cf06040a40ab0449c28611ff9
- `Source/test3743.cjs`: e15c55e0e7a66e011047043c5d237a542dc81a225d69cd1a047fcca69333f8da
