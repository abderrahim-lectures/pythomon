/* Pythomon — browser-local xAPI-like research event log. No network. */
(function () {
  'use strict';

  var R = PM.research = {};
  var STORE_KEY = 'pythomon.research.v1';
  var ACTOR_HOMEPAGE = 'https://github.com/abderrahim-lectures/pythomon';
  var SCHEMA_VERSION = 1;
  var MAX_EVENTS = 2000;
  var MAX_SESSIONS = 50;
  var MAX_RESPONSE = 4000;
  var RAPID_RETRY_MS = 3000;
  var RAPID_RETRY_MIN = 2;
  var REPEATED_WRONG_MIN = 3;
  var LONG_PAUSE_MS = 120000;
  var ABANDON_MS = 600000;

  var SESSION_VERBS = { paused: true, resumed: true };
  var TOP_KEYS = {
    object: true, objectId: true, objectType: true, type: true,
    extensions: true, contextExtensions: true, context: true,
    success: true, completion: true, response: true, duration: true,
    timestamp: true, result: true
  };
  var RESULT_KEYS = {
    success: true, completion: true, duration: true, response: true, extensions: true
  };

  var SECRET_KEY = /(api[_-]?key|ai[_-]?key|^key$|secret|password|passwd|token|authori[sz]ation|^auth$|bearer|endpoint|base[_-]?url|api[_-]?url|^url$|player[_-]?name|student[_-]?name|user[_-]?name|username|real[_-]?name|full[_-]?name|display[_-]?name|learner[_-]?name|nick[_-]?name|^name$|^player$|^student$)/i;

  var state = null;
  var storageMode = 'memory';
  var initialized = false;
  var hasStoredCopy = false;

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function finite(v) {
    return typeof v === 'number' && isFinite(v);
  }

  function clip(s, n) {
    s = String(s == null ? '' : s);
    return s.length > n ? s.slice(0, n) : s;
  }

  function clone(value) {
    if (value == null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(clone);
    var out = {};
    Object.keys(value).forEach(function (k) { out[k] = clone(value[k]); });
    return out;
  }

  function randomId() {
    var c = typeof globalThis !== 'undefined' ? globalThis.crypto : null;
    try {
      if (c && typeof c.randomUUID === 'function') return c.randomUUID();
    } catch (e) {}
    var bytes = [];
    try {
      if (c && typeof c.getRandomValues === 'function') {
        var arr = new Uint8Array(16);
        c.getRandomValues(arr);
        for (var i = 0; i < 16; i++) bytes.push(arr[i]);
      } else {
        throw new Error('no crypto');
      }
    } catch (e) {
      for (var j = 0; j < 16; j++) bytes.push(Math.floor(Math.random() * 256));
    }
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    var hex = bytes.map(function (b) { return (b + 0x100).toString(16).slice(1); }).join('');
    return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' +
      hex.slice(16, 20) + '-' + hex.slice(20);
  }

  function maskString(s) {
    if (/^\s*bearer\s+/i.test(s)) return '[redacted]';
    if (/\b(?:sk|pk|rk)-[A-Za-z0-9_-]{8,}\b/.test(s)) return '[redacted]';
    if (/\bAIza[0-9A-Za-z_-]{20,}\b/.test(s)) return '[redacted]';
    return s;
  }

  function sanitize(value, depth) {
    if (value == null) return value;
    if (typeof value === 'string') return clip(maskString(value), MAX_RESPONSE);
    if (typeof value !== 'object') return value;
    if (depth > 8) return '[truncated]';
    if (Array.isArray(value)) {
      var arr = [];
      value.forEach(function (item) {
        var clean = sanitize(item, depth + 1);
        if (clean !== undefined) arr.push(clean);
      });
      return arr;
    }
    var out = {};
    Object.keys(value).forEach(function (key) {
      if (SECRET_KEY.test(key)) return;
      var clean = sanitize(value[key], depth + 1);
      if (clean !== undefined) out[key] = clean;
    });
    return out;
  }

  function cleanExtensions(value) {
    var clean = sanitize(value, 0);
    if (!clean || typeof clean !== 'object' || Array.isArray(clean)) return {};
    return clean;
  }

  function toMs(ts, fallback) {
    if (finite(ts)) return ts;
    if (typeof ts === 'string') {
      var parsed = Date.parse(ts);
      if (isFinite(parsed)) return parsed;
    }
    return fallback;
  }

  function nowAt(at) {
    return finite(at) ? at : Date.now();
  }

  function toIso(at) {
    var d = new Date(at);
    return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
  }

  function eventMs(event) {
    if (!event) return 0;
    if (finite(event.timestamp)) return event.timestamp;
    var parsed = Date.parse(event.timestamp);
    return isFinite(parsed) ? parsed : 0;
  }

  function verbKey(event) {
    if (!event || !event.verb) return '';
    var raw = event.verb.id != null ? event.verb.id : event.verb.display;
    raw = String(raw == null ? '' : raw).split(/[\/#:]/).pop();
    return raw.toLowerCase();
  }

  function freshState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      participantId: randomId(),
      sessions: [],
      events: [],
      droppedEvents: 0,
      currentSessionId: null
    };
  }

  function usableStore(store) {
    return store && typeof store.getItem === 'function' &&
      typeof store.setItem === 'function';
  }

  function readRaw() {
    try {
      var store = typeof globalThis !== 'undefined' ? globalThis.localStorage : null;
      if (!usableStore(store)) { storageMode = 'memory'; return null; }
      var raw = store.getItem(STORE_KEY);
      hasStoredCopy = raw != null;
      storageMode = 'localStorage';
      return raw;
    } catch (e) {
      storageMode = 'memory';
      return null;
    }
  }

  function writeRaw(raw) {
    try {
      var store = typeof globalThis !== 'undefined' ? globalThis.localStorage : null;
      if (!usableStore(store)) { storageMode = 'memory'; return false; }
      store.setItem(STORE_KEY, raw);
      hasStoredCopy = true;
      storageMode = 'localStorage';
      return true;
    } catch (e) {
      storageMode = 'memory';
      return false;
    }
  }

  function normalizeReason(reason) {
    var text = clip(maskString(String(reason == null || reason === '' ? 'manual' : reason)), 64);
    return text || 'manual';
  }

  function normalizeSession(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var id = typeof raw.id === 'string' && raw.id ? clip(raw.id, 100) : randomId();
    var startedAt = finite(raw.startedAt) ? raw.startedAt : Date.now();
    var endedAt = finite(raw.endedAt) ? Math.max(startedAt, raw.endedAt) : null;
    var pausedTotal = finite(raw.pausedTotal) && raw.pausedTotal > 0 ? raw.pausedTotal : 0;
    var pausedSince = finite(raw.pausedSince) ? raw.pausedSince : null;
    var pauseReasons = {};
    if (raw.pauseReasons && typeof raw.pauseReasons === 'object' && !Array.isArray(raw.pauseReasons)) {
      Object.keys(raw.pauseReasons).forEach(function (key) {
        if (SECRET_KEY.test(key)) return;
        var at = raw.pauseReasons[key];
        if (finite(at)) pauseReasons[clip(key, 64)] = at;
      });
    }
    return {
      id: id,
      startedAt: startedAt,
      endedAt: endedAt,
      pausedTotal: pausedTotal,
      pausedSince: pausedSince,
      pauseReasons: pauseReasons
    };
  }

  function actorFor(participantId) {
    return {
      objectType: 'Agent',
      account: { homePage: ACTOR_HOMEPAGE, name: participantId }
    };
  }

  function normalizeEvent(raw, participantId) {
    if (!raw || typeof raw !== 'object') return null;
    var clean = sanitize(clone(raw), 0);
    if (!clean || typeof clean !== 'object') return null;
    if (!clean.id) clean.id = randomId();
    if (!clean.timestamp) clean.timestamp = new Date().toISOString();
    clean.actor = actorFor(participantId);
    return clean;
  }

  function findSession(target, id) {
    if (!target || !id) return null;
    for (var i = 0; i < target.sessions.length; i++) {
      if (target.sessions[i].id === id) return target.sessions[i];
    }
    return null;
  }

  function normalizeStore(raw) {
    if (!raw || typeof raw !== 'object') return freshState();
    var out = freshState();
    out.participantId = typeof raw.participantId === 'string' && raw.participantId
      ? clip(raw.participantId, 100)
      : out.participantId;
    out.sessions = Array.isArray(raw.sessions)
      ? raw.sessions.map(normalizeSession).filter(Boolean).slice(-MAX_SESSIONS)
      : [];
    out.events = Array.isArray(raw.events)
      ? raw.events.map(function (event) { return normalizeEvent(event, out.participantId); }).filter(Boolean)
      : [];
    out.droppedEvents = finite(raw.droppedEvents) && raw.droppedEvents > 0 ? Math.floor(raw.droppedEvents) : 0;
    var excessEvents = out.events.length - MAX_EVENTS;
    if (excessEvents > 0) {
      out.events.splice(0, excessEvents);
      out.droppedEvents += excessEvents;
    }
    out.currentSessionId = typeof raw.currentSessionId === 'string' ? raw.currentSessionId : null;
    var current = findSession(out, out.currentSessionId);
    if (!current || current.endedAt != null) out.currentSessionId = null;
    return out;
  }

  function save() {
    writeRaw(JSON.stringify(state));
  }

  function init() {
    var raw = readRaw();
    if (raw != null) {
      var parsed = null;
      try { parsed = JSON.parse(raw); } catch (e) { parsed = null; }
      state = normalizeStore(parsed);
    } else if (storageMode === 'localStorage') {
      state = freshState();
    } else if (!initialized || !state) {
      state = freshState();
    }
    if (!initialized) {
      var orphaned = getCurrent();
      if (orphaned) {
        var lastActivity = orphaned.startedAt;
        state.events.forEach(function (event) {
          if (!event.context || event.context.sessionId !== orphaned.id) return;
          lastActivity = Math.max(lastActivity, eventMs(event));
        });
        // A crash has no pagehide event. End at the last recorded action so
        // time away from the page is never counted as active learning time.
        endSession(lastActivity);
      }
    }
    initialized = true;
    return status();
  }

  function sessionElapsed(session, at) {
    if (!session) return 0;
    var end = session.endedAt != null ? session.endedAt : nowAt(at);
    var span = end - session.startedAt;
    return span > 0 ? span : 0;
  }

  function sessionPausedMs(session, at) {
    if (!session) return 0;
    var elapsed = sessionElapsed(session, at);
    var end = session.endedAt != null ? session.endedAt : nowAt(at);
    var paused = session.pausedTotal || 0;
    if (session.pausedSince != null) {
      var open = end - session.pausedSince;
      if (open > 0) paused += open;
    }
    if (paused > elapsed) paused = elapsed;
    return paused > 0 ? paused : 0;
  }

  function sessionActiveMs(session, at) {
    if (!session) return 0;
    return Math.max(0, sessionElapsed(session, at) - sessionPausedMs(session, at));
  }

  function sessionView(session, at) {
    if (!session) return null;
    return {
      id: session.id,
      startedAt: session.startedAt,
      endedAt: session.endedAt,
      activeMs: sessionActiveMs(session, at),
      pausedMs: sessionPausedMs(session, at),
      paused: session.pausedSince != null,
      pauseReasons: clone(session.pauseReasons || {})
    };
  }

  function getCurrent() {
    if (!state) return null;
    var session = findSession(state, state.currentSessionId);
    if (!session || session.endedAt != null) return null;
    return session;
  }

  function trimSessions() {
    while (state.sessions.length > MAX_SESSIONS) {
      var gone = state.sessions.shift();
      var before = state.events.length;
      state.events = state.events.filter(function (event) {
        return !(event.context && event.context.sessionId === gone.id);
      });
      state.droppedEvents += before - state.events.length;
    }
  }

  function createSession(at) {
    var session = {
      id: randomId(),
      startedAt: at,
      endedAt: null,
      pausedTotal: 0,
      pausedSince: null,
      pauseReasons: {}
    };
    state.sessions.push(session);
    state.currentSessionId = session.id;
    trimSessions();
    return session;
  }

  function ensureSession(at) {
    var current = getCurrent();
    if (current) return current;
    var session = createSession(at);
    pushStatement(makeStatement('session', 'session-started', {
      object: { id: session.id, type: 'session' },
      result: { success: true, completion: false },
      extensions: { at: at }
    }, session.id, at));
    save();
    return session;
  }

  function makeVerb(verb) {
    var id;
    var display;
    if (verb && typeof verb === 'object') {
      id = verb.id != null ? verb.id : (verb.display != null ? verb.display : 'experienced');
      display = verb.display != null ? verb.display : id;
    } else if (verb != null && String(verb) !== '') {
      id = String(verb);
      display = String(verb);
    } else {
      id = 'experienced';
      display = 'experienced';
    }
    return {
      id: clip(maskString(String(id)), 200),
      display: clip(maskString(String(display)), 200)
    };
  }

  function makeObject(category, verb, data) {
    var input = data && data.object != null ? data.object : null;
    if (input == null && data && data.objectId != null) {
      input = {
        id: data.objectId,
        type: data.type != null ? data.type : data.objectType
      };
    }
    if (input && typeof input === 'object' && !Array.isArray(input)) {
      var id = input.id != null ? input.id : (category + ':' + verb.id);
      var type = input.type != null ? input.type : (data && (data.type != null ? data.type : data.objectType)) || 'activity';
      return {
        id: clip(maskString(String(id)), 300),
        type: clip(maskString(String(type)), 100)
      };
    }
    if (input != null && String(input) !== '') {
      var typeStr = data && (data.type != null ? data.type : data.objectType);
      return {
        id: clip(maskString(String(input)), 300),
        type: clip(maskString(String(typeStr || 'activity')), 100)
      };
    }
    return {
      id: clip(category + ':' + verb.id, 300),
      type: 'activity'
    };
  }

  function buildResult(data, extras) {
    var src = data && data.result && typeof data.result === 'object' && !Array.isArray(data.result)
      ? data.result
      : {};
    var r = {};
    ['success', 'completion', 'duration', 'response'].forEach(function (key) {
      if (hasOwn(src, key)) r[key] = src[key];
      if (data && hasOwn(data, key)) r[key] = data[key];
    });
    var ext = {};
    var merge = function (source) {
      if (!source || typeof source !== 'object' || Array.isArray(source)) return;
      Object.keys(source).forEach(function (key) {
        if (hasOwn(ext, key)) return;
        ext[key] = source[key];
      });
    };
    if (src.extensions && typeof src.extensions === 'object' && !Array.isArray(src.extensions)) {
      merge(src.extensions);
    }
    merge(extras);
    var clean = sanitize(r, 0);
    if (!clean || typeof clean !== 'object' || Array.isArray(clean)) clean = {};
    var cleanExt = cleanExtensions(ext);
    if (Object.keys(cleanExt).length > 0) clean.extensions = cleanExt;
    if (hasOwn(clean, 'response')) {
      var resp = clean.response;
      if (typeof resp === 'string') {
        clean.response = resp.slice(0, MAX_RESPONSE);
      } else if (resp != null) {
        var text;
        try { text = JSON.stringify(resp); } catch (e) { text = String(resp); }
        if (text && text.length > MAX_RESPONSE) clean.response = text.slice(0, MAX_RESPONSE);
      }
    }
    return clean;
  }

  function collectResultExtras(data) {
    var extras = {};
    if (!data || typeof data !== 'object') return extras;
    if (data.result && typeof data.result === 'object' && !Array.isArray(data.result)) {
      Object.keys(data.result).forEach(function (key) {
        if (RESULT_KEYS[key]) return;
        extras[key] = data.result[key];
      });
    }
    Object.keys(data).forEach(function (key) {
      if (TOP_KEYS[key]) return;
      extras[key] = data[key];
    });
    return extras;
  }

  function makeStatement(category, verb, data, sessionId, at) {
    var v = makeVerb(verb);
    var obj = makeObject(category, v, data);
    var extensionsSource = data && (data.extensions ||
      data.contextExtensions ||
      (data.context && typeof data.context === 'object' ? data.context.extensions : null));
    var result = buildResult(data, collectResultExtras(data));
    return {
      id: randomId(),
      timestamp: toIso(at),
      actor: actorFor(state.participantId),
      verb: v,
      object: obj,
      context: {
        sessionId: sessionId,
        registration: sessionId,
        category: clip(maskString(String(category == null || category === '' ? 'general' : category)), 80),
        extensions: cleanExtensions(extensionsSource)
      },
      result: result
    };
  }

  function pushStatement(statement) {
    state.events.push(statement);
    var excess = state.events.length - MAX_EVENTS;
    if (excess > 0) {
      state.events.splice(0, excess);
      state.droppedEvents += excess;
    }
    return statement;
  }

  function record(category, verb, data) {
    if (!state) init();
    var payload = data && typeof data === 'object' ? data : {};
    var at = payload.timestamp != null ? toMs(payload.timestamp, Date.now()) : Date.now();
    var session = ensureSession(at);
    var statement = makeStatement(category, verb, payload, session.id, at);
    pushStatement(statement);
    save();
    return clone(statement);
  }

  function finalizeSession(session, at) {
    if (!session || session.endedAt != null) return;
    var end = nowAt(at);
    if (end < session.startedAt) end = session.startedAt;
    if (session.pausedSince != null) {
      var open = end - session.pausedSince;
      if (open > 0) session.pausedTotal += open;
      session.pausedSince = null;
    }
    session.pauseReasons = {};
    session.endedAt = end;
  }

  function endSession(at) {
    if (!state) init();
    var when = nowAt(at);
    var current = getCurrent();
    if (!current) return null;
    finalizeSession(current, when);
    pushStatement(makeStatement('session', 'session-ended', {
      object: { id: current.id, type: 'session' },
      result: {
        success: true,
        completion: true,
        extensions: {
          activeMs: sessionActiveMs(current, when),
          pausedMs: sessionPausedMs(current, when)
        }
      },
      extensions: { at: when }
    }, current.id, when));
    state.currentSessionId = null;
    save();
    return sessionView(current, when);
  }

  function startSession(at) {
    if (!state) init();
    var when = nowAt(at);
    endSession(when);
    var session = createSession(when);
    pushStatement(makeStatement('session', 'session-started', {
      object: { id: session.id, type: 'session' },
      result: { success: true, completion: false },
      extensions: { at: when }
    }, session.id, when));
    save();
    return sessionView(session, when);
  }

  function currentSession() {
    if (!state) init();
    var session = getCurrent();
    return session ? sessionView(session, Date.now()) : null;
  }

  function activeMs(at) {
    if (!state) init();
    var session = getCurrent();
    return session ? sessionActiveMs(session, nowAt(at)) : 0;
  }

  function pause(reason, at) {
    if (!state) init();
    var when = nowAt(at);
    var key = normalizeReason(reason);
    var session = getCurrent();
    if (!session) return null;
    if (hasOwn(session.pauseReasons, key)) return null;
    if (Object.keys(session.pauseReasons).length === 0) session.pausedSince = when;
    session.pauseReasons[key] = when;
    var statement = makeStatement('session', 'paused', {
      object: { id: session.id, type: 'session' },
      result: {
        success: true,
        completion: false,
        extensions: { reason: key, at: when }
      },
      extensions: { reason: key, at: when }
    }, session.id, when);
    pushStatement(statement);
    save();
    return clone(statement);
  }

  function resume(reason, at) {
    if (!state) init();
    var session = getCurrent();
    if (!session) return null;
    var when = nowAt(at);
    var key = normalizeReason(reason);
    if (!hasOwn(session.pauseReasons, key)) return null;
    delete session.pauseReasons[key];
    if (Object.keys(session.pauseReasons).length === 0) {
      if (session.pausedSince != null) {
        var open = when - session.pausedSince;
        if (open > 0) session.pausedTotal += open;
      }
      session.pausedSince = null;
    }
    var statement = makeStatement('session', 'resumed', {
      object: { id: session.id, type: 'session' },
      result: {
        success: true,
        completion: false,
        extensions: { reason: key, at: when }
      },
      extensions: { reason: key, at: when }
    }, session.id, when);
    pushStatement(statement);
    save();
    return clone(statement);
  }

  function snapshot(at) {
    if (!state) init();
    var when = nowAt(at);
    return {
      schemaVersion: state.schemaVersion,
      participantId: state.participantId,
      sessions: state.sessions.map(function (session) { return sessionView(session, when); }),
      events: clone(state.events),
      droppedEvents: state.droppedEvents,
      currentSessionId: state.currentSessionId,
      storageMode: storageMode,
      storageAvailable: storageMode === 'localStorage',
      signals: signals(when)
    };
  }

  function reset() {
    state = freshState();
    initialized = true;
    hasStoredCopy = false;
    try {
      var store = typeof globalThis !== 'undefined' ? globalThis.localStorage : null;
      if (!usableStore(store)) { storageMode = 'memory'; return true; }
      store.removeItem(STORE_KEY);
      storageMode = store.getItem(STORE_KEY) === null ? 'localStorage' : 'memory';
      return storageMode === 'localStorage';
    } catch (error) {
      storageMode = 'memory';
      return false;
    }
  }

  function clear(sessionId) {
    if (!state) init();
    var next = clone(state);
    if (sessionId != null) {
      var id = String(sessionId);
      if (!findSession(next, id)) return false;
      next.sessions = next.sessions.filter(function (session) { return session.id !== id; });
      next.events = next.events.filter(function (event) {
        return !(event.context && event.context.sessionId === id);
      });
      if (next.currentSessionId === id) next.currentSessionId = null;
    } else {
      next.sessions = [];
      next.events = [];
      next.droppedEvents = 0;
      next.currentSessionId = null;
    }
    if (!writeRaw(JSON.stringify(next)) && hasStoredCopy) return false;
    state = next;
    return true;
  }

  function signal(id, name, message, evidence) {
    return {
      id: id,
      kind: 'heuristic',
      heuristic: true,
      label: 'Possible frustration indicator (heuristic): ' + name,
      message: 'Possible frustration indicator (heuristic): ' + message,
      note: 'Heuristic signal from local event counts; it does not diagnose the learner.',
      evidence: evidence
    };
  }

  function failedSubmission(event) {
    return event && event.context && event.context.category === 'question' &&
      verbKey(event) === 'response-submitted' && event.result && event.result.success === false;
  }

  function signals(at) {
    if (!state) init();
    var when = nowAt(at);
    var events = state.events;
    var out = [];

    var wrongBy = {};
    var wrongOrder = [];
    events.forEach(function (event) {
      if (failedSubmission(event)) {
        var id = event.object && event.object.id != null ? String(event.object.id) : 'unknown';
        if (!hasOwn(wrongBy, id)) { wrongBy[id] = 0; wrongOrder.push(id); }
        wrongBy[id] += 1;
      }
    });
    var worstId = null;
    var worstCount = 0;
    wrongOrder.forEach(function (id) {
      if (wrongBy[id] > worstCount) { worstCount = wrongBy[id]; worstId = id; }
    });
    if (worstCount >= REPEATED_WRONG_MIN) {
      out.push(signal(
        'repeated-wrong-attempts',
        'repeated wrong attempts',
        worstCount + ' wrong attempts on ' + worstId + '.',
        { objectId: worstId, attempts: worstCount, threshold: REPEATED_WRONG_MIN }
      ));
    }

    var lastWrong = {};
    var rapid = 0;
    var rapidObject = null;
    events.forEach(function (event) {
      if (!event.object) return;
      var id = event.object.id != null ? String(event.object.id) : 'unknown';
      var t = eventMs(event);
      if (failedSubmission(event)) {
        if (hasOwn(lastWrong, id)) {
          var gap = t - lastWrong[id];
          if (gap >= 0 && gap <= RAPID_RETRY_MS) {
            rapid += 1;
            rapidObject = id;
          }
        }
        lastWrong[id] = t;
      } else if (event.result && event.result.success === true) {
        delete lastWrong[id];
      }
    });
    if (rapid >= RAPID_RETRY_MIN) {
      out.push(signal(
        'rapid-retries',
        'rapid retries',
        rapid + ' retries within ' + RAPID_RETRY_MS + ' ms on ' + rapidObject + '.',
        { objectId: rapidObject, retries: rapid, windowMs: RAPID_RETRY_MS }
      ));
    }

    var longestPause = 0;
    var openPauses = {};
    events.forEach(function (event) {
      var key = verbKey(event);
      if (!SESSION_VERBS[key] && key !== 'session-ended') return;
      var sid = event.context && event.context.sessionId ? event.context.sessionId : 'none';
      var ext = (event.result && event.result.extensions) || {};
      var cext = (event.context && event.context.extensions) || {};
      var atMs = ext.at != null ? ext.at : (cext.at != null ? cext.at : eventMs(event));
      var open = openPauses[sid];
      if (key === 'session-ended') {
        if (open) {
          var endSpan = atMs - open.since;
          if (endSpan > longestPause) longestPause = endSpan;
          delete openPauses[sid];
        }
        return;
      }
      var reason = ext.reason != null ? ext.reason : (cext.reason != null ? cext.reason : 'manual');
      if (key === 'paused') {
        if (!open) open = openPauses[sid] = { since: atMs, reasons: {} };
        open.reasons[reason] = true;
      } else if (open) {
        delete open.reasons[reason];
        if (Object.keys(open.reasons).length === 0) {
          var span = atMs - open.since;
          if (span > longestPause) longestPause = span;
          delete openPauses[sid];
        }
      }
    });
    state.sessions.forEach(function (session) {
      if (session.pausedSince != null) {
        var end = session.endedAt != null ? session.endedAt : when;
        var openSpan = end - session.pausedSince;
        if (openSpan > longestPause) longestPause = openSpan;
      }
    });
    if (longestPause >= LONG_PAUSE_MS) {
      out.push(signal(
        'long-pauses',
        'long pause',
        'longest pause was ' + longestPause + ' ms.',
        { longestPauseMs: longestPause, thresholdMs: LONG_PAUSE_MS }
      ));
    }

    var abandoned = null;
    state.sessions.forEach(function (session) {
      if (abandoned) return;
      var own = events.filter(function (event) {
        return event.context && event.context.sessionId === session.id;
      });
      if (session.endedAt != null) {
        var answers = own.filter(function (event) {
          return event.context && event.context.category === 'question' &&
            verbKey(event) === 'response-submitted';
        });
        var hasSuccess = answers.some(function (event) {
          return event.result && event.result.success === true;
        });
        if (answers.length > 0 && !hasSuccess) {
          abandoned = {
            sessionId: session.id,
            reason: 'ended-without-success',
            events: answers.length,
            endedAt: session.endedAt
          };
        }
      } else {
        var last = session.startedAt;
        own.forEach(function (event) {
          var t = eventMs(event);
          if (t > last) last = t;
        });
        var idle = when - last;
        if (idle >= ABANDON_MS) {
          abandoned = {
            sessionId: session.id,
            reason: 'inactive',
            idleMs: idle,
            thresholdMs: ABANDON_MS
          };
        }
      }
    });
    if (abandoned) {
      out.push(signal(
        'abandonment',
        'abandonment',
        'session ' + abandoned.sessionId + ' shows abandonment (' + abandoned.reason + ').',
        abandoned
      ));
    }

    return out;
  }

  function status() {
    if (!state) init();
    var session = getCurrent();
    return {
      storage: storageMode,
      schemaVersion: state.schemaVersion,
      participantId: state.participantId,
      eventCount: state.events.length,
      sessionCount: state.sessions.length,
      droppedEvents: state.droppedEvents,
      currentSessionId: state.currentSessionId,
      activeSession: !!session,
      activeMs: session ? sessionActiveMs(session, Date.now()) : 0,
      pausedMs: session ? sessionPausedMs(session, Date.now()) : 0,
      limits: { events: MAX_EVENTS, sessions: MAX_SESSIONS, responseChars: MAX_RESPONSE }
    };
  }

  function storageStatus() {
    return storageMode;
  }

  R.init = init;
  R.record = record;
  R.startSession = startSession;
  R.endSession = endSession;
  R.currentSession = currentSession;
  R.activeMs = activeMs;
  R.pause = pause;
  R.resume = resume;
  R.snapshot = snapshot;
  R.clear = clear;
  R.reset = reset;
  R.signals = signals;
  R.status = status;
  R.storageStatus = storageStatus;
  R.STORE_KEY = STORE_KEY;
  R.SCHEMA_VERSION = SCHEMA_VERSION;
  R.LIMITS = {
    events: MAX_EVENTS,
    sessions: MAX_SESSIONS,
    responseChars: MAX_RESPONSE,
    rapidRetryMs: RAPID_RETRY_MS,
    repeatedWrongMin: REPEATED_WRONG_MIN,
    longPauseMs: LONG_PAUSE_MS,
    abandonMs: ABANDON_MS
  };

  init();
})();
