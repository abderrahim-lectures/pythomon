/* Pythomon — every LLM prompt used by the game */
(function () {
  'use strict';

  var P = PM.prompts = {};

  // The only system prompt used today: generated battle questions.
  P.questionSystem = [
    'You are a Python tutor writing one battle round for Pythomon, a Game Boy style learning RPG.',
    'Return only a JSON object with a "questions" array. No markdown and no commentary.',
    'Every question must be solvable from its prompt, code and listed fields.',
    'For mc and fill, the code must be runnable Python and must print the value the question asks about.',
    'For fill, the code must run after the blank is filled.',
    'Never use input(), network access, randomness, or file reads and writes in expected answers.',
    'Standard-library imports such as math, json and pathlib are allowed.'
  ].join(' ');

  // Plain-language scope for each topic id. The model needs the scope, not
  // just the id, or "func" and "module" produce the same questions.
  P.topicHints = {
    basics: 'values, print, variables, comments, first errors',
    int: 'ints, floats, arithmetic, precedence, conversions',
    bool: 'booleans, comparisons, if/elif/else, truthiness',
    control: 'while, for, range, break, continue, accumulators',
    list: 'lists, indexing, slicing, methods, tuples',
    dict: 'dictionaries, keys, get, sets, comprehensions',
    str: 'string indexing, slicing, methods, f-strings',
    func: 'defining functions, parameters, return, scope, closures, decorators',
    module: 'imports, modules, standard library, recursion, exceptions',
    class: 'classes, __init__, self, attributes, methods',
    oop: 'inheritance, composition, super, dunder methods',
    typing: 'dataclasses, type hints, protocols, duck typing',
    file: 'files, encodings, pathlib, context managers',
    data: 'CSV, JSON, regular expressions, dates',
    error: 'SQLite, HTTP APIs, pytest, exceptions',
    iter: 'iterators, generators, threads, locks, processes',
    concurrency: 'asyncio, async/await, gather, packaging, capstone'
  };

  var KIND_SCHEMAS = {
    mc: 'mc needs: kind, topic, tier, prompt, code (a print statement), options (4 distinct short strings), answer (0-3), explain.',
    fill: 'fill needs: kind, topic, tier, prompt ending "output is VALUE", code (runnable with one ____), accept (1-3 exact strings), explain.',
    code: 'code needs: kind, topic, tier, prompt, starter with one ____, solution (the starter with the blank filled), mode (expr or func), tests, explain. expr uses tests:[{"expect": value}] and the starter must set result. func uses fn and tests:[{"args":[...],"expect": value}].'
  };

  // User prompt for one batch: exactly one mc, one fill and one code question.
  P.questionBatch = function (ctx) {
    var avoid = (ctx.codes || []).slice(-10);
    var hint = P.topicHints[ctx.topic] || 'Python';
    var story = PM.questionStory.contract(ctx);
    return [
      'Write exactly one multiple-choice, one fill-in-the-blank and one code question.',
      'Topic: ' + ctx.topic + ' (' + hint + '). Tier: ' + ctx.tier + '. Keep language plain and short.',
      'Give each question a difficulty from 0 (easy) to 1 (hard) in "difficulty".',
      'Target success band: ' + (ctx.target || 0.775) + '.',
      'Exact story contract: ' + JSON.stringify(story) + '. Return it unchanged as "story" in every question. Keep the scene and task inside this context and serve this purpose. Do not substitute another context or goal.',
      KIND_SCHEMAS.mc,
      KIND_SCHEMAS.fill,
      KIND_SCHEMAS.code,
      'Use values JSON can encode.',
      'Use fresh examples. Do not reuse these code examples: ' + JSON.stringify(avoid),
      'The player has already seen these ids: ' + JSON.stringify((ctx.used || []).slice(-20))
    ].join('\n');
  };

  P.errorAnalysisSystem = [
    'You are a Python tutor performing an error analysis for adaptive learning.',
    'Return only a JSON object with a "targets" array. No markdown and no commentary.',
    'Each target needs topic, tier, kind and priority. Priority is a ranking heuristic from 0 to 1.',
    'Use only topics and question kinds supported by the anonymous summary. Return one or two targets.'
  ].join(' ');

  P.errorAnalysis = function (summaryText) {
    return [
      'Analyze the learner evidence and choose the next practice targets.',
      'Use only these enums: topic from the summary, tier novice|apprentice|adept, kind mc|fill|code.',
      'Do not invent learner details, diagnoses, free-text explanations or targets outside the summary.',
      'Anonymous summary JSON:',
      summaryText
    ].join('\n');
  };

  P.adaptiveQuestion = function (summaryText, target, successTarget, storyContext) {
    var kind = target.kind;
    var schema = KIND_SCHEMAS[kind];
    var story = PM.questionStory.contract(Object.assign({ topic: target.topic, tier: target.tier }, storyContext || {}));
    return [
      'Write exactly one ' + kind + ' question for the validated adaptive target.',
      'Return a JSON object with a "questions" array containing exactly one question.',
      'Topic: ' + target.topic + '. Tier: ' + target.tier + '. Kind: ' + kind + '.',
      'Target success rate: ' + (successTarget || 0.775) + '. Give a difficulty from 0 (easy) to 1 (hard).',
      schema,
      'Exact story contract: ' + JSON.stringify(story) + '. Return it unchanged as "story". Keep the scene and task inside this context and serve this purpose. Do not substitute another context or goal.',
      'Use plain language and a fresh, short example. Do not use input, network access, randomness or file operations.',
      'Anonymous evidence that motivated this target:',
      summaryText
    ].join('\n');
  };
})();
