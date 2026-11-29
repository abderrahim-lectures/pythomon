# Decisions

This file records the choices made while building the pythomon game.
Each entry names the instructions it serves.
The instructions are in INSTRUCTIONS.md.

Decisions 1 to 21 record the original build. Some are historical where later
work supersedes them; the superseding entries below name the owning document.
Decisions 22 to 30 record the current direction. The documentation index is
[README.md](README.md).

Decision 1: one challenge source. Serves instruction 8. The game reads its
questions from the pools in src/challenges.js. It calls no external API, so it
works offline.

Decision 2: curriculum order. Serves instruction 10. The topic order is
numbers, decisions, text, lists, dicts, classes. It sits in one list in
src/challenges.js. The gym order repeats the core topics for practice.

Decision 3: ranks. Serves instruction 10. A topic can demand a minimum rank.
The ranks are novice, apprentice and adept. The class topic demands the
apprentice rank.

Decision 4: the class gate. Serves instruction 10. The PYTHON door skips the
class topic while the player is a novice. If a novice asks for the class pool,
src/challenges.js serves the newest unlocked topic at the same rank, which is
the dict pool. The class pool still opens at the apprentice rank.

Decision 5: the Trainer PC is canvas. Serves instructions 7 and 9. src/pc.js
draws the whole PC screen on the game canvas. The old page-element code is
gone.

Decision 6: the dict puzzle. Serves instruction 10. One dict question had an
empty answer list, so it could never pass. It is now a multiple-choice question
with four options.

Decision 7: the class pool. Serves instruction 10. The class novice pool was
empty, so its questions moved to the apprentice pool.

Decision 8: real sprites. Serves instructions 11 and 12. The owner asked for
real Pokémon sprites. The game ships PMD-style battle sprites from
PMDCollab/SpriteCollab under CC BY-NC 4.0, and FireRed/LeafGreen overworld
people from pret/pokefirered. The credits files name the sources and the
changes. The drawn art remains a fallback when an image is missing.

Decision 9: no borrowed code. Serves instruction 4. The GitHub search found
four JavaScript Pokémon projects, recorded in
ledger/link-audit/live-2026-10-26.tsv. None is used as a base. They copy
Nintendo assets or stop at a battle demo, and this game needs its own lesson
flow.

Decision 10: three sprite layers. Serves instructions 11 and 12. The game loads
the people folder, the PMD folder and the override folder. An override wins for
the same key, then a people frame, then a PMD frame. The override folder ignores
downloaded images, so personal files stay out of the public repository. Missing
images fall back to the drawn art.

Decision 11: one real map. Serves instructions 11 and 12. The syntax lab uses
a cropped Bill's House map from FireRed, supplied by the owner. The image is
the floor layer, and a hand-written grid supplies collision. The credits are
in assets/maps/CREDITS.md. The other maps keep the drawn tiles, so the game
still looks complete when a map image is missing.

Decision 12: readable PC type and one answer note. Serves instructions 14 and
16. The Trainer PC uses the game font at 8 pixels, 18-character lines and a
five-line prompt (six for code). Feedback always shows the explanation. A
wrong multiple-choice or fill answer also shows `ANSWER: ...`. A code answer
shows `NOT YET n/m` when tests fail, and the error's last line on a crash. Code
solutions draw at 6 pixels with 24-character lines, so the full shape fits
the pane.

Decision 13: one door per interior. Serves instruction 15. Each interior map
has one `D` tile and one warp on that tile. The door art draws both leaves
inside the 16-pixel tile, so it still reads as a double door.

Decision 14: cancel keeps the turn. Serves instruction 17. `PM.pc.open`
resolves true for a correct answer, false for a wrong answer, and null for a
cancel. Battle marks the question used only after a real answer, so ESC costs
no capsule and gives no enemy turn.

Decision 15: backgrounds and sprites at native scale. Serves instructions 18
and 19. Tile maps gain fixed grass, path, water and tall-grass
details. The battle scene has sky bands, clouds, mountains, a town skyline,
trees and a textured field. Battle beasts draw at an integer scale capped at
2 and sit on the platform by their feet. People gain a ground shadow.

