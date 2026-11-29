/* Pythomon — regions: nine post-tower regions, leaders, badges and scripts.
   Loaded after data.js. Everything is appended to the existing data tables. */
(function () {
  'use strict';

  var D = PM.data;
  var S = PM.scripts;
  var M = D.MAPS;

  /* ---------------- maps ---------------- */
  // . grass  , tall grass  # tree  = path  ~ water  F flower  R rock  S sign
  // r roof  w house wall  D door

  M.fen = {
    name: 'FUNCTION FEN',
    w: 20, h: 18,
    tiles: [
      '#########..#########',
      '#........==........#',
      '#..rrrr..==..rrrrr.#',
      '#..wwDw..==..wwDww.#',
      '#........==........#',
      '#..F.....==..~~~~..#',
      '#........==..~~~~..#',
      '#..S.....==........#',
      '#..,,,,..==..,,,,..#',
      '#..,,,,..==..,,,,..#',
      '#........==........#',
      '#..~~~~..==..F.....#',
      '#..~~~~..==........#',
      '#........==..~~~~..#',
      '#..R.....==..~~~~..#',
      '#........==........#',
      '#........==........#',
      '#########..#########'
    ],
    warps: [
      { x: 9, y: 17, to: 'corecity', tx: 9, ty: 4, dir: 'down' },
      { x: 10, y: 17, to: 'corecity', tx: 10, ty: 4, dir: 'down' },
      { x: 9, y: 0, to: 'classcliffs', tx: 9, ty: 17, dir: 'up', needs: 9 },
      { x: 10, y: 0, to: 'classcliffs', tx: 10, ty: 17, dir: 'up', needs: 9 },
      { x: 5, y: 3, gym: 'defn', tx: 6, ty: 7, dir: 'up' },
      { x: 15, y: 3, to: 'center', tx: 5, ty: 6, dir: 'up' }
    ],
    objects: [
      { type: 'sign', x: 3, y: 7, text: ['FUNCTION FEN', 'Every path is named work.', 'NORTH: CLASS CLIFFS.'] },
      { type: 'npc', id: 'fen_keeper', sprite: 'kid', x: 13, y: 10, dir: 'left', talk: 'region_fen' }
    ],
    encounters: [
      { sp: 'listrix', min: 36, max: 37, w: 3 },
      { sp: 'strigor', min: 36, max: 38, w: 2 },
      { sp: 'dictling', min: 36, max: 37, w: 2 },
      { sp: 'booleon', min: 36, max: 37, w: 1 }
    ]
  };

  M.classcliffs = {
    name: 'CLASS CLIFFS',
    w: 20, h: 18,
    tiles: [
      '#########..#########',
      '#........==........#',
      '#..rrrr..==..rrrrr.#',
      '#..wwDw..==..wwDww.#',
      '#........==........#',
      '#..R..R..==..R..R..#',
      '#..R..R..==..R..R..#',
      '#..S.....==........#',
      '#..,,,,..==..,,,,..#',
      '#..,,,,..==..,,,,..#',
      '#........==........#',
      '#..R..R..==..R..R..#',
      '#..R..R..==..R..R..#',
      '#........==........#',
      '#..F.....==.....F..#',
      '#........==........#',
      '#........==........#',
      '#########..#########'
    ],
    warps: [
      { x: 9, y: 17, to: 'fen', tx: 9, ty: 1, dir: 'down' },
      { x: 10, y: 17, to: 'fen', tx: 10, ty: 1, dir: 'down' },
      { x: 9, y: 0, to: 'protocolpeak', tx: 9, ty: 17, dir: 'up', needs: 10 },
      { x: 10, y: 0, to: 'protocolpeak', tx: 10, ty: 17, dir: 'up', needs: 10 },
      { x: 5, y: 3, gym: 'classia', tx: 6, ty: 7, dir: 'up' },
      { x: 15, y: 3, to: 'center', tx: 5, ty: 6, dir: 'up' }
    ],
    objects: [
      { type: 'sign', x: 3, y: 7, text: ['CLASS CLIFFS', 'A class is written once. Objects are many.', 'NORTH: PROTOCOL PEAK.'] },
      { type: 'npc', id: 'cliff_keeper', sprite: 'prof', x: 14, y: 10, dir: 'left', talk: 'region_classcliffs' }
    ],
    encounters: [
      { sp: 'lexicon', min: 38, max: 40, w: 2 },
      { sp: 'megalist', min: 39, max: 41, w: 2 },
      { sp: 'keylord', min: 38, max: 40, w: 2 },
      { sp: 'biginti', min: 38, max: 39, w: 1 }
    ]
  };

  M.protocolpeak = {
    name: 'PROTOCOL PEAK',
    w: 20, h: 18,
    tiles: [
      '#########..#########',
      '#........==........#',
      '#..rrrr..==..rrrrr.#',
      '#..wwDw..==..wwDww.#',
      '#........==........#',
      '#..R.....==.....R..#',
      '#..R.....==.....R..#',
      '#..S.....==........#',
      '#..,,,,..==........#',
      '#..,,,,..==..,,,,..#',
      '#........==..,,,,..#',
      '#..~~~~..==........#',
      '#..~~~~..==........#',
      '#........==..R.....#',
      '#..R.....==..R.....#',
      '#........==........#',
      '#........==........#',
      '#########..#########'
    ],
    warps: [
      { x: 9, y: 17, to: 'classcliffs', tx: 9, ty: 1, dir: 'down' },
      { x: 10, y: 17, to: 'classcliffs', tx: 10, ty: 1, dir: 'down' },
      { x: 9, y: 0, to: 'typetower', tx: 9, ty: 17, dir: 'up', needs: 11 },
      { x: 10, y: 0, to: 'typetower', tx: 10, ty: 17, dir: 'up', needs: 11 },
      { x: 5, y: 3, gym: 'magic', tx: 6, ty: 7, dir: 'up' },
      { x: 15, y: 3, to: 'center', tx: 5, ty: 6, dir: 'up' }
    ],
    objects: [
      { type: 'sign', x: 3, y: 7, text: ['PROTOCOL PEAK', 'The peak asks for methods, not parents.', 'NORTH: TYPE TOWER.'] },
      { type: 'npc', id: 'peak_keeper', sprite: 'kid', x: 13, y: 15, dir: 'left', talk: 'region_protocolpeak' }
    ],
    encounters: [
      { sp: 'megalist', min: 41, max: 43, w: 3 },
      { sp: 'lexicon', min: 41, max: 43, w: 2 },
      { sp: 'keylord', min: 42, max: 44, w: 2 },
      { sp: 'truthwyrm', min: 42, max: 43, w: 1 }
    ]
  };

  M.typetower = {
    name: 'TYPE TOWER',
    w: 20, h: 18,
    tiles: [
      '#########..#########',
      '#........==........#',
      '#..rrrr..==..rrrrr.#',
      '#..wwDw..==..wwDww.#',
      '#........==........#',
      '#..rrrr..==..rrrrr.#',
      '#..rrrr..==..rrrrr.#',
      '#..wwww..==..wwwww.#',
      '#..S.....==........#',
      '#..,,,,..==..,,,,..#',
      '#..,,,,..==..,,,,..#',
      '#........==........#',
      '#..R.....==.....R..#',
      '#........==........#',
      '#..F.....==........#',
      '#........==........#',
      '#........==........#',
      '#########..#########'
    ],
    warps: [
      { x: 9, y: 17, to: 'protocolpeak', tx: 9, ty: 1, dir: 'down' },
      { x: 10, y: 17, to: 'protocolpeak', tx: 10, ty: 1, dir: 'down' },
      { x: 9, y: 0, to: 'fileforest', tx: 9, ty: 17, dir: 'up', needs: 12 },
      { x: 10, y: 0, to: 'fileforest', tx: 10, ty: 17, dir: 'up', needs: 12 },
      { x: 5, y: 3, gym: 'typha', tx: 6, ty: 7, dir: 'up' },
      { x: 15, y: 3, to: 'center', tx: 5, ty: 6, dir: 'up' }
    ],
    objects: [
      { type: 'sign', x: 3, y: 8, text: ['TYPE TOWER', 'Hints are promises to the reader.', 'NORTH: FILE FOREST.'] },
      { type: 'npc', id: 'tower_keeper', sprite: 'prof', x: 13, y: 11, dir: 'left', talk: 'region_typetower' }
    ],
    encounters: [
      { sp: 'biginti', min: 44, max: 46, w: 2 },
      { sp: 'keylord', min: 44, max: 46, w: 2 },
      { sp: 'megalist', min: 45, max: 47, w: 2 },
      { sp: 'lexicon', min: 44, max: 46, w: 1 }
    ]
  };

  M.fileforest = {
    name: 'FILE FOREST',
    w: 20, h: 18,
    tiles: [
      '#########..#########',
      '#........==........#',
      '#..rrrr..==..rrrrr.#',
      '#..wwDw..==..wwDww.#',
      '#........==........#',
      '#..###...==...###..#',
      '#..###...==...###..#',
      '#..S.....==........#',
      '#..,,,,..==..,,,,..#',
      '#..,,,,..==..,,,,..#',
      '#........==........#',
      '#..###...==...###..#',
      '#..###...==...###..#',
      '#........==........#',
      '#..F.....==.....F..#',
      '#........==........#',
      '#........==........#',
      '#########..#########'
    ],
    warps: [
      { x: 9, y: 17, to: 'typetower', tx: 9, ty: 1, dir: 'down' },
      { x: 10, y: 17, to: 'typetower', tx: 10, ty: 1, dir: 'down' },
      { x: 9, y: 0, to: 'regexreef', tx: 9, ty: 17, dir: 'up', needs: 13 },
      { x: 10, y: 0, to: 'regexreef', tx: 10, ty: 17, dir: 'up', needs: 13 },
      { x: 5, y: 3, gym: 'keeperio', tx: 6, ty: 7, dir: 'up' },
      { x: 15, y: 3, to: 'center', tx: 5, ty: 6, dir: 'up' }
    ],
    objects: [
      { type: 'sign', x: 3, y: 7, text: ['FILE FOREST', 'Close every file you open.', 'NORTH: REGEX REEF.'] },
      { type: 'npc', id: 'forest_keeper', sprite: 'kid', x: 13, y: 10, dir: 'left', talk: 'region_fileforest' }
    ],
    encounters: [
      { sp: 'lexicon', min: 47, max: 49, w: 3 },
      { sp: 'truthwyrm', min: 47, max: 49, w: 2 },
      { sp: 'megalist', min: 48, max: 50, w: 2 },
      { sp: 'keylord', min: 47, max: 49, w: 1 }
    ]
  };

  M.regexreef = {
    name: 'REGEX REEF',
    w: 20, h: 18,
    tiles: [
      '#########..#########',
      '#........==........#',
      '#..rrrr..==..rrrrr.#',
      '#..wwDw..==..wwDww.#',
      '#........==........#',
      '#..~~~~..==..~~~~..#',
      '#..~~~~..==..~~~~..#',
      '#..S.....==........#',
      '#..,,,,..==..,,,,..#',
      '#..,,,,..==..,,,,..#',
      '#........==........#',
      '#..~~~~..==..~~~~..#',
      '#..~~~~..==..~~~~..#',
      '#........==........#',
      '#..F.....==.....F..#',
      '#........==........#',
      '#........==........#',
      '#########..#########'
    ],
    warps: [
      { x: 9, y: 17, to: 'fileforest', tx: 9, ty: 1, dir: 'down' },
      { x: 10, y: 17, to: 'fileforest', tx: 10, ty: 1, dir: 'down' },
      { x: 9, y: 0, to: 'queryquarry', tx: 9, ty: 17, dir: 'up', needs: 14 },
      { x: 10, y: 0, to: 'queryquarry', tx: 10, ty: 17, dir: 'up', needs: 14 },
      { x: 5, y: 3, gym: 'regxa', tx: 6, ty: 7, dir: 'up' },
      { x: 15, y: 3, to: 'center', tx: 5, ty: 6, dir: 'up' }
    ],
    objects: [
      { type: 'sign', x: 3, y: 7, text: ['REGEX REEF', 'A raw string keeps every backslash.', 'NORTH: QUERY QUARRY.'] },
      { type: 'npc', id: 'reef_keeper', sprite: 'kid', x: 13, y: 10, dir: 'left', talk: 'region_regexreef' }
    ],
    encounters: [
      { sp: 'truthwyrm', min: 50, max: 52, w: 3 },
      { sp: 'keylord', min: 50, max: 52, w: 2 },
      { sp: 'megalist', min: 51, max: 53, w: 2 },
      { sp: 'biginti', min: 50, max: 52, w: 1 }
    ]
  };

  M.queryquarry = {
    name: 'QUERY QUARRY',
    w: 20, h: 18,
    tiles: [
      '#########..#########',
      '#........==........#',
      '#..rrrr..==..rrrrr.#',
      '#..wwDw..==..wwDww.#',
      '#........==........#',
      '#..RRRR..==..RRRR..#',
      '#..RRRR..==..RRRR..#',
      '#..S.....==........#',
      '#..,,,,..==........#',
      '#..,,,,..==..,,,,..#',
      '#........==..,,,,..#',
      '#........==........#',
      '#..RRRR..==..RRRR..#',
      '#..RRRR..==..RRRR..#',
      '#........==........#',
      '#..F.....==.....F..#',
      '#........==........#',
      '#########..#########'
    ],
    warps: [
      { x: 9, y: 17, to: 'regexreef', tx: 9, ty: 1, dir: 'down' },
      { x: 10, y: 17, to: 'regexreef', tx: 10, ty: 1, dir: 'down' },
      { x: 9, y: 0, to: 'threadtown', tx: 9, ty: 17, dir: 'up', needs: 15 },
      { x: 10, y: 0, to: 'threadtown', tx: 10, ty: 17, dir: 'up', needs: 15 },
      { x: 5, y: 3, gym: 'query', tx: 6, ty: 7, dir: 'up' },
      { x: 15, y: 3, to: 'center', tx: 5, ty: 6, dir: 'up' }
    ],
    objects: [
      { type: 'sign', x: 3, y: 7, text: ['QUERY QUARRY', 'Parameters keep values out of SQL.', 'NORTH: THREAD TOWN.'] },
      { type: 'npc', id: 'quarry_keeper', sprite: 'prof', x: 13, y: 11, dir: 'left', talk: 'region_queryquarry' }
    ],
    encounters: [
      { sp: 'megalist', min: 53, max: 55, w: 3 },
      { sp: 'keylord', min: 53, max: 55, w: 2 },
      { sp: 'lexicon', min: 53, max: 55, w: 2 },
      { sp: 'truthwyrm', min: 53, max: 54, w: 1 }
    ]
  };

  M.threadtown = {
    name: 'THREAD TOWN',
    w: 20, h: 18,
    tiles: [
      '#########..#########',
      '#........==........#',
      '#..rrrr..==..rrrrr.#',
      '#..wwDw..==..wwDww.#',
      '#........==........#',
      '#..rrrr..==..rrrrr.#',
      '#..rrrr..==..rrrrr.#',
      '#..wwww..==..wwwww.#',
      '#..S.....==........#',
      '#..,,,,..==..,,,,..#',
      '#..,,,,..==..,,,,..#',
      '#........==........#',
      '#..rrrr..==..rrrrr.#',
      '#..rrrr..==..rrrrr.#',
      '#..wwww..==..wwwww.#',
      '#........==........#',
      '#........==........#',
      '#########..#########'
    ],
    warps: [
      { x: 9, y: 17, to: 'queryquarry', tx: 9, ty: 1, dir: 'down' },
      { x: 10, y: 17, to: 'queryquarry', tx: 10, ty: 1, dir: 'down' },
      { x: 9, y: 0, to: 'asyncabyss', tx: 9, ty: 17, dir: 'up', needs: 16 },
      { x: 10, y: 0, to: 'asyncabyss', tx: 10, ty: 17, dir: 'up', needs: 16 },
      { x: 5, y: 3, gym: 'locksley', tx: 6, ty: 7, dir: 'up' },
      { x: 15, y: 3, to: 'center', tx: 5, ty: 6, dir: 'up' }
    ],
    objects: [
      { type: 'sign', x: 3, y: 8, text: ['THREAD TOWN', 'One item at a time. One lock at a time.', 'NORTH: ASYNC ABYSS.'] },
      { type: 'npc', id: 'town_keeper', sprite: 'kid', x: 13, y: 11, dir: 'left', talk: 'region_threadtown' }
    ],
    encounters: [
      { sp: 'truthwyrm', min: 55, max: 57, w: 3 },
      { sp: 'keylord', min: 55, max: 57, w: 2 },
      { sp: 'megalist', min: 55, max: 57, w: 2 },
      { sp: 'lexicon', min: 55, max: 56, w: 1 }
    ]
  };

  M.asyncabyss = {
    name: 'ASYNC ABYSS',
    w: 20, h: 18,
    tiles: [
      '#########..#########',
      '#........==........#',
      '#..rrrr..==..rrrrr.#',
      '#..wwDw..==..wwDww.#',
      '#........==........#',
      '#..~~~~..==..~~~~..#',
      '#..~~~~..==..~~~~..#',
      '#..S.....==........#',
      '#..,,,,..==........#',
      '#..,,,,..==..,,,,..#',
      '#........==..,,,,..#',
      '#..~~~~..==........#',
      '#..~~~~..==........#',
      '#........==..~~~~..#',
      '#..~~~~..==..~~~~..#',
      '#..~~~~..==........#',
      '#........==........#',
      '#########..#########'
    ],
    warps: [
      { x: 9, y: 17, to: 'threadtown', tx: 9, ty: 1, dir: 'down' },
      { x: 10, y: 17, to: 'threadtown', tx: 10, ty: 1, dir: 'down' },
      { x: 9, y: 0, to: 'finale', tx: 6, ty: 8, dir: 'up', needs: 17 },
      { x: 10, y: 0, to: 'finale', tx: 6, ty: 8, dir: 'up', needs: 17 },
      { x: 5, y: 3, gym: 'await', tx: 6, ty: 7, dir: 'up' },
      { x: 15, y: 3, to: 'center', tx: 5, ty: 6, dir: 'up' }
    ],
    objects: [
      { type: 'sign', x: 3, y: 7, text: ['ASYNC ABYSS', 'The long loop waits below.', 'NORTH: THE SOURCE. Seventeen badges open it.'] },
      { type: 'npc', id: 'abyss_keeper', sprite: 'prof', x: 13, y: 11, dir: 'left', talk: 'region_asyncabyss' }
    ],
    encounters: [
      { sp: 'keylord', min: 57, max: 59, w: 3 },
      { sp: 'truthwyrm', min: 57, max: 59, w: 2 },
      { sp: 'megalist', min: 58, max: 60, w: 2 },
      { sp: 'lexicon', min: 58, max: 60, w: 1 }
    ]
  };

  /* ---------------- trainers ---------------- */

  D.trainers.defn = {
    name: 'DEFN', sprite: 'int', topic: 'func', leader: true, needs: 8,
    team: [{ sp: 'biginti', lv: 38 }, { sp: 'lexicon', lv: 39 }],
    intro: ['DEFN: A function is a name for a piece of work.',
            'DEFN: Give it inputs. Expect one return.'],
    win: ['DEFN: Clean call, clean return. The FUNC BADGE is yours.'],
    after: ['DEFN: CLASS CLIFFS is north. Bring a blueprint.']
  };

  D.trainers.classia = {
    name: 'CLASSIA', sprite: 'dict', topic: 'class', leader: true, needs: 9,
    team: [{ sp: 'keylord', lv: 40 }, { sp: 'megalist', lv: 41 }],
    intro: ['CLASSIA: A class is a blueprint.',
            'CLASSIA: An object is one thing built from it. Show me both.'],
    win: ['CLASSIA: Every instance answered. The CLASS BADGE is yours.'],
    after: ['CLASSIA: PROTOCOL PEAK is north. Learn the shapes.']
  };

  D.trainers.magic = {
    name: 'MAGIC', sprite: 'str', topic: 'oop', leader: true, needs: 10,
    team: [{ sp: 'lexicon', lv: 42 }, { sp: 'keylord', lv: 43 }, { sp: 'megalist', lv: 44 }],
    intro: ['MAGIC: A subclass inherits what it needs and overrides one method.',
            'MAGIC: Composition is the other way to build.'],
    win: ['MAGIC: You know when to extend and when to hold. The PROTOCOL BADGE is yours.'],
    after: ['MAGIC: TYPE TOWER is north. Label your work.']
  };

  D.trainers.typha = {
    name: 'TYPPHA', sprite: 'int', topic: 'typing', leader: true, needs: 11,
    team: [{ sp: 'biginti', lv: 45 }, { sp: 'truthwyrm', lv: 46 }],
    intro: ['TYPPHA: A type hint states what you intend.',
            'TYPPHA: mypy reads it before the program runs.'],
    win: ['TYPPHA: Your hints agree with your values. The TYPE BADGE is yours.'],
    after: ['TYPPHA: FILE FOREST is north. Keep a record.']
  };

  D.trainers.keeperio = {
    name: 'KEEPERIO', sprite: 'list', topic: 'file', leader: true, needs: 12,
    team: [{ sp: 'megalist', lv: 47 }, { sp: 'keylord', lv: 48 }, { sp: 'lexicon', lv: 49 }],
    intro: ['KEEPERIO: A file outlives the program that wrote it.',
            'KEEPERIO: Open it with with, and close it on every path.'],
    win: ['KEEPERIO: Nothing left open. The FILE BADGE is yours.'],
    after: ['KEEPERIO: REGEX REEF is north. Read the pattern.']
  };

  D.trainers.regxa = {
    name: 'REGXA', sprite: 'bool', topic: 'data', leader: true, needs: 13,
    team: [{ sp: 'truthwyrm', lv: 50 }, { sp: 'lexicon', lv: 51 }],
    intro: ['REGXA: Text has shapes.',
            'REGXA: A regular expression names one. Use a raw string.'],
    win: ['REGXA: Every match found. The REGEX BADGE is yours.'],
    after: ['REGXA: QUERY QUARRY is north. Ask a better question.']
  };

  D.trainers.query = {
    name: 'QUERY', sprite: 'dict', topic: 'error', leader: true, needs: 14,
    team: [{ sp: 'keylord', lv: 52 }, { sp: 'megalist', lv: 53 }, { sp: 'biginti', lv: 54 }],
    intro: ['QUERY: A database keeps rows after the program ends.',
            'QUERY: Use a ? parameter and commit the change.'],
    win: ['QUERY: You queried without injection. The QUERY BADGE is yours.'],
    after: ['QUERY: THREAD TOWN is north. Many hands wait there.']
  };

  D.trainers.locksley = {
    name: 'LOCKSLEY', sprite: 'bool', topic: 'iter', leader: true, needs: 15,
    team: [{ sp: 'truthwyrm', lv: 55 }, { sp: 'lexicon', lv: 56 }, { sp: 'keylord', lv: 57 }],
    intro: ['LOCKSLEY: An iterator gives one item at a time.',
            'LOCKSLEY: A generator pauses at yield and keeps its state.'],
    win: ['LOCKSLEY: You consumed the stream once and lost nothing. The THREAD BADGE is yours.'],
    after: ['LOCKSLEY: ASYNC ABYSS is north. The long loop waits.']
  };

  D.trainers.await = {
    name: 'AWAIT', sprite: 'prof', topic: 'concurrency', leader: true, needs: 16,
    team: [{ sp: 'megalist', lv: 58 }, { sp: 'truthwyrm', lv: 59 }, { sp: 'keylord', lv: 60 }],
    intro: ['AWAIT: An async function returns a coroutine.',
            'AWAIT: await pauses it until the work is ready.',
            'AWAIT: One thread can hold a thousand waits.'],
    win: ['AWAIT: You gathered them all without blocking. The ASYNC BADGE is yours.'],
    after: ['AWAIT: The Source is north. Seventeen badges open the last path.']
  };

  /* ---------------- badges ---------------- */

  var BADGES = D.BADGES = D.BADGES || {};

  BADGES.bitford = { flag: 'badge1', name: 'BIT BADGE', sprite: 'int', color: 'INT' };
  BADGES.boole = { flag: 'badge2', name: 'TRUTH BADGE', sprite: 'bool', color: 'BOOL' };
  BADGES.quotia = { flag: 'badge3', name: 'WORD BADGE', sprite: 'str', color: 'STR' };
  BADGES.brackett = { flag: 'badge4', name: 'STACK BADGE', sprite: 'list', color: 'LIST' };
  BADGES.dictus = { flag: 'badge5', name: 'KEY BADGE', sprite: 'dict', color: 'DICT' };
  BADGES.slicer = { flag: 'badge6', name: 'SLICE BADGE', sprite: 'str', color: 'STR' };
  BADGES.looper = { flag: 'badge7', name: 'LOOP BADGE', sprite: 'list', color: 'LIST' };
  BADGES.vector = { flag: 'badge8', name: 'CORE BADGE', sprite: 'int', color: 'INT' };
  BADGES.defn = { flag: 'badge9', name: 'FUNC BADGE', sprite: 'int', color: 'INT' };
  BADGES.classia = { flag: 'badge10', name: 'CLASS BADGE', sprite: 'dict', color: 'DICT' };
  BADGES.magic = { flag: 'badge11', name: 'PROTOCOL BADGE', sprite: 'str', color: 'STR' };
  BADGES.typha = { flag: 'badge12', name: 'TYPE BADGE', sprite: 'int', color: 'INT' };
  BADGES.keeperio = { flag: 'badge13', name: 'FILE BADGE', sprite: 'list', color: 'LIST' };
  BADGES.regxa = { flag: 'badge14', name: 'REGEX BADGE', sprite: 'bool', color: 'BOOL' };
  BADGES.query = { flag: 'badge15', name: 'QUERY BADGE', sprite: 'dict', color: 'DICT' };
  BADGES.locksley = { flag: 'badge16', name: 'THREAD BADGE', sprite: 'bool', color: 'BOOL' };
  BADGES.await = { flag: 'badge17', name: 'ASYNC BADGE', sprite: 'prof', color: 'LIST' };

  /* ---------------- gym objectives ---------------- */

  D.GYM_OBJECTIVES.defn = {
    topic: 'func',
    goal: 'Write a function with a default argument and return a value.',
    example: 'def heal(hp, by=5): return hp + by'
  };
  D.GYM_OBJECTIVES.classia = {
    topic: 'class',
    goal: 'Define a class, make an instance, and read an attribute.',
    example: 'class Mon: pass'
  };
  D.GYM_OBJECTIVES.magic = {
    topic: 'oop',
    goal: 'Extend a class and override one method.',
    example: 'class Fire(Mon):\n    def speak(self): return "fire"'
  };
  D.GYM_OBJECTIVES.typha = {
    topic: 'typing',
    goal: 'Label parameters and return values with type hints.',
    example: 'def total(xs: list[int]) -> int: return sum(xs)'
  };
  D.GYM_OBJECTIVES.keeperio = {
    topic: 'file',
    goal: 'Open, write, and read a file with with.',
    example: 'with open("log.txt", "w") as f: f.write("hi")'
  };
  D.GYM_OBJECTIVES.regxa = {
    topic: 'data',
    goal: 'Find every match for a regular expression.',
    example: 'import re; re.findall(r"\\d+", "a1 b22")'
  };
  D.GYM_OBJECTIVES.query = {
    topic: 'error',
    goal: 'Open an in-memory SQLite database.',
    example: 'import sqlite3; conn = sqlite3.connect(":memory:")'
  };
  D.GYM_OBJECTIVES.locksley = {
    topic: 'iter',
    goal: 'Write a generator with yield and consume it once.',
    example: 'def count(n): yield from range(n)'
  };
  D.GYM_OBJECTIVES.await = {
    topic: 'concurrency',
    goal: 'Run several coroutines together with asyncio.gather.',
    example: 'async def main(): await asyncio.gather(a(), b())'
  };

  /* ---------------- region scripts ---------------- */

  S.region_fen = async function () {
    await PM.say(['KEEPER: The fen is built from functions.',
                  'KEEPER: Each one takes an input and returns a value.',
                  'KEEPER: def names the work. return sends the answer back.']);
  };

  S.region_classcliffs = async function () {
    await PM.say(['WARDEN: Every cliff is a class.',
                  'WARDEN: The blueprint is shared. Each instance keeps its own state.',
                  'WARDEN: __init__ runs when a new object is made.']);
  };

  S.region_protocolpeak = async function () {
    await PM.say(['WARDEN: Many shapes climb this peak.',
                  'WARDEN: Inherit to say is-a. Compose to say has-a.',
                  'WARDEN: A protocol asks only for the methods it needs.']);
  };

  S.region_typetower = async function () {
    await PM.say(['KEEPER: Each floor of the tower is labelled with a type.',
                  'KEEPER: A hint says what you intend. Python does not enforce it.',
                  'KEEPER: mypy reads the labels before the program runs.']);
  };

  S.region_fileforest = async function () {
    await PM.say(['FORESTER: Every tree keeps a file.',
                  'FORESTER: Use with to close it, even when an error escapes.',
                  'FORESTER: Encoding utf-8 keeps the text portable.']);
  };

  S.region_regexreef = async function () {
    await PM.say(['DIVER: The reef is a pattern in the water.',
                  'DIVER: A raw string keeps every backslash intact.',
                  'DIVER: re.findall returns each match in order.']);
  };

  S.region_queryquarry = async function () {
    await PM.say(['BOSS: Every question in the quarry is a query.',
                  'BOSS: A ? parameter keeps values out of the SQL text.',
                  'BOSS: Catch the narrow error. Let the rest be seen.']);
  };

  S.region_threadtown = async function () {
    await PM.say(['CRIER: Many hands work this town.',
                  'CRIER: An iterator gives one item at a time.',
                  'CRIER: A generator pauses at yield and keeps its state.']);
  };

  S.region_asyncabyss = async function () {
    await PM.say(['WARDEN: The long loop waits at the bottom.',
                  'WARDEN: async def returns a coroutine. await pauses it.',
                  'WARDEN: asyncio.gather runs many of them on one thread.']);
  };

  S.underlayer_gate = async function () {
    if (!PM.flag('beat_null')) {
      await PM.say(['A crack runs under the tower.',
                    'It is sealed until Null falls.']);
      return;
    }
    await PM.fadeOut();
    PM.warp('fen', 9, 1, 'down');
    await PM.fadeIn();
  };

  PM.regions = ['fen', 'classcliffs', 'protocolpeak', 'typetower', 'fileforest',
                'regexreef', 'queryquarry', 'threadtown', 'asyncabyss'];
})();
