# Pythomon Documentation

This folder holds the written record of Pythomon: its purpose, program
structure, testing, hosting and teaching design. The set is being written ahead
of the adaptive learning, AI settings, multiplayer and refactor work, and each
document separates code that exists from work that is only planned.

Status: Current. This index is maintained with the documentation set; each
document has a status in the map below.

## Status labels

| Label | Meaning |
| --- | --- |
| **Current** | Describes the repository as it exists at the time of writing. Where code and document disagree, the code is right. |
| **Planned** | Describes agreed work that is not implemented. Read it as a specification, never as a description of the running game. |
| **Historical** | A dated record kept for provenance: an audit, transcript, decision log or one-time analysis. It describes a past state and is not updated. |
| **Reference** | Stable look-up material that changes slowly: the Python syllabus, asset licences, terminology. |

A document carries two labels when it mixes states, for example
`Current, Planned`. Inside a document, every major section carries one of three
labels: **Current**, **Planned** or **Decision**. A Decision section records a
choice, the alternatives and the reason, so a later reader does not reopen a
settled question.

## Document map

Every document in the set appears once. Paths are relative to this file.

| Path | Audience | Status | Purpose |
| --- | --- | --- | --- |
| [PYTHOMON_DOCS.tex](PYTHOMON_DOCS.tex) / [PDF](PYTHOMON_DOCS.pdf) | Everyone | Current | The combined hand-authored book: parts, chapters, tables, TikZ diagrams, code listings and bibliography. |
| [README.md](README.md) | Everyone | Current | This index: labels, the document map, reading paths and writing rules. |
| [PRODUCT.md](PRODUCT.md) | Contributor, instructor | Current, Planned | Audience, learning objectives, game loop and feature status. |
| [PLAYER_GUIDE.md](PLAYER_GUIDE.md) | Player | Current | Start, controls, battles, Codex, adaptive learning, AI settings, saves, multiplayer, endings and troubleshooting. |
| [ROADMAP.md](ROADMAP.md) | Contributor, instructor | Current, Planned | Ordered plan for debriefing, objectives, adaptive learning, AI settings, refactor and multiplayer. |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Contributor | Current | Boot order, module map, state, frame loop, battle, questions, saves, rendering and invariants. |
| [REFACTOR_PLAN.md](REFACTOR_PLAN.md) | Contributor | Planned | Staged refactor: TypeScript for new modules, JSDoc and checkJs for current ones, Zod, Preact outside the canvas and file splits. |
| [CODE_STYLE.md](CODE_STYLE.md) | Contributor | Current, Planned | Glossary, module boundaries, validation, formatting and review rules for JavaScript now and TypeScript in new code. |
| [AI.md](AI.md) | Contributor, deployer | Current, Planned | AI challenger: any OpenAI-compatible endpoint, browser-stored key, settings modal, validation and static-bank fallback. |
| [PROMPTS.md](PROMPTS.md) | Contributor | Current | Every system and user prompt the game sends, the expected JSON and the validation rules. |
| [CURRICULUM.md](CURRICULUM.md) | Instructor, contributor | Current, Planned | The full Python track: 6 parts, 18 regions, 54 lessons, the slow difficulty ramp, the 45 to 60 hour journey and the capstone. |
| [STORY.md](STORY.md) | Everyone | Current, Planned | *Pythomon: The Long Loop*: the story bible, 18 chapters, three endings and the scene budget. |
| [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md) | Instructor, researcher | Current, Planned | Per-answer events, Elo and BKT mastery, 70 to 85 percent selection, MASTERY/TEACHER views, free-text debriefing, executable validation and the evaluation protocol. |
| [RESEARCH_LOG.md](RESEARCH_LOG.md) | Instructor, researcher, player | Current | Local xAPI-like event dictionary, playtime and pauses, selection estimates, heuristic indicators, anonymous JSON/CSV/TXT export and deletion. |
| [TEACHER_LOG.md](TEACHER_LOG.md) | Instructor | Current | Session checklist, debrief script, observation sheet and how to read the Local Research Log. |
| [EVALUATION.md](EVALUATION.md) | Researcher | Planned | Pre/post design, Flow and SDT measures, analytics, ethics and reporting for a first classroom study. |
| [COURSE_CONTEXT.md](COURSE_CONTEXT.md) | Instructor, researcher | Current, Planned | The game's position in Session 1: multicriteria grid, nine myths, theoretical anchors and ranked pedagogical gaps. |
| [SYLLABUS.md](SYLLABUS.md) | Instructor, question author | Reference | Python topic order (numbers, decisions, text, lists, dicts, classes), the sources for each stage and the question-design rationale. |
| [MULTIPLAYER.md](MULTIPLAYER.md) | Contributor | Current, Planned | Static-first options: seeded async challenges, hotseat, versus, P2P WebRTC through Trystero, and browser-only rooms; server-based rooms are out of scope. |
| [GITHUB_HOSTING.md](GITHUB_HOSTING.md) | Deployer | Current, Planned | GitHub Pages: static site model, `VITE_BASE=/pythomon/`, the workflow, and the limits of having no server or repository secrets. |
| [REPRODUCTION.md](REPRODUCTION.md) | Deployer, contributor | Current | Local setup, build, unit and end-to-end tests, question-bank check, deployment and troubleshooting. |
| [TESTING.md](TESTING.md) | Contributor | Current, Planned | Test layers and what each proves: Vitest units, Playwright journeys, the bank audit, and checks planned with later work. |
| [APP_AUDIT.md](APP_AUDIT.md) | Owner, reviewer | Historical | The 29 November 2026 application audit: screens, AI key test, free-model comparison, balance, issues fixed and open items. |
| [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md) | Deployer, instructor, researcher | Current, Planned | Key storage and secret rules, data minimisation, and guidance for student data and exports. |
| [DECISIONS.md](DECISIONS.md) | Contributor | Historical | Numbered build decisions, each naming the owner instruction it serves. |
| [AUDIT.md](AUDIT.md) | Owner, reviewer | Historical | Instruction-by-instruction audit of one build against INSTRUCTIONS.md, with verdicts, test evidence and open items. |
| [REA.md](REA.md) | Contributor, reviewer | Historical | Byte-level pass on the reference ROM header and strings, and the four layout conventions the game took from it. |
| [INSTRUCTIONS.md](INSTRUCTIONS.md) | Contributor, auditor | Historical | The owner's prompts quoted in order and grouped into the 19 build instructions the audit checks. |
| [../PLAYTHROUGH.md](../PLAYTHROUGH.md) | Player, tester | Current | Complete route from home to the Source, covering 27 maps and seventeen gyms, with the traps that cost progress. |
| [../NOTICE.md](../NOTICE.md) | Everyone | Reference | Asset provenance, Creative Commons terms, the non-commercial restriction and trademark statements. |
| [SPONSORS.md](SPONSORS.md) | Everyone | Reference | Outside support, the Open Math Model credit and how an official logo is added. |

