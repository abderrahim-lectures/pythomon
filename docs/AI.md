# AI Challenger

Pythomon answers each battle question from a small static bank shipped with the game or from an optional live challenger that writes a fresh batch for the current topic and tier. This document describes the question path as it exists, the provider-agnostic OpenAI-compatible configuration, the request and validation rules, the fallback behaviour and the settings modal. See [ARCHITECTURE.md](ARCHITECTURE.md) for the module map and save format, [PROMPTS.md](PROMPTS.md) for every system and user prompt, and [REPRODUCTION.md](REPRODUCTION.md) for setup and deployment.

**Status:** The static bank, the live client, browser storage, the Preact settings modal and executable validation are current. The default profile is OpenRouter's OpenAI-compatible endpoint with `particle-ai/particle-1:free`; every field is editable and any compatible provider works. A manual run on 29 November 2026 returned three valid questions and cached all three kinds. The repository tests still mock or skip the live request, so a provider change is checked with `npm run check:free-models`.

## Question path (Current)

### Static bank

`src/ai-bank.json` holds three questions, one of each kind: multiple choice, fill in the blank, and code. `src/ai.js` imports the file, normalizes every entry at load, and keeps the valid ones. These questions need no network and work on GitHub Pages. The file covers only the `int` topic at `novice` tier, so other topics fall through to the main bank in `src/challenges.js` until a live batch arrives.

### Live challenger and PM.ai

A live request produces one batch for a topic and tier. The prompt asks for exactly one multiple-choice, one fill and one code question, using short plain language, JSON only and fresh examples. It names the last ten code examples and last twenty question ids to avoid.

`PM.ai` exposes configuration (`current`, `configure`, `reset`), selection (`pick`, `prefetch`, `get`) and `status`, plus the `enabled`, `endpoint`, `model` and `lastError` fields. `prefetch` starts at most one request for a topic/tier pair; a second call joins the running batch. A successful batch enters a cache capped at 40 normalized questions. `pick` filters by topic, tier and kind, skips used ids and code bodies in `battleCodes`, then chooses one through `PM.pick`.

### Battle integration

`src/battle.js` calls `PM.ai.prefetch` when a battle starts, with the battle topic, tier, used ids and seen code bodies. When a move needs a question, `pickChallenge` awaits `PM.ai.get` with a 900 ms cap. TAP asks for `mc`, PUSH for `fill`, BREAK for `code`, and a capsule catch asks for `mc`. A null answer falls through to `PM.challenges.get`.

The challenge screen grades the answer: multiple choice and fill in JavaScript, code through `PM.py.run`. `PM.pc.open` returns `null` for a cancel, `false` for a wrong answer that was continued, and `true` for a correct answer. A missing question also resolves to `null`, so a failed AI batch cannot break the battle loop. Used ids and code bodies are recorded only after a real answer, with the save lists `battleSeen` and `battleCodes` bounded at 400 entries.

## OpenAI-compatible configuration (Decision)

The challenger speaks the OpenAI chat-completions protocol. The default profile
is OpenRouter's endpoint `https://openrouter.ai/api/v1` with the free Nemotron
model `particle-ai/particle-1:free`. A player can replace the endpoint, key
and model in AI SETTINGS; any provider that implements the protocol works.
Players supply their own key. GitHub Pages offers no application server and no
place for repository secrets, so there is no proxy; see
[GITHUB_HOSTING.md](GITHUB_HOSTING.md) and
[PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md).

### Endpoint and key storage

`PM.ai.configure({ endpoint, key, model })` normalizes the endpoint, stores `{endpoint, key, model}` in `localStorage` under `pythomon.ai.v1`, and resets the live cache. The key stays in that browser profile. `PM.ai.reset()` removes the stored object and restores build-time defaults. A stored object takes precedence over `VITE_AI_ENDPOINT` and `VITE_AI_MODEL`.

The request URL is the endpoint plus `/chat/completions`, unless the endpoint already ends that way. `Authorization: Bearer <key>` is sent only when a key is present. A non-local endpoint without a key is disabled; a local endpoint such as `http://localhost:1234/v1` may run keyless.

### Model and endpoint

The model field is editable and defaults to
`particle-ai/particle-1:free` on OpenRouter. Use the exact model id the
provider documents. The endpoint must allow browser requests; a provider that
blocks CORS cannot be used from a static page.

