# Pythomon in the Course Context

Positioning note for Session 1 of *Game-Based Pedagogy and Serious Games*,
Master's in Techno-pedagogical Engineering and Innovation, Faculty of Education
Sciences, Mohammed V University of Rabat, 2026/2027 (Prof. Nihal Ouherrou).

This note places Pythomon inside the conceptual framework of Session 1. It does
not replace `ARCHITECTURE.md` for the technical map or `SYLLABUS.md` for the
Python content. It answers one question: can the game be presented as a
game-based pedagogy design, and what must change for that presentation to be
accurate?

Status: Current, Planned. Related documents: [PRODUCT.md](PRODUCT.md) for
scope, [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md) for the mastery model,
[AI.md](AI.md) for generated questions, and [ROADMAP.md](ROADMAP.md) for the
work sequence.

## Summary

Pythomon is a didactic serious game: it teaches Python through a complete RPG,
with immediate feedback, learning by doing, tiered progression and badges. It
aligns with Session 1 on active learning, error tolerance, contextualization
and differentiation. It now has a first debriefing, visible gym goals, an
Elo-based ZPD selection, a mastery view, a progress export and an AI settings
modal. It still lacks a facilitator role, cooperation, BKT and a formal
evaluation. The remaining sequence is a dedicated debrief screen and free-text
reflection, then LLM variants with executable validation, then the evaluation
study.

## 1. Multicriteria positioning

Session 1 proposes seven criteria for analyzing a playful design. This is
Pythomon on each of them.

| Criterion | Pythomon |
| --- | --- |
| Intention | Teach Python through play. The pedagogical intention is explicit and carried by the fiction: battles are Python challenges. |
| Structure | A complete game: rules, objective, fiction, progression, exploration, battles, ending. |
| Purpose | Disciplinary knowledge (Python), which gives it a didactic dimension. It also develops methodological skills (reading code, predicting, debugging), which gives it a pedagogical dimension. |
| Degree of play | High: pixel-art RPG, exploration, narrative, combat, creature collection. |
| Fidelity to reality | Low: Pokémon-style fiction. It is not a simulation. |
| Context | Self-directed use. The game can be used in class, but it was not designed around a present teacher. |
| Teacher role | Absent from the software. Ada is a narrative guide, not a teacher who observes, prompts or debriefs. |

**Conclusion from the grid.** Pythomon is a **didactic game with a serious
intention**, with gamification elements (points, badges, levels). It borrows
from serious games through its explicit pedagogical intention and from
educational games through its world and narrative. It is not a simulation. The
most accurate category is a hybrid didactic game at the boundary of serious
games and gamification.

This matches the Session 1 recommendation: analyze designs with several
criteria rather than forcing them into one category. Pythomon is hybrid, and
the hybridity is intentional.

## 2. The nine myths from Romero and Sanchez (2020)

| Myth | What Pythomon does | What is missing |
| --- | --- | --- |
| Games are a new idea | The game belongs to a long tradition; it claims no novelty. | Nothing to correct. |
| Games are a pedagogical trick | Solving Python questions is the core of the battle. The game does not hide the learning. | State the learning objectives to the player. |
| Games are mainly for children | The novice, apprentice and expert tiers address adults as well. | The Pokémon style can suggest the opposite; state the audience in the presentation. |
| Gamification improves learning | Badges and XP do not carry the learning; the questions, feedback and explanations do. | An explicit debriefing. |
| Games are solitary and competitive | Pythomon is single-player. | There is no cooperative dimension; this is a limit to acknowledge or address with a two-player mode. |
| Games develop only procedural skills | The questions ask the player to predict, read, correct and write code. | Make that conceptual progression visible. |
| Games are incompatible with assessment | The game uses formative assessment: immediate feedback, explanations, retry. | A progress view and a debriefing to turn traces into assessment. |
| AI will replace teachers | AI is optional and generates questions. The teacher remains outside the game. | State explicitly that the game complements teaching. |
| People learn better by playing | Not automatically. The game alone is not enough. | The debriefing, the most important point in Session 1. |

