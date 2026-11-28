(function () {
  'use strict';

  var $ = function (sel, root) {
    return (root || document).querySelector(sel);
  };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  var doc = document.documentElement;
  var nav = $('#nav');
  var progress = $('#progress');
  var toTop = $('#toTop');
  var navToggle = $('#navToggle');
  var navLinks = $$('#navLinks a');
  var sections = $$('main section[id]');

  /* ---------- 滚动：进度条 / 导航 / 当前章节 ---------- */
  var ticking = false;

  function setActive(id) {
    navLinks.forEach(function (link) {
      var on = link.getAttribute('href') === '#' + id;
      link.classList.toggle('is-active', on);
      if (on) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function update() {
    ticking = false;
    var y = window.pageYOffset || doc.scrollTop;
    var max = doc.scrollHeight - window.innerHeight;

    if (progress) {
      progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    }
    if (nav) {
      nav.classList.toggle('scrolled', y > 24);
    }
    if (toTop) {
      toTop.classList.toggle('show', y > 720);
    }

    if (sections.length) {
      var current = sections[0].id;
      for (var i = 0; i < sections.length; i += 1) {
        if (sections[i].offsetTop - 130 <= y) {
          current = sections[i].id;
        }
      }
      setActive(current);
    }
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  update();

  /* ---------- 入场动画 ---------- */
  var reveals = $$('.reveal');

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add('in');
    });
  }

  /* ---------- 移动端菜单 ---------- */
  if (nav && navToggle) {
    var closeNav = function () {
      nav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', '打开菜单');
    };

    navToggle.addEventListener('click', function () {
      var open = !nav.classList.contains('open');
      nav.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    });

    navLinks.forEach(function (link) {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('click', function (event) {
      if (nav.classList.contains('open') && !nav.contains(event.target)) {
        closeNav();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeNav();
      }
    });
  }

  /* ---------- 英雄区鼠标光晕 ---------- */
  var hero = $('.hero');
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  if (hero && finePointer) {
    hero.addEventListener('pointermove', function (event) {
      var rect = hero.getBoundingClientRect();
      var mx = ((event.clientX - rect.left) / rect.width) * 100;
      var my = ((event.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty('--mx', mx.toFixed(2) + '%');
      hero.style.setProperty('--my', my.toFixed(2) + '%');
    });
  }

  /* ---------- 英雄区均衡器 ---------- */
  var eq = $('#eq');
  if (eq) {
    for (var i = 0; i < 14; i += 1) {
      var bar = document.createElement('span');
      bar.style.height = (24 + Math.random() * 76).toFixed(1) + '%';
      bar.style.animationDelay = (-Math.random() * 1.3).toFixed(2) + 's';
      bar.style.animationDuration = (0.8 + Math.random() * 0.9).toFixed(2) + 's';
      eq.appendChild(bar);
    }
  }

  /* ---------- 声音波形 ---------- */
  var wave = $('#wave');
  if (wave) {
    var total = 88;
    for (var j = 0; j < total; j += 1) {
      var line = document.createElement('i');
      var envelope = Math.sin((j / (total - 1)) * Math.PI);
      var detail =
        Math.abs(Math.sin(j * 0.55)) * 0.55 + Math.abs(Math.sin(j * 0.21 + 1.3)) * 0.45;
      var height = Math.max(3, envelope * (0.28 + detail * 0.72) * 100);
      line.style.height = height.toFixed(1) + '%';
      line.style.opacity = (0.22 + envelope * 0.7).toFixed(2);
      wave.appendChild(line);
    }
  }

  /* ---------- 歌单筛选 ---------- */
  var filterButtons = $$('.filter');
  var songCards = $$('.song');

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var filter = button.getAttribute('data-filter');
      filterButtons.forEach(function (btn) {
        btn.classList.toggle('is-active', btn === button);
        btn.setAttribute('aria-pressed', String(btn === button));
      });
      songCards.forEach(function (card) {
        var show = filter === 'all' || card.getAttribute('data-cat') === filter;
        card.classList.toggle('is-hidden', !show);
        if (show) {
          card.classList.add('in');
        }
      });
    });
  });

  /* ---------- 回到顶部 ---------- */
  if (toTop) {
    toTop.addEventListener('click', function () {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  /* ---------- 年份 ---------- */
  var year = $('#year');
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
})();
