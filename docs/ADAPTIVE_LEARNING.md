# Adaptive Learning

Pythomon supports two adaptation paths. The algorithmic path updates saved Elo and BKT mastery from answers and selects from the static bank. The optional AI path uses explicit consent, multi-model error analysis and executable validation. This document covers the course rationale, both paths, the 70 to 85 percent band, evidence, privacy and evaluation. See [COURSE_CONTEXT.md](COURSE_CONTEXT.md) and [ARCHITECTURE.md](ARCHITECTURE.md).

**Status:** Current, Planned. Algorithmic selection, the Local Research Log, anonymous-summary AI analysis, validated adaptive questions and executable validation are current. The evaluation study and live-provider checks are planned.

## Two adaptation paths (Current)

| Path | Input and selection | Evidence and network |
| --- | --- | --- |
| **Algorithm** | Answers update saved Elo and BKT mastery. Static selection chooses a bank question near the 0.775 predicted-success target. | Local xAPI-like events record estimates and selections for research. They do not drive selection. No network is needed. |
| **AI** | At least two model ids analyze an anonymous aggregate from selected local events. A deterministic merge chooses a grounded target. The primary model generates one question for it. | Sending needs an exact preview, explicit consent and a click. Generation is a separate confirmation. Provider calls are optional and use the learner's endpoint and key. |

The AI path requires two different model ids, a secure endpoint and two valid analyses. It accepts targets only for topics and question kinds present in the summary. The topic must occur in a battle, and the tier must match `battleTier()`. A generated question must pass worker-backed executable validation before entering the AI cache. Any failure leaves the algorithmic path and built-in bank available.

## Story guardrails (Current)

Every question has a `story` contract from `src/question-story.js`. It contains
the chapter, story context and learning purpose. Battles use the current
trainer or map. Codex practice uses the exact lesson outcome. Ordinary and
adaptive AI prompts carry the contract and require it unchanged in the response.
A missing or changed contract rejects the question before caching. Exact
matching adaptive questions take priority over the bank in that same context.
These checks enforce the story identity and purpose fields. They do not judge
whether the generated prose fits them, so teacher review remains necessary.

## Current adaptation (Current)

`battleTier()` in `src/battle.js` returns the higher of the chosen tier and a progress tier. The progress tier is novice before three badges, apprentice from three badges and adept from eight. `PM.challenges.next` walks the fixed topic order from `pcSeen` counts. `PM.challenges.get` picks an unseen question for a topic, tier and kind. `pcSeen` counts answered questions, including a wrong answer the player continued.

On top of that tier, `src/mastery.js` records one event per answer, keeps an Elo or BKT estimate per topic and scores the candidate questions before the final pick. The tier chooses the pool; the mastery model chooses within it.

## Why ZPD and Flow (Decision)

The zone of proximal development places a task just beyond what a learner can do alone, with support that lets them succeed. The practical proxy is the chance the player answers correctly; the course note sets the target at 70 to 85 percent. Flow adds a clear goal, immediate feedback and a challenge that tracks skill. Too hard produces anxiety, too easy boredom.

Mastery is estimated per topic because one global level hides topic-specific weakness. The chosen tier sets the starting level, and the model may move a topic up or down from there, so the opening choice still matters. The band is a design target to test; learning does not follow automatically.

## The per-answer event (Current)

```json
{ "questionId": "str-a1", "topic": "str", "tier": "apprentice",
  "kind": "mc", "correct": true, "attempts": 2, "ms": 18400 }
```

One event is written when the challenge screen closes with a real result; a cancel writes nothing. `attempts` counts graded submissions on that screen, so RETRY raises it. `ms` runs from open to close. The id is the bank id or the generated `ai-` id. Topic, tier and kind must match the known lists; bounds are under save changes.

## Two mastery estimates (Current, Planned)

### Elo per topic (Current)

Each topic has a player rating `R` and each question a starting difficulty `D`. Predicted success is

`p = 1 / (1 + 10^((D - R) / 400))`.

