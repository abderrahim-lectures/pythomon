# Privacy and Security

Pythomon runs in the browser with no application server, account system or
database. This document describes the data the game keeps, what a configured AI
provider receives, how it treats untrusted text and code, the third-party
licences, classroom consent and retention, and the main threats. Hosting details
are in [GITHUB_HOSTING.md](GITHUB_HOSTING.md).

Status: local storage, canvas rendering and asset licensing are Current. The
settings modal, Codex and executable LLM validation are Current. The Local
Research Log is Current. Raw events stay local except for user-selected exports;
an anonymous aggregate can also go to a chosen AI provider after explicit consent.
Key handling and classroom guidance are Decisions.

## 1. Data flows at a glance (Current)

| Data | Stored in | Leaves the device |
| --- | --- | --- |
| Game save | `localStorage`, `pythomon.save.v1` | No |
| AI configuration | `localStorage`, `pythomon.ai.v1` | The key goes to the chosen endpoint |
| Sound preference | `localStorage`, `pythomon.muted` | No |
| AI prompt | Browser memory | Yes, to the configured endpoint |
| AI response | Browser memory, at most 40 | No |
| Static files | GitHub Pages | Request metadata reaches GitHub |
| Python runtime | Browser cache | Request metadata reaches jsDelivr |
| Local Research Log | `localStorage`, `pythomon.research.v1` | A chosen export download, or a separate anonymous AI summary after explicit consent |

The project runs no server that receives learner data; GitHub and jsDelivr
log requests under their own policies.

## 2. The local save (Current)

`PM.save` in `src/core.js` writes `pythomon.save.v1`. The payload is `{v, at,
state, gym, gymReturn, centerReturn, lastCenter}`. `state` holds the player
name (up to eight characters), tier, counters, party, potions, capsules,
flags, position, the Codex lesson progress, and the question ids and code
strings seen. The save never contains the AI key.

Data stays in this browser profile; the game does not upload or sync it, and
another origin cannot read it. On GitHub Pages, every project site under
`<account>.github.io` shares one origin, so a page from another project in the
same account can read the save. Clearing site data deletes it. On a shared
classroom computer, one learner's name and progress can be visible to the
next; clear site data between users or use separate profiles. The load path
validates the save through `cleanState` and `safePlace`, which protects
against corruption but not reading.

## 3. The AI key in browser storage (Current)

The settings modal writes endpoint, key, primary model and analysis-model list to `pythomon.ai.v1`;
`src/ai.js` reads and writes that record.

**Browser storage does not protect the key.** `localStorage` is plain text.
Any script on the same origin can read it, as can developer tools, browser
extensions with page access, anyone using the unlocked device or account, and
HTTPS-inspecting proxies. It also appears in the Network panel as an
`Authorization` header.

On GitHub Pages, every project site under `<account>.github.io` shares one
origin, so a page from another project in the same account can read
`pythomon.ai.v1` and the save. Use a dedicated key with a low credit limit and
clear site data after class.

Treat it as a bearer credential the learner can spend. Use a dedicated
Pythomon key with a low credit limit, choose a low-cost or local model, revoke
it after shared-device use, and watch usage. Never put it in the repository,
save, export, log, screenshot, bug report or documentation. `PM.ai.status()`
reports `hasKey` without printing the key.

A saved key also requires **I UNDERSTAND · CONTINUE** on every page load. Game
startup waits for that click. Ordinary and adaptive requests stay blocked until
it happens. The warning says not to use a production API key without
understanding the risks and recommends a dedicated key with a low spending
limit. Configuring a key during a session counts as an explicit action; the next
reload asks again.

## 4. What the configured provider receives (Current)

A generated-question request posts to the endpoint the player configured. The
default profile is OpenRouter at `https://openrouter.ai/api/v1` with
`particle-ai/particle-1:free`; the player can replace all three fields. A
build without a stored endpoint and without `VITE_AI_ENDPOINT` still uses the
OpenRouter default but stays disabled until a key is present. The request sends
a bearer `Authorization` header when a key is present, the model id, the system
prompt, and a user prompt with the topic, tier, the last 20 question ids seen
and the last 10 code examples to avoid. The provider sees the IP address, time,
user agent and TLS details. Every provider path requires HTTPS or the documented
local-host exception. Requests reject URL userinfo, omit browser credentials,
disable redirects and use no-referrer and no-store options.

The game builds the prompt. It excludes the player name, party, save,
free-text answers and progress counters; it includes question ids and code
strings from the save, which are teaching content.

The provider may forward the request to another model host. Retention, logging
and training follow that provider's terms; free tiers can require settings that
allow training, so check them first.

## 4A. Anonymous AI adaptation (Current)

