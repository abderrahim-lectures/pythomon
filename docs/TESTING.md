# Testing

Status: Current, Planned. Vitest and Playwright run today; planned sections
are labelled.

It covers what each layer proves, how to run the suites, the two current blind
spots, and the planned additions. [ARCHITECTURE.md](ARCHITECTURE.md) explains
the modules under test; [REPRODUCTION.md](REPRODUCTION.md) covers setup and
deployment.

## Commands (Current)

| Command | What it does |
| --- | --- |
| `npm test` | Run Vitest once. |
| `npm run test:watch` | Run Vitest in watch mode. |
| `npm run test:e2e` | Run Playwright; it starts Vite on port 4173. |
| `npx playwright install chromium` | Install the browser once. |
| `npm run generate:bank` | Validate `src/ai-bank.json`. |

`playwright.config.js` uses `./e2e`, a 30-second timeout, full parallelism and
`npx vite --port 4173 --strictPort`, reusing a server outside CI.

## Vitest suite (Current)

`vitest.config.js` uses the Node environment and `tests/**/*.test.js`. The
suite has 62 tests in thirteen files, all passing today. Tests stub `PM` and
sometimes `document`, then import the browser module for its side effects; no
browser is used.

| File | What it proves |
| --- | --- |
| `tests/challenges.test.js` | Selection fallbacks; unique ids and prompts; valid multiple-choice, fill and code shapes; the CPython audit below. |
| `tests/curriculum.test.js` | 6 parts, 18 regions and 54 unique lessons; sequential practice unlock; badge-gated moves; the gentle target band; save cleanup. |
| `tests/curriculum-bank.test.js` | Every new topic has one multiple-choice, one fill and one code starter; ids are indexed; a later tier falls back to the starter set. |
| `tests/story.test.js` | A prologue, 18 chapters and an epilogue; every chapter has an act, a title and substantial body text. |
| `tests/regions.test.js` | Nine underlayer maps, seventeen badges, a leader behind every new gym and the gate script. |
| `tests/practice-extra.test.js` | Apprentice and adept sets for all eleven new topics; ids are indexed; the novice set stays intact. |
| `tests/ai.test.js` | Static-bank fallback; used-id and code filters; bank status; prefetch without a kind; cached selection. |
| `tests/maps.test.js` | Rectangular maps and known tiles; walkable warps; return doors; gates; gym doors; objects and scripts; trainer content. |
| `tests/ui.test.js` | Empty and blank `say` resolve; normal text pages and waits. |
| `tests/dialogue.test.js` | Trainer and gym-leader lines are not repeated by scripts. |
| `tests/mastery.test.js` | Elo prediction and updates; BKT mode and posterior; topic independence; ZPD choice; event sanitization and bounds. |
| `tests/rng.test.js` | Seeded streams repeat; seeds diverge; int, pick, chance and fork contracts. |
| `tests/validation.test.js` | Multiple-choice stdout matching; fill acceptance; code tests; output normalisation. |

## Playwright suite (Current)

The browser suite has 39 tests: 15 in `e2e/game.spec.js`, 3 in
`e2e/mobile.spec.js`, 3 in `e2e/ai-settings.spec.js`, 3 in
`e2e/adaptive.spec.js`, 3 in `e2e/challenge.spec.js`, 1 in
`e2e/debrief.spec.js`, 1 in `e2e/hotseat.spec.js`, 1 in
`e2e/versus.spec.js`, 1 in `e2e/title-mascot.spec.js`, 2 in
`e2e/codex.spec.js` and 1 in `e2e/balance.spec.js`, plus 3 in `e2e/regions.spec.js`. It runs against the
Vite dev server and uses `window.PM`, debug fixtures and fixed waits.
`e2e/room.spec.js` and `e2e/netbattle.spec.js` are opt-in tests for the
two-peer Trystero room and the networked versus battle; they are skipped unless
`ROOM_TEST=1` or `NETBATTLE_TEST=1`, because public signalling is outside the
suite's control.

