(function () {
  'use strict';
  var SITE = window.SITE || { name: 'IT Academy' };
  document.documentElement.classList.add('js');

  /* ---- name / title -------------------------------------------------- */
  document.querySelectorAll('[data-site-name]').forEach(function (el) {
    el.textContent = SITE.name;
  });
  var page = document.body.getAttribute('data-page');
  document.title = page ? SITE.name + ' — ' + page : SITE.name;

  /* ---- nav ----------------------------------------------------------- */
  var nav = document.querySelector('.nav');
  if (nav) {
    var toggle = nav.querySelector('.nav-toggle');
    if (toggle) {
      toggle.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.textContent = open ? 'Close' : 'Menu';
      });
    }
    var onScroll = function () {
      nav.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---- reveal -------------------------------------------------------- */
  var revealables = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseInt(el.getAttribute('data-reveal') || '0', 10);
        window.setTimeout(function () { el.classList.add('is-in'); }, delay);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* progress bars fill when their card comes into view */
  var bars = document.querySelectorAll('.bar i[data-value]');
  if ('IntersectionObserver' in window) {
    var bo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        window.setTimeout(function () { el.style.width = el.getAttribute('data-value') + '%'; }, 220);
        bo.unobserve(el);
      });
    }, { threshold: 0.4 });
    bars.forEach(function (b) { bo.observe(b); });
  } else {
    bars.forEach(function (b) { b.style.width = b.getAttribute('data-value') + '%'; });
  }

  /* ---- questions ----------------------------------------------------- */
  document.querySelectorAll('[data-quiz]').forEach(function (quiz) {
    var questions = quiz.querySelectorAll('.q');
    quiz.addEventListener('click', function (e) {
      var opt = e.target.closest('.opt');
      if (!opt || !quiz.contains(opt)) return;
      var q = opt.closest('.q');
      if (q.hasAttribute('data-locked')) return;
      var picked = q.querySelectorAll('.opt');
      picked.forEach(function (o) {
        o.classList.remove('is-picked', 'is-correct', 'is-wrong');
        o.setAttribute('aria-checked', 'false');
        var tag = o.querySelector('.tag');
        if (tag) tag.textContent = '';
      });
      opt.classList.add('is-picked');
      opt.setAttribute('aria-checked', 'true');
      var answer = q.getAttribute('data-answer');
      var chosen = opt.getAttribute('data-key');
      if (answer) {
        q.querySelectorAll('.opt').forEach(function (o) {
          if (o.getAttribute('data-key') === answer) {
            o.classList.add('is-correct');
            var t = o.querySelector('.tag');
            if (t) t.textContent = 'correct';
          }
        });
        if (chosen !== answer) {
          opt.classList.add('is-wrong');
          var tw = opt.querySelector('.tag');
          if (tw) tw.textContent = 'your answer';
        }
      }
      var score = 0;
      var total = 0;
      questions.forEach(function (qq) {
        if (!qq.getAttribute('data-answer')) return;
        total++;
        var c = qq.querySelector('.opt.is-correct');
        if (c && c.classList.contains('is-picked')) score++;
      });
      var out = quiz.querySelector('[data-score]');
      if (out && total) {
        out.textContent = score + ' / ' + total;
        var word = quiz.querySelector('[data-score-word]');
        if (word) word.textContent = score === total ? 'all correct' : 'correct';
      }
    });
  });

  /* ---- reveal the model solution ------------------------------------- */
  document.querySelectorAll('[data-toggle-solution]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.getAttribute('data-toggle-solution'));
      if (!target) return;
      var hidden = target.hasAttribute('hidden');
      if (hidden) {
        target.removeAttribute('hidden');
        btn.textContent = 'Hide model solution';
      } else {
        target.setAttribute('hidden', '');
        btn.textContent = 'Reveal model solution';
      }
    });
  });

  /* ---- self-check boxes ---------------------------------------------- */
  document.querySelectorAll('.check').forEach(function (check) {
    check.addEventListener('click', function () {
      var on = check.classList.toggle('is-on');
      check.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  });


  /* ---- completion stamp ---------------------------------------------- */
  document.querySelectorAll('.taskcard').forEach(function (card) {
    var checks = card.querySelectorAll('.check');
    if (!checks.length) return;
    var sync = function () {
      var all = Array.prototype.every.call(checks, function (c) { return c.classList.contains('is-on'); });
      card.classList.toggle('is-done', all);
    };
    checks.forEach(function (c) { c.addEventListener('click', sync); });
    sync();
  });

  /* ---- lesson step rail ---------------------------------------------- */
  var rail = document.querySelector('.steprail');
  if (rail) {
    var steps = Array.prototype.slice.call(rail.querySelectorAll('.sr-step'));
    var sections = steps.map(function (s) {
      return document.querySelector('[data-step="' + s.getAttribute('data-target') + '"]');
    });
    var fill = rail.querySelector('.steprail-progress');
    var main = document.querySelector('.lesson-wrap');
    var update = function () {
      var y = window.scrollY + window.innerHeight * 0.35;
      var active = 0;
      sections.forEach(function (sec, i) {
        if (sec && sec.offsetTop <= y) active = i;
      });
      steps.forEach(function (s, i) {
        s.classList.toggle('is-active', i === active);
        s.classList.toggle('is-done', i < active);
      });
      if (fill && main) {
        var start = main.offsetTop;
        var end = start + main.offsetHeight - window.innerHeight;
        var p = (window.scrollY - start) / Math.max(1, end - start);
        fill.style.width = Math.max(0, Math.min(1, p)) * 100 + '%';
      }
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
  }
})();
