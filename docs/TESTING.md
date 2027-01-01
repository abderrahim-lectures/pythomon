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

`playwright.config.js` uses `./e2e`, a 30-second timeout and one worker. This
bounds Pyodide startup load. Vite runs with `npx vite --port 4173 --strictPort`
and is reused outside CI.

## Vitest suite (Current)

`vitest.config.js` uses the Node environment and `tests/**/*.test.js`. The
suite has 153 tests in 22 files, all passing today. Tests stub `PM` and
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
| `tests/ai-adaptive.test.js` | Model lists; secure readiness; grounded deterministic merge; redacted failures; validated adaptive generation and unavailable-validation rejection. |
| `tests/question-story.test.js` | Every bank question's story contract; exact lesson outcomes; trainer chapters; prompt equality and AI story-drift rejection. |
| `tests/maps.test.js` | Rectangular maps and known tiles; walkable warps; return doors; gates; gym doors; objects and scripts; trainer content. |
| `tests/ui.test.js` | Empty and blank `say` resolve; normal text pages and waits. |
| `tests/dialogue.test.js` | Trainer and gym-leader lines are not repeated by scripts. |
| `tests/mastery.test.js` | Elo prediction and updates; BKT mode and posterior; topic independence; ZPD choice; event sanitization and bounds. |
| `tests/rng.test.js` | Seeded streams repeat; seeds diverge; int, pick, chance and fork contracts. |
| `tests/validation.test.js` | Distinct multiple-choice options and stdout matching; strict fill outputs; code tests; output normalisation. |
| `tests/battle.test.js` | Opening TAP damage, type effectiveness, incoming damage and early grace boundaries. |
| `tests/research-log.test.js` | Local xAPI-like persistence, anonymous actors, nested pause unions, storage limits, failed deletion and submission-only heuristic indicators. |
| `tests/research-export.test.js` | Anonymous JSON, CSV and TXT, filters, system metadata, elapsed/active/paused durations, response-text controls, safe AI counts and CSV formula safety. |
| `tests/research-summary.test.js` | Coarse anonymous AI aggregation, enum allowlist, hostile-field exclusion, minimum support, session filters, byte cap and input immutability. |
| `tests/research-recovery.test.js` | Crash recovery at the last action, session close at the 50-session cap and start events after deletion. |
| `tests/netbattle-research.test.js` | Host and guest each record only their own network turn, with no live network. |
| `tests/syntax.test.js` | Every JavaScript module in `src/` parses as an ES module in one Node process. |

## Playwright suite (Current)

The browser suite has 69 tests: 15 in `e2e/game.spec.js`, 3 in
`e2e/mobile.spec.js`, 3 in `e2e/ai-settings.spec.js`, 3 in
`e2e/ai-confirmation.spec.js`, 4 in `e2e/adaptive.spec.js`, 3 in
`e2e/challenge.spec.js`, 1 in `e2e/debrief.spec.js`, 1 in
`e2e/hotseat.spec.js`, 1 in `e2e/versus.spec.js`, 1 in
`e2e/title-mascot.spec.js`, 3 in `e2e/codex.spec.js` and 1 in
`e2e/balance.spec.js`, plus 3 in `e2e/regions.spec.js`, 12 in
`e2e/research-export.spec.js`, 3 in `e2e/research-events.spec.js`, 5 in
`e2e/adaptive-ai.spec.js` and 5 in `e2e/python-security.spec.js`.
Sixty-seven pass today; the two public-network
tests are skipped. The suite runs against the Vite dev server and uses
`window.PM`, debug fixtures and fixed waits.
`e2e/room.spec.js` and `e2e/netbattle.spec.js` are opt-in tests for the
two-peer Trystero room and the networked versus battle; they are skipped unless
`ROOM_TEST=1` or `NETBATTLE_TEST=1`, because public signalling is outside the
suite's control.

