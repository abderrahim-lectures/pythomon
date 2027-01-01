/* Pythomon — anonymous, allowlisted AI adaptation summaries from local xAPI-like events */
(function () {
  'use strict';

  var S = PM.researchSummary = {};
  var SCHEMA = 'pythomon.adaptation-summary.v1';
  var MAX_BYTES = 4096;
  var TOPICS = ['basics', 'int', 'bool', 'control', 'list', 'dict', 'str', 'func', 'module', 'class', 'oop', 'typing', 'file', 'data', 'error', 'iter', 'concurrency'];
  var TIERS = ['novice', 'apprentice', 'adept'];
  var KINDS = ['mc', 'fill', 'code'];
  var USED_CATEGORIES = ['session', 'question', 'mastery'];

  function isObject(value) { return value && typeof value === 'object' && !Array.isArray(value); }
  function finite(value) { return typeof value === 'number' && isFinite(value); }
  function enumValue(value, allowed) { return typeof value === 'string' && allowed.indexOf(value) >= 0 ? value : null; }
  function clamp(value, low, high) { return Math.max(low, Math.min(high, value)); }
  function round(value, step) { return Math.round(value / step) * step; }
  function round05(value) { return Math.round(round(clamp(value, 0, 1), 0.05) * 100) / 100; }

  function countBucket(value) {
    if (value <= 0) return '0';
    if (value <= 2) return '1-2';
    if (value <= 5) return '3-5';
    if (value <= 10) return '6-10';
    if (value <= 20) return '11-20';
    if (value <= 50) return '21-50';
    return '50+';
  }

  function sessionBucket(value) {
    if (value <= 1) return '1';
    if (value <= 3) return '2-3';
    if (value <= 9) return '4-9';
    return '10+';
  }

  function activeBucket(ms) {
    if (ms < 15000) return '0-15s';
    if (ms < 60000) return '15-60s';
    if (ms < 180000) return '1-3m';
    if (ms < 600000) return '3-10m';
    if (ms < 1800000) return '10-30m';
    return '30m+';
  }

  function pausedBucket(ms) {
    if (ms <= 0) return '0';
    if (ms < 10000) return '1-10s';
    if (ms < 60000) return '10-60s';
    if (ms < 300000) return '1-5m';
    if (ms < 900000) return '5-15m';
    return '15m+';
  }

  function emptyTopic(topic) {
    return {
      topic: topic,
      tier: null,
      responses: 0,
      mistakes: 0,
      firstAttempts: 0,
      firstCorrect: 0,
      activeTotal: 0,
      activeCount: 0,
      byKind: {},
      selections: 0,
      bandHits: 0,
      difficultyTotal: 0,
      difficultyCount: 0,
      prediction: null,
      elo: null,
      bkt: null
    };
  }

  function verbOf(raw) {
    return raw && raw.verb && typeof raw.verb.id === 'string' ? raw.verb.id : '';
  }

  function resultExtensions(raw) {
    return isObject(raw.result) && isObject(raw.result.extensions) ? raw.result.extensions : {};
  }

  function contextExtensions(raw) {
    return isObject(raw.context) && isObject(raw.context.extensions) ? raw.context.extensions : {};
  }

  function selection(options, snapshot) {
    var opts = isObject(options) ? options : {};
    var sessionId = typeof opts.sessionId === 'string' ? opts.sessionId : 'all';
    if (sessionId === 'current') sessionId = typeof snapshot.currentSessionId === 'string' ? snapshot.currentSessionId : '';
    var categories = Array.isArray(opts.categories) ? opts.categories.filter(function (category) {
      return typeof category === 'string';
    }) : null;
    return { sessionId: sessionId, categories: categories };
  }

  function buildSafe(snapshot, options) {
    if (!isObject(snapshot) || !Array.isArray(snapshot.events)) {
      throw new Error('No anonymous learning data is available for this selection.');
    }
    var selected = selection(options, snapshot);
    var rawEvents = snapshot.events;
    var topics = Object.create(null);
    var responseCount = 0;
    var questionActiveTotal = 0;
    var selectedEventCount = 0;
    var ignoredEventCount = 0;
    var mode = null;
    var sessionIds = Object.create(null);

    function selectedSession(id) {
      return selected.sessionId === 'all' || String(id) === selected.sessionId;
    }

    function topicFor(name) {
      if (!topics[name]) topics[name] = emptyTopic(name);
      return topics[name];
    }

    rawEvents.forEach(function (raw) {
      if (!isObject(raw) || !isObject(raw.context)) { ignoredEventCount++; return; }
      var context = raw.context;
      if (!selectedSession(context.sessionId)) return;
      if (selected.categories && selected.categories.indexOf(context.category) < 0) return;
      selectedEventCount++;
      if (USED_CATEGORIES.indexOf(context.category) < 0) { ignoredEventCount++; return; }
      if (context.sessionId != null) sessionIds[String(context.sessionId)] = true;
      var contextExt = contextExtensions(raw);
      var resultExt = resultExtensions(raw);
      var topicName = enumValue(contextExt.topic, TOPICS);
      var verb = verbOf(raw);

      if (context.category === 'question' && verb === 'response-submitted' && topicName) {
        var topic = topicFor(topicName);
        topic.responses++;
        responseCount++;
        if (raw.result && raw.result.success === false) topic.mistakes++;
        var tier = enumValue(contextExt.tier, TIERS);
        if (tier) topic.tier = tier;
        var kind = enumValue(contextExt.kind, KINDS);
        if (kind) {
          if (!topic.byKind[kind]) topic.byKind[kind] = { responses: 0, mistakes: 0 };
          topic.byKind[kind].responses++;
          if (raw.result && raw.result.success === false) topic.byKind[kind].mistakes++;
        }
        if (resultExt.firstAttempt === true) {
          topic.firstAttempts++;
          if (raw.result && raw.result.success === true) topic.firstCorrect++;
        }
        if (finite(resultExt.activeMs) && resultExt.activeMs >= 0) {
          topic.activeTotal += resultExt.activeMs;
          topic.activeCount++;
          questionActiveTotal += resultExt.activeMs;
        }
        return;
      }

      if (context.category !== 'mastery' || !topicName) return;
      var mastery = topicFor(topicName);
      var nextMode = enumValue(contextExt.mode, ['elo', 'bkt']);
      if (nextMode) mode = nextMode;
      var masteryTier = enumValue(contextExt.tier, TIERS);
      if (masteryTier) mastery.tier = masteryTier;
      if (verb === 'estimate-updated') {
        if (finite(resultExt.eloAfter)) mastery.elo = clamp(resultExt.eloAfter, 0, 3000);
        if (finite(resultExt.bktAfter)) mastery.bkt = clamp(resultExt.bktAfter, 0, 1);
        if (finite(resultExt.predictionAfter)) mastery.prediction = clamp(resultExt.predictionAfter, 0, 1);
      } else if (verb === 'static-selection') {
        mastery.selections++;
        if (resultExt.bandHit === true) mastery.bandHits++;
        if (finite(resultExt.itemDifficulty)) {
          mastery.difficultyTotal += clamp(resultExt.itemDifficulty, 0, 3000);
          mastery.difficultyCount++;
        }
        if (mastery.prediction === null && finite(resultExt.prediction)) {
          mastery.prediction = clamp(resultExt.prediction, 0, 1);
        }
      }
    });

    var rawSessions = Array.isArray(snapshot.sessions) ? snapshot.sessions : [];
    var selectedSessions = rawSessions.filter(function (session) {
      return isObject(session) && selectedSession(session.id);
    });
    var activeTotal = selectedSessions.reduce(function (sum, session) {
      return sum + (finite(session.activeMs) && session.activeMs > 0 ? session.activeMs : 0);
    }, 0);
    var pausedTotal = selectedSessions.reduce(function (sum, session) {
      return sum + (finite(session.pausedMs) && session.pausedMs > 0 ? session.pausedMs : 0);
    }, 0);
    if (!selectedSessions.length) activeTotal = questionActiveTotal;
    var sessionCount = selectedSessions.length || Object.keys(sessionIds).length;

    var outputTopics = [];
    TOPICS.forEach(function (name) {
      var topic = topics[name];
      if (!topic || (!topic.responses && !topic.selections && topic.prediction === null && topic.elo === null && topic.bkt === null)) return;
      var out = { topic: name };
      if (topic.tier) out.tier = topic.tier;
      out.responses = countBucket(topic.responses);
      out.mistakes = countBucket(topic.mistakes);
      out.kinds = KINDS.filter(function (kind) {
        return topic.byKind[kind] && topic.byKind[kind].responses > 0;
      });
      if (topic.responses >= 5 && topic.mistakes > 0) {
        var weakest = null;
        var weakestRate = -1;
        KINDS.forEach(function (kind) {
          var stats = topic.byKind[kind];
          if (!stats || stats.responses < 5 || stats.mistakes <= 0) return;
          var rate = stats.mistakes / stats.responses;
          if (rate > weakestRate) { weakest = kind; weakestRate = rate; }
        });
        if (weakest) out.weakestKind = weakest;
      }
      if (topic.activeCount) out.activeTime = activeBucket(topic.activeTotal / topic.activeCount);
      if (topic.firstAttempts >= 5) out.firstAttemptAccuracy = round05(topic.firstCorrect / topic.firstAttempts);
      if (topic.prediction !== null) out.prediction = round05(topic.prediction);
      if (topic.elo !== null) out.elo = Math.round(clamp(topic.elo, 0, 3000) / 50) * 50;
      if (topic.bkt !== null) out.bkt = round05(topic.bkt);
      if (topic.difficultyCount) out.itemDifficulty = Math.round(clamp(topic.difficultyTotal / topic.difficultyCount, 0, 3000) / 50) * 50;
      if (topic.selections >= 5) out.bandHitRate = round05(topic.bandHits / topic.selections);
      outputTopics.push(out);
    });

    if (!outputTopics.length) {
      throw new Error('No anonymous learning data is available for this selection.');
    }
    var summary = {
      schema: SCHEMA,
      sessionCount: sessionBucket(sessionCount)
    };
    if (mode) summary.mode = mode;
    summary.activity = {
      responses: countBucket(responseCount),
      activeTime: activeBucket(activeTotal),
      pausedTime: pausedBucket(pausedTotal)
    };
    summary.topics = outputTopics;
    var text = JSON.stringify(summary, null, 2);
    var bytes = new TextEncoder().encode(text).length;
    if (bytes > MAX_BYTES) throw new Error('Anonymous summary exceeds the 4096-byte limit.');
    return {
      summary: summary,
      text: text,
      selectedEventCount: selectedEventCount,
      ignoredEventCount: ignoredEventCount,
      bytes: bytes
    };
  }

  S.SCHEMA = SCHEMA;
  S.MAX_BYTES = MAX_BYTES;
  S.build = function (snapshot, options) {
    try {
      return buildSafe(snapshot, options);
    } catch (error) {
      var message = error && error.message;
      if (message === 'No anonymous learning data is available for this selection.' ||
          message === 'Anonymous summary exceeds the 4096-byte limit.') {
        throw error;
      }
      throw new Error('Summary could not be built from this log.');
    }
  };
})();