### No bundled key

The app does not read a key from `.env`, `vite.config.js` or a `VITE_*`
variable. Every key is entered in AI SETTINGS and stored in the browser. The
`.env` file is used only by the manual `npm run check:free-models` script; it is
never loaded by the game bundle. This keeps the Pages site and any shared build
keyless by construction.

### Prompt source

The system and user prompts live in `src/prompts.js` and are listed in
[PROMPTS.md](PROMPTS.md). The request sends `PM.prompts.questionSystem` and
`PM.prompts.questionBatch(ctx)`.

### Rate limits

Rate limits depend on the provider, account and model. The client treats any
non-2xx response as an error, aborts a request after 45 seconds, and puts live
generation on a 60-second cooldown after a failure. A battle waits at most
900 ms for a new batch. These limits are why the static bank must always be able
to answer.

### Free model check

`npm run check:free-models` sends the real question prompt to every free
OpenRouter model and reports status, latency and JSON shape. The run on
29 November 2026 found:

| Model | Result |
| --- | --- |
| `particle-ai/particle-1:free` | Passed with 3 questions in about 3 s. |
| `nvidia/nemotron-3-ultra-550b-a55b:free` | Passed once, then timed out after 45 s on the next run. |
| `nvidia/nemotron-3.5-lightning:free` | JSON truncated at 4000 tokens. |
| `nvidia/nemotron-3.5-super-vl:free` | JSON truncated at 4000 tokens. |
| `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free` | JSON truncated. |
| `google/gemma-4-26b-a4b-it:free` and `google/gemma-4-31b-it:free` | HTTP 429 from the upstream provider. |
| `baidu/ernie-5.5-flash-preview:free` | JSON truncated. |
| `liquid/lfm-3-1.7b:free` | HTTP 429. |
| `recursive/flint-v1.0:free` | Timed out at 35 s. |

The default is the fastest model that passed the shape check. A provider's free
list changes, so rerun the check before changing the default. The first battle
of a session may still use the static bank while the batch arrives; later
battles draw on the cache.

## How to tell whether AI is in use (Current)

Two different systems are easy to confuse:

- **Adaptive selection** is local and always on. The pause card shows `ADAPT 85`,
  and SKILLS and TEACH show `ADAPTIVE ON`. This means the game is choosing
  questions from your mastery estimate; it does not mean a language model is
  running.
- **Live AI generation** is optional. AI SETTINGS shows `LIVE AI ON` only when
  an endpoint and key are configured. A question that came from a live batch has
  `AI` before its topic chip (`AI INT/NOV`); a bank question shows only
  `INT/NOV`. The status line also reports `CACHE n` after a batch arrives.

A live batch can fail and fall back to the bank. In that case the question has no
`AI` tag, even though the provider is configured. `PM.ai.status()` exposes the
same facts programmatically: `enabled`, `hasKey`, `cache`, `lastError`.

## Settings modal (Current)

`src/ai-settings.js` draws a Preact and htm modal outside the game canvas, styled like the console. It is reachable from AI SETTINGS on the title menu and AI KEY on the pause menu. It collects endpoint, key and model; SAVE calls `PM.ai.configure`, RESET calls `PM.ai.reset`, CLEAR KEY stores an empty key, and CLOSE returns to the caller. TEST KEY sends a tiny request with the values currently in the form, shows the HTTP status and latency, and does not save the configuration or touch the question cache. The key field is masked, with a SHOW toggle; a saved key is replaced only when the player types a new one. The modal reads `PM.ai.current()` and `PM.ai.status()` to show live state, key presence, bank and cache counts, cooldown and last error. It warns that the key is readable by anyone with the device or another script on the same GitHub Pages origin. Gameplay keys are ignored while it is open. The unit and end-to-end tests cover storage, the configured endpoint, key isolation from the save, the test request, and input blocking.

## Request, parsing and validation (Current)

The request body carries the model, temperature 0.75, `max_tokens` 4000, the system prompt from `src/prompts.js`, and the batch prompt. `response_format: { type: 'json_object' }` is sent only to `api.openai.com`, because some compatible providers reject it.

