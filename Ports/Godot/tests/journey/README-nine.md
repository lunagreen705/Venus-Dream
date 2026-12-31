# Nine original complete native routes (P2a parity)

Private source reference `dbd318521eda8f0247fc14cfa5332a0138e49683`.
The original story, route predicates, combat formulas, evidence budget,
scene and asset IDs, source text and final fates are unchanged.
Nine existing endings now have whole native reducer paths from real
native first-chapter commands, not state seeds, fabricated choices, or
unimplemented scene jumps. The tenth (Desecration), needs independently
proved native chapter-one blank-note provenance and its own chain.
This is not a claim every alternative action, boss, rewind, editor
mode, save migration, or UI route has been completed.

## New source branches in this stage

Possession and Fanaticism previously proved from actual pilgrimage
profile (see README-control-variants). The new context1 path is the
**actual native-capable G2 reversed ending** from the existing
departure verifier's context1, with its own prologue/career/motive/
prelude/exit choices, attributes and source consent credit. No borrowed
terminal state from the other route. All full-state hashes are checked.

- Pure Love: actual context1 reversed ending, full six-proof +6 hearing,
  actual mediate road, original two encounters (4 and 8), genuine consent
  4 and sheAgrees, source release destroys weir and yields original
  `pure_love`, eligible `mortal_venus_post_weir`, actual future crises
  and five defined companion fronts.
- Mutual Fall: same actual context1 chapter-one and hearing, actual
  aid/snowline path with all three safe commands and **12 source days**,
  actual snow guide/ally and cover projection; original two encounters
  with independently exact context profile, genuine consent 4 and
  sheAgrees, source close yields original `mutual_fall`, eligibility
  false and null tag. No forced willingness or snow/road conflation.
- Godslayer: actual context1 road/positive proof path, source choice
  throne, independently tested original n9 encounter with actual
  consent4 warmth, eight real turns, source burn yields `godslayer`,
  eligible `godless_first_spring` plus original extension flags and
  actual fates/echo.

`runtime/journey/late.gd` and `state.gd` exact source options and world
projections extend the four-stage candidate to the five additional
routes. Source snow/road clock, custody, reward, actual ending,
willingness and inheritance gates preserve the original rule. The
latest QA `encounters.gd` adds strictly verified context1 profiles for
4/8 and 9, retaining proven positive and negative prior profiles. No
alternative unproved combat profile accepted. `middle.gd` unchanged
from four stage. Source-visible unproved actions and rewind remain
disabled. Actual UI controls and save replay need their separate
approved tests.

## Native hash-only source oracles, reproduce:

For any named route after building actual JS and portable snapshot:

```sh
for route in possession fanaticism pure_love mutual_fall godslayer; do
  node "Ports/Godot/tests/journey/generate_${route}_reference.cjs" . > "/tmp/venus-${route}.json"
  godot --headless --path Ports/Godot --script "tests/journey/check_${route}.gd" -- "$PWD/App/venus.json" "/tmp/venus-${route}.json"
done
```

Default fixtures contain only source selectors and hashes. Native
commands genuinely construct the prior state from G1 to G2 terminal
and actual G3 entry, and all subsequent state through the same source
rules. Every full group and entire canonical state fingerprint
matches the original generated JS at every command. Each actual
ending's text, fates and inheritance outlook also hash-identical.
Separate QA context1/throne tests cover actual battle views and
mechanics. Fixture optional local-probe mode is only for isolated
actual JS-source input verification and can include in-game journal
strings; never commit it, any player save, source manuscript, or raw
logs. No player data read.

Latest all-nine native full-regression results on these exact
replacement modules; all actually end at original source ending:

| Route | Actual commands G2 + before verdict/through ending + later | Battle turns | source trust | source consent | eligible | denied |
| --- | --- | --- | --- | --- | --- | --- |
| Mortal | 29 + 24 | 0 | -4 initial (no hearing) | 1 | false | 40 |
| Power | 29 + 42 + 32 | 13 | +6 | 3 | true | 168 |
| Salvation | 29 + 42 + 31 | 13 | +6 | 3 | true | 166 |
| Sacrifice | 29 + 32 + 31 | 13 | -4 | 3 | false | 153 |
| Possession | 29 + 43 + 32 | 13 | +6 | 0 | true | 170 |
| Fanaticism | 29 + 42 + 32 | 13 | +6 | 3 | true | 168 |
| Pure Love | 29 + 42 + 31 | 13 | +6 | 4 | true | 166 |
| Mutual Fall | 29 + 42 + 31 | 13 | +6 | 4 | false | 165 |
| Godslayer | 29 + 42 + 40 | 21 | +6 | 4 | true | 201 |

Actual context1 final view SHA:
- Pure Love 207fe9479ac744c7c66b51b85aba1b0687f426867d6b8d2c263712ab0016ad4d
- Mutual Fall eba78d4e830432a09d72c21d4ceba8513fabf29f7d2bd79843f8121db10fa946
- Godslayer f77686eb7466e96fb967510d1560079c694a6b55ba279211148331509b1986af

Each actual route's supplied RNG is 0 during these proved battle
commands, with fixed real source helpers; no skip or fabricated roll.
Source artifacts App/game.html SHA
ae97698633b095a71f7b195c028f2550dfc56664c031e5297bf415bf77d5e56b,
App/venus.json SHA
7ff549f9bb3eaba841068d8811297aac1e54017cf06040a40ab0449c28611ff9.
