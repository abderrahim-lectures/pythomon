/* Pythomon — the full Python curriculum, 6 parts, 18 regions, 54 lessons.
   One lesson is one idea. The Codex reads this file; the battle uses its
   move gates and topic ids. */
(function () {
  'use strict';

  var C = PM.curriculum = {};

  C.PARTS = [
    { id: 'I', title: 'THE FIRST BYTE', sub: 'Values, numbers, decisions' },
    { id: 'II', title: "THE MAKER'S ROAD", sub: 'Loops, lists, names' },
    { id: 'III', title: 'THE WORD AND THE ARCHIVE', sub: 'Text, functions, modules' },
    { id: 'IV', title: 'THE OBJECT ARCHIVE', sub: 'Functions, classes, design' },
    { id: 'V', title: 'THE DATA CURRENT', sub: 'Types, files, formats' },
    { id: 'VI', title: 'THE MACHINE AND THE SOURCE', sub: 'Data, threads, shipping' }
  ];

  C.REGIONS = [
    { id: 'verdant', n: 1, part: 0, name: 'VERDANT VALE', sub: 'Where every value begins', topic: 'basics', chapter: 1 },
    { id: 'byteburg', n: 2, part: 0, name: 'BYTEBURG', sub: 'The counting house', topic: 'int', chapter: 2 },
    { id: 'boolbridge', n: 3, part: 0, name: 'BOOL BRIDGE', sub: 'The bridge of two answers', topic: 'bool', chapter: 3 },
    { id: 'indentia', n: 4, part: 1, name: 'INDENTIA', sub: 'The city that never loops', topic: 'control', chapter: 4 },
    { id: 'stackton', n: 5, part: 1, name: 'STACKTON', sub: 'The city of order', topic: 'list', chapter: 5 },
    { id: 'keykeep', n: 6, part: 1, name: 'KEYKEEP', sub: 'The archive of keys', topic: 'dict', chapter: 6 },
    { id: 'slicecliff', n: 7, part: 2, name: 'SLICECLIFF', sub: 'The edge of the sentence', topic: 'str', chapter: 7 },
    { id: 'loophaven', n: 8, part: 2, name: 'LOOPHAVEN', sub: 'The harbor of functions', topic: 'func', chapter: 8 },
    { id: 'corecity', n: 9, part: 2, name: 'CORE CITY', sub: 'The tower and the first door', topic: 'module', chapter: 9 },
    { id: 'fen', n: 10, part: 3, name: 'FUNCTION FEN', sub: 'The makers', topic: 'func', chapter: 10 },
    { id: 'classcliffs', n: 11, part: 3, name: 'CLASS CLIFFS', sub: 'The blueprint sea', topic: 'class', chapter: 11 },
    { id: 'protocolpeak', n: 12, part: 3, name: 'PROTOCOL PEAK', sub: 'The many shapes', topic: 'oop', chapter: 12 },
    { id: 'typetower', n: 13, part: 4, name: 'TYPE TOWER', sub: 'The library of shapes', topic: 'typing', chapter: 13 },
    { id: 'fileforest', n: 14, part: 4, name: 'FILE FOREST', sub: 'The forest of forgotten files', topic: 'file', chapter: 14 },
    { id: 'regexreef', n: 15, part: 4, name: 'REGEX REEF', sub: 'The reef of patterns', topic: 'data', chapter: 15 },
    { id: 'queryquarry', n: 16, part: 5, name: 'QUERY QUARRY', sub: 'The quarry of questions', topic: 'error', chapter: 16 },
    { id: 'threadtown', n: 17, part: 5, name: 'THREAD TOWN', sub: 'The town of many hands', topic: 'iter', chapter: 17 },
    { id: 'asyncabyss', n: 18, part: 5, name: 'ASYNC ABYSS', sub: 'The long loop', topic: 'concurrency', chapter: 18 }
  ];

  // [id, title, learner can, idea, example, common slip, try this]
  var RAW = [
    ['1.1', 'Values and print', 'Tell a number from text and print both.',
      'A value is a piece of data. Python has a type for each kind of value. print() shows a value on the screen.',
      'print(7)\nprint("seven")',
      'Writing print(seven) makes Python look for a name called seven.',
      'Change 7 to 8 and run it again.'],
    ['1.2', 'Variables are names', 'Store a value, read it, and change it.',
      'A name is not the value. It points at the value. When you assign again, the name points at something new.',
      'hp = 20\nhp = hp - 5\nprint(hp)',
      'Reading = as equality. One equals sign assigns; two compare.',
      'Start at 20 and subtract 7. Predict the result first.'],
    ['1.3', 'Comments and first errors', 'Write a comment and read NameError and SyntaxError.',
      'A comment starts with # and is ignored by Python. An error message names the line and the kind of problem.',
      '# heal the team\nprint("ready")',
      'Fixing the error message instead of the name it mentions.',
      'Delete a quote mark and read the SyntaxError.'],
    ['2.1', 'Integers and floats', 'Choose int or float for a value and see the difference.',
      'An int is a whole number. A float has a decimal point. Division with / always returns a float; // keeps the whole part.',
      'print(7 // 2)\nprint(7 / 2)',
      'Expecting / to return an int when the division is exact.',
      'Predict 8 // 3 and 8 / 3 before running.'],
    ['2.2', 'Arithmetic and precedence', 'Predict a mixed expression with + - * / // % **.',
      'Multiplication, division and remainder run before addition and subtraction. ** groups to the right. Parentheses win.',
      'print(3 + 4 * 2)\nprint(2 ** 3 ** 2)',
      'Reading left to right through a multiplication sign.',
      'Add parentheses to make 3 + 4 * 2 print 14.'],
    ['2.3', 'Text, conversion and f-strings', 'Join text, convert with int() and str(), and format a line.',
      'Text in quotes is a str. int() turns text into a number; str() turns a number into text. An f-string puts a value inside text.',
      'age = 20\nprint(f"age={age}")',
      'Adding a number to a string. "3" + 4 raises TypeError.',
      'Make the line print age=21 by changing the value.'],
    ['3.1', 'Booleans and comparisons', 'Evaluate == != < <= > >= and name the result.',
      'A comparison returns True or False. Those two values have the type bool. == asks whether two values are equal.',
      'print(5 > 3)\nprint(5 == 3)',
      'Using = where == belongs.',
      'Predict three comparisons, then check them.'],
    ['3.2', 'if, elif, else', 'Choose one of three branches and indent it correctly.',
      'An if block runs when its condition is true. elif checks another condition. else runs when nothing above matched. The colon and the indent are part of the syntax.',
      'n = 3\nif n > 0:\n    print("pos")\nelse:\n    print("not pos")',
      'Forgetting the colon or the indent.',
      'Add an elif for zero.'],
    ['3.3', 'Truthiness and logic', 'Use and, or, not, and know which values count as false.',
      'Empty values are falsy: 0, "", [], {}, None. A value can be falsy without being equal to False. and needs both sides; or needs one; not flips.',
      'print(bool(""), bool("x"))\nprint([] == False)',
      'Thinking [] == False is true because [] is falsy.',
      'Predict bool(0), bool("0"), bool([]).'],
    ['4.1', 'while loops', 'Repeat until a condition changes, and spot an infinite loop.',
      'A while loop checks its condition before each pass. Something inside the loop must change that condition, or the loop never stops.',
      'hp = 3\nwhile hp > 0:\n    hp -= 1\nprint(hp)',
      'Forgetting to change the condition inside the loop.',
      'Make the loop count down from 5.'],
    ['4.2', 'for and range', 'Visit every item or every number in a range.',
      'for takes each item from a sequence. range(n) gives 0 to n-1. range(a, b) starts at a and stops before b.',
      'for i in range(3):\n    print(i)',
      'Expecting range(3) to include 3.',
      'Print 1 to 4 with range(1, 5).'],
    ['4.3', 'break, continue, accumulators', 'Stop early, skip one item, and total a run.',
      'break leaves the loop. continue skips the rest of this pass. An accumulator starts before the loop and changes inside it.',
      'total = 0\nfor n in [1, 2, 3]:\n    total += n\nprint(total)',
      'Putting the accumulator inside the loop, so it resets each pass.',
      'Skip the even numbers and total the rest.'],
    ['5.1', 'Lists: index and slice', 'Read, replace and slice items by position.',
      'A list keeps items in order. Positions start at 0. A negative index counts from the end. A slice keeps a range and stops before the end index.',
      'nums = [3, 1, 2]\nprint(nums[0], nums[-1])\nprint(nums[0:2])',
      'Counting positions from 1.',
      'Replace the middle item without changing the list length.'],
    ['5.2', 'List methods and mutation', 'Add, remove, sort and reverse in place.',
      'append adds one item to the end. remove takes a value out. sort changes the list itself and returns None. A slice copy is a new list.',
      'nums = [3, 1, 2]\nnums.append(4)\nnums.sort()',
      'Assigning the result of append or sort, which is None.',
      'Make a copy, sort the copy, and leave the original alone.'],
    ['5.3', 'Tuples and unpacking', 'Use a fixed record and unpack it.',
      'A tuple is an ordered group that cannot be changed. Unpacking gives each part its own name.',
      'point = (3, 4)\nx, y = point\nprint(x + y)',
      'Trying to change a tuple item.',
      'Swap two names with one unpacking line.'],
    ['6.1', 'Dictionaries', 'Store and read a value by key, with get for a missing key.',
      'A dict maps a key to a value. Square brackets read a key and raise KeyError when it is missing. get returns a default instead.',
      'd = {"hp": 40}\nprint(d["hp"])\nprint(d.get("mp", 0))',
      'Using a position instead of a key.',
      'Add a name key and read it back.'],
    ['6.2', 'Sets', 'Remove duplicates and compare groups.',
      'A set keeps each value once and has no order. It is good for membership and for comparing two groups.',
      'print(set([1, 1, 2]))\nprint({1, 2} & {2, 3})',
      'Expecting a set to keep the order you wrote.',
      'Find the names that appear in both of two lists.'],
    ['6.3', 'Comprehensions', 'Build a list, dict or set from a loop in one line.',
      'A comprehension puts a loop and an optional filter inside brackets. Write the long loop first; shorten it only when the line stays readable.',
      '[n * n for n in range(4)]\n{k: v for k, v in [("a", 1)]}',
      'Writing a comprehension so dense that the order of operations is hidden.',
      'Rewrite [n for n in range(6) if n % 2] as a loop.'],
    ['7.1', 'String indexing and slicing', 'Take one character, a range, or a reversed string.',
      'A string is a sequence of characters. Indexing reads one; slicing keeps a range. The stop index is never included. A step of -1 walks backwards.',
      's = "python"\nprint(s[1:4])\nprint(s[::-1])',
      'Including the stop index in a slice.',
      'Take the last three characters without counting the length.'],
    ['7.2', 'String methods', 'Clean, split, join, replace and search text.',
      'Strings cannot be changed in place. A method returns a new string. split cuts on a separator; join puts one between items.',
      'print("a,b,c".split(","))\nprint("-".join(["a", "b"]))',
      'Calling a method and not keeping its return value.',
      'Clean the spaces from "  hi  " and capitalise it.'],
    ['7.3', 'f-strings and formatting', 'Place values in text and control width and decimals.',
      'An f-string starts with f. Braces hold an expression. A format spec after a colon controls decimals, width and alignment.',
      'value = 3.14159\nprint(f"{value:.2f}")\nprint(f"{7:>3}")',
      'Forgetting the f prefix, so the braces print as text.',
      'Print 42 in a field five characters wide.'],
    ['8.1', 'Defining functions', 'Write def, call it, and return a value.',
      'A function gives a name to a block of work. Parameters are the names inside. return sends a value back to the caller.',
      'def double(n):\n    return n * 2\n\nprint(double(3))',
      'Printing inside the function when the caller needs a value back.',
      'Write triple(n) and call it twice.'],
    ['8.2', 'Parameters and arguments', 'Use positional, keyword and default arguments.',
      'A positional argument is matched by order. A keyword argument is matched by name. A default is used when the caller omits the argument.',
      'def heal(hp, by=5):\n    return hp + by\n\nprint(heal(10))\nprint(heal(10, by=2))',
      'Using a mutable value such as [] as a default.',
      'Add a default name and call the function both ways.'],
    ['8.3', 'Scope', 'Explain local and global names and pass values explicitly.',
      'A name assigned inside a function is local. It disappears when the call ends. A global name can be read inside, but changing it needs global and is usually a design smell.',
      'x = 1\ndef f():\n    x = 2\n    return x\n\nprint(f(), x)',
      'Expecting a local name to exist outside the function.',
      'Return a value instead of changing a global.'],
    ['9.1', 'Recursion', 'Write a base case and a smaller call.',
      'A recursive function calls itself on a smaller input. The base case stops the chain. Without one, the call stack runs out.',
      'def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)',
      'Writing the recursive call without moving toward the base case.',
      'Write countdown(n) that prints n down to 1.'],
    ['9.2', 'Modules and imports', 'Split code into a file and import it.',
      'A module is a Python file. import loads it under its name. from ... import brings one name into the current file. The standard library is a shelf of modules already installed.',
      'import math\nprint(math.sqrt(9))',
      'Naming your own file math.py, which shadows the standard module.',
      'Import random and print one choice from a list.'],
    ['9.3', 'Exceptions', 'Catch a specific error, raise one, and clean up.',
      'An exception is a value that carries a failure. try runs risky code; except catches a named type; finally always runs. Catch the narrowest type you can name.',
      'try:\n    n = int("x")\nexcept ValueError:\n    n = 0',
      'A bare except that hides every error, including the ones you need to see.',
      'Catch ValueError and print a plain message.'],
    ['10.1', 'Functions as values', 'Pass a function to another function and use key=.',
      'A function is a value. You can store it, pass it, and return it. sorted(key=...) calls the function on each item to decide the order.',
      'words = ["bb", "a", "ccc"]\nprint(sorted(words, key=len))',
      'Calling the function too early, so key receives a result instead of a function.',
      'Sort names by their last letter.'],
    ['10.2', 'Closures', 'Return a function that remembers a value.',
      'An inner function can read a name from the outer function. The value stays alive after the outer call returns. That is a closure.',
      'def adder(n):\n    def add(x):\n        return x + n\n    return add\n\nadd2 = adder(2)\nprint(add2(3))',
      'Expecting the outer name to change after the closure is made.',
      'Make a counter that remembers its own total.'],
    ['10.3', 'Decorators', 'Wrap a function without editing its body.',
      'A decorator is a function that takes a function and returns a new one. The @ line is shorthand for that call. functools.wraps keeps the original name and docstring.',
      'def twice(fn):\n    def wrapper(*args):\n        return fn(*args) * 2\n    return wrapper\n\n@twice\ndef one():\n    return 1',
      'Forgetting functools.wraps, so the wrapped function loses its name.',
      'Write a decorator that prints before and after a call.'],
    ['11.1', 'Classes and objects', 'Define a class, make an instance, read an attribute.',
      'A class is a blueprint. An object is one thing made from it. Two objects from one class have their own attributes.',
      'class Mon:\n    pass\n\nm = Mon()\nm.hp = 20\nprint(m.hp)',
      'Using one instance where you meant to make two.',
      'Make two Mon objects with different hp.'],
    ['11.2', '__init__ and attributes', 'Store per-object state.',
      '__init__ runs when an object is made. self is the new object. Assigning to self.hp stores the value on that object only.',
      'class Mon:\n    def __init__(self, hp):\n        self.hp = hp\n\nm = Mon(40)',
      'Forgetting self in the parameter list or in the assignment.',
      'Add a name parameter and store it.'],
    ['11.3', 'Methods and self', 'Write a method that changes the object.',
      'A method is a function that belongs to a class. Its first parameter is self. Reading self.hp gets this object\'s value; assigning changes it.',
      'class Mon:\n    def __init__(self):\n        self.hp = 20\n    def hurt(self):\n        self.hp -= 5',
      'Writing hp -= 5 without self, which creates a local name and changes nothing.',
      'Add a heal method that raises hp.'],
    ['12.1', 'Inheritance', 'Extend a class and override one method.',
      'A subclass inherits the parent\'s attributes and methods. It can override one method to change one behaviour. super() calls the parent version.',
      'class Mon:\n    def speak(self):\n        return "..."\n\nclass Fire(Mon):\n    def speak(self):\n        return "fire"',
      'Overriding more than necessary, so the subclass stops behaving like its parent.',
      'Add a subclass that changes only the name.'],
    ['12.2', 'Composition', 'Build a class from smaller objects.',
      'Composition means an object has another object. Inheritance means an object is a kind of another. Use composition when the relation is has-a.',
      'class Party:\n    def __init__(self):\n        self.members = []\n\nclass Trainer:\n    def __init__(self):\n        self.party = Party()',
      'Using inheritance for a has-a relation, which couples the two classes.',
      'Give Trainer a bag object instead of bag attributes.'],
    ['12.3', 'Dunder methods', 'Make an object print, compare and add.',
      'Python calls dunder methods at known moments. __repr__ decides how an object prints. __eq__ decides ==. __len__ decides len().',
      'class Mon:\n    def __init__(self, hp):\n        self.hp = hp\n    def __repr__(self):\n        return "Mon(" + str(self.hp) + ")"',
      'Returning something other than a string from __repr__.',
      'Add __eq__ so two Mon objects compare by hp.'],
    ['13.1', 'Dataclasses', 'Declare a record without writing boilerplate.',
      'A dataclass writes __init__, __repr__ and __eq__ for you. Fields are declared with names and types. frozen=True makes the record immutable.',
      'from dataclasses import dataclass\n\n@dataclass\nclass Mon:\n    name: str\n    hp: int',
      'Using a mutable default such as [] directly in a field.',
      'Add a level field with a default.'],
    ['13.2', 'Type hints', 'Label parameters and return values.',
      'A hint says what you intend. Python does not enforce it at runtime. Tools such as mypy read it and report mismatches before the program runs.',
      'def total(xs: list[int]) -> int:\n    return sum(xs)',
      'Believing a wrong hint will raise an error at runtime.',
      'Add hints to a function that returns text.'],
    ['13.3', 'Protocols and duck typing', 'Describe a shape a class must satisfy.',
      'Python cares about what an object can do, not what it inherits from. A Protocol names the methods a shape needs. Anything with those methods fits.',
      'from typing import Protocol\n\nclass Sized(Protocol):\n    def __len__(self) -> int: ...',
      'Confusing a protocol with a base class that must be inherited.',
      'Write a protocol for an object that can speak.'],
    ['14.1', 'Reading and writing files', 'Open a file, read lines, write text, close it.',
      'open() gives a file object. The mode "r" reads, "w" writes and replaces, "a" appends. Encoding="utf-8" keeps text portable. with closes the file even on error.',
      'with open("log.txt", "w", encoding="utf-8") as f:\n    f.write("hello\\n")',
      'Forgetting the encoding, so one machine writes text another cannot read.',
      'Write two lines, then read them back.'],
    ['14.2', 'Paths with pathlib', 'Build and check paths without string joining.',
      'Path joins parts with the right separator for the system. exists() checks. mkdir() creates. Do not assume the current folder is the project folder.',
      'from pathlib import Path\np = Path("data") / "save.json"\nprint(p)',
      'Joining paths with + and a slash, which breaks on some systems.',
      'Build a path to data/notes.txt and print its name.'],
    ['14.3', 'Context managers', 'Explain with and write one.',
      'with calls __enter__ at the start and __exit__ at the end, even when the block raises. A context manager is the clean way to hold a resource.',
      'with open("log.txt", encoding="utf-8") as f:\n    text = f.read()',
      'Leaving a file open when an exception skips close().',
      'Write a context manager that prints "in" and "out".'],
    ['15.1', 'CSV and JSON', 'Read and write tabular and nested data.',
      'CSV stores rows and columns. JSON stores nested objects, arrays, strings, numbers, booleans and null. Use the csv and json modules; do not split CSV on commas by hand.',
      'import json\ndata = json.loads(\'{"a": 1}\')\nprint(data["a"])',
      'Hand-splitting CSV, which breaks on a quoted comma.',
      'Write a dict to JSON and read it back.'],
    ['15.2', 'Regular expressions', 'Find, extract and replace a pattern.',
      'A regular expression describes a shape in text. r"\\d+" means one or more digits. Use a raw string so backslashes reach the regex engine.',
      'import re\nprint(re.findall(r"\\d+", "a1 b22"))',
      'Forgetting the r prefix and losing a backslash.',
      'Find every word that starts with a capital letter.'],
    ['15.3', 'Dates and times', 'Parse, format and subtract dates.',
      'datetime.strptime turns text into a date with a format. strftime turns a date back into text. Subtracting two dates gives a timedelta.',
      'from datetime import datetime\nd = datetime.strptime("2026-01-02", "%Y-%m-%d")\nprint(d.year)',
      'Mixing local time and UTC without saying which one you mean.',
      'Parse today, add one day, and print it.'],
    ['16.1', 'SQLite', 'Create a table, insert, query with parameters.',
      'A database stores rows that outlive the program. execute runs SQL. A ? parameter keeps a value out of the SQL text, which prevents injection. commit saves the change.',
      'cur.execute("SELECT * FROM mon WHERE hp > ?", (0,))',
      'Building SQL with an f-string and a user value.',
      'Insert two rows and count them.'],
    ['16.2', 'HTTP APIs', 'Send a request, read JSON, handle a bad status.',
      'An API is a program you call over the network. A request has a method, a URL and often a body. A response has a status code and a body. Always set a timeout.',
      'r = requests.get(url, timeout=5)\nr.raise_for_status()\ndata = r.json()',
      'Sending a request with no timeout, so a dead server hangs the program.',
      'Call a public API and print one field.'],
    ['16.3', 'Testing with pytest', 'Write a test that fails, then make it pass.',
      'A test calls code and checks a result with assert. A good test checks behaviour, not the private steps inside. Run the test before and after the change.',
      'def test_double():\n    assert double(3) == 6',
      'Testing the implementation (that a helper was called) instead of the result.',
      'Write a test for a function that returns the larger of two numbers.'],
    ['17.1', 'Iterators and generators', 'Write a yield function and consume it lazily.',
      'An iterator gives one item at a time. A generator is a function with yield; it pauses between items and keeps its state. A generator can be consumed once.',
      'def count(n):\n    for i in range(n):\n        yield i\n\nprint(list(count(3)))',
      'Looping over the same generator twice and getting nothing the second time.',
      'Write a generator that yields only even numbers.'],
    ['17.2', 'Threads and the GIL', 'Run work in threads and protect shared state.',
      'A thread is a path of work inside one process. Threads share memory. The GIL lets one thread run Python bytecode at a time, so threads help with waiting, not with heavy CPU work. A Lock makes an update atomic.',
      'with lock:\n    total += 1',
      'Assuming threads make a CPU-bound loop faster.',
      'Run two threads that each add to a total, with and without a lock.'],
    ['17.3', 'Processes and queues', 'Run work in separate processes and pass messages.',
      'A process has its own memory. Two processes do not share a list; they send messages through a Queue. Processes can use several CPU cores.',
      'from multiprocessing import Process, Queue',
      'Sharing a list between processes and expecting both to see the change.',
      'Start two processes that each put one result in a queue.'],
    ['18.1', 'async and await', 'Write a coroutine and run several together.',
      'An async function returns a coroutine. await pauses it until the awaited work is ready. asyncio runs many coroutines on one thread. A blocking call inside a coroutine stops them all.',
      'async def main():\n    await asyncio.gather(a(), b())',
      'Calling time.sleep inside a coroutine instead of await asyncio.sleep.',
      'Run two coroutines that wait and print in a different order.'],
    ['18.2', 'Packaging', 'Create a virtual environment and a pyproject.toml.',
      'A virtual environment keeps a project\'s packages separate. pyproject.toml names the project, its dependencies and its build system. Install into the environment, not the system Python.',
      'python -m venv .venv\npython -m pip install -e .',
      'Installing into the system Python and breaking another project.',
      'Create an environment and list its packages.'],
    ['18.3', 'Capstone', 'Ship a small program with tests and a README.',
      'A finished program runs from a clean checkout. It has tests, handles one bad input, and tells a new reader how to start. That is the whole rubric.',
      'python -m build\npython -m pytest',
      'Shipping without instructions, so only the author can run it.',
      'Write the README before the last feature.']
  ];

  var REGION_BY_N = {};
  C.REGIONS.forEach(function (r) {
    REGION_BY_N[r.n] = r;
    r.lessons = [];
    r.tier = r.n <= 6 ? 'novice' : r.n <= 12 ? 'apprentice' : 'adept';
  });

  C.LIST = RAW.map(function (row) {
    var n = parseInt(row[0].split('.')[0], 10);
    var region = REGION_BY_N[n];
    var lesson = {
      id: row[0], region: region.id, regionName: region.name,
      part: region.part, chapter: region.chapter, topic: region.topic,
      tier: region.tier, title: row[1], can: row[2], idea: row[3],
      example: row[4], slip: row[5], tryThis: row[6]
    };
    region.lessons.push(lesson.id);
    return lesson;
  });

  C.byId = {};
  C.LIST.forEach(function (l) { C.byId[l.id] = l; });

  C.regionsInPart = function (part) {
    return C.REGIONS.filter(function (r) { return r.part === part; });
  };

  C.region = function (id) {
    return C.REGIONS.filter(function (r) { return r.id === id; })[0] || null;
  };

  C.lesson = function (id) { return C.byId[id] || null; };

  function listOf(value, max) {
    if (!Array.isArray(value)) return [];
    return value.filter(function (x) { return typeof x === 'string'; }).slice(-max);
  }

  C.seen = function (id) {
    return !!(PM.state && Array.isArray(PM.state.codexSeen) && PM.state.codexSeen.indexOf(id) >= 0);
  };

  C.done = function (id) {
    return !!(PM.state && Array.isArray(PM.state.codexDone) && PM.state.codexDone.indexOf(id) >= 0);
  };

  function progressionEvent(verb, id) {
    if (!PM.research || typeof PM.research.record !== 'function') return;
    PM.research.record('progression', verb, {
      object: { id: id, type: 'lesson' },
      extensions: { lessonId: id, badgeCount: C.badgeCount(), moveKinds: C.moveKinds(), targetRate: C.targetRate() },
      result: { completion: verb === 'lesson-completed', extensions: C.stats() }
    });
  }

  C.markSeen = function (id) {
    if (!PM.state || !C.byId[id]) return;
    if (!Array.isArray(PM.state.codexSeen)) PM.state.codexSeen = [];
    if (PM.state.codexSeen.indexOf(id) < 0) {
      PM.state.codexSeen.push(id);
      if (PM.state.codexSeen.length > 80) PM.state.codexSeen.shift();
      progressionEvent('lesson-seen', id);
      if (PM.autosave) PM.autosave();
    }
  };

  C.markDone = function (id) {
    if (!PM.state || !C.byId[id]) return;
    C.markSeen(id);
    if (!Array.isArray(PM.state.codexDone)) PM.state.codexDone = [];
    if (PM.state.codexDone.indexOf(id) < 0) {
      PM.state.codexDone.push(id);
      if (PM.state.codexDone.length > 80) PM.state.codexDone.shift();
      progressionEvent('lesson-completed', id);
      if (PM.autosave) PM.autosave();
    }
  };

  C.index = function (id) {
    for (var i = 0; i < C.LIST.length; i++) if (C.LIST[i].id === id) return i;
    return -1;
  };

  // Reading stays open; practice opens one lesson at a time.
  C.unlocked = function (id) {
    var i = C.index(id);
    if (i <= 0) return i === 0;
    return C.done(C.LIST[i - 1].id);
  };

  C.regionDone = function (regionId) {
    var r = C.region(regionId);
    if (!r) return 0;
    var n = 0;
    r.lessons.forEach(function (id) { if (C.done(id)) n += 1; });
    return n;
  };

  C.regionSeen = function (regionId) {
    var r = C.region(regionId);
    if (!r) return 0;
    var n = 0;
    r.lessons.forEach(function (id) { if (C.seen(id)) n += 1; });
    return n;
  };

  C.stats = function () {
    var done = 0, seen = 0;
    C.LIST.forEach(function (l) {
      if (C.done(l.id)) done += 1;
      else if (C.seen(l.id)) seen += 1;
    });
    return { done: done, seen: seen, total: C.LIST.length };
  };

  C.nextLesson = function () {
    for (var i = 0; i < C.LIST.length; i++) {
      if (!C.done(C.LIST[i].id)) return C.LIST[i];
    }
    return C.LIST[C.LIST.length - 1];
  };

  C.badgeCount = function () {
    var n = 0;
    for (var i = 1; i <= 17; i++) {
      if (PM.state && PM.state.flags && PM.state.flags['badge' + i]) n += 1;
    }
    return n;
  };

  C.moveKinds = function () {
    var n = C.badgeCount();
    var kinds = ['mc'];
    if (n >= 2) kinds.push('fill');
    if (n >= 5) kinds.push('code');
    return kinds;
  };

  C.moveUnlocked = function (kind) {
    return C.moveKinds().indexOf(kind) >= 0;
  };

  C.targetRate = function () {
    var n = C.nextLesson();
    var region = n ? (C.region(n.region) || {}) : {};
    if (!region.n || region.n <= 6) return 0.85;
    if (region.n <= 12) return 0.80;
    return 0.775;
  };

  C.clean = function (state) {
    if (!state) return;
    state.codexSeen = listOf(state.codexSeen, 80);
    state.codexDone = listOf(state.codexDone, 80);
  };
})();
