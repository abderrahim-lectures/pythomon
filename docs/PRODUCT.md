# Pythomon Product Definition

Pythomon is a browser role-playing game that teaches introductory Python. This document defines its audience, learning goals, play loop, course classification, hosting constraints, success criteria, and non-goals. The set index is [README.md](README.md). Technical structure is in [ARCHITECTURE.md](ARCHITECTURE.md), commands in [REPRODUCTION.md](REPRODUCTION.md), the teaching sequence in [SYLLABUS.md](SYLLABUS.md), and the course framing in [COURSE_CONTEXT.md](COURSE_CONTEXT.md).

**Status:** Current, Planned. Current sections describe the shipped game; Planned sections describe agreed work. Planned work is not implemented.

## What Pythomon is — Current

Pythomon is a 160 by 144 pixel role-playing game in the style of the Game Boy Pokémon titles. The player explores 27 maps, catches pythomon, battles 27 trainers, including seventeen gym leaders, earns seventeen badges, and can finish at the Source against Ouroboros. Trainer and wild battles pause for a Python question before a move lands. Questions are multiple choice, fill in the blank, or short code. Local and bank code normally runs in Pyodide inside a Web Worker, with a main-thread fallback. Generated questions and generated starter code use worker-only `PM.py.runUntrusted` instead. The built-in battle bank holds 89 questions across six topics; the Codex adds 99 practice questions across 54 lessons. An optional AI
challenger can write questions at runtime ([AI.md](AI.md)), with the built-in
questions as fallback. Content lives in data tables, and Vite builds a static
site.

## Target audiences — Current

- **Novice Python learners.** Primary audience. No prior programming is assumed. The syllabus runs from numbers and variables through booleans, strings, lists, dictionaries, and classes. Three tiers (novice, apprentice, adept) vary the difficulty and suit adult beginners.
- **Course students.** Session 1 of the Master's in Techno-pedagogical Engineering and Innovation uses Pythomon as a serious-game case. They need a playable build, a stated rationale, and the course vocabulary. [COURSE_CONTEXT.md](COURSE_CONTEXT.md) supplies the framing.
- **Instructors and facilitators.** A teacher may run the game in class, set the objectives, and lead the debriefing. The software has SKILLS and TEACHER views, JSON/CSV/TXT research exports and a printable logbook.

## Learning goals — Current

1. Predict what a short Python expression or statement prints.
2. Apply operators and comparisons in `int` and `bool` work.
3. Read and produce strings and list operations.
4. Use dictionaries and their methods.
5. Read and write a small class, at the apprentice tier and above.
6. Recover from an error: read the explanation, retry, and try another answer.

Questions follow the PRIMM idea in the syllabus: show code, ask for a prediction, explain, then ask for code. Every answer gets an explanation. A wrong answer can be retried; continuing past it costs the turn rather than ending the run. The intended result is fluency with small programs and a habit of reading code before acting.

Current additions are a gym goal at the entrance and in the pause card, a dedicated free-text debriefing after each gym and Null, Elo and BKT mastery, question selection aimed at a 70 to 85 percent predicted success rate, consented multi-model error analysis and executable validation of generated questions. Every question also carries a story contract with a chapter and learning purpose. Codex practice uses the exact lesson outcome; battles use the current trainer or map. Both AI paths must preserve that contract. The evaluation study and live-provider checks are planned. [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md) specifies both adaptation paths; [ROADMAP.md](ROADMAP.md) orders the work.

## The game loop — Current

Short loop:

1. The player meets a wild pythomon or a trainer.
2. The battle offers FIGHT, MON, BAG, and RUN.
3. FIGHT offers TAP (multiple choice), PUSH (fill in the blank), and BREAK (code). Each move asks a question first.
4. A correct answer deals damage. A continued wrong answer costs the turn. A cancel costs nothing.
5. A fainted enemy gives XP, and pythomon level and can evolve.
6. A trainer win sets story flags, may open a path, and autosaves.

Long loop:

1. Title, tier choice, name, intro.
2. Explore towns and routes, talk to NPCs, take a starter.
3. Win a gym, earn a badge, and pass the next gate, which needs one more badge than the last.
4. Repeat through the eight surface gyms on the north road.
5. Enter the tower with eight badges and beat Null.
6. Descend through the nine underlayer regions and their gyms, then reach the Source.
6. Face Ouroboros; winning or catching it ends the game.

Wild encounters let the player catch pythomon with capsules. The pause menu offers PYTHON, SKILLS, TEACH, PARTY, BAG, SAVE, EXPORT, AI KEY, CODEX and EXIT. PYTHON serves a practice question from the next topic and gives one item on a correct answer. The full player route is in [PLAYTHROUGH.md](../PLAYTHROUGH.md).

## Classification — Decision

The course classifies Pythomon as a serious game and a didactic game with gamification elements. The course reserves the term game-based learning for an existing commercial game repurposed for teaching. Pythomon was built for teaching, so it belongs to the serious-game family. On the multicriteria grid it has an explicit pedagogical intention, a complete game structure, a high degree of play, low fidelity to reality, a self-directed context, and no teacher role in the software. The accurate label is a hybrid didactic game at the boundary of serious games and gamification. [COURSE_CONTEXT.md](COURSE_CONTEXT.md) gives the grid and the reasoning.