## Reading paths

### New player

1. [PLAYER_GUIDE.md](PLAYER_GUIDE.md): start, controls, battles, Codex, adaptive
   learning, AI settings, saves and troubleshooting.
2. [CURRICULUM.md](CURRICULUM.md): what the 54 lessons teach and in what order.
3. [STORY.md](STORY.md): the long story behind the regions.
4. [../PLAYTHROUGH.md](../PLAYTHROUGH.md): the full route with the traps.

### New contributor

Start with the front page and the product definition, then read the architecture
before changing code.

1. [../README.md](../README.md): install and start the game.
2. [PRODUCT.md](PRODUCT.md): who the game serves and what it is meant to teach.
3. [ARCHITECTURE.md](ARCHITECTURE.md): module map, state and invariants. Read the
   invariants twice.
4. [CODE_STYLE.md](CODE_STYLE.md): the glossary and the rules new code follows.
5. [TESTING.md](TESTING.md) and [REPRODUCTION.md](REPRODUCTION.md): run the unit
   and end-to-end suites, then the bank check.
6. [DECISIONS.md](DECISIONS.md): why the unusual choices were made.
7. [ROADMAP.md](ROADMAP.md) and [REFACTOR_PLAN.md](REFACTOR_PLAN.md): where work
   is going and which Planned item to pick up.
8. [../PLAYTHROUGH.md](../PLAYTHROUGH.md): play from home to the Source once.

### Course instructor

The teaching documents come first; the audit and tests supply the evidence.

1. [COURSE_CONTEXT.md](COURSE_CONTEXT.md): the multicriteria position, the nine
   myths, the theory and the ranked gaps.
2. [CURRICULUM.md](CURRICULUM.md): the 54-lesson track, the slow ramp and the
   pacing plans.
3. [STORY.md](STORY.md): the narrative that carries the track.
4. [PRODUCT.md](PRODUCT.md): learning objectives and the feature set they map
   to.
5. [SYLLABUS.md](SYLLABUS.md): the Python sequence and its sources.
6. [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md): the mastery model and the
   evaluation protocol.
7. [AUDIT.md](AUDIT.md) and [TESTING.md](TESTING.md): what was verified and
   what remains open.
8. [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md): how learner data and
   API keys are handled.
9. [../PLAYTHROUGH.md](../PLAYTHROUGH.md): the route to demonstrate in class.

### Deployer

1. [GITHUB_HOSTING.md](GITHUB_HOSTING.md): the static hosting model and the
   Pages workflow.
2. [REPRODUCTION.md](REPRODUCTION.md): build, preview and deploy commands.
3. [AI.md](AI.md): how the optional key and endpoint behave without a server.
4. [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md): what must never enter
   the repository or a build.
5. [TESTING.md](TESTING.md): the checks to run before a release.

### Researcher

