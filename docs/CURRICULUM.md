# Curriculum: Python from First Value to Shipped Program

This document defines the complete Python track for Pythomon. It is the
authoritative plan for what the game teaches, in what order, and how a learner
moves from one idea to the next. The story that carries the track is in
[STORY.md](STORY.md). The existing short syllabus is in [SYLLABUS.md](SYLLABUS.md);
this document replaces its scope while keeping its sources.

Status: Current as a design specification. The lesson registry, the Codex
reader, the skill tree, all three practice sets and the nine underlayer maps
are implemented in `src/curriculum.js`, `src/codex.js`, `src/curriculum-bank.js`,
`src/practice-extra.js` and `src/regions.js`.

## The promise

A learner who finishes the track can read a small Python program, predict what
it does, write a function, model data with classes, handle failure, read and
write files, query a database, call an API, test the result, and package it for
someone else to run. That is working Python: the language, its standard tools,
and the habits that keep a program alive after the first happy path.

The track does not cover every library in the standard library. It covers the
parts a beginner meets in real code, and it names the rest so a learner knows
what exists.

## Shape

| Unit | Count | Meaning |
| --- | --- | --- |
| Part | 6 | An act of the story and a band of difficulty |
| Region | 18 | A place, a story chapter, and a gym or trial |
| Lesson | 54 | One idea, one example, one practice set |
| Practice tier | 3 per lesson | Novice recognise, apprentice apply, adept combine |
| Question kind | 3 per set | Multiple choice, fill in the blank, write code |

54 lessons is the minimum that covers the language without skipping a step.
Three lessons per region keeps each story chapter short enough to finish in one
sitting. One idea per lesson keeps the difficulty curve flat.

## Steady and progressive rules

These rules are binding on every lesson and every question.

1. **One new idea per lesson.** A lesson may reuse earlier ideas freely. It
   introduces exactly one new construct, rule or habit.
2. **No forward references.** A lesson uses only syntax taught in earlier
   lessons. The one exception is reading an error message that names a later
   idea; the lesson says so.
3. **Predict before you run.** Every lesson opens with a short program and a
   prediction. The learner commits to an answer before the game shows the
   result.
4. **Type it, do not only read it.** Every lesson ends with a written answer or
   a small program, never with a page turn alone.
5. **Spiral review.** Every region opens with a two-minute Loop Back that mixes
   the previous region's three lessons. Every part ends with a mixed review.
6. **Mastery gates the next region, not the story.** A learner may read ahead.
   A gym battle that unlocks the next region needs two of the three region
   lessons at apprentice level or better. Losing never deletes progress.
7. **Short sessions.** A lesson is 7 to 12 minutes: read, predict, apply,
   reflect. A region is 30 to 40 minutes including the gym.
8. **Errors are content.** A wrong answer shows the answer, the reason, and the
   exact line to change. Nothing is marked wrong without an explanation.
9. **Same language in game and code.** The game says `return`, `key`, `list`,
   `exception`. It does not rename a Python idea to a creature idea.
10. **One source of truth.** Lesson text lives in `src/curriculum.js`. This
    document describes the plan; the code holds the words the learner reads.

## Difficulty ramp

The first hour contains no code writing, no nested loops and no question that
combines two new ideas. The ramp opens one gate at a time.

| Regions | Battle moves open | Question level | Code task shape |
| --- | --- | --- | --- |
| 1 to 3 | TAP only | Predict a value or choose an answer | None; the Codex practice uses fill one blank |
| 4 to 6 | TAP and PUSH | Predict and complete | Fill one blank in a two-line program |
| 7 to 9 | TAP, PUSH, BREAK | Complete and explain | Fix one line or fill two blanks |
| 10 to 12 | All moves | Apply | Write a three to five line function |
| 13 to 15 | All moves | Combine | Write a short program with two ideas |
| 16 to 18 | All moves | Design | Write and test a small program |

The battle screen shows only the moves that are open. A locked move appears as
`???` with the line "Unlocks in <region>". A player never loses a battle
because a move they have not been taught is the only answer. The opponent uses
the same move gate, so both sides fight with the same number of attacks. Enemy
damage is reduced to 55 percent before the second badge and 85 percent before
the fifth, which offsets the level lead of the early trainers without removing
the challenge.

The target success rate also moves slowly. It starts at 85 percent for regions 1
to 6, drops to 80 percent for regions 7 to 12, and reaches the standard 70 to 85
percent band only in regions 13 to 18. A question that lands below the band is
replaced at the next selection, so a hard question early does not chain into
three more.

