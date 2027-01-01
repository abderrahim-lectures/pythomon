# Application Audit — 29 November 2026

This audit covers the running game, the browser build and the documentation. It
records what was tested, what failed, what was fixed during the audit, and what
remains open. It is a dated snapshot, not a promise that every later change has
been re-checked.

Status: Historical for this run. The commands are Current.

## Post-audit build

After the audit, the same day, three pieces were implemented:

- `src/regions.js` adds the nine underlayer maps, nine leaders, badges 9 to 17
  and their short scenes.
- `src/practice-extra.js` adds apprentice and adept question sets for the 11 new
  topics, 66 questions.
- The Codex has a SKILLS tab with a drill that runs one multiple-choice, one
  fill and one code question and secures the skill on two correct answers.

The automated counts after that build are 62 unit tests in 13 files and 39
browser tests (37 pass, 2 opt-in skipped). The open items below describe the
state during the audit; the current curriculum status is in
[CURRICULUM.md](CURRICULUM.md).

## Scope

- Unit tests with Vitest.
- Browser flows with Playwright at 1280 by 800 and 320 by 640.
- Production build and keyless build.
- Screens: title menu, overworld, pause, skills, teacher pages, Codex lessons,
  Codex story, AI settings, battle menu, move menu, question screen, debrief,
  versus and ending.
- AI configuration: default endpoint and key, TEST KEY, live free-model
  request, invalid-key path and timeout path.
- Curriculum and story data: 54 lessons, 20 chapters, practice gating.
- Battle balance: both sides use the same move gate; early enemy damage grace.
- Documentation links, test counts and the combined PDF.

Not in scope: a screen-reader audit, real phone hardware, a multi-day
playthrough and a classroom trial.

## Environment

| Item | Value |
| --- | --- |
| Date | 29 November 2026 |
| Node | 22.22.1 |
| Package manager | npm |
| Browser | Playwright Chromium |
| Viewports | 1280 by 800 desktop, 320 by 640 phone |
| AI endpoint | `https://openrouter.ai/api/v1` |
| Model | `particle-ai/particle-1:free` |
| Local key | `.env` under `KEY`, never committed |

## Automated results

| Check | Result |
| --- | --- |
| `npm test` | 56 tests in 11 files, all pass |
| `npx playwright test` | 35 tests: 33 pass, 2 opt-in network tests skipped |
| `npm run build` | Passes; 70 modules; about 305 kB JavaScript before gzip |
| `E2E=1 npm run build` | Passes; the keyless build has no key in `dist/` |
| `docs/PYTHOMON_DOCS.pdf` | Compiles at 105 pages with XeLaTeX |
| Relative documentation links | All resolve |

The opt-in tests are `e2e/room.spec.js` and `e2e/netbattle.spec.js`; they run
only with `ROOM_TEST=1` or `NETBATTLE_TEST=1`. Both passed in earlier manual
runs with public Trystero signalling, but they remain outside the default
suite because public signalling is not under the project's control.

## Screen audit

| Screen | Desktop | Phone | Finding |
| --- | --- | --- | --- |
| Title menu | Pass | Pass after font and row-height fix | The phone menu touched its bottom border; the title menu now uses a smaller touch font and 13-pixel rows. |
| Overworld | Pass | Not changed | Map and HUD draw at the device resolution. |
| Pause card | Pass | Pass after vertical spacing fix | `ADAPT 85` is visible; the item line no longer touches the card border. |
| Skills | Pass after pagination | Pass | The two-column 17-topic layout overlapped labels and scores. It is now one column, eight topics per page, three pages, with accuracy and a bar. |
| Teacher | Pass after pagination | Pass | The two-column rows overlapped. It is now six topics per page, three pages, left and right to change page. |
| Codex lessons | Pass | Pass | All 54 lessons list and scroll; selected lesson text fits. |
| Codex story | Pass | Pass | All 20 chapters read; inline code renders in a separate style. |
| AI settings | Pass | Pass | Status, adaptive line, fields and TEST KEY fit; the backdrop is dimmed without blur. |
| Battle menu | Pass | Pass | At five badges the player sees TAP, PUSH and BREAK. |
| Move menu | Pass | Pass | The move panel and power panel fit. |
| Question screen | Pass | Pass | Long code wraps; no text crosses a box border. |
| Debrief | Pass after footer move | Pass | The saved note line was touching the frame; it moved up. |
| Versus | Pass after HP-row fix | Pass | Names no longer collide with level text; HP and level share the lower line at 5 pixels. |
| Ending | Pass | Pass | Credits and prompt fit. |

