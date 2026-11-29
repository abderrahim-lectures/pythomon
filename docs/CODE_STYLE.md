# Code Style

Status: Current where a rule describes existing code, Decision where the team
has chosen it, Planned where it arrives with the refactor. This document is the
naming contract for [REFACTOR_PLAN.md](REFACTOR_PLAN.md) and a companion to
[ARCHITECTURE.md](ARCHITECTURE.md). It covers names, files, types and the strings
that must never change. It does not repeat the runtime invariants; those live in
`ARCHITECTURE.md`.

## Domain glossary

Status: Decision.

Use these words in code, comments, commits and documentation. The distinction
between creature and species matters: a creature is an instance with a level and
HP; a species is the template in `PM.data.SPECIES`.

| Term | Meaning | Use | Avoid |
| --- | --- | --- | --- |
| pythomon | The creature in player text | Player text, docs | `mon`, `pokemon` in prose |
| creature | A party or enemy instance | Code objects, comments | `mon`, `beast`, `unit` |
| species | A template: name, type, stats | Tables, parameters | `kind`, `mon` for a species |
| question | One bank item | `challenges.js`, AI, PC | `challenge` for a bank item |
| challenge screen | The canvas UI in `src/pc.js` | Docs, module names | `PC` in new names |
| battle | A fight | `battle.js`, docs | `fight`, `combat` |
| turn | One player action and reply | Battle code | `round` |
| map | One grid with tiles and warps | `data.js`, `world.js` | `level`, `stage` |
| scene | Title, tier, name, intro, world, ending | `main.js` dispatch | `screen`, `mode` |
| warp | A tile transition to another map | Map data, world code | `teleport`, `portal` |
| gate | A warp needing badges | Map data, tests | `door` for a gated warp |
| tier | `novice`, `apprentice`, `adept` | Questions, state | `rank`, `level` for tier |
| flag | A named boolean in `state.flags` | Scripts, world | `switch`, `var` |

Also: a topic is `int`, `bool`, `str`, `list`, `dict` or `class`; a question
kind is `mc`, `fill` or `code`; a code mode is `expr` or `func`; a gym leader is
a trainer with `leader: true`; a badge is the reward flag; a save is the
persisted payload.

## File and module names

Status: Planned.

Modules use lowercase kebab-case when the name has more than one word:
`challenge-screen.ts`, `ai-client.ts`, `save-load.ts`. Single-word modules stay
lowercase: `battle.ts`, `world.ts`. Data modules use the plural noun they export:
`badges.ts`, `trainers.ts`, `questions.ts`. A test mirrors its module:
`challenge-screen.test.ts`. Preact components use PascalCase files:
`SettingsModal.js` with htm, or `SettingsModal.tsx` if JSX is enabled.

One module owns one responsibility. Do not add barrel `index.ts` files that
re-export a folder; they hide the dependency graph. Import the module that
defines the value.

Existing names change only when a file splits. A rename commit contains the
rename and nothing else.

## Functions and variables

Status: Decision.

Functions are camelCase verb phrases. Builders start with `create`; predicates
start with `is`, `has`, `can` or `should`; reads start with `get`; conversions
start with `to` or `from`; canvas drawing starts with `draw`; whole-screen
rendering starts with `render`; per-tick work starts with `tick` or `update`;
event handlers start with `handle`.

```js
createCreature(speciesId, level)
creatureStats(creature)
hasFlag('badge1')
selectQuestion(topic, tier, kind, usedIds)
openChallengeScreen(question)
runPython(payload)
handleKeyDown(event)
```

Variables are nouns. Use `question`, `creature`, `species`, `trainer`, `badge`,
`map`, `session`, `battle`, `answer`, `error`. Short loop indices (`i`, `j`)
are fine in a loop of a few lines. Avoid `data`, `obj`, `item`, `val`, `tmp`,
`x` for anything but a coordinate. Avoid `sp`; write `speciesId` for the string
and `species` for the template. Avoid `hp`, `lv` and `xp` in new code; write
`hitPoints`, `level` and `experience`, except when reading or writing the saved
party shape, whose keys are frozen.

Keep functions under 50 lines and split by responsibility.

## Booleans, constants, state and events

Status: Decision.

Booleans read as questions: `isActive`, `hasSave`, `canCancel`, `shouldAutosave`.
A boolean parameter is a smell; prefer a named options object.

Constants are `UPPER_SNAKE_CASE` at module scope: `SCREEN_WIDTH`,
`SCREEN_HEIGHT`, `TILE_SIZE`, `SAVE_KEY`, `AI_STORE_KEY`, `DEFAULT_MODEL`,
`FREE_MODEL`, `TARGET_SUCCESS_MIN`, `TARGET_SUCCESS_MAX`. Move shared screen and
storage constants into `core/`. No magic numbers in drawing or battle math.

State has four kinds and they do not mix:

- `playerState` is saved: name, tier, counters, party, items, flags, position.
- `worldState` is live: map object, NPC list, pixel position, fade, gym and
  return points.
- `battleState` is transient and lasts one battle.
- `challengeSession` is transient and lasts one question.

A value that must survive a reload goes in `playerState` and in the save schema.
Transient state stays out. Every new saved field needs a default in `newState`,
a rule in `cleanState` and a field in the save payload.

