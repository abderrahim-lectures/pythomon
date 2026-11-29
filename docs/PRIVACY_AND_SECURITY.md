# Privacy and Security

Pythomon runs in the browser with no application server, account system or
database. This document describes the data the game keeps, what a configured AI
provider receives, how it treats untrusted text and code, the third-party
licences, classroom consent and retention, and the main threats. Hosting details
are in [GITHUB_HOSTING.md](GITHUB_HOSTING.md).

Status: local storage, canvas rendering and asset licensing are Current. The
settings modal and the Codex are Current. Optional analytics, LLM validation and
networked multiplayer are Planned. Key handling and classroom guidance are
Decisions.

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
| Analytics | None | No; analytics are Planned |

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

The settings modal writes endpoint, key and model to `pythomon.ai.v1`;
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

## 4. What the configured provider receives (Current)

A generated-question request posts to the endpoint the player configured. The
default profile is OpenRouter at `https://openrouter.ai/api/v1` with
`particle-ai/particle-1:free`; the player can replace all three fields. A
build without a stored endpoint and without `VITE_AI_ENDPOINT` still uses the
OpenRouter default but stays disabled until a key is present. The request sends
a bearer `Authorization` header when a key is present, the model id, the system
prompt, and a user prompt with the topic, tier, the last 20 question ids seen
and the last 10 code examples to avoid. The provider sees the IP address, time,
user agent and TLS details.

The game builds the prompt. It excludes the player name, party, save,
free-text answers and progress counters; it includes question ids and code
strings from the save, which are teaching content.

The provider may forward the request to another model host. Retention, logging
and training follow that provider's terms; free tiers can require settings that
allow training, so check them first.

## 5. Optional analytics (Planned)

The repository ships no analytics, telemetry, advertising or third-party
script. The adaptive work in [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md)
plans a local per-answer event (`questionId`, topic, tier, kind, correct,
attempts, ms) and a progress view, kept in the save. Any future analytics must
minimize data, exclude the key and free text, be documented, obtain consent
where required, and set retention and deletion rules. None runs.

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
requires a blank marker in fill questions, and limits tests to four. Invalid
JSON, an HTTP error or a timeout sets a 60-second cooldown and the static bank
answers. Structure checks do not judge pedagogy or offensive content, so a
teacher should review generated questions.

## 7. Python execution (Current)

Player answers normally run in a Web Worker through Pyodide. The worker calls
`exec(compile(...))` inside [py-worker.js](../public/py-worker.js). It has its
own global scope and no direct DOM access, which limits what submitted code
can change on the page. If a worker cannot start, `src/py.js` runs the same
harness on the main thread, where submitted code can reach the page; treat all
question code as untrusted. The worker is not a security boundary against
network access or resource exhaustion.

### Generated-question validation (Current)

The Vitest suite checks the bank; when `python3` is available, the audit
executes stored solutions through CPython. LLM-generated questions pass shape
normalization and then `src/validation.js`, which runs the mc output, the fill
answer and the code solution through `PM.py.run`. A generated question is
skipped until it passes and removed when it fails.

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

After a session, clear site data on shared devices to remove the save, key and
sound preference; revoke or check any shared class key's limit. The project
keeps no server copy. If analytics are added, document the purpose, legal
basis, retention and deletion method before classroom use.

## 10. Threat model (Current)

The table lists the current mitigations and the Planned work that remains. The
remaining-work column is not implemented.

| Threat | Impact | Mitigation | Remaining work |
| --- | --- | --- | --- |
| XSS or malicious same-origin script | Reads save and key, spends credits | No HTML injection; canvas text; AI validation | Keep the Preact modal on text inputs and values; add a meta CSP |
| Browser extension or shared device | Reads `pythomon.ai.v1` and the save | Warnings; a key limit caps loss | Use a limited key; clear site data |
| Hostile AI output | Bad questions, crashes, offensive text, prompt injection | `normalize()` allowlists and caps; cooldown; static bank | Zod schema; `PM.py.run` and bank audit gate |
| Supply-chain compromise | Code runs in the page or worker | Lockfile; few runtime deps; Pyodide pinned to 0.26.4 | Review upgrades; consider SRI or self-hosting |
| Save tampering | Impossible progress | `cleanState` and `safePlace` validate | Single-player cheating remains possible |
| Drained key or rate limit | Cost or no AI | Free models; cooldown; static bank | Per-key credit limit; revoke after class |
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
