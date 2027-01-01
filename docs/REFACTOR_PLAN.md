# Refactor Plan

Status: Planned. The pain points are Current, the framework choices are
Decisions, and every phase is Planned. Nothing here is implemented.
[ARCHITECTURE.md](ARCHITECTURE.md) covers the current program,
[CODE_STYLE.md](CODE_STYLE.md) the names this plan must produce, and
[REPRODUCTION.md](REPRODUCTION.md) the verification commands.

## Goals

Status: Planned.

The plan gives the code explicit modules and imports, one schema and type per
boundary, files split by responsibility, single-source data, and clean
boundaries for the planned adaptive model, Preact settings UI and seeded
multiplayer. The fiction, save format and canvas renderer stay unchanged.

## Current pain points

Status: Current.

### Single-letter aliases

Each large module renames its object to one letter: `B` battle, `S` challenge
session, `W` world, `A` art, `C` bank, `PC` challenge screen, `U` UI, `P`
Python, `T` tiles, `D` data, `SP` species. `S` alone means the script table in
`src/data.js` and the session in `src/pc.js`; `src/main.js` uses lowercase `s`
for a parsed save in `loadGame`.

### Large files

`src/data.js` is 1,469 lines, `src/art.js` 1,237, `src/pc.js` 987 and
`src/main.js` 969. `src/world.js` (637) and `src/battle.js` (598) follow, so
unrelated changes share a review.

### Duplicated badge and harness data

Badge metadata exists three times: `BADGE` in `src/world.js` (flag, sprite,
name), `BADGE` in `src/data.js` (flag, name, colour), and the colour list in
`drawPauseCard` in `src/main.js`. One badge change needs three edits.

Python execution is written twice: `HARNESS` in `src/py.js` and `AUDIT` in
`tests/challenges.test.js` both compile code, run `expr` and `func` tests and
compare values, so a change can make the audit accept what the game rejects.
Validation is also duplicated between `src/ai.js` and `generate-bank.mjs`.

### Load-order coupling

`src/app.js` imports modules in a fixed order. `src/battle.js` captures
`PM.data.SPECIES` into `SP` while it loads, so `src/data.js` must load first.
`src/main.js` installs `PM.say`, `PM.warp` and the script helpers before
`boot()`, so it loads last. `src/core.js` creates `PM` first. A reordered list
fails only at runtime.

### Dead code

Verified unused declarations: `U._pages`, `U._pageIndex`, `U._chars`,
`U._revealAll` and `U.challenge` in `src/ui.js`; the empty `finale` blocks in
`W.enter`; the unused `tr` in `buildGym`; `PM.battleInfo`, `D.order` and
`A.mix`; and `TIER_DESC` in `src/main.js`, which repeats `TIERS.desc`.
`PC.inspect` is a test hook and stays.

## Framework decisions

Status: Decision.

**TypeScript for new modules, JSDoc and `checkJs` for existing ones.** New files
are `.ts`; existing files gain `// @ts-check` and annotations, then `checkJs`
runs one module at a time.

**Zod at every boundary.** Save payload, AI response, question bank and settings
each get one schema, with the TypeScript type from `z.infer`. The `cleanState`,
`safePlace`, `restoreReturn` and `normalize` rules become schema defaults,
refinements and transforms.

**Preact plus htm for non-canvas UI.** The settings modal and the planned
progress and debriefing panels render in DOM outside `#frame`; Preact adds
little weight and needs no JSX build step. Dialogue, menus, battles and the
challenge screen stay on the canvas, and Preact never runs in the frame loop.

**ESLint, Prettier, knip and ts-morph.** ESLint catches unused names, implicit
globals and equality mistakes. Prettier is the only formatter: two spaces,
single quotes, semicolons, 100 columns. knip reports unused files, exports and
dependencies; ts-morph runs mechanical renames.

**Keep the custom canvas renderer.** Phaser, Kaplay and similar engines are out
of scope. The 160 by 144 screen, the palette, the tile painters, the fixed 60 Hz
loop, Vite, Vitest, Playwright and the Pages workflow all stay.

## Target module layout

Status: Planned.

`app.ts` keeps the boot list, but each dependency appears in an import.
`window.PM` survives as a shim during phases 1 to 3 and is deleted in phase 6.

Target layout: `app.ts`; `core/` (screen, palette, loop, input, audio, storage,
text, panels); `data/` (types, species, moves, trainers, badges, maps, scripts);
`world/` (state, entry, warps, gates, movement, encounters, render); `battle/`
(state, math, flow, render); `questions/` (bank, selection, schema, AI client,
prompt, harness); `challenge-screen/` (session, editor, render, input);
`python/` (worker bridge); `ui/` (dialogue, menu, settings); `scenes/` (title,
tier, name, intro, pause, ending); `save/` (schema, load, write, migrations);
`analytics/` (events, mastery).

## Phases

Status: Planned.

### Phase 0: Guardrails and baseline

**Scope.** Prettier, ESLint, knip, a `tsconfig.json` with `allowJs`, and save
round-trip tests.

**Risks.** Lint noise; the baseline reads as approval.

**Verification.** Test, end-to-end, build, bank and the new check pass.

**Exit criteria.** CI runs all checks; behaviour is unchanged.

### Phase 1: Single-source data and explicit access

**Scope.** One badge table and one harness, used by world, data, main, the
Python bridge and the audit; replace `SP`; delete dead declarations.

**Risks.** Import order; grading change.

**Verification.** Unit, end-to-end, bank audit, load-order test.

**Exit criteria.** One table, one harness, no listed dead code, tests green.

### Phase 2: Types and schemas at the boundaries

**Scope.** JSDoc for player, world, battle and question shapes; Zod for save, AI
response, bank item and settings; `checkJs` on core, data, save and questions.