## How long the journey takes

The main path is 45 to 60 hours, close to a mainline creature-collecting game.
It is built to be played across days, not in one sitting.

| Activity | Hours | Notes |
| --- | --- | --- |
| Story scenes and travel | 8 to 10 | 18 regions, 6 acts, side conversations |
| Lessons and Codex reading | 9 to 12 | 54 lessons, 10 to 13 minutes each |
| Practice sets | 8 to 10 | Three tiers per lesson, optional repeats |
| Gym and rival battles | 8 to 10 | 18 gyms, 6 rival battles, 3 Null encounters |
| Wild battles and catching | 6 to 8 | Needed for levels, not for grinding |
| Side quests | 6 to 8 | Three per act, each with a small reward |
| Capstone | 2 to 4 | Write, test and package a small program |

A normal session is 45 to 90 minutes and covers one region: the Loop Back, the
three lessons, six to ten wild or trainer battles, one gym, and the story scene
that opens the next road. A player who plays one session a day finishes in
three to four weeks. A player who plays two sessions a day finishes in about
two weeks. Nothing is time-gated by the real clock; "days" comes from the
amount of play, not from waiting.

Optional completionist content adds 15 to 25 hours: every wild species caught,
every trainer rematch, every Codex entry read, every gym rematch at adept
level, and the three endings.

The level curve supports this length. A gym leader is about three levels above
the player's expected team, and a region's wild creatures are one or two levels
below it. A player who skips most wild battles will be under-levelled by the
third gym and can train on the route before it, so the game never requires a
blind grind.

## The 54 lessons

Each region below lists its three lessons in order. The columns are the
contract a lesson author works from.

- **Lesson**: the one idea.
- **Learner can**: the observable skill, written as an action.
- **Core example**: the smallest program that shows the idea.
- **Common slip**: the mistake the practice set must catch.

### Part I — The First Byte (foundations)

The learner meets values, names, numbers, text and decisions. The story is
still small: one village, one town, one bridge. Nothing here needs a function,
a loop or a list longer than three items.

#### Region 1 — Verdant Vale

Story role: home, the lab, the first pythomon, the first crack in the world.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 1.1 | Values and `print` | Tell a number from text and print both | `print(7)` and `print("seven")` | Writing `print(seven)` and expecting the word |
| 1.2 | Variables are names | Store a value, read it, change it | `hp = 20` then `hp = hp - 5` | Reading `=` as equality |
| 1.3 | Comments and first errors | Write a comment and read `NameError` and `SyntaxError` | `# heal` then `print(missing)` | Fixing the message instead of the name |

Teaching note. The first three lessons use one-line programs. The learner
should type every line. The Codex shows the result only after a prediction.

#### Region 2 — Byteburg

Story role: the counting house, the ledger, the first gym.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 2.1 | Integers and floats | Choose `int` or `float` for a value and see the difference | `print(7 // 2, 7 / 2)` | Expecting `/` to return an int |
| 2.2 | Arithmetic and precedence | Predict `+ - * / // % **` in a mixed expression | `print(3 + 4 * 2)` | Reading left to right through `*` |
| 2.3 | Text, conversion and f-strings | Join text, convert with `int()` and `str()`, format a line | `print(f"hp={20}")` | Adding a number to a string |

Teaching note. Keep every number small enough to check by hand. The gym uses
the same shapes as the practice sets, with new values.

#### Region 3 — Bool Bridge

Story role: the bridge held up by a true condition.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 3.1 | Booleans and comparisons | Evaluate `== != < <= > >=` and name the result | `print(5 > 3)` | Using `=` where `==` belongs |
| 3.2 | `if`, `elif`, `else` | Choose one of three branches and indent it correctly | `if n > 0: print("pos")` | Forgetting the colon or the indent |
| 3.3 | Truthiness and logic | Use `and`, `or`, `not`, and know which values count as false | `print(bool(""), bool("x"))` | Thinking `[] == False` is true |

Teaching note. Truthiness is the first place where two ideas look the same and
are different: a value can be falsy without being equal to `False`. The lesson
names that difference once, with `[] == False` as the example.

### Part II — The Maker's Road (control and collections)

The learner stops writing one line at a time. Loops repeat work, lists keep
order, dictionaries keep names. The story opens beyond the first valley.

#### Region 4 — Indentia