The browser suite also covers the nine underlayer regions and their gym topics in `e2e/regions.spec.js`, the shared move gate in `e2e/balance.spec.js`, the AI settings modal (storage, key isolation, the TEST KEY request, input blocking), the mastery event, BKT/Mastery and teacher screens, the seeded challenge replay, the hotseat duel, the free-text debrief, the title-mascot smoke and the Codex (54 lessons, the 54-skill tree and drill, the 20-chapter Story tab, one-at-a-time practice, a saved completion).

`e2e/game.spec.js` checks:

- the title loads without errors, and an arrow key moves the player;
- seventeen gyms are wired one per map in badge order; the north road is
  connected and each gate needs one more badge;
- every warp lands on a walkable tile; outdoor maps have one walkable area and
  walkable sources;
- the home pythomon gives one potion; a badge gate blocks travel until its
  flag is set;
- a malformed save loads, a save inside a wall respawns, and a gift is saved;
- the canvas fits with no sideways scroll, the Source stays reachable after
  Null, and multiple-choice options shuffle but still grade.

`e2e/mobile.spec.js` checks the touch hints (`A RUNS · B BACK`), the desktop
hints (`CTRL+ENTER · ESC`), and a 320-pixel phone with no clipping and a canvas
at least 240 pixels wide.

## Debug fixtures (Current)

`boot()` in `src/main.js` reads a `?debug=` query and builds a throwaway state
for one screen.

| Query | Sets up |
| --- | --- |
| `?debug=world&map=&x=&y=` | A `NOVA` state, Lv8 Zeroling, starter flag, named map and tile. |
| `?debug=battle&wins=&sp=&lv=&plv=&badges=` | The same state, a win count, a wild species and level, an optional player level (default 8) and a badge count that opens the later moves. |
| `?debug=title` | The title menu after 400 ms. |
| `?debug=tier&idx=` | The tier screen at an index. |
| `?debug=name&idx=&name=` | The name screen with a preset name. |
| `?debug=intro&say=1` | The intro; `say=1` adds Ada lines. |
| `?debug=pause&map=` | An apprentice state, two pythomon, badge 1 and items, then the menu after 350 ms. |
| `?debug=pc&id=&topic=&tier=` | A bank question after 450 ms, by id or by topic and tier. |
| `?debug=codex` | The Codex after 350 ms, on the first unfinished lesson. |
| `?debug=ending&credits=0` | The ending screen, with optional credits. |
| `?challenge=1&topic=&tier=&kind=&n=&seed=` | A seeded asynchronous challenge, with a share code. |

The world, battle, pause, pc, codex and ending fixtures set
`PM.world._suspendSave`, so they cannot overwrite a real save. They ship in the
production bundle; a query string is no security boundary. The other four
fixtures do not touch the save.

## The CPython bank-audit caveat (Current)

Two bank checks in `tests/challenges.test.js` call `python3` with
`execFileSync`. `hasPython()` gates both with `it.runIf`, so a machine without
Python skips them and still reports a pass.

The audit compares each multiple-choice run's stdout or `repr` with the answer
option. For fill it substitutes every accepted answer and compares the output
with the prompt's `output is ...` phrase, skipping that check when the phrase
is absent. For code it rebuilds candidates from starter and explanation and
checks only `func` mode or an explanation starting with `def` or `class`; 23
of the 33 code questions are covered.

Values cross as JSON, so dict keys arrive as strings. The audit uses local
CPython; the game uses Pyodide 0.26.4 and never exercises the worker. It proves
a reference answer matches, not that the blank has a unique solution.

## The malformed-save gym-fixture caveat (Current)

The malformed-save test writes `gym: {leader: 'rex1'}` inside `state`.
`loadGame` reads `gym` from the top level of the payload, so the nested value is
ignored and the invalid-leader branch is never exercised. It still proves field
clean-up for name, tier, party, map, position, potions and flags; the next
fixture covers the `lastCenter` fallback. Planned fix: add saves with a
top-level gym, one invalid and one valid leader.

## Coverage expectations (Decision)

There is no coverage reporter or threshold; `package.json` and
`vitest.config.js` have no coverage command. A passing run says nothing about
untouched lines.

- New pure logic (seeded RNG, adaptive model, protocol reducers, settings
  store) gets unit tests, with an 80 percent line target for the new module
  once `@vitest/coverage-v8` and `npm run test:coverage` exist.
