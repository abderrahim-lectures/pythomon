# Pythomon

Pythomon is a browser game that teaches Python. You catch and battle
creatures, and each battle is a small Python challenge. Answer the
challenge to act, and run code answers to verify them.

The game runs in the browser. Python runs in a Web Worker through
[Pyodide](https://pyodide.org/), so no server is needed.

![Pythomon screenshot](docs/screenshot.png)

## Tech

- [Vite](https://vitejs.dev/) for the dev server and the build
- Vanilla JavaScript ES modules
- Pyodide in a Web Worker for Python
- [Vitest](https://vitest.dev/) for unit tests
- [Playwright](https://playwright.dev/) for end-to-end tests

## Run it

```sh
npm ci
npm run dev
```

Then open the printed local URL.

Other commands:

```sh
npm run build      # production build in dist/
npm test           # unit tests
npm run test:e2e   # end-to-end tests
```

See [docs/REPRODUCTION.md](docs/REPRODUCTION.md) for the full setup, test, question-bank and deploy steps.

## Play now

When this repo has GitHub Pages enabled, the game is playable at
https://abderrahim-lectures.github.io/pythomon/

## Deploy to GitHub Pages

The build sets its base path from `VITE_BASE`. GitHub Pages serves the
site at `/pythomon/`, so the workflow builds with
`VITE_BASE=/pythomon/`. For local testing of the Pages layout:

```sh
VITE_BASE=/pythomon/ npm run build
```

## The AI challenger

Battles can use an AI that writes Python questions, or the built-in static
bank. The static bank works everywhere, including GitHub Pages.

The challenger speaks the OpenAI chat-completions protocol. The default
profile is OpenRouter at `https://openrouter.ai/api/v1` with the model
`particle-ai/particle-1:free`; the endpoint, key and model are editable in
AI SETTINGS, and any compatible provider works. Players supply their own key;
it is stored in browser localStorage and never committed to the repository or
written to the game save. No key is bundled with the app, and no build reads
one from `.env`; the game is keyless until a player enters a key. The static
bank answers whenever a request fails. A saved key requires **I UNDERSTAND · CONTINUE** on every page load before the game or any AI request starts. The warning recommends a dedicated low-limit key instead of a production key.

Every question has a story contract with a chapter and learning purpose. Codex practice uses the exact lesson outcome, and battles use the current trainer or map. Ordinary and adaptive AI must return that contract unchanged; drift is rejected before caching.

See [docs/AI.md](docs/AI.md) for the configuration and fallback table,
[docs/PROMPTS.md](docs/PROMPTS.md) for every prompt sent, and
[docs/GITHUB_HOSTING.md](docs/GITHUB_HOSTING.md) for deployment.

## Adaptive practice, mastery and debriefing

The algorithmic path records each answer and keeps an Elo estimate and a BKT
probability per topic. Static question selection prefers the 70 to 85 percent
predicted-success band. The optional AI path uses explicit consent, at least two
model ids for error analysis and a separate generation action. It sends only a
coarse anonymous summary, then requires executable validation for the generated
question. The pause menu has MASTERY for a per-topic view (START toggles Elo and
BKT), TEACH for a run summary, and EXPORT for the Local Research Log. Each gym
shows its goal, and each gym and Null end with a debrief screen that stores a
free-text next step. See [docs/ADAPTIVE_LEARNING.md](docs/ADAPTIVE_LEARNING.md).

## Local Research Log

The browser stores question attempts, mistakes, playtime, pauses, selection
estimates, reflection, progression and collaboration turns. Nothing uploads
automatically. AI adaptation is a separate opt-in: only an exact-previewed,
coarse anonymous summary goes to the selected models after consent. EXPORT
offers JSON, CSV and readable TXT with session and
category filters. Response text is excluded by default, and the preview is the
exact downloaded file. Research-only deletion preserves the save and AI settings. **DELETE ALL PYTHOMON DATA** separately removes the save, research log, AI configuration and sound preference after confirmation, while preserving other projects on the origin. See [docs/RESEARCH_LOG.md](docs/RESEARCH_LOG.md) for the research-grounded event dictionary and privacy limits.

## Seeded challenge links

A challenge link fixes the topic, tier, kind, question count and seed, so two
players can play the same questions offline and compare the result code:

```
?challenge=1&topic=int&tier=novice&kind=mc&n=5&seed=42
```

Add `&players=2` for a hotseat duel: player 1 and player 2 alternate questions
and the result screen compares their scores. A live room uses Trystero:

```
?room=ABC123&host=1&topic=int&tier=novice&kind=mc&n=4&seed=42
?room=ABC123
```

The host opens the first link, the peer opens the second, and both play the same
seeded set and exchange scores. Public signalling can fail; the async link is
the fallback. For a networked versus battle, add `&mode=versus` to both links;
the host owns the battle state and each side sends its action. The title menu
also has `2P CO-OP` (shared party, alternating questions) and `2P VERSUS`
(fixed parties on one device). The challenge and versus modes do not touch the
normal save. See [docs/MULTIPLAYER.md](docs/MULTIPLAYER.md).

## Documentation

New players should start with [docs/PLAYER_GUIDE.md](docs/PLAYER_GUIDE.md).
The full documentation set is indexed in [docs/README.md](docs/README.md):
product definition, architecture, course context, AI and adaptive learning,
refactoring, multiplayer, GitHub hosting, testing and security. The most recent
application audit is [docs/APP_AUDIT.md](docs/APP_AUDIT.md). The full
Python track is [docs/CURRICULUM.md](docs/CURRICULUM.md), and the long story is
[docs/STORY.md](docs/STORY.md). A combined
book is available as [docs/PYTHOMON_DOCS.pdf](docs/PYTHOMON_DOCS.pdf), with its
LaTeX source in [docs/PYTHOMON_DOCS.tex](docs/PYTHOMON_DOCS.tex). Classroom
use is covered in [docs/TEACHER_LOG.md](docs/TEACHER_LOG.md), and the study
design in [docs/EVALUATION.md](docs/EVALUATION.md).

## Course context

Pythomon is the project used in the Master's course *Game-Based Pedagogy and
Serious Games* (Faculty of Education Sciences, Mohammed V University of Rabat,
2026/2027). The positioning note classifies the game with the course's
multicriteria grid and lists the pedagogical changes still to make:
[docs/COURSE_CONTEXT.md](docs/COURSE_CONTEXT.md).

## Credits and licenses

The source code is MIT licensed. See `LICENSE`.

The game art is Pokémon fan art, used under non-commercial terms. See
`NOTICE.md` before reusing any sprite.

Supported by Open Math Model. The credit, the logo terms and the
permission path are recorded in [docs/SPONSORS.md](docs/SPONSORS.md).

## Non-commercial use

This project is for learning. The sprites belong to their owners and
are used under non-commercial terms. Do not sell this game or its
assets.
