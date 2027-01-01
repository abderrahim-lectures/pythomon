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
and differentiation. It now has dedicated free-text debriefing, visible gym
goals, Elo and BKT selection, optional cooperation and the Local Research Log.
The formal evaluation remains planned.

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
| Teacher role | Absent from the software. Ada is a narrative guide. No teacher observes, prompts or debriefs in the software. |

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
| Games are mainly for children | The novice, apprentice and adept tiers address adults as well. | The Pokémon style can suggest the opposite; state the audience in the presentation. |
| Gamification improves learning | Badges and XP do not carry the learning; the questions, feedback and explanations do. | Independent learning evaluation. |
| Games are solitary and competitive | Hotseat co-op, versus, asynchronous challenges and experimental networked play are implemented. | Stronger-refereed online play remains planned. |
| Games develop only procedural skills | The questions ask the player to predict, read, correct and write code. | Keep the conceptual progression visible in each story contract. |
| Games are incompatible with assessment | The game uses formative assessment: immediate feedback, explanations, retry, progress views and debriefing. | Calibrate mastery estimates through the planned study. |
| AI will replace teachers | AI is optional. Local Elo/BKT selection needs no provider, and the AI path requires consent. The teacher remains outside the game. | State explicitly that the game complements teaching. |
| People learn better by playing | Not automatically. The game alone is not enough. | Evaluate learning with the planned protocol and keep the debriefing. |

Myth 9 is the most important for what follows. Session 1 insists that
debriefing anchors learning. Pythomon has a dedicated three-part debrief
after each gym and Null. It includes a free-text next step stored in the save.

## 3. Theoretical anchors

### Behaviorism

Pythomon uses immediate rewards: XP, levels, badges, success sounds and
correct/incorrect feedback. This is the behaviorist layer of the game. It works
for short-term engagement. The risk is the overjustification effect: if badges
become the goal, intrinsic motivation can fall. Rewards should remain markers
of progress. Problem solving should remain the purpose.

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

The zone of proximal development (ZPD) guides the tiered questions and the
70 to 85 percent predicted-success band. Elo and BKT estimate mastery per
topic. The optional AI path proposes targets only from summary evidence and
a current battle context. Hotseat co-op, versus and asynchronous challenges
support peer activity. NPCs (Ada, residents, trainers) remain narrative guides.

### Flow

Combat is where Flow can occur: clear objective, immediate feedback, increasing
challenge. `battleTier()` uses the chosen tier and badge progress. Apprentice
starts at three badges and adept at eight. Static selection then uses Elo or BKT
to prefer questions near the target band. These estimates still need calibration
with learner data.

### Self-determination theory (Deci and Ryan)

- **Autonomy**: starter choice, free exploration, voluntary practice from the
  menu. The game leaves real freedom of route.
- **Competence**: levels, badges, feedback, explanations. Progress is visible.
- **Relatedness**: the fiction and NPCs create a sense of belonging. Hotseat
  co-op, versus and asynchronous challenges add shared play.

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
| Novice, apprentice, adept tiers | `src/battle.js` `battleTier()` | Differentiation, ZPD |
| Badges, XP, levels | `src/main.js`, `src/battle.js` | Behaviorism, need for competence |
| Starter choice, exploration | `src/data.js` `takeStarter` | Autonomy |
| NPCs and narrative | `src/data.js` `PM.scripts` | Context, relatedness (weak) |
| Question bank and retries | `src/challenges.js` | Formative assessment, differentiation |
| Optional AI | `src/ai.js`, `src/ai-adaptive.js` | Two paths: algorithmic selection and consented multi-model analysis; AI remains a tool |
| Traces `pcSeen`, `battleSeen` | `src/main.js`, `src/pc.js` | Learning analytics (partial) |

## 5. Gaps and priorities

### Priority 1: a debriefing — implemented

A dedicated `src/debrief.js` screen follows each gym and Null. It shows the
topics and score, the most frequent wrong kind and its explanation, and a
free-text next step. The note is stored in the save and the Local Research Log.
The screen uses answer traces and needs no provider.

### Priority 2: explicit objectives — implemented

Each gym shows its objective at the entrance and in the pause menu. The
objective names the topic, target skill and an example. This answers myth 2
(the game is not a trick) and myth 6 (the game develops concepts, not only
gestures).

### Priority 3: ZPD and Flow adaptation — implemented

Every answer records its question, topic, tier, kind, correctness, time and
attempt. Elo and BKT estimate mastery per topic. Static selection prefers
questions near the 70 to 85 percent predicted-success band. `battleTier()`
uses the chosen tier and badge progress.

The optional AI path uses a coarse anonymous xAPI-like summary, two valid model
analyses and separate consent for analysis and generation. Targets must match
summary evidence and a current battle context. Generated code passes
`PM.py.runUntrusted` before entering play. The static bank remains available
when any provider or validation step fails.

Every question also has a story contract. `src/question-story.js` binds it to a
chapter and learning purpose from the curriculum. Codex practice uses the exact
lesson outcome. Battles use the current trainer or map. Ordinary and adaptive AI
must return this contract unchanged. Missing or altered contracts are rejected
before caching. These deterministic checks do not replace teacher review of
semantic fit.

### Priority 4: formative traces — implemented

The SKILLS and TEACH screens show mastery, accuracy and progress. The Local
Research Log stores attempts, mistakes, timing, estimates, reflection,
progression and collaboration. JSON, CSV and TXT exports support later analysis.
Each question event also carries its story chapter and purpose. Response text
stays out of exports by default.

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

### Priority 7: cooperation — implemented

Hotseat co-op alternates answers. Versus gives each player a party and turn.
Asynchronous links reproduce a seeded challenge. Experimental networked versus
uses browser-only P2P. Stronger-refereed online play remains a later extension.

## 6. Implementation record

- The dedicated debrief and visible gym objectives are implemented.
- The bounded answer log, Elo/BKT estimates, band selection and progress views
  are implemented.
- Story contracts bind each question to its chapter and learning purpose.
- Generated questions pass shape checks and `PM.py.runUntrusted` validation.
- The Local Research Log provides JSON, CSV and TXT exports plus confirmed
  research-only and full-data deletion.
- The remaining evaluation uses Python pre/post tests, Flow Short Scale, an SDT
  questionnaire, trace analysis and debriefing observation.

## 7. Limits

- Networked co-op is experimental; hotseat modes are the stable collaboration path.
- Fiction has low fidelity to reality; it is not a simulation.
- The teacher role is absent from the software.
- Elo and BKT estimates need calibration with learner data.
- AI is optional and does not replace pedagogical validation.
- Story-contract checks enforce identity and purpose fields. Teacher review judges semantic quality.
- The game and all documentation are in English.

These limits define the course presentation: Pythomon is a hybrid didactic game
with active learning, feedback, debriefing and two adaptation paths. Its learning
outcomes still need the planned study.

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
