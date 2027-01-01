# Teacher Logbook

This logbook is the classroom companion to Pythomon. It covers a single
session, the debriefing, and the Local Research Log. The game runs as a static
site; the teacher keeps the only classroom record.

## Before the session

- Open the Pages build or run `npm run dev` locally. The game needs no account.
- Decide whether the class will use the Python challenger and AI adaptation. Without a key, the
  built-in bank answers every battle; with a key, generated questions pass the
  executable validator before play. AI adaptation additionally needs two model ids
  and explicit consent for the anonymous learning summary.
- On shared devices, clear site data between students or use separate browser
  profiles. The save, AI key and Local Research Log stay in the browser. A saved
  key also requires **I UNDERSTAND · CONTINUE** on every load. Tell students to
  use a dedicated low-limit key rather than a production key.
- Every question has a story contract with a chapter and learning purpose.
  Battles use the current trainer or map. Codex practice uses the exact lesson
  outcome. AI responses must preserve that contract, and drift is rejected.
  Check the generated prose yourself as well.
- Introduce the session in one sentence: "You will play a Python RPG; every
  battle move asks a Python question, and the debrief is part of the work."
- If the session is part of a study, collect consent and assign pseudonyms
  before play. See [EVALUATION.md](EVALUATION.md).
- For a term rather than one session, use the pacing table in
  [CURRICULUM.md](CURRICULUM.md): one region per 45 to 90 minute session, or
  two lessons per week for 36 weeks. The Codex holds all 54 lessons, so a
  student can read ahead after class.

## During the session

1. Let each student start a new game and choose a tier. The tier sets the
   starting question pool; the mastery model adjusts from there.
2. Point to the gym goal when it appears. The goal names the topic, the skill
   and an example. The pause card repeats it.
3. Let students read the explanation after a wrong answer. A wrong answer that
   is continued costs the turn; leaving the question costs nothing.
4. After a gym or Null, the debrief screen appears. Give students a
   minute to write the next step before pressing Enter.
5. Use the pause menu for review:
   - CODEX opens the 54-lesson reader. Reading is open; practice unlocks in
     order, so a student can always review an earlier idea.
   - SKILLS shows per-topic Elo or BKT. START toggles the estimate.
   - TEACH shows the run summary and per-topic rows. START opens the research log.
   - EXPORT opens the same dialog. Choose sessions, categories and a format.

## Debrief script

Use three questions, in this order:

1. **What did you practice?** Name the topic and one thing the questions asked
   you to do (predict, read, correct, write).
2. **Which error kept returning?** Look at the debrief's recurring-error line or
   the TEACHER view. Ask for the explanation in the student's own words.
3. **What will you try next?** The free-text sentence is saved. Ask the student
   to make it specific: "I will read the slice stop index before answering."

Close with the course link: the game is a serious game; the debrief is where the
play becomes learning. The teacher remains the facilitator.

## Observation sheet

Use initials or a pseudonym. Do not record a real name with the export.

| Student | Tier | Topic worked | Accuracy | Recurring error | Next step |
| --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |

## Reading the export

EXPORT opens the Local Research Log. Choose sessions, categories and JSON, CSV
or TXT. Events include question attempts, mistakes, response details, active and
paused time, selection estimates, reflection origin, progression and
collaboration turns. Response text is excluded by default. Code-test outputs and
execution errors are included only when the user enables response text. See
[RESEARCH_LOG.md](RESEARCH_LOG.md) for exact fields and privacy limits.

Suggested summary for a class:

- Median first-attempt and final-result accuracy per topic.
- Attempt and mistake distributions and active playtime.
- Static band hits and AI ranking distances, reported separately.
- The share of edited debrief notes that name a concrete next action. Empty Save
  and Escape remain separate from edited notes.

For optional AI adaptation, explain that two models analyze a coarse anonymous
summary before one generates a question. The learner previews every payload and
consents separately to analysis and generation. The summary excludes identifiers,
timestamps, answers, code and reflections, but anonymity is not guaranteed. The
algorithmic Elo/BKT path needs no provider and keeps working after every AI failure.

## After the session

- Clear site data on shared devices, or use **DELETE ALL PYTHOMON DATA** in the
  research dialog. That action removes the save, research log, AI configuration
  and sound preference after confirmation. Other projects on the origin stay
  unchanged. Research-only deletion keeps the save and AI configuration.
- Revoke or check the limit of any shared AI key.
- Keep exports under the course's data rules. The game keeps no server copy.
- Note which questions or explanations caused confusion; the bank and the
  explanations are the first thing to improve.

## Limits to state

- The game has 17 topics and 54 lessons; it is not a full Python curriculum.
- A session is short; gains are practice effects as much as teaching effects.
- AI generation and multi-model analysis are optional. The repository tests mock
  providers, so live-provider results are unverified. The built-in bank is the reliable path.
- Use exported data as local evidence for formative feedback rather than grades.
