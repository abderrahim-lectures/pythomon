/* Pythomon — first static practice set for the curriculum topics.
   Every topic has one gentle set: multiple choice, fill, code. The battle and
   the Codex fall back here when no live AI is configured. */
(function () {
  'use strict';

  var C = PM.challenges;

  function mc(topic, id, prompt, code, options, answer, explain) {
    return PM.questionStory.bind({ id: id, topic: topic, tier: 'novice', kind: 'mc', prompt: prompt,
             code: code, options: options, answer: answer, explain: explain });
  }
  function fill(topic, id, prompt, code, accept, explain) {
    return PM.questionStory.bind({ id: id, topic: topic, tier: 'novice', kind: 'fill', prompt: prompt,
             code: code, accept: accept.map(String), explain: explain });
  }
  function code(topic, id, prompt, starter, tests, explain, fn, mode) {
    return PM.questionStory.bind({ id: id, topic: topic, tier: 'novice', kind: 'code', prompt: prompt,
             starter: starter, tests: tests, explain: explain,
             fn: fn || null, mode: mode || 'expr' });
  }

  C.basics = { novice: [
    mc('basics', 'basics-n1', 'What does this print?', 'print("3 + 4")',
       ['3 + 4', '7', '34', 'Error'], 0,
       'The quotes make the whole thing text. Python prints the text, not the sum.'),
    fill('basics', 'basics-n2', 'Fill the blank so the output is 12.', 'print(____ + 5)',
         ['7'], '7 + 5 is 12. The blank holds a number, not text.'),
    code('basics', 'basics-n3', 'Set result to 5.', 'result = ',
         [{ expect: 5 }], 'A number written without quotes is an int. Set result = 5.')
  ] };

  C.control = { novice: [
    mc('control', 'control-n1', 'What does this print?',
       'total = 0\nfor n in range(4):\n    total += n\nprint(total)',
       ['6', '10', '4', '0'], 0,
       'range(4) gives 0, 1, 2, 3. Their total is 6.'),
    fill('control', 'control-n2', 'Fill the blank so the output is [1, 2, 3].',
         'print(list(range(1, ____)))', ['4'],
         'range stops before its end value, so range(1, 4) gives 1, 2, 3.'),
    code('control', 'control-n3', 'Write total_to(n) that adds every number from 1 to n.',
         'def total_to(n):\n    return ____\n',
         [{ args: [3], expect: 6 }, { args: [1], expect: 1 }, { args: [5], expect: 15 }],
         'sum(range(1, n + 1)) adds 1 through n.', 'total_to', 'func')
  ] };

  C.func = { novice: [
    mc('func', 'func-n1', 'What does this print?',
       'def add_one(n):\n    return n + 1\n\nprint(add_one(2))',
       ['3', '2', 'None', 'Error'], 0,
       'The function returns 2 + 1, and print shows 3.'),
    fill('func', 'func-n2', 'Fill the blank so double(4) returns 8.',
         'def double(n):\n    return n ____ 2', ['*'],
         'n * 2 doubles the value.'),
    code('func', 'func-n3', 'Write double(n) so it returns n times 2.',
         'def double(n):\n    return ____\n',
         [{ args: [3], expect: 6 }, { args: [0], expect: 0 }, { args: [-2], expect: -4 }],
         'return n * 2 sends the doubled value back to the caller.', 'double', 'func')
  ] };

  C.module = { novice: [
    mc('module', 'module-n1', 'What does this print?',
       'import math\nprint(math.sqrt(16))',
       ['4.0', '4', '16', 'Error'], 0,
       'math.sqrt returns a float, so the printed value is 4.0.'),
    fill('module', 'module-n2', 'Fill the blank so the output is 5.0.',
         'import math\nprint(math.____(25))', ['sqrt'],
         'math.sqrt is the square root function.'),
    code('module', 'module-n3', 'Use the math module to set result to the square root of 81.',
         'import math\nresult = ',
         [{ expect: 9.0 }], 'math.sqrt(81) returns 9.0. Set result to that call.')
  ] };

  C.oop = { novice: [
    mc('oop', 'oop-n1', 'What does this print?',
       'class Mon:\n    tag = "a"\n\nm = Mon()\nm.tag = "b"\nprint(Mon.tag, m.tag)',
       ['a b', 'b b', 'a a', 'Error'], 0,
       'The class keeps its own tag. Assigning on m creates an instance attribute.'),
    fill('oop', 'oop-n2', 'Fill the blank so Mon(40) stores 40 in self.hp.',
         'class Mon:\n    def ____(self, hp):\n        self.hp = hp', ['__init__'],
         '__init__ runs when a new object is made.'),
    code('oop', 'oop-n3', 'Make a Counter class. add() raises self.n by one. Result is n after two adds.',
         'class Counter:\n    ____\n\nc = Counter()\nc.add()\nc.add()\nresult = c.n',
         [{ expect: 2 }],
         'Start self.n at 0 in __init__, then use self.n += 1 in add().')
  ] };

  C.typing = { novice: [
    mc('typing', 'typing-n1', 'What does a return type hint do while the program runs?',
       'def f(n: int) -> str:\n    return n',
       ['Nothing by itself', 'It converts n to text', 'It raises TypeError', 'It prints a warning'], 0,
       'A hint is a promise for readers and tools. Python does not enforce it at runtime.'),
    fill('typing', 'typing-n2', 'Fill the blank so the hint says the function returns a whole number.',
         'def total(xs: list[int]) -> ____:\n    return sum(xs)', ['int'],
         'The arrow names the return type. sum of ints is an int.'),
    code('typing', 'typing-n3', 'Write label(name) that returns "hi " followed by name.',
         'def label(name: str) -> str:\n    return ____\n',
         [{ args: ['Ada'], expect: 'hi Ada' }, { args: ['Rex'], expect: 'hi Rex' }],
         'return "hi " + name joins the greeting and the name.', 'label', 'func')
  ] };

  C.file = { novice: [
    mc('file', 'file-n1', 'Which line closes a file even when the block raises an error?',
       'with open("log.txt", encoding="utf-8") as f:\n    text = f.read()',
       ['with', 'open', 'read', 'close'], 0,
       'The with block calls the file manager on the way out, error or not.'),
    fill('file', 'file-n2', 'Fill the blank so the file is read as UTF-8 text.',
         'with open("log.txt", ____="utf-8") as f:\n    text = f.read()', ['encoding'],
         'encoding names the text encoding.'),
    code('file', 'file-n3', 'Use pathlib to set result to the path data/save.json.',
         'from pathlib import PurePosixPath\nresult = ',
         [{ expect: 'data/save.json' }],
         'PurePosixPath("data") / "save.json" joins the parts with a slash.')
  ] };

  C.data = { novice: [
    mc('data', 'data-n1', 'What does this print?',
       'import json\ndata = json.loads(\'{"a": 1}\')\nprint(data["a"])',
       ['1', 'a', '{"a": 1}', 'Error'], 0,
       'json.loads turns the text into a dict, and ["a"] reads the value 1.'),
    fill('data', 'data-n2', 'Fill the pattern so findall returns ["1", "22"].',
         'import re\nprint(re.findall(r"____", "a1 b22"))', ['\\d+'],
         '\\d+ means one or more digits. The r prefix keeps the backslash.'),
    code('data', 'data-n3', 'Read the hp value from this JSON text and set result to it.',
         'import json\nresult = json.loads(\'{"hp": 40}\')["hp"]',
         [{ expect: 40 }], 'The parsed dict has the key "hp" with the value 40.')
  ] };

  C.error = { novice: [
    mc('error', 'error-n1', 'Which except clause catches only a bad conversion?',
       'try:\n    n = int("x")\nexcept ____:\n    n = 0',
       ['ValueError', 'Exception', 'Error', 'BaseException'], 0,
       'ValueError is the specific type raised by int("x").'),
    fill('error', 'error-n2', 'Fill the blank with the error type int("x") raises.',
         'try:\n    n = int("x")\nexcept ____:\n    n = 0', ['ValueError'],
         'int cannot parse "x", so it raises ValueError.'),
    code('error', 'error-n3', 'Write safe_int(text) that returns an int, or 0 when the text is not a number.',
         'def safe_int(text):\n    ____\n',
         [{ args: ['3'], expect: 3 }, { args: ['x'], expect: 0 }, { args: ['-2'], expect: -2 }],
         'try: return int(text); except ValueError: return 0', 'safe_int', 'func')
  ] };

  C.iter = { novice: [
    mc('iter', 'iter-n1', 'What does a generator function return when you call it?',
       'def count(n):\n    for i in range(n):\n        yield i\n\nprint(type(count(3)).__name__)',
       ['generator', 'list', 'tuple', 'None'], 0,
       'A function with yield returns a generator. It produces items when you iterate.'),
    fill('iter', 'iter-n2', 'Fill the blank so count(3) produces 0, 1, 2 one at a time.',
         'def count(n):\n    for i in range(n):\n        ____ i', ['yield'],
         'yield pauses the function and hands one item to the caller.'),
    code('iter', 'iter-n3', 'Write count_list(n) that returns [0, 1, ..., n-1] using a generator expression.',
         'def count_list(n):\n    return list(____ for i in range(n))',
         [{ args: [3], expect: [0, 1, 2] }, { args: [0], expect: [] }],
         'list(i for i in range(n)) consumes the generator into a list.', 'count_list', 'func')
  ] };

  C.concurrency = { novice: [
    mc('concurrency', 'concurrency-n1', 'Do two threads in one process share memory?',
       'import threading\n# two threads add to the same total',
       ['Yes', 'No', 'Only after join', 'Only with a queue'], 0,
       'Threads share the process memory. That is why a Lock is needed around a shared update.'),
    fill('concurrency', 'concurrency-n2', 'Fill the blank so the update cannot be interrupted by another thread.',
         'with ____:\n    total += 1', ['lock'],
         'A lock lets one thread enter the block at a time.'),
    code('concurrency', 'concurrency-n3', 'One worker adds 0 to n-1. Write worker_total(n) to return that total.',
         'def worker_total(n):\n    return ____\n',
         [{ args: [4], expect: 6 }, { args: [1], expect: 0 }],
         'sum(range(n)) adds the work of one worker.', 'worker_total', 'func')
  ] };

  // challenges.js built its index before this file loaded, so add the new ids.
  Object.keys(C).forEach(function (topic) {
    if (topic === 'byId' || topic === 'next' || topic === 'get') return;
    var pool = C[topic] && C[topic].novice;
    if (!Array.isArray(pool)) return;
    pool.forEach(function (q) { C.byId[q.id] = q; });
  });
})();
