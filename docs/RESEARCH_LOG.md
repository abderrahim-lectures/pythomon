# Local Research Log

Status: Current. The log and all three export formats run in the browser.
No application server, account, database or automatic upload is used.

## Guarantees and limits

- The log uses `localStorage` under `pythomon.research.v1`.
- The game save remains separate under `pythomon.save.v1`.
- Raw events leave the device only through a chosen export. Selected events can also contribute to a coarse AI summary after exact preview and explicit consent. Aggregation cannot guarantee anonymity.
- GitHub Pages can host the feature because every operation is client-side.
- Browser storage is readable by the user and scripts on the same origin. It is
  not encrypted or a security boundary.
- If `localStorage` is unavailable or throws, the log falls back to memory.
  Exports state this fallback. A reload clears memory-only data. The dialog
  shows `MEMORY ONLY · EXPORT BEFORE RELOAD` when this happens.
- The store keeps at most 2,000 events and 50 sessions. Each stored response,
  response copy or execution string is capped at 4,000 characters. Old sessions
  and events are evicted. `droppedEvents` records the number dropped, so an
  export never implies unlimited history.
- The generated `participantId` and session ids are random identifiers. They
  contain no player name. Anonymity is not guaranteed when response text or
  other identifying content is included.

## Statement model

The event shape follows the xAPI Statement model. xAPI requires actor, verb and
object (xAPI Data, section 2.2). Statement id, timestamp, result and context are
optional (section 2.4). Result `success`, `completion`, `response` and
`duration` are optional (section 2.4.5). Context `registration` is an optional
UUID (section 2.4.6.1).

Each local statement contains:

- `id`: a random event id.
- `timestamp`: the event's wall-clock time in ISO format.
- `actor.account`: the public Pythomon home page and the random `participantId`.
- `verb.id` and `verb.display`: the event name.
- `object.id` and `object.type`: the quiz, session, feedback, estimate,
  reflection, lesson or turn.
- `context.sessionId` and `context.registration`: the owning session id.
- `context.category`: a user-selectable export category.
- `context.extensions` and `result.extensions`: the event details below.
- `result.success`, `result.completion`, `result.response` and
  `result.duration` where they apply.

The `response` value holds response text locally. Export code excludes it by
default. The text is included only after the user enables **Include response
text** and sees the warning.

## Time model

Sessions record `startedAt`, `endedAt`, `activeMs` and `pausedMs`. The first two
are wall timestamps. Active time excludes paused time. Wall time includes it.
Each question also has `elapsedMs` and `activeMs` at submission and completion.

Pause reasons are independent. A hidden tab adds `hidden`. Opening the research
dialog adds `research-dialog`. Removing one reason does not resume the session
while another remains. `pagehide` closes the current session. A back-forward
cache restore starts a fresh session with its own `session-started` event.
Repeated pause and resume events do not add the same reason or duration twice.
If the tab closes without `pagehide`, recovery ends the old session at its last
recorded action. Offline time is excluded from active time. An open question or
reflection keeps its earlier active segment and adds time from the restored
session. A new session created while the dialog is open keeps the
`research-dialog` pause.

## Event dictionary

