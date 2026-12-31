# Second complete native route: real negative hearing → Sacrifice

Private P2a source reference `dbd318521eda8f0247fc14cfa5332a0138e49683`.
This is the second complete source-derived native route, beside the
previous positive-hearing Salvation route. Not all ten original
endings or all combat choices. No new story, balance, flag, ending,
asset ID, guessed transition or test-state shortcut.

## Scope compared to first route

- Same **actual native** G1/G2 original peaceful departure and real
  retained-prayer terminal. The supported G2 departure route requires
  retained prayer; thus this honest negative route has **one actual
  held exhibit** (`prayerKept`), not zero. Transferred-prayer native
  departure is not claimed here.
- Four actual family seasons without autumn neighbor, actual paid
  ledger tax, actual pre-hearing route, no preparation actions.
  All three source pass/leave-blank commands, score -4, flipped false,
  antagonist verdict regent/retained. No reconstruction of missing
  proof or forced answer.
- Exact same source encounters 4 and 8 with the actual **negative**
  route profile and 13 source-supported turns, preserving the original
  combat arithmetic. The proven profile includes correct proof
  provenance/order, blank verdicts, allies, cargo tick and actual
  rewards/fates. Other profiles and choices remain unsupported.
- Actual wax-clue, held→released 734 letter, road mediation and three
  safe moves, actual giant fight and Cassius/hearth/answer; source
  `replace` choice satisfies original Sacrifice condition with actual
  Cassius. Consent remains 3. Final source fates and epilogue,
  `Arc2_WorldSeed.eligible=false`, tag null and empty future crises/
  fronts, PHL `ally_staff_engraved` and projected ANT_06 `released`.
  The last two are original `sync374` effects, not invented arc flags.

Narrow isolated replacements to already-reviewed Salvation baseline:
`runtime/journey/middle.gd` enables the source-proved paid ledger
alternative; `late.gd` admits the exact negative hearing/replace final
route alongside the original positive route; `state.gd` projects
the exact two final identities and original Sacrifice reaction;
`encounters.gd` QA negative profile gate uses unchanged mechanics.
All other unproved branches remain source-visible but disabled.
Native host/save still requires actual replay-backed eligibility
and separate UI/save tests. No JS state import as playable.

## Reproduce both complete native proofs

From repository with generated actual JS and portable snapshot and
previous reviewed G2/G3 dependencies:

```sh
node Ports/Godot/tests/journey/generate_sacrifice_reference.cjs . > /tmp/venus-sacrifice.json
godot --headless --path Ports/Godot --script tests/journey/check_sacrifice.gd -- "$PWD/App/venus.json" /tmp/venus-sacrifice.json
node Ports/Godot/tests/journey/generate_late_reference.cjs . > /tmp/venus-salvation.json
godot --headless --path Ports/Godot --script tests/journey/check_late.gd -- "$PWD/App/venus.json" /tmp/venus-salvation.json
```

The default oracle is strictly hash-only, no fixture state, raw
narrative, manuscript, or player save. The native test genuinely
constructs the entire state from actual G1/G2/G3 reducers, supplying
only source selectors, then verifies every full source top-level group
and whole-state fingerprint. Expected source noncombat/final views
are hashed, and the QA's independent negative/positive combat modules
also pass their original source view hashes and mechanics.

**PASS complete genuine native Sacrifice route**: 29 chapter-one +
32 pre-verdict + 31 later commands (13 encounter turns), blank ×3,
score -4, consent 3, actual Sacrifice, inheritance false, every group and
entire fingerprint exact; 154 rejected commands. Actual ending view SHA
`0aaf76842bfdcec8190bce1baaadbd5a3b74782436e6f7043d409041059a3fb2`.
Previous native Salvation also re-passes 29 + 42 + 31 actual
commands on this same candidate (167 rejects because paid ledger now
properly supported). Earlier entry/state and middle checks rerun.

For independent noncombat probes only, generator option
`--local-probes` emits actual JS-generated post-encounter and encounter
start state for independent parity tests (`check_sacrifice_probes.gd`,
QA negative combat test). **Not native player seeds**. Those local
temporary fixtures can contain source journal strings; never commit
them, or distribute raw logs. No actual user save is read. Default
hash-only oracle regenerates byte-identically.

Pinned source:
- `App/game.html`: ae97698633b095a71f7b195c028f2550dfc56664c031e5297bf415bf77d5e56b
- `App/venus.json`: 7ff549f9bb3eaba841068d8811297aac1e54017cf06040a40ab0449c28611ff9
- prior Salvation encounter module: e8e0c83d4961bce7689ad952f8ab93fa2bea1e107822dcc801725cc9229ba95a
- QA exact negative+positive profile: c2e1803daf34bb8944b522efb0c55b7d9c58790a16093764b15747ade7ae385a