Event handlers use `handle` and a named event: `handleKeyDown`, `handleKeyUp`,
`handlePointerDown`, `handleBeforeInput`, `handleInput`,
`handleCompositionEnd`. Registration functions use `bind` and `unbind`:
`bindInput`, `bindTouch`. In Preact props, `on*` names are allowed:
`onSave`, `onClose`. Handlers that need a value from an async UI return a
promise; do not mix a callback and a promise for the same action.

## Current names and preferred names

Status: Planned.

| Current | Preferred |
| --- | --- |
| `B` in `battle.js` | `currentBattle` |
| `S` in `pc.js` | `challengeSession` |
| `W` in `world.js` | `worldState` |
| `A` in `art.js` | `art` |
| `C` in `challenges.js` | `questionBank` |
| `PC` in `pc.js` | `challengeScreen` |
| `U` in `ui.js` | `ui` |
| `P` in `py.js` | `pythonBridge` |
| `T` in `art.js` | `tilePainters` |
| `SP` in `battle.js` | `species` |
| `D` in `data.js` | `data` |
| `B.pi`, `B.ei` | `activePartyIndex`, `activeEnemyIndex` |
| `makeMon`, `monStats` | `createCreature`, `creatureStats` |
| `PM.pc.open`, `PM.pc.active` | `openChallengeScreen`, `isChallengeScreenActive` |
| `PM.challenges.byId` | `questionsById` |
| `PM.say`, `PM.flag`, `PM.setFlag` | `say`, `hasFlag`, `setFlag` |
| `ch`, `tr`, `bd`, `lv` | `question`, `trainer`, `badge`, `level` |

The full API table is in [REFACTOR_PLAN.md](REFACTOR_PLAN.md).

## JSDoc and TypeScript

Status: Decision.

New logic modules are `.ts` and compile with `strict`. Existing `.js` modules
get `// @ts-check` at the top once they are annotated; `checkJs` then covers
them in `tsconfig.json`. A module can stay JavaScript until its types are
complete.

Annotate public functions with `@param` and `@returns`. Give repeated object
shapes a `@typedef` and reference it:

```js
/**
 * @typedef {Object} PlayerState
 * @property {string} name
 * @property {'novice'|'apprentice'|'adept'} tier
 * @property {Creature[]} party
 */

/** @param {PlayerState} state @returns {number} */
function badgeCount(state) {}
```

Types come from the runtime schema where one exists: `z.infer<typeof
playerStateSchema>`. Do not maintain a second hand-written shape beside a Zod
schema. Use `unknown` at boundaries and narrow it; avoid `any`. Use
`@ts-expect-error` with a reason, never a bare `@ts-ignore`.

TypeScript uses interfaces for extendable object shapes, type aliases for
unions, and string literal unions instead of enums. Preact props get a named
interface. Do not use `React.FC`.

Comments explain why, not what. Keep the existing style of short paragraphs
above a non-obvious branch.

## Save keys, flags and frozen strings

Status: Decision.

These strings are persisted or shared with tests. Never rename a key or a value
without a migration that reads the old one. Give a new meaning a new name.

Local storage keys:

| Key | Contents |
| --- | --- |
| `pythomon.save.v1` | `{v, at, state, gym, gymReturn, centerReturn, lastCenter}` |
| `pythomon.ai.v1` | `{endpoint, key, model}`; the key never leaves this store |
| `pythomon.muted` | `'1'` or `'0'` |

Saved state fields are frozen: `name`, `tier`, `battles`, `battleSeen`,
`battleCodes`, `party`, `potions`, `capsules`, `flags`, `map`, `x`, `y`, `dir`,
`startedAt`, `pcSeen`. Party fields are frozen: `sp`, `lv`, `hp`, `xp`. The
payload writes `v: 1`; no migration step exists yet, so keep the value and the
shape until one does.

Flag names are frozen: `starter`, `starter_<species>`, `met_mom`, `ada_gift`,
`creature_gift`, `byte_gift`, `move_gift`, `beat_rex1` to `beat_rex4`,
`beat_grunt1` to `beat_grunt5`, `beat_null`, `ending`, and `badge1` to `badge8`.
Flag values are `true` unless a script sets another value. Badges are counted by
the `badge` prefix, so a new badge needs the next number and the gate table.

Topic ids (`int`, `bool`, `str`, `list`, `dict`, `class`), tier ids (`novice`,
`apprentice`, `adept`), kind ids (`mc`, `fill`, `code`), mode ids (`expr`,
`func`) and species ids (`zeroling` and the rest) are frozen because saves, the
question bank and the AI cache contain them.

Scene names (`title`, `tier`, `name`, `intro`, `world`, `ending`) and input
button names (`up`, `down`, `left`, `right`, `a`, `b`, `start`, `mute`) are
internal contracts; rename them with the code that reads them, in one commit.

## Review checklist

Status: Current.

- Names match this glossary; no new single-letter module aliases.
- Save keys, saved field names, flag names and frozen ids are unchanged.
- A new saved field has a default, a clean rule and a payload slot.
- Public functions have JSDoc or a TypeScript signature.
- The change has a test, and `npm test` and `npm run test:e2e` pass.
- No AI key appears in code, logs, the save, an export or documentation.
