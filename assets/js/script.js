(function () {
  'use strict';

  var doc = document;

  // Mobile navigation
  var toggle = doc.querySelector('.nav-toggle');
  var nav = doc.getElementById('primary-nav');
  if (toggle && nav) {
    var openLabel = toggle.getAttribute('data-open-label') || 'Open menu';
    var closeLabel = toggle.getAttribute('data-close-label') || 'Close menu';
    var closeNav = function () {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', openLabel);
      doc.body.classList.remove('nav-open');
    };

    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? closeLabel : openLabel);
      doc.body.classList.toggle('nav-open', open);
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeNav();
    });

    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeNav();
        toggle.focus();
      }
    });
  }

  // Header border and shadow on scroll
  var header = doc.getElementById('site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Current year in the footer
  var year = new Date().getFullYear();
  doc.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = year;
  });

  // Highlight today's sessions in the schedule (0 = Monday ... 6 = Sunday)
  var today = (new Date().getDay() + 6) % 7;
  doc.querySelectorAll('[data-days]').forEach(function (el) {
    var days = el.getAttribute('data-days').split(',');
    if (days.indexOf(String(today)) !== -1) el.classList.add('is-today');
  });

  // Gentle reveal on scroll, with a footer button to turn the animations off
  var reveal = doc.querySelectorAll('.reveal');
  var motionKey = 'sbv-motion-off';
  var motionBtn = doc.querySelector('[data-motion-toggle]');
  var motionOff = false;
  try {
    motionOff = window.localStorage.getItem(motionKey) === '1';
  } catch (e) {}
  var showAllReveal = function () {
    reveal.forEach(function (el) { el.classList.add('is-visible'); });
  };
  var syncMotion = function () {
    doc.documentElement.classList.toggle('motion-off', motionOff);
    if (motionBtn) {
      motionBtn.setAttribute('aria-pressed', motionOff ? 'true' : 'false');
      motionBtn.textContent = motionOff
        ? (motionBtn.getAttribute('data-on-label') || 'Turn animations on')
        : (motionBtn.getAttribute('data-off-label') || 'Turn animations off');
    }
  };
  syncMotion();

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (motionOff || reduceMotion || !('IntersectionObserver' in window)) {
    showAllReveal();
  } else if (reveal.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveal.forEach(function (el) { observer.observe(el); });
  }

  if (motionBtn) {
    motionBtn.addEventListener('click', function () {
      motionOff = !motionOff;
      try {
        window.localStorage.setItem(motionKey, motionOff ? '1' : '0');
      } catch (e) {}
      syncMotion();
      if (motionOff) showAllReveal();
    });
  }
})();
