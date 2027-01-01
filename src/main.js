/* Pythomon — main: boot, title, intro, scenes, saves, ending */
(function () {
  'use strict';

  var scene = 'title';
  var title = { started: false, busy: false, t: 0 };
  var tierState = { idx: 0 };
  var nameState = null;
  var endingState = null;
  var pauseOpen = false;
  var progressOpen = false;
  var progressPage = 0;
  var teacherOpen = false;
  var teacherPage = 0;
  var hotseatPending = false;
  var challenge = null;
  var flash = 0;
  var wasBattle = false;
  var introT = 0;

  var TIERS = [
    { key: 'novice', label: 'NOVICE', desc: 'New to Python. Every answer is explained in plain words.' },
    { key: 'apprentice', label: 'APPRENTICE', desc: 'You know variables and loops. You will write small functions.' },
    { key: 'adept', label: 'ADEPT', desc: 'You are comfortable with Python. Edge cases are included.' }
  ];

  var LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat(['DEL', 'END']);

  /* ---------------- boot ---------------- */
  PM.say = function (text) { return PM.ui.say(text); };
  PM.fadeOut = function () { return PM.world.fadeOut(); };
  PM.fadeIn = function () { return PM.world.fadeIn(); };
  PM.warp = function (map, x, y, dir) { PM.world.warpTo(map, x, y, dir); };
  PM.flag = function (k) { return !!(PM.state && PM.state.flags && PM.state.flags[k]); };
  PM.healParty = function () {
    if (!PM.state) return;
    PM.state.party.forEach(function (m) {
      m.hp = PM.monStats(m).maxHp;
    });
    // A heal must reach the save, or a reload takes it back.
    if (PM.autosave) PM.autosave();
  };
  PM.give = function (kind, n) {
    if (!PM.state) return;
    n = n || 1;
    if (kind === 'potion') PM.state.potions += n;
    else if (kind === 'capsule') PM.state.capsules += n;
    // Scripts set their "already given" flag before awarding, and the flag
    // saves immediately: the items have to be saved here or they are lost.
    if (PM.autosave) PM.autosave();
  };
  PM.setFlag = function (k, v) {
    if (!PM.state) return;
    PM.state.flags[k] = (v === undefined ? true : v);
    PM.autosave();
  };
  PM.setLastCenter = function () {
    PM.world.lastCenter = { map: 'center', x: 5, y: 6, dir: 'up' };
    PM.autosave();
  };

  function newState(name, tier) {
    return {
      name: name || 'NOVA',
      tier: tier || 'novice',
      battles: 0,
      battleSeen: [],
      battleCodes: [],
      party: [],
      potions: 2,
      capsules: 3,
      flags: {},
      hotseat: false,
      mastery: {},
      masteryMode: 'elo',
      answerLog: [],
      debriefs: [],
      codexSeen: [],
      codexDone: [],
      map: 'home',
      x: 5,
      y: 5,
      dir: 'down',
      startedAt: Date.now()
    };
  }

  function saveGame() {
    // A debug screen holds a throwaway state; never write it over a real save.
    if (PM.world && PM.world._suspendSave) return false;
    if (!PM.state) return false;
    PM.state.map = PM.world.mapId || PM.state.map;
    PM.state.x = PM.world.x;
    PM.state.y = PM.world.y;
    PM.state.dir = PM.world.dir;
    return PM.save.write({
      v: 1,
      at: Date.now(),
      state: PM.state,
      gym: PM.world.gym,
      gymReturn: PM.world.gymReturn,
      centerReturn: PM.world.centerReturn,
      lastCenter: PM.world.lastCenter
    });
  }
  PM.autosave = function () {
    if (PM.world && PM.world._suspendSave) return; // debug screens must not clobber a real save
    try { saveGame(); } catch (e) {}
  };

  var DIRS = { up: 1, down: 1, left: 1, right: 1 };

  function isNum(v) { return typeof v === 'number' && isFinite(v); }

  // A save can be old, hand-edited or truncated. Never trust a field.
  function cleanState(raw) {
    var st = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
    st.name = typeof st.name === 'string' && st.name.trim() ? st.name.trim().slice(0, 8) : 'NOVA';
    st.tier = TIERS.some(function (t) { return t.key === st.tier; }) ? st.tier : 'novice';
    st.battles = isNum(st.battles) && st.battles > 0 ? Math.floor(st.battles) : 0;
    st.battleSeen = Array.isArray(st.battleSeen)
      ? st.battleSeen.filter(function (id) { return typeof id === 'string'; }) : [];
    st.battleCodes = Array.isArray(st.battleCodes)
      ? st.battleCodes.filter(function (c) { return typeof c === 'string'; }) : [];
    st.flags = (st.flags && typeof st.flags === 'object' && !Array.isArray(st.flags)) ? st.flags : {};
    st.hotseat = !!st.hotseat;
    st.potions = isNum(st.potions) && st.potions > 0 ? Math.floor(st.potions) : 0;
    st.capsules = isNum(st.capsules) && st.capsules > 0 ? Math.floor(st.capsules) : 0;
    if (!isNum(st.startedAt)) st.startedAt = Date.now();
    if (PM.mastery && PM.mastery.sanitizeState) PM.mastery.sanitizeState(st);
    if (PM.curriculum && PM.curriculum.clean) PM.curriculum.clean(st);
    st.codexSeen = Array.isArray(st.codexSeen) ? st.codexSeen : [];
    st.codexDone = Array.isArray(st.codexDone) ? st.codexDone : [];
    st.pcSeen = (st.pcSeen && typeof st.pcSeen === 'object' && !Array.isArray(st.pcSeen)) ? st.pcSeen : {};
    var party = Array.isArray(st.party) ? st.party : [];
    st.party = [];
    party.forEach(function (m) {
      if (!m || typeof m !== 'object' || !m.sp || !PM.data.SPECIES[m.sp]) return;
      var mon = {
        sp: m.sp,
        lv: isNum(m.lv) ? PM.clamp(Math.floor(m.lv), 1, 70) : 5,
        hp: 0,
        xp: isNum(m.xp) && m.xp > 0 ? Math.floor(m.xp) : 0
      };
      var maxHp = PM.monStats(mon).maxHp;
      // A fainted party member is stored at 0 HP; keep it fainted. Only a
      // missing or non-numeric value is treated as full health.
      mon.hp = isNum(m.hp) ? PM.clamp(Math.floor(m.hp), 0, maxHp) : maxHp;
      if (st.party.length < 6) st.party.push(mon);
    });
    return st;
  }

  function walkableTile(map, x, y) {
    if (!map || !isNum(x) || !isNum(y)) return false;
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return false;
    var row = map.tiles[y];
    if (!row || x >= row.length) return false;
    return !PM.art.solid[row[x]];
  }

  // Accept a saved spot only when it is inside a real map and stands on a
  // walkable tile; otherwise search nearby and finally anywhere on the map.
  function safePlace(mapId, x, y) {
    var map = PM.data.MAPS[mapId];
    if (!map) return null;
    if (walkableTile(map, x, y)) return { map: mapId, x: Math.floor(x), y: Math.floor(y) };
    var cx = isNum(x) ? Math.floor(x) : 0, cy = isNum(y) ? Math.floor(y) : 0;
    for (var r = 1; r <= 4; r++) {
      for (var dy = -r; dy <= r; dy++) {
        for (var dx = -r; dx <= r; dx++) {
          if (walkableTile(map, cx + dx, cy + dy)) return { map: mapId, x: cx + dx, y: cy + dy };
        }
      }
    }
    for (var yy = 0; yy < map.h; yy++) {
      for (var xx = 0; xx < map.w; xx++) {
        if (walkableTile(map, xx, yy)) return { map: mapId, x: xx, y: yy };
      }
    }
    return null;
  }

  function restoreReturn(raw) {
    var p = raw && safePlace(raw.map, raw.x, raw.y);
    return p ? { map: p.map, x: p.x, y: p.y, dir: DIRS[raw.dir] ? raw.dir : 'down' } : null;
  }

  function loadGame() {
    var s = PM.save.read();
    if (!s || !s.state || typeof s.state !== 'object') return false;
    try {
      var st = cleanState(s.state);
      var spot = safePlace(st.map, st.x, st.y) || safePlace('home', 5, 5);
      if (!spot) return false;
      PM.state = st;
      // Only a real leader id can rebuild a gym; anything else would leave a
      // gym whose leader script cannot start a battle.
      var gymTrainer = s.gym && PM.data.trainers[s.gym.leader];
      PM.world.gym = gymTrainer && gymTrainer.leader ? { leader: s.gym.leader } : null;
      PM.world.gymReturn = restoreReturn(s.gymReturn);
      PM.world.centerReturn = restoreReturn(s.centerReturn);
      var last = safePlace(s.lastCenter && s.lastCenter.map, s.lastCenter && s.lastCenter.x,
                           s.lastCenter && s.lastCenter.y) || { map: 'home', x: 5, y: 6 };
      PM.world.lastCenter = {
        map: last.map, x: last.x, y: last.y,
        dir: s.lastCenter && DIRS[s.lastCenter.dir] ? s.lastCenter.dir : 'up'
      };
      PM.pendingBlackout = false;
      PM.world.blackoutPending = false;
      scene = 'world';
      PM.world.enter(spot.map, spot.x, spot.y, DIRS[st.dir] ? st.dir : 'down');
      flash = 8;
      return true;
    } catch (e) {
      console.error('could not load the save', e);
      PM.state = null;
      scene = 'title';
      return false;
    }
  }

  /* ---------------- title ---------------- */
  function drawTitle() {
    var ctx = PM.ctx;
    PM.rect(0, 0, 160, 144, '#071f1e');
    var bands = ['#071f1e', '#0a2a26', '#0d3730', '#11443a', '#165347',
                 '#1b6152', '#23705d', '#2c7d66', '#358a6f', '#3d9678'];
    for (var i = 0; i < bands.length; i++) PM.rect(0, i * 8, 160, 8, bands[i]);
    PM.rect(0, 80, 160, 64, '#123c35');

    // stars
    for (var st = 0; st < 22; st++) {
      var sx = (st * 47 + 13) % 158;
      var sy = (st * 23 + 5) % 62;
      var tw = (Math.floor(title.t / 18) + st) % 5;
      if (tw === 0) continue;
      PM.rect(sx, sy, 1, 1, tw > 2 ? '#f8f0cf' : 'rgba(248,240,207,0.35)');
    }

    // sun with halo
    ctx.globalAlpha = 0.12;
    PM.rect(118, 10, 34, 34, '#f8e68a');
    ctx.globalAlpha = 0.3;
    PM.rect(124, 14, 22, 22, '#f8e68a');
    ctx.globalAlpha = 1;
    PM.rect(129, 19, 12, 12, '#f2d24b');
    PM.rect(131, 21, 8, 8, '#f8e68a');

    // clouds
    function cloud(x, y, w) {
      ctx.fillStyle = 'rgba(232,240,210,0.22)';
      ctx.fillRect(x, y, w, 3);
      ctx.fillRect(x + 4, y - 2, w - 8, 2);
      ctx.fillRect(x + 2, y + 3, w - 4, 2);
      ctx.fillStyle = 'rgba(232,240,210,0.12)';
      ctx.fillRect(x + 3, y + 5, w - 6, 1);
    }
    cloud(10, 30, 22);
    cloud(54, 42, 18);
    cloud(92, 27, 24);

    // code rain
    for (var cr = 0; cr < 10; cr++) {
      var cx2 = 7 + cr * 16;
      var cy2 = (title.t * 0.7 + cr * 29) % 92;
      PM.text(cr % 2 ? '1' : '0', cx2, cy2, 'rgba(168,224,176,0.10)', 6);
      PM.text(cr % 3 ? '0' : '1', cx2, cy2 + 11, 'rgba(168,224,176,0.07)', 6);
    }

    // distant mountains
    ctx.fillStyle = '#154b42';
    for (var mx = 0; mx < 160; mx++) {
      var mh = 8 + Math.round(5 * Math.sin((mx + 14) / 17) + 3 * Math.sin(mx / 8));
      ctx.fillRect(mx, 60 - mh, 1, mh + 20);
    }
    ctx.fillStyle = '#103d37';
    for (var m2 = 0; m2 < 160; m2++) {
      var mh2 = 5 + Math.round(3 * Math.sin((m2 + 40) / 11));
      ctx.fillRect(m2, 66 - mh2, 1, mh2 + 18);
    }

    // town skyline
    ctx.fillStyle = '#0c302b';
    for (var b = 0; b < 160; b += 11) {
      var bh = 5 + ((b * 5) % 7);
      ctx.fillRect(b, 70 - bh, 8, bh + 10);
      ctx.fillRect(b + 2, 68 - bh, 2, 2);
      ctx.fillStyle = 'rgba(242,210,75,0.30)';
      ctx.fillRect(b + 2, 72 - bh, 1, 1);
      ctx.fillRect(b + 5, 72 - bh, 1, 1);
      ctx.fillStyle = '#0c302b';
    }

    // foreground hills and trees
    ctx.fillStyle = '#0d332e';
    ctx.fillRect(0, 82, 160, 62);
    ctx.fillStyle = '#092622';
    ctx.fillRect(0, 104, 160, 40);
    for (var tr = 0; tr < 160; tr += 9) {
      var th = 5 + ((tr * 7) % 5);
      ctx.fillStyle = '#0a2b26';
      ctx.fillRect(tr, 86 - th, 6, th + 8);
      ctx.fillRect(tr + 2, 83 - th, 2, 2);
    }

    // the title mascot
    var bob = Math.sin(title.t / 26) * 2;
    PM.art.titleSnake(ctx, 40, 38 + bob, title.t);

    // logo
    PM.textCenter('PYTHOMON', 80, 7, '#0a1611', 16);
    PM.textCenter('PYTHOMON', 79, 6, '#f8f0cf', 16);
    var subBlink = Math.floor(title.t / 24) % 2 === 0;
    PM.textCenter('SERPENTIA', 80, 26, '#0a1611', 8);
    PM.textCenter('SERPENTIA', 79, 25, subBlink ? '#f2d24b' : '#fff1a8', 8);

    if (Math.floor(title.t / 30) % 2 === 0) {
      PM.textCenter('PRESS  START', 80, 127, '#0a1611');
      PM.textCenter('PRESS  START', 79, 126, '#f8f0cf');
    }
    PM.text('v1.0', 4, 134, 'rgba(248,240,207,0.5)');
    PM.text('PYTHON', 110, 134, 'rgba(248,240,207,0.5)');
  }

  function updateTitle() {
    title.t += 1;
    if (!title.started) {
      if (PM.input.pressed('a') || PM.input.pressed('start')) {
        title.started = true;
        PM.audio.select();
        openTitleMenu();
      }
      return;
    }
    // menus are handled by the UI router
  }

  async function openTitleMenu() {
    if (title.busy) return;
    title.busy = true;
    try {
      var hasSave = PM.save.exists();
      var opts = hasSave ? ['CONTINUE', 'NEW GAME', 'HOW TO PLAY', '2P CO-OP', '2P VERSUS', 'AI SETTINGS'] : ['NEW GAME', 'HOW TO PLAY', '2P CO-OP', '2P VERSUS', 'AI SETTINGS'];
      var i = await PM.ui.choose(opts, { x: 28, y: PM.isTouch() ? 60 : 74, w: 104, h: opts.length * 13 + 8, cancelable: true, font: PM.isTouch() ? 6 : 7 });
      if (i < 0) { title.started = false; return; }
      var choice = opts[i];
      if (choice === 'CONTINUE') {
        if (!loadGame()) {
          await PM.say(['The save file could not be read.']);
          title.started = false;
        }
      } else if (choice === 'NEW GAME') {
        scene = 'tier';
        tierState.idx = 0;
        PM.audio.select();
      } else if (choice === '2P CO-OP') {
        hotseatPending = true;
        scene = 'tier';
        tierState.idx = 0;
        PM.audio.select();
      } else if (choice === '2P VERSUS') {
        PM.startVersus();
        return;
      } else if (choice === 'AI SETTINGS') {
        await PM.aiSettings.open();
        title.started = false;
        return;
      } else {
        var help = PM.isTouch() ? [
          'MOVE: THE D-PAD.',
          'A: OK.  B: BACK.',
          'START: MENU.',
          'SOUND: TAP IT.',
          'BATTLE MOVES ASK PYTHON QUESTIONS.',
          'A RIGHT ANSWER LANDS THE MOVE.',
          'A WRONG ANSWER SHOWS WHY.',
          'CHOOSE: UP/DOWN, THEN A.',
          'FILL: TYPE. A OK.',
          'TYPE CODE. A RUNS.',
          'B LEAVES A QUESTION.',
          'LEAVING DOES NOT COST YOUR TURN.',
          'READ THE WHY AFTER EVERY ANSWER.'
        ] : [
          'MOVE: ARROWS OR WASD.',
          'A: Z OR ENTER.  B: X OR ESC.',
          'MENU: TAB.  SOUND: M.',
          'BATTLE MOVES ASK PYTHON QUESTIONS.',
          'A RIGHT ANSWER LANDS THE MOVE.',
          'A WRONG ANSWER SHOWS WHY.',
          'CHOOSE: UP/DOWN, THEN ENTER.',
          'FILL: TYPE THE BLANK, ENTER SENDS.',
          'CODE: EDIT, THEN CTRL+ENTER RUNS.',
          'ESC LEAVES A QUESTION.',
          'LEAVING DOES NOT COST YOUR TURN.',
          'READ THE WHY AFTER EVERY ANSWER.'
        ];
        await PM.say(help);
        title.started = false;
      }
    } finally {
      // A throw (for example a malformed save) must not wedge the title menu.
      title.busy = false;
    }
  }

  /* ---------------- tier ---------------- */
  var TIER_DESC = {
    novice: 'New to Python. Answers explained.',
    apprentice: 'You know loops. Small functions.',
    adept: 'Comfortable with Python. Edge cases.'
  };

  function drawTier() {
    PM.rect(0, 0, 160, 144, '#0b2a26');
    // soft code wallpaper
    for (var i = 0; i < 26; i++) {
      var ch = i % 3 === 0 ? '1' : i % 3 === 1 ? '0' : ':';
      PM.text(ch, (i * 37) % 152, (i * 53) % 136, 'rgba(92,196,106,0.10)');
    }
    PM.ui.frame(6, 4, 148, 136);
    PM.textCenter('CHOOSE A LEVEL', 80, 12, PM.C.ink);
    PM.text('This sets the', 18, 28, PM.C.grey);
    PM.text('question level.', 18, 38, PM.C.grey);

    TIERS.forEach(function (t, i) {
      var y = 52 + i * 18;
      var sel = i === tierState.idx;
      if (sel) {
        PM.rect(14, y - 4, 132, 16, '#e8dcc0');
        PM.rect(14, y - 4, 132, 1, PM.C.outline);
        PM.rect(14, y + 11, 132, 1, PM.C.outline);
        PM.triangle(18, y - 1, PM.C.ink);
      }
      PM.text(t.label, 28, y, sel ? PM.C.ink : PM.C.grey);
    });

    var d = TIER_DESC[TIERS[tierState.idx].key];
    PM.rect(14, 104, 132, 22, '#101820');
    var lines = PM.wrap(d, 16);
    for (var j = 0; j < Math.min(2, lines.length); j++) {
      PM.text(lines[j], 17, 109 + j * 9, '#a8e0b0');
    }
    PM.rect(7, 129, 146, 10, '#0b2a26');
    PM.textCenter('A: PICK   B: BACK', 80, 130, PM.C.grey);
  }

  function updateTier() {
    if (PM.input.pressed('up')) { tierState.idx = (tierState.idx + 2) % 3; PM.audio.blip(); }
    if (PM.input.pressed('down')) { tierState.idx = (tierState.idx + 1) % 3; PM.audio.blip(); }
    if (PM.input.pressed('b')) { scene = 'title'; title.started = false; PM.audio.back(); return; }
    if (PM.input.pressed('a')) {
      PM.audio.select();
      nameState = { name: '', idx: 0, hint: '', t: 0 };
      scene = 'name';
    }
  }

  /* ---------------- name ---------------- */
  var NAME_COLS = 6;
  var NAME_CW = 24;
  var NAME_CH = 13;
  var NAME_X = 8;
  var NAME_Y = 53;

  function drawName() {
    PM.rect(0, 0, 160, 144, '#0b2a26');
    PM.ui.frame(4, 4, 152, 136);
    PM.textCenter('YOUR NAME', 80, 10, PM.C.ink);
    PM.textCenter(TIERS[tierState.idx].label, 80, 21, PM.C.grey);

    PM.rect(20, 31, 120, 20, '#ffffff');
    PM.rect(20, 31, 120, 1, PM.C.outline);
    PM.rect(20, 50, 120, 1, PM.C.outline);
    var shown = nameState.name || '';
    PM.text(shown + (Math.floor(nameState.t / 20) % 2 === 0 ? '_' : ''), 26, 37, PM.C.ink);
    if (nameState.hint) PM.textCenter(nameState.hint, 80, 54, '#b03030');

    LETTERS.forEach(function (ch, i) {
      var cx = i % NAME_COLS, cy = Math.floor(i / NAME_COLS);
      var x = NAME_X + cx * NAME_CW, y = NAME_Y + cy * NAME_CH;
      var sel = i === nameState.idx;
      if (sel) {
        PM.rect(x, y, NAME_CW - 2, NAME_CH - 2, '#101820');
        PM.textCenter(ch, x + (NAME_CW - 2) / 2, y + 2, '#f8f0cf', ch.length > 1 ? 6 : 8);
      } else {
        PM.textCenter(ch, x + (NAME_CW - 2) / 2, y + 2, PM.C.ink, ch.length > 1 ? 6 : 8);
      }
    });

    PM.rect(6, 121, 148, 18, '#101820');
    PM.textCenter(PM.isTouch() ? 'MOVE: D-PAD' : 'MOVE: ARROWS', 80, 123, '#a8e0b0');
    PM.textCenter('A: ADD   B: DEL', 80, 132, '#a8e0b0');
  }

  function nameMove(dx, dy) {
    var idx = nameState.idx;
    var n = LETTERS.length;
    if (dx) {
      var row = Math.floor(idx / NAME_COLS);
      var start = row * NAME_COLS;
      var len = Math.min(NAME_COLS, n - start);
      var col = (idx - start + dx + len) % len;
      nameState.idx = start + col;
    } else {
      var col2 = idx % NAME_COLS;
      var list = [];
      for (var i = col2; i < n; i += NAME_COLS) list.push(i);
      var pos = list.indexOf(idx);
      pos = (pos + (dy > 0 ? 1 : -1) + list.length) % list.length;
      nameState.idx = list[pos];
    }
    PM.audio.blip();
  }

  function updateName() {
    nameState.t += 1;
    if (nameState.hint) {
      nameState.hintT = (nameState.hintT || 0) + 1;
      if (nameState.hintT > 70) { nameState.hint = ''; nameState.hintT = 0; }
    }
    if (PM.input.pressed('left')) nameMove(-1, 0);
    if (PM.input.pressed('right')) nameMove(1, 0);
    if (PM.input.pressed('up')) nameMove(0, -1);
    if (PM.input.pressed('down')) nameMove(0, 1);
    if (PM.input.pressed('b')) {
      nameState.name = nameState.name.slice(0, -1);
      PM.audio.back();
      return;
    }
    if (PM.input.pressed('start')) {
      confirmName();
      return;
    }
    if (!PM.input.pressed('a')) return;

    var ch = LETTERS[nameState.idx];
    if (ch === 'DEL') {
      nameState.name = nameState.name.slice(0, -1);
      PM.audio.back();
    } else if (ch === 'END') {
      confirmName();
    } else if (ch && nameState.name.length < 8) {
      nameState.name += ch;
      PM.audio.select();
    }
  }

  function confirmName() {
    if (!nameState.name.length) {
      nameState.hint = 'TYPE A NAME FIRST';
      nameState.hintT = 0;
      PM.audio.back();
      return;
    }
    PM.audio.select();
    startIntro(nameState.name, TIERS[tierState.idx].key);
  }

  /* ---------------- intro ---------------- */
  async function startIntro(name, tier) {
    PM.state = newState(name, tier);
    PM.state.hotseat = !!hotseatPending;
    hotseatPending = false;
    PM.world.gym = null;
    PM.world.gymReturn = null;
    PM.world.centerReturn = null;
    PM.world.lastCenter = { map: 'home', x: 5, y: 6, dir: 'up' };
    PM.pendingBlackout = false;
    scene = 'intro';
    introT = 0;

    await PM.say([
      'ADA: Hello, ' + name + '.',
      'ADA: I am Professor Ada.',
      'ADA: This is Serpentia, a region built from code.',
      'ADA: People and pythomon live here together.',
      'ADA: A pythomon is a small program with a type.',
      'ADA: INT counts. STR speaks. LIST keeps order.',
      'ADA: DICT remembers. BOOL decides.',
      'ADA: Team Traceback is stealing the Source Shards.',
      'ADA: I need a trainer who can read code as well as battle.',
      'ADA: Your first pythomon is in the lab. Go and choose.',
      'ADA: Your house is safe. Your mother is waiting.'
    ]);

    PM.world.enter('home', 5, 5, 'down');
    scene = 'world';
    flash = 10;
    saveGame();
  }

  function drawIntro() {
    introT += 1;
    // lab wall
    PM.rect(0, 0, 160, 144, '#d8c7a4');
    PM.rect(0, 0, 160, 74, '#c9d3b8');
    for (var y = 0; y < 74; y += 8) PM.rect(0, y, 160, 1, '#b7c2a6');
    PM.rect(0, 72, 160, 3, '#8f9c82');
    PM.rect(0, 72, 160, 1, '#aeb99c');
    PM.rect(0, 75, 160, 69, '#d8b982');
    for (var yf = 75; yf < 144; yf += 9) PM.rect(0, yf, 160, 1, '#c9a970');
    for (var x = 0; x < 160; x += 24) PM.rect(x, 75, 1, 69, '#cfae7b');
    // pendant lamps
    PM.rect(28, 0, 1, 10, '#6b4a2f');
    PM.rect(24, 10, 9, 4, '#8a5c34');
    PM.rect(26, 14, 5, 2, '#f2d24b');
    PM.rect(126, 0, 1, 7, '#6b4a2f');
    PM.rect(122, 7, 9, 4, '#8a5c34');
    PM.rect(124, 11, 5, 2, '#f2d24b');
    // shelves
    PM.rect(8, 14, 44, 4, '#8a5c34');
    PM.rect(8, 30, 44, 4, '#8a5c34');
    ['#e05545', '#4a9fd8', '#5cc46a'].forEach(function (c, i) {
      PM.rect(12 + i * 12, 18, 6, 10, c);
      PM.rect(12 + i * 12, 34, 6, 10, c);
    });
    PM.rect(104, 16, 48, 3, '#8a5c34');
    PM.rect(104, 32, 48, 3, '#8a5c34');
    ['#d8a63b', '#9b6cd8', '#5cc46a'].forEach(function (c, i) {
      PM.rect(108 + i * 14, 20, 8, 10, c);
      PM.rect(108 + i * 14, 36, 8, 10, c);
    });

    // professor, scaled up
    var bob = Math.sin(introT / 30) * 1;
    PM.ctx.save();
    PM.ctx.translate(64, 32 + bob);
    PM.ctx.scale(2, 2);
    PM.art.person(PM.ctx, 'prof', 0, 16, 'down', 0);
    PM.ctx.restore();

    // table and capsules
    PM.rect(26, 104, 108, 3, 'rgba(80,54,32,0.20)');
    PM.rect(24, 96, 112, 4, '#8a5c34');
    PM.rect(30, 100, 4, 8, '#6b4a2f');
    PM.rect(126, 100, 4, 8, '#6b4a2f');
    PM.art.capsule(PM.ctx, 108, 88);
    PM.art.capsule(PM.ctx, 122, 88);
    PM.art.capsule(PM.ctx, 136, 88);

    // floating code
    for (var i = 0; i < 12; i++) {
      var glyph = i % 2 ? '0' : '1';
      var fx = (i * 47 + introT) % 160;
      var fy = 8 + (i * 29 + Math.floor(introT / 3)) % 84;
      PM.text(glyph, fx, fy, 'rgba(40,56,48,0.16)');
    }
  }

  /* ---------------- world / pause ---------------- */
  async function openPause() {
    if (pauseOpen || PM.world.running || PM.world.busy) return;
    pauseOpen = true;
    var opts = ['PYTHON', 'SKILLS', 'TEACH', 'PARTY', 'BAG', 'SAVE', 'EXPORT', 'AI KEY', 'CODEX', 'EXIT'];
    var i = await PM.ui.choose(opts, { x: 92, y: 8, w: 64, h: 134, cancelable: true, font: PM.isTouch() ? 6 : 7 });
    if (i < 0) { pauseOpen = false; return; }
    pauseOpen = false;
    var choice = opts[i];

    if (choice === 'PYTHON') {
      var topic = PM.challenges.next(PM.state);
      var ch = PM.challenges.get(topic, PM.state.tier, null, null);
      var ok = await PM.pc.open(ch);
      if (ok) {
        PM.give(PM.chance(0.5) ? 'capsule' : 'potion', 1);
        PM.audio.win();
        PM.toast('REWARD +1');
        PM.autosave();
      }
    } else if (choice === 'SKILLS') {
      progressPage = 0;
      progressOpen = true;
      return;
    } else if (choice === 'TEACH') {
      teacherPage = 0;
      teacherOpen = true;
      return;
    } else if (choice === 'PARTY') {
      if (!PM.state.party.length) {
        await PM.say(['You have no pythomon yet.', 'ADA has three waiting in the lab.']);
      } else {
        var lines = PM.state.party.map(function (m) {
          var st = PM.monStats(m);
          return PM.data.SPECIES[m.sp].name + ' Lv' + m.lv + '  HP ' + m.hp + '/' + st.maxHp;
        });
        await PM.say(lines);
      }
    } else if (choice === 'BAG') {
      await PM.say(['CAPSULES: ' + PM.state.capsules, 'POTIONS: ' + PM.state.potions]);
    } else if (choice === 'SAVE') {
      if (saveGame()) { PM.audio.select(); PM.toast('GAME SAVED'); }
      else PM.toast(PM.world._suspendSave ? 'SAVE OFF IN DEBUG' : 'SAVE FAILED');
    } else if (choice === 'EXPORT') {
      openResearchDialog();
      return;
    } else if (choice === 'AI KEY') {
      await PM.aiSettings.open();
      return;
    } else if (choice === 'CODEX') {
      var codexResult = await PM.codex.open();
      if (codexResult && codexResult.practise) await PM.codex.practise(codexResult.practise);
      if (codexResult && codexResult.drill) await PM.codex.drill(codexResult.drill);
      return;
    } else if (choice === 'EXIT') {
      var yes = await PM.ui.ask('Return to the title screen?');
      if (yes) {
        // Do not throw the session away when the write failed. A debug screen
        // has nothing worth writing, so it may leave without saving.
        if (!PM.world._suspendSave && !saveGame()) { PM.toast('SAVE FAILED'); return; }
        scene = 'title';
        title.started = false;
        title.busy = false;
      }
    }
  }

  function openResearchDialog() {
    if (!PM.researchUI) {
      PM.toast('RESEARCH LOG UNAVAILABLE');
      return Promise.resolve();
    }
    return PM.researchUI.open();
  }

  function closeResearchSession(at) {
    if (!PM.research || typeof PM.research.endSession !== 'function') return;
    try { PM.research.endSession(at); } catch (e) {}
  }

  function bindResearchLifecycle() {
    if (!PM.research || typeof PM.research.init !== 'function') return;
    if (PM.research.__lifecycleBound) return;
    PM.research.__lifecycleBound = true;
    document.addEventListener('visibilitychange', function () {
      var at = Date.now();
      try {
        if (document.visibilityState === 'hidden') PM.research.pause('hidden', at);
        else if (document.visibilityState === 'visible') PM.research.resume('hidden', at);
      } catch (e) {}
    });
    window.addEventListener('pagehide', function () {
      var at = Date.now();
      if (PM.pc && PM.pc.rebaseResearch) PM.pc.rebaseResearch(true);
      if (PM.debrief && PM.debrief.rebaseResearch) PM.debrief.rebaseResearch(true);
      try { PM.research.pause('hidden', at); } catch (e) {}
      closeResearchSession(at);
    });
    window.addEventListener('pageshow', function (event) {
      if (!event.persisted) return;
      try { PM.research.startSession(Date.now()); } catch (e) {}
      if (PM.pc && PM.pc.rebaseResearch) PM.pc.rebaseResearch(false);
      if (PM.debrief && PM.debrief.rebaseResearch) PM.debrief.rebaseResearch(false);
      if (PM.researchUI && PM.researchUI.active) {
        try { PM.research.pause('research-dialog', Date.now()); } catch (e) {}
      }
    });
  }

  var TOPIC_LABELS = {
    int: 'INT', bool: 'BOOL', str: 'STR', list: 'LIST', dict: 'DICT', class: 'CLASS',
    basics: 'BASIC', control: 'LOOP', func: 'FUNC', module: 'MOD', oop: 'OOP',
    typing: 'TYPE', file: 'FILE', data: 'DATA', error: 'EXC', iter: 'ITER',
    concurrency: 'ASYNC'
  };

  function topicLabel(topic) {
    return TOPIC_LABELS[topic] || String(topic).toUpperCase().slice(0, 6);
  }

  function drawProgressCard() {
    PM.ui.frame(4, 6, 152, 132);
    PM.textCenter('PROGRESS', 80, 12, PM.C.ink, 8);
    PM.text('P' + (progressPage + 1) + '/3', 128, 12, PM.C.grey, 6);
    var mode = PM.mastery ? PM.mastery.mode() : 'elo';
    var target = PM.curriculum ? Math.round(PM.curriculum.targetRate() * 100) : 78;
    PM.textCenter('ADAPTIVE ON · ' + mode.toUpperCase() + ' ' + target + '%', 80, 23, PM.C.green, 6);
    var rows = PM.mastery ? PM.mastery.summary() : [];
    var pageRows = rows.slice(progressPage * 8, progressPage * 8 + 8);
    pageRows.forEach(function (r, i) {
      var y = 40 + i * 10;
      PM.text(topicLabel(r.topic), 10, y, PM.C.ink, 7);
      var score = mode === 'bkt'
        ? Math.round((r.bkt || 0) * 100)
        : Math.round(((r.rating - 800) / 800) * 100);
      score = Math.max(0, Math.min(100, score));
      PM.text(String(score), 58, y, PM.C.grey, 7);
      PM.rect(76, y + 2, 24, 5, PM.C.paperShade);
      PM.rect(76, y + 2, Math.round((24 * score) / 100), 5, PM.C.green);
      PM.text(r.answered ? String(Math.round(r.accuracy * 100)) : '--', 106, y, PM.C.grey, 7);
    });
    PM.text('L/R PAGE   A/B BACK', 10, 118, PM.C.ink, 6);
    PM.text('START MODE', 10, 124, PM.C.ink, 6);
  }

  function drawTeacherCard() {
    PM.ui.frame(4, 6, 152, 132);
    PM.textCenter('TEACHER', 80, 12, PM.C.ink, 8);
    PM.text('P' + (teacherPage + 1) + '/3', 128, 12, PM.C.grey, 6);
    var rows = PM.mastery ? PM.mastery.summary() : [];
    var total = 0, correct = 0;
    rows.forEach(function (r) { total += r.answered; correct += r.correct; });
    var badges = 0;
    for (var b = 1; b <= 17; b++) if (PM.flag('badge' + b)) badges += 1;
    var codex = PM.curriculum ? PM.curriculum.stats() : { done: 0, total: 54 };
    PM.text((PM.state.name || 'NOVA') + ' · ' + PM.state.tier.toUpperCase(), 10, 24, PM.C.green, 6);
    PM.text('BADGES ' + badges + '/17   WINS ' + (PM.state.battles || 0), 10, 34, PM.C.grey, 6);
    PM.text('ANSWERED ' + total + '   ACC ' + (total ? Math.round((correct / total) * 100) + '%' : '--'), 10, 44, PM.C.grey, 6);
    PM.text('CODEX ' + codex.done + '/' + codex.total, 10, 54, PM.C.grey, 6);
    PM.text((PM.mastery ? PM.mastery.mode().toUpperCase() : 'ELO') + ' · ADAPT', 86, 54, PM.C.grey, 6);
    var pageRows = rows.slice(teacherPage * 6, teacherPage * 6 + 6);
    pageRows.forEach(function (r, i) {
      var y = 62 + i * 9;
      PM.text(topicLabel(r.topic), 10, y, PM.C.ink, 6);
      PM.text(String(r.answered), 80, y, PM.C.grey, 6);
      PM.text(r.answered ? String(Math.round(r.accuracy * 100)) : '--', 116, y, PM.C.grey, 6);
    });
    PM.text('L/R PAGE   A/B BACK', 10, 120, PM.C.ink, 6);
    PM.text('START EXPORT', 10, 126, PM.C.ink, 6);
  }

  function drawPauseCard() {
    if (!pauseOpen) return;
    PM.ui.frame(4, 44, 84, 92);
    PM.text(PM.state.name, 10, 50, PM.C.ink);
    PM.text('TIER ' + PM.state.tier.toUpperCase().slice(0, 3), 10, 60, PM.C.grey);
    if (PM.world.mapId === 'gym' && PM.world.gym && PM.data.GYM_OBJECTIVES) {
      var goal = PM.data.GYM_OBJECTIVES[PM.world.gym.leader];
      if (goal) PM.text('GOAL ' + goal.topic.toUpperCase(), 10, 68, PM.C.green, 6);
    }
    // A visible sign that question selection is adapting to the player.
    var target = PM.curriculum ? Math.round(PM.curriculum.targetRate() * 100) : 78;
    PM.rect(10, 77, 4, 4, PM.C.green);
    PM.text('ADAPT ' + target, 16, 76, PM.C.green, 6);
    PM.text('BADGES', 10, 82, PM.C.grey);
    var badgeColors = ['#e0603f', '#5cc46a', '#4a9fd8', '#d8a63b', '#9b6cd8'];
    var flags = [];
    for (var bi = 1; bi <= 17; bi++) flags.push(['badge' + bi, badgeColors[(bi - 1) % badgeColors.length]]);
    flags.forEach(function (b, i) {
      var x = 10 + (i % 6) * 10, y = 89 + Math.floor(i / 6) * 8;
      if (PM.flag(b[0])) {
        PM.rect(x, y, 6, 6, b[1]);
        PM.rect(x, y, 6, 1, PM.C.outline);
        PM.rect(x, y + 5, 6, 1, PM.C.outline);
      } else {
        PM.rect(x, y, 6, 6, '#c9c9b8');
      }
    });
    PM.text('TEAM ' + PM.state.party.length + '/6', 10, 112, PM.C.grey);
    PM.text('CAP ' + PM.state.capsules + '  POT ' + PM.state.potions, 10, 121, PM.C.grey, 6);
  }

  /* ---------------- ending ---------------- */
  function drawEnding() {
    var ctx = PM.ctx;
    PM.rect(0, 0, 160, 144, '#1b1a3a');
    var sky = ['#1b1a3a', '#29254d', '#3d2f5c', '#6b4568', '#b05a58', '#e08a55', '#f2b45e'];
    for (var i = 0; i < sky.length; i++) PM.rect(0, i * 10, 160, 10, sky[i]);
    ctx.fillStyle = '#f8d97a';
    ctx.fillRect(104, 50, 14, 14);
    ctx.fillStyle = '#f8eba8';
    ctx.fillRect(107, 53, 8, 8);
    PM.rect(0, 70, 160, 74, '#2b2f55');
    for (var w = 0; w < 9; w++) {
      PM.rect(0, 72 + w * 8, 160, 1, w % 2 ? '#3a4068' : '#4a4d78');
    }
    PM.rect(0, 70, 160, 3, '#c06a58');
    // stillness
    var bob = Math.sin(Date.now() / 700) * 1;
    PM.art.drawBeast(ctx, PM.data.SPECIES.ouroboros, 52, 34 + bob, { scale: 1 });
    // hero and professor on the shore
    PM.art.person(ctx, 'hero', 26, 74, 'up', 0);
    PM.art.person(ctx, 'prof', 44, 74, 'up', 0);

    if (endingState && endingState.credits) {
      PM.ui.frame(8, 18, 144, 104);
      PM.textCenter('THE LOOP CLOSES', 80, 26, PM.C.ink);
      PM.textCenter('PYTHOMON', 80, 42, '#b03030');
      PM.textCenter('SERPENTIA', 80, 53, PM.C.grey);
      PM.textCenter('A game about Python', 80, 68, PM.C.ink, 6);
      PM.textCenter('and the loops', 80, 78, PM.C.ink, 6);
      PM.textCenter('we choose.', 80, 88, PM.C.ink, 6);
      PM.textCenter('THE END', 80, 98, '#b03030');
      if (Math.floor(Date.now() / 500) % 2 === 0) {
        PM.textCenter('PRESS A', 80, 110, PM.C.grey, 6);
      }
    }
  }

  function updateEnding() {
    if (endingState && endingState.credits && PM.input.pressed('a')) {
      scene = 'title';
      title.started = false;
      title.busy = false;
      endingState = null;
      PM.audio.select();
    }
  }

  PM.progressActive = function () { return progressOpen; };
  PM.teacherActive = function () { return teacherOpen; };
  PM.returnToTitle = function () {
    challenge = null;
    progressOpen = false;
    teacherOpen = false;
    if (PM.codex && PM.codex.active) PM.codex.close();
    if (PM.net) PM.net.close();
    if (PM.netbattle) PM.netbattle.close();
    scene = 'title';
    title.started = false;
    title.busy = false;
  };
  PM.startVersus = function () {
    PM.world._suspendSave = true;
    PM.state = newState('VERSUS', 'apprentice');
    PM.state.party = [PM.makeMon('intiger', 10)];
    scene = 'versus';
    PM.versus.start();
  };
  PM.challengeInfo = function () {
    return challenge ? {
      topic: challenge.topic, tier: challenge.tier, total: challenge.total,
      index: challenge.index, correct: challenge.correct, done: challenge.done,
      seed: challenge.seed, players: challenge.players,
      scores: challenge.scores.slice(), turn: challenge.turn
    } : null;
  };

  /* ---------------- seeded challenge ---------------- */
  function challengeConfig(q) {
    var topic = q.get('topic') || 'int';
    if (!PM.challenges[topic] || topic === 'byId') topic = 'int';
    var tier = q.get('tier') || 'novice';
    if (!PM.challenges[topic] || !PM.challenges[topic][tier]) tier = 'novice';
    var kind = q.get('kind') || '';
    if (['mc', 'fill', 'code'].indexOf(kind) < 0) kind = '';
    var count = parseInt(q.get('n') || '5', 10);
    if (!isFinite(count)) count = 5;
    count = Math.max(1, Math.min(10, count));
    var seed = parseInt(q.get('seed') || '1', 10);
    seed = (seed >>> 0) || 1;
    var players = q.get('players') === '2' ? 2 : 1;
    return { topic: topic, tier: tier, kind: kind, count: count, seed: seed, players: players };
  }

  function startChallenge(config, room) {
    var topic = config.topic;
    var tier = config.tier;
    var kind = config.kind;
    var count = config.count;
    var seed = config.seed;
    var players = config.players || 1;

    PM.world._suspendSave = true;
    PM.rng.seed(seed);
    PM.state = newState('GUEST', tier);
    PM.state.party = [PM.makeMon('zeroling', 8)];
    var used = [];
    var questions = [];
    for (var i = 0; i < count; i++) {
      var next = PM.challenges.get(topic, tier, kind || null, used);
      if (!next) break;
      used.push(next.id);
      questions.push(next);
    }
    challenge = {
      topic: topic, tier: tier, kind: kind || 'any', seed: seed,
      total: questions.length, index: 0, correct: 0, wrong: 0,
      players: players, scores: [0, 0], turn: 0,
      room: !!room, published: false,
      questions: questions, busy: false, done: questions.length === 0,
      startedAt: Date.now(), finishedAt: 0
    };
    scene = 'challenge';
  }

  function updateRoom() {
    if (!PM.net) return;
    if (PM.input.pressed('b') || PM.input.pressed('start')) {
      PM.net.close();
      scene = 'title';
      title.started = false;
      return;
    }
    if (PM.net.status === 'error') {
      if (PM.input.pressed('a')) {
        PM.net.close();
        scene = 'title';
        title.started = false;
      }
      return;
    }
    if (!challenge && PM.net.config && PM.net.status === 'playing') {
      startChallenge(PM.net.config, true);
    }
  }

  function renderRoom() {
    PM.rect(0, 0, 160, 144, '#0d1a14');
    PM.ui.frame(6, 24, 148, 106);
    PM.textCenter('ROOM', 80, 32, PM.C.ink, 8);
    PM.textCenter(PM.net && PM.net.code ? PM.net.code : '----', 80, 50, PM.C.green, 8);
    if (PM.net && PM.net.error) {
      PM.textCenter('CONNECTION FAILED', 80, 66, PM.C.red, 6);
      PM.wrap(PM.net.error, 20).slice(0, 2).forEach(function (line, i) {
        PM.textCenter(line, 80, 78 + i * 10, PM.C.grey, 6);
      });
      PM.textCenter('A: BACK', 80, 114, PM.C.grey, 6);
      return;
    }
    if (PM.net && PM.net.config) {
      PM.textCenter(PM.net.config.topic.toUpperCase() + ' · ' + PM.net.config.tier.toUpperCase(), 80, 66, PM.C.ink, 6);
      PM.textCenter('Q ' + PM.net.config.count + ' · SEED ' + PM.net.config.seed, 80, 78, PM.C.grey, 6);
    }
    PM.textCenter(PM.net && PM.net.status === 'playing' ? 'STARTING' : 'WAITING FOR PLAYER 2', 80, 96, PM.C.grey, 6);
    PM.textCenter('B: LEAVE', 80, 114, PM.C.grey, 6);
  }

  function updateChallenge() {
    if (!challenge) return;
    if (challenge.done) {
      if (challenge.room && !challenge.published && PM.net) {
        challenge.published = true;
        PM.net.publishScore({
          correct: challenge.correct,
          total: challenge.total,
          ms: Math.max(0, Math.round(((challenge.finishedAt || Date.now()) - challenge.startedAt) / 1000))
        });
      }
      if (PM.input.pressed('a') || PM.input.pressed('b') || PM.input.pressed('start')) {
        if (challenge.room && PM.net) PM.net.close();
        challenge = null;
        scene = 'title';
        title.started = false;
      }
      return;
    }
    if (challenge.busy) return;
    challenge.busy = true;
    var question = challenge.questions[challenge.index];
    var player = challenge.players === 2 ? challenge.turn % 2 : 0;
    var title = challenge.players === 2 ? 'PLAYER ' + (player + 1) : 'CHALLENGE';
    PM.pc.open(question, { title: title }).then(function (ok) {
      if (!challenge) return;
      challenge.busy = false;
      challenge.index += 1;
      challenge.turn += 1;
      if (ok === true) {
        challenge.correct += 1;
        challenge.scores[player] += 1;
      } else if (ok === false) {
        challenge.wrong += 1;
      }
      if (challenge.index >= challenge.total) {
        challenge.done = true;
        challenge.finishedAt = Date.now();
      }
    }, function () {
      if (!challenge) return;
      challenge.busy = false;
      challenge.index += 1;
      challenge.turn += 1;
      if (challenge.index >= challenge.total) {
        challenge.done = true;
        challenge.finishedAt = Date.now();
      }
    });
  }

  function renderChallenge() {
    PM.rect(0, 0, 160, 144, '#0d1a14');
    if (!challenge) return;
    if (challenge.done) {
      PM.ui.frame(6, 24, 148, 106);
      PM.textCenter('CHALLENGE DONE', 80, 32, PM.C.ink, 8);
      var seconds = Math.max(0, Math.round(((challenge.finishedAt || Date.now()) - challenge.startedAt) / 1000));
      if (challenge.room && PM.net) {
        PM.textCenter('YOU ' + challenge.correct + ' / ' + challenge.total, 80, 50, PM.C.green, 8);
        var peer = PM.net.peerScore();
        PM.textCenter(peer
          ? 'PEER ' + peer.correct + ' / ' + peer.total
          : 'WAITING FOR PEER', 80, 64, PM.C.grey, 8);
        PM.textCenter('ROOM ' + PM.net.code, 80, 82, PM.C.grey, 6);
        PM.textCenter(seconds + ' SECONDS', 80, 94, PM.C.grey, 6);
        PM.textCenter('A: LEAVE', 80, 114, PM.C.grey, 6);
        return;
      }
      if (challenge.players === 2) {
        PM.textCenter('P1 ' + challenge.scores[0] + '   P2 ' + challenge.scores[1], 80, 50, PM.C.green, 8);
        var verdict = challenge.scores[0] === challenge.scores[1]
          ? 'DRAW'
          : 'PLAYER ' + (challenge.scores[0] > challenge.scores[1] ? 1 : 2) + ' WINS';
        PM.textCenter(verdict, 80, 66, PM.C.ink, 8);
        PM.textCenter(seconds + ' SECONDS', 80, 78, PM.C.grey, 6);
        var duelCode = 'PYT-DUEL-' + challenge.topic.toUpperCase() + '-' +
          challenge.scores[0] + '-' + challenge.scores[1] + '-' + challenge.seed;
        PM.textCenter('SHARE CODE', 80, 88, PM.C.grey, 6);
        PM.textCenter(duelCode, 80, 96, PM.C.ink, 6);
      } else {
        PM.textCenter('SCORE ' + challenge.correct + ' / ' + challenge.total, 80, 50, PM.C.green, 8);
        PM.textCenter(seconds + ' SECONDS', 80, 64, PM.C.grey, 6);
        var code = 'PYT-' + challenge.topic.toUpperCase() + '-' +
          challenge.correct + '/' + challenge.total + '-' + seconds + 's-' + challenge.seed;
        PM.textCenter('SHARE CODE', 80, 82, PM.C.grey, 6);
        PM.textCenter(code, 80, 92, PM.C.ink, 6);
      }
      PM.textCenter('A: TITLE', 80, 114, PM.C.grey, 6);
      return;
    }
    PM.textCenter('CHALLENGE', 80, 10, '#f8f0cf', 8);
    PM.textCenter(challenge.topic.toUpperCase() + ' · ' + challenge.tier.toUpperCase(), 80, 24, '#e8b93b', 6);
    PM.textCenter('QUESTION ' + Math.min(challenge.index + 1, challenge.total) + ' / ' + challenge.total, 80, 34, '#8899a6', 6);
    PM.textCenter('SCORE ' + challenge.correct, 80, 44, '#5cc46a', 6);
  }

  PM.ending = function () {
    scene = 'ending';
    endingState = { credits: false };
    PM.world.busy = true;
    (async function () {
      await PM.say([
        'The loop slows. The water is still.',
        'The Source is quiet for the first time in years.',
        'ADA: You did not delete Serpentia.',
        'ADA: You gave it an exit condition.',
        'REX: ...Fine. You were faster.',
        'The region logs the day and keeps running.'
      ]);
      endingState.credits = true;
      PM.world.busy = false;
    })();
  };

  /* ---------------- input / loop ---------------- */
  function routeUIKeys() {
    var keys = ['up', 'down', 'left', 'right', 'a', 'b', 'start'];
    for (var i = 0; i < keys.length; i++) {
      var count = PM.input.pressCount(keys[i]);
      for (var j = 0; j < count; j++) PM.ui.key(keys[i]);
    }
  }

  function update() {
    PM.ui.tick();
    PM.tickToast();
    if (PM.world && PM.world.tickFade) PM.world.tickFade();
    if (flash > 0) flash -= 1;

    var battleNow = PM.battleActive();
    if (battleNow && !wasBattle) flash = 8;
    wasBattle = battleNow;

    if (battleNow) PM.tickBattle();

    if (PM.aiSettings && PM.aiSettings.active) {
      PM.input.endFrame();
      return;
    }

    if (PM.researchUI && PM.researchUI.active) {
      PM.input.endFrame();
      return;
    }

    if (PM.codex && PM.codex.active) {
      PM.input.endFrame();
      return;
    }

    if (PM.debrief && PM.debrief.active) {
      PM.debrief.tick();
      PM.input.endFrame();
      return;
    }

    if (progressOpen) {
      if (PM.input.pressed('start')) {
        if (PM.mastery) PM.mastery.setMode(PM.mastery.mode() === 'bkt' ? 'elo' : 'bkt');
      } else if (PM.input.pressed('right')) {
        progressPage = Math.min(2, progressPage + 1);
      } else if (PM.input.pressed('left')) {
        progressPage = Math.max(0, progressPage - 1);
      } else if (PM.input.pressed('a') || PM.input.pressed('b')) {
        progressOpen = false;
      }
      PM.input.endFrame();
      return;
    }

    if (teacherOpen) {
      if (PM.input.pressed('start')) {
        openResearchDialog();
        PM.input.endFrame();
        return;
      } else if (PM.input.pressed('right')) {
        teacherPage = Math.min(2, teacherPage + 1);
      } else if (PM.input.pressed('left')) {
        teacherPage = Math.max(0, teacherPage - 1);
      } else if (PM.input.pressed('a') || PM.input.pressed('b')) {
        teacherOpen = false;
      }
      PM.input.endFrame();
      return;
    }

    if (PM.pc.active) {
      PM.pc.tick();
      PM.input.endFrame();
      return;
    }

    if (PM.ui.box || PM.ui.menu) {
      routeUIKeys();
      PM.input.endFrame();
      return;
    }

    if (scene === 'title') {
      updateTitle();
    } else if (scene === 'tier') {
      updateTier();
    } else if (scene === 'name') {
      updateName();
    } else if (scene === 'world') {
      if (PM.input.pressed('start')) {
        openPause();
      } else {
        PM.world.update();
      }
    } else if (scene === 'ending') {
      updateEnding();
    } else if (scene === 'challenge') {
      updateChallenge();
    } else if (scene === 'room') {
      updateRoom();
    } else if (scene === 'netversus') {
      // The netbattle loop is asynchronous; its menus and PC handle input.
    } else if (scene === 'versus') {
      // The versus loop is asynchronous; its menus and PC handle input.
    }

    PM.input.endFrame();
  }

  function render() {
    if (scene === 'title') drawTitle();
    else if (scene === 'tier') drawTier();
    else if (scene === 'name') drawName();
    else if (scene === 'intro') drawIntro();
    else if (scene === 'ending') drawEnding();
    else if (scene === 'challenge') renderChallenge();
    else if (scene === 'room') renderRoom();
    else if (scene === 'netversus') PM.netbattle.render();
    else if (scene === 'versus') PM.versus.render();
    else if (scene === 'world') {
      if (PM.battleActive()) PM.renderBattle();
      else PM.world.render();
    }

    if (progressOpen && scene === 'world') drawProgressCard();
    if (teacherOpen && scene === 'world') drawTeacherCard();
    if (pauseOpen && scene === 'world') drawPauseCard();
    PM.ui.render();
    PM.drawToast();
    PM.pc.render();
    if (PM.debrief && PM.debrief.active) PM.debrief.render();

    if (flash > 0) {
      PM.ctx.globalAlpha = Math.min(0.85, flash / 10);
      PM.rect(0, 0, 160, 144, '#f8f8e0');
      PM.ctx.globalAlpha = 1;
    }
  }

  var last = 0, acc = 0;
  function loop(now) {
    if (!last) last = now;
    var dt = Math.min(80, now - last);
    last = now;
    acc += dt;
    try {
      var steps = 0;
      while (acc >= 1000 / 60 && steps < 4) {
        update();
        acc -= 1000 / 60;
        steps += 1;
      }
      render();
    } catch (e) {
      // One bad frame must not stop the animation loop for the rest of the
      // session: log it, drop the backlog and keep drawing.
      console.error('frame failed', e);
      acc = 0;
    }
    requestAnimationFrame(loop);
  }

  /* ---------------- scale ---------------- */
  // The page has to fit the canvas plus the console chrome around it: on a
  // narrow phone an integer scale of 2 does not fit, and the old floor of 2
  // cut the screen edges off (the page hides horizontal overflow). Keep whole
  // steps from 2 up (sharp pixels); below that use quarter steps so a small
  // phone still fills its width.
  function resize() {
    var touch = PM.isTouch();
    var chromeY = touch ? 290 : 270;
    var chromeX = touch ? 64 : 96;
    var maxW = window.innerWidth - chromeX;
    var maxH = window.innerHeight - chromeY;
    var s = Math.min(maxW / 160, maxH / 144);
    s = Math.min(6, Math.max(0, s));
    if (s >= 2) s = Math.floor(s);
    else s = Math.max(1, Math.round(s * 4) / 4);
    document.documentElement.style.setProperty('--scale', String(s));

    // Draw at device resolution while keeping the 160 by 144 game grid. The
    // CSS scale then maps one game pixel to an exact block, so the pixel font
    // and menu borders stay sharp instead of being resampled.
    var canvas = document.getElementById('game');
    if (canvas && PM.ctx) {
      var px = Math.max(1, Math.round(s * (window.devicePixelRatio || 1)));
      var w = 160 * px;
      var h = 144 * px;
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      PM.ctx.setTransform(px, 0, 0, px, 0, 0);
      PM.ctx.imageSmoothingEnabled = false;
    }
  }

  function drawLoading() {
    PM.rect(0, 0, 160, 144, '#071f1e');
    PM.textCenter('LOADING', 80, 68, '#f8f0cf');
  }

  async function boot() {
    PM.bindInput();
    PM.bindTouch();
    if (PM.research && typeof PM.research.init === 'function') {
      PM.research.init();
      if (typeof PM.research.startSession === 'function') {
        PM.research.startSession(Date.now());
      }
      bindResearchLifecycle();
    }
    resize();
    window.addEventListener('resize', resize);
    try {
      PM.audio.muted = localStorage.getItem('pythomon.muted') === '1';
    } catch (e) {}
    var soundBtn = document.getElementById('soundBtn');
    if (soundBtn) {
      soundBtn.addEventListener('click', function () {
        PM.audio.unlock();
        PM.audio.toggle();
      });
    }
    PM.state = null;
    drawLoading();
    if (PM.art.loadSprites) await PM.art.loadSprites();
    if (PM.aiConfirmation) await PM.aiConfirmation.open();
    // debug entries used for screenshots and testing
    var q = new URLSearchParams(location.search);
    var dbg = q.get('debug');
    if (dbg === 'world') {
      PM.world._suspendSave = true;
      PM.state = newState('NOVA', 'novice');
      PM.state.party = [PM.makeMon('zeroling', 8)];
      PM.state.flags.starter = true;
      PM.world.enter(q.get('map') || 'verdant', parseInt(q.get('x') || '9', 10), parseInt(q.get('y') || '9', 10), 'down');
      scene = 'world';
    } else if (dbg === 'battle') {
      PM.world._suspendSave = true;
      PM.state = newState('NOVA', 'novice');
      PM.state.battles = parseInt(q.get('wins') || '0', 10);
      PM.state.hotseat = q.get('hotseat') === '1';
      PM.state.party = [PM.makeMon('zeroling', parseInt(q.get('plv') || '8', 10))];
      var badgeCount = parseInt(q.get('badges') || '0', 10);
      for (var badge = 1; badge <= badgeCount; badge++) PM.state.flags['badge' + badge] = true;
      PM.world.enter('route1', 9, 9, 'down');
      scene = 'world';
      PM.battle('wild', { sp: q.get('sp') || 'striggle', lv: parseInt(q.get('lv') || '5', 10) });
    } else if (dbg === 'title') {
      title.started = true;
      setTimeout(openTitleMenu, 400);
    } else if (dbg === 'tier') {
      scene = 'tier';
      tierState.idx = parseInt(q.get('idx') || '1', 10) % 3;
    } else if (dbg === 'name') {
      tierState.idx = parseInt(q.get('idx') || '1', 10) % 3;
      nameState = { name: q.get('name') || 'NOVA', idx: 0, hint: '', t: 0 };
      scene = 'name';
    } else if (dbg === 'intro') {
      PM.state = newState('NOVA', 'novice');
      scene = 'intro';
      introT = 0;
      if (q.get('say') === '1') {
        PM.say([
          'ADA: Hello, NOVA.',
          'ADA: I am Professor Ada.',
          'ADA: This is Serpentia, a region built from code.'
        ]);
      }
    } else if (dbg === 'pause') {
      PM.world._suspendSave = true;
      PM.state = newState('NOVA', 'apprentice');
      PM.state.party = [PM.makeMon('intiger', 9), PM.makeMon('striggle', 7)];
      PM.state.flags.starter = true;
      PM.state.flags.badge1 = true;
      PM.state.capsules = 3;
      PM.state.potions = 2;
      PM.world.enter(q.get('map') || 'byteburg', 9, 9, 'down');
      scene = 'world';
      setTimeout(function () { openPause(); }, 350);
    } else if (dbg === 'pc') {
      PM.world._suspendSave = true;
      PM.state = newState('NOVA', 'novice');
      PM.state.party = [PM.makeMon('zeroling', 8)];
      PM.state.flags.starter = true;
      PM.world.enter('verdant', 9, 9, 'down');
      scene = 'world';
      setTimeout(function () {
        var ch = PM.challenges.byId[q.get('id')] ||
          PM.challenges.get(q.get('topic') || 'int', q.get('tier') || 'novice', null, null);
        PM.pc.open(ch);
      }, 450);
    } else if (dbg === 'codex') {
      PM.world._suspendSave = true;
      PM.state = newState('NOVA', 'novice');
      PM.state.party = [PM.makeMon('zeroling', 8)];
      PM.state.flags.starter = true;
      PM.world.enter('verdant', 9, 9, 'down');
      scene = 'world';
      setTimeout(function () {
        PM.codex.open().then(function (result) {
          if (result && result.practise) PM.codex.practise(result.practise);
          if (result && result.drill) PM.codex.drill(result.drill);
        });
      }, 350);
    } else if (dbg === 'debrief') {
      PM.world._suspendSave = true;
      PM.state = newState('NOVA', 'novice');
      PM.state.party = [PM.makeMon('zeroling', 8)];
      PM.state.flags.starter = true;
      PM.state.mastery.int = { rating: 1120, answered: 4, correct: 3, bkt: { pL: 0.45 } };
      PM.state.answerLog = [
        { questionId: 'int-n1', topic: 'int', tier: 'novice', kind: 'mc', correct: true, attempts: 1, ms: 900 },
        { questionId: 'int-n2', topic: 'int', tier: 'novice', kind: 'mc', correct: false, attempts: 2, ms: 2100 },
        { questionId: 'int-n4', topic: 'int', tier: 'novice', kind: 'fill', correct: false, attempts: 2, ms: 2600 },
        { questionId: 'int-n5', topic: 'int', tier: 'novice', kind: 'code', correct: true, attempts: 1, ms: 3400 }
      ];
      PM.world.enter('verdant', 9, 9, 'down');
      scene = 'world';
      setTimeout(function () { PM.debrief('bitford'); }, 450);
    } else if (dbg === 'versus') {
      PM.startVersus();
    } else if (dbg === 'ending') {
      PM.world._suspendSave = true;
      endingState = { credits: q.get('credits') !== '0' };
      scene = 'ending';
    } else if (q.get('room') && q.get('mode') === 'versus') {
      PM.world._suspendSave = true;
      PM.state = newState('GUEST', 'apprentice');
      PM.state.party = [PM.makeMon('intiger', 10)];
      scene = 'netversus';
      PM.netbattle.start({
        code: q.get('room'),
        host: q.get('host') === '1'
      });
    } else if (q.get('room')) {
      PM.world._suspendSave = true;
      PM.state = newState('GUEST', 'novice');
      PM.state.party = [PM.makeMon('zeroling', 8)];
      scene = 'room';
      PM.net.start({
        code: q.get('room'),
        host: q.get('host') === '1',
        config: q.get('host') === '1' ? challengeConfig(q) : null
      });
    } else if (q.get('challenge')) {
      startChallenge(challengeConfig(q));
    }
    var loader = document.getElementById('boot-loader');
    if (loader) {
      loader.classList.add('is-done');
      setTimeout(function () { loader.hidden = true; }, 260);
    }
    requestAnimationFrame(loop);
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') boot();
  else window.addEventListener('DOMContentLoaded', boot);
})();