Myth 9 is the most important for what follows. Session 1 insists that
debriefing is what anchors learning. Pythomon now has a first three-part
debrief after each gym and the final boss; a dedicated screen and a free-text
next step remain planned.

## 3. Theoretical anchors

### Behaviorism

Pythomon uses immediate rewards: XP, levels, badges, success sounds and
correct/incorrect feedback. This is the behaviorist layer of the game. It works
for short-term engagement. The risk is the overjustification effect: if badges
become the goal, intrinsic motivation can fall. Rewards should remain markers
of progress, not the purpose of the game.

### Cognitivism

Progression by level and by topic respects increasing cognitive load. Code
questions follow a logic close to PRIMM: show code, ask for a prediction,
explain, then ask the player to write code. The game organizes information
(Syllabus, topic order) and offers progressive challenges.

### Constructivism

The player learns by doing: they write code, run it, see the result and try
again. Errors are allowed and retried. Exploring towns and routes gives the
problems a context. This is the strongest dimension of the game.

### Socio-constructivism

The zone of proximal development (ZPD) is present in the intention: novice,
apprentice and expert tiers place questions above the player's supposed level.
But the ZPD is approximated by the number of wins, not by a measure of mastery.
Peer collaboration does not exist. NPCs (Ada, residents, trainers) act as
guides, without real social interaction.

### Flow

Combat is where Flow can occur: clear objective, immediate feedback, increasing
challenge. The challenge level is set by `battleTier()` from the win count.
This is a first challenge/skill balance, but a coarse one: a player who wins
three battles moves to "expert" even if their errors concentrate on one topic.
The risk is anxiety on weak topics and boredom on mastered ones.

### Self-determination theory (Deci and Ryan)

- **Autonomy**: starter choice, free exploration, voluntary practice from the
  menu. The game leaves real freedom of route.
- **Competence**: levels, badges, feedback, explanations. Progress is visible.
- **Relatedness**: the fiction and NPCs create a sense of belonging to the
  world, but there is no real social dimension.

### Overjustification effect

Badges, XP and item rewards can weaken intrinsic motivation if they become the
reason to play. Session 1 cites Deci (1971) and Lepper et al. (1973). For
Pythomon, the practical consequence is to present rewards as traces of progress
and to keep problem solving as the main source of satisfaction.

## 4. Game mechanics and course concepts

| Mechanic | Implementation | Concept |
| --- | --- | --- |
| Exploration, towns, routes | `src/data.js` `MAPS`, `src/world.js` | Contextualization, situated learning |
| Combat and questions | `src/battle.js`, `src/pc.js` | Active learning, formative assessment |
| Feedback and explanation | `src/pc.js`, `src/ui.js` | Error tolerance, immediate feedback |
| Novice, apprentice, expert tiers | `src/battle.js` `battleTier()` | Differentiation, ZPD |
| Badges, XP, levels | `src/main.js`, `src/battle.js` | Behaviorism, need for competence |
| Starter choice, exploration | `src/data.js` `takeStarter` | Autonomy |
| NPCs and narrative | `src/data.js` `PM.scripts` | Context, relatedness (weak) |
| Question bank and retries | `src/challenges.js` | Formative assessment, differentiation |
| Optional AI | `src/ai.js` | Personalization; AI remains a tool |
| Traces `pcSeen`, `battleSeen` | `src/main.js`, `src/pc.js` | Learning analytics (partial) |

## 5. Gaps and priorities

### Priority 1: a debriefing

Session 1 repeats that the game alone is not enough and that debriefing is
crucial. Pythomon now has a first three-part version. The fuller proposal is a
dedicated screen after each gym and after the final boss:

1. **What you learned**: the topics worked on and the skills used, based on the
   questions asked.
2. **The error that keeps returning**: the most frequent question or error
   type, with the corresponding explanation.