The browser suite also covers the nine underlayer regions and their gym topics in `e2e/regions.spec.js`, the shared move gate in `e2e/balance.spec.js`, the AI settings modal (storage, key isolation, the TEST KEY request, input blocking), the mastery event, BKT/Mastery and teacher screens, the seeded challenge replay, the hotseat duel, the free-text debrief, the title-mascot smoke and the Codex (54 lessons, the 54-skill tree and drill, the 20-chapter Story tab, one-at-a-time practice, a saved completion). The research suites check attempt history, mistakes, estimates, reflection origins, anonymous downloads, filters, preview equality, nested pauses and confirmed deletion. They also cover rapid menu input, dialog keyboard controls, failed deletion writes, back-forward cache restoration and unique co-op turn events. `e2e/ai-confirmation.spec.js` requires the startup click before game or AI use, covers Enter and reload, and checks keyless startup. `e2e/adaptive-ai.spec.js` proves that opening the dialog sends nothing, one model disables AI adaptation, two models receive only the previewed anonymous summary, and the separate generation action produces a validated question. It also covers consent revocation, deletion and category changes after analysis. `e2e/python-security.spec.js` covers direct and inherited network access, dynamic import, `pyodide_js` constructors, harness poisoning, forged replies, `json.dumps` and frame tampering, fresh workers and main-thread refusal. Benign Python runs prove that the security tests exercise the runtime. Generated starter code must use the worker-only runner. Full-deletion tests cover cancel, exact key removal, unrelated-key preservation, forced storage failure, page-hide, participant and multiplayer identity rotation, and locked controls during delayed identity cleanup.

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

## Review regression evidence (Current)

The repair plan and independent review reports are on
[research-ideas issue #2166](https://github.com/abderrahim-lectures/research-ideas/issues/2166).
The user journeys were direct: export without accidental identifiers, delete
with a reliable result, use the dialog by keyboard, and receive accurate event
histories.

- RED: the privacy run had three failures. Response copies exceeded 4,000
  characters, failed deletion returned success, and execution error text reached
  an anonymous export.
- RED: the dialog format stayed at `json` after ArrowDown. One wrong submission
  produced repeated-wrong and rapid-retry signals. A nested 130-second pause
  produced no long-pause signal.
- RED: a co-op turn produced two collaboration events. The failed-delete dialog
  showed no error.
- RED: the final audit reproduced system-only abandonment, focus escaping the
  dialog, a Codex fallback ranked under the old topic, zero restored question
  active time and a lost dialog pause.
- GREEN: `npm test` passed 153 tests in 22 files.
- GREEN: `npm run test:e2e` passed 67 tests and skipped two
  opt-in public-network tests.
- GREEN: `VITE_BASE=/pythomon/ npm run build` completed. A production preview
  with the same base loaded the pause menu and research store without browser
  or asset errors.

The tests guarantee the listed privacy, timing, keyboard, deletion and event
behaviors. Line coverage remains unmeasured because the project has no coverage
reporter. Real back-forward-cache navigation and public-network signaling are
outside these receipts; their event handlers and local turn logic have isolated
tests.

## Two-path AI adaptation evidence (Current)

RED came first: the anonymous-summary and AI-adaptive modules did not exist, a research logging exception interrupted mastery, and strict validation accepted duplicate options, missing fill outputs and one wrong accepted answer. Browser coverage was then added for consent-only sends and the two-step flow.

GREEN now covers 153 unit tests in 22 files, 67 passing browser tests with two public-network skips, and a production build with 79 modules. The AI tests use mocked providers and Python stdout. They cover payload exclusion, grounded deterministic merging, redacted provider errors, model configuration, exact preview bytes, no-request defaults and fail-closed validation. No live paid call ran.

An eight-worker browser run under heavy machine load timed out on page starts across suites. A single-page boot passed, and the full rerun with one worker passed all 67 browser tests. The earlier run was a resource failure, not an assertion regression.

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
