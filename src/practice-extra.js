/* Pythomon — extra practice sets for the eleven curriculum topics.
   curriculum-bank.js gives each topic one gentle novice set. This file adds an
   apprentice and an adept set beside it. It only adds keys; it never replaces
   a topic object. Load it after curriculum-bank.js. */
(function () {
  'use strict';

  var C = PM.challenges;

  var TOPICS = ['basics', 'control', 'func', 'module', 'oop', 'typing',
                'file', 'data', 'error', 'iter', 'concurrency'];

  function mc(id, topic, tier, prompt, code, options, answer, explain) {
    return PM.questionStory.bind({ id: id, topic: topic, tier: tier, kind: 'mc', prompt: prompt, code: code,
             options: options, answer: answer, explain: explain });
  }
  function fill(id, topic, tier, prompt, code, accept, explain) {
    return PM.questionStory.bind({ id: id, topic: topic, tier: tier, kind: 'fill', prompt: prompt, code: code,
             accept: accept.map(function (a) { return String(a); }), explain: explain });
  }
  function code(id, topic, tier, prompt, starter, blank, tests, explain, fn, mode) {
    return PM.questionStory.bind({ id: id, topic: topic, tier: tier, kind: 'code', prompt: prompt, code: starter,
             starter: starter, solution: starter.replace('____', blank), tests: tests,
             explain: explain, fn: fn || null, mode: mode || 'expr' });
  }

  TOPICS.forEach(function (topic) {
    if (!C[topic]) C[topic] = {};
  });

  /* ================= BASICS ================= */
  C.basics.apprentice = [
    mc('basics-a1', 'basics', 'apprentice', 'What does this print?',
       'name = "Rex"\nprint("Hi", name)',
       ['Hi Rex', 'HiRex', 'Hi, Rex', 'Error'], 0,
       'print puts one space between its arguments, so the line is Hi Rex.'),
    fill('basics-a2', 'basics', 'apprentice', 'Fill the blank so the output is 15.',
         'x = 10\nprint(x + ____)', ['5'],
         'x is 10, and 10 + 5 is 15.'),
    code('basics-a3', 'basics', 'apprentice', 'Set result to "py" joined with "thon".',
         'result = ____', '"py" + "thon"',
         [{ expect: 'python' }], 'result = "py" + "thon"')
  ];
  C.basics.adept = [
    mc('basics-d1', 'basics', 'adept', 'What does this print?',
       'x = 3\nx = x + 4\nprint(x * 2)',
       ['14', '7', '11', '10'], 0,
       'The second assignment changes x to 7, and 7 * 2 is 14.'),
    fill('basics-d2', 'basics', 'adept', 'Fill the blank so the output is 7.',
         'x = "3"\nprint(int(x) + ____)', ['4'],
         'int("3") is the number 3, and 3 + 4 is 7.'),
    code('basics-d3', 'basics', 'adept', 'Set result to the list [2, 1] using a and b.',
         'a = 1\nb = 2\nresult = [____]', 'b, a',
         [{ expect: [2, 1] }], 'a = 1\nb = 2\nresult = [b, a]')
  ];

  /* ================= CONTROL ================= */
  C.control.apprentice = [
    mc('control-a1', 'control', 'apprentice', 'What does this print?',
       'total = 0\nfor n in range(1, 4):\n    total += n\nprint(total)',
       ['6', '3', '10', '0'], 0,
       'range(1, 4) gives 1, 2, 3, and their total is 6.'),
    fill('control-a2', 'control', 'apprentice', 'Fill the blank so the output is 4.',
         'n = 0\nwhile n < ____:\n    n += 1\nprint(n)', ['4'],
         'The loop adds one until n reaches 4, then stops.'),
    code('control-a3', 'control', 'apprentice', 'Write sum_to(n) that adds 0 through n.',
         'def sum_to(n):\n    total = 0\n    for i in range(n + 1):\n        total += i\n    return ____\n',
         'total',
         [{ args: [3], expect: 6 }, { args: [0], expect: 0 }],
         'def sum_to(n):\n    total = 0\n    for i in range(n + 1):\n        total += i\n    return total\n',
         'sum_to', 'func')
  ];
  C.control.adept = [
    mc('control-d1', 'control', 'adept', 'What does this print?',
       'total = 0\nfor n in range(10):\n    if n == 3:\n        break\n    total += n\nprint(total)',
       ['3', '6', '10', '45'], 0,
       'break leaves the loop when n is 3, so only 0, 1 and 2 are added.'),
    fill('control-d2', 'control', 'adept', 'Fill the blank so the output is 3.',
         'total = 0\nfor n in range(4):\n    if n == ____:\n        continue\n    total += n\nprint(total)',
         ['3'],
         'continue skips 3, so the total is 0 + 1 + 2.'),
    code('control-d3', 'control', 'adept',
         'Write evens_up_to(n) that returns the even numbers from 0 to n using continue.',
         'def evens_up_to(n):\n    out = []\n    for i in range(n + 1):\n        if i % 2:\n            continue\n        out.append(i)\n    return ____\n',
         'out',
         [{ args: [4], expect: [0, 2, 4] }, { args: [1], expect: [0] }],
         'def evens_up_to(n):\n    out = []\n    for i in range(n + 1):\n        if i % 2:\n            continue\n        out.append(i)\n    return out\n',
         'evens_up_to', 'func')
  ];

  /* ================= FUNC ================= */
  C.func.apprentice = [
    mc('func-a1', 'func', 'apprentice', 'What does this print?',
       'def heal(hp, by=5):\n    return hp + by\n\nprint(heal(10))',
       ['15', '10', '5', 'Error'], 0,
       'The default by=5 is used, so heal(10) returns 15.'),
    fill('func-a2', 'func', 'apprentice', 'Fill the blank so the output is hi Rex.',
         'def greet(name):\n    return "hi " + ____\n\nprint(greet("Rex"))', ['name'],
         'The parameter name holds "Rex" inside the call.'),
    code('func-a3', 'func', 'apprentice', 'Write power(n, exp=2) that returns n to the power exp.',
         'def power(n, exp=2):\n    return ____\n', 'n ** exp',
         [{ args: [3], expect: 9 }, { args: [2, 3], expect: 8 }],
         'def power(n, exp=2):\n    return n ** exp\n',
         'power', 'func')
  ];
  C.func.adept = [
    mc('func-d1', 'func', 'adept', 'What does this print?',
       'x = 1\ndef f():\n    x = 2\n    return x\n\nprint(f(), x)',
       ['2 1', '2 2', '1 1', 'Error'], 0,
       'The x inside f is local, so the outer x stays 1.'),
    fill('func-d2', 'func', 'adept', 'Fill the blank so the output is 5.',
         'def make_adder(n):\n    def add(x):\n        return x + ____\n    return add\n\nprint(make_adder(2)(3))',
         ['n'],
         'The inner function remembers n from the outer call.'),
    code('func-d3', 'func', 'adept', 'Write largest(nums) that returns the biggest number.',
         'def largest(nums):\n    return ____\n', 'max(nums)',
         [{ args: [[3, 9, 1]], expect: 9 }, { args: [[-2]], expect: -2 }],
         'def largest(nums):\n    return max(nums)\n',
         'largest', 'func')
  ];

  /* ================= MODULE ================= */
  C.module.apprentice = [
    mc('module-a1', 'module', 'apprentice', 'What does this print?',
       'import math\nprint(math.floor(3.7) + math.ceil(3.2))',
       ['7', '8', '6', '7.5'], 0,
       'floor(3.7) is 3 and ceil(3.2) is 4, so the sum is 7.'),
    fill('module-a2', 'module', 'apprentice', 'Fill the blank so the output is 6.',
         'import math\nprint(math.____(3))', ['factorial'],
         'math.factorial(3) is 3 * 2 * 1, which is 6.'),
    code('module-a3', 'module', 'apprentice', 'Use math to set result to the square root of 144.',
         'import math\nresult = ____', 'math.sqrt(144)',
         [{ expect: 12.0 }], 'import math\nresult = math.sqrt(144)')
  ];
  C.module.adept = [
    mc('module-d1', 'module', 'adept', 'What does this print?',
       'def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)\n\nprint(fact(4))',
       ['24', '12', '4', 'Error'], 0,
       'fact(4) is 4 * 3 * 2 * 1, which is 24.'),
    fill('module-d2', 'module', 'adept', 'Fill the blank so the output is 24.',
         'def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(____)\n\nprint(fact(4))',
         ['n - 1'],
         'Each recursive call moves one step closer to the base case.'),
    code('module-d3', 'module', 'adept', 'Write gcd(a, b) using the math module.',
         'import math\n\ndef gcd(a, b):\n    return ____\n', 'math.gcd(a, b)',
         [{ args: [12, 8], expect: 4 }, { args: [7, 5], expect: 1 }],
         'import math\n\ndef gcd(a, b):\n    return math.gcd(a, b)\n',
         'gcd', 'func')
  ];

  /* ================= OOP ================= */
  C.oop.apprentice = [
    mc('oop-a1', 'oop', 'apprentice', 'What does this print?',
       'class A:\n    def hi(self):\n        return "A"\n\nclass B(A):\n    def hi(self):\n        return "B"\n\nprint(B().hi())',
       ['B', 'A', 'AB', 'Error'], 0,
       'B overrides hi, so B().hi() returns B.'),
    fill('oop-a2', 'oop', 'apprentice', 'Fill the blank so the output is 1.',
         'class A:\n    def __init__(self):\n        self.n = 1\n\nclass B(A):\n    def __init__(self):\n        ____.__init__()\n\nprint(B().n)',
         ['super()'],
         'super() calls the parent __init__, which sets self.n.'),
    code('oop-a3', 'oop', 'apprentice',
         'Complete double() so result is 8.',
         'class Box:\n    def __init__(self, n):\n        self.n = n\n    def double(self):\n        return ____\n\nresult = Box(4).double()',
         'self.n * 2',
         [{ expect: 8 }],
         'class Box:\n    def __init__(self, n):\n        self.n = n\n    def double(self):\n        return self.n * 2\n\nresult = Box(4).double()')
  ];
  C.oop.adept = [
    mc('oop-d1', 'oop', 'adept', 'What does this print?',
       'class Mon:\n    def __init__(self, hp):\n        self.hp = hp\n    def __eq__(self, other):\n        return self.hp == other.hp\n\nprint(Mon(20) == Mon(20))',
       ['True', 'False', 'Error', '20'], 0,
       '__eq__ compares the two objects by their hp, which is equal.'),
    fill('oop-d2', 'oop', 'adept', 'Fill the blank so the output is Mon(5).',
         'class Mon:\n    def __init__(self, hp):\n        self.hp = hp\n    def __repr__(self):\n        return "Mon(" + ____ + ")"\n\nprint(Mon(5))',
         ['str(self.hp)'],
         '__repr__ must return text, so str() turns the number into text.'),
    code('oop-d3', 'oop', 'adept',
         'Complete __len__ so result is 2.',
         'class Team:\n    def __init__(self):\n        self.names = []\n    def add(self, name):\n        self.names.append(name)\n    def __len__(self):\n        return ____\n\nt = Team()\nt.add("Ada")\nt.add("Rex")\nresult = len(t)',
         'len(self.names)',
         [{ expect: 2 }],
         'class Team:\n    def __init__(self):\n        self.names = []\n    def add(self, name):\n        self.names.append(name)\n    def __len__(self):\n        return len(self.names)\n\nt = Team()\nt.add("Ada")\nt.add("Rex")\nresult = len(t)')
  ];

  /* ================= TYPING ================= */
  C.typing.apprentice = [
    mc('typing-a1', 'typing', 'apprentice', 'What does this print?',
       'def join(a: str, b: str) -> str:\n    return a + b\n\nprint(join("1", "2"))',
       ['12', '3', 'Error', 'None'], 0,
       'The hints describe intent. Both arguments are text, so + joins them.'),
    fill('typing-a2', 'typing', 'apprentice', 'Fill the blank so the output is True.',
         'def is_ok(n: int) -> ____:\n    return n > 0\n\nprint(is_ok(3))', ['bool'],
         'The arrow names the return type, and a comparison returns a bool.'),
    code('typing-a3', 'typing', 'apprentice',
         'Write double(n: int) -> int that returns n times 2.',
         'def double(n: int) -> int:\n    return ____\n', 'n * 2',
         [{ args: [3], expect: 6 }, { args: [0], expect: 0 }],
         'def double(n: int) -> int:\n    return n * 2\n',
         'double', 'func')
  ];
  C.typing.adept = [
    mc('typing-d1', 'typing', 'adept', 'What does this print?',
       'from dataclasses import dataclass\n\n@dataclass\nclass Mon:\n    name: str\n    hp: int\n\nm = Mon("Rex", 40)\nprint(m.name, m.hp)',
       ['Rex 40', 'Rex 40 hp', '40 Rex', 'Error'], 0,
       'The dataclass writes __init__ for you, so Mon("Rex", 40) fills name and hp.'),
    fill('typing-d2', 'typing', 'adept', 'Fill the blank so the output is 20.',
         'from dataclasses import dataclass\n\n@dataclass\nclass Mon:\n    name: str\n    hp: int = ____\n\nprint(Mon("Rex").hp)', ['20'],
         'The field default is used when the caller leaves hp out.'),
    code('typing-d3', 'typing', 'adept',
         'Complete norm1() so result is 3 for Point(-1, 2).',
         'from dataclasses import dataclass\n\n@dataclass\nclass Point:\n    x: int\n    y: int\n\n    def norm1(self):\n        return ____\n\nresult = Point(-1, 2).norm1()',
         'abs(self.x) + abs(self.y)',
         [{ expect: 3 }],
         'from dataclasses import dataclass\n\n@dataclass\nclass Point:\n    x: int\n    y: int\n\n    def norm1(self):\n        return abs(self.x) + abs(self.y)\n\nresult = Point(-1, 2).norm1()')
  ];

  /* ================= FILE ================= */
  C.file.apprentice = [
    mc('file-a1', 'file', 'apprentice', 'What does this print?',
       'from pathlib import PurePosixPath\np = PurePosixPath("data") / "save.json"\nprint(p)',
       ['data/save.json', 'data//save.json', 'data\\save.json', 'save.json/data'], 0,
       'The / operator joins path parts with one separator.'),
    fill('file-a2', 'file', 'apprentice', 'Fill the blank so the output is notes.txt.',
         'from pathlib import PurePosixPath\nprint(PurePosixPath("data/notes.txt").____)', ['name'],
         'name is the last part of the path.'),
    code('file-a3', 'file', 'apprentice',
         'Use PurePosixPath to set result to the text logs/app.log.',
         'from pathlib import PurePosixPath\nresult = ____',
         'str(PurePosixPath("logs") / "app.log")',
         [{ expect: 'logs/app.log' }],
         'from pathlib import PurePosixPath\nresult = str(PurePosixPath("logs") / "app.log")')
  ];
  C.file.adept = [
    mc('file-d1', 'file', 'adept', 'What does this print?',
       'from pathlib import PurePosixPath\np = PurePosixPath("save.tar.gz")\nprint(p.suffix, p.stem)',
       ['.gz save.tar', '.tar.gz save', '.gz save', '.tgz save'], 0,
       'suffix is the last dot part, and stem is the name without it.'),
    fill('file-d2', 'file', 'adept', 'Fill the blank so the output is save.json.',
         'from pathlib import PurePosixPath\nprint(PurePosixPath("save.txt").with_suffix("____"))',
         ['.json'],
         'with_suffix replaces the last suffix with the one you name.'),
    code('file-d3', 'file', 'adept',
         'Write file_name(path) that returns the last part of the path.',
         'from pathlib import PurePosixPath\n\ndef file_name(path):\n    return PurePosixPath(path).____\n',
         'name',
         [{ args: ['a/b.txt'], expect: 'b.txt' }, { args: ['x.txt'], expect: 'x.txt' }],
         'from pathlib import PurePosixPath\n\ndef file_name(path):\n    return PurePosixPath(path).name\n',
         'file_name', 'func')
  ];

  /* ================= DATA ================= */
  C.data.apprentice = [
    mc('data-a1', 'data', 'apprentice', 'What does this print?',
       'import json\ntext = json.dumps({"hp": 40})\nprint(json.loads(text)["hp"])',
       ['40', 'hp', '{"hp": 40}', 'Error'], 0,
       'loads turns the text back into a dict, and the key hp holds 40.'),
    fill('data-a2', 'data', 'apprentice', 'Fill the blank so the output is 3.',
         'import re\nprint(len(re.findall(r"____", "a1 b22 c333")))', ['\\d+'],
         'The pattern \\d+ finds 1, 22 and 333, so there are 3 matches.'),
    code('data-a3', 'data', 'apprentice',
         'Use json to set result to the value under hp.',
         'import json\ntext = \'{"hp": 7}\'\nresult = ____',
         'json.loads(text)["hp"]',
         [{ expect: 7 }],
         'import json\ntext = \'{"hp": 7}\'\nresult = json.loads(text)["hp"]')
  ];
  C.data.adept = [
    mc('data-d1', 'data', 'adept', 'What does this print?',
       'import re\nprint(re.findall(r"\\d+", "a1 b22"))',
       ["['1', '22']", "['1', '2', '2']", "['a', 'b']", "['22']"], 0,
       'findall returns every non-overlapping run of digits as text.'),
    fill('data-d2', 'data', 'adept', 'Fill the blank so the output is 4.',
         'import json\ndata = json.loads(\'{"a": [1, 2], "b": [3, 4]}\')\nprint(len(data["a"]) + len(data["____"]))',
         ['b'],
         'Each list holds two items, and 2 + 2 is 4.'),
    code('data-d3', 'data', 'adept',
         'Write count_digits(text) that returns how many number runs it holds.',
         'import re\n\ndef count_digits(text):\n    return ____\n',
         'len(re.findall(r"\\d+", text))',
         [{ args: ['a1 b22'], expect: 2 }, { args: ['abc'], expect: 0 }],
         'import re\n\ndef count_digits(text):\n    return len(re.findall(r"\\d+", text))\n',
         'count_digits', 'func')
  ];

  /* ================= ERROR ================= */
  C.error.apprentice = [
    mc('error-a1', 'error', 'apprentice', 'What does this print?',
       'try:\n    n = int("x")\nexcept ValueError:\n    n = 7\nprint(n)',
       ['7', '0', 'x', 'Error'], 0,
       'int("x") raises ValueError, so the except block sets n to 7.'),
    fill('error-a2', 'error', 'apprentice', 'Fill the blank so the output is 0.',
         'try:\n    n = 10 / 0\nexcept ZeroDivisionError:\n    n = ____\nprint(n)', ['0'],
         'The except block handles the division by zero and sets n to 0.'),
    code('error-a3', 'error', 'apprentice',
         'Write safe_div(a, b) that returns a / b, or None when b is 0.',
         'def safe_div(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return ____\n',
         'None',
         [{ args: [6, 3], expect: 2.0 }, { args: [1, 0], expect: null }],
         'def safe_div(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return None\n',
         'safe_div', 'func')
  ];
  C.error.adept = [
    mc('error-d1', 'error', 'adept', 'What does this print?',
       'def f():\n    try:\n        return int("x")\n    except (ValueError, TypeError):\n        return -1\n\nprint(f())',
       ['-1', '0', 'x', 'Error'], 0,
       'The except clause names two types, and ValueError matches here.'),
    fill('error-d2', 'error', 'adept', 'Fill the blank so the output is caught.',
         'try:\n    ____ ValueError("bad")\nexcept ValueError:\n    print("caught")', ['raise'],
         'raise starts the exception, and except catches it.'),
    code('error-d3', 'error', 'adept',
         'Write add_numbers(a, b) that adds two numbers, or returns 0 when a value is not a number.',
         'def add_numbers(a, b):\n    try:\n        return int(a) + int(b)\n    except (ValueError, TypeError):\n        return ____\n',
         '0',
         [{ args: ['2', '3'], expect: 5 }, { args: ['x', '3'], expect: 0 }, { args: [null, '3'], expect: 0 }],
         'def add_numbers(a, b):\n    try:\n        return int(a) + int(b)\n    except (ValueError, TypeError):\n        return 0\n',
         'add_numbers', 'func')
  ];

  /* ================= ITER ================= */
  C.iter.apprentice = [
    mc('iter-a1', 'iter', 'apprentice', 'What does this print?',
       'def nums():\n    yield 1\n    yield 2\n\nprint(list(nums()))',
       ['[1, 2]', '[1, 2, 3]', '1 2', 'Error'], 0,
       'list() pulls every yielded item into one list.'),
    fill('iter-a2', 'iter', 'apprentice', 'Fill the blank so the output is [0, 1, 2].',
         'def count(n):\n    for i in range(n):\n        yield i\n\nprint(list(count(____)))', ['3'],
         'count(3) yields 0, 1 and 2, and list() collects them.'),
    code('iter-a3', 'iter', 'apprentice',
         'Write squares(n) that returns the squares from 0 to n-1 using a generator.',
         'def squares(n):\n    gen = (i * i for i in range(n))\n    return ____\n',
         'list(gen)',
         [{ args: [3], expect: [0, 1, 4] }, { args: [0], expect: [] }],
         'def squares(n):\n    gen = (i * i for i in range(n))\n    return list(gen)\n',
         'squares', 'func')
  ];
  C.iter.adept = [
    mc('iter-d1', 'iter', 'adept', 'What does this print?',
       'def nums():\n    yield 1\n    yield 2\n\ng = nums()\nprint(list(g), list(g))',
       ['[1, 2] []', '[1, 2] [1, 2]', '[] []', 'Error'], 0,
       'A generator can be consumed once. The second list gets nothing.'),
    fill('iter-d2', 'iter', 'adept', 'Fill the blank so the output is [2, 4].',
         'def evens(nums):\n    for n in nums:\n        if n % 2 == ____:\n            yield n\n\nprint(list(evens([1, 2, 3, 4])))',
         ['0'],
         'A number with remainder 0 is even, so only 2 and 4 are yielded.'),
    code('iter-d3', 'iter', 'adept',
         'Write odd_list(nums) that returns the odd numbers using a generator expression.',
         'def odd_list(nums):\n    return ____\n',
         'list(n for n in nums if n % 2)',
         [{ args: [[1, 2, 3]], expect: [1, 3] }, { args: [[2, 4]], expect: [] }],
         'def odd_list(nums):\n    return list(n for n in nums if n % 2)\n',
         'odd_list', 'func')
  ];

  /* ================= CONCURRENCY ================= */
  C.concurrency.apprentice = [
    mc('concurrency-a1', 'concurrency', 'apprentice',
       'Two workers each add 1 to one shared total. What does this print?',
       'total = 0\ntotal += 1\ntotal += 1\nprint(total)',
       ['2', '1', '0', 'Error'], 0,
       'Threads share memory, so both additions land on the same total.'),
    fill('concurrency-a2', 'concurrency', 'apprentice',
         'Fill the blank so the output is 1.',
         'import threading\nlock = threading.Lock()\ntotal = 0\nwith ____:\n    total += 1\nprint(total)',
         ['lock'],
         'The with block holds the lock while the shared total changes.'),
    code('concurrency-a3', 'concurrency', 'apprentice',
         'Two workers share the range 0 to n-1. Write double_total(n) to count it twice.',
         'def double_total(n):\n    return ____\n',
         '2 * sum(range(n))',
         [{ args: [3], expect: 6 }, { args: [0], expect: 0 }],
         'def double_total(n):\n    return 2 * sum(range(n))\n',
         'double_total', 'func')
  ];
  C.concurrency.adept = [
    mc('concurrency-d1', 'concurrency', 'adept', 'What does this print?',
       'import threading\nlock = threading.Lock()\nprint(lock.locked())',
       ['False', 'True', 'Error', 'None'], 0,
       'A new lock starts unlocked, so locked() is False.'),
    fill('concurrency-d2', 'concurrency', 'adept', 'Fill the blank so the output is 6.',
         'import threading\nlock = threading.Lock()\ntotal = 0\nfor n in range(4):\n    with lock:\n        total += ____\nprint(total)',
         ['n'],
         'The loop adds 0, 1, 2 and 3 under the lock, which totals 6.'),
    code('concurrency-d3', 'concurrency', 'adept',
         'Write chunk_sum(nums, size) that splits nums into chunks of size and returns each chunk sum.',
         'def chunk_sum(nums, size):\n    return ____\n',
         '[sum(c) for c in [nums[i:i + size] for i in range(0, len(nums), size)]]',
         [{ args: [[1, 2, 3, 4], 2], expect: [3, 7] }, { args: [[5], 3], expect: [5] }],
         'def chunk_sum(nums, size):\n    return [sum(c) for c in [nums[i:i + size] for i in range(0, len(nums), size)]]\n',
         'chunk_sum', 'func')
  ];

  // challenges.js built its index before this file loaded, so add the new ids.
  C.byId = C.byId || {};
  TOPICS.forEach(function (topic) {
    C[topic].apprentice.forEach(function (q) { C.byId[q.id] = q; });
    C[topic].adept.forEach(function (q) { C.byId[q.id] = q; });
  });
})();