Story role: a city stuck in the same afternoon, waiting for a loop to end.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 4.1 | `while` loops | Repeat until a condition changes, and spot an infinite loop | `while hp > 0: hp -= 1` | Forgetting to change the condition |
| 4.2 | `for` and `range` | Visit every item or every number in a range | `for i in range(3): print(i)` | Expecting `range(3)` to include 3 |
| 4.3 | `break`, `continue`, accumulators | Stop early, skip one item, and total a run | `total = 0` inside a `for` | Putting the accumulator inside the loop |

Teaching note. Trace loops on paper before running them. The lesson shows a
three-row trace table, then asks the learner to complete one.

#### Region 5 — Stackton

Story role: the city of order, where a shuffled archive must be put back.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 5.1 | Lists: index and slice | Read, replace and slice items by position | `nums = [3, 1, 2]` then `nums[-1]` | Counting from 1 |
| 5.2 | List methods and mutation | Add, remove, sort and reverse in place | `nums.append(4)` | Assigning the result of `append` |
| 5.3 | Tuples and unpacking | Use a fixed record and unpack it | `x, y = (3, 4)` | Trying to change a tuple item |

Teaching note. Mutation deserves its own lesson. The learner must see that
`b = a` makes two names for one list, and that `b = a[:]` makes a copy.

#### Region 6 — Keykeep

Story role: the archive of every name in Serpentia.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 6.1 | Dictionaries | Store and read a value by key, with `get` for a missing key | `d = {"hp": 40}` then `d["hp"]` | Using a position instead of a key |
| 6.2 | Sets | Remove duplicates and compare groups | `set([1, 1, 2])` | Expecting a set to keep order |
| 6.3 | Comprehensions | Build a list, dict or set from a loop in one line | `[n * n for n in range(4)]` | Writing a comprehension too dense to read |

Teaching note. A comprehension is introduced only after the same work is done
with an explicit loop. The learner rewrites one loop into one comprehension,
then decides which version is clearer.

### Part III — The Word and the Archive (text, functions, modules)

The learner writes reusable pieces and starts naming the world. This part
contains the first lesson where a program is longer than ten lines.

#### Region 7 — Slicecliff

Story role: the cliff where the Source's log has been cut into pieces.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 7.1 | String indexing and slicing | Take one character, a range, or a reversed string | `"python"[1:4]` | Including the stop index |
| 7.2 | String methods | Clean, split, join, replace and search text | `"a,b".split(",")` | Using a method without keeping its result |
| 7.3 | f-strings and formatting | Place values in text and control width and decimals | `f"{3.14159:.2f}"` | Forgetting the `f` prefix |

Teaching note. Slicing is the same rule as `range`: start included, stop
excluded. Say it once and reuse the sentence.

#### Region 8 — Loophaven

Story role: the harbor where cranes are functions and a missing `return` drops
cargo into the sea.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 8.1 | Defining functions | Write `def`, call it, and return a value | `def double(n): return n * 2` | Printing inside instead of returning |
| 8.2 | Parameters and arguments | Use positional, keyword and default arguments | `def heal(hp, by=5): ...` | A mutable default |
| 8.3 | Scope | Explain local and global names and pass values explicitly | `def f(): x = 1` | Reading a local outside the function |

Teaching note. The first function lesson uses one parameter and one return.
The second adds a default. The third shows a name that exists in two places.
No closures yet.

#### Region 9 — Core City

Story role: the tower, the first defeat of Null, and the door to the
Underlayer.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 9.1 | Recursion | Write a base case and a smaller call | `def fact(n): return 1 if n <= 1 else n * fact(n - 1)` | No base case |
| 9.2 | Modules and imports | Split code into a file and import it | `import math` then `math.sqrt(9)` | Shadowing a module name |
| 9.3 | Exceptions | Catch a specific error, raise one, and clean up | `try: int("x")` / `except ValueError:` | A bare `except` that hides everything |

Teaching note. The bare `except` is introduced as the mistake the story turns
on. The lesson shows what it hides before it shows the fix.

### Part IV — The Object Archive (objects and design)

The learner builds their own types. The story moves into the Underlayer, where
the Source keeps every deleted thing.

#### Region 10 — Function Fen

Story role: the makers' guild, where helpers are built and reused.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 10.1 | Functions as values | Pass a function to another function and use `key=` | `sorted(words, key=len)` | Calling the function too early |
| 10.2 | Closures | Return a function that remembers a value | `def adder(n): return lambda x: x + n` | Expecting the outer name to change |
| 10.3 | Decorators | Wrap a function without editing its body | `@timer` above `def work(): ...` | Forgetting `functools.wraps` |

