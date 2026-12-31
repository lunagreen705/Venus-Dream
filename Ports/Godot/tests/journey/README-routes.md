# G3a route outcome and inheritance evaluator

Independent read-only native candidate for P2a commit
`dbd318521eda8f0247fc14cfa5332a0138e49683`. Not a playable native route,
an endpoint unlocking command, or a completed ending transition.

## Behavior and source

`runtime/journey/routes.gd` ports the pure `resolveRoutes` contract from
`Source/routes.js` exactly: six source credits, one -2 forced-name/cult
penalty (not cumulative), closed-consent veto, first-chapter Milo
standalone ending, willingness, existing ordered ending predicates,
desecration-over-possession priority under the veto, extension flags,
and inheritance eligibility. The ten ending rows and 50 companion
passages are read directly from `content.journey.routes`, not authored
again. The four inheritance profiles come from
`content.journey.continuity.seeds`: source tag, ordered crisis IDs and
only those fronts actually defined (three profiles omit fronts; JS
spread yields an empty object). No new endings, fates, crises, tags,
fronts, or narrative are created.

Construct the evaluator with the already hash-verified portable book.
`resolve(state, proposed_args=null)` returns
`{ok:true,outcome,error:"",scope:"route-evaluation-only",requiresWorldSync:true}`
on valid authoritative state; `outcome` matches source
`{id,breakdown,points,companions,ext_flags,Arc2_WorldSeed}`.
Null ID / eligible null means unresolved; eligible false means ending
without an inheritance tag (including Milo); true carries the exact
defined tag. A current final's recorded `arc.final` must agree with its
evaluated ID. Unsupported or malformed source/state fails closed. Reads
the real first-chapter consent/source ledger, four hidden stats, blank-note
provenance and actual continuation `arc.args`. These groups must be
populated by verified upstream logic, not reconstructed from guessed
facts. Sparse optional flags follow JS semantics; required
`autonomyIntact` and `weirDestroyed` must explicitly exist.

Prospective arguments are the complete candidate `{...arc.args,...args}`
of the actual source's `take` logic, supplied by the trusted journey host;
omitting existing facts is rejected. Only supported source fields/types
are evaluated. This internal pure function is **not** proof that a choice
is offered at the current scene; the source's scene-level gates and
actual selector must still be independently checked. The host must not
expose speculative outcome companion passages or inheritance spoilers
before a valid chosen ending. No method assigns `arc.final`, changes
state, grants a command, sets `world_seed`, rewinds, synchronizes
`PartyAndCast`, commits a save or performs other world hooks. Those remain
the existing journey host's responsibility (`syncArc`, `sync374`,
`journal337`, anchor management, and actual scene/choice execution).
In particular the sacrifice's extra companion/ANT_06 reaction and
epilogue text variants are not inferred in this evaluator.

## Actual JS oracle and native test

From repository root after producing the pinned generated game and
portable snapshot:

```sh
node Ports/Godot/tests/journey/generate_routes_reference.cjs . > /tmp/venus-routes.json
godot --headless --path Ports/Godot --script tests/journey/check_routes.gd -- "$PWD/App/venus.json" /tmp/venus-routes.json
```

Generator runs the exact actual `Source/test3743.cjs` **game** verifier
with capture-only instrumentation. Its original assertions/choice
sequences are intact; no source file changes and no direct player data
read. It checks its expected predecessor source snippets before
instrumentation. This invocation runs the real compiled JS game
verifier, not the separate editor-generated HTML verification. Uses
existing deterministic test helpers and catches actual offered choice
IDs when a final is chosen. Also captures all ten absent-choice probes
using the source's prospective arguments, Milo, and all four actual
rewind states. Rewind examples only check the resulting pure evaluation,
not native rewind support. It adds 19 labeled isolated changes to
actual-source-derived inputs to verify exact threshold edges, willingness,
veto/penalty priority, and source hidden override behavior. Those are
not claimed to be reachable playthroughs.

Fixtures save only scoped input fields, IDs, booleans, numbers, and
SHA-256 passage hashes (no raw outcome prose or save). Native test
compares all outputs, including per-fate and per-front text hashes,
extension flags and tri-state inheritance. Tests immutable input,
returned-map independence, missing provenance, missing prior route
facts, false recorded ending, unsupported scene/flags, and missing
source routes/seeds.

Pinned files:
- `App/game.html`: ae97698633b095a71f7b195c028f2550dfc56664c031e5297bf415bf77d5e56b
- `App/venus.json`: 7ff549f9bb3eaba841068d8811297aac1e54017cf06040a40ab0449c28611ff9
- `Source/test3743.cjs`: e15c55e0e7a66e011047043c5d237a542dc81a225d69cd1a047fcca69333f8da

Native local proof: 54 exact source-conditioned outcome evaluations, 50
actual final fate passages, 16 rejected malformed states, zero journey
transitions. Deterministic oracle byte-identical on regeneration.
