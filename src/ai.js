import bankData from './ai-bank.json';

(function () {
  'use strict';

  var A = PM.ai = {};
  var ENV = import.meta.env || {};
  var STORE_KEY = 'pythomon.ai.v1';
  var DEFAULT_ENDPOINT = 'https://openrouter.ai/api/v1';
  var DEFAULT_MODEL = 'particle-ai/particle-1:free';
  var REQUEST_TIMEOUT_MS = 45000;

  function readStored() {
    try {
      if (typeof localStorage === 'undefined') return null;
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return null;
      var value = JSON.parse(raw);
      return value && typeof value === 'object' ? value : null;
    } catch (e) {
      return null;
    }
  }

  function writeStored(value) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORE_KEY, JSON.stringify(value));
      }
    } catch (e) {}
  }

  function textOr(value, fallback) {
    return typeof value === 'string' ? value : fallback;
  }

  function normalizeEndpoint(value) {
    return String(value == null ? '' : value).trim().replace(/\/+$/, '');
  }

  function isLocalEndpoint(endpoint) {
    return /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(?::|\/|$)/i.test(String(endpoint || ''));
  }

  function enabledFor(endpoint, key) {
    return !!endpoint && secureAdaptationEndpoint(endpoint) && (!!key || isLocalEndpoint(endpoint));
  }

  function providerFetch(url, options) {
    return fetch(url, Object.assign({}, options, {
      cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error'
    }));
  }

  function normalizeModels(value, primary) {
    var out = [];
    function add(model) {
      var id = String(model == null ? '' : model).trim().slice(0, 120);
      if (id && out.indexOf(id) < 0) out.push(id);
    }
    add(primary);
    if (Array.isArray(value)) value.forEach(add);
    return out.slice(0, 3);
  }

  function secureAdaptationEndpoint(endpoint) {
    try {
      var url = new URL(endpoint);
      if (url.username || url.password) return false;
      return url.protocol === 'https:' || isLocalEndpoint(endpoint);
    } catch (error) {
      return false;
    }
  }

  var stored = readStored();
  var ENDPOINT = normalizeEndpoint(stored
    ? textOr(stored.endpoint, '')
    : (ENV.VITE_AI_ENDPOINT || DEFAULT_ENDPOINT));
  var API_KEY = stored ? textOr(stored.key, '') : '';
  var MODEL = stored
    ? (textOr(stored.model, '').trim() || DEFAULT_MODEL)
    : (textOr(ENV.VITE_AI_MODEL, '').trim() || DEFAULT_MODEL);
  var MODELS = normalizeModels(stored && stored.models, MODEL);
  var AI_CONFIRMED = !API_KEY;
  var TOPICS = ['basics', 'int', 'bool', 'control', 'list', 'dict', 'str', 'func', 'module', 'class', 'oop', 'typing', 'file', 'data', 'error', 'iter', 'concurrency'];
  var TIERS = ['novice', 'apprentice', 'adept'];

  A.enabled = AI_CONFIRMED && enabledFor(ENDPOINT, API_KEY);
  A.endpoint = ENDPOINT;
  A.model = MODEL;
  A.DEFAULT_MODEL = DEFAULT_MODEL;
  A.DEFAULT_ENDPOINT = DEFAULT_ENDPOINT;
  A.TOPICS = TOPICS.slice();
  A.TIERS = TIERS.slice();
  A.lastError = '';
  A._cache = [];
  A._batch = null;
  A._batchKey = '';
  A._batchDone = false;
  A._cooldown = 0;

  function resetLive() {
    A._cache = [];
    A._batch = null;
    A._batchKey = '';
    A._batchDone = false;
    A._cooldown = 0;
    A.lastError = '';
  }

  A.current = function () {
    return { endpoint: ENDPOINT, model: MODEL, models: MODELS.slice(), hasKey: !!API_KEY };
  };

  A.confirmKey = function () {
    AI_CONFIRMED = true;
    A.enabled = AI_CONFIRMED && enabledFor(ENDPOINT, API_KEY);
    return A.status();
  };

  A.configure = function (cfg) {
    cfg = cfg || {};
    ENDPOINT = normalizeEndpoint(cfg.endpoint) || DEFAULT_ENDPOINT;
    if (Object.prototype.hasOwnProperty.call(cfg, 'key')) {
      API_KEY = String(cfg.key == null ? '' : cfg.key);
    }
    MODEL = String(cfg.model == null ? '' : cfg.model).trim() || DEFAULT_MODEL;
    MODELS = normalizeModels(Object.prototype.hasOwnProperty.call(cfg, 'models') ? cfg.models : MODELS, MODEL);
    AI_CONFIRMED = true;
    A.enabled = AI_CONFIRMED && enabledFor(ENDPOINT, API_KEY);
    A.endpoint = ENDPOINT;
    A.model = MODEL;
    writeStored({ endpoint: ENDPOINT, key: API_KEY, model: MODEL, models: MODELS.slice() });
    resetLive();
    return A.current();
  };

  A.reset = function () {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(STORE_KEY);
    } catch (e) {}
    ENDPOINT = normalizeEndpoint(ENV.VITE_AI_ENDPOINT || DEFAULT_ENDPOINT);
    API_KEY = '';
    MODEL = textOr(ENV.VITE_AI_MODEL, '').trim() || DEFAULT_MODEL;
    MODELS = normalizeModels(null, MODEL);
    AI_CONFIRMED = true;
    A.enabled = AI_CONFIRMED && enabledFor(ENDPOINT, API_KEY);
    A.endpoint = ENDPOINT;
    A.model = MODEL;
    resetLive();
    return A.current();
  };

  function httpError(status, raw) {
    var detail = '';
    try {
      var parsed = JSON.parse(raw);
      detail = parsed && parsed.error && (parsed.error.message || parsed.error.raw) || '';
    } catch (e) {
      detail = String(raw || '').slice(0, 120);
    }
    return 'HTTP ' + status + (detail ? ': ' + String(detail).slice(0, 140) : '');
  }

  // Send a tiny request with the settings currently in the form. This does not
  // save configuration, touch the cache, or start the failure cooldown.
  A.test = function (cfg) {
    cfg = cfg || {};
    var endpoint = normalizeEndpoint(cfg.endpoint || ENDPOINT);
    var key = Object.prototype.hasOwnProperty.call(cfg, 'key') ? String(cfg.key == null ? '' : cfg.key) : API_KEY;
    var model = String(cfg.model == null ? '' : cfg.model).trim() || DEFAULT_MODEL;
    if (!endpoint) return Promise.resolve({ ok: false, error: 'No endpoint.', ms: 0 });
    if (key && !AI_CONFIRMED) {
      return Promise.resolve({ ok: false, error: 'Confirm the API-key warning first.', ms: 0 });
    }
    if (!secureAdaptationEndpoint(endpoint)) {
      return Promise.resolve({ ok: false, error: 'Use HTTPS or a local endpoint.', ms: 0 });
    }
    if (!enabledFor(endpoint, key)) {
      return Promise.resolve({ ok: false, error: 'No key for this endpoint.', ms: 0 });
    }
    var url = /\/chat\/completions$/.test(endpoint) ? endpoint : endpoint + '/chat/completions';
    var started = Date.now();
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 20000);
    var headers = { 'Content-Type': 'application/json' };
    if (key) headers.Authorization = 'Bearer ' + key;
    return providerFetch(url, {
      method: 'POST',
      headers: headers,
      signal: controller.signal,
      body: JSON.stringify({
        model: model,
        temperature: 0,
        max_tokens: 16,
        messages: [{ role: 'user', content: 'Reply with the single word ok.' }]
      })
    }).then(function (res) {
      return res.text().then(function (raw) {
        var ms = Date.now() - started;
        if (!res.ok) return { ok: false, error: httpError(res.status, raw), status: res.status, ms: ms };
        return { ok: true, status: res.status, ms: ms, model: model };
      });
    }).catch(function (error) {
      return {
        ok: false,
        error: String(error && error.message || error),
        ms: Date.now() - started
      };
    }).finally(function () {
      clearTimeout(timer);
    });
  };

  function text(value, limit) {
    var out = String(value == null ? '' : value).replace(/\r\n?/g, '\n').trim();
    return out.length > limit ? '' : out;
  }

  function codeKey(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
  }

  function hash(value) {
    var h = 2166136261;
    var s = String(value);
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  function normalize(raw, ctx) {
    if (!raw || typeof raw !== 'object') return null;
    var kind = String(raw.kind || (ctx && ctx.kind) || '').toLowerCase();
    var topic = String(raw.topic || (ctx && ctx.topic) || '').toLowerCase();
    var tier = String(raw.tier || (ctx && ctx.tier) || '').toLowerCase();
    if (['mc', 'fill', 'code'].indexOf(kind) < 0) return null;
    if (TOPICS.indexOf(topic) < 0 || TIERS.indexOf(tier) < 0) return null;
    if (ctx && (topic !== ctx.topic || tier !== ctx.tier)) return null;
    // A prefetch asks for all three kinds at once and passes no ctx.kind, so
    // only enforce the kind when the request named one.
    if (ctx && ctx.kind && kind !== ctx.kind) return null;

    var prompt = text(raw.prompt, 180);
    var explain = text(raw.explain, 320);
    var code = text(raw.code, 520);
    if (!prompt || !explain) return null;

    var q = {
      id: String(raw.id || ('ai-' + hash(prompt + code))).replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 80),
      topic: topic,
      tier: tier,
      kind: kind,
      prompt: prompt,
      code: code,
      explain: explain,
      source: 'ai'
    };
    var rawDifficulty = Number(raw.difficulty);
    if (isFinite(rawDifficulty)) q.difficulty = Math.max(0, Math.min(1, rawDifficulty));

    if (kind === 'mc') {
      var options = Array.isArray(raw.options) ? raw.options.map(function (o) { return text(o, 80); }) : [];
      if (options.length !== 4 || options.some(function (o) { return !o; })) return null;
      var answer = raw.answer;
      if (typeof answer === 'string') answer = options.indexOf(answer);
      answer = Number(answer);
      if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) return null;
      q.options = options;
      q.answer = answer;
    } else if (kind === 'fill') {
      var accept = Array.isArray(raw.accept) ? raw.accept : [raw.accept];
      accept = accept.map(function (a) { return text(a, 80); }).filter(Boolean).slice(0, 3);
      if (!accept.length) return null;
      if (String(code).indexOf('____') < 0) return null; // nowhere to type the answer
      q.accept = accept;
    } else {
      var mode = raw.mode === 'func' ? 'func' : 'expr';
      var starter = text(raw.starter, 520);
      if (!starter) return null;
      var solution = text(raw.solution, 520);
      if (solution && solution.indexOf('____') < 0) q.solution = solution;
      var tests = Array.isArray(raw.tests) ? raw.tests : [];
      if (mode === 'expr') {
        if (!tests.length || !tests[0] || !Object.prototype.hasOwnProperty.call(tests[0], 'expect')) return null;
        q.mode = 'expr';
        q.starter = starter;
        q.tests = [{ expect: tests[0].expect }];
      } else {
        var fn = text(raw.fn, 40);
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(fn)) return null;
        var clean = tests.filter(function (t) {
          return t && Array.isArray(t.args) && Object.prototype.hasOwnProperty.call(t, 'expect');
        }).slice(0, 4);
        if (!clean.length) return null;
        q.mode = 'func';
        q.fn = fn;
        q.starter = starter;
        q.tests = clean.map(function (t) { return { args: t.args, expect: t.expect }; });
      }
    }

    if (!q.id || q.id.length < 4) q.id = 'ai-' + hash(prompt + code + kind);
    if (PM.questionStory) q = PM.questionStory.accept(raw, q, ctx);
    return q;
  }

  var BANK = (Array.isArray(bankData) ? bankData : []).map(function (q) {
    return normalize(q, null);
  }).filter(Boolean);
  BANK.forEach(function (q) { q.validated = true; q.source = 'bank'; });

  function usedMap(list) {
    var map = {};
    (list || []).forEach(function (id) { map[id] = true; });
    return map;
  }

  function seenCodes(ctx) {
    var out = {};
    var raw = (ctx && ctx.codes) || [];
    raw.forEach(function (c) { var k = codeKey(c); if (k) out[k] = true; });
    // Do not add A._cache's own codes here: A.pick tests candidates against
    // this set, so every cached question would exclude itself.
    return out;
  }

  function match(q, ctx) {
    if (!q || q.topic !== ctx.topic || q.tier !== ctx.tier || q.kind !== ctx.kind) return false;
    return q.source !== 'ai' || !PM.questionStory || PM.questionStory.matches(q, ctx);
  }

  A.pick = function (ctx) {
    if (!ctx || !ctx.topic || !ctx.tier || !ctx.kind) return null;
    var used = usedMap(ctx.used);
    var codes = seenCodes(ctx);
    var pool = BANK.concat(A._cache).filter(function (q) {
      if (!match(q, ctx) || used[q.id]) return false;
      if (q.validated === false) return false;
      var k = codeKey(q.code || q.starter);
      return !k || !codes[k];
    });
    var adaptive = pool.filter(function (q) { return q.adaptive === true; });
    if (adaptive.length) pool = adaptive;
    var target = Number(ctx.target);
    if (isFinite(target)) {
      var desired = 1 - Math.max(0, Math.min(1, target));
      pool.sort(function (a, b) {
        var da = Math.abs((typeof a.difficulty === 'number' ? a.difficulty : 0.5) - desired);
        var db = Math.abs((typeof b.difficulty === 'number' ? b.difficulty : 0.5) - desired);
        return da - db;
      });
      return PM.pick(pool.slice(0, Math.min(3, pool.length))) || null;
    }
    return PM.pick(pool) || null;
  };

  A._ingest = function (list, ctx) {
    (list || []).forEach(function (raw) {
      var q = normalize(raw, ctx);
      if (!q) return;
      if (A._cache.some(function (x) { return x.id === q.id; })) return;
      if (PM.validation) {
        q.validated = false;
        if (!q._validating) {
          q._validating = true;
          PM.validation.question(q).then(function (result) {
            q._validating = false;
            if (result && result.ok) q.validated = true;
            else A._cache = A._cache.filter(function (x) { return x !== q; });
          }, function () {
            q._validating = false;
            A._cache = A._cache.filter(function (x) { return x !== q; });
          });
        }
      }
      A._cache.push(q);
    });
    if (A._cache.length > 40) A._cache.splice(0, A._cache.length - 40);
  };

  function promptFor(ctx) {
    return PM.prompts.questionBatch(ctx);
  }

  function request(ctx) {
    if (!A.enabled || !secureAdaptationEndpoint(ENDPOINT)) {
      return Promise.reject(new Error('AI endpoint is not configured securely'));
    }
    var url = /\/chat\/completions$/.test(ENDPOINT) ? ENDPOINT : ENDPOINT + '/chat/completions';
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, REQUEST_TIMEOUT_MS);
    var headers = { 'Content-Type': 'application/json' };
    if (API_KEY) headers.Authorization = 'Bearer ' + API_KEY;
    var body = {
      model: MODEL,
      temperature: 0.75,
      max_tokens: 4000,
      messages: [
        { role: 'system', content: PM.prompts.questionSystem },
        { role: 'user', content: promptFor(ctx) }
      ]
    };
    // JSON mode is reliable on OpenAI itself. Some compatible providers
    // reject the field, so the parser handles the plain JSON response there.
    if (/api\.openai\.com/i.test(ENDPOINT)) {
      body.response_format = { type: 'json_object' };
    }
    return providerFetch(url, {
      method: 'POST',
      headers: headers,
      signal: controller.signal,
      body: JSON.stringify(body)
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (raw) {
          throw new Error(httpError(res.status, raw));
        });
      }
      return res.json();
    }).then(function (data) {
      var raw = data && data.choices && data.choices[0] && data.choices[0].message &&
        data.choices[0].message.content;
      if (raw && typeof raw === 'object') return raw;
      var body = String(raw || '').trim();
      body = body.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
      return JSON.parse(body);
    }).then(function (parsed) {
      var list = Array.isArray(parsed) ? parsed : parsed && parsed.questions;
      if (!Array.isArray(list)) throw new Error('AI returned no questions');
      return list;
    }).finally(function () {
      clearTimeout(timer);
    });
  }

  A._requestJson = function (model, system, user, options) {
    var opts = options || {};
    if (!A.enabled || !secureAdaptationEndpoint(ENDPOINT)) {
      return Promise.reject({ kind: 'configuration', status: null });
    }
    var url = /\/chat\/completions$/.test(ENDPOINT) ? ENDPOINT : ENDPOINT + '/chat/completions';
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, REQUEST_TIMEOUT_MS);
    var headers = { 'Content-Type': 'application/json' };
    if (API_KEY) headers.Authorization = 'Bearer ' + API_KEY;
    var body = {
      model: model,
      temperature: typeof opts.temperature === 'number' ? opts.temperature : 0,
      max_tokens: opts.maxTokens || 800,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ]
    };
    if (/api\.openai\.com/i.test(ENDPOINT)) body.response_format = { type: 'json_object' };
    return providerFetch(url, {
      method: 'POST',
      headers: headers,
      signal: controller.signal,
      body: JSON.stringify(body),
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error'
    }).then(function (res) {
      return res.text().then(function (raw) {
        if (!res.ok) throw { kind: 'http', status: res.status };
        if (raw.length > 65536) throw { kind: 'parse', status: null };
        var data;
        try { data = JSON.parse(raw); } catch (error) { throw { kind: 'parse', status: null }; }
        var content = data && data.choices && data.choices[0] && data.choices[0].message &&
          data.choices[0].message.content;
        if (content && typeof content === 'object') return content;
        var text = String(content || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
        try { return JSON.parse(text); } catch (error) { throw { kind: 'parse', status: null }; }
      });
    }).catch(function (error) {
      if (error && error.kind) throw error;
      throw { kind: error && error.name === 'AbortError' ? 'timeout' : 'network', status: null };
    }).finally(function () {
      clearTimeout(timer);
    });
  };

  A._validateAndCache = function (raw, ctx) {
    var q = normalize(raw, ctx);
    if (!q) return Promise.resolve({ ok: false, reason: 'invalid' });
    if (ctx && Array.isArray(ctx.used) && ctx.used.indexOf(q.id) >= 0) {
      return Promise.resolve({ ok: false, reason: 'duplicate' });
    }
    var generatedCode = codeKey(q.code || q.starter);
    if (generatedCode && ctx && Array.isArray(ctx.codes) && ctx.codes.some(function (code) {
      return codeKey(code) === generatedCode;
    })) {
      return Promise.resolve({ ok: false, reason: 'duplicate' });
    }
    if (!PM.validation || typeof PM.validation.question !== 'function' || !PM.py ||
        typeof PM.py.ensureWorker !== 'function' || typeof PM.py.runUntrusted !== 'function') {
      return Promise.resolve({ ok: false, reason: 'validation-unavailable' });
    }
    var worker = PM.py.ensureWorker();
    if (!worker || PM.py.status !== 'worker') {
      return Promise.resolve({ ok: false, reason: 'validation-unavailable' });
    }
    q.adaptive = true;
    q.validated = false;
    var pending;
    try { pending = PM.validation.question(q); } catch (error) {
      return Promise.resolve({ ok: false, reason: 'rejected' });
    }
    return Promise.resolve(pending).then(function (result) {
      if (PM.py.status !== 'worker') {
        return { ok: false, reason: 'validation-unavailable' };
      }
      if (!result || result.ok !== true) return { ok: false, reason: 'rejected' };
      q.validated = true;
      var existing = A._cache.find(function (item) { return item.id === q.id && item.adaptive === true && item.validated === true; });
      if (existing) return { ok: true, question: existing };
      A._cache = A._cache.filter(function (item) { return item.id !== q.id; });
      A._cache.push(q);
      if (A._cache.length > 40) A._cache.splice(0, A._cache.length - 40);
      return { ok: true, question: q };
    }, function () {
      return { ok: false, reason: 'rejected' };
    });
  };

  A.prefetch = function (ctx) {
    if (!A.enabled || !ctx) return Promise.resolve(null);
    if (A.pick(ctx)) return Promise.resolve(true);
    if (Date.now() < A._cooldown) return Promise.resolve(null);
    var key = ctx.topic + '|' + ctx.tier; // one batch carries all three kinds
    if (A._batch && A._batchKey === key && !A._batchDone) return A._batch;
    A._batchKey = key;
    A._batchDone = false;
    var batchCtx = Object.assign({}, ctx);
    delete batchCtx.kind;
    var batch = request(batchCtx).then(function (list) {
      A._ingest(list, batchCtx);
      return true;
    }).catch(function (err) {
      A.lastError = String(err && err.message || err);
      A._cooldown = Date.now() + 60000;
      return null;
    });
    A._batch = batch;
    batch.then(function () {
      // Only the current batch may mark itself done; an older batch settling
      // must not re-open the door for a duplicate request.
      if (A._batch === batch) A._batchDone = true;
    });
    return batch;
  };

  A.get = function (ctx) {
    var found = A.pick(ctx);
    if (found) return Promise.resolve(found);
    if (!A.enabled || Date.now() < A._cooldown) return Promise.resolve(null);
    var wait = A.prefetch(ctx);
    return Promise.race([
      wait,
      new Promise(function (resolve) { setTimeout(resolve, 900); })
    ]).then(function () { return A.pick(ctx); });
  };

  A.status = function () {
    return {
      enabled: A.enabled,
      endpoint: A.endpoint,
      model: A.model,
      models: MODELS.slice(),
      hasKey: !!API_KEY,
      confirmationRequired: !!API_KEY && !AI_CONFIRMED,
      analysisReady: A.enabled && MODELS.length >= 2 && secureAdaptationEndpoint(ENDPOINT),
      bank: BANK.length,
      cache: A._cache.length,
      blockedUntil: A._cooldown,
      error: A.lastError
    };
  };
})();