The optional AI-adaptation path derives `pythomon.adaptation-summary.v1` from
selected local xAPI-like events. It includes known topic, tier and kind enums,
count and duration buckets, and rounded Elo, BKT, prediction and difficulty values.
Rates and weakest-kind labels need at least five answers. The payload is capped at
4,096 bytes. It excludes participant and session ids, exact timestamps, question
ids, raw answers, code, reflections, execution details and credentials. Exact
positive counts become buckets; exact milliseconds become duration buckets.

This is a minimized aggregate, not an anonymity guarantee. A small cohort or a
provider with other information can still identify a learner. The consent panel
states this limit and shows the exact JSON, endpoint host and model count. The
provider also receives the key, IP address, request time and user agent. Its
retention and forwarding terms apply.

Opening the research dialog sends nothing. The learner must check consent and
click ANALYZE. A separate GENERATE click sends the same summary with the merged
target. Targets must match summary evidence and a current battle topic and tier.
Changing the session or category selection clears consent and prior
analysis. Remote cleartext HTTP is refused. Provider response bodies and raw error
text are discarded. Local audit events keep only the branch and model, target,
accepted and rejected counts; they omit the summary, model ids, endpoint and
provider output.

## 5. Local Research Log (Current)

The Local Research Log stores timestamped learning events in
`pythomon.research.v1`. Raw events stay in the browser unless the user downloads
an export or approves a separate anonymous AI summary. There is no automatic
upload. It records question
attempts, mistakes, response text, playtime, pauses, feedback, selection
estimates, reflection, progression and collaboration turns. Events are capped at
2,000 and sessions at 50. Each response, response copy and execution string is
capped at 4,000 characters. Evictions increment `droppedEvents`.

The export dialog opens only after the user chooses EXPORT or teacher START.
The user selects sessions, categories and JSON, CSV or TXT. Response text is off
by default. The preview is the exact downloaded text. Player names, AI
configuration, keys, tokens and unrelated local storage are excluded. Execution
errors and individual code-test outputs require the response-text option because
they can contain learner-entered text. Heuristic indicators are labelled as
possible frustration indicators and never as measured emotions.

Deleting only the research log needs a second confirmation. It preserves the
game save and AI settings. A failed storage write shows an error and keeps the
log. A later audit event starts a new session and records `data.deleted`.

A separate **DELETE ALL PYTHOMON DATA** action removes the save, research log,
AI configuration and sound preference after explicit confirmation. It also
clears the app-scoped Trystero identity and rotates the research participant id.
Pause and page-hide cannot recreate a log with the old id. Other projects on the
shared origin stay unchanged. Every removal must succeed before the title
resets. A failed removal reports `Delete incomplete` and never shows success.
See [RESEARCH_LOG.md](RESEARCH_LOG.md) for the event dictionary and its sources.

## 6. XSS and the DOM/canvas boundary (Current)

The page has one static HTML file and one module script, `src/app.js`, with no
third-party scripts, inline handlers or remote fonts. The interface is drawn
on a 160 by 144 canvas with `fillText`, so question text, options,
explanations and AI output become pixels; a canvas string cannot open a tag or
run markup.

The source has no `innerHTML`, `insertAdjacentHTML`, `document.write` or
`eval`. The Preact + htm settings modal adds a DOM layer. It renders endpoint,
key and model as controlled input values, never through
`dangerouslySetInnerHTML`, and validates stored and fetched data with a schema.
A Content Security Policy is Planned; GitHub Pages allows it only as a `<meta
http-equiv>` tag.

AI output is untrusted. `normalize()` rejects unknown kinds, topics and tiers,
caps text lengths, requires four non-empty options and a valid answer index,
requires a blank marker in fill questions, and limits tests to four. It also
rejects a missing or altered story contract before caching. Invalid
JSON, an HTTP error or a timeout sets a 60-second cooldown and the static bank
answers. Structure checks do not judge pedagogy or offensive content, so a
teacher should review generated questions.

## 7. Python execution (Current)

Player answers normally run in a Web Worker through Pyodide. The worker calls
`exec(compile(...))` inside [py-worker.js](../public/py-worker.js). It has its
own global scope and no direct DOM access. Local and bank code can still use
the main-thread fallback when a worker cannot start. Treat every question and
answer as untrusted in that mode.

Generated questions have a stricter path. Validation and player execution use
`PM.py.runUntrusted`, which refuses main-thread execution and creates a fresh
worker for every run. The worker returns only stdout and actual values. Trusted
code compares them with the original expectations after the worker exits.
Pyodide receives an empty JavaScript global, and both `js` and `pyodide_js` are
unregistered. Network functions, `postMessage` and dynamic evaluation are
disabled across the worker prototype chain. Async and generator constructors
are blocked too. Browser tests cover direct and inherited `fetch`, dynamic
import, constructor access, harness poisoning, forged replies, `json.dumps` and
frame tampering. Worker timeouts limit infinite loops, but memory and startup
cost remain residual risks.