**Risks.** Type drift; old saves rejected; bundle weight.

**Verification.** `tsc`, malformed-save fixtures, AI rejection tests, build size.

**Exit criteria.** One schema per boundary; old saves load; no unexplained
`@ts-ignore`.

### Phase 3: Split files and rename APIs

**Scope.** Split `data.js`, `main.js`, `pc.js` and `art.js`; codemod the renames;
add a validated script registry.

**Risks.** Large diffs; missed dynamic access; test stubs assuming `PM`.

**Verification.** Tests per rename; grep; knip; build; Playwright.

**Exit criteria.** Files under 800 lines; no letter aliases; acyclic imports;
glossary names.

### Phase 4: Preact settings UI

**Scope.** A Preact plus htm settings modal outside the canvas; it edits
endpoint, key and model, writes `pythomon.ai.v1`, and calls `PM.ai.configure`.

**Risks.** Focus fights; mobile keyboards; key leaks.

**Verification.** Playwright covers open, edit, save, reload and reset; the key
never enters the save, status, logs or exports.

**Exit criteria.** Keyboard and touch work; canvas input is unaffected; the
secret stays in its store.

### Phase 5: Adaptive and debriefing hooks

**Scope.** A bounded answer event; Elo mastery per topic; a selector targeting
70 to 85 percent success; a progress view. Generated questions pass
`PM.py.runUntrusted` and the bank audit first.

**Risks.** Scope creep; save growth; false mastery.

**Verification.** Event schema, seeded selector, save bounds, progress screen,
bank audit.

**Exit criteria.** One event per answer; selection reads mastery; the game works
with AI off and an empty log.

### Phase 6: Seeded RNG and close-out

**Scope.** Per-system seeded streams replace `Math.random()` at gameplay decision
points; delete the `PM` shim; enable the full lint set. Networked play stays out
of scope.

**Risks.** Game feel changes; flaky replays; an extra save field.

**Verification.** Same-seed test; full suites; build; first-gym playthrough.

**Exit criteria.** No `Math.random()` in gameplay; no `PM` global; explicit
imports; clean knip; updated `ARCHITECTURE.md`.

## Public API rename table

Status: Decision.

The glossary in [CODE_STYLE.md](CODE_STYLE.md) governs these names. Renames use
codemods, one row per commit, with tests between rows.

| Current | Preferred |
| --- | --- |
| `PM`; `W`; `B`; `S` (session); `SP` | module exports; `worldState`; `currentBattle`; `challengeSession`; `species` |
| `PM.W`, `PM.H`, `PM.TS`; `PM.C`; `PM.ctx` | `SCREEN_WIDTH`, `SCREEN_HEIGHT`, `TILE_SIZE`; `PALETTE`; `getCanvasContext()` |
| `PM.text`, `PM.textCenter`, `PM.textWidth`, `PM.box` | `drawText`, `drawTextCentered`, `measureText`, `drawPanel` |
| `PM.rand`, `PM.pick`, `PM.chance`; `PM.input.pressed`, `.down`, `.endFrame` | `randomInt`, `randomItem`, `randomChance`; `wasPressed`, `isHeld`, `endInputFrame` |
| `PM.save.write`, `.read`; `PM.state` | `writeSave`, `readSave`; `playerState` |
| `PM.battle`, `PM.battleActive`; `PM.monStats`, `PM.makeMon` | `startBattle`, `isBattleActive`; `creatureStats`, `createCreature` |
| `PM.data.SPECIES`, `D.trainers`, `D.MAPS`; `PM.challenges.get`, `.next`, `.byId` | `species`, `trainers`, `maps`; `selectQuestion`, `nextTopic`, `questionsById` |
| `PM.pc.open`, `PM.pc.active`; `PM.py.run` | `openChallengeScreen`, `isChallengeScreenActive`; `runPython` |
| `PM.say`, `PM.flag`, `PM.setFlag`, `PM.give`, `PM.warp`, `PM.autosave` | `say`, `hasFlag`, `setFlag`, `giveItem`, `warpTo`, `autosave` |

Local abbreviations (`ch`, `mon`, `tr`, `bd`, `lv`) follow the same glossary; see
[CODE_STYLE.md](CODE_STYLE.md).

Save keys, stored field names, flag values, species ids, topic ids, tier ids and
kind ids are frozen and excluded; see [CODE_STYLE.md](CODE_STYLE.md).

## Acceptance criteria

Status: Decision.

- The site builds with `VITE_BASE=/pythomon/`, needs no application server and
  holds no repository secret; `npm test`, `npm run test:e2e`, `npm run build`,
  `npm run generate:bank`, `tsc --noEmit` and the lint, format and knip check
  pass.
- Every file is below 800 lines. The import graph is acyclic, and no module
  reads another's state at import time.
- No single-letter module alias remains, and names match the glossary.
- `pythomon.save.v1`, its payload, stored field names and flag values are
  unchanged, and old saves load through the same rules.
- Badge metadata and the Python harness each exist once.
- The renderer, screen size, loop, input invariants and player-facing strings
  are unchanged.
- The AI key lives only in `pythomon.ai.v1`, never in the save, repository,
  logs, exports or documentation.

## Recommended first slice

Status: Planned.

Do phase 0 plus the badge and harness deduplication from phase 1 in one pull
request: add Prettier, ESLint and knip, create `src/data/badges.js` and
`src/python/harness.js`, point `src/world.js`, `src/data.js`, `src/main.js`,
`src/py.js` and `tests/challenges.test.js` at them, and delete the dead fields
and empty blocks. Rename no public API and split no file.

The slice has direct tests and removes three duplication risks. It exits on the
existing suite plus a test that the badge count comes from one table and the
game and audit share one comparison function. The smaller surface makes the
phase 2 schemas cheaper to write.