Teaching note. Each lesson shows the long way first, then the shorthand. A
decorator is a function that takes a function and returns a function; the `@`
line is syntax for that sentence.

#### Region 11 — Class Cliffs

Story role: the blueprint sea, where creatures are built from classes.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 11.1 | Classes and objects | Define a class, make an instance, read an attribute | `class Mon: pass` then `m = Mon()` | Sharing one instance by accident |
| 11.2 | `__init__` and attributes | Store per-object state | `def __init__(self, hp): self.hp = hp` | Forgetting `self` |
| 11.3 | Methods and `self` | Write a method that changes the object | `def hurt(self): self.hp -= 5` | Writing `hp -= 5` without `self` |

Teaching note. The class attribute versus instance attribute distinction is
the central trap. The lesson uses two objects and one shared list to show it.

#### Region 12 — Protocol Peak

Story role: the guardians who inherit a ritual and break it by overriding one
step.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 12.1 | Inheritance | Extend a class and override one method | `class Fire(Mon): ...` | Overriding too much |
| 12.2 | Composition | Build a class from smaller objects | `self.party = Party()` | Using inheritance for a has-a relation |
| 12.3 | Dunder methods | Make an object print, compare and add | `def __repr__(self): ...` | Returning a non-string from `__repr__` |

Teaching note. Composition comes after inheritance so the learner can feel the
difference. The rule is simple: is-a uses inheritance, has-a uses composition.

### Part V — The Data Current (files, formats, persistence)

The learner's programs start to outlive one run. The story enters the places
where the Source stores its memory.

#### Region 13 — Type Tower

Story role: the library of shapes, where every value lost its label.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 13.1 | Dataclasses | Declare a record without writing boilerplate | `@dataclass class Mon: hp: int` | A mutable default field |
| 13.2 | Type hints | Label parameters and return values | `def total(xs: list[int]) -> int:` | Believing hints are enforced at runtime |
| 13.3 | Protocols and duck typing | Describe a shape a class must satisfy | `class Sized(Protocol): ...` | Confusing a protocol with a base class |

Teaching note. Hints are documentation a tool can check. The lesson says that
plainly, because beginners often expect Python to reject a wrong hint.

#### Region 14 — File Forest

Story role: the forest of save files from everyone who ever quit.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 14.1 | Reading and writing files | Open a file, read lines, write text, close it | `with open("log.txt") as f: ...` | Forgetting the encoding |
| 14.2 | Paths with `pathlib` | Build and check paths without string joining | `Path("data") / "save.json"` | Assuming the current folder |
| 14.3 | Context managers | Explain `with` and write one | `def __enter__(self): ...` | Leaving a resource open on error |

Teaching note. Every file example uses `with`. The lesson shows the `open` and
`close` pair once, then never again.

#### Region 15 — Regex Reef

Story role: the reef where the Source's history is written in patterns.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 15.1 | CSV and JSON | Read and write tabular and nested data | `json.loads('{"a": 1}')` | Hand-splitting CSV on commas |
| 15.2 | Regular expressions | Find, extract and replace a pattern | `re.findall(r"\d+", text)` | Forgetting the raw string |
| 15.3 | Dates and times | Parse, format and subtract dates | `datetime.strptime(s, "%Y-%m-%d")` | Mixing local and UTC times |

Teaching note. Regex is taught as a small, useful subset: literals, character
classes, `\d`, `\w`, `+`, `*`, `?`, groups and anchors. The lesson says when
not to use regex.

### Part VI — The Machine and the Source (systems and shipping)

The learner's programs now talk to the world. The story reaches the Source and
the final loop.

#### Region 16 — Query Quarry

Story role: the quarry of every question ever asked.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 16.1 | SQLite | Create a table, insert, query with parameters | `cur.execute("SELECT * FROM mon WHERE hp > ?", (0,))` | Building SQL with f-strings |
| 16.2 | HTTP APIs | Send a request, read JSON, handle a bad status | `requests.get(url, timeout=5)` | No timeout |
| 16.3 | Testing with pytest | Write a test that fails, then make it pass | `assert double(3) == 6` | Testing the implementation, not the behaviour |

Teaching note. The database lesson is where the learner sees why parameters
matter: a name with a quote must not become SQL.

#### Region 17 — Thread Town

Story role: the town of many hands, where workers share one memory.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 17.1 | Iterators and generators | Write a `yield` function and consume it lazily | `def count(n): ... yield i` | Exhausting a generator twice |
| 17.2 | Threads and the GIL | Run work in threads and protect shared state | `with lock: total += 1` | Assuming threads speed up CPU work |
| 17.3 | Processes and queues | Run work in separate processes and pass messages | `Process(target=work)` | Sharing a list without a queue |

