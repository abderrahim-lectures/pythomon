# Adaptive Learning

Pythomon adapts through a win count today. This document proposes a per-answer event, a per-topic mastery estimate and question selection aimed at the zone of proximal development. It covers the course rationale, the event schema, Elo and Bayesian knowledge tracing, the 70 to 85 percent band, integration points, save bounds, the progress view, the debriefing, LLM generation and validation, and the evaluation protocol. See [COURSE_CONTEXT.md](COURSE_CONTEXT.md) for the course positioning and [ARCHITECTURE.md](ARCHITECTURE.md) for module and save contracts.

**Status:** Current, Planned. The answer log, Elo and BKT estimates, ZPD selection, progress and teacher views, JSON export, free-text debriefing and executable LLM validation are current. The evaluation study is planned.

## Current adaptation (Current)

`battleTier()` in `src/battle.js` returns the higher of the chosen tier and a progress tier: novice at zero wins, apprentice from the first win, adept from the third. Only a win increments `PM.state.battles`. `PM.challenges.next` walks the fixed topic order from `pcSeen` counts, and `PM.challenges.get` picks an unseen question for a topic, tier and kind. `pcSeen` counts answered questions, including a wrong answer the player continued. Three wins anywhere raise every later battle, so a player who misses every string question and one who misses every number question look the same.

On top of that tier, `src/mastery.js` records one event per answer, keeps an Elo rating per topic and scores the candidate questions before the final pick. The win-count tier still chooses the pool; the mastery model chooses within it.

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

For each candidate, compute `p`. Prefer unseen questions with `p` between 0.70 and 0.85, choosing the one closest to 0.775. If none falls in the band, take the closest prediction outside it. Keep the curriculum topic order and the move's kind. Start from the chosen tier, and allow the band to move a topic up or down. When the pool is too small, fall back to the ordinary `PM.challenges.get` pick. The selected prediction is not stored in the first version; adding it would let evaluation measure band hits directly.

## Integration points (Current)

| File | Change |
| --- | --- |
| `src/pc.js` | Counts attempts and start time, then emits one event when the screen closes with a non-cancel result. The `null`/`false`/`true` contract stays. |
| `src/battle.js` | Passes the chosen candidate list through `PM.mastery.choose`; the battle tier still sets the pool. |
| `src/challenges.js` | `get` accepts an optional chooser; callers without model data keep the old pick. |
| `src/main.js` | `newState` and `cleanState` carry `answerLog`, `mastery` and `debriefs`; the pause menu has MASTERY and EXPORT. |
| `src/mastery.js` | Owns the estimator, the event log, the ZPD chooser and state sanitization. It loads after `challenges.js` and before `battle.js` in `src/app.js`. |
| `src/debrief.js` | Builds the three-part gym and final-boss debrief from the same log. |

## Save changes and bounds (Current)

`PM.state` has `answerLog`, `mastery` and `debriefs`. `answerLog` keeps the newest 300 events. On load, unknown topics, tiers and kinds are rejected, `questionId` clips to 80 characters, `attempts` clamps to 1 through 20, and `ms` clamps to 0 through 1,800,000. `mastery` holds six topic entries; Elo ratings clamp to 0 through 3000. `debriefs` holds 16 entries with a badge id, timestamp and a short next-step note. The first version stores one of three offered next steps; a free-text sentence is planned.

`newState` creates the values, `cleanState` validates them, and `PM.state` rides the existing save payload. Old saves load with empty defaults. The bounds keep the save well under 100 KB. The AI key never enters these fields; see [AI.md](AI.md).

## Progress view (Current)

A `SKILLS` entry in the pause menu shows each topic's rating or BKT probability as a bar and the accuracy of answered questions. START toggles Elo and BKT. A `TEACH` entry shows the player name, tier, badges, wins, total answers, accuracy, mode and the per-topic rows, eight at a time with left and right page keys; START exports the progress file. An EXPORT entry writes a JSON file with a schema version, the mastery map, the bounded answer log and the debrief notes; it contains no AI key. A band-hit rate and session time are planned. The pause card also shows a green `ADAPT` line and the current target rate, so a player can see that question selection is adapting rather than fixed.

## Debriefing (Current)

After each gym and the final boss, a dedicated `src/debrief.js` screen shows the trainer and topic, the score, the error that keeps returning (most frequent wrong kind), and a free-text next step. The sentence is stored in the save (up to 240 characters) and appears in the progress export. Escape skips the sentence. This follows the debriefing priority in [COURSE_CONTEXT.md](COURSE_CONTEXT.md).

## LLM generation and validation (Current)

An LLM can write variants at a target difficulty for the chosen topic and tier. The prompt asks for a `difficulty` from 0 to 1, and selection prefers the closest to `1 - target success`. Generated questions enter play only after executable validation in `src/validation.js`: code questions pass their tests through `PM.py.run`; a multiple-choice question's code runs in a new `stdout` mode and must print the correct option; each accepted fill answer runs and, when the prompt names an output, must produce it. A generated question is cached as unvalidated and skipped until it passes; a failure removes it. This mirrors the bank audit in `tests/challenges.test.js`. Static-bank questions are marked validated at load, and the static bank answers whenever validation cannot run.

## Evaluation protocol (Planned)

Five parts: a Python pre-test and post-test; the Flow Short Scale; a self-determination questionnaire on autonomy, competence and relatedness; analytics from the event log (accuracy, band hit rate, mastery change, time); and observation of the debriefing. Compare with the win-count build where possible, report descriptive results and confidence intervals, and obtain consent as described in [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md). Exports use pseudonyms.

## Limits (Current, Planned)

The 89-question bank leaves some topic, tier and kind pools small, so the band often falls back. One estimate per topic ignores sub-skills. Elo is noisy with few events, and BKT needs calibration data. LLM questions vary in quality, which is why executable validation is required. The event log, Elo and BKT, selection, progress and teacher views, export, free-text debrief and validation are implemented; the evaluation study and a live-key AI run are not.

## References

- Abdelrahman, G. M., Wang, Q., & Nunes, B. P. (2023). Knowledge Tracing: A Survey. *ACM Computing Surveys*. https://doi.org/10.1145/3569576
- Corbett, A. T., & Anderson, J. R. (1995). Knowledge tracing: Modeling the acquisition of procedural knowledge. *User Modeling and User-Adapted Interaction*. https://doi.org/10.1007/BF01099821
- Šarić-Grgić, I., Grubišić, A., & Gašpar, A. (2024). Twenty-five years of Bayesian knowledge tracing: A systematic review. *User Modeling and User-Adapted Interaction*. https://doi.org/10.1007/s11257-023-09389-4
- Tomikawa, Y., & Uto, M. (2025). Difficulty-Controllable Multiple-Choice Question Generation Using Large Language Models and Direct Preference Optimization. *IEEE Access*. https://doi.org/10.1109/ACCESS.2026.3674595
- Yan, H., Morland, R., Lin, F. O., Kinshuk, & Ives, C. (2025). Simulating a ZPD-based Knowledge Tracing Model for Enhanced Adaptive Practicing. *IEEE Smart World Congress*. https://doi.org/10.1109/SWC65939.2025.00079