### Generated-question validation (Current)

The Vitest suite checks the bank; when `python3` is available, the audit
executes stored solutions through CPython. LLM-generated questions pass shape
normalization and then `src/validation.js`, which runs the mc output, every fill
answer and the code solution through `PM.py.runUntrusted`. A generated question
is skipped until it passes and removed when it fails. Generated starter code
uses the same worker-only path when the player runs it.

## 8. Third-party assets and licences (Current)

- **Code**: MIT; see [../LICENSE](../LICENSE).
- **Creature sprites**: PMDCollab/SpriteCollab, CC BY-NC 4.0, non-commercial;
  credits in [../public/assets/pmd/CREDITS.md](../public/assets/pmd/CREDITS.md).
- **People sprites**: cropped from the Pokémon FireRed and LeafGreen
  decompilation; no licence granted, used non-commercially; see
  [../public/assets/people/CREDITS.md](../public/assets/people/CREDITS.md).
- **Bill's House map**: a Spriters Resource crop, credited in
  [../public/assets/maps/CREDITS.md](../public/assets/maps/CREDITS.md).
- **Font and Pyodide**: Press Start 2P under SIL OFL 1.1 (embedded in
  `src/styles/fonts.css`); Pyodide MPL-2.0 from jsDelivr.

[../NOTICE.md](../NOTICE.md) summarises the art terms. Pokémon and related
names are trademarks of Nintendo, Creatures Inc. and GAME FREAK Inc.; the
project is not affiliated with them. The non-commercial restriction covers
the art even though the code is MIT.

## 9. Classroom consent and retention (Decision)

The game collects nothing centrally, so explain what stays on the device and
what leaves it. Before a session, say that the save
and key stay in the browser, and that enabling AI sends the key, prompt and
network metadata to the provider the learner configured; disabling AI keeps
work local. Ask for a pseudonym or initials, discourage personal text in
answers and the debriefing field, and obtain consent where required.

Before the study, explain the Local Research Log and obtain consent for any
export that leaves the device. Response text is excluded by default. The study
must state its retention and deletion dates.

Before AI adaptation, explain that the provider receives a coarse learning
summary, the key and network metadata. Show the exact summary first and obtain
explicit consent. The analysis and generation actions are separate. Anonymity
cannot be guaranteed.

After a session, clear site data on shared devices to remove the save, research
log, key and sound preference; revoke or check any shared class key's limit. The
project keeps no server copy.

## 10. Threat model (Current)

The table lists the current mitigations and the Planned work that remains. The
remaining-work column is not implemented.

| Threat | Impact | Mitigation | Remaining work |
| --- | --- | --- | --- |
| XSS or malicious same-origin script | Reads save and key, spends credits | No HTML injection; canvas text; AI validation | Keep the Preact modal on text inputs and values; add a meta CSP |
| Browser extension or shared device | Reads `pythomon.ai.v1` and the save | Warnings; a key limit caps loss | Use a limited key; clear site data |
| Hostile AI output | Bad questions, crashes, offensive text, prompt injection | `normalize()` allowlists and caps; worker-only `PM.py.runUntrusted`; static bank | Zod schema; pedagogical review and resource limits |
| Supply-chain compromise | Code runs in the page or worker | Lockfile; few runtime deps; Pyodide pinned to 0.26.4 | Review upgrades; consider SRI or self-hosting |
| Save tampering | Impossible progress | `cleanState` and `safePlace` validate | Single-player cheating remains possible |
| Drained key or rate limit | Cost or no AI | Free models; cooldown; static bank | Per-key credit limit; revoke after class |
| AI summary re-identification or retention | Learner privacy loss | Coarse buckets; enum allowlist; exact preview; explicit consent; no raw text | Provider terms and classroom review remain necessary |
| Repository or account compromise | Defaced site or bad deploy | GitHub account security; deploys from `main` | 2FA; protect `main`; review workflow changes |
| Licence or trademark complaint | Takedown | Credits and non-commercial notice | Fan-art risk remains |

## 11. Reporting a problem (Current)

Use the repository's private security advisory form, or contact the maintainer
on GitHub. Do not include a real key, a learner's name or a save file in a
public issue. If a key was exposed, revoke it at the provider that issued it
first and describe the exposure without the key value.

See [ARCHITECTURE.md](ARCHITECTURE.md) for internals,
[GITHUB_HOSTING.md](GITHUB_HOSTING.md) for deployment, and
[COURSE_CONTEXT.md](COURSE_CONTEXT.md) for teaching design.
