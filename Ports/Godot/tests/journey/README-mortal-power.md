# Third and fourth complete native endings: Mortal and Power

Private P2a source reference `dbd318521eda8f0247fc14cfa5332a0138e49683`.
Narrow follow-up to the two verified native Salvation and Sacrifice
routes; no original prose, rules, balance, or ending definitions changed.

## Native source routes

- **Mortal**: same genuinely replayed native G2 chapter-one terminal,
  actual beginArc, four original family livelihoods/seasons, paid levy,
  sea truthful reunion and actual `p2.call/farewell` source condition.
  Source family home variant from `continuity.home.family`, original
  terminal scene `p4.final.mortal` despite actual `arc.part=2`,
  consent 1, score remains initial -4 (no hearing occurred), five
  actual companion fates, eligibility false/tag null and empty
  inheritance outlook. No combat or artificial later chapter.
- **Power**: same actual positive-hearing Salvation sequence through
  all six evidence, score +6 and same 13 exact proved encounter
  commands. Existing regent deal and source political stat qualify
  `p4.choice/control` and `p4.control/rule`. Original source action
  `rule` sets autonomyIntact false; source consent still 3 (do not
  invent closed consent or willing consent), source `power` final,
  five actual fates and inheritance `dominion_backlash` eligible true.

Changes are narrow isolated replacements to the frozen Sacrifice
candidate: `middle.gd` enables only the actual four-family/paid-levy/
truthful-reunion farewell profile and source family home final view;
`late.gd` enables control/rule only for the proved positive/regent
profile and reads original Power epilogue/fates/echo;
`state.gd` extends the exact shared final synchronization to these
two actual endings. Encounter module unchanged. Other source farewell,
control or route choices remain displayed with actual condition hints
and visibly disabled pending proof; no rewind/save jump or arbitrary
state entry.

## Reproduce

With actual candidate JS and portable snapshot built, from root:

```sh
node Ports/Godot/tests/journey/generate_mortal_reference.cjs . > /tmp/venus-mortal.json
godot --headless --path Ports/Godot --script tests/journey/check_mortal.gd -- "$PWD/App/venus.json" /tmp/venus-mortal.json
node Ports/Godot/tests/journey/generate_power_reference.cjs . > /tmp/venus-power.json
godot --headless --path Ports/Godot --script tests/journey/check_power.gd -- "$PWD/App/venus.json" /tmp/venus-power.json
```

Both fixtures are default **hash-only** actual compiled JS command
oracles; native runs consume only source selectors and construct every
state through real native G1/G2/G3 reducers, no JS seed/saved state.
Every full top-level group, entire canonical portable state fingerprint
and source view/final five fates and inheritance hash match. Existing
Salvation/Sacrifice full native tests, original state 17-entry/198/14
and middle native 29+42 tests also re-pass on the exact replacement
modules. Both new fixtures byte-identical on regeneration.

- **PASS complete genuine native Mortal**: 29 chapter-one + 24 actual
  journey commands, 40 denied, actual family farewell, consent1 and
  inheritance false. Ending view hash
  `847e93736d18c61b736db240580a025a62b64c94e3caf84279d055f59de5456d`.
- **PASS complete genuine native Power**: 29 + 42 + 32 actual
  commands, 13 combat turns, 169 denied, six proof score +6,
  actual control/rule, consent3, inheritance true.
  Ending view hash `418b0418feddddd724148a8caf188d9dc98cddbde02a24182dbd9062fbbef855`.

Only these four source routes have complete native proof in this
candidate. Other endings/combat/rewind remain gated. No raw player
data or original manuscript is used; optional source-probe fixtures
are local-only and never committed. Actual UI/save proof separate.
Pinned App/game.html SHA ae97698633b095a71f7b195c028f2550dfc56664c031e5297bf415bf77d5e56b,
App/venus.json SHA 7ff549f9bb3eaba841068d8811297aac1e54017cf06040a40ab0449c28611ff9.
