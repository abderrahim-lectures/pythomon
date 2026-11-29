# Teacher Logbook

This logbook is the classroom companion to Pythomon. It covers a single
session, the debriefing, and the progress export. The game runs as a static
site; the teacher keeps the only classroom record.

## Before the session

- Open the Pages build or run `npm run dev` locally. The game needs no account.
- Decide whether the class will use the Python challenger. Without a key, the
  built-in bank answers every battle; with a key, generated questions pass the
  executable validator before play.
- On shared devices, clear site data between students or use separate browser
  profiles. The save, the AI key and the progress export stay in the browser.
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
4. After a gym or the final boss, the debrief screen appears. Give students a
   minute to write the next step before pressing Enter.
5. Use the pause menu for review:
   - CODEX opens the 54-lesson reader. Reading is open; practice unlocks in
     order, so a student can always review an earlier idea.
   - MASTERY shows per-topic Elo or BKT. START toggles the estimate.
   - TEACHER shows the run summary and per-topic rows. START exports JSON.
   - EXPORT writes the same progress file without the AI key.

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

`pythomon-progress.json` has a schema version, the tier, the mastery map, the
answer log and the debrief notes. The mastery map holds one Elo rating and one
BKT probability per topic. The answer log holds at most 300 events with
question id, topic, tier, kind, correctness, attempts and milliseconds. The
debrief notes hold at most 16 entries. The file contains no AI key.

Suggested summary for a class:

- Median accuracy per topic before and after the session.
- The most frequent wrong kind per topic.
- The share of debrief sentences that name a concrete next action.
- Time on task from the event timestamps, if needed.

## After the session

- Clear site data on shared devices: save, AI key and sound preference.
- Revoke or check the limit of any shared AI key.
- Keep exports under the course's data rules. The game keeps no server copy.
- Note which questions or explanations caused confusion; the bank and the
  explanations are the first thing to improve.

## Limits to state

- The game covers six introductory topics; it is not a full Python curriculum.
- A session is short; gains are practice effects as much as teaching effects.
- The AI question path is optional and was not exercised with a live key in the
  repository tests. The built-in bank is the reliable path.
- The exported data is local evidence, not a grade. Use it formatively.
