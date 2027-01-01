/* Pythomon — research data export: allowlisted JSON, CSV and TXT snapshots */
(function () {
  'use strict';

  var R = PM.researchExport = {};

  var CATEGORIES = [
    'session', 'question', 'feedback', 'mastery', 'reflection',
    'progression', 'collaboration', 'signal', 'system'
  ];
  var FORMATS = {
    json: { mime: 'application/json', ext: 'json' },
    csv: { mime: 'text/csv;charset=utf-8', ext: 'csv' },
    txt: { mime: 'text/plain;charset=utf-8', ext: 'txt' }
  };
  var SESSION_FIELDS = ['id', 'startAt', 'endAt', 'activeMs', 'pausedMs', 'startedAt', 'endedAt'];
  var OBJECT_FIELDS = ['id', 'type', 'questionId', 'topic', 'tier', 'kind', 'number', 'skill'];
  var RESULT_FIELDS = [
    'success', 'correct', 'completion', 'completed', 'score', 'passed', 'duration',
    'durationMs', 'ms', 'attempts', 'mistakes', 'mistakeKinds', 'hintUsed', 'skipped'
  ];
  var EXTENSION_FIELDS = [
    'durationMs', 'ms', 'timeMs', 'responseTimeMs', 'idleMs', 'activeMs', 'pausedMs',
    'duration', 'completion', 'completed', 'attempt', 'attempts', 'mistakes', 'mistakeKinds',
    'hintUsed', 'phase', 'mode', 'reason', 'signal', 'signalValue', 'signals',
    'heuristicSignals', 'questionId', 'topic', 'tier', 'kind', 'skill', 'rate',
    'zpd', 'band', 'score', 'success', 'correct', 'firstAttempt', 'selectedOption',
    'displayIndex', 'language', 'execution', 'elapsedMs', 'attemptHistory', 'source',
    'title', 'questionEventId', 'storyChapter', 'storyPurpose', 'retryOffered', 'branch', 'prediction', 'target',
    'bandLow', 'bandHigh', 'bandHit', 'distance', 'itemDifficulty', 'candidates',
    'eloBefore', 'eloAfter', 'bktBefore', 'bktAfter', 'predictionBefore',
    'predictionAfter', 'curriculumTarget', 'rankingDistance', 'metadataAvailable',
    'origin', 'noteLength', 'lessonId', 'badgeCount', 'moveKinds', 'targetRate',
    'done', 'seen', 'total', 'role', 'move', 'damage', 'previousAttempts',
    'format', 'sessionId', 'categories', 'includeResponseText', 'eventCount', 'scope',
    'modelCount', 'accepted', 'rejected', 'targetCount'
  ];
  var RESPONSE_KEYS = ['response', 'answer', 'responseText', 'answerText'];
  var ARRAY_FIELDS = ['mistakeKinds', 'signals', 'heuristicSignals', 'moveKinds', 'categories'];
  var STRUCTURED_FIELDS = ['execution', 'candidates', 'attemptHistory'];
  var PRIVATE_KEY = /(api[_-]?key|secret|password|token|authori[sz]ation|endpoint|player[_-]?name|student[_-]?name|user[_-]?name|real[_-]?name|full[_-]?name|display[_-]?name|learner[_-]?name)/i;
  var FORMULA_RE = /^[\s\u0000-\u001F\u007F-\u009F\u2028\u2029\uFEFF\u200B-\u200D]*[=+\-@]/;

  function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function isPrimitive(value) {
    return typeof value === 'string' || typeof value === 'number' ||
      typeof value === 'boolean';
  }

  function finiteNumber(value) {
    return typeof value === 'number' && isFinite(value);
  }

  function cleanStructured(value, depth) {
    if (value === null || value === undefined || depth > 6) return undefined;
    if (isPrimitive(value)) {
      if (typeof value === 'string' && /^\s*bearer\s+/i.test(value)) return '[redacted]';
      return value;
    }
    if (Array.isArray(value)) {
      return value.slice(0, 200).map(function (item) {
        return cleanStructured(item, depth + 1);
      }).filter(function (item) { return item !== undefined; });
    }
    var out = {};
    Object.keys(value).slice(0, 60).forEach(function (key) {
      if (PRIVATE_KEY.test(key)) return;
      var clean = cleanStructured(value[key], depth + 1);
      if (clean !== undefined) out[key] = clean;
    });
    return out;
  }

  function cleanValue(value, field) {
    if (value === null || value === undefined) return undefined;
    if (ARRAY_FIELDS.indexOf(field) >= 0 && Array.isArray(value)) {
      return value.filter(isPrimitive).slice(0, 100);
    }
    if (STRUCTURED_FIELDS.indexOf(field) >= 0) return cleanStructured(value, 0);
    return isPrimitive(value) ? value : undefined;
  }

  function pick(source, fields) {
    var out = {};
    if (!isObject(source)) return out;
    for (var i = 0; i < fields.length; i++) {
      var field = fields[i];
      if (!Object.prototype.hasOwnProperty.call(source, field)) continue;
      var value = cleanValue(source[field], field);
      if (value !== undefined) out[field] = value;
    }
    return out;
  }

  function nonEmpty(obj) {
    return obj && Object.keys(obj).length > 0;
  }

  function token(value, fallback) {
    var s = value === null || value === undefined ? '' : String(value);
    s = s.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    return s || fallback;
  }

  function timeValue(value) {
    if (finiteNumber(value)) return value;
    if (typeof value === 'string' && value) {
      var parsed = Date.parse(value);
      return isFinite(parsed) ? parsed : -Infinity;
    }
    return -Infinity;
  }

  function actorName(raw) {
    if (isPrimitive(raw)) return raw;
    if (!isObject(raw)) return undefined;
    if (isObject(raw.account) && isPrimitive(raw.account.name) && raw.account.name !== '') {
      return raw.account.name;
    }
    return isPrimitive(raw.id) && raw.id !== '' ? raw.id : undefined;
  }

  function verbDisplay(raw) {
    if (isPrimitive(raw)) return raw;
    if (!isObject(raw)) return undefined;
    if (isObject(raw.display)) {
      if (isPrimitive(raw.display['en-US'])) return raw.display['en-US'];
      if (isPrimitive(raw.display.en)) return raw.display.en;
      var keys = Object.keys(raw.display);
      for (var i = 0; i < keys.length; i++) {
        if (isPrimitive(raw.display[keys[i]])) return raw.display[keys[i]];
      }
    } else if (isPrimitive(raw.display)) {
      return raw.display;
    }
    return isPrimitive(raw.id) ? raw.id : undefined;
  }

  function verbId(raw) {
    return isObject(raw) && isPrimitive(raw.id) ? raw.id : undefined;
  }

  function sanitizeSessions(rawSessions) {
    var sessions = [];
    if (!Array.isArray(rawSessions)) return sessions;
    for (var i = 0; i < rawSessions.length; i++) {
      var raw = rawSessions[i];
      if (!isObject(raw) || !isPrimitive(raw.id) || raw.id === '') continue;
      var picked = pick(raw, SESSION_FIELDS);
      if (picked.startAt === undefined && raw.startedAt !== undefined) {
        var started = cleanValue(raw.startedAt, 'startAt');
        if (started !== undefined) picked.startAt = started;
      }
      if (picked.endAt === undefined && Object.prototype.hasOwnProperty.call(raw, 'endedAt')) {
        var ended = raw.endedAt === null ? null : cleanValue(raw.endedAt, 'endAt');
        if (ended !== undefined) picked.endAt = ended;
      }
      delete picked.startedAt;
      delete picked.endedAt;
      if (finiteNumber(picked.activeMs)) picked.activeMs = Math.max(0, Math.round(picked.activeMs));
      if (finiteNumber(picked.pausedMs)) picked.pausedMs = Math.max(0, Math.round(picked.pausedMs));
      sessions.push(picked);
    }
    return sessions;
  }

  function findResponse(event, ctx) {
    var sources = [
      event, event.result,
      isObject(event.result) ? event.result.extensions : null,
      ctx.extensions
    ];
    for (var s = 0; s < sources.length; s++) {
      var source = sources[s];
      if (!isObject(source)) continue;
      for (var k = 0; k < RESPONSE_KEYS.length; k++) {
        var key = RESPONSE_KEYS[k];
        if (!Object.prototype.hasOwnProperty.call(source, key)) continue;
        var value = source[key];
        if (isPrimitive(value)) return String(value);
        if (Array.isArray(value) && value.every(isPrimitive)) {
          return value.map(String).join('\n');
        }
      }
    }
    return null;
  }

  function sanitizeEvent(raw, category, ctx, includeResponseText) {
    var record = {
      id: isPrimitive(raw.id) ? raw.id : undefined,
      timestamp: isPrimitive(raw.timestamp) ? raw.timestamp : undefined,
      actor: actorName(raw.actor),
      verb: verbDisplay(raw.verb),
      verbId: verbId(raw.verb),
      category: category,
      sessionId: isPrimitive(ctx.sessionId) ? ctx.sessionId : undefined
    };
    if (record.verbId === undefined) delete record.verbId;
    var object = pick(raw.object, OBJECT_FIELDS);
    var result = pick(raw.result, RESULT_FIELDS);
    var extensions = pick(ctx.extensions, EXTENSION_FIELDS);
    if (isObject(raw.result)) {
      var resultExtensions = pick(raw.result.extensions, EXTENSION_FIELDS);
      Object.keys(resultExtensions).forEach(function (key) {
        extensions[key] = resultExtensions[key];
      });
    }
    if (isObject(extensions.execution) && !includeResponseText) {
      var execution = extensions.execution;
      var tests = Array.isArray(execution.tests) ? execution.tests : [];
      extensions.execution = {
        timeout: execution.timeout === true,
        testCount: tests.length,
        passedCount: tests.filter(function (test) { return test && test.pass === true; }).length
      };
    }
    if (nonEmpty(object)) record.object = object;
    if (nonEmpty(result)) record.result = result;
    if (nonEmpty(extensions)) record.extensions = extensions;
    if (includeResponseText) {
      var response = findResponse(raw, ctx);
      if (response !== null) record.responseText = response;
    }
    return record;
  }

  function resolveCurrentSessionId(snapshot, sessions, rawEvents) {
    if (isPrimitive(snapshot.currentSessionId) && snapshot.currentSessionId !== '') {
      return String(snapshot.currentSessionId);
    }
    var bestOpen = null;
    var bestAny = null;
    for (var i = 0; i < sessions.length; i++) {
      var s = sessions[i];
      if (s.endAt === undefined || s.endAt === null || s.endAt === '') {
        if (!bestOpen || timeValue(s.startAt) >= timeValue(bestOpen.startAt)) bestOpen = s;
      }
      if (!bestAny || timeValue(s.startAt) >= timeValue(bestAny.startAt)) bestAny = s;
    }
    if (bestOpen) return String(bestOpen.id);
    if (bestAny) return String(bestAny.id);
    var latest = null;
    var latestTime = -Infinity;
    for (var j = 0; j < rawEvents.length; j++) {
      var ev = rawEvents[j];
      if (!isObject(ev) || !isObject(ev.context) || !isPrimitive(ev.context.sessionId)) continue;
      var t = timeValue(ev.timestamp);
      if (t >= latestTime) { latestTime = t; latest = String(ev.context.sessionId); }
    }
    return latest;
  }

  function normalizeOptions(options) {
    var raw = isObject(options) ? options : {};
    var format = raw.format === undefined ? 'json' : String(raw.format).toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(FORMATS, format)) {
      throw new Error('Unsupported export format: ' + raw.format);
    }
    var sessionId = raw.sessionId === undefined || raw.sessionId === null || raw.sessionId === ''
      ? 'all' : String(raw.sessionId);
    var categories;
    if (raw.categories === undefined) {
      categories = CATEGORIES.slice();
    } else if (!Array.isArray(raw.categories)) {
      throw new Error('Categories must be an array of category names.');
    } else if (raw.categories.length === 0) {
      throw new Error('Empty selection: choose at least one category to export.');
    } else {
      categories = [];
      for (var i = 0; i < raw.categories.length; i++) {
        var category = String(raw.categories[i]);
        if (CATEGORIES.indexOf(category) < 0) {
          throw new Error('Unsupported export category: ' + raw.categories[i]);
        }
        if (categories.indexOf(category) < 0) categories.push(category);
      }
    }
    return {
      format: format,
      sessionId: sessionId,
      categories: categories,
      includeResponseText: raw.includeResponseText === true
    };
  }

  function fieldOf(record, keys) {
    var sources = [record.object, record.result, record.extensions, record];
    for (var s = 0; s < sources.length; s++) {
      var source = sources[s];
      if (!isObject(source)) continue;
      for (var k = 0; k < keys.length; k++) {
        if (source[keys[k]] !== undefined && isPrimitive(source[keys[k]])) {
          return source[keys[k]];
        }
      }
    }
    return undefined;
  }

  function mistakeKindsOf(record) {
    var sources = [record.result, record.extensions, record.object, record];
    for (var s = 0; s < sources.length; s++) {
      var source = sources[s];
      if (isObject(source) && Array.isArray(source.mistakeKinds)) {
        return source.mistakeKinds.filter(isPrimitive).map(String).join('; ');
      }
    }
    return '';
  }

  function parseIsoDuration(text) {
    var match = /^P(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)?$/i.exec(text);
    if (!match) return undefined;
    if (match[1] === undefined && match[2] === undefined &&
        match[3] === undefined && match[4] === undefined) return undefined;
    var days = parseFloat(match[1] || '0');
    var hours = parseFloat(match[2] || '0');
    var minutes = parseFloat(match[3] || '0');
    var seconds = parseFloat(match[4] || '0');
    return Math.round(((days * 24 + hours) * 60 + minutes) * 60 * 1000 + seconds * 1000);
  }

  function durationMsOf(record) {
    var direct = fieldOf(record, ['durationMs', 'elapsedMs', 'ms', 'timeMs', 'responseTimeMs']);
    if (finiteNumber(direct)) return direct;
    var raw = fieldOf(record, ['duration']);
    if (finiteNumber(raw)) return raw;
    if (typeof raw === 'string') return parseIsoDuration(raw);
    return undefined;
  }

  function flatRow(record) {
    return {
      eventId: record.id,
      timestamp: record.timestamp,
      sessionId: record.sessionId,
      actor: record.actor,
      verb: record.verb,
      category: record.category,
      questionId: fieldOf(record, ['questionId']),
      topic: fieldOf(record, ['topic']),
      tier: fieldOf(record, ['tier']),
      kind: fieldOf(record, ['kind']),
      success: fieldOf(record, ['success']),
      correct: fieldOf(record, ['correct']),
      completion: fieldOf(record, ['completion', 'completed']),
      score: fieldOf(record, ['score']),
      durationMs: durationMsOf(record),
      activeMs: fieldOf(record, ['activeMs']),
      pausedMs: fieldOf(record, ['pausedMs']),
      duration: fieldOf(record, ['duration']),
      attempts: fieldOf(record, ['attempts']),
      mistakes: fieldOf(record, ['mistakes']),
      mistakeKinds: mistakeKindsOf(record),
      hintUsed: fieldOf(record, ['hintUsed']),
      details: record.extensions,
      responseText: record.responseText
    };
  }

  var CSV_COLUMNS = [
    'eventId', 'timestamp', 'sessionId', 'actor', 'verb', 'category',
    'questionId', 'topic', 'tier', 'kind', 'success', 'correct', 'completion',
    'score', 'durationMs', 'activeMs', 'pausedMs', 'duration', 'attempts', 'mistakes', 'mistakeKinds',
    'hintUsed', 'details'
  ];

  function csvCell(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'boolean') return value ? 'true' : 'false';
    if (typeof value === 'number') return isFinite(value) ? String(value) : '';
    var text = typeof value === 'object' ? JSON.stringify(value) : String(value);
    if (FORMULA_RE.test(text)) text = "'" + text;
    if (/[",\r\n\u0000-\u001F\u007F]/.test(text) || /^\s|\s$/.test(text)) {
      text = '"' + text.replace(/"/g, '""') + '"';
    }
    return text;
  }

  function buildCsv(records, includeResponseText) {
    var columns = CSV_COLUMNS.slice();
    if (includeResponseText) columns.push('responseText');
    var lines = [columns.join(',')];
    for (var i = 0; i < records.length; i++) {
      var row = flatRow(records[i]);
      var cells = [];
      for (var c = 0; c < columns.length; c++) cells.push(csvCell(row[columns[c]]));
      lines.push(cells.join(','));
    }
    return lines.join('\r\n') + '\r\n';
  }

  function formatTime(value) {
    if (finiteNumber(value)) {
      var date = new Date(value);
      return isFinite(date.getTime()) ? date.toISOString() : String(value);
    }
    return value === undefined || value === null ? 'unknown' : String(value);
  }

  function formatDuration(value) {
    if (!finiteNumber(value)) return 'unknown';
    return Math.round(value) + 'ms';
  }

  function yesNoUnknown(value) {
    return value === true ? 'yes' : value === false ? 'no' : 'unknown';
  }

  function heuristicSignals(record) {
    var signals = [];
    var correct = fieldOf(record, ['correct']);
    var success = fieldOf(record, ['success']);
    var failed = correct === false || success === false;
    var duration = durationMsOf(record);
    var attempts = fieldOf(record, ['attempts']);
    var mistakes = fieldOf(record, ['mistakes']);
    var hintUsed = fieldOf(record, ['hintUsed']);

    if (failed) signals.push('incorrect response');
    if (finiteNumber(attempts) && attempts > 1) signals.push('retried (' + attempts + ' attempts)');
    if (finiteNumber(mistakes) && mistakes > 0) signals.push('mistakes recorded (' + mistakes + ')');
    if ((finiteNumber(mistakes) && mistakes >= 3) || (finiteNumber(attempts) && attempts >= 3)) {
      signals.push('repeated errors');
    }
    if (finiteNumber(duration) && duration >= 60000) {
      signals.push('long duration (' + Math.round(duration) + 'ms)');
    }
    if (finiteNumber(duration) && duration > 0 && duration <= 1500 && failed) {
      signals.push('fast incorrect answer');
    }
    if (hintUsed === true) signals.push('hint used');

    var extra = [];
    if (isObject(record.extensions)) {
      var supplied = record.extensions.signals !== undefined
        ? record.extensions.signals : record.extensions.heuristicSignals;
      if (Array.isArray(supplied)) {
        extra = supplied.filter(isPrimitive).map(String);
      } else if (isPrimitive(supplied)) {
        extra = [String(supplied)];
      }
      if (isPrimitive(record.extensions.signal)) extra.push(String(record.extensions.signal));
    }
    for (var i = 0; i < extra.length; i++) {
      if (signals.indexOf(extra[i]) < 0) signals.push(extra[i]);
    }
    return signals;
  }

  function eventSummary(record) {
    var parts = [];
    var questionId = fieldOf(record, ['questionId']);
    var topic = fieldOf(record, ['topic']);
    var tier = fieldOf(record, ['tier']);
    var kind = fieldOf(record, ['kind']);
    var correct = fieldOf(record, ['correct']);
    var success = fieldOf(record, ['success']);
    var completion = fieldOf(record, ['completion', 'completed']);
    var score = fieldOf(record, ['score']);
    var duration = durationMsOf(record);
    var rawDuration = fieldOf(record, ['duration']);
    var attempts = fieldOf(record, ['attempts']);
    var mistakes = fieldOf(record, ['mistakes']);
    var hintUsed = fieldOf(record, ['hintUsed']);
    var kinds = mistakeKindsOf(record);

    if (questionId !== undefined) parts.push('question=' + questionId);
    if (topic !== undefined) parts.push('topic=' + topic);
    if (tier !== undefined) parts.push('tier=' + tier);
    if (kind !== undefined) parts.push('kind=' + kind);
    if (correct !== undefined) parts.push('correct=' + correct);
    if (success !== undefined) parts.push('success=' + success);
    if (completion !== undefined) parts.push('completion=' + completion);
    if (score !== undefined) parts.push('score=' + score);
    if (rawDuration !== undefined) {
      if (finiteNumber(rawDuration)) parts.push('duration=' + formatDuration(rawDuration));
      else if (duration !== undefined) parts.push('duration=' + rawDuration + ' (' + formatDuration(duration) + ')');
      else parts.push('duration=' + rawDuration);
    } else if (duration !== undefined) {
      parts.push('duration=' + formatDuration(duration));
    }
    var active = fieldOf(record, ['activeMs']);
    var paused = fieldOf(record, ['pausedMs']);
    if (active !== undefined) parts.push('active=' + formatDuration(active));
    if (paused !== undefined) parts.push('paused=' + formatDuration(paused));
    if (attempts !== undefined) parts.push('attempts=' + attempts);
    if (mistakes !== undefined) parts.push('mistakes=' + mistakes);
    if (kinds) parts.push('mistakeKinds=' + kinds);
    if (hintUsed !== undefined) parts.push('hintUsed=' + hintUsed);
    return parts.length ? ' ' + parts.join(' ') : '';
  }

  function buildTxt(participantId, metadata, sessions, records, includeResponseText) {
    var lines = [];
    lines.push('Pythomon research export');
    lines.push('Schema version: ' + metadata.schemaVersion);
    lines.push('Participant: ' + (participantId || 'anonymous'));
    lines.push('Session filter: ' + metadata.sessionFilter +
      (metadata.resolvedSessionId ? ' (' + metadata.resolvedSessionId + ')' : ''));
    lines.push('Categories: ' + metadata.categories.join(', '));
    lines.push('Events: ' + metadata.eventCount);
    lines.push('Dropped events: ' + metadata.droppedEvents);
    lines.push('Storage available: ' + yesNoUnknown(metadata.storageAvailable));
    lines.push('Response text included: ' + (includeResponseText ? 'yes' : 'no'));
    lines.push('Signals are heuristic action patterns. They do not measure emotions.');
    for (var w = 0; w < metadata.warnings.length; w++) {
      lines.push('Warning: ' + metadata.warnings[w]);
    }

    lines.push('');
    lines.push('Sessions:');
    if (!sessions.length) lines.push('  (none selected)');
    for (var s = 0; s < sessions.length; s++) {
      var session = sessions[s];
      var end = session.endAt === undefined || session.endAt === null || session.endAt === ''
        ? 'open' : formatTime(session.endAt);
      lines.push('  Session ' + session.id + ': start=' + formatTime(session.startAt) +
        ' end=' + end +
        ' active=' + formatDuration(session.activeMs) +
        ' paused=' + formatDuration(session.pausedMs));
    }

    var groups = [];
    var byId = {};
    function groupFor(id) {
      var key = id === undefined || id === null ? '(no session)' : String(id);
      if (!byId[key]) {
        byId[key] = { id: key, records: [] };
        groups.push(byId[key]);
      }
      return byId[key];
    }
    for (var i = 0; i < sessions.length; i++) {
      var selectedId = String(sessions[i].id);
      if (!byId[selectedId]) {
        byId[selectedId] = { id: selectedId, records: [] };
        groups.push(byId[selectedId]);
      }
    }
    for (var r = 0; r < records.length; r++) groupFor(records[r].sessionId).records.push(records[r]);

    for (var g = 0; g < groups.length; g++) {
      var group = groups[g];
      if (!group.records.length && sessions.length && g < sessions.length &&
          !records.some(function (rec) { return String(rec.sessionId) === group.id; })) {
        lines.push('');
        lines.push('Session ' + group.id + ': (no exported events)');
        continue;
      }
      lines.push('');
      lines.push('Session ' + group.id + ':');
      for (var e = 0; e < group.records.length; e++) {
        var record = group.records[e];
        var head = '  [' + formatTime(record.timestamp) + '] ' + record.category + ' ' +
          (record.actor || '-') + ' ' + (record.verb || '-');
        lines.push(head + eventSummary(record));
        var signals = heuristicSignals(record);
        lines.push('    signals: ' + (signals.length ? signals.join('; ') : 'none'));
        if (includeResponseText && record.responseText !== undefined) {
          lines.push('    response: ' + record.responseText);
        }
      }
    }
    return lines.join('\n') + '\n';
  }

  R.buildExport = function (snapshot, options) {
    if (!isObject(snapshot)) throw new Error('Export snapshot is required.');
    var opts = normalizeOptions(options);
    var rawSessions = Array.isArray(snapshot.sessions) ? snapshot.sessions : [];
    var rawEvents = Array.isArray(snapshot.events) ? snapshot.events : [];
    var sessions = sanitizeSessions(rawSessions);
    var participantId = isPrimitive(snapshot.participantId) && snapshot.participantId !== ''
      ? String(snapshot.participantId) : null;

    var sessionFilter = opts.sessionId === 'all'
      ? 'all' : (opts.sessionId === 'current' ? 'current' : 'specific');
    var resolvedSessionId = null;
    if (sessionFilter === 'current') {
      resolvedSessionId = resolveCurrentSessionId(snapshot, sessions, rawEvents);
      if (resolvedSessionId === null) {
        throw new Error('Empty selection: no current session was found.');
      }
    } else if (sessionFilter === 'specific') {
      resolvedSessionId = opts.sessionId;
    }

    if (resolvedSessionId !== null) {
      var sessionExists = sessions.some(function (s) { return String(s.id) === resolvedSessionId; });
      var eventExists = rawEvents.some(function (ev) {
        return isObject(ev) && isObject(ev.context) &&
          String(ev.context.sessionId) === resolvedSessionId;
      });
      if (!sessionExists && !eventExists) {
        throw new Error('Empty selection: session "' + resolvedSessionId + '" was not found.');
      }
    }

    var selectedSessions = sessionFilter === 'all'
      ? sessions
      : sessions.filter(function (s) { return String(s.id) === resolvedSessionId; });
    var selectedCategories = opts.categories;
    var records = [];
    var responseCount = 0;
    var unrecognizedCategories = 0;
    var recognized = [];

    for (var i = 0; i < rawEvents.length; i++) {
      var raw = rawEvents[i];
      if (!isObject(raw)) continue;
      var ctx = isObject(raw.context) ? raw.context : {};
      var category = isPrimitive(ctx.category) ? String(ctx.category) : '';
      if (CATEGORIES.indexOf(category) < 0) {
        unrecognizedCategories++;
        continue;
      }
      recognized.push({ raw: raw, ctx: ctx, category: category });
      if (selectedCategories.indexOf(category) < 0) continue;
      if (resolvedSessionId !== null && String(ctx.sessionId) !== resolvedSessionId) continue;
      var record = sanitizeEvent(raw, category, ctx, opts.includeResponseText);
      if (opts.includeResponseText && record.responseText !== undefined) responseCount++;
      records.push(record);
    }

    if (records.length === 0) {
      throw new Error('Empty selection: no events match the selected export filters.');
    }

    var droppedEvents = finiteNumber(snapshot.droppedEvents)
      ? Math.max(0, Math.floor(snapshot.droppedEvents)) : 0;
    var storageAvailable = typeof snapshot.storageAvailable === 'boolean'
      ? snapshot.storageAvailable : null;
    var schemaVersion = finiteNumber(snapshot.schemaVersion) ? snapshot.schemaVersion : 1;

    var warnings = [];
    if (opts.includeResponseText) {
      warnings.push(responseCount > 0
        ? 'Response text was included for ' + responseCount + ' event(s). Review the file before sharing.'
        : 'Response text was requested, but no response text was present.');
    }
    if (droppedEvents > 0) {
      warnings.push(droppedEvents + ' dropped event(s) were reported by the recorder and are not included.');
    }
    if (storageAvailable === false) {
      warnings.push('Browser storage was unavailable during recording; the export may be incomplete.');
    }
    if (unrecognizedCategories > 0) {
      warnings.push(unrecognizedCategories +
        ' event(s) with an unrecognized category were excluded.');
    }

    var metadata = {
      schemaVersion: schemaVersion,
      format: opts.format,
      sessionFilter: sessionFilter,
      sessionId: sessionFilter === 'all' ? 'all' : resolvedSessionId,
      resolvedSessionId: resolvedSessionId,
      sessionIds: selectedSessions.map(function (s) { return String(s.id); }),
      categories: selectedCategories.slice(),
      includeResponseText: opts.includeResponseText,
      eventCount: records.length,
      droppedEvents: droppedEvents,
      storageAvailable: storageAvailable,
      warnings: warnings.slice()
    };

    var format = FORMATS[opts.format];
    var text;
    if (opts.format === 'json') {
      text = JSON.stringify({
        schemaVersion: schemaVersion,
        participantId: participantId,
        metadata: metadata,
        sessions: selectedSessions,
        events: records,
        droppedEvents: droppedEvents,
        storageAvailable: storageAvailable
      }, null, 2);
    } else if (opts.format === 'csv') {
      text = buildCsv(records, opts.includeResponseText);
    } else {
      text = buildTxt(participantId, metadata, selectedSessions, records, opts.includeResponseText);
    }

    var sessionTag = sessionFilter === 'all'
      ? 'all' : token(resolvedSessionId || sessionFilter, sessionFilter);
    var filename = 'pythomon-research-' + token(participantId, 'anonymous') + '-' +
      sessionTag + '.' + format.ext;

    return {
      filename: filename,
      mime: format.mime,
      text: text,
      count: records.length,
      warnings: warnings.slice(),
      metadata: metadata
    };
  };
})();
