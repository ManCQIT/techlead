/**
 * UI layer: renders the quiz, handles navigation, timers, result screen.
 */
(function (global) {
  'use strict';

  var LETTERS = Quiz.LETTERS;
  var MODE = {
    EXAM: 'exam',       // answers hidden until submit
    STUDY: 'study'      // answer + explanation shown immediately
  };

  var state = {
    attempt: null,
    mode: MODE.EXAM,
    timerId: null,
    remaining: 0,
    timerOn: false
  };

  /* ------------------------------------------------------------------ */
  /* DOM helpers                                                         */
  /* ------------------------------------------------------------------ */
  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  function el(tag, cls, html) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function md(text) {
    return global.MD ? global.MD.render(text || '') : esc(text || '');
  }

  /* ------------------------------------------------------------------ */
  /* Screens                                                             */
  /* ------------------------------------------------------------------ */
  var screens = {
    home: function () { return $('#screen-home'); },
    quiz: function () { return $('#screen-quiz'); },
    result: function () { return $('#screen-result'); }
  };

  function show(name) {
    Object.keys(screens).forEach(function (k) {
      var node = screens[k]();
      if (node) node.classList.toggle('hidden', k !== name);
    });
    window.scrollTo({ top: 0, behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
  }

  /* ------------------------------------------------------------------ */
  /* Home screen                                                         */
  /* ------------------------------------------------------------------ */
  function renderBankInfo() {
    var stats = Quiz.bankStats(QUESTION_BANK.questions, QUESTION_BANK.topics);
    var box = $('#bank-info');
    if (!box) return;
    box.innerHTML = '';

    var total = el('span', 'chip', 'Tổng ngân hàng <b>' + stats.total + '</b> câu');
    box.appendChild(total);

    stats.perLevel.basic !== undefined && box.appendChild(
      el('span', 'chip', 'Cơ bản <b>' + stats.perLevel.basic + '</b>')
    );
    box.appendChild(el('span', 'chip', 'Nâng cao <b>' + stats.perLevel.advanced + '</b>'));
    box.appendChild(el('span', 'chip', 'Chuyên sâu <b>' + stats.perLevel.expert + '</b>'));
    stats.perTopic.forEach(function (t) {
      box.appendChild(el('span', 'chip', esc(t.name) + ' <b>' + t.count + '</b>'));
    });
  }

  function initModeCards() {
    $$('.mode-card').forEach(function (card) {
      card.addEventListener('click', function () {
        $$('.mode-card').forEach(function (c) { c.classList.remove('active'); });
        card.classList.add('active');
        state.mode = card.dataset.mode;
        var label = $('#start-label');
        if (label) label.textContent = state.mode === MODE.STUDY ? 'Bắt đầu học từng câu' : 'Bắt đầu làm bài';
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Start / restart                                                     */
  /* ------------------------------------------------------------------ */
  function startQuiz(mode) {
    state.mode = mode || state.mode;
    var picked = Quiz.sample(QUESTION_BANK.questions, 20);
    state.attempt = Quiz.createAttempt(picked, { mode: state.mode });
    state.attempt.current = 0;

    $('#mode-badge').textContent = state.mode === MODE.STUDY ? 'Học từng câu' : 'Làm bài';
    $('#mode-hint').textContent = state.mode === MODE.STUDY
      ? 'Sau khi chọn, đáp án và giải thích hiển thị ngay lập tức.'
      : 'Đáp án và giải thích chỉ hiển thị sau khi bạn nộp bài.';

    show('quiz');
    renderQuestion();
    renderNav();
    updateProgress();
    stopTimer();
  }

  function restart() {
    stopTimer();
    show('home');
  }

  /* ------------------------------------------------------------------ */
  /* Timer                                                               */
  /* ------------------------------------------------------------------ */
  function startTimer() {
    stopTimer();
    state.remaining = 20 * 60;
    state.timerOn = true;
    renderTimer();
    state.timerId = setInterval(function () {
      state.remaining--;
      if (state.remaining <= 0) {
        state.remaining = 0;
        stopTimer();
        submitQuiz(true);
        return;
      }
      renderTimer();
    }, 1000);
  }

  function stopTimer() {
    if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
    state.timerOn = false;
  }

  function renderTimer() {
    var node = $('#timer');
    if (!node) return;
    node.textContent = Quiz.formatTime(state.remaining);
    node.classList.toggle('warn', state.remaining <= 300);
    node.classList.toggle('hidden', !state.timerOn);
  }

  /* ------------------------------------------------------------------ */
  /* Question rendering                                                  */
  /* ------------------------------------------------------------------ */
  function renderQuestion() {
    var a = state.attempt;
    var q = a.questions[a.current];
    var host = $('#question-host');
    host.innerHTML = '';

    var card = el('div', 'card question-card');

    // Header: number + tags
    var head = el('div', 'q-head');
    head.appendChild(el('div', 'q-num', 'CÂU ' + (a.current + 1) + ' / ' + a.questions.length));
    var tags = el('div', 'q-tags');
    tags.appendChild(el('span', 'tag tag-topic', esc(QUESTION_BANK.topics[q.topic] || q.topic)));
    var levelLabel = { basic: 'Cơ bản', advanced: 'Nâng cao', expert: 'Chuyên sâu' }[q.level] || q.level;
    tags.appendChild(el('span', 'tag tag-' + q.level, levelLabel));
    head.appendChild(tags);
    card.appendChild(head);

    // Question text
    card.appendChild(el('div', 'q-text', md(q.question)));

    // Options
    var options = el('div', 'options');
    var selected = a.answers[a.current];
    var reveal = a.submitted || state.mode === MODE.STUDY;
    var isCorrect = selected === q.answer;

    q.options.forEach(function (opt, i) {
      var isSel = selected === i;
      var isAns = i === q.answer;
      var cls = 'option';
      if (isSel) cls += ' selected';
      if (reveal) {
        cls += ' disabled';
        if (isAns) cls += ' correct';
        else if (isSel) cls += ' wrong';
      }

      var row = el('label', cls);
      row.appendChild(el('span', 'opt-key', LETTERS[i]));

      var body = el('span', 'opt-text', md(opt));
      row.appendChild(body);

      if (reveal) {
        if (isAns) {
          row.appendChild(el('span', 'opt-marker ok', '✓ ĐÁP ÁN'));
        } else if (isSel) {
          row.appendChild(el('span', 'opt-marker bad', '✗ SAI'));
        }
      }

      if (!a.submitted && state.mode !== MODE.STUDY) {
        row.addEventListener('click', function () {
          selectOption(i);
        });
      }

      options.appendChild(row);
    });
    card.appendChild(options);

    // Explanation
    if (reveal) {
      var explain = el('div', 'explain');
      var exHead = el('div', 'explain-head');
      var verdictText;
      if (selected === null) {
        verdictText = 'Chưa trả lời';
      } else if (isCorrect) {
        verdictText = 'Chính xác';
      } else {
        verdictText = 'Chưa đúng — đáp án là ' + LETTERS[q.answer];
      }
      exHead.appendChild(el('span', '', verdictText));
      exHead.appendChild(el('span', '', '·'));
      exHead.appendChild(el('span', '', 'Giải thích'));
      explain.appendChild(exHead);
      explain.appendChild(el('div', 'explain-body', md(q.explain)));

      if (q.refs && q.refs.length) {
        var refBox = el('div', 'explain-body');
        refBox.style.marginTop = '10px';
        refBox.innerHTML = '<strong>Tài liệu tham khảo</strong><br>' + q.refs.map(function (r) {
          return '<a href="' + esc(r) + '" target="_blank" rel="noopener noreferrer">' + esc(r) + '</a>';
        }).join(' &nbsp;·&nbsp; ');
        explain.appendChild(refBox);
      }
      card.appendChild(explain);
    }

    host.appendChild(card);

    // Actions
    var actions = el('div', 'q-actions');
    if (a.current > 0) {
      var prev = el('button', 'btn', '← Câu trước');
      prev.addEventListener('click', function () { goTo(a.current - 1); });
      actions.appendChild(prev);
    }
    if (a.current < a.questions.length - 1) {
      var next = el('button', 'btn btn-primary', 'Câu sau →');
      next.addEventListener('click', function () { goTo(a.current + 1); });
      actions.appendChild(next);
    } else if (!a.submitted) {
      var submit = el('button', 'btn btn-accent', 'Nộp bài & xem kết quả');
      submit.addEventListener('click', function () { submitQuiz(false); });
      actions.appendChild(submit);
    }
    $('#question-host').appendChild(actions);

    updateProgress();
  }

  function selectOption(optionIndex) {
    var a = state.attempt;
    if (a.submitted) return;

    // Allow changing the answer: overwrite the previous selection.
    if (!Quiz.answer(a, a.current, optionIndex)) return;

    if (state.mode === MODE.STUDY) {
      renderQuestion();
    } else {
      renderQuestion();
      // Auto-advance to the next question in exam mode.
      var nextIndex = a.current + 1;
      if (nextIndex < a.questions.length) {
        goTo(nextIndex);
      }
    }
    renderNav();
  }

  function goTo(index) {
    var a = state.attempt;
    if (!a) return;
    if (index < 0) index = 0;
    if (index > a.questions.length - 1) index = a.questions.length - 1;
    a.current = index;
    renderQuestion();
    renderNav();
  }

  /* ------------------------------------------------------------------ */
  /* Navigation panel                                                    */
  /* ------------------------------------------------------------------ */
  function renderNav() {
    var a = state.attempt;
    var nav = $('#qnav-items');
    nav.innerHTML = '';
    a.questions.forEach(function (q, i) {
      var btn = el('button', 'qnav-item', String(i + 1));
      btn.title = QUESTION_BANK.topics[q.topic] + ' — ' + (a.answers[i] !== null ? 'đã trả lời' : 'chưa trả lời');
      if (a.answers[i] !== null) btn.classList.add('answered');
      if (i === a.current) btn.classList.add('current');
      btn.addEventListener('click', function () { goTo(i); });
      nav.appendChild(btn);
    });

    var answered = a.answers.filter(function (x) { return x !== null; }).length;
    $('#answered-count').textContent = answered + '/' + a.questions.length;
  }

  function updateProgress() {
    var a = state.attempt;
    var answered = a.answers.filter(function (x) { return x !== null; }).length;
    var pct = a.questions.length ? (answered / a.questions.length) * 100 : 0;
    $('#progress-fill').style.width = pct + '%';
    $('#q-position').textContent = (a.current + 1) + ' / ' + a.questions.length;
  }

  /* ------------------------------------------------------------------ */
  /* Submit & result                                                     */
  /* ------------------------------------------------------------------ */
  function submitQuiz(auto) {
    var a = state.attempt;
    if (a.submitted) return;
    if (!auto && !Quiz.canSubmit(a)) {
      alert('Bạn chưa trả lời câu nào. Hãy chọn ít nhất một đáp án.');
      return;
    }
    if (!auto && !confirm('Bạn đã trả lời ' + a.answers.filter(function (x) { return x !== null; }).length +
      '/' + a.questions.length + ' câu. Nộp bài và xem kết quả?')) {
      return;
    }
    a.submitted = true;
    stopTimer();
    renderResult();
    show('result');
  }

  function renderResult() {
    var a = state.attempt;
    var s = Quiz.score(a);
    var rows = Quiz.breakdown(a, QUESTION_BANK.topics);

    $('#score-ring').className = 'score-ring ' + (s.passed ? 'pass' : 'fail');
    $('#score-value').textContent = s.percent + '%';
    $('#result-title').textContent = s.passed ? 'Chúc mừng, bạn đã đạt!' : 'Chưa đạt yêu cầu';
    $('#result-sub').textContent = s.passed
      ? 'Kết quả tốt. Bạn đã trả lời đúng ' + s.correct + '/' + s.total + ' câu.'
      : 'Bạn đã trả lời đúng ' + s.correct + '/' + s.total + ' câu. Xem lại phần giải thích bên dưới để ôn tập.';

    // Stats
    var stats = $('#result-stats');
    stats.innerHTML = '';
    [
      { v: s.correct, l: 'Đúng', c: 'ok' },
      { v: s.wrong, l: 'Sai', c: 'bad' },
      { v: s.unanswered, l: 'Bỏ trống', c: '' },
      { v: s.total, l: 'Tổng', c: '' },
      { v: Quiz.formatTime(Math.round((Date.now() - a.startedAt) / 1000)), l: 'Thời gian', c: '' }
    ].forEach(function (st) {
      var d = el('div', 'stat ' + st.c);
      d.appendChild(el('div', 'st-value', String(st.v)));
      d.appendChild(el('div', 'st-label', st.l));
      stats.appendChild(d);
    });

    // Breakdown
    var bd = $('#breakdown-rows');
    bd.innerHTML = '';
    rows.forEach(function (r) {
      var pct = Math.round((r.correct / r.total) * 100);
      var row = el('div', 'bd-row');
      row.appendChild(el('div', 'bd-name', esc(r.name)));
      var bar = el('div', 'bd-bar');
      var fill = el('div', 'bd-fill' + (pct === 100 ? ' full' : ''));
      fill.style.width = pct + '%';
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el('div', 'bd-score', r.correct + '/' + r.total));
      bd.appendChild(row);
    });

    // Review list
    var rev = $('#review-list');
    rev.innerHTML = '';
    a.questions.forEach(function (q, i) {
      var chosen = a.answers[i];
      var ok = chosen === q.answer;
      var item = el('div', 'review-item ' + (ok ? 'correct' : 'wrong'));

      var head = el('div', 'ri-head');
      head.appendChild(el('span', 'q-num', 'CÂU ' + (i + 1)));
      head.appendChild(el('div', 'ri-q', md(q.question)));
      item.appendChild(head);

      var ans = el('div', 'ri-answers');
      if (chosen === null) {
        ans.innerHTML = '<span class="yours">Chưa trả lời</span>';
      } else {
        ans.innerHTML = 'Bạn chọn: <span class="' + (ok ? 'right' : 'yours') + '">' +
          LETTERS[chosen] + '. ' + esc(q.options[chosen]) + '</span>';
      }
      if (!ok) {
        ans.innerHTML += '<br>Đáp án đúng: <span class="right">' +
          LETTERS[q.answer] + '. ' + esc(q.options[q.answer]) + '</span>';
      }
      item.appendChild(ans);

      var body = el('div', 'explain-body', md(q.explain));
      item.appendChild(body);

      rev.appendChild(item);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Copy buttons on code blocks                                         */
  /* ------------------------------------------------------------------ */
  function initCopyButtons(root) {
    $$('[data-code-copy]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pre = btn.closest('.md-pre');
        var code = pre ? pre.querySelector('code') : null;
        if (!code) return;
        var text = code.textContent;
        var done = function () {
          btn.textContent = 'Đã copy';
          setTimeout(function () { btn.textContent = 'Copy'; }, 1400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done); });
        } else {
          fallbackCopy(text, done);
        }
      });
    });
  }

  function fallbackCopy(text, cb) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); cb(); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  /* ------------------------------------------------------------------ */
  /* Init                                                                */
  /* ------------------------------------------------------------------ */
  function init() {
    renderBankInfo();
    initModeCards();

    $('#btn-start').addEventListener('click', function () {
      startQuiz(state.mode);
      startTimer();
    });

    $('#btn-new-round').addEventListener('click', function () {
      startQuiz(state.mode);
      startTimer();
    });

    $('#btn-review').addEventListener('click', function () {
      $('#review-list').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    $('#btn-back-home').addEventListener('click', restart);

    // Keyboard shortcuts
    document.addEventListener('keydown', function (e) {
      if (screens.quiz().classList.contains('hidden')) return;
      if (e.target.matches('input, textarea')) return;
      var a = state.attempt;
      if (!a) return;
      if (e.key >= '1' && e.key <= '6') {
        var idx = Number(e.key) - 1;
        if (idx < a.questions[a.current].options.length) selectOption(idx);
      } else if (e.key === 'ArrowRight') {
        goTo(a.current + 1);
      } else if (e.key === 'ArrowLeft') {
        goTo(a.current - 1);
      }
    });

    // Delegated copy handler for dynamically rendered markdown
    document.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('[data-code-copy]');
      if (btn && !btn.dataset.bound) {
        btn.dataset.bound = '1';
        initCopyButtons(btn.closest('.md-pre') || document);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);

  global.QuizApp = { start: startQuiz, getState: function () { return state; } };
})(window);
