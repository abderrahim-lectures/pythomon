# Evaluation Protocol

This protocol describes a first classroom evaluation of Pythomon. It is a plan;
no study has run. The game is a serious game for introductory Python, and the
course framing is in [COURSE_CONTEXT.md](COURSE_CONTEXT.md). The adaptive model
is in [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md); teacher operations are in
[TEACHER_LOG.md](TEACHER_LOG.md).

## Research questions

1. Does one Pythomon session improve Python prediction and debugging on a short
   written test?
2. Does the session produce Flow and self-determined engagement (autonomy,
   competence, relatedness)?
3. Does the mastery model select questions near the 70 to 85 percent success
   band, and does the estimate move in the expected direction?
4. Does the debrief help students name a concrete next step?

## Design

A mixed-methods, single-group pre/post design is the minimum. A stronger
quasi-experiment compares a class using Pythomon with a class using the same
Python exercises without the game, or compares the adaptive build with a
win-count build if both are available.

Suggested sample: one class of 15 to 40 students, one 60 to 90 minute session.
Report the exact sample, session length, device, tier choices and whether AI was
enabled.

## Measures

- **Python test.** 10 to 15 short items aligned to the six topics: predict the
  output, find the error, complete a line, write a small function. Use the same
  form before and after; keep a parallel form if retest effects are a concern.
- **Flow Short Scale.** Use the published instrument and its permitted wording.
  Report the total and the fluency/absorption subscales if used.
- **Self-determination questionnaire.** A short scale for autonomy, competence
  and relatedness. Use a validated instrument or a short course-approved set;
  do not invent items silently.
- **Analytics.** Accuracy, per-topic Elo/BKT change, attempts, time on task and
  the most frequent wrong kind. The export is described in
  [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md) and [TEACHER_LOG.md](TEACHER_LOG.md).
- **Debrief observation.** Code each saved sentence as concrete next step,
  general intention, or no step. A second rater codes a sample.
- **Observation notes.** Teacher notes on confusion, help-seeking and the
  debrief discussion.

## Procedure

1. Obtain consent and assign pseudonyms. Do not put a real name in the export.
2. Run the Python pre-test and the pre-session questionnaires.
3. Brief the session in one sentence. Do not teach the exact test items.
4. Play for the planned time. Use the gym goals and the debrief screen.
5. Run the post-test and the post-session questionnaires.
6. Export each progress file and store it under the course's data rules.
7. Hold the class debrief, then code the debrief sentences.

## Analysis

- Paired comparison of pre/post test scores: mean change, paired test or
  bootstrap interval, and an effect size. Report missing data.
- Descriptive statistics for Flow and SDT; do not over-interpret a small sample.
- Mastery: per-topic change, accuracy, attempts, and whether selected questions
  fell in the target band where the prediction was recorded. The current build
  does not store the predicted probability with each event, so treat band hits
  as a design target and add logging before claiming a hit rate.
- Debrief: percentage of concrete next steps; quote pseudonymous examples.
- Qualitative notes: two or three themes, with the evidence that supports them.

## Ethics and data handling

- Consent follows course and university rules. Explain what stays on the
  device and what leaves it: the save, key and export are browser-local; an
  enabled AI sends the prompt, key and network metadata to the configured
  endpoint.
- Use pseudonyms in exports. The game has no server copy; do not upload a save
  or key to a public issue or shared drive.
- Set a retention date and a deletion method before collection. Clear site data
  on shared devices after the session.
- The AI key is a bearer credential. Use a dedicated, limited key and revoke it
  after the study.

## Threats to validity

- Novelty and practice effects can inflate the post-test.
- A single session is short; a delayed post-test would test retention.
- The sample is small and self-selected by class.
- The game covers six topics; the test must match them.
- The teacher's debrief skill varies; record the script and the time.
- The AI path is optional and was not exercised with a live key in the
  repository tests; report whether it was used and validated.

## Reporting

Report the research questions, design, sample, measures, procedure, analysis
and limits before the results. Keep the pre-registration or the course plan with
the data. State which build was used, including the commit and whether the
changes were local.

## References

- Csikszentmihalyi, M. (1990). *Flow: The Psychology of Optimal Experience*.
- Deci, E. L., & Ryan, R. M. (2000). The "what" and "why" of goal pursuits.
  *Psychological Inquiry*.
- Rheinberg, F., Vollmeyer, R., & Engeser, S. (2003). Die Erfassung des Flow-
  Erlebens. In *Diagnostik von Motivation und Selbstkonzept*.
- Vallerand, R. J., et al. (1992). The Academic Motivation Scale.
  *Educational and Psychological Measurement*.
- Vygotsky, L. S. (1978). *Mind in Society*.
