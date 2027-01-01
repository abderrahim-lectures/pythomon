/* Pythomon — executable validation for generated questions */
(function () {
  'use strict';

  var V = PM.validation = {};

  function normalize(value) {
    return String(value == null ? '' : value)
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/"/g, "'");
  }

  function expectedFromPrompt(prompt) {
    var match = /output is (.+?)\.?$/.exec(String(prompt || ''));
    return match ? normalize(match[1]) : null;
  }

  function runStdout(code) {
    if (!PM.py || !PM.py.runUntrusted) {
      return Promise.resolve({ ok: false, error: 'Python worker is not available.' });
    }
    return PM.py.runUntrusted({ kind: 'stdout', code: String(code == null ? '' : code) });
  }

  V.question = function (question) {
    if (!question || typeof question !== 'object') {
      return Promise.resolve({ ok: false, reason: 'missing question' });
    }
    if (question.kind === 'mc') {
      var options = Array.isArray(question.options) ? question.options.map(normalize) : [];
      if (options.length !== 4 || new Set(options).size !== 4) {
        return Promise.resolve({ ok: false, reason: 'four distinct options are required' });
      }
      return runStdout(question.code).then(function (result) {
        if (!result || !result.ok) {
          return { ok: false, reason: result && result.error || 'run failed' };
        }
        var got = normalize(result.stdout);
        var want = normalize(question.options && question.options[question.answer]);
        return got === want
          ? { ok: true, reason: '' }
          : { ok: false, reason: 'stdout ' + JSON.stringify(got) + ' != ' + JSON.stringify(want) };
      });
    }
    if (question.kind === 'fill') {
      var accepts = Array.isArray(question.accept) ? question.accept : [];
      if (!accepts.length) return Promise.resolve({ ok: false, reason: 'no accepted answer' });
      var wanted = expectedFromPrompt(question.prompt);
      if (wanted == null) return Promise.resolve({ ok: false, reason: 'prompt output is required' });
      return Promise.all(accepts.map(function (answer) {
        return runStdout(String(question.code || '').replace('____', answer)).then(function (result) {
          if (!result || !result.ok) return false;
          if (wanted == null) return true;
          return normalize(result.stdout) === wanted;
        });
      })).then(function (results) {
        var ok = results.every(Boolean);
        return ok ? { ok: true, reason: '' } : { ok: false, reason: 'every accepted answer must produce the prompt output' };
      });
    }
    if (question.kind === 'code') {
      if (!PM.py || !PM.py.runUntrusted) {
        return Promise.resolve({ ok: false, reason: 'Python worker is not available.' });
      }
      return PM.py.runUntrusted({
        kind: question.mode === 'func' ? 'func' : 'expr',
        code: question.solution || question.starter,
        fn: question.fn,
        tests: question.tests || []
      }).then(function (result) {
        if (!result || !result.ok) {
          return { ok: false, reason: result && result.error || 'run failed' };
        }
        var results = result.results || [];
        var ok = results.length > 0 && results.every(function (test) { return !!test.pass; });
        return ok ? { ok: true, reason: '' } : { ok: false, reason: 'a test failed' };
      });
    }
    return Promise.resolve({ ok: false, reason: 'unknown kind' });
  };

  V.batch = function (questions) {
    return Promise.all((questions || []).map(function (question) {
      return V.question(question);
    }));
  };

  V.normalize = normalize;
})();
