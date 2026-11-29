# AI Prompts

This document lists every LLM prompt Pythomon sends today. The prompts live in
`src/prompts.js`; the client in `src/ai.js` reads them. If you add an AI feature,
add its prompt here and in `src/prompts.js` so the set stays complete.

## What uses an LLM

Only the optional battle-question generator. The mastery model, question
selection, debrief screen, teacher view and progress export are deterministic;
they do not send a prompt. The AI is also used only when an endpoint and key
are configured in AI SETTINGS.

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
mc needs: kind, topic, tier, prompt, code, options (4 short strings), answer (0-3), explain.
fill needs: kind, topic, tier, prompt, code with one ____, accept (1-3 exact strings), explain.
code needs: kind, topic, tier, prompt, starter with one ____, solution (the starter with the blank filled), mode (expr or func),
tests, explain. expr uses tests:[{"expect": value}] and the starter must set result.
func uses fn and tests:[{"args":[...],"expect": value}].
Use values JSON can encode.
Use fresh examples. Do not reuse these code examples: <last 10 code bodies>
The player has already seen these ids: <last 20 question ids>
```

It is built by `PM.prompts.questionBatch(ctx)`. `ctx` holds `topic`, `tier`,
`target`, `used` and `codes`.

## Expected response

```json
{
  "questions": [
    {
      "kind": "mc", "topic": "int", "tier": "novice",
      "prompt": "...", "code": "print(2 + 2)",
      "options": ["4", "3", "5", "6"], "answer": 0,
      "explain": "...", "difficulty": 0.2
    },
    {
      "kind": "fill", "topic": "int", "tier": "novice",
      "prompt": "...", "code": "print(2 ** ____)",
      "accept": ["5"], "explain": "...", "difficulty": 0.3
    },
    {
      "kind": "code", "topic": "int", "tier": "novice",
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
then checks the question through `PM.py.run`: a multiple-choice code must print
the selected option, a fill answer must run and, when the prompt names an
output, produce it, and a code question runs its `solution` with the blank
filled and must pass every test. A generated question is skipped until it
passes and removed when it fails.

## Changing a prompt

1. Edit the text in `src/prompts.js`.
2. Keep the JSON field contract in sync with `normalize` in `src/ai.js`.
3. Run `npm test`; `tests/validation.test.js` covers the gate and
   `tests/ai.test.js` covers selection.
4. If the change affects difficulty or the target band, update
   [ADAPTIVE_LEARNING.md](ADAPTIVE_LEARNING.md).

## What is not a prompt

There is no hint prompt, no LLM debrief summary, no chat tutor and no model call
for adaptation. Those would be new features, and each needs its prompt added
here before use.
