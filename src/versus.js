/* Pythomon — two-player hotseat versus battle */
(function () {
  'use strict';

  var V = PM.versus = {};
  var TEAM1 = [{ sp: 'intiger', lv: 10 }, { sp: 'striggle', lv: 10 }, { sp: 'booleon', lv: 10 }];
  var TEAM2 = [{ sp: 'listrix', lv: 10 }, { sp: 'dictling', lv: 10 }, { sp: 'bitty', lv: 10 }];

  V.s = null;

  function makeTeam(list) {
    return list.map(function (entry) { return PM.makeMon(entry.sp, entry.lv); });
  }

  function sideData(side) { return side === 0 ? V.s.p1 : V.s.p2; }
  function active(side) { return sideData(side).party[sideData(side).active]; }
  function firstAlive(side) {
    var party = sideData(side).party;
    for (var i = 0; i < party.length; i++) if (party[i].hp > 0) return i;
    return -1;
  }

  function markUsed(id) {
    if (!id) return;
    if (V.s.used.indexOf(id) < 0) V.s.used.push(id);
    if (V.s.used.length > 200) V.s.used.shift();
  }

  async function doFight(side) {
    var me = active(side);
    var foe = active(1 - side);
    if (!me || !foe) return false;
    var moves = PM.data.movesFor(PM.data.SPECIES[me.sp]);
    V.s.menu = 'move';
    var idx = await PM.ui.choose(moves.map(function (m) { return m.name; }), {
      x: 0, y: 104, w: 100, h: 40, cancelable: true
    });
    if (idx < 0 || !moves[idx]) return false;
    var move = moves[idx];
    var topic = PM.data.SPECIES[foe.sp].type;
    var chooser = PM.mastery
      ? function (list, selectedTopic) { return PM.mastery.choose(list, selectedTopic || topic); }
      : null;
    var ch = PM.challenges.get(topic, 'apprentice', move.kind, V.s.used, chooser);
    if (!ch) {
      await PM.say(['No question is available for that move.']);
      return false;
    }
    V.s.menu = 'question';
    var ok = await PM.pc.open(ch, { title: 'P' + (side + 1) + ' ' + move.name });
    if (PM.research && typeof PM.research.record === 'function') {
      PM.research.record('collaboration', 'turn-completed', {
        object: { id: ch.id, type: 'turn' },
        extensions: { questionId: ch.id, topic: topic },
        result: {
          success: ok === true,
          completion: ok !== null,
          extensions: { role: 'player' + (side + 1), mode: 'versus', move: move.name }
        }
      });
    }
    if (ok === null) return false;    markUsed(ch.id);
    if (!ok) {
      await PM.say(['PLAYER ' + (side + 1) + ' lost the thread.', 'The move did not land.']);
      return true;
    }
    await PM.say(['PLAYER ' + (side + 1) + ' used ' + move.name + '!']);
    var result = PM.damage(me, foe, move.power);
    foe.hp = Math.max(0, foe.hp - result.dmg);
    PM.audio.hit(result.eff === 2);
    if (result.eff === 2) await PM.say("It's super effective!");
    else if (result.eff === 0.5) await PM.say("It's not very effective...");
    if (foe.hp <= 0) {
      await PM.say([PM.data.SPECIES[foe.sp].name + ' fainted!']);
      var next = firstAlive(1 - side);
      if (next < 0) {
        V.s.over = true;
        V.s.winner = side;
      } else {
        sideData(1 - side).active = next;
        await PM.say(['PLAYER ' + (2 - side) + ' sends out ' + PM.data.SPECIES[active(1 - side).sp].name + '!']);
      }
    }
    return true;
  }

  async function doSwitch(side) {
    var data = sideData(side);
    var opts = data.party.map(function (mon) {
      return PM.data.SPECIES[mon.sp].name + ' ' + mon.hp + ' HP' + (mon.hp <= 0 ? ' FNT' : '');
    }).concat(['BACK']);
    V.s.menu = 'switch';
    var pick = await PM.ui.choose(opts, {
      x: 0, y: 104, w: 160, h: Math.min(50, opts.length * 12 + 8), cancelable: true
    });
    if (pick < 0 || pick >= data.party.length) return false;
    if (pick === data.active) {
      await PM.say(['That pythomon is already out.']);
      return false;
    }
    if (data.party[pick].hp <= 0) {
      await PM.say(['That pythomon has fainted.']);
      return false;
    }
    data.active = pick;
    await PM.say(['PLAYER ' + (side + 1) + ' sends out ' + PM.data.SPECIES[active(side).sp].name + '!']);
    return true;
  }

  async function run() {
    await PM.say([
      'VERSUS: PLAYER 1 AND PLAYER 2.',
      'EACH TURN ASKS A PYTHON QUESTION.',
      'A CORRECT ANSWER LANDS THE MOVE.'
    ]);
    while (V.s && !V.s.over) {
      var side = V.s.turn;
      V.s.menu = 'action';
      var choice = await PM.ui.choose(['FIGHT', 'SWITCH', 'FORFEIT'], {
        x: 80, y: 104, w: 80, h: 40
      });
      var acted = true;
      if (choice === 0) acted = await doFight(side);
      else if (choice === 1) acted = await doSwitch(side);
      else {
        V.s.over = true;
        V.s.winner = 1 - side;
        break;
      }
      if (!V.s) return;
      if (V.s.over) break;
      if (acted) V.s.turn = 1 - V.s.turn;
    }
    if (!V.s) return;
    await PM.say([V.s.winner === 0 ? 'PLAYER 1 WINS' : 'PLAYER 2 WINS']);
    V.s = null;
    if (PM.returnToTitle) PM.returnToTitle();
  }

  V.start = function () {
    V.s = {
      p1: { party: makeTeam(TEAM1), active: 0 },
      p2: { party: makeTeam(TEAM2), active: 0 },
      turn: 0,
      used: [],
      over: false,
      winner: null
    };
    run().catch(function (error) {
      console.error('versus failed', error);
      V.s = null;
      if (PM.returnToTitle) PM.returnToTitle();
    });
  };

  V.info = function () {
    if (!V.s) return null;
    return {
      turn: V.s.turn, over: V.s.over, winner: V.s.winner, menu: V.s.menu,
      p1: {
        active: V.s.p1.active,
        hp: V.s.p1.party[V.s.p1.active].hp,
        party: V.s.p1.party.map(function (m) { return { sp: m.sp, hp: m.hp, lv: m.lv }; })
      },
      p2: {
        active: V.s.p2.active,
        hp: V.s.p2.party[V.s.p2.active].hp,
        party: V.s.p2.party.map(function (m) { return { sp: m.sp, hp: m.hp, lv: m.lv }; })
      }
    };
  };

  function activeIn(s, side) {
    if (!s) return null;
    var data = side === 0 ? s.p1 : s.p2;
    return data ? data.party[data.active] : null;
  }

  function drawSideFor(s, side, x, y) {
    var mon = activeIn(s, side);
    if (!mon) return;
    var spec = PM.data.SPECIES[mon.sp];
    var st = PM.monStats(mon);
    PM.ui.frame(x, y, 72, 28);
    PM.text(spec.name, x + 4, y + 3, PM.C.ink, 6);
    PM.rect(x + 4, y + 12, 64, 4, PM.C.paperShade);
    PM.rect(x + 4, y + 12, Math.max(0, Math.round((64 * mon.hp) / st.maxHp)), 4, PM.C.green);
    PM.text(mon.hp + '/' + st.maxHp, x + 4, y + 18, PM.C.grey, 5);
    PM.text('Lv' + mon.lv, x + 46, y + 18, PM.C.grey, 5);
  }

  function renderState(s) {
    PM.rect(0, 0, 160, 144, '#0d1a14');
    var ctx = PM.ctx;
    var bands = ['#0d1a14', '#102a23', '#14392e', '#184b3a', '#1d5d46'];
    for (var i = 0; i < bands.length; i++) PM.rect(0, i * 12, 160, 12, bands[i]);
    PM.rect(0, 92, 160, 52, '#123c35');
    PM.rect(0, 116, 160, 28, '#0d2f29');
    if (!s) return;

    var p1 = activeIn(s, 0);
    var p2 = activeIn(s, 1);
    if (p1) {
      ctx.save();
      PM.art.drawBeast(ctx, PM.data.SPECIES[p1.sp], 0, 40, { scale: 2, back: true });
      ctx.restore();
    }
    if (p2) {
      ctx.save();
      PM.art.drawBeast(ctx, PM.data.SPECIES[p2.sp], 80, 42, { scale: 2 });
      ctx.restore();
    }

    drawSideFor(s, 0, 4, 4);
    drawSideFor(s, 1, 84, 4);
    PM.textCenter('PLAYER ' + (s.turn + 1) + ' TURN', 80, 34, '#f8f0cf', 6);
    if (s.host) PM.textCenter('ROOM ' + s.host, 80, 44, '#8899a6', 6);
    if (s.over && s.winner !== null) {
      PM.ui.frame(30, 54, 100, 34);
      PM.textCenter('PLAYER ' + (s.winner + 1) + ' WINS', 80, 64, PM.C.green, 8);
    }
  }

  V.render = function () { renderState(V.s); };
  V.renderState = renderState;
})();