1. [COURSE_CONTEXT.md](COURSE_CONTEXT.md): the theoretical frame and the
   literature.
2. [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md): the event schema, mastery
   model, selection policy and study design.
3. [AI.md](AI.md): generated-question validation and the static fallback.
4. [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md): consent, storage and
   export limits.
5. [SYLLABUS.md](SYLLABUS.md): the curriculum basis.
6. [AUDIT.md](AUDIT.md) and [TESTING.md](TESTING.md): evidence, coverage and
   known limits.
7. [DECISIONS.md](DECISIONS.md): the design rationale to cite.

## Documentation rules

1. **English only.** Every document, example and comment is in English. Proper
   names keep their published spelling.
2. **Label every major section of a Current, Planned or Decision document.**
   The index tables and Historical or Reference documents are exempt. A Current
   section describes code in the repository. A Planned section is written in
   the future tense and never implies the feature exists. A Decision section
   records the choice, the alternatives and the reason.
3. **One source of truth per topic.** The owning document is listed below.
   Change the fact there, then link to it from anywhere else. Do not copy a
   paragraph into a second document.
4. **Link instead of duplicating.** Use relative links inside the repository so
   the documents work in a clone and on the rendered site. Link to a section
   anchor when a whole document is too broad.
5. **Planned work stays labelled.** The AI settings modal, Elo and BKT mastery,
   MASTERY and TEACHER views, free-text debrief, executable validation, title
   mascot, seeded RNG, asynchronous challenge links, hotseat quiz, co-op battle,
   versus hotseat, Trystero room, experimental networked versus and the Codex
   with its 54 lessons, the skill tree and the nine underlayer regions are
   implemented. Stronger-refereed browser-only P2P, a printable teacher logbook,
   the full refactor, the evaluation study and a live-key AI run are planned.
   Server-based rooms are out of scope: the game targets GitHub Pages. Never
   describe a planned item as done; update the status when code lands.
6. **Keep secrets out.** No API key, token or private learner data belongs in a
   document, example, screenshot, log or export. The app bundles no key. The player's key lives in browser storage under
   `pythomon.ai.v1`, and `.env` is used only by the manual free-model check.
7. **Keep the map complete.** A new document gets a row here with an audience,
   a status and a one-line purpose, and the topic table gains its owner.
8. **Record dates on history.** Audits, transcripts and one-time analyses name
   their date and the build they describe, so a reader can judge their age.

## Topic owners

| Topic | Owning document |
| --- | --- |
| Combined book, PDF and LaTeX source | [PYTHOMON_DOCS.tex](PYTHOMON_DOCS.tex) |
| Product intent, audience and feature status | [PRODUCT.md](PRODUCT.md) |
| Player start, controls and troubleshooting | [PLAYER_GUIDE.md](PLAYER_GUIDE.md) |
| Work sequence and dependencies | [ROADMAP.md](ROADMAP.md) |
| Program structure, state and invariants | [ARCHITECTURE.md](ARCHITECTURE.md) |
| Refactor scope and order | [REFACTOR_PLAN.md](REFACTOR_PLAN.md) |
| Naming, formatting and code conventions | [CODE_STYLE.md](CODE_STYLE.md) |
| AI provider, key, models and validation | [AI.md](AI.md) |
| LLM system and user prompts | [PROMPTS.md](PROMPTS.md) |
| Full Python curriculum and pacing | [CURRICULUM.md](CURRICULUM.md) |
| Story, cast and endings | [STORY.md](STORY.md) |
| Mastery model and evaluation design | [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md) |
| Classroom session and debrief script | [TEACHER_LOG.md](TEACHER_LOG.md) |
| Study design and measures | [EVALUATION.md](EVALUATION.md) |
| Course positioning and theory | [COURSE_CONTEXT.md](COURSE_CONTEXT.md) |
| Python sequence and sources | [SYLLABUS.md](SYLLABUS.md) |
| Multiplayer options | [MULTIPLAYER.md](MULTIPLAYER.md) |
| Hosting and deployment | [GITHUB_HOSTING.md](GITHUB_HOSTING.md) |
| Local commands and troubleshooting | [REPRODUCTION.md](REPRODUCTION.md) |
| Test layers and evidence | [TESTING.md](TESTING.md) |
| Dated application audit | [APP_AUDIT.md](APP_AUDIT.md) |
| Secrets, key storage and learner data | [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md) |
| Past decisions | [DECISIONS.md](DECISIONS.md) |
| Build audit | [AUDIT.md](AUDIT.md) |
| Reference ROM pass | [REA.md](REA.md) |
| Owner prompt record | [INSTRUCTIONS.md](INSTRUCTIONS.md) |
| Play route and gotchas | [../PLAYTHROUGH.md](../PLAYTHROUGH.md) |
| Asset licences and trademarks | [../NOTICE.md](../NOTICE.md) |
| Outside support and the Open Math Model credit | [SPONSORS.md](SPONSORS.md) |
