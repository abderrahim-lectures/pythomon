# Reproducing Pythomon

Pythomon is a browser game that teaches Python. This guide explains how
to run it locally, build it, test it, check the question bank and
deploy it to GitHub Pages.

Status: Current. Documentation index: [README.md](README.md). Hosting details:
[GITHUB_HOSTING.md](GITHUB_HOSTING.md). Test layers: [TESTING.md](TESTING.md).
AI setup: [AI.md](AI.md).

## Requirements

- Node.js 22 (tested with v22.22.1 and npm 9.2.0)
- git
- A modern browser with ES modules and Web Workers support

`npm ci` installs the exact versions listed in `package-lock.json`.

## Run in development

```sh
git clone https://github.com/abderrahim-lectures/pythomon.git
cd pythomon
npm ci
npm run dev
```

The dev server listens on all interfaces, port 5173. Press Enter at the
title screen to start. No AI endpoint is active until one is configured in the
AI SETTINGS modal or through `VITE_AI_ENDPOINT`.

## Build and preview

```sh
npm run build
npm run preview
```

`npm run build` writes the static site to `dist/`. `npm run preview`
serves the build on all interfaces, port 4173.

The build bundles no AI key. The game is keyless until a player enters a key
in AI SETTINGS, so a local build, a preview and the Pages site are keyless by
construction.

To test the Pages layout locally:

```sh
VITE_BASE=/pythomon/ npm run build
```

A build without `VITE_BASE` shows a blank page on Pages, because the
assets resolve from the site root.

## Run the tests

```sh
npm test
npm run test:e2e
```

The Vitest suite runs in a Node environment. It covers the challenge
selection logic, the integrity of the whole challenge bank, the AI
challenger client, the dialogue box, trainer dialogue and the map data:
tile grids, warps, doors, badge gates and trainers, including that every
door lands next to the way back. The bank check runs every
multiple-choice, fill and code answer through CPython when `python3` is
on the path, and is skipped otherwise. Use `npm run test:watch` for
watch mode.

The end-to-end suite is `playwright.config.js` plus `e2e/*.spec.js`. It
starts its own Vite server on port 4173 and checks that:

- the title screen loads without console errors;
- the arrow keys move the player;
- all seventeen gyms have a leader, one per map, in badge order;
- the north road is a connected badge-gated journey;
- every warp lands on a walkable tile;
- outdoor maps have one walkable area and walkable warp sources;
- a badge gate blocks travel until the badge is earned;
- the house creature gives its potion exactly once;
- a malformed save still loads a sane state, and a save pointing into a
  wall respawns on a walkable tile;
- the canvas fits its bezel, and the console fits a 320px phone;
- beating Null leaves a way back to the Source, and a gift reaches the save;
- multiple choice options are shuffled but still gradeable;
- the touch hints name the on-screen buttons and the desktop hints name
  the keys.

Install the browser once with `npx playwright install chromium`. If
Chromium cannot start on your machine, `npx playwright test
--browser=firefox` runs the same checks.

The larger 28-check harness used during development lives outside this
repository.

## Check the question bank

```sh
npm run generate:bank
```

A valid bank prints a line like:

```
ai-bank.json: 3 questions valid (1 mc, 1 fill, 1 code)
```

The rules:

- `topic`, `prompt` and `explain` must be non-empty.
- `tier` must be `novice`, `apprentice` or `adept`.
- An `mc` question needs `code`, at least two `options` and an integer
  `answer` inside the range.
- A `fill` question needs `code` and at least one accepted answer.
- A `code` question needs `starter`, `mode` and at least one test with
  an `expect` value.
- Duplicate prompts are rejected.

Errors print as `question N: message` and exit with code 1. An unknown
argument exits with code 2.

## Check the free AI models

```sh
npm run check:free-models
```

The script reads `KEY` from `.env` (it is the only place the game project reads that file), asks OpenRouter for the
current free list, and sends each model the game's real question prompt. It
prints PASS or FAIL with latency and question kinds, never the key. The run on
29 November 2026 chose `particle-ai/particle-1:free`; see
[AI.md](AI.md) for the table.

## Rebuild the story data

The Codex reads the long story from `src/story-data.js`. That file is generated
from `docs/STORY.md`:

```sh
npm run build:story
```

Run it after editing a chapter in `docs/STORY.md`. The script lifts the
prologue, the 18 chapters and the epilogue into `PM.story`; it does not change
the document. `npm test` checks that all 20 chapters arrive with a title, an
act and body text.

`npm run generate:bank -- --write` rewrites the file in standard
two-space JSON after a valid run. Use it to normalize
`src/ai-bank.json`.

## Deploy to GitHub Pages

`.github/workflows/pages.yml` deploys the game:

- On every push to `main`.
- On a manual `workflow_dispatch`.

The workflow installs with `npm ci`, builds with
`VITE_BASE=/pythomon/ npm run build`, uploads `dist/` and deploys with
`actions/deploy-pages`. The live site is at
https://abderrahim-lectures.github.io/pythomon/.

## AI challenger notes

The game always has a static question bank. The live model is optional and
speaks the OpenAI chat-completions protocol. The default profile is OpenRouter
with `particle-ai/particle-1:free`; the player can replace the endpoint, key
and model. The app bundles no key and does not read one from `.env`; the player
enters the key in AI SETTINGS, which stores the record in browser localStorage
under `pythomon.ai.v1`. No key is written to the save.
See [AI.md](AI.md) for configuration, validation and the fallback table, and
[PROMPTS.md](PROMPTS.md) for the prompts.

Build-time variables remain available for development:

| Variable           | Development                    | Production |
| ------------------ | ------------------------------ | ---------- |
| `VITE_AI_ENDPOINT` | empty, or your own endpoint    | empty      |
| `VITE_AI_MODEL`    | free model for the endpoint    | empty      |

A production build without `VITE_AI_ENDPOINT` or a stored configuration has no
live model. Any failure falls back to the static bank after a 60-second
cooldown. `PM.ai.status()` returns `enabled`, `endpoint`, `model`, `hasKey`,
`bank`, `cache`, `blockedUntil` and `error`; it never prints the key.

## Troubleshooting

- `npm ci` fails: check `node --version`. The project requires Node 22.
- Port 5173 is in use: run `npm run dev -- --port 5174`.
- Playwright cannot find a browser: run `npx playwright install chromium`.
- The page is blank after a Pages build: rebuild with
  `VITE_BASE=/pythomon/`.
- The live challenger is silent: open the console and call
  `PM.ai.status()`.
