/* Pythomon — trusted story context and learning purpose for every question */
(function () {
  'use strict';

  var Q = PM.questionStory = {};

  function curriculum() { return PM.curriculum || { REGIONS: [], LIST: [] }; }
  function regions() { return curriculum().REGIONS || []; }
  function lessons() { return curriculum().LIST || []; }

  function regionByChapter(chapterId) {
    var number = Number(String(chapterId == null ? '' : chapterId).replace(/^ch/, ''));
    return regions().filter(function (region) { return region.chapter === number; })[0] || null;
  }

  function trainerRegion(trainerId) {
    var maps = PM.data && PM.data.MAPS ? PM.data.MAPS : {};
    var mapId = Object.keys(maps).filter(function (id) {
      return (maps[id].warps || []).some(function (warp) { return warp.gym === trainerId; });
    })[0];
    return mapId && curriculum().region ? curriculum().region(mapId) : null;
  }

  function resolveRegion(ctx) {
    var lesson = ctx.lessonId && curriculum().lesson ? curriculum().lesson(ctx.lessonId) : null;
    if (lesson) return curriculum().region(lesson.region);
    if (ctx.chapterId) {
      var byChapter = regionByChapter(ctx.chapterId);
      if (byChapter) return byChapter;
    }
    if (ctx.trainerId) {
      var byTrainer = trainerRegion(ctx.trainerId);
      if (byTrainer) return byTrainer;
    }
    if (ctx.mapId && curriculum().region) {
      var byMap = curriculum().region(ctx.mapId);
      if (byMap) return byMap;
    }
    return regions().filter(function (region) { return region.topic === ctx.topic; })[0] || regions()[0] || null;
  }

  Q.chapterFor = function (context) {
    var region = resolveRegion(context || {});
    return region ? 'ch' + region.chapter : 'ch1';
  };

  Q.contract = function (context) {
    var ctx = context || {};
    var lesson = ctx.lessonId && curriculum().lesson ? curriculum().lesson(ctx.lessonId) : null;
    var region = resolveRegion(Object.assign({}, ctx, { topic: lesson ? lesson.topic : ctx.topic }));
    var chapterId = region ? 'ch' + region.chapter : 'ch1';
    var chapter = (PM.story && PM.story.chapters || []).filter(function (item) {
      return item.id === chapterId;
    })[0];
    var purposeRegion = region;
    if (region && ctx.topic && region.topic !== ctx.topic) {
      purposeRegion = regions().filter(function (item) { return item.topic === ctx.topic; })[0] || region;
    }
    var regionLessons = purposeRegion ? lessons().filter(function (item) { return item.region === purposeRegion.id; }) : [];
    var purpose = lesson ? lesson.can : regionLessons.map(function (item) { return item.can; }).join(' ');
    var result = {
      chapterId: chapterId,
      context: (chapter ? chapter.title : 'Serpentia') + ' · ' + (region ? region.name : 'THE SOURCE'),
      purpose: purpose || 'Read, write and check Python in the current story.'
    };
    if (lesson) result.lessonId = lesson.id;
    return result;
  };

  function sameStory(left, right) {
    return !!left && !!right && left.chapterId === right.chapterId &&
      left.context === right.context && left.purpose === right.purpose &&
      (left.lessonId || null) === (right.lessonId || null);
  }

  Q.bind = function (question, context) {
    if (!question) return question;
    var ctx = Object.assign({ topic: question.topic }, context || {});
    var expected = Q.contract(ctx);
    if (question.source === 'ai' && question.story && !sameStory(question.story, expected)) return null;
    return Object.assign({}, question, { story: expected });
  };

  Q.accept = function (raw, normalized, context) {
    var expected = Q.contract(Object.assign({ topic: normalized.topic }, context || {}));
    if ((context || raw.story) && !sameStory(raw.story, expected)) return null;
    return Object.assign({}, normalized, { story: expected });
  };

  Q.isBound = function (question) {
    if (!question || !question.story) return false;
    return sameStory(question.story, Q.contract({
      topic: question.topic, chapterId: question.story.chapterId, lessonId: question.story.lessonId
    }));
  };

  Q.matches = function (question, context) {
    return !!question && sameStory(question.story, Q.contract(context || {}));
  };

  Q.current = function (topic) {
    var battle = PM.battleInfo ? PM.battleInfo() : null;
    if (battle && battle.topic === topic && battle.chapterId) {
      return { topic: topic, chapterId: battle.chapterId };
    }
    return { topic: topic };
  };
})();