| Category and verb | Meaning and main details | Definition source |
| --- | --- | --- |
| `session.session-started` | A browser session starts. Id, start time and build schema. | xAPI timestamp and registration, sections 2.4.6.1 and 2.4.7. |
| `session.session-ended` | A session closes. End time, active time and paused time. | xAPI duration and completion, section 2.4.5. |
| `session.paused` | A reason starts a pause or nested pause. Reason and timestamp. | Hou et al. (2025), Data preprocessing: timestamped digital events. |
| `session.resumed` | A reason ends. Active timing resumes only after all reasons end. | Hou et al. (2025), temporal event sequences. |
| `question.shown` | A question instance opens. Question id, topic, tier, format, source, story chapter, learning purpose and correlation id. | Hou et al. (2025), Materials and measures: question and action types. |
| `question.response-submitted` | A first or later response is submitted. Correctness, attempt number, selected option, response text, elapsed and active time, and execution results. | Hou et al. (2025), Materials and measures: correct and incorrect submissions and first submission. |
| `question.retry` | The player chooses another attempt. Previous attempt count and question id. | Hou et al. (2025): transitions involving incorrect submissions. |
| `question.cancelled` | A question closes without a recorded final answer. Attempt history and elapsed and active time. | Implementation event. It is separate from an incorrect submission. |
| `question.completed` | A question closes with a final answer. Attempts, mistakes, elapsed time and active time. | Hou et al. (2025): submissions and their temporal ordering. |
| `feedback.shown` | The game shows correctness, an explanation or code results, and may offer retry. | Plass et al. (2015), pp. 262-263: challenge-response-feedback. |
| `mastery.static-selection` | The static branch selects a question. Prediction, target band, band hit, distance, item difficulty and candidate values. | Daoudi (2022), Objectives of applying learning analytics to serious games. |
| `mastery.ai-selection` | The AI-first branch selects a question. Item difficulty when present, curriculum target, ranking distance and metadata availability. | Daoudi (2022): personal adaptation and its evidence requirements. |
| `mastery.estimate-updated` | A recorded answer updates estimates. Elo and BKT before and after, selected mode, prediction before and after, and attempts. | Daoudi (2022); Šarić-Grgić et al. (2024), The vanilla BKT model. |
| `mastery.adaptive-analysis` | Consented multi-model analysis merges. Only branch, model count and target count. | Implementation audit event. The summary and model ids stay out. |
| `mastery.adaptive-generation` | AI-adaptive generation finishes validation. Only accepted, rejected and target counts. | Implementation audit event. Question and provider text stay out. |
| `reflection.opened` | The post-gym or Null written prompt opens. Trainer id and topic. | Alf et al. (2023), pp. 622-623: experience and reflection. |
| `reflection.saved` | The player saves a note. Origin, active time and note length. Text stays local unless response text is enabled. | Alf et al. (2023). A saved note alone does not show reflection quality. |
| `reflection.skipped` | Escape closes the prompt. Origin is `escape`; an empty Save is `empty-save`. | Implementation events required to distinguish the two close paths. |
| `progression.lesson-seen` | A lesson first opens. Lesson id, badges, formats, target rate and progress totals. | Gundersen and Lampropoulos (2025), RQ4: progression. |
| `progression.lesson-completed` | A lesson completes under its answer rule. The same progression fields. | Gundersen and Lampropoulos (2025), RQ4. |
| `collaboration.turn-completed` | A hotseat, versus or network turn ends. Anonymous role, mode, move, result and damage when available. Network play records the local player's turn on each device. | Giannakoulas and Xinogalos (2023), RQ2 and Discussion: observation and collaboration. |
| `system.export.previewed` | A preview is generated from the selected records. Format and filter metadata. | Implementation audit event. |
| `system.export.downloaded` | A file is downloaded locally. Format and filter metadata. | Implementation audit event. |
| `system.data.deleted` | A confirmed deletion occurs. Selected session or all. | Implementation audit event. |

`feedback.shown` is system feedback after a response. It is not a learner's
request for a hint or solution. Hou et al. distinguish those actions, so the
log does not infer adaptive or maladaptive help-seeking from this event.

A correct answer does not establish the intended reasoning procedure. Pyrates
(Branthôme 2024, Sections 3.1 and 5.1) motivates separate analysis of intended
procedures and shortcuts. `firstAttempt`, selected options and execution details
support that later analysis; they do not supply the reasoning code by themselves.

## KPI fields

- **Attempts and mistakes:** attempts count submissions. Mistakes count failed
  submissions. Final-result accuracy stays separate from first-attempt accuracy.
- **Quiz duration:** `elapsedMs` is wall time. `activeMs` excludes pauses.
- **Session playtime:** active and paused milliseconds are reported separately.
- **Static selection:** prediction, 0.70-0.85 band, 0.775 target, band hit and
  distance. These values describe selection, not calibrated mastery.