The canvas now renders at `160 * round(cssScale * devicePixelRatio)` by
`144 * round(cssScale * devicePixelRatio)` and uses a matching context
transform. This removed the soft text on high-density displays. The CSS
`image-rendering: pixelated` rule stays as a fallback.

The modal backdrop no longer uses `backdrop-filter: blur`, so the game behind
the Codex and AI settings stays readable while the panel is open.

## AI audit

### Default and TEST KEY

At audit time the local `.env` key was picked up by `vite.config.js` as
`VITE_AI_KEY`. That path was removed after the audit; the app now bundles no
key. During the audit, `PM.ai.status()` reported:

```text
enabled: true
hasKey: true
endpoint: https://openrouter.ai/api/v1
model: particle-ai/particle-1:free
```

`TEST KEY` sends `Reply with the single word ok.` with `max_tokens: 16`. A live
run against the default profile returned:

```text
ok: true
status: 200
ms: 1400
```

The button does not save the form. A separate test fills an endpoint, key and
model, clicks TEST KEY, sees a 200 reply, and confirms that
`pythomon.ai.v1` is still absent. The same test confirms that the request body
uses the model typed in the form.

Failure paths:

- No key on a non-local endpoint: `KEY FAILED · No key for this endpoint.`
- 429 or 5xx: the provider message is shown in the error line.
- A request that never answers: aborts after 20 seconds.
- A local endpoint such as `http://localhost:1234/v1` can be tested without a
  key.

### Free-model comparison

Every model on OpenRouter's free list was sent the game's real question
prompt. The run is repeatable with `npm run check:free-models`.

| Model | Result |
| --- | --- |
| `particle-ai/particle-1:free` | Passed; 3 questions; about 3 seconds |
| `nvidia/nemotron-3-ultra-550b-a55b:free` | Passed once; timed out later |
| `nvidia/nemotron-3.5-lightning:free` | JSON truncated |
| `nvidia/nemotron-3.5-super-vl:free` | JSON truncated |
| `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free` | JSON truncated |
| `google/gemma-4-26b-a4b-it:free` | HTTP 429 upstream |
| `google/gemma-4-31b-it:free` | HTTP 429 upstream |
| `baidu/ernie-5.5-flash-preview:free` | JSON truncated |
| `liquid/lfm-3-1.7b:free` | HTTP 429 |
| `recursive/flint-v1.0:free` | Timeout |

The game client returned a valid batch of one multiple-choice, one fill and one
code question from the chosen model. The batch is cached and used on later
battles; the first battle can still use the static bank while the batch arrives.

A live question carries `AI` before its topic chip on the question screen; a bank question does not. A generated code question carries a `solution` field. Without it, the
executable validator ran the starter with `____` still in it and rejected every
generated code question. The prompt now requires `solution`, and the validator
runs that completed program.

## AI adaptation and privacy audit

Two adaptation paths are explicit. Answers update saved Elo and BKT mastery for
static selection. The optional AI path sends only a coarse anonymous summary
after preview and consent, merges two valid model analyses, and generates one
question through worker-backed executable validation. `ADAPT AI` distinguishes
these questions from ordinary AI generation.

The summary uses enum values, count and duration buckets, rounded estimates and
a 4,096-byte cap. Raw xAPI events, participant/session ids, timestamps, answers,
code, reflections and credentials stay out. Consent is required again for
generation. Selection changes and deletion clear pending analysis, and stale
completions are discarded.

Generated Python uses `PM.py.runUntrusted`: main-thread execution is refused and
each untrusted run gets a fresh worker. The worker returns stdout and actual
values; trusted code compares them with the original expectations after the run.
Pyodide receives an empty JavaScript global. Both JavaScript modules are
unregistered. Network channels, `postMessage` and dynamic evaluation are
disabled across the worker prototype chain. Browser regressions cover direct and
inherited fetch, dynamic import, constructor access, harness poisoning, forged
replies, `json.dumps` and frame tampering. Benign Python runs prove that the
tests exercise the runtime. Multiple choice requires four distinct options; fill
requires an expected output and every accepted answer must produce it. Cache
collisions preserve the validated adaptive replacement, and local used-id and
code history rejects duplicates without entering provider prompts.

