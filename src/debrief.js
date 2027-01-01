/* Pythomon — dedicated post-battle debrief screen */
(function () {
  'use strict';

  var D = PM.debrief = function (trainerId) { return D.open(trainerId); };
  var S = null;
  var input = null;
  var resolveFn = null;

  function researchEvent(category, verb, data) {
    if (!PM.research || typeof PM.research.record !== 'function') return null;
    try { return PM.research.record(category, verb, data || {}); } catch (e) { return null; }
  }

  function researchActive() {
    return PM.research && typeof PM.research.activeMs === 'function' ? PM.research.activeMs() : 0;
  }

  function researchElapsed() {
    return (S.researchOffset || 0) + Math.max(0, researchActive() - S.researchStartActive);
  }

  D.rebaseResearch = function (preserve) {
    if (!S) return;
    var active = researchActive();
    if (preserve) {
      S.researchOffset = (S.researchOffset || 0) + Math.max(0, active - S.researchStartActive);
    }
    S.researchStartActive = active;
  };

  D.active = false;
  D._promise = null;

  function ensureInput() {
    if (input) return input;
    input = document.createElement('input');
    input.type = 'text';
    input.id = 'debrief-input';
    input.maxLength = 240;
    input.setAttribute('aria-label', 'What will you try next?');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('spellcheck', 'false');
    input.style.cssText = 'position:absolute;left:-9999px;top:0;width:1px;height:1px;opacity:0;';
    input.addEventListener('input', function () {
      if (!S) return;
      S.text = String(input.value || '').slice(0, 240);
    });
    input.addEventListener('keydown', function (event) {
      if (!S) return;
      if (event.key === 'Enter') {
        event.preventDefault();
        close(true);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        close(false);
      }
    });
    (document.getElementById('frame') || document.body).appendChild(input);
    return input;
  }

  function summaryFor(trainerId) {
    var trainer = PM.data && PM.data.trainers ? PM.data.trainers[trainerId] : null;
    var topic = trainer ? trainer.topic : 'int';
    var row = null;
    if (PM.mastery) {
      PM.mastery.summary().forEach(function (entry) {
        if (entry.topic === topic) row = entry;
      });
    }
    return {
      trainer: trainer,
      topic: topic,
      answered: row ? row.answered : 0,
      correct: row ? row.correct : 0,
      wrongKind: row ? row.weakestKind : null
    };
  }

  function ensureInputValue() {
    var field = ensureInput();
    field.value = S ? S.text : '';
    try { field.focus(); } catch (e) {}
  }

  function close(save) {
    if (!S) return;
    var note = save ? String(S.text || '').trim().slice(0, 240) : '';
    var origin = !save ? 'escape' : (note ? 'edited' : 'empty-save');
    researchEvent('reflection', save ? 'saved' : 'skipped', {
      object: { id: String(S.trainerId || 'reflection'), type: 'reflection' },
      extensions: { topic: S.topic, origin: origin },
      result: {
        completion: origin === 'edited',
        response: note,
        extensions: {
          origin: origin,
          activeMs: researchElapsed(),
          noteLength: origin === 'edited' ? note.length : 0
        }
      }
    });
    if (!note) note = 'keep going';
    var list = PM.state && (PM.state.debriefs || (PM.state.debriefs = []));
    if (list) {
      list.push({ badge: String(S.trainerId || '').slice(0, 20), at: Date.now(), note: note });
      if (list.length > 16) list.splice(0, list.length - 16);
      if (PM.autosave) PM.autosave();
    }
    D.active = false;
    S = null;
    try { if (input) input.blur(); } catch (e) {}
    var resolve = resolveFn;
    resolveFn = null;
    if (resolve) resolve(note);
  }

  D.open = function (trainerId) {
    if (!PM.state) return Promise.resolve(null);
    if (D.active) return D._promise;
    var info = summaryFor(trainerId);
    S = {
      trainerId: trainerId,
      trainer: info.trainer,
      topic: info.topic,
      answered: info.answered,
      correct: info.correct,
      wrongKind: info.wrongKind,
      text: ''
    };
    S.researchStartActive = researchActive();
    S.researchOffset = 0;
    researchEvent('reflection', 'opened', {
      object: { id: String(S.trainerId || 'reflection'), type: 'reflection' },
      extensions: { topic: S.topic },
      result: { completion: false }
    });
    D.active = true;
    D._promise = new Promise(function (resolve) { resolveFn = resolve; });
    ensureInputValue();
    return D._promise;
  };

  D.tick = function () {
    // The hidden input owns typing; the frame only redraws.
  };

  D.close = close;

  D.render = function () {
    if (!D.active || !S) return;
    PM.rect(0, 0, 160, 144, '#0d1a14');
    PM.ui.frame(4, 6, 152, 132);
    PM.textCenter('DEBRIEF', 80, 12, PM.C.ink, 8);
    var name = S.trainer ? S.trainer.name : 'TRAINER';
    PM.textCenter(name + ' · ' + S.topic.toUpperCase(), 80, 24, PM.C.green, 6);
    PM.textCenter('SCORE ' + S.correct + ' / ' + S.answered, 80, 34, PM.C.grey, 6);
    if (S.wrongKind) {
      PM.text('RECURRING ERROR: ' + S.wrongKind.toUpperCase(), 10, 48, PM.C.red, 6);
    } else {
      PM.text('NO RECURRING ERROR YET', 10, 48, PM.C.grey, 6);
    }
    PM.text('WHAT WILL YOU TRY NEXT?', 10, 62, PM.C.ink, 6);
    PM.rect(8, 72, 144, 34, PM.C.paperShade);
    PM.rect(9, 73, 142, 32, PM.C.paper);
    var text = S.text || 'Type one sentence.';
    var color = S.text ? PM.C.ink : PM.C.grey;
    PM.wrap(text, 22).slice(0, 3).forEach(function (line, i) {
      PM.text(line, 12, 77 + i * 10, color, 6);
    });
    if (Math.floor(Date.now() / 400) % 2 === 0) {
      var lines = PM.wrap(text, 22).slice(0, 3);
      var last = lines.length ? lines[lines.length - 1] : '';
      PM.rect(12 + Math.min(21, last.length) * 6, 77 + Math.max(0, lines.length - 1) * 10, 1, 7, PM.C.ink);
    }
    PM.text('ENTER: SAVE   ESC: SKIP', 10, 112, PM.C.ink, 6);
    PM.text('SAVED WITH THIS RUN', 10, 122, PM.C.grey, 6);
  };
})();