3. **What you will try next**: one free-text sentence from the player, stored in
   the save.

The debriefing can be a `src/main.js` scene, drawn with `PM.ui`, fed by the
existing traces. It does not require an adaptive model.

### Priority 2: explicit objectives

`SYLLABUS.md` describes the stages, but the player does not see them. Proposal:
show the gym objective at the entrance (topic, target skill, example) and repeat
it in the pause menu. This answers myth 2 (the game is not a trick) and myth 6
(the game develops concepts, not only gestures).

### Priority 3: ZPD and Flow adaptation

The current `battleTier()` uses the win count. Proposal: record every answer
(question, topic, level, kind, correct/incorrect, time, attempt), estimate
mastery per topic, then choose questions whose predicted success is close to
70 to 85 percent. That is the ZPD band: hard enough to learn, feasible enough
to avoid disengagement.

Two models fit the game:

- **Elo per topic**: simple, interpretable, a few lines of JavaScript. Each
  question has an estimated difficulty; each player has a level per topic; the
  predicted success follows a logistic curve.
- **Bayesian knowledge tracing (BKT)**: four parameters per skill (initial
  mastery, learning rate, guess rate, slip rate). More interpretable
  pedagogically, a little heavier to calibrate.

For a course prototype, Elo is enough. BKT becomes useful when the game must
display a mastery value per topic and a debriefing based on learning states.
Both approaches are documented in the references below.

The AI can then generate variants at a target difficulty, provided they are
validated by the existing Python harness (`PM.py.run`) and the bank audit. The
static bank remains the safety net.

### Priority 4: formative traces

The game already stores `pcSeen`, `battleSeen` and `battleCodes`. What is
missing is a progress screen: mastery per topic, frequent errors, time spent,
remaining questions. A JSON export would let a teacher prepare the class
debriefing. This is the learning-analytics dimension of myth 7.

### Priority 5: the teacher role

The game should say that it complements the teacher (myth 8). Two light
additions: a note in the pause menu ("this game is played with support"), and
a teacher's logbook in the documentation: objectives, possible debriefing,
limits. Ada can remain the narrative guide; the facilitator role belongs to the
teacher.

### Priority 6: language consistency

The game, the question bank, the dialogue and all documentation are in English.
New strings, questions and documents stay in English. This is a project
decision; no localization layer is needed.

### Priority 7: cooperation

Session 1 values cooperation. Pythomon is single-player. A two-player mode (two
players answer one question each, or split the battles) is possible, but it is
outside the scope of Session 1. Treat it as an extension, not a prerequisite.

## 6. Implementation proposal

### Phase 1: debriefing and objectives

- A debriefing screen after each gym, with the three questions above.
- The gym objective shown at the entrance and in the pause menu.
- No change to the adaptive model.
- Files: `src/main.js`, `src/ui.js`, `src/data.js`, `README.md`.

### Phase 2: adaptive model

- Answer log: `{questionId, topic, tier, kind, correct, attempts, ms}`, bounded
  in the save.
- Elo per topic, or BKT if the debriefing must display mastery.
- Question selection by proximity to the target success rate.
- Progress view in the pause menu.
- Files: `src/challenges.js`, `src/battle.js`, `src/pc.js`, `src/main.js`.

### Phase 3: assisted generation and evaluation

- LLM generation of variants at a target difficulty, validated by `PM.py.run`
  and the bank audit.
- Export of traces for the teacher.
- Evaluation protocol: Python pre-test/post-test, Flow Short Scale, SDT
  questionnaire (autonomy, competence, relatedness), trace analysis, debriefing
  observation.

## 7. Limits

- Single-player, with no real collaboration.
- Fiction with low fidelity to reality; it is not a simulation.
- The teacher role is absent from the software.
- The current adaptation is based on wins, not mastery.
- AI is optional and does not replace pedagogical validation.
- The game and all documentation are in English.