- **AI selection:** item difficulty when present, target and ranking distance.
  The distance is not a predicted success probability.
- **AI adaptation:** branch, model count, target count and accepted/rejected counts
  distinguish consented AI analysis and generation from static and ordinary AI selection.
- **Estimate changes:** Elo and BKT values before and after each response.
- **Reflection:** `edited`, `empty-save` or `escape`, active time and note length.
- **Progression:** lesson, badges, unlocked formats, target rate and totals.
- **Collaboration:** anonymous role, turn, mode, move and result. Turn-taking
  alone does not demonstrate communication or social-skill improvement.

## Heuristic indicators

The store derives four implementation-defined indicators locally:

1. three or more failed `question.response-submitted` events on one object;
2. two rapid failed submissions within three seconds on one object;
3. a continuous pause of at least 120 seconds, including overlapping reasons;
4. inactivity of at least 600 seconds, or an ended session with failed submissions
  and no successful submission.

Completion, estimate, reflection and system events do not count as submissions.
An ended session with only system or reflection events has no ended-without-success
signal. Inactivity is evaluated separately from session timestamps. Each
indicator is labelled **Possible frustration indicator (heuristic)**. These rules
are not validated emotion detection. Hou et al. show why repeated actions and
transitions can support analysis, but the rules still need classroom validation.
Flow or psychological needs require a self-report instrument, such as the Flow
Short Scale (Rheinberg et al. 2003, Section 4.1, p. 9) or the Basic Psychological
Need Satisfaction and Frustration Scale (Chen et al. 2015, Scale development and
validation, pp. 225-227).

## Story contracts

`src/question-story.js` binds every question to a chapter and learning purpose
from the curriculum. Codex practice uses the exact lesson outcome. Battles use
the current trainer or map. Ordinary and adaptive AI must return the same
contract unchanged. Missing or changed contracts are rejected before caching.
Question events and exports keep `storyChapter` and `storyPurpose`, so an audit
can check which story produced the answer. The AI summary does not include these
fields. Its allowlist carries only topic and tier.

## Anonymous AI summary

`src/research-summary.js` converts selected local events into
`pythomon.adaptation-summary.v1`. This is the only data shape sent for AI
adaptation. It uses known topic, tier and kind enums, count and duration buckets,
and rounded estimates. Rates and weakest-kind labels require five answers. The
payload is capped at 4,096 bytes. It excludes participant and session ids, exact
timestamps, question ids, raw answers, code, reflections, execution details,
credentials and model ids.

The exact JSON is visible before consent. The user checks consent and clicks
ANALYZE. At least two different model ids return valid targets. Targets must use
a topic and kind in the summary. They must also match a battle topic and the current battle tier. The user then reviews the merged targets and the
exact generation data before clicking GENERATE. Analysis and generation are
separate network actions. There is no background upload. Aggregation reduces
identifiability but cannot guarantee anonymity.

The algorithmic path does not read these events to select questions. Saved Elo
and BKT estimates drive static selection; the events provide research evidence.
AI-adaptive questions use the `ai-adaptive` branch and show `ADAPT AI` in the
challenge. Local audit events keep only the branch and count fields.

## Export and deletion

The **EXPORT** action in the pause menu and **START** on the teacher screen open
the research dialog. Users choose:

- JSON, CSV or readable TXT;
- all sessions, the current session or one earlier session;
- any of nine categories: session, question, feedback, mastery, reflection,
  progression, collaboration, signal and system;
- whether to include response text. It is off by default.

The preview is the exact string passed to the file download. Empty selections
are rejected with an error. CSV escapes commas, quotes and line breaks and
prefixes formula-leading text with an apostrophe. Its `details` cell carries the
remaining structured event details as JSON. CSV also has `durationMs`,
`activeMs` and `pausedMs` columns. TXT reports the same durations and states
that heuristic signals do not measure emotions.

