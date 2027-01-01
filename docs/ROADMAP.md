# Pythomon Roadmap

This roadmap orders the remaining work, records dependencies, and states acceptance criteria. It reflects the repository on 2027-01-01. Documentation comes first: the docs set must describe the decisions before implementation proceeds. [README.md](README.md) indexes the set and names a topic owner for each document; [PRODUCT.md](PRODUCT.md) defines scope. Design detail sits in the owning documents: [AI.md](AI.md), [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md), [REFACTOR_PLAN.md](REFACTOR_PLAN.md), [MULTIPLAYER.md](MULTIPLAYER.md), [GITHUB_HOSTING.md](GITHUB_HOSTING.md), [TESTING.md](TESTING.md), and [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md).

**Status:** Current snapshot. Documentation is current; the AI settings modal, title mascot, algorithmic Elo and BKT selection, consented multi-model AI adaptation, debriefing, gym goals, mastery view, export, seeded RNG, asynchronous challenge links, the 54-lesson Codex, the skill tree and the nine underlayer regions are implemented. The remaining Planned work is named below.

## Status table — Current

| Workstream | State | Depends on | Evidence |
| --- | --- | --- | --- |
| [Documentation](README.md) | Current | None | The set is written, reviewed and linked; root README and REPRODUCTION are updated. |
| [AI settings](AI.md) | Current | Documentation | `src/ai-settings.js` provides the Preact modal; provider-neutral config and storage are in `src/ai.js`; e2e covers it. |
| [Curriculum](CURRICULUM.md) | Current | Documentation | `src/curriculum.js` holds 18 regions and 54 lessons; `src/codex.js` reads them; `src/curriculum-bank.js` gives every new topic a starter set; `src/practice-extra.js` adds apprentice and adept sets; `src/regions.js` adds the nine underlayer maps and leaders. |
| [Story](STORY.md) | Current | Curriculum | The 18-chapter story is written; chapters 1 to 9 use the surface maps and chapters 10 to 18 use the underlayer maps. |
| Title mascot | Current | None | `PM.art.titleSnake` draws the friendly title snake; Ouroboros remains in the finale. |
| [Refactor](REFACTOR_PLAN.md) | Partial | Documentation | New modules use full names; the full phase plan and TypeScript/Zod migration are still open. |
| [Adaptive learning](ADAPTIVE_LEARNING.md) | Current | Documentation | `src/mastery.js` drives algorithmic selection; `src/research-summary.js` and `src/ai-adaptive.js` add consented multi-model analysis and validated questions. Evaluation and live-provider checks are planned. |
| Debriefing and objectives | Current | Adaptive events | `src/debrief.js` has a dedicated free-text screen; the gym goals are implemented; an optional LLM summary is planned. |
| Analytics and teacher tools | Current | Adaptive learning; debriefing | SKILLS and TEACH views, JSON/CSV/TXT exports, the logbook and band-hit events are implemented. A classroom dashboard is planned. |
| [Multiplayer](MULTIPLAYER.md) | Current | Seeded RNG | `PM.rng`, async links, hotseat quiz, co-op battle, versus hotseat, Trystero room and experimental networked versus work; stronger-refereed browser-only P2P is planned. Server-based rooms are out of scope. |
| [Evaluation](ADAPTIVE_LEARNING.md#evaluation-protocol-planned) | Planned | Adaptive learning; debriefing; analytics | No pre-test, Flow Short Scale, SDT questionnaire, or observation has run. |

Documentation goes first; the order below follows the requested sequence, and the dependency column shows where an item can move earlier.

## 1. Documentation — Current

Goal: one docs set in English with relative links, labeled sections, no secrets, and no duplication. [README.md](README.md) is the index and topic-owner map.

Work:

- Finish PRODUCT and ROADMAP.
- Reconcile stale statements in [../README.md](../README.md), [DECISIONS.md](DECISIONS.md), [../PLAYTHROUGH.md](../PLAYTHROUGH.md), [REPRODUCTION.md](REPRODUCTION.md), and [AUDIT.md](AUDIT.md); [ARCHITECTURE.md](ARCHITECTURE.md) lists the known ones.
- Give the AI, adaptive, refactor, multiplayer, and mascot decisions an owning document.
- Use the glossary in [CODE_STYLE.md](CODE_STYLE.md).

Acceptance: links resolve; sections are labeled; no credential appears; README and REPRODUCTION match the code; the stale list is resolved.

Dependencies: none. Implementation waits for the docs review.

## 2. AI settings — Current

Design, request rules and fallback table: [AI.md](AI.md).

State: current. `src/ai.js` stores configuration under `pythomon.ai.v1`, exposes `configure`, `reset`, `current` and `status`, defaults to OpenRouter with `particle-ai/particle-1:free`, accepts any OpenAI-compatible endpoint, and allows a keyless local endpoint. `src/ai-settings.js` provides the Preact and htm modal from the title and pause menus. Unit and end-to-end tests cover storage, key isolation and input blocking.

Remaining:

1. Exercise a real request against a player-chosen endpoint in a manual smoke test.
2. Keep built-in questions as the fallback on every failure.

Acceptance: with a user key on Pages, a battle can use a generated question; without a key every battle uses built-in questions; the key appears in no repository file, save, log, export or doc; the modal works with keyboard and touch; the suites pass.

Dependencies: none for the current modal. A real-key smoke test was run manually on 29 November 2026.

## 2A. Two-path AI adaptation — Current

Done: the algorithmic path updates saved Elo and BKT mastery and records local xAPI-like evidence. The AI path builds a coarse anonymous summary, shows its exact bytes, requires consent and two valid model analyses, and offers a separate generation action. Grounded targets and worker-backed executable validation are enforced. Story contracts bind every question to a chapter and learning purpose, and AI drift is rejected. Saved keys require the startup confirmation. Full deletion removes every Pythomon-owned key after confirmation and verifies the result. Tests mock providers and cover every failure path.

Remaining: a user-approved live-provider smoke test, plus evaluation of analysis quality and learning outcomes. No live multi-model result is claimed by the automated suite.

Acceptance: opening the research dialog sends nothing; the AI payload excludes identifiers and learner text; fewer than two valid analyses produces no generation; no adaptive question enters the cache without executable validation or with a changed story contract; startup waits for the required click; full deletion preserves other origin data; normal play and static selection keep working.

## 3. Title mascot — Current

Goal: a friendly coiled snake on the title screen; Ouroboros stays unchanged in the finale.

Done: `PM.art.titleSnake` draws a green coil with big eyes, a smile and a blink; `drawTitle` calls it. A screenshot smoke test runs in `e2e/title-mascot.spec.js`.

Remaining: a pixel baseline for deliberate art changes.

Acceptance: no scary features on the title; the finale still draws Ouroboros; the title boot check passes; the art fits 160 by 144 and adds no external asset.

Dependencies: none.

## 4. Refactor phases — Partial

Scope, risks and exit criteria are owned by [REFACTOR_PLAN.md](REFACTOR_PLAN.md); names come from [CODE_STYLE.md](CODE_STYLE.md). The phases:

- 0: guardrails and baseline.
- 1: single-source data and explicit access.
- 2: types and schemas at the boundaries.
- 3: split files and rename APIs.
- 4: Preact settings UI.
- 5: adaptive and debriefing hooks.
- 6: seeded RNG and close-out.

Done: phase 4 (Preact settings UI), phase 5 (adaptive and debriefing hooks) and phase 6 (seeded RNG) are implemented. Phase 0 is partial (tests and build, no ESLint/Prettier/coverage yet); phases 1-3 are partial (new modules use full names, but the existing file split and rename table are not finished).

Acceptance: the [REFACTOR_PLAN.md](REFACTOR_PLAN.md) criteria hold, including the suite, build, bank, `tsc`, lint, format and knip checks; files stay under 800 lines; the save format and player-facing strings do not change.

Dependencies: none for the remaining steps.

## 5. Adaptive learning — Current

The event schema, Elo and BKT formulas, save bounds, progress view and evaluation are owned by [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md).

Done: `src/mastery.js` writes one event per answer, keeps Elo and BKT per topic, sanitizes the save fields and chooses in the 70 to 85 percent band. SKILLS and EXPORT exist. Band-hit events are recorded. `src/validation.js` gates generated questions. Remaining: the evaluation study.

Acceptance: one event per answer; reload preserves events; malformed events drop; per-topic estimates exist; a simulated run stays in the band; the progress view survives reload; the debriefing reads the model; no unvalidated generated question plays.

Dependencies: none for the current model. Refactor phases 2-3 are future code-quality work, not blockers for the implemented AI or mastery paths.

## 6. Debriefing and objectives — Current

The three-part design is in [COURSE_CONTEXT.md](COURSE_CONTEXT.md); mastery input is in [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md).

Done: each gym has an objective in `PM.data.GYM_OBJECTIVES`, shown at the entrance banner, by the gym tip NPC and in the pause card; `src/debrief.js` runs the three-part debrief after each gym and Null and stores a next-step choice.

Remaining: an optional LLM summary for the debrief.

Acceptance: each gym shows its objective before the leader and from the pause menu; each gym and the final battle show the debriefing; the recurring error comes from answer events and its explanation from the bank; the next step survives reload; the first version works without the adaptive model.

Dependencies: none for the current version.

## 7. Analytics and teacher tools — Current

Privacy and retention rules are owned by [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md); the progress view and export shape are in [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md); the classroom script and observation sheet are in [TEACHER_LOG.md](TEACHER_LOG.md).

Done: SKILLS shows per-topic rating or BKT probability and accuracy. TEACHER shows the player summary and per-topic rows. EXPORT opens the Local Research Log with JSON, CSV and TXT downloads, session and category filters, timing and estimate fields, and response-text controls. The AI key is excluded.

Remaining: a pause note that the game is played with support.

Acceptance: the export has a schema version, sessions and events; it contains no key or credential; the logbook lists objectives, a suggested debriefing, and limits; the pause note says the game complements the teacher.

Dependencies: none for the current export.

## 8. Multiplayer — Partial

The options, messages and build order are owned by [MULTIPLAYER.md](MULTIPLAYER.md).

Done: `PM.rng` replaces gameplay `Math.random()` calls; `?challenge=` links reproduce a fixed question set; `players=2` adds a hotseat quiz; `2P CO-OP` labels alternating battle turns; `2P VERSUS` runs two parties on one device; `?room=` adds an experimental Trystero challenge room; `&mode=versus` adds a host-refereed networked battle.

Remaining: stronger-refereed browser-only P2P with masked questions and host-side grading. Server-based rooms are out of scope; the game stays on GitHub Pages.

First step: done (seeded RNG).

Acceptance: a seed reproduces encounters, damage and shuffles; hotseat runs on Pages; a challenge link reproduces its question set; no server, account, or secret is needed; P2P fails back to single player.

Dependencies: none for the current challenge mode. Hotseat depends on the turn protocol in [MULTIPLAYER.md](MULTIPLAYER.md).

## 9. Evaluation — Planned

The protocol is owned by [EVALUATION.md](EVALUATION.md); consent and data handling are in [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md).

Protocol: Python pre-test and post-test; Flow Short Scale; self-determination questionnaire; analytics export; debriefing observation.

Acceptance: instruments and the session plan are documented before data collection; consent and data handling follow course and university rules; the analysis links each measure to course concepts; the report states limits, including sample size and a single session.

Dependencies: adaptive learning; debriefing; analytics; the course schedule.

## Dependency summary — Decision

- Documentation stays current with each implementation pass.
- Phase 4 delivered the AI settings modal.
- Phase 5 delivered adaptive learning and the debriefing hooks.
- Phase 6 delivered the seeded RNG.
- Answer events support analytics, debriefing mastery and the evaluation protocol.
- Refactor phases 0-3 are future code-quality work and do not block delivered features.
- Evaluation runs last.

## Current state — Current

Documentation is current. The AI settings modal, title mascot, algorithmic selection, consented multi-model AI adaptation, story contracts, startup confirmation, full-data deletion, free-text debrief, gym goals, mastery view, JSON/CSV/TXT export, seeded RNG, asynchronous challenge links, executable validation and the 54-lesson Codex are implemented. A classroom dashboard, the full refactor, live-provider checks and the evaluation study remain planned.
