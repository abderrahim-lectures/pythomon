# AI Prompts

This document lists every LLM prompt Pythomon sends today. The prompts live in
`src/prompts.js`; the client in `src/ai.js` reads them. If you add an AI feature,
add its prompt here and in `src/prompts.js` so the set stays complete.

## What uses an LLM

The optional battle-question generator and the consented AI-adaptation path.
Algorithmic mastery selection, the debrief screen, teacher view and research
export are deterministic and send no prompt. AI generation and analysis require
an endpoint and, for remote use, a key in AI SETTINGS. Documented local-host
endpoints may run keyless. A saved key also requires the startup confirmation.
AI adaptation requires exact-preview consent and a separate click for each stage.

## System prompt

The exact string:

```text
You are a Python tutor writing one battle round for Pythomon, a Game Boy style learning RPG. Return only a JSON object with a "questions" array. No markdown and no commentary. Every question must be solvable from its prompt, code and listed fields. For mc and fill, the code must be runnable Python and must print the value the question asks about. For fill, the code must run after the blank is filled. Never use input(), network access, randomness, or file reads and writes in expected answers. Standard-library imports such as math, json and pathlib are allowed.
```

It is one paragraph in `PM.prompts.questionSystem`.

## Topic hints

The user prompt names the topic id and a plain-language scope from
`PM.prompts.topicHints`, so `func` and `module` do not produce the same
questions:

| Topic id | Scope sent to the model |
| --- | --- |
| `basics` | values, print, variables, comments, first errors |
| `int` | ints, floats, arithmetic, precedence, conversions |
| `bool` | booleans, comparisons, if/elif/else, truthiness |
| `control` | while, for, range, break, continue, accumulators |
| `list` | lists, indexing, slicing, methods, tuples |
| `dict` | dictionaries, keys, get, sets, comprehensions |
| `str` | string indexing, slicing, methods, f-strings |
| `func` | defining functions, parameters, return, scope, closures, decorators |
| `module` | imports, modules, standard library, recursion, exceptions |
| `class` | classes, __init__, self, attributes, methods |
| `oop` | inheritance, composition, super, dunder methods |
| `typing` | dataclasses, type hints, protocols, duck typing |
| `file` | files, encodings, pathlib, context managers |
| `data` | CSV, JSON, regular expressions, dates |
| `error` | SQLite, HTTP APIs, pytest, exceptions |
| `iter` | iterators, generators, threads, locks, processes |
| `concurrency` | asyncio, async/await, gather, packaging, capstone |

## User prompt

The exact template, with values filled at request time:

```text
Write exactly one multiple-choice, one fill-in-the-blank and one code question.
Topic: <topic> (<scope from the hint table>). Tier: <tier>. Keep language plain and short.
Give each question a difficulty from 0 (easy) to 1 (hard) in "difficulty".
Target success band: <target>.
Exact story contract: <the trusted story object as JSON>. Return it unchanged as "story" in every question. Keep the scene and task inside this context and serve this purpose. Do not substitute another context or goal.
mc needs: kind, topic, tier, prompt, code (a print statement), options (4 distinct short strings), answer (0-3), explain.
fill needs: kind, topic, tier, prompt ending "output is VALUE", code (runnable with one ____), accept (1-3 exact strings), explain.
code needs: kind, topic, tier, prompt, starter with one ____, solution (the starter with the blank filled), mode (expr or func),
tests, explain. expr uses tests:[{"expect": value}] and the starter must set result.
func uses fn and tests:[{"args":[...],"expect": value}].
Use values JSON can encode.
Use fresh examples. Do not reuse these code examples: <last 10 code bodies>
The player has already seen these ids: <last 20 question ids>
```

It is built by `PM.prompts.questionBatch(ctx)`. `ctx` holds `topic`, `tier`,
`target`, `chapterId`, `used` and `codes`. The chapter selects the trusted story
contract. The used ids and code bodies enter this ordinary batch prompt as
avoid lists.

## Expected response

