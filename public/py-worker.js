/* Pythomon — python worker (Pyodide) */
/* global importScripts, loadPyodide, self */
(function () {
  'use strict';

  var PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  var pyodide = null;
  var loading = null;
  var networkLocked = false;
  var safePostMessage = self.postMessage.bind(self);
  var functionPrototype = Function.prototype;
  var asyncFunctionPrototype = Object.getPrototypeOf(async function () {});
  var generatorFunctionPrototype = Object.getPrototypeOf(function* () {});
  var asyncGeneratorFunctionPrototype = Object.getPrototypeOf(async function* () {});

  function disableEverywhere(root, name) {
    var object = root;
    while (object) {
      Object.defineProperty(object, name, {
        value: undefined, writable: false, configurable: false
      });
      object = Object.getPrototypeOf(object);
    }
  }

  function lockWorker() {
    if (networkLocked) return;
    [
      'fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'importScripts',
      'Worker', 'SharedWorker', 'BroadcastChannel', 'WebTransport', 'RTCPeerConnection',
      'postMessage', 'eval', 'loadPyodide', '_createPyodideModule'
    ].forEach(function (name) { disableEverywhere(self, name); });
    disableEverywhere(self.navigator, 'sendBeacon');
    [functionPrototype, asyncFunctionPrototype, generatorFunctionPrototype, asyncGeneratorFunctionPrototype]
      .forEach(function (prototype) {
        Object.defineProperty(prototype, 'constructor', {
          value: undefined, writable: false, configurable: false
        });
      });
    networkLocked = true;
  }

  function ensure() {
    if (pyodide) return Promise.resolve(pyodide);
    if (!loading) {
      loading = Promise.resolve().then(function () {
        importScripts(PYODIDE_URL + 'pyodide.js');
        if (typeof loadPyodide !== 'function') throw new Error('Python engine did not load.');
        // Python sees no worker globals through `import js`; pure Python keeps working.
        return loadPyodide({ indexURL: PYODIDE_URL, jsglobals: Object.create(null) });
      }).then(function (p) {
        pyodide = p;
        safePostMessage({ type: 'ready' });
        return p;
      }, function (err) {
        // A transient network failure must not poison every later question.
        loading = null;
        throw err;
      });
    }
    return loading;
  }

  var HARNESS = [
    'import json, traceback, io, contextlib',
    '',
    'def _same(a, b):',
    '    if isinstance(a, bool) != isinstance(b, bool):',
    '        return False',
    '    if isinstance(a, float) and isinstance(b, (int, float)):',
    '        return abs(a - b) < 1e-9',
    '    if isinstance(b, float) and isinstance(a, (int, float)):',
    '        return abs(a - b) < 1e-9',
    '    return a == b',
    '',
    'def _run(payload_json):',
    '    payload = json.loads(payload_json)',
    '    if payload["kind"] == "stdout":',
    '        ns = {}',
    '        buf = io.StringIO()',
    '        try:',
    '            with contextlib.redirect_stdout(buf):',
    '                exec(compile(payload["code"], "<answer>", "exec"), ns)',
    '        except Exception:',
    '            return json.dumps({"ok": False, "error": traceback.format_exc(limit=1), "results": []})',
    '        return json.dumps({"ok": True, "stdout": buf.getvalue(), "results": []})',
    '    ns = {}',
    '    try:',
    '        exec(compile(payload["code"], "<player>", "exec"), ns)',
    '    except Exception:',
    '        return json.dumps({"ok": False, "error": traceback.format_exc(limit=1), "results": []})',
    '',
    '    if payload["kind"] == "expr":',
    '        if "result" not in ns:',
    '            return json.dumps({"ok": False, "error": "No variable named result was set.", "results": []})',
    '        got = ns["result"]',
    '        exp = payload["tests"][0]["expect"]',
    '        return json.dumps({"ok": True, "results": [{',
    '            "pass": _same(got, exp),',
    '            "got": repr(got),',
    '            "expect": repr(exp),',
    '            "error": None',
    '        }]})',
    '',
    '    name = payload["fn"]',
    '    fn = ns.get(name)',
    '    if not callable(fn):',
    '        return json.dumps({"ok": False, "error": "No function named " + name + " was found.", "results": []})',
    '',
    '    results = []',
    '    for t in payload["tests"]:',
    '        try:',
    '            got = fn(*t["args"])',
    '            results.append({"pass": _same(got, t["expect"]), "got": repr(got),',
    '                            "expect": repr(t["expect"]), "error": None})',
    '        except Exception:',
    '            results.append({"pass": False, "got": "", "expect": repr(t["expect"]),',
    '                            "error": traceback.format_exc(limit=1)})',
    '    return json.dumps({"ok": True, "results": results})',
    '',
    '_run'
  ].join('\n');

  function jsValue(value) {
    return value && typeof value.toJs === 'function' ? value.toJs() : value;
  }

  function runUntrusted(p, payload) {
    var stdout = '';
    p.setStdout({ batched: function (line) { stdout += line + '\n'; } });
    try {
      if (payload.kind === 'stdout') {
        p.runPython(String(payload.code || ''));
        return { ok: true, stdout: stdout, results: [] };
      }
      p.runPython(String(payload.code || ''));
      if (payload.kind === 'expr') {
        var result = p.globals.get('result');
        if (result === undefined) return { ok: false, error: 'No variable named result was set.', results: [] };
        return { ok: true, got: jsValue(result) };
      }
      var fn = p.globals.get(String(payload.fn || ''));
      if (typeof fn !== 'function') {
        return { ok: false, error: 'No function named ' + payload.fn + ' was found.', results: [] };
      }
      var results = (payload.tests || []).map(function (test) {
        try {
          var args = (test.args || []).map(function (value) { return p.toPy(value); });
          return { got: jsValue(fn.apply(null, args)) };
        } catch (error) {
          return { error: String(error) };
        }
      });
      return { ok: true, results: results };
    } catch (error) {
      return { ok: false, error: String(error), results: [] };
    }
  }

  self.addEventListener('message', function (e) {
    var msg = e.data;
    if (!msg || (msg.type !== 'run' && msg.type !== 'untrusted')) return;
    if (msg.type === 'untrusted') {
      ensure().then(function (p) {
        try {
          if (typeof p.unregisterJsModule !== 'function') throw new Error('Module isolation is unavailable.');
          p.unregisterJsModule('js');
          p.unregisterJsModule('pyodide_js');
          lockWorker();
          var result = runUntrusted(p, msg.payload || {});
          result.id = msg.id;
          result.nonce = msg.nonce;
          safePostMessage(result);
        } catch (error) {
          safePostMessage({ id: msg.id, nonce: msg.nonce, ok: false, error: String(error), results: [] });
        }
      }).catch(function (error) {
        safePostMessage({ id: msg.id, nonce: msg.nonce, ok: false, error: String(error), results: [] });
      });
      return;
    }
    ensure().then(function (p) {
      var fn;
      try {
        fn = p.runPython(HARNESS);
        lockWorker();
      } catch (err) {
        safePostMessage({ id: msg.id, ok: false, error: 'Python worker is unavailable: ' + String(err), results: [] });
        return;
      }
      try {
        var data = JSON.parse(fn(JSON.stringify(msg.payload)));
        data.id = msg.id;
        safePostMessage(data);
      } catch (err) {
        safePostMessage({ id: msg.id, ok: false, error: String(err), results: [] });
      }
    }).catch(function (err) {
      safePostMessage({ id: msg.id, ok: false, error: 'Could not start Python: ' + String(err), results: [] });
    });
  });
})();