The parser accepts a content value that is already an object. Otherwise it trims the string, removes one leading ```` ```json ```` fence and one trailing fence, parses the JSON, and accepts either a top-level array or an object with a `questions` array. Anything else raises `AI returned no questions`.

`normalize` checks every item before it can enter the cache or a battle:

- `kind` is `mc`, `fill` or `code`; `topic` is one of the 17 ids in
  [CURRICULUM.md](CURRICULUM.md) (`basics`, `int`, `bool`, `control`, `list`,
  `dict`, `str`, `func`, `module`, `class`, `oop`, `typing`, `file`, `data`,
  `error`, `iter`, `concurrency`); `tier` is `novice`, `apprentice` or `adept`.
- The prompt is at most 180 characters and the explanation at most 320; the code or starter is at most 520.
- `mc` has exactly four non-empty options of at most 80 characters and an answer index inside the options.
- `fill` has one to three accepted strings and code containing `____`.
- `code` has a starter with one `____`, a `solution` with the blank filled,
  mode `expr` or `func`, and tests. `expr` needs one expected value; the
  starter sets `result`. `func` needs a valid function name and up to four
  argument and expectation pairs.
- The topic and tier must match the request when the request named them. A prefetch names topic and tier but no kind, because one batch carries all three kinds.

The id is kept when it is a safe string, otherwise generated from a hash of the prompt and code, then clipped to 80 characters. An invalid item is dropped and the rest of the batch stays valid. The prompt also asks for a `difficulty` from 0 to 1, and the selection prefers questions near `1 - target success` when a target is supplied.

## Executable validation (Current)

Shape checks are necessary but not sufficient. `src/validation.js` runs generated questions before they can enter play:

- A multiple-choice question's code runs through `PM.py.run` in a `stdout` mode, and the captured output must equal the selected option.
- Each accepted fill answer runs with the blank substituted; at least one must execute, and when the prompt says "output is ...", the output must match.
- A code question runs its `solution` (the starter with the blank filled)
  through `PM.py.run`; every test must pass.

The Python harness in `src/py.js` and `public/py-worker.js` now supports `stdout` with `io.StringIO` and `contextlib.redirect_stdout`. A generated question is cached with `validated = false` and skipped by selection until validation succeeds; a failure removes it. The static `ai-bank.json` is marked validated at load. Validation needs Pyodide, so an offline session falls back to the built-in bank.

## Fallback and failure modes (Current)

| Condition | Behaviour |
| --- | --- |
| No endpoint | `enabled` is false; the static AI bank and the main bank answer. |
| No key | A non-local endpoint is disabled; no request is sent. A local endpoint may allow keyless calls. |
| Network or CORS failure | `fetch` rejects. |
| No response within 45 s | `AbortController` cancels the request. |
| 429, 5xx, retired model or malformed JSON | The batch fails and `lastError` records the cause. |
| Item fails `normalize` | The item is dropped; if none survives, the batch yields nothing. |
| Item fails executable validation | The item is removed from the cache; the static bank answers. |
| Batch slower than 900 ms | The battle uses the main bank; the batch may still fill the cache. |
| Every AI candidate used | `PM.ai.get` returns null and `PM.challenges.get` answers. |

A failed batch sets `lastError` and blocks live generation for 60 seconds. `configure` and `reset` clear the cache. The static bank keeps serving throughout, and no failure path throws into the battle loop.

## No-secret rule (Decision)

The key lives only in `localStorage` under `pythomon.ai.v1`. It must not appear
in the repository, the game save (`pythomon.save.v1` stores `PM.state` and world
positions only), logs, exports, screenshots or documentation. `status()` reports
`hasKey` as a boolean, never the value. The settings modal never prints it back.

The app bundles no key. The full policy, including classroom handling, is in [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md).

## Current state and gaps (Current)

The request layer accepts any OpenAI-compatible endpoint, stores configuration, refuses to enable a non-local endpoint without a key, and validates generated questions through `src/validation.js`. Players can enter a key, endpoint and model from the settings modal. A build with no stored key has no live request and uses the static bank only; there is no development proxy. `tests/ai.test.js` covers the static bank and selection; `tests/validation.test.js` covers the executable gate; `e2e/ai-settings.spec.js` covers the modal and storage. A manual live run with the free Particle model cached one question of each kind; the live path is not part of the automated suite, because a free provider's latency and rate limits are outside the suite's control.