After result `s` (1 correct, 0 wrong), `R += K * (s - p)`. A typical `K` is 24. `R` starts at 1100, 1300 or 1500 for the chosen novice, apprentice or adept tier. `D` starts at 900, 1100 or 1300 for the question tier, plus 0, 20 or 40 for multiple choice, fill or code. Ratings clamp to 0 through 3000. The first version updates the player rating only; item difficulty calibration is planned. The model is simple and interpretable, with no uncertainty estimate and noise on small samples.

### Bayesian knowledge tracing (Current)

BKT keeps initial mastery `P(L0)`, learning rate `P(T)`, guess rate `P(G)` and slip rate `P(S)`. After a correct answer, `P(L | correct) = P(L)(1 - S) / (P(L)(1 - S) + (1 - P(L))G)`; after a wrong one, `P(L | wrong) = P(L)S / (P(L)S + (1 - P(L))(1 - G))`. The learning step is `P(L) := P(L | obs) + (1 - P(L | obs)) * T`, and predicted success is `P(L)(1 - S) + (1 - P(L))G`. BKT is implemented as an optional mode, with default parameters `P(L0)=0.3`, `P(T)=0.15`, `P(G)=0.2` and `P(S)=0.1`. Both Elo and BKT update on every answer; the MASTERY screen toggles the displayed estimate with START (`PM.mastery.setMode`). The mode is saved with the run. Elo is the default; BKT gives a mastery probability that suits a debriefing, at the cost of calibration data. One skill per topic simplifies several sub-skills into one.

## The 70 to 85 percent band (Current)

For each candidate, compute `p`. Prefer unseen questions with `p` between 0.70 and 0.85, choosing the one closest to 0.775. If none falls in the band, take the closest prediction outside it. Keep the curriculum topic order and the move's kind. Start from the chosen tier, and allow the band to move a topic up or down. When the pool is too small, fall back to the ordinary `PM.challenges.get` pick. Static selection logs the prediction, target, band hit, distance, item difficulty and candidate values for evaluation.

## Integration points (Current)

| File | Change |
| --- | --- |
| `src/pc.js` | Counts attempts and start time, then emits one event when the screen closes with a non-cancel result. The `null`/`false`/`true` contract stays. |
| `src/battle.js` | Passes the chosen candidate list through `PM.mastery.choose`; the battle tier still sets the pool. |
| `src/challenges.js` | `get` accepts an optional chooser; callers without model data keep the old pick. |
| `src/main.js` | `newState` and `cleanState` carry `answerLog`, `mastery` and `debriefs`; the pause menu has MASTERY and EXPORT. |
| `src/mastery.js` | Owns the estimator, the event log, the ZPD chooser and state sanitization. It loads after `challenges.js` and before `battle.js` in `src/app.js`. |
| `src/debrief.js` | Builds the three-part gym and Null debrief from the same log. |

## Save changes and bounds (Current)

`PM.state` has `answerLog`, `mastery` and `debriefs`. `answerLog` keeps the newest 300 events. On load, unknown topics, tiers and kinds are rejected, `questionId` clips to 80 characters, `attempts` clamps to 1 through 20, and `ms` clamps to 0 through 1,800,000. `mastery` holds 17 topic entries; Elo ratings clamp to 0 through 3000. `debriefs` holds 16 entries with a badge id, timestamp and a free-text next-step note.

`newState` creates the values, `cleanState` validates them, and `PM.state` rides the existing save payload. Old saves load with empty defaults. The bounds keep the save well under 100 KB. The AI key never enters these fields; see [AI.md](AI.md).

## Progress view (Current)

A `SKILLS` entry in the pause menu shows each topic's rating or BKT probability as a bar and the accuracy of answered questions. START toggles Elo and BKT. A `TEACH` entry shows the player name, tier, badges, wins, total answers, accuracy, mode and per-topic rows, eight at a time with left and right page keys. START opens the Local Research Log. EXPORT opens the same dialog. Users choose JSON, CSV or TXT, sessions, categories and whether to include response text. Exports contain schema versions, session timing, selection estimates and event details. They contain no AI key. See [RESEARCH_LOG.md](RESEARCH_LOG.md).