Decision 16: battle panels share one bottom row. Serves instruction 5. The
player HP box ends at row 103, and every bottom panel starts at row 104. The
question box, action menu, move menu, bag menu and party menu therefore leave
the HP box whole. The action menu keeps four one-column choices at an 8-pixel
pitch. A party menu with more than four rows grows upward and covers the player
side. The field is painted to row 143 on every frame, so a narrow panel cannot
leave old pixels at the screen edge. The 2x cap and bottom anchor keep every
beast inside its stage.

Decision 17: FireRed overworld people. Serves instructions 11 and 12. The
people layer uses 16 by 32 frames cropped from the Pokémon FireRed and
LeafGreen decompilation at pret/pokefirered. Each walking character has three
frames per direction; the static characters keep one frame per direction. The
draw places the feet on the tile, so the transparent top of the frame reaches
into the tile above. The visible body is about 19 pixels tall, close to the old
16-pixel people. The credits are in assets/people/CREDITS.md. The old drawn
people remain the fallback.

Decision 18: battles get harder with wins. Serves instructions 10 and 19. A
battle picks its question tier from the saved win count: novice at zero wins,
apprentice from one win, adept from three wins. The chosen player rank is a
floor, so a player who picked adept never sees an easier battle. The battle
question header reads BATTLE. Long code prompts wrap at 18 characters.

Decision 19: calm walk and water animation. Serves instruction 5. The player
walk frame changes every 8 ticks, so one step shows two poses instead of four.
NPCs stand still: the drawing code accepts a walk flag, but no map object sets
it. Water highlights move every 200 ticks,
water edge sparkles every 240 ticks, and the lake glint every 320 ticks.

Decision 20: One checked bank generator. Serves instruction 10. `npm run
generate:bank` validates `src/ai-bank.json`: it checks the required fields
for each kind, rejects duplicate prompts and reports errors as `question N:
message`. `--write` rewrites the file in standard two-space JSON only after
a valid run. The command exits 1 on a bank error and 2 on an unknown
argument.

Decision 21: eight gyms along one north road. Serves instruction 10. Each
badge has its own map: BITFORD in BYTEBURG, BOOLE on BOOL BRIDGE, QUOTIA in
INDENTIA, BRACKETT in STACKTON, DICTUS in KEYKEEP, SLICER in SLICECLIFF,
LOOPER in LOOPHAVEN, VECTOR in CORE CITY. Gate N needs N badges. Return roads
stay open, so the player can always go back. The old gym doors are closed and
a keeper explains the move. RIVAL battles sit on ROUTE 1, BOOL BRIDGE,
STACKTON and CORE CITY. TEAM TRACEBACK grunts guard each new leg. The tower
gate needs eight badges. BYTE HOUSE and MOVE HOUSE hold a keeper and a child;
the keeper gives one gift, once.

Decision 22: English only. The game, the question bank, the dialogue and every
document are in English. Proper names keep their published spelling. No
localization layer is planned. Owning document: PRODUCT.md.

Decision 23: static GitHub Pages hosting. The app is a static Vite build served
from the repository's GitHub Pages site with `VITE_BASE=/pythomon/`. There is no
application server, no repository secret and no server-side key. Saves and
user-supplied AI keys live in the browser. Owning documents: GITHUB_HOSTING.md
and PRIVACY_AND_SECURITY.md.

Decision 24: OpenRouter-first AI challenger. Superseded by Decision 35. The
optional live challenger originally used `https://openrouter.ai/api/v1`, with a
key supplied by each player and stored in `localStorage` under
`pythomon.ai.v1`. Owning document: AI.md.

Decision 25: serious/didactic game classification. Pythomon is a serious game
and a didactic game with gamification elements. It is not game-based learning in
the course's strict definition, because it is not an existing commercial game
repurposed for teaching. Owning document: COURSE_CONTEXT.md.

Decision 26: course alignment priorities. Debriefing, explicit objectives,
zone-of-proximal-development and Flow adaptation, formative analytics, a teacher
role and optional cooperation are the gaps that connect the game to the course.
Debriefing and objectives come first. Owning documents: COURSE_CONTEXT.md and
ROADMAP.md.

