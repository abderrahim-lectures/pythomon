/* Pythomon — opt-in multi-model error analysis and validated AI adaptation */
(function () {
  'use strict';

  var AA = PM.aiAdaptive = {};
  var TIERS = ['novice', 'apprentice', 'adept'];
  var KINDS = ['mc', 'fill', 'code'];

  function finite(value) { return typeof value === 'number' && isFinite(value); }
  function round(value) { return Math.round(value * 1000) / 1000; }

  function parseSummary(text) {
    if (typeof text !== 'string' || new TextEncoder().encode(text).length > 4096) {
      throw new Error('Invalid anonymous summary.');
    }
    var summary = JSON.parse(text);
    if (!summary || summary.schema !== 'pythomon.adaptation-summary.v1' || !Array.isArray(summary.topics)) {
      throw new Error('Invalid anonymous summary.');
    }
    return summary;
  }

  function battleReachable(target) {
    if (typeof PM.battleTier === 'function' && target.tier !== PM.battleTier()) return false;
    if (!PM.data) return true;
    var trainers = PM.data.trainers || {};
    var species = PM.data.SPECIES || {};
    if (!Object.keys(trainers).length && !Object.keys(species).length) return true;
    return Object.keys(trainers).some(function (id) {
      return trainers[id] && trainers[id].topic === target.topic;
    }) || Object.keys(species).some(function (id) {
      return species[id] && species[id].type === target.topic;
    });
  }

  function grounded(target, summary) {
    if (!target || typeof target.topic !== 'string' || TIERS.indexOf(target.tier) < 0 ||
        KINDS.indexOf(target.kind) < 0 || !finite(target.priority) || target.priority < 0 || target.priority > 1) {
      return false;
    }
    if (!battleReachable(target)) return false;
    return summary.topics.some(function (topic) {
      return topic && topic.topic === target.topic && Array.isArray(topic.kinds) &&
        topic.kinds.indexOf(target.kind) >= 0 && (typeof topic.tier !== 'string' || topic.tier === target.tier);
    });
  }

  function validTargets(data, summary) {
    var list = data && Array.isArray(data.targets) ? data.targets : [];
    return list.filter(function (target) { return grounded(target, summary); }).slice(0, 2).map(function (target) {
      return {
        topic: target.topic,
        tier: target.tier,
        kind: target.kind,
        priority: round(target.priority)
      };
    });
  }

  function audit(verb, fields) {
    try {
      if (PM.research && typeof PM.research.record === 'function') {
        PM.research.record('mastery', verb, {
          object: { id: verb, type: 'estimate' },
          extensions: Object.assign({ branch: 'ai-adaptive' }, fields),
          result: { success: true, completion: true, extensions: Object.assign({}, fields) }
        });
      }
    } catch (error) {}
  }

  AA.mergeTargets = function (attempts) {
    var groups = Object.create(null);
    attempts.slice().sort(function (a, b) { return String(a.model).localeCompare(String(b.model)); })
      .forEach(function (attempt) {
        (attempt.targets || []).forEach(function (target) {
          var key = target.topic + '|' + target.tier + '|' + target.kind;
          if (!groups[key]) groups[key] = { key: key, topic: target.topic, tier: target.tier, kind: target.kind, priorities: [], models: Object.create(null) };
          groups[key].priorities.push(target.priority);
          groups[key].models[attempt.model] = true;
        });
      });
    return Object.keys(groups).map(function (key) {
      var group = groups[key];
      var priority = group.priorities.reduce(function (sum, value) { return sum + value; }, 0) / group.priorities.length;
      return {
        topic: group.topic,
        tier: group.tier,
        kind: group.kind,
        priority: round(priority),
        support: Object.keys(group.models).length
      };
    }).sort(function (a, b) {
      return b.support - a.support || b.priority - a.priority ||
        (a.topic + '|' + a.tier + '|' + a.kind).localeCompare(b.topic + '|' + b.tier + '|' + b.kind);
    }).slice(0, 2);
  };

  AA.analyzeErrors = function (summaryText) {
    var summary;
    try { summary = parseSummary(summaryText); } catch (error) {
      return Promise.resolve({ ok: false, reason: 'Invalid anonymous summary.' });
    }
    var status = PM.ai.status();
    if (!status.analysisReady || !Array.isArray(status.models) || status.models.length < 2) {
      return Promise.resolve({ ok: false, reason: 'Multi-model analysis needs two different model ids and a secure endpoint.' });
    }
    var models = status.models.slice().sort();
    var prompt = PM.prompts.errorAnalysis(summaryText);
    var requests = models.map(function (model) {
      return PM.ai._requestJson(model, PM.prompts.errorAnalysisSystem, prompt, { temperature: 0, maxTokens: 800 });
    });
    return Promise.allSettled(requests).then(function (settled) {
      var attempts = settled.map(function (result, index) {
        if (result.status !== 'fulfilled') {
          return {
            model: models[index],
            ok: false,
            kind: result.reason && result.reason.kind || 'network',
            status: result.reason && result.reason.status || null,
            targets: []
          };
        }
        var targets = validTargets(result.value, summary);
        return { model: models[index], ok: targets.length > 0, kind: targets.length ? null : 'validation', status: null, targets: targets };
      });
      var valid = attempts.filter(function (attempt) { return attempt.ok; });
      if (valid.length < 2) {
        return { ok: false, reason: 'Two valid model analyses are required.', attempts: attempts };
      }
      var targets = AA.mergeTargets(valid);
      audit('adaptive-analysis', { modelCount: models.length, targetCount: targets.length });
      return { ok: true, targets: targets, attempts: attempts };
    });
  };

  AA.generateAdaptive = function (summaryText, targets, ctx) {
    var summary;
    try { summary = parseSummary(summaryText); } catch (error) {
      return Promise.resolve({ ok: false, reason: 'Invalid anonymous summary.' });
    }
    var target = Array.isArray(targets) && targets.length ? targets[0] : null;
    if (!grounded(target, summary)) {
      return Promise.resolve({ ok: false, reason: 'The adaptive target is not supported by the summary.' });
    }
    var context = {
      topic: target.topic,
      tier: target.tier,
      kind: target.kind,
      used: ctx && Array.isArray(ctx.used) ? ctx.used.slice() : [],
      codes: ctx && Array.isArray(ctx.codes) ? ctx.codes.slice() : [],
      target: ctx && finite(ctx.target) ? ctx.target : 0.775,
      chapterId: ctx && ctx.chapterId || (PM.questionStory ? PM.questionStory.current(target.topic).chapterId : null)
    };
    var prompt = PM.prompts.adaptiveQuestion(summaryText, target, context.target, context);
    return PM.ai._requestJson(PM.ai.current().model, PM.prompts.questionSystem, prompt, { temperature: 0.75, maxTokens: 4000 })
      .then(function (parsed) {
        var list = parsed && Array.isArray(parsed.questions) ? parsed.questions : [];
        if (!list.length) {
          return { ok: false, reason: 'No validated question was produced.', targets: targets, accepted: 0, rejected: 0 };
        }
        return PM.ai._validateAndCache(list[0], context).then(function (checked) {
          var accepted = checked.ok ? 1 : 0;
          var rejected = checked.ok ? 0 : 1;
          audit('adaptive-generation', { accepted: accepted, rejected: rejected, targetCount: targets.length });
          if (!checked.ok) {
            return {
              ok: false,
              reason: checked.reason === 'validation-unavailable' ? 'validation-unavailable' : 'No validated question was produced.',
              targets: targets,
              accepted: 0,
              rejected: rejected
            };
          }
          return { ok: true, targets: targets, accepted: 1, rejected: 0, question: checked.question };
        });
      }, function (error) {
        return {
          ok: false,
          reason: 'Adaptive question generation failed.',
          kind: error && error.kind || 'network',
          status: error && error.status || null,
          targets: targets,
          accepted: 0,
          rejected: 0
        };
      });
  };

  AA.run = function (summaryText, ctx) {
    return AA.analyzeErrors(summaryText).then(function (analysis) {
      if (!analysis.ok) return analysis;
      return AA.generateAdaptive(summaryText, analysis.targets, ctx).then(function (generated) {
        if (!generated.ok) return generated;
        return {
          ok: true,
          targets: analysis.targets,
          attempts: analysis.attempts,
          accepted: generated.accepted,
          rejected: generated.rejected,
          question: generated.question
        };
      });
    });
  };
})();
