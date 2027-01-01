# Player Guide

This guide explains the game as a player meets it: what the screens mean, how a
battle works, what the Codex is for, how to use the AI settings, and how to read
the adaptive indicators. It assumes no programming knowledge.

## Start the game

Open the game URL in a browser. The build is static; there is no account and no
install. Use a keyboard on a computer or the on-screen pad on a phone.

1. Press **START** or click **A** to open the title menu.
2. Choose **NEW GAME**.
3. Pick a tier: **NOVICE**, **APPRENTICE** or **ADEPT**. The tier sets the
   opening question pool; the game adjusts from there.
4. Type a name of up to eight characters.
5. Read the short intro. Professor Ada gives you a starter in the lab.

**CONTINUE** appears when a save exists. **HOW TO PLAY** repeats the controls.
**2P CO-OP** and **2P VERSUS** start local two-player modes. **AI SETTINGS**
holds the optional language-model configuration.

## Controls

| Action | Keyboard | On-screen |
| --- | --- | --- |
| Move | Arrow keys or WASD | Direction pad |
| Confirm, talk, open a move | Enter or Z | A |
| Back, cancel, close | Escape or X | B |
| Pause menu | Tab | START |
| Sound on or off | The SOUND button | SOUND |

A question screen uses the arrow keys and Enter. A fill question uses Enter to
submit. In a code question, Enter inserts a newline and **Ctrl+Enter** (or
**Cmd+Enter**) runs the code. The on-screen **A** button also runs code.
Escape leaves either question.

## The world

You explore 27 maps: 18 surface maps and nine underlayer maps. Towns have a
**centre** that heals your party and sets your respawn point. Tall grass can
start a wild battle. People with a speech mark give hints or story scenes.

Gyms are marked by a roof and a door. Enter the door, talk to the leader, and
win the battle to earn a badge. Each badge opens the next gate. The first eight
gyms are on the surface road; after Null falls, a crack under Core City opens
the nine-region underlayer.

## Battles

A battle is turn-based. Choose **FIGHT**, **MON**, **BAG** or **RUN**.

- **FIGHT** offers the moves you have unlocked. TAP is multiple choice, PUSH is
  fill in the blank, and BREAK is short code. The question is the attack.
- **MON** switches the active pythomon.
- **BAG** uses a potion or, in a wild battle, a capsule to catch.
- **RUN** leaves a wild battle. Trainers do not allow it.

A correct answer lands the move. A wrong answer that you continue past costs
the turn; leaving the question costs nothing. The game explains every wrong
answer. Code answers run in a real Python runtime in your browser; the first
code question needs a short download.

The move gate is deliberate: TAP opens at the start, PUSH after badge 2, BREAK
after badge 5. Your opponents use the same gate, so early battles are not a
damage race. Enemy damage also has a small early-game grace factor.

## The Codex

The pause menu has **CODEX**. It is the full Python course, in three tabs.

### LESSONS

54 lessons in 6 parts and 18 regions. Select a lesson to read its idea, example,
common mistake and small task. **PRACTISE THIS LESSON** asks one question and
marks the lesson **SECURE** when you answer correctly. Reading is always open;
practice opens one lesson at a time, in order.

### SKILLS

The same 54 lessons shown as a skill tree. Select a skill and press **START
DRILL**. The drill asks one multiple-choice, one fill and one code question.
Two correct answers secure the skill. **READ LESSON** returns to the full page.

### STORY

The long story, *Pythomon: The Long Loop*: a prologue, 18 chapters and an
epilogue. Scenes in the world are shortened; the full prose is here.

## Adaptive learning

The game estimates your mastery per topic with an Elo rating and a Bayesian
Knowledge Tracing probability. After every answer it updates the estimate and
chooses the next question near a target success rate.

- The pause card shows `ADAPT 85`. That means adaptive selection is on and the
  current target is 85 percent predicted success.
- The target is 85 percent in regions 1 to 6, 80 percent in regions 7 to 12,
  and 77.5 percent in regions 13 to 18.
- **SKILLS** and **TEACH** show `ADAPTIVE ON` and the estimate mode. START on
  SKILLS toggles Elo and BKT.
- The percentage is a target, not your score. Your actual accuracy is shown in
  the same views.

## AI questions

The AI challenger is optional. It writes a fresh batch for the current topic
and tier. The built-in bank answers when no key is configured, when the network
fails, when the provider rate-limits, or when a generated question fails
validation.

To configure it:

1. Open **AI SETTINGS** on the title menu or **AI KEY** in the pause menu.
2. Enter an OpenAI-compatible endpoint, key and primary model. Add a second,
   different model id under ANALYSIS MODELS if you want multi-model adaptation.
3. Press **TEST KEY** to send a tiny request. The result shows the HTTP status
   and latency; it does not save the form.