These limits do not disqualify the game. They define what to say in a course
presentation: Pythomon is a hybrid didactic game, strong on active learning and
feedback, incomplete on debriefing and fine-grained adaptation.

## 8. References

Course references:

- Alvarez, J., & Djaouti, D. (2011). *Serious Games: An Introduction*.
- Brougère, G. (2005). *Play and Learning*. Paris: Economica. (English
  translation of the title.)
- Caillois, R. (1961). *Man, Play and Games*. Free Press. (Original work
  published 1958.)
- Csikszentmihalyi, M. (1990). *Flow: The Psychology of Optimal Experience*.
  Harper & Row.
- Deci, E. L., & Ryan, R. M. (2000). The "what" and "why" of goal pursuits:
  Human needs and the self-determination of behavior. *Psychological Inquiry*.
- Deterding, S., Dixon, D., Khaled, R., & Nacke, L. (2011). From game design
  elements to gamefulness: Defining "gamification". *MindTrek*.
- Huizinga, J. (1955). *Homo Ludens: A Study of the Play-Element in Culture*.
  Beacon Press. (Original work published 1938.)
- Lepper, M. R., Greene, D., & Nisbett, R. E. (1973). Undermining children's
  intrinsic interest with extrinsic reward. *Journal of Personality and Social
  Psychology*.
- Piaget, J. (1952). *The Origins of Intelligence in Children*. International
  Universities Press. (Original work published 1936.)
- Romero, M., & Sanchez, E. (2020). *Learning by Playing*. Paris: Retz.
  (English translation of the title.)
- Sauvé, L., Renaud, L., & Gauvin, M. (2007). Simulation and game: A conceptual
  continuum. (English translation of the title.)
- Vallerand, R. J., Pelletier, L. G., Blais, M. R., Brière, N. M., Senécal, C.,
  & Vallières, E. F. (1992). The Academic Motivation Scale: A measure of
  intrinsic, extrinsic, and amotivation in education. *Educational and
  Psychological Measurement*.
- Vygotsky, L. S. (1978). *Mind in Society: The Development of Higher
  Psychological Processes*. Harvard University Press.

Adaptive-learning references (verified in papergraph):

- Abdelrahman, G. M., Wang, Q., & Nunes, B. P. (2023). Knowledge Tracing: A
  Survey. *ACM Computing Surveys*. https://doi.org/10.1145/3569576
- Corbett, A. T., & Anderson, J. R. (1995). Knowledge tracing: Modeling the
  acquisition of procedural knowledge. *User Modeling and User-Adapted
  Interaction*. https://doi.org/10.1007/BF01099821
- Hooshyar, D., Huang, Y.-M., & Yang, Y. (2022). GameDKT: Deep knowledge
  tracing in educational games. *Expert Systems with Applications*.
  https://doi.org/10.1016/j.eswa.2022.116670
- Park, J.-W., Park, S., Won, H.-S., & Kim, K.-M. (2024). Large Language Models
  are Students at Various Levels: Zero-shot Question Difficulty Estimation.
  *Findings of EMNLP*. https://doi.org/10.18653/v1/2024.findings-emnlp.477
- Šarić-Grgić, I., Grubišić, A., & Gašpar, A. (2024). Twenty-five years of
  Bayesian knowledge tracing: A systematic review. *User Modeling and
  User-Adapted Interaction*. https://doi.org/10.1007/s11257-023-09389-4
- Tomikawa, Y., & Uto, M. (2025). Difficulty-Controllable Multiple-Choice
  Question Generation Using Large Language Models and Direct Preference
  Optimization. *IEEE Access*. https://doi.org/10.1109/ACCESS.2026.3674595
- Yan, H., Morland, R., Lin, F. O., Kinshuk, & Ives, C. (2025). Simulating a
  ZPD-based Knowledge Tracing Model for Enhanced Adaptive Practicing. *IEEE
  Smart World Congress*. https://doi.org/10.1109/SWC65939.2025.00079