## Debriefing (Current)

After each gym and Null, a dedicated `src/debrief.js` screen shows the trainer and topic, the score, the error that keeps returning (most frequent wrong kind), and a free-text next step. The sentence is stored in the save (up to 240 characters). The research log keeps it locally and exports it only when response text is enabled. Escape skips the sentence. This follows the debriefing priority in [COURSE_CONTEXT.md](COURSE_CONTEXT.md).

## LLM generation and validation (Current)

An LLM can write variants at a target difficulty for the chosen topic and tier. The prompt asks for a `difficulty` from 0 to 1, and selection prefers the closest to `1 - target success`. Generated questions enter play only after executable validation in `src/validation.js`: multiple choice needs four distinct options and matching stdout; fill needs an expected prompt output and every accepted answer must produce it; code questions pass every test through `PM.py.runUntrusted`. Generated validation and starter execution refuse the main-thread fallback. Static-bank questions are marked validated at load, and the static bank answers whenever validation cannot run.

## Anonymous AI adaptation (Current)

`src/research-summary.js` projects selected local xAPI-like events into `pythomon.adaptation-summary.v1`. It uses known topic, tier and kind enums, count and duration buckets, and rounded estimates. Rates and weakest-kind labels need at least five answers. The payload is capped at 4,096 bytes. Participant and session ids, exact timestamps, question ids, raw answers, code, reflections, execution details, credentials and model ids stay out.

The Local Research Log shows the exact summary before any request. The user consents to the named endpoint, clicks ANALYZE, reviews the exact generation user prompt, then clicks GENERATE. Multi-model analysis uses temperature zero. Local used ids and code bodies only reject duplicates and never enter the adaptive provider prompt. Local audit events record only branch and count fields. The summary and provider text stay out of the log.

## Evaluation protocol (Planned)

Five parts: a Python pre-test and post-test; the Flow Short Scale; a self-determination questionnaire on autonomy, competence and relatedness; analytics from the event log (accuracy, band hit rate, mastery change, time); and observation of the debriefing. Compare with the win-count build where possible, report descriptive results and confidence intervals, and obtain consent as described in [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md). Exports use pseudonyms.

## Limits (Current, Planned)

The 89-question bank leaves some topic, tier and kind pools small, so the band often falls back. One estimate per topic ignores sub-skills. Elo is noisy with few events, and BKT needs calibration data. AI model ids can be aliases and their outputs can disagree, so two valid analyses do not prove independent evidence or better learning. Anonymous aggregation reduces identifiability but cannot guarantee anonymity. Both adaptation paths and executable validation are implemented; the evaluation study and live-provider checks remain planned.

## References

- Abdelrahman, G. M., Wang, Q., & Nunes, B. P. (2023). Knowledge Tracing: A Survey. *ACM Computing Surveys*. https://doi.org/10.1145/3569576
- Corbett, A. T., & Anderson, J. R. (1995). Knowledge tracing: Modeling the acquisition of procedural knowledge. *User Modeling and User-Adapted Interaction*. https://doi.org/10.1007/BF01099821
- Šarić-Grgić, I., Grubišić, A., & Gašpar, A. (2024). Twenty-five years of Bayesian knowledge tracing: A systematic review. *User Modeling and User-Adapted Interaction*. https://doi.org/10.1007/s11257-023-09389-4
- Tomikawa, Y., & Uto, M. (2025). Difficulty-Controllable Multiple-Choice Question Generation Using Large Language Models and Direct Preference Optimization. *IEEE Access*. https://doi.org/10.1109/ACCESS.2026.3674595
- Yan, H., Morland, R., Lin, F. O., Kinshuk, & Ives, C. (2025). Simulating a ZPD-based Knowledge Tracing Model for Enhanced Adaptive Practicing. *IEEE Smart World Congress*. https://doi.org/10.1109/SWC65939.2025.00079
