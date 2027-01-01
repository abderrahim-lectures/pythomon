/* Pythomon — per-topic mastery, Elo estimates and ZPD question selection */
(function () {
  'use strict';

  var M = PM.mastery = {};
  var TOPICS = ['basics', 'int', 'bool', 'control', 'list', 'dict', 'str', 'func', 'module', 'class', 'oop', 'typing', 'file', 'data', 'error', 'iter', 'concurrency'];
  var TIERS = ['novice', 'apprentice', 'adept'];
  var KINDS = ['mc', 'fill', 'code'];
  var TIER_BASE = { novice: 900, apprentice: 1100, adept: 1300 };
  var KIND_ADD = { mc: 0, fill: 20, code: 40 };
  var INITIAL = { novice: 1100, apprentice: 1300, adept: 1500 };
  var K = 24;
  var TARGET = 0.775;
  var LOW = 0.70;
  var HIGH = 0.85;
  var MAX_LOG = 300;
  var MAX_DEBRIEFS = 16;
  var BKT = { L0: 0.3, T: 0.15, G: 0.2, S: 0.1 };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function finite(v) { return typeof v === 'number' && isFinite(v); }

  function mode() {
    return PM.state && PM.state.masteryMode === 'bkt' ? 'bkt' : 'elo';
  }

  function bktOf(topic) {
    var m = PM.state && PM.state.mastery && PM.state.mastery[topic];
    var b = m && m.bkt;
    return b && finite(b.pL) ? clamp(b.pL, 0, 1) : BKT.L0;
  }

  function bktPredict(topic) {
    var pL = bktOf(topic);
    return clamp(pL * (1 - BKT.S) + (1 - pL) * BKT.G, 0.01, 0.99);
  }

  function bktUpdate(topic, correct) {
    var pL = bktOf(topic);
    var posterior;
    if (correct) {
      posterior = (pL * (1 - BKT.S)) / Math.max(1e-9, pL * (1 - BKT.S) + (1 - pL) * BKT.G);
    } else {
      posterior = (pL * BKT.S) / Math.max(1e-9, pL * BKT.S + (1 - pL) * (1 - BKT.G));
    }
    var next = posterior + (1 - posterior) * BKT.T;
    var m = PM.state && PM.state.mastery && PM.state.mastery[topic];
    if (m) m.bkt = { pL: clamp(next, 0, 1) };
  }

  function initialRating() {
    var tier = (PM.state && PM.state.tier) || 'novice';
    return INITIAL[tier] || 1100;
  }

  function rating(topic) {
    var m = PM.state && PM.state.mastery && PM.state.mastery[topic];
    return m && finite(m.rating) ? clamp(m.rating, 0, 3000) : initialRating();
  }

  function difficulty(question) {
    if (question && finite(question.difficulty)) return clamp(question.difficulty, 0, 3000);
    var tier = (question && question.tier) || 'novice';
    var kind = (question && question.kind) || 'mc';
    return (TIER_BASE[tier] || 1000) + (KIND_ADD[kind] || 0);
  }

  function predict(topic, question) {
    if (mode() === 'bkt') return bktPredict(topic);
    var p = 1 / (1 + Math.pow(10, (difficulty(question) - rating(topic)) / 400));
    return clamp(p, 0.01, 0.99);
  }

  function ensureState() {
    if (!PM.state) return null;
    if (!PM.state.mastery) PM.state.mastery = {};
    if (!PM.state.answerLog) PM.state.answerLog = [];
    if (!PM.state.debriefs) PM.state.debriefs = [];
    if (PM.state.masteryMode !== 'bkt') PM.state.masteryMode = 'elo';
    return PM.state;
  }

  M.TOPICS = TOPICS.slice();
  M.TARGET = TARGET;
  M.target = function () { return TARGET; };
  M.predict = predict;
  M.rating = rating;
  M.difficulty = difficulty;
  M.mode = mode;
  M.bkt = bktOf;
  M.bktPredict = bktPredict;
  M.setMode = function (next) {
    if (!PM.state) return 'elo';
    PM.state.masteryMode = next === 'bkt' ? 'bkt' : 'elo';
    if (PM.autosave) PM.autosave();
    return PM.state.masteryMode;
  };

  M.record = function (event) {
    var st = ensureState();
    if (!st || !event || TOPICS.indexOf(event.topic) < 0) return null;
    if (TIERS.indexOf(event.tier) < 0 || KINDS.indexOf(event.kind) < 0) return null;

    var topic = event.topic;
    var before = {
      elo: rating(topic),
      bkt: bktOf(topic),
      prediction: predict(topic, { tier: event.tier, kind: event.kind })
    };
    var p = 1 / (1 + Math.pow(10, (difficulty({ tier: event.tier, kind: event.kind }) - rating(topic)) / 400));
    var correct = !!event.correct;
    var m = st.mastery[topic];
    if (!m || !finite(m.rating)) m = st.mastery[topic] = { rating: initialRating(), answered: 0, correct: 0 };
    m.rating = clamp(m.rating + K * ((correct ? 1 : 0) - p), 0, 3000);
    m.answered = Math.max(0, Math.floor(m.answered || 0)) + 1;
    m.correct = Math.max(0, Math.floor(m.correct || 0)) + (correct ? 1 : 0);
    m.lastAt = Date.now();
    bktUpdate(topic, correct);
    try {
      if (PM.research && typeof PM.research.record === 'function') {
        PM.research.record('mastery', 'estimate-updated', {
        object: { id: event.questionId, type: 'estimate' },
        extensions: { questionId: event.questionId, topic: topic, tier: event.tier, kind: event.kind, mode: mode() },
        result: {
          success: correct,
          extensions: {
            eloBefore: before.elo,
            eloAfter: rating(topic),
            bktBefore: before.bkt,
            bktAfter: bktOf(topic),
            predictionBefore: before.prediction,
            predictionAfter: predict(topic, { tier: event.tier, kind: event.kind }),
            attempts: event.attempts,
            elapsedMs: event.ms
          }
        }
        });
      }
    } catch (error) {}

    var entry = {
      questionId: String(event.questionId == null ? '' : event.questionId).slice(0, 80),
      topic: topic,
      tier: event.tier,
      kind: event.kind,
      correct: correct,
      attempts: clamp(Math.floor(event.attempts || 1), 1, 20),
      ms: clamp(Math.floor(event.ms || 0), 0, 1800000)
    };
    st.answerLog.push(entry);
    if (st.answerLog.length > MAX_LOG) {
      st.answerLog.splice(0, st.answerLog.length - MAX_LOG);
    }
    if (PM.autosave) PM.autosave();
    return entry;
  };

  M.choose = function (list, topic) {
    if (!list || !list.length) return null;
    var band = [];
    var best = null;
    var bestDistance = Infinity;
    for (var i = 0; i < list.length; i++) {
      var p = predict(topic, list[i]);
      var distance = Math.abs(p - TARGET);
      if (p >= LOW && p <= HIGH) band.push({ question: list[i], distance: distance });
      if (distance < bestDistance) {
        bestDistance = distance;
        best = list[i];
      }
    }
    var pool = band.length ? band : [{ question: best, distance: bestDistance }];
    pool.sort(function (a, b) { return a.distance - b.distance; });
    var top = pool.slice(0, Math.min(3, pool.length));
    var chosen = PM.pick(top).question;
    try {
      if (PM.research && typeof PM.research.record === 'function') {
        var selectionTopic = chosen.topic || topic;
      var selectedPrediction = predict(selectionTopic, chosen);
      PM.research.record('mastery', 'static-selection', {
        object: { id: chosen.id, type: 'quiz' },
        extensions: { questionId: chosen.id, topic: selectionTopic, tier: chosen.tier, kind: chosen.kind, mode: mode(), branch: 'static' },
        result: {
          completion: true,
          extensions: {
            prediction: selectedPrediction,
            target: TARGET,
            bandLow: LOW,
            bandHigh: HIGH,
            bandHit: selectedPrediction >= LOW && selectedPrediction <= HIGH,
            distance: Math.abs(selectedPrediction - TARGET),
            itemDifficulty: difficulty(chosen),
            candidates: list.map(function (q) {
              var p = predict(selectionTopic, q);
              return { questionId: q.id, difficulty: difficulty(q), prediction: p, distance: Math.abs(p - TARGET) };
            })
          }
        }
        });
      }
    } catch (error) {}
    return chosen;
  };

  M.summary = function () {
    var st = PM.state || {};
    var mastery = st.mastery || {};
    var log = st.answerLog || [];
    return TOPICS.map(function (topic) {
      var m = mastery[topic] || {};
      var answered = finite(m.answered) ? Math.max(0, Math.floor(m.answered)) : 0;
      var correct = finite(m.correct) ? Math.max(0, Math.floor(m.correct)) : 0;
      var wrong = {};
      for (var i = 0; i < log.length; i++) {
        if (log[i] && log[i].topic === topic && !log[i].correct) {
          wrong[log[i].kind] = (wrong[log[i].kind] || 0) + 1;
        }
      }
      var weakest = null;
      var count = 0;
      Object.keys(wrong).forEach(function (kind) {
        if (wrong[kind] > count) { count = wrong[kind]; weakest = kind; }
      });
      return {
        topic: topic,
        rating: rating(topic),
        bkt: bktOf(topic),
        bktPrediction: bktPredict(topic),
        answered: answered,
        correct: correct,
        accuracy: answered ? correct / answered : 0,
        weakestKind: weakest
      };
    });
  };

  M.sanitizeState = function (st) {
    if (!st || typeof st !== 'object') return;

    var mastery = {};
    if (st.mastery && typeof st.mastery === 'object' && !Array.isArray(st.mastery)) {
      TOPICS.forEach(function (topic) {
        var m = st.mastery[topic];
        if (!m || typeof m !== 'object') return;
        mastery[topic] = {
          rating: finite(m.rating) ? clamp(m.rating, 0, 3000) : (INITIAL[st.tier] || 1100),
          answered: finite(m.answered) ? Math.max(0, Math.floor(m.answered)) : 0,
          correct: finite(m.correct) ? Math.max(0, Math.floor(m.correct)) : 0,
          lastAt: finite(m.lastAt) ? m.lastAt : 0,
          bkt: {
            pL: m.bkt && finite(m.bkt.pL) ? clamp(m.bkt.pL, 0, 1) : BKT.L0
          }
        };
      });
    }
    st.mastery = mastery;
    st.masteryMode = st.masteryMode === 'bkt' ? 'bkt' : 'elo';

    var log = [];
    if (Array.isArray(st.answerLog)) {
      st.answerLog.forEach(function (e) {
        if (!e || typeof e !== 'object') return;
        if (TOPICS.indexOf(e.topic) < 0 || TIERS.indexOf(e.tier) < 0 || KINDS.indexOf(e.kind) < 0) return;
        log.push({
          questionId: String(e.questionId == null ? '' : e.questionId).slice(0, 80),
          topic: e.topic,
          tier: e.tier,
          kind: e.kind,
          correct: !!e.correct,
          attempts: clamp(Math.floor(finite(e.attempts) ? e.attempts : 1), 1, 20),
          ms: clamp(Math.floor(finite(e.ms) ? e.ms : 0), 0, 1800000)
        });
      });
    }
    st.answerLog = log.slice(-MAX_LOG);

    var debriefs = [];
    if (Array.isArray(st.debriefs)) {
      st.debriefs.forEach(function (d) {
        if (!d || typeof d !== 'object') return;
        debriefs.push({
          badge: String(d.badge == null ? '' : d.badge).slice(0, 20),
          at: finite(d.at) ? d.at : 0,
          note: String(d.note == null ? '' : d.note).slice(0, 240)
        });
      });
    }
    st.debriefs = debriefs.slice(-MAX_DEBRIEFS);
  };
})();