The classification carries obligations. Session 1 treats debriefing, explicit objectives, zone-of-proximal-development adaptation, formative analytics, a facilitator role, and optional cooperation as the points that connect a game to learning. The current game is strong on active learning, immediate feedback, and contextualized practice. It now has dedicated free-text debriefing, visible gym goals, Elo and BKT selection, consented multi-model AI adaptation, SKILLS and TEACHER views, the Local Research Log, seeded challenge links, hotseat and versus modes, an experimental Trystero room, an AI settings modal and executable question validation. Stronger-refereed networked play and the formal evaluation remain planned.

## Platform and hosting constraints — Decision

The app is a static site deployed with GitHub Pages through [.github/workflows/pages.yml](../.github/workflows/pages.yml); [GITHUB_HOSTING.md](GITHUB_HOSTING.md) covers setup. The build sets `VITE_BASE=/pythomon/`, so assets resolve under the project path. There is no application server, no server-side code, and no place for repository secrets.

- All game code runs in the browser.
- Pyodide downloads from a CDN when a code question first needs Python. Multiple choice and fill work without it.
- The AI challenger is optional. The built-in questions are the fallback for a missing key, no network, a rate limit, or an invalid response.
- The AI key is user-supplied and stored in `localStorage` under `pythomon.ai.v1`. It never goes in the repository, the game save, logs, exports, or documentation. A saved key requires **I UNDERSTAND · CONTINUE** on every load before game or AI use. [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md) owns the key policy.
- The AI challenger speaks the OpenAI chat-completions protocol. The default
  profile is OpenRouter with `particle-ai/particle-1:free`; the player can
  replace the endpoint, key and model. Endpoint, key scope, CORS limits and
  validation are owned by [AI.md](AI.md) and [GITHUB_HOSTING.md](GITHUB_HOSTING.md).
- Saves live in `localStorage` under `pythomon.save.v1`. There are no accounts and no cloud sync.

## Success criteria — Current

The baseline describes behaviour; [TESTING.md](TESTING.md) owns the evidence.

- The Pages build boots with no console errors.
- A player can complete the eight-gym journey and see the ending.
- Gyms, badge gates, warps, and save and reload paths pass the unit and end-to-end suites.
- The built-in question bank passes its audit, including the CPython check for the code questions it covers.
- The console fits a 320 pixel wide phone.
- Without an AI key, every battle is playable from the built-in questions.

## Educational evaluation criteria — Planned

- A Python pre-test and post-test show improvement for course students.
- The Flow Short Scale and the self-determination questionnaire give evidence about engagement and about autonomy, competence, and relatedness.
- Analytics show selection near the 70 to 85 percent band.
- Debriefing observation shows that students can name what they learned and one recurring error.

No evaluation has run. [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md) owns the protocol; [ROADMAP.md](ROADMAP.md) places it.

## Explicit non-goals — Decision

- Pythomon does not replace a teacher or a course. It complements instruction; the teacher owns the facilitator role.
- It is not a replacement for a course. [CURRICULUM.md](CURRICULUM.md) covers
  the full language in 54 lessons, but the Codex is a reading and practice
  companion; the story regions for lessons 28 to 54 are part of the current world.
- It is not a simulation; fidelity to reality is low by design.
- There is no application server, account system, cloud save, leaderboard, or authoritative game server. Server-based multiplayer is out of scope; the game targets GitHub Pages.
- The project bundles no API key, secret proxy, or repository secret.
- The custom canvas renderer stays; a Phaser or Kaplay migration is outside this work.
- The game and its documentation stay in English. No localization layer is planned.
- It is not a commercial product. The sprite licenses are non-commercial, and the game is an educational prototype.
- No ROM bytes, maps, text, or art from the reference ROM are used.
- Multiplayer is an extension, not a prerequisite for the course deliverable.

## Current status — Current

The repository contains a complete playable journey: 27 maps, 27 trainers, seventeen gyms, 188 static questions, the 54-lesson Codex and its skill tree, Pyodide grading, saves, and an ending. The AI settings modal stores any OpenAI-compatible endpoint, key and model list in the browser; no AI endpoint is active until one is configured; there is no development proxy. [AI.md](AI.md) records the detail.

The adaptive log, algorithmic Elo and BKT selection, consented multi-model AI adaptation, dedicated free-text debriefing, visible gym goals, SKILLS and TEACHER views, Local Research Log, AI settings modal, executable question validation, friendly title mascot, seeded generator, asynchronous challenge links, hotseat and versus modes, and an experimental Trystero challenge room are implemented. Story contracts guard every question's chapter and purpose. Startup confirmation gates saved keys. Research-only and full-data deletion are implemented. Stronger-refereed browser-only P2P, the full refactor and the evaluation study remain planned. Server-based rooms are out of scope. [ROADMAP.md](ROADMAP.md) lists them with dependencies and acceptance criteria.