4. Press **SAVE**.

The key is stored only in this browser. It is never written to the game save,
the repository or an export. The game ships no key, and a shared build is
keyless until a player enters one.

On the next page load, a saved key requires **I UNDERSTAND · CONTINUE** before
the game opens. The warning says not to use a production API key unless you
understand the risks. Use a dedicated key with a low spending limit. AI requests
stay blocked until you click. Keyless startup has no confirmation.

Every question has a story contract: a chapter and a learning purpose. Codex
practice uses the exact lesson outcome. Battles use the current trainer or map.
Ordinary and adaptive AI must keep that contract. A generated question with a
missing or changed story or purpose is rejected. Teacher review still matters
for the quality of the generated prose.

A live question shows `AI` before its topic chip, for example `AI INT/NOV`. A
bank question shows only `INT/NOV`. The AI SETTINGS status line also shows
`LIVE AI ON`, `KEY SAVED` and the cache count.

## AI adaptation (optional)

The algorithmic path works without a key: answers update Elo/BKT and guide static
selection. The AI path is separate and needs two different model ids.

1. Open **EXPORT**. Read the anonymous AI summary. It has no participant or
   session ids, timestamps, answers, code or reflections. Aggregation cannot
   guarantee anonymity.
2. Check consent, then click **ANALYZE**. Two models review the same summary.
3. Review the merged targets and generation data. Check consent again and click
   **GENERATE**. The primary model writes one question for the target.
4. A validated question shows `ADAPT AI` when its topic, tier and kind match a
   battle. Failed analysis or validation leaves the built-in bank available.

The provider receives the summary, key and network metadata. Opening the dialog
sends nothing. Revoking consent or changing the selection clears pending AI work.

## Saves and progress

The game saves automatically after battles, gifts, gym wins and flag changes,
and **SAVE** in the pause menu writes immediately. The save lives in this
browser profile under `pythomon.save.v1`. Clearing site data deletes it. There
is no account or cloud sync.

**EXPORT** opens the Local Research Log. Choose JSON, CSV or readable TXT, then
select sessions and event categories. The preview is the exact file you
download. Player names and AI settings are excluded. Response text stays out
unless you enable it after the warning. Code-test outputs are summarized by
default. Research-only deletion needs a second confirmation and leaves the
game save and AI settings unchanged. **DELETE ALL PYTHOMON DATA** is separate.
It removes the save, research log, AI configuration and sound preference after
confirmation. Other projects on the shared origin stay unchanged. A failed
removal reports `Delete incomplete` instead of claiming success. See
[RESEARCH_LOG.md](RESEARCH_LOG.md) for event fields, active and paused time,
storage limits and research definitions.

## Two-player modes

- **2P CO-OP** uses one shared party and alternates questions between player 1
  and player 2.
- **2P VERSUS** gives each player a fixed party on one device; each turn asks a
  question about the opponent's type.
- A **room link** (`?room=CODE`) uses browser WebRTC through public signalling.
  The host opens the link with `&host=1`; the guest opens the plain link. If the
  signalling service is unavailable, use a seeded challenge link instead.
- A **seeded challenge link** (`?challenge=1&topic=int&tier=novice&kind=mc&n=5&seed=42`)
  fixes the questions so two players can compare scores offline.

The challenge and versus modes do not alter the normal save.

## The ending

After eight badges, beat Null at the top of the tower. The Source is behind
him. You can descend into the underlayer first, earn badges 9 to 17, and return
to the Source; or face the altar and Ouroboros when you are ready. Winning or
catching Ouroboros ends the run.

## If something looks wrong

- **No Python questions run:** the first code question downloads Pyodide from a
  CDN. Check the network, then reload.
- **AI status says OFF:** enter an endpoint and key in AI SETTINGS. A local
  endpoint may run without a key.
- **TEST KEY fails:** read the HTTP message under the buttons. A 429 is a rate
  limit; a CORS error means the provider does not allow browser requests.
- **The page is small or soft:** use a whole-number browser zoom if possible.
  The game canvas renders at device resolution, but browser zoom can still
  soften a page.
- **Progress disappeared:** the save is per browser profile and per origin.
  Clearing site data, a private window, or a different GitHub Pages project
  path starts a new save.
- **A gate will not open:** it names the badge count it needs. Check the pause
  card, then win the next gym.

## Where to read more

- [CURRICULUM.md](CURRICULUM.md): the 54 lessons and pacing.
- [STORY.md](STORY.md): the full narrative.
- [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md): the mastery model.
- [AI.md](AI.md): provider, key storage and validation.
- [TEACHER_LOG.md](TEACHER_LOG.md): classroom use.
- [../PLAYTHROUGH.md](../PLAYTHROUGH.md): the full route.
