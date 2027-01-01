/* Pythomon — host-refereed Trystero versus battle */
(function () {
  'use strict';

  var N = PM.netbattle = {
    active: false, status: 'idle', error: '', code: '', host: false,
    side: 0, state: null, peers: 0, busy: false,
    userId: '', _room: null, _state: null, _act: null
  };

  var TEAM1 = [{ sp: 'intiger', lv: 10 }, { sp: 'striggle', lv: 10 }, { sp: 'booleon', lv: 10 }];
  var TEAM2 = [{ sp: 'listrix', lv: 10 }, { sp: 'dictling', lv: 10 }, { sp: 'bitty', lv: 10 }];

  function makeTeam(list) {
    return list.map(function (e) { return PM.makeMon(e.sp, e.lv); });
  }

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function sideKey(side) { return side === 0 ? 'p1' : 'p2'; }
  function activeIn(s, side) {
    var data = s && s[sideKey(side)];
    return data ? data.party[data.active] : null;
  }
  function firstAliveIn(s, side) {
    var data = s[sideKey(side)];
    for (var i = 0; i < data.party.length; i++) if (data.party[i].hp > 0) return i;
    return -1;
  }

  function initialState() {
    return {
      turn: 0, over: false, winner: null, seq: 0,
      p1: { party: makeTeam(TEAM1), active: 0 },
      p2: { party: makeTeam(TEAM2), active: 0 }
    };
  }

  function recordLocalFight(msg) {
    if (msg.type !== 'fight' || !PM.research || typeof PM.research.record !== 'function') return;
    PM.research.record('collaboration', 'turn-completed', {
      object: { id: msg.move || 'fight', type: 'turn' },
      result: {
        success: !!msg.correct,
        completion: true,
        extensions: { role: 'player' + (msg.side + 1), mode: 'network-versus', move: msg.move || null }
      }
    });
  }

  function applyAction(msg) {
    if (!N.host || !N.state || N.state.over || !msg) return;
    var s = N.state;
    if (msg.side !== s.turn) return;
    var side = msg.side;
    var me = activeIn(s, side);
    var foe = activeIn(s, 1 - side);
    if (msg.type === 'fight' && me && foe) {
      if (msg.correct) {
        var result = PM.damage(me, foe, Number(msg.power) || 9);
        foe.hp = Math.max(0, foe.hp - result.dmg);
        if (foe.hp <= 0) {
          var next = firstAliveIn(s, 1 - side);
          if (next < 0) {
            s.over = true;
            s.winner = side;
          } else {
            s[sideKey(1 - side)].active = next;
          }
        }
      }
    } else if (msg.type === 'switch') {
      var data = s[sideKey(side)];
      if (msg.active >= 0 && msg.active < data.party.length && data.party[msg.active].hp > 0) {
        data.active = msg.active;
      }
    } else if (msg.type === 'forfeit') {
      s.over = true;
      s.winner = 1 - side;
    }
    if (!s.over) s.turn = 1 - side;
    s.seq += 1;
    s.host = N.code;
    N.state = s;
    if (N._state) N._state.set(s);
  }

  function sendOrApply(action) {
    action.side = N.side;
    N.busy = true;
    if (N.host) {
      var sequence = N.state && N.state.seq;
      applyAction(action);
      if (N.state && N.state.seq !== sequence) recordLocalFight(action);
      N.busy = false;
    } else if (N._act) {
      try {
        N._act.send(action);
        recordLocalFight(action);
      } catch (e) { N.error = String(e); }
      N.busy = false;
    }
  }

  async function pickChallenge(opponentMon, move) {
    var topic = PM.data.SPECIES[opponentMon.sp].type;
    var chooser = PM.mastery ? function (list, selectedTopic) {
      return PM.mastery.choose(list, selectedTopic || topic);
    } : null;
    return PM.challenges.get(topic, 'apprentice', move.kind, [], chooser);
  }

  async function act() {
    var s = N.state;
    var me = activeIn(s, N.side);
    var foe = activeIn(s, 1 - N.side);
    if (!me || !foe) return false;
    var choice = await PM.ui.choose(['FIGHT', 'SWITCH', 'FORFEIT'], {
      x: 80, y: 104, w: 80, h: 40
    });
    if (choice === 0) {
      var moves = PM.data.movesFor(PM.data.SPECIES[me.sp]);
      var idx = await PM.ui.choose(moves.map(function (m) { return m.name; }), {
        x: 0, y: 104, w: 100, h: 40, cancelable: true
      });
      if (idx < 0) return false;
      var move = moves[idx];
      var ch = await pickChallenge(foe, move);
      if (!ch) return false;
      var ok = await PM.pc.open(ch, { title: 'P' + (N.side + 1) + ' ' + move.name });
      if (ok === null) return false;
      if (!ok) await PM.say(['PLAYER ' + (N.side + 1) + ' lost the thread.']);
      sendOrApply({
        type: 'fight', correct: !!ok, power: move.power, move: move.name
      });
      return true;
    } else if (choice === 1) {
      var data = s[sideKey(N.side)];
      var opts = data.party.map(function (mon) {
        return PM.data.SPECIES[mon.sp].name + ' ' + mon.hp + ' HP' + (mon.hp <= 0 ? ' FNT' : '');
      }).concat(['BACK']);
      var pick = await PM.ui.choose(opts, {
        x: 0, y: 104, w: 160, h: Math.min(50, opts.length * 12 + 8), cancelable: true
      });
      if (pick < 0 || pick >= data.party.length || pick === data.active || data.party[pick].hp <= 0) return false;
      sendOrApply({ type: 'switch', active: pick });
      return true;
    } else {
      sendOrApply({ type: 'forfeit' });
      return true;
    }
  }

  async function run() {
    while (N.active) {
      if (!N.state) { await wait(120); continue; }
      if (N.state.over) break;
      if (N.host && N.peers === 0) { await wait(150); continue; }
      if (N.state.turn !== N.side || N.busy) { await wait(100); continue; }
      var sent = await act();
      if (!sent) continue;
      var turn = N.state ? N.state.turn : -1;
      for (var i = 0; i < 80 && N.active && N.state && !N.state.over && N.state.turn === turn; i++) {
        await wait(100);
      }
    }
    if (!N.active) return;
    var winner = N.state && N.state.winner;
    if (winner !== null && winner !== undefined) {
      await PM.say(['PLAYER ' + (winner + 1) + ' WINS']);
    }
    N.close();
    if (PM.returnToTitle) PM.returnToTitle();
  }

  N.start = async function (opts) {
    N.active = true;
    N.code = String(opts.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
    N.host = !!opts.host;
    N.side = N.host ? 0 : 1;
    N.status = 'connecting';
    N.error = '';
    N.state = null;
    N.peers = 0;
    if (!N.code) {
      N.error = 'Enter a room code.';
      N.status = 'error';
      return;
    }
    try {
      var mod = await import('trystero');
      var room = mod.joinRoom({ appId: 'pythomon.example.com', maxUsers: 2 }, 'pythomon-battle-' + N.code);
      N._room = room;
      var self = await room.getSelf();
      N.userId = self && self.userId ? self.userId : '';
      room.onError(function (err) {
        N.error = String(err && (err.code || err.message) || err);
        N.status = 'error';
      });
      room.onUserJoin(function () {
        N.peers += 1;
        if (N.host && N._state && N.state) N._state.set(N.state);
      });
      room.onUserLeave(function () {
        N.peers = Math.max(0, N.peers - 1);
      });
      var state = room.makeState('battle', N.host ? initialState() : {});
      N._state = state;
      state.onChange(function (next) {
        if (!next || next.turn === undefined) return;
        N.state = next;
        N.status = 'playing';
      });
      var action = room.makeAction('act');
      N._act = action;
      action.onMessage(function (msg) {
        if (N.host) applyAction(msg);
      });
      if (N.host) {
        N.state = initialState();
        N.state.host = N.code;
        await state.set(N.state);
      } else {
        N.state = state.get() || null;
      }
      N.status = 'playing';
      if (N.host && room.getPeers) N.peers = Object.keys(room.getPeers()).length;
      run().catch(function (error) {
        console.error('netbattle failed', error);
        N.error = String(error && error.message || error);
        N.status = 'error';
      });
    } catch (error) {
      N.error = String(error && error.message || error);
      N.status = 'error';
    }
  };

  N.info = function () {
    return N.active ? {
      status: N.status, side: N.side, code: N.code,
      turn: N.state ? N.state.turn : null,
      over: N.state ? !!N.state.over : false,
      winner: N.state ? N.state.winner : null,
      state: N.state
    } : null;
  };

  N.render = function () {
    if (N.state) {
      PM.versus.renderState(N.state);
      return;
    }
    PM.rect(0, 0, 160, 144, '#0d1a14');
    PM.ui.frame(6, 24, 148, 106);
    PM.textCenter('NET VERSUS', 80, 32, PM.C.ink, 8);
    PM.textCenter(N.code || '----', 80, 50, PM.C.green, 8);
    if (N.error) {
      PM.textCenter('CONNECTION FAILED', 80, 66, PM.C.red, 6);
      PM.wrap(N.error, 20).slice(0, 2).forEach(function (line, i) {
        PM.textCenter(line, 80, 78 + i * 10, PM.C.grey, 6);
      });
    } else {
      PM.textCenter('WAITING FOR OPPONENT', 80, 68, PM.C.grey, 6);
    }
    PM.textCenter('B: LEAVE', 80, 114, PM.C.grey, 6);
  };

  N.close = function () {
    N.active = false;
    N.status = 'idle';
    N.state = null;
    N._room = null;
    N._state = null;
    N._act = null;
    N.busy = false;
  };
})();