Code-test outputs are summarized as `testCount` and `passedCount` by default.
Execution errors and individual test outputs are included only when response
text is enabled. They can contain learner-entered text. Player names, AI
configuration, endpoints, keys, tokens and unrelated local storage are excluded
in every format. System audit events retain their format, filter, scope and
event-count metadata. A current-session export records the resolved session id.

Research-only deletion needs a second confirmation. It can remove the selected
session or the whole research log. It preserves the game save, AI settings and
unrelated local storage. A failed storage write shows an error and keeps the
log. Clearing the log keeps the random `participantId`. The next audit event
starts a new session with `session-started` and `data.deleted`.

**DELETE ALL PYTHOMON DATA** is a separate two-step action. It removes
`pythomon.save.v1`, `pythomon.research.v1`, `pythomon.ai.v1` and
`pythomon.muted`. It also clears the app-scoped Trystero identity and rotates
`participantId`. Pause and page-hide cannot recreate the log with the old id.
Other projects on the same origin stay unchanged. The code verifies every
removal. It resets successfully removed keys in memory and returns to a fresh
title only after complete success. A failed removal leaves the dialog open with
a `Delete incomplete` error. Failed keys stay available for retry.

## Sources

- xAPI Data, sections 2.2 and 2.4: Statement fields, actor, verb, object,
  result, duration, context, registration and timestamp.
- Hou, C., Kuhlmann, S. L., Greene, J. A., Bernacki, M. L., & Hogan, K. A.
  (2025). Process mining measures students' help-seeking transitions when
  completing assignments in an online learning and assessment platform.
  *Metacognition and Learning* 20, 40. https://doi.org/10.1007/s11409-025-09442-0.
  Materials and measures; Data preprocessing; Discussion; Practical contribution.
- Branthôme, M. (2024). Pyrates: design and evaluation of a serious game aimed
  at introducing Python programming and easing the transition from blocks.
  *ACM Transactions on Computing Education* 24(1), Article 12. Sections 3.1,
  4 and 5.1. https://doi.org/10.1145/3639061.
- Giannakoulas, A., & Xinogalos, S. (2023). Studying the effects of educational
  games on cultivating computational thinking skills to primary school students:
  a systematic literature review. *Journal of Computers in Education* 11(4),
  1283-1325. RQ2 and Discussion. https://doi.org/10.1007/s40692-023-00300-z.
- Daoudi, I. (2022). Learning analytics for enhancing the usability of serious
  games in formal education: a systematic literature review and research agenda.
  *Education and Information Technologies* 27, 11237-11266. Objectives of
  applying learning analytics to serious games.
- Plass, J. L., Homer, B. D., & Kinzer, C. K. (2015). Foundations of game-based
  learning. *Educational Psychologist* 50(4), 258-283, pp. 262-263.
- Alf, T., de Wijse, M., & Trautwein, F. (2023). The role of reflection in
  learning with simulation games: a multi-method quasi experimental research.
  *Simulation & Gaming* 54(6), 621-644, pp. 622-623.
- Gundersen, S. W., & Lampropoulos, G. (2025). Using serious games and digital
  games to improve students' computational thinking and programming skills in
  K-12 education: a systematic literature review. *Technologies* 13(3), 113.
  RQ4. https://doi.org/10.3390/technologies13030113.
- Rheinberg, F., Vollmeyer, R., & Engeser, S. (2003). Die Erfassung des
  Flow-Erlebens. Section 4.1, p. 9. https://doi.org/10.23668/psycharchives.8590.
- Chen, B., et al. (2015). Basic psychological need satisfaction, need
  frustration, and need strength across four cultures. *Motivation and Emotion*
  39, 216-236, Scale development and validation, pp. 225-227.
  https://doi.org/10.1007/s11031-014-9450-1.
- Šarić-Grgić, I., Grubišić, A., & Gašpar, A. (2024). Twenty-five years of
  Bayesian knowledge tracing: a systematic review. *User Modeling and
  User-Adapted Interaction* 34, 1127-1173. The vanilla BKT model.
  https://doi.org/10.1007/s11257-023-09389-4.