Decision 27: adaptive learning model. Supersedes Decision 18. Record one event
per answer, estimate mastery per topic with Elo first and BKT only if a mastery
probability is needed, and select questions with a predicted success of 70 to
85 percent. Owning document: ADAPTIVE_LEARNING.md.

Decision 28: multiplayer static-first. Hotseat and asynchronous seeded
challenges fit GitHub Pages. Trystero can add peer-to-peer WebRTC with public
signalling. PartyKit or Colyseus are reserved for authoritative play. A seeded
RNG is required first. Owning document: MULTIPLAYER.md.

Decision 29: refactor and frameworks. New modules use TypeScript; existing
modules gain JSDoc and `checkJs`. Zod validates data at the boundaries. Preact
handles non-canvas UI such as the AI settings modal. ESLint, Prettier, knip and
ts-morph support the work. The custom canvas renderer stays; no Phaser or Kaplay
migration. Owning documents: REFACTOR_PLAN.md and CODE_STYLE.md.

Decision 30: documentation first. The documentation set is written and
reviewed before implementation. It is indexed in README.md, uses the Current,
Planned, Historical and Reference labels, and gives each topic one owning
document. Owning document: README.md.

Decision 31: Preact settings modal. The AI settings live in a Preact and htm
modal outside the canvas, reachable from the title and pause menus. The key is
masked and stored only in browser localStorage. Owning document: AI.md.

Decision 32: Elo mastery and ZPD selection. One event per answer, an Elo rating
per topic and a chooser that prefers 70 to 85 percent predicted success. The
initial rating is 1100, 1300 or 1500 for the chosen tier; question difficulty
starts from 900, 1100 or 1300 plus a kind offset. Owning document:
ADAPTIVE_LEARNING.md.

Decision 33: seeded RNG and asynchronous challenges. Gameplay randomness goes
through PM.rng, and a challenge URL fixes topic, tier, kind, count and seed.
The result is a share code. Hotseat and network play remain planned. Owning
document: MULTIPLAYER.md.

Decision 34: local mastery view and export. The pause menu shows per-topic
ratings and accuracy and exports a versioned JSON file with the answer log and
debrief notes, never the AI key. Owning document: ADAPTIVE_LEARNING.md.

Decision 35: provider-neutral AI challenger with an OpenRouter default. The game
speaks the OpenAI chat-completions protocol. The default profile is
`https://openrouter.ai/api/v1` with `particle-ai/particle-1:free`; the player
can replace the endpoint, key and model, and a local endpoint may run keyless.
The app bundles no key; the player enters one in AI SETTINGS. The static bank
remains the fallback. Owning documents: AI.md and PROMPTS.md.

Decision 36: full curriculum with a slow ramp. The track is 6 parts, 18 regions
and 54 lessons. One lesson teaches one idea. Battle moves open in order: TAP
first, PUSH after two badges, BREAK after five. The Codex reading stays open;
practice opens one lesson at a time. Owning document: CURRICULUM.md.

Decision 37: a long story with three endings. Serpentia's narrative runs 18
chapters across the same 18 regions. The Story Codex chapters follow the map
order; the Source offers DELETE, PASS and CATCH, with CATCH as the true ending.
Owning document: STORY.md.

Decision 38: Open Math Model credit. The game footer names Open Math Model and
links to the OpenMathModel project. The mark in `public/open-math-model.svg` is
an original wordmark, because no upstream logo carries a reuse licence. An
official asset replaces it only with the owner's permission. Owning document:
SPONSORS.md.

Decision 39: nine underlayer regions. Regions 10 to 18 use one 20 by 18 map
each, a shared gym interior, nine leaders and badges 9 to 17. The gate under
Core City opens after Null. The original eight badges keep their numbers, so an
old save still loads. Owning documents: CURRICULUM.md and STORY.md.

Decision 40: skill tree and drill. The Codex has a SKILLS tab with the 54
lessons as nodes. A drill asks one multiple-choice, one fill and one code
question; two correct answers secure the lesson. Reading stays open; practice
still opens one lesson at a time. Owning documents: CURRICULUM.md and
APP_AUDIT.md.

Decision 41: three practice sets per new topic. Each of the 11 new topics has a
novice, apprentice and adept set of one multiple-choice, one fill and one code
question, for 99 offline questions. Owning document: CURRICULUM.md.