- Browser-only behaviour (canvas, input, the Pyodide worker, visual
  regressions) gets Playwright coverage instead of a DOM mock.
- Every bug fix adds a regression test at the lowest layer that reproduces it.
- A map, save-field or bank change updates the matching current test.

Until coverage is wired, reviewers use the touched-module rule: a change
without a test needs a written reason in the pull request.

## Remaining tests (Planned)

The AI settings modal, adaptive event log with Elo and BKT, free-text debrief, seeded RNG, hotseat duel and title-mascot smoke now have tests. The live request was checked manually against the default free profile on 29 November 2026. Pixel baselines and a full Trystero stress run remain.

### AI settings (Current, Planned)

Settings are specified in [AI.md](AI.md).

- A `pythomon.ai.v1` round-trip for endpoint, key and model; malformed JSON is
  ignored; reset removes the item.
- The model is editable and defaults to `particle-ai/particle-1:free`; no
  vendor id is forced.
- A mocked `fetch` sees `/chat/completions` and the bearer header, and sends no
  vendor attribution headers.
- HTTP 429 or a network failure sets the cooldown and falls back to the static
  bank; a slow request aborts at 45 seconds.
- The key never appears in `pythomon.save.v1`, exports, logs or errors; the
  view masks it.
- Zod rejects a malformed stored object; the modal's keyboard and focus are
  tested in DOM or Playwright.

### Adaptive event log, Elo and BKT (Planned)

The model is specified in [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md).

- The event `{questionId, topic, tier, kind, correct, attempts, ms}` is written
  for correct, wrong-continued and wrong-retried answers; a cancel writes
  nothing.
- The log stays bounded and survives `cleanState`.
- Elo: predicted success stays in [0,1]; correct raises the rating, wrong
  lowers it, an upset moves more, and topics stay independent.
- BKT: parameters stay in bounds; the posterior updates after correct and
  wrong answers; the learning transition applies.
- Selection prefers 70 to 85 percent predicted success, takes the closest
  candidate outside the band, and falls back when the pool is small; it is
  reproducible under a seed.
- The progress view handles empty, one-topic and full logs.

### Debriefing (Planned)

- The screen shows topics and mastery change, the most frequent error with its
  explanation, and the player's next-step sentence.
- Empty and one-question logs render a useful message.
- The sentence has a length limit and round-trips through the save.
- It renders with the static fallback when no LLM is available, draws with
  `PM.ui`, returns to the world, and has a `?debug=debrief` Playwright check.

### Seeded multiplayer (Planned)

The design is in [MULTIPLAYER.md](MULTIPLAYER.md).

- Same seed, same stream; different seeds diverge; `int`, `pick`, `chance`
  and `fork` have cases.
- No `Math.random` in gameplay modules, checked by a scan or lint rule.
- Option shuffle, encounter, damage and enemy move are reproducible.
- Hotseat turn order and phase rejection.
- The reducer rejects a wrong turn, player, stale sequence or duplicate, and
  accepts a rejoin snapshot.
- A masked question hides the answer, accepted fills and expectations.
- An async token round-trips; a bank-hash mismatch is rejected.
- The Trystero adapter is mocked; CI opens no connection.

### Title-mascot visual regression (Planned)

- A canvas hash or screenshot of the title at a fixed viewport and device
  scale.
- A second title baseline at phone width.
- A finale baseline that still shows Ouroboros.
- An explicit baseline update step for deliberate art changes.

Pin Chromium and the viewport, and compare the game canvas rather than page
chrome, because canvas text and anti-aliasing vary by platform.

## Writing a new test (Current)

Stub `PM` and `document` before importing a browser module. Mock `fetch`. Use
the debug fixtures and keep `PM.world._suspendSave` in place. Prefer
`waitForFunction` on a state property over a longer wait. Give a seeded feature
a seed in its test. The suites support this set's claims; learning is measured
by the evaluation protocol in [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md#evaluation-protocol-planned);
[COURSE_CONTEXT.md](COURSE_CONTEXT.md) frames the pedagogy.