Teaching note. Concurrency is introduced with a race the learner can reproduce:
two workers add to one total and lose an update. The lock is the fix, not the
default.

#### Region 18 — Async Abyss and the Source

Story role: the final region, the Source's main loop, and the choice.

| # | Lesson | Learner can | Core example | Common slip |
| --- | --- | --- | --- | --- |
| 18.1 | `async` and `await` | Write a coroutine and run several together | `await asyncio.gather(a(), b())` | Blocking inside a coroutine |
| 18.2 | Packaging | Create a virtual environment and a `pyproject.toml` | `python -m venv .venv` | Installing into the system Python |
| 18.3 | Capstone | Ship a small program with tests and a README | `python -m build` | No instructions for a new reader |

Teaching note. The capstone has a fixed rubric: it runs from a clean checkout,
it has at least three tests, it handles one bad input, and it explains how to
start in the README. The story's final choice is the same rubric applied to
Serpentia.

## Difficulty tiers

Every lesson has three practice tiers. The tier names match the game's battle
tiers.

| Tier | What the learner does | Example for `for` loops |
| --- | --- | --- |
| Novice | Recognise and predict | What does `for i in range(3): print(i)` print? |
| Apprentice | Apply with a small change | Fill the blank so the loop prints 1 to 4 |
| Adept | Combine with an earlier idea | Write `total(nums)` with a loop, then the same with `sum` |

A region's gym uses one question from each of its three lessons, mixing the
three kinds. The gym does not add a fourth idea. It tests what the region
already taught.

## Mastery and unlocking

The game already keeps an Elo rating and a BKT probability per topic in
`src/mastery.js`. The curriculum uses them without changing the model:

- A lesson is **seen** when its Codex page is opened.
- A lesson is **practised** when one question of that lesson's topic is
  answered.
- A lesson is **secure** when the last two answers on its topic were correct at
  apprentice level or above.
- A region is **ready** when two of its three lessons are secure.
- A gym win unlocks the next region's story scene. Reading ahead stays open, so
  a curious learner is never blocked by a gate.

The mastery view shows the same states as `SEEN`, `PRACTISED`, `SECURE`, so the
game and the Codex use one vocabulary.

## Spiral review

| Where | What it reviews | Length |
| --- | --- | --- |
| Start of every region | Previous region's three lessons | 2 minutes, 3 questions |
| End of every part | Every lesson in the part, mixed | 10 minutes, 9 questions |
| Before the final region | One question from each part | 15 minutes, 6 questions |
| After the ending | Capstone, open book | 60 to 120 minutes |

The review questions reuse the same topic ids, so mastery updates without a new
model.

## Pacing plans

| Plan | Sessions | Calendar | Notes |
| --- | --- | --- | --- |
| Self-paced | One region per session | 18 sessions, 45 to 90 minutes each | 3 to 4 weeks at one session a day |
| School term | 2 lessons per week | 36 weeks | One lab hour and one short homework; the game's story is played in class |
| Full year | 1.5 lessons per week | 36 weeks plus review weeks | Room for the capstone and the part reviews |
| Intensive | 4.5 lessons per week | 12 weeks | Two regions per week, one review day |

The classroom plan in [TEACHER_LOG.md](TEACHER_LOG.md) uses the 36-week version.
A teacher may stop at the end of any part: Part I is a complete first course in
values and decisions, Part III is a complete first course in functions and
data, and Part VI is a complete first course in shipping a program.

The game does not enforce a calendar. The 45 to 60 hour estimate is the amount
of play in the main path; it is not a lock. A learner who wants a short course
can read the Codex and play the gyms without the side content, which is about
25 to 30 hours.

## Assessment

The game already records one event per answer: question id, topic, tier, kind,
correct, attempts and time. The curriculum adds three checkpoints:

1. **Region gym.** Three questions, one per lesson. A win means the learner can
   use the region's ideas in a new combination. A loss means the game offers
   the region's Loop Back again.
2. **Part review.** Nine mixed questions. The learner sees a per-part score and
   the two topics that need another pass.
3. **Capstone.** A small program the learner writes outside the game, judged on
   four criteria: it runs, it has tests, it handles a bad input, and a new
   reader can start it from the README.

The game does not grade style. A separate rubric in
[EVALUATION.md](EVALUATION.md) covers readability and naming for classroom use.

