/**
 * Quiz engine: pure logic, no DOM assumptions beyond the render callbacks.
 * Responsible for sampling questions, tracking answers, scoring, and
 * building the per-topic breakdown.
 */
(function (global) {
  'use strict';

  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  /** Fisher-Yates shuffle (unbiased). */
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /**
   * Shuffle the answer options of a question and return a new question
   * object whose `answer` index points at the same (correct) option text.
   *
   * The source data keeps the correct option first for easy maintenance;
   * this shuffles it at runtime so the answer is not always "A".
   */
  function shuffleOptions(q) {
    var correctText = q.options[q.answer];
    var others = q.options.filter(function (_, i) { return i !== q.answer; });
    var shuffledOthers = shuffle(others);

    // Random position for the correct option.
    var newAnswer = Math.floor(Math.random() * q.options.length);

    var newOptions = [];
    for (var i = 0; i < q.options.length; i++) {
      if (i === newAnswer) {
        newOptions.push(correctText);
      } else {
        newOptions.push(shuffledOthers.shift());
      }
    }

    var copy = {};
    for (var k in q) {
      if (Object.prototype.hasOwnProperty.call(q, k)) copy[k] = q[k];
    }
    copy.options = newOptions;
    copy.answer = newAnswer;
    return copy;
  }

  /** Sample n random questions from the pool, with options shuffled. */
  function sample(questions, n) {
    return shuffle(questions)
      .slice(0, Math.min(n, questions.length))
      .map(shuffleOptions);
  }

  /** Create a new attempt from the given questions. */
  function createAttempt(questions, opts) {
    opts = opts || {};
    return {
      questions: questions,
      answers: new Array(questions.length).fill(null),
      current: 0,
      mode: opts.mode || 'exam',
      startedAt: Date.now(),
      submitted: false,
      timerSeconds: opts.timerSeconds || 0
    };
  }

  /**
   * Answer a question (index-based).
   * Overwrites any previous selection so candidates can revise an answer.
   * Returns false if the attempt is already submitted or the index is invalid.
   */
  function answer(attempt, qIndex, optionIndex) {
    if (attempt.submitted) return false;
    if (qIndex < 0 || qIndex >= attempt.questions.length) return false;
    var q = attempt.questions[qIndex];
    if (optionIndex < 0 || optionIndex >= q.options.length) return false;
    attempt.answers[qIndex] = optionIndex;
    return true;
  }

  /** Can the attempt be submitted? */
  function canSubmit(attempt) {
    return !attempt.submitted && attempt.answers.some(function (a) { return a !== null; });
  }

  /** Score the attempt. */
  function score(attempt) {
    var correct = 0, answered = 0;
    attempt.answers.forEach(function (a, i) {
      if (a === null) return;
      answered++;
      if (a === attempt.questions[i].answer) correct++;
    });
    var total = attempt.questions.length;
    var percent = total ? Math.round((correct / total) * 100) : 0;
    return {
      correct: correct,
      wrong: answered - correct,
      unanswered: total - answered,
      answered: answered,
      total: total,
      percent: percent,
      passed: percent >= 70
    };
  }

  /** Per-topic breakdown for the result screen. */
  function breakdown(attempt, topics) {
    var map = new Map();
    attempt.questions.forEach(function (q, i) {
      if (!map.has(q.topic)) {
        map.set(q.topic, { topic: q.topic, name: topics[q.topic] || q.topic, total: 0, correct: 0 });
      }
      var row = map.get(q.topic);
      row.total++;
      if (attempt.answers[i] === q.answer) row.correct++;
    });
    return Array.from(map.values()).sort(function (a, b) {
      var pa = a.correct / a.total, pb = b.correct / b.total;
      if (pa !== pb) return pa - pb;
      return a.name.localeCompare(b.name);
    });
  }

  /** Count questions per topic in the whole bank. */
  function bankStats(questions, topics) {
    var per = new Map();
    var perLevel = { basic: 0, advanced: 0, expert: 0 };
    questions.forEach(function (q) {
      per.set(q.topic, (per.get(q.topic) || 0) + 1);
      if (perLevel[q.level] !== undefined) perLevel[q.level]++;
    });
    return {
      total: questions.length,
      perTopic: Array.from(per.entries()).map(function (e) {
        return { topic: e[0], name: topics[e[0]] || e[0], count: e[1] };
      }),
      perLevel: perLevel
    };
  }

  /** Format seconds -> mm:ss */
  function formatTime(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  global.Quiz = {
    LETTERS: LETTERS,
    shuffle: shuffle,
    shuffleOptions: shuffleOptions,
    sample: sample,
    createAttempt: createAttempt,
    answer: answer,
    canSubmit: canSubmit,
    score: score,
    breakdown: breakdown,
    bankStats: bankStats,
    formatTime: formatTime
  };
})(window);