Every question has a story contract from the curriculum. Codex uses the exact
lesson outcome; battles use the trainer or map. Both AI paths must preserve it.
A saved key requires **I UNDERSTAND · CONTINUE** on every load before game or
AI use. Full deletion removes the save, research log, AI configuration and sound
preference after confirmation. It verifies all removals and reports any failure
without claiming success.

## Adaptive and battle balance audit

The pause card shows a green `ADAPT` line and the current target rate. The
SKILLS and TEACH screens show `ADAPTIVE ON` in their headers. The AI settings
panel shows `ADAPTIVE LEARNING ON · TARGET 85%`.

The move gate was one-sided when first added: the player had TAP only while
enemies still used PUSH and BREAK. The fix:

- `availableMoves(mon)` is shared by both sides.
- TAP is open from the start, PUSH after badge 2, BREAK after badge 5.
- Enemy damage has a grace factor: 0.55 before badge 2, 0.85 before badge 5,
  then 1.0.
- `e2e/balance.spec.js` checks the player menu at 0, 2 and 5 badges.

Remaining limit: the grace factor is a single multiplier; trainer teams still
run two to three levels above the player. A longer balance pass should use
simulated battles at each gym rather than a hand-set multiplier.

## Curriculum and story audit

| Check | Result |
| --- | --- |
| Parts | 6 |
| Regions | 18 |
| Lessons | 54 unique, 3 per region |
| Lesson text | Every lesson has a title, a learner outcome, an idea, an example, a slip and a try task |
| Practice unlock | Lesson 1 open; each later lesson opens after the previous one is complete |
| Starter bank | One mc, one fill and one code question for each of the 11 new topics |
| Story | Prologue, 18 chapters, epilogue; every chapter has an act and body text |
| Story generation | `npm run build:story` writes `src/story-data.js` from `docs/STORY.md` |

## Issues found and fixed in this audit

1. **Blurred game text.** The canvas was a 160 by 144 buffer stretched by CSS.
   It now draws at device resolution and transforms the context.
2. **Blurred modal background.** `backdrop-filter: blur(3px)` was removed from
   the Codex and AI settings overlays.
3. **Pause menu labels crossed the frame.** `MASTERY` and `TEACHER` were longer
   than the menu. The entries are now `SKILLS` and `TEACH`, with a touch font
   of 6 pixels.
4. **Skills and teacher rows overlapped.** Both screens are paginated one
   column at a time; 8 skills per page and 6 teacher rows per page.
5. **Versus name and level collided.** The level moved to the HP line and the
   row uses a 5-pixel font.
6. **Debrief footer touched the frame.** The save and skip lines moved up.
7. **Battle imbalance.** Enemies now use the same move gate, and early enemy
   damage has a grace factor.
8. **Generated code questions were always rejected.** The prompt and validator
   now use a completed `solution`.
9. **AI errors hid the provider message.** HTTP errors now include the
   provider's message, clipped to 140 characters.
10. **The free default model timed out.** The default moved to the model that
    passed the real prompt in about 3 seconds.

## Open items

- The maps, gyms and trials for curriculum regions 10 to 18 were added after
  this audit; see the post-audit note above. The Codex and Story tabs already
  carried those lessons and chapters during the audit.
- The starter question bank has one set per new topic. Two deeper sets per
  topic are planned.
- The live AI path is not in the automated suite; the free-model check is a
  manual command.
- Accessibility was checked by keyboard navigation and viewport fit, not by a
  screen-reader or automated contrast tool. The canvas has an `aria-label`; the
  modals use roles and labels.
- A real phone, Safari and Firefox were not tested in this run. Playwright
  Chromium at 320 pixels is the phone proxy.
- The full 45 to 60 hour journey has not been played end to end. The estimate
  comes from the per-region session plan, not from a recorded playthrough.
- The `.env` key path was removed after the audit. Every build is now keyless;
  a player enters a key in AI SETTINGS.

## Reproduce this audit

```sh
npm ci
npm test
npm run build
E2E=1 npm run build
npx playwright test
npm run check:free-models
cd docs && latexmk -xelatex -interaction=nonstopmode PYTHOMON_DOCS.tex
```

Screenshots from the run are in `test-results/audit/` when the audit capture
spec is present; the folder is gitignored and is not part of the release.