## What "full Python" includes and excludes

Included: syntax, types, control flow, functions, collections, comprehensions,
modules, exceptions, classes, inheritance, composition, dunder methods, type
hints, dataclasses, protocols, files, paths, context managers, CSV, JSON,
regular expressions, dates, SQLite, HTTP, testing, iterators, generators,
decorators, threads, processes, asyncio, packaging and a capstone.

Excluded on purpose:

- C extensions and the C API. They need a compiler and a different course.
- Metaclasses and descriptors. They are advanced design tools, not first-course
  material.
- GUI toolkits. They age quickly and need a display.
- Machine learning libraries. They are a second course with their own maths.
- Every standard library module. The track names the common ones and teaches
  how to read the documentation for the rest.

A learner who wants those topics has the vocabulary to approach them.

## Mapping to the game

| Region | Existing map | Gym or trial | Topic id | Status |
| --- | --- | --- | --- | --- |
| 1 Verdant Vale | `verdant`, `home`, `lab` | tutorial | `basics` | Current, Codex only |
| 2 Byteburg | `byteburg`, `gym` | BITFORD | `int` | Current |
| 3 Bool Bridge | `route2`, `indentia` | BOOLE | `bool` | Current |
| 4 Indentia | `indentia` | QUOTIA now; LOOP WARDEN planned | `control` | Planned battle |
| 5 Stackton | `stackton` | BRACKETT | `list` | Current |
| 6 Keykeep | `keykeep` | DICTUS | `dict` | Current |
| 7 Slicecliff | `slicecliff` | SLICER | `str` | Current |
| 8 Loophaven | `loophaven` | LOOPER | `func` | Current retopic |
| 9 Core City | `corecity`, `tower` | VECTOR, NULL | `module` | Current story, new topic |
| 10 Function Fen | `fen` | DEFN | `func` | Current |
| 11 Class Cliffs | `classcliffs` | CLASSIA | `class` | Current |
| 12 Protocol Peak | `protocolpeak` | MAGIC | `oop` | Current |
| 13 Type Tower | `typetower` | TYPHA | `typing` | Current |
| 14 File Forest | `fileforest` | KEEPER IO | `file` | Current |
| 15 Regex Reef | `regexreef` | REGEXA | `data` | Current |
| 16 Query Quarry | `queryquarry` | QUERY | `error` | Current |
| 17 Thread Town | `threadtown` | LOCKSLEY | `iter` | Current |
| 18 Async Abyss | `asyncabyss` | AWAIT | `concurrency` | Current |

The existing eight gyms keep their badges and saves. The curriculum does not
renumber them. New regions add new badges, not replacements, so an old save
still loads and a returning player keeps every badge.

## Topic ids for the AI challenger

The static bank and the AI prompt use one id per question topic. The current
six ids stay: `int`, `bool`, `str`, `list`, `dict`, `class`. The track adds
eleven:

`basics`, `control`, `func`, `module`, `oop`, `typing`, `file`, `data`,
`error`, `iter`, `concurrency`.

A lesson's topic id is the region's id unless the lesson says otherwise. The
prompt in `src/prompts.js` receives the id, and the validator in `src/ai.js`
accepts it only when it appears in the shared list.

## Sources

The sequence follows the Python Software Foundation tutorial, Allen Downey's
*Think Python* (3rd edition) and Charles Severance's *Python for Everybody*, the
same sources as [SYLLABUS.md](SYLLABUS.md). The lesson order also follows the
PRIMM sequence (predict, run, investigate, modify, make) from Sentance, Waite
and Kallia (2019) and the step-by-step mental model in Robins, Rountree and
Rountree (2003), both cited in SYLLABUS.md. The capstone rubric follows the
plain project checks in the Python Packaging User Guide.

## Status and next work

| Piece | State |
| --- | --- |
| This curriculum and its 54 lessons | Current as a specification |
| `src/curriculum.js` lesson registry | Current |
| Codex reader, lesson progress and skill tree | Current |
| Skill drill: one mc, one fill, one code | Current |
| Static question bank for `basics`, `control`, `func`, `module`, `oop`, `typing`, `file`, `data`, `error`, `iter`, `concurrency` | Three sets per topic current: novice, apprentice, adept |
| New maps for regions 10 to 18 | Current |
| New gym leaders for regions 10 to 18 | Current |
| Part reviews | Planned |

Each new topic has three static sets, one per tier. Every lesson can be practised offline, and a repeated lesson has a deeper pool than one question.