```json
{
  "questions": [
    {
      "kind": "mc", "topic": "int", "tier": "novice",
      "story": {"chapterId": "ch2", "context": "The Counting House · BYTEBURG", "purpose": "Choose int or float for a value and see the difference. Predict a mixed expression with + - * / // % **. Join text, convert with int() and str(), and format a line."},
      "prompt": "...", "code": "print(2 + 2)",
      "options": ["4", "3", "5", "6"], "answer": 0,
      "explain": "...", "difficulty": 0.2
    },
    {
      "kind": "fill", "topic": "int", "tier": "novice",
      "story": {"chapterId": "ch2", "context": "The Counting House · BYTEBURG", "purpose": "Choose int or float for a value and see the difference. Predict a mixed expression with + - * / // % **. Join text, convert with int() and str(), and format a line."},
      "prompt": "...", "code": "print(2 ** ____)",
      "accept": ["5"], "explain": "...", "difficulty": 0.3
    },
    {
      "kind": "code", "topic": "int", "tier": "novice",
      "story": {"chapterId": "ch2", "context": "The Counting House · BYTEBURG", "purpose": "Choose int or float for a value and see the difference. Predict a mixed expression with + - * / // % **. Join text, convert with int() and str(), and format a line."},
      "prompt": "...", "starter": "def double(n):\n    return ____\n",
      "solution": "def double(n):\n    return n * 2\n",
      "mode": "func", "fn": "double",
      "tests": [{"args": [3], "expect": 6}],
      "explain": "...", "difficulty": 0.4
    }
  ]
}
```

The parser accepts a top-level array or an object with `questions`. It strips
one Markdown code fence. A response that is not JSON, or contains no valid
items, is discarded and the static bank answers.

## Validation

Shape validation in `src/ai.js` enforces kinds, topics, tiers, length limits,
four options and an in-range answer index, a `____` in fill code, and a valid
function name plus argument tests. Executable validation in `src/validation.js`
then checks the question through `PM.py.runUntrusted`: multiple choice needs four
distinct options and matching stdout; fill needs an expected prompt output and
every accepted answer must produce it; code runs its `solution` with the blank
filled and must pass every test. AI-adaptive generation also requires
worker-backed Python and fails closed when validation is unavailable.

## Story contracts

Both generation prompts include the exact `story` object from
`src/question-story.js`. It contains the chapter id, story context and learning
purpose. The model must return that object unchanged. The scene and task must
serve that purpose. `src/ai.js` rejects a missing or changed contract before
caching. Codex practice uses the exact lesson outcome. Battles use the current
trainer or map. These checks preserve the contract fields; teacher review still
judges semantic fit.

## Changing a prompt

1. Edit the text in `src/prompts.js`.
2. Keep the JSON field contract in sync with `normalize` in `src/ai.js`.
3. Run `npm test`; `tests/validation.test.js` covers the gate and
   `tests/ai.test.js` covers selection.
4. If the change affects difficulty or the target band, update
   [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md).

## Error-analysis system prompt

AI adaptation uses `PM.prompts.errorAnalysisSystem`:

```text
You are a Python tutor performing an error analysis for adaptive learning. Return only a JSON object with a "targets" array. No markdown and no commentary. Each target needs topic, tier, kind and priority. Priority is a ranking heuristic from 0 to 1. Use only topics and question kinds supported by the anonymous summary. Return one or two targets.
```

`PM.prompts.errorAnalysis(summaryText)` builds the user prompt:

```text
Analyze the learner evidence and choose the next practice targets.
Use only these enums: topic from the summary, tier novice|apprentice|adept, kind mc|fill|code.
Do not invent learner details, diagnoses, free-text explanations or targets outside the summary.
Anonymous summary JSON:
<exact pythomon.adaptation-summary.v1 text>
```

At least two different model ids receive the same text at temperature zero with
800 maximum tokens. Two valid results are required. Targets outside the summary's
topics and attempted kinds are discarded.

## Adaptive-question user prompt

After a separate confirmation, the primary model receives
`PM.prompts.adaptiveQuestion(summaryText, target, successTarget, storyContext)` with the ordinary
`PM.prompts.questionSystem`:

```text
Write exactly one <kind> question for the validated adaptive target.
Return a JSON object with a "questions" array containing exactly one question.
Topic: <topic>. Tier: <tier>. Kind: <kind>.
Target success rate: <target>. Give a difficulty from 0 (easy) to 1 (hard).
<kind-specific schema>
Exact story contract: <the trusted story object as JSON>. Return it unchanged as "story". Keep the scene and task inside this context and serve this purpose. Do not substitute another context or goal.
Use plain language and a fresh, short example. Do not use input, network access, randomness or file operations.
Anonymous evidence that motivated this target:
<the same anonymous summary>
```

The mc schema requires four distinct short options and an answer index. The fill
schema requires a prompt ending `output is VALUE` and one to three accepted
strings. The code schema requires a filled solution, mode and tests.
Local used ids and code bodies only reject duplicates. They never enter the
adaptive provider prompt. The request contains no raw research event,
participant or session id, timestamp or learner free text.

## Prompts still outside scope

There is no hint prompt, LLM debrief summary or chat tutor.
