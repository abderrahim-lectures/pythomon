/* Pythomon — optional Trystero room for a shared seeded challenge */
(function () {
  'use strict';

  var N = PM.net = {
    active: false,
    code: '',
    host: false,
    status: 'idle',
    error: '',
    config: null,
    scores: {},
    peers: 0,
    userId: '',
    _room: null,
    _state: null
  };

  N.start = async function (opts) {
    if (N.active) return;
    N.active = true;
    N.code = String(opts.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
    N.host = !!opts.host;
    N.config = opts.config || null;
    N.status = 'connecting';
    N.error = '';
    N.scores = {};
    N.userId = '';

    if (!N.code) {
      N.error = 'Enter a room code.';
      N.status = 'error';
      return;
    }

    try {
      var mod = await import('trystero');
      var room = mod.joinRoom(
        { appId: 'pythomon.example.com', maxUsers: 2 },
        'pythomon-' + N.code
      );
      N._room = room;
      var self = await room.getSelf();
      N.userId = self && self.userId ? self.userId : '';

      room.onError(function (err) {
        N.error = String(err && (err.code || err.message) || err);
        N.status = 'error';
      });

      room.onUserJoin(function () {
        N.peers += 1;
        if (N.host && N._state) {
          N.status = 'playing';
          N._state.set(function (prev) {
            return Object.assign({}, prev || {}, {
              config: N.config,
              status: 'playing'
            });
          });
        }
      });

      room.onUserLeave(function () {
        N.peers = Math.max(0, N.peers - 1);
      });

      var state = room.makeState('game', N.host
        ? { config: N.config, status: 'waiting', scores: {} }
        : {});
      N._state = state;
      state.onChange(function (next) {
        if (!next) return;
        if (next.config) N.config = next.config;
        if (next.status) N.status = next.status;
        if (next.scores) N.scores = next.scores;
      });
      N.status = N.host ? 'waiting' : 'joining';
      if (N.host && room.getPeers) {
        var peers = Object.keys(room.getPeers()).length;
        N.peers = peers;
        if (peers > 0) {
          N.status = 'playing';
          state.set(function (prev) {
            return Object.assign({}, prev || {}, {
              config: N.config,
              status: 'playing'
            });
          });
        }
      }
    } catch (error) {
      N.error = String(error && error.message || error);
      N.status = 'error';
    }
  };

  N.publishScore = function (score) {
    if (!N._state || !N.active) return;
    var id = N.userId || 'me';
    N._state.set(function (prev) {
      var scores = Object.assign({}, (prev && prev.scores) || {});
      scores[id] = score;
      return Object.assign({}, prev || {}, { scores: scores });
    });
  };

  N.peerScore = function () {
    var out = null;
    Object.keys(N.scores || {}).forEach(function (id) {
      if (id !== N.userId) out = N.scores[id];
    });
    return out;
  };

  N.close = function () {
    N.active = false;
    N.status = 'idle';
    N.config = null;
    N.scores = {};
    N._room = null;
    N._state = null;
    N.peers = 0;
    N.userId = '';
  };
})();
