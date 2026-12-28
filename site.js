(function () {
  'use strict';
  var SITE = window.SITE || { name: 'IT Academy' };
  document.documentElement.classList.add('js');

  /* ---- name and title ------------------------------------------------- */
  document.querySelectorAll('[data-site-name]').forEach(function (el) {
    el.textContent = SITE.name;
  });
  var title = document.body.getAttribute('data-title');
  if (title) document.title = title;

  /* ---- nav ------------------------------------------------------------ */
  var nav = document.querySelector('.nav');
  if (nav) {
    var toggle = nav.querySelector('.nav-toggle');
    if (toggle) {
      toggle.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        var openLabel = toggle.getAttribute('data-label-open') || 'Menu';
        var closeLabel = toggle.getAttribute('data-label-close') || 'Close';
        toggle.textContent = open ? closeLabel : openLabel;
      });
    }
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---- reveal on scroll ----------------------------------------------- */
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

  /* ---- questions ------------------------------------------------------ */
  document.querySelectorAll('[data-quiz]').forEach(function (quiz) {
    var questions = quiz.querySelectorAll('.q');
    var wCorrect = quiz.getAttribute('data-word-correct') || 'correct';
    var wYours = quiz.getAttribute('data-word-yours') || 'your answer';
    var wAll = quiz.getAttribute('data-word-all') || 'all correct';
    quiz.addEventListener('click', function (e) {
      var opt = e.target.closest('.opt');
      if (!opt || !quiz.contains(opt)) return;
      var q = opt.closest('.q');
      if (q.hasAttribute('data-locked')) return;
      q.querySelectorAll('.opt').forEach(function (o) {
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
            if (t) t.textContent = wCorrect;
          }
        });
        if (chosen !== answer) {
          opt.classList.add('is-wrong');
          var tw = opt.querySelector('.tag');
          if (tw) tw.textContent = wYours;
        }
      }
      var score = 0, total = 0;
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
        if (word) word.textContent = score === total ? wAll : wCorrect;
      }
    });
  });

  /* ---- model solution ------------------------------------------------- */
  document.querySelectorAll('[data-toggle-solution]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.getAttribute('data-toggle-solution'));
      if (!target) return;
      var show = btn.getAttribute('data-label-show') || 'Reveal model solution';
      var hide = btn.getAttribute('data-label-hide') || 'Hide model solution';
      if (target.hasAttribute('hidden')) {
        target.removeAttribute('hidden');
        btn.textContent = hide;
      } else {
        target.setAttribute('hidden', '');
        btn.textContent = show;
      }
    });
  });

  /* ---- self-check boxes ----------------------------------------------- */
  document.querySelectorAll('.check').forEach(function (check) {
    check.addEventListener('click', function () {
      var on = check.classList.toggle('is-on');
      check.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  });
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

  /* ---- lesson step rail ----------------------------------------------- */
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
      sections.forEach(function (sec, i) { if (sec && sec.offsetTop <= y) active = i; });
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

  /* ---- progress, saved in this browser only ----------------------------
     No account, no server. The key is shared by the lesson pages (which write)
     and the course page (which reads). */
  var KEY = 'ita-progress';
  var read = function () {
    try {
      var raw = window.localStorage.getItem(KEY);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  };
  var write = function (list) {
    try { window.localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  };
  var has = function (id) { return read().indexOf(id) !== -1; };

  document.querySelectorAll('[data-mark-done]').forEach(function (btn) {
    var id = btn.getAttribute('data-mark-done');
    var on = btn.getAttribute('data-label-done') || 'Done';
    var off = btn.getAttribute('data-label-todo') || 'Mark this lesson done';
    var paint = function (done) {
      btn.classList.toggle('is-done', done);
      btn.setAttribute('aria-pressed', done ? 'true' : 'false');
      btn.textContent = done ? on : off;
    };
    paint(has(id));
    btn.addEventListener('click', function () {
      var list = read();
      var i = list.indexOf(id);
      if (i === -1) list.push(id); else list.splice(i, 1);
      write(list);
      paint(i === -1);
      syncCounts();
    });
  });

  function syncCounts() {
    var list = read();
    document.querySelectorAll('[data-progress-total]').forEach(function (el) {
      var total = parseInt(el.getAttribute('data-progress-total'), 10) || 0;
      var done = 0;
      for (var i = 0; i < list.length; i++) {
        if (String(list[i]).indexOf(el.getAttribute('data-progress-scope') || 'lesson-') === 0) done++;
      }
      var num = el.querySelector('[data-progress-done]');
      if (num) num.textContent = done;
      var bar = el.querySelector('[data-progress-bar]');
      if (bar) bar.style.width = (total ? Math.min(100, (done / total) * 100) : 0) + '%';
      var totalEl = el.querySelector('[data-progress-of]');
      if (totalEl) totalEl.textContent = total;
    });
  }
  syncCounts();

  /* ---- language choice, remembered -------------------------------------
     The switcher is two plain links and needs no script. This only remembers
     which one was pressed, and only the Arabic home page acts on it: if the
     visitor chose English, it sends them to the English home once. Nothing
     else redirects, so a deep link always stays where it points. */
  var LANG_KEY = 'ita-lang';
  document.querySelectorAll('.lang-a').forEach(function (a) {
    a.addEventListener('click', function () {
      var target = a.getAttribute('hreflang');
      try { window.localStorage.setItem(LANG_KEY, target); } catch (e) {}
    });
  });
  var path = window.location.pathname;
  var isArabicHome = /\/it-academy\/(index\.html)?$/.test(path);
  if (isArabicHome && document.documentElement.lang === 'ar') {
    var chosen = null;
    try { chosen = window.localStorage.getItem(LANG_KEY); } catch (e) {}
    if (chosen === 'en') {
      var alt = document.querySelector('link[rel="alternate"][hreflang="en"]');
      if (alt) window.location.replace(alt.getAttribute('href'));
    }
  }
})();
