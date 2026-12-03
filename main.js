/* =========================================================
   Main Street — интерактив
   Без библиотек: меню, появление блоков, активный пункт,
   предвыбор программы и заявка в WhatsApp.
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Шапка при скролле ---------- */
  var header = document.querySelector('.site-header');
  var onScroll = function () {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Мобильное меню ---------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  burger.addEventListener('click', function () {
    setMenu(!nav.classList.contains('is-open'));
  });

  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      burger.focus();
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 980 && nav.classList.contains('is-open')) setMenu(false);
  });

  /* ---------- Появление блоков ---------- */
  var revealTargets = document.querySelectorAll(
    '.sec-head, .about-text > p, .features, .stat, .card, .step, .shot, .review, .price-row, .pay-card, .contact-list li, .map-card, .faq details, .cta-copy, .form, .hero-copy, .hero-visual'
  );

  revealTargets.forEach(function (el) {
    el.classList.add('reveal');
  });

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        // Небольшая задержка для соседних карточек
        var siblings = Array.prototype.slice.call(el.parentElement.children);
        var index = siblings.indexOf(el);
        el.style.setProperty('--d', Math.min(index, 5) * 70 + 'ms');
        el.classList.add('is-in');
        revealObserver.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealTargets.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Активный пункт меню ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));

  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------- Выбор программы из карточки ---------- */
  var programSelect = document.getElementById('program');
  var formSection = document.getElementById('zapis');

  document.querySelectorAll('[data-program]').forEach(function (link) {
    link.addEventListener('click', function () {
      var value = link.getAttribute('data-program');
      if (programSelect) {
        var options = Array.prototype.slice.call(programSelect.options);
        var match = options.some(function (o) { return o.value === value; });
        if (match) programSelect.value = value;
        else programSelect.selectedIndex = 0;
      }
      // Не мешаем стандартному переходу по якорю, только подсвечиваем цель
      if (formSection) {
        formSection.classList.add('is-target');
        setTimeout(function () { formSection.classList.remove('is-target'); }, 1200);
      }
    });
  });

  /* ---------- Форма → WhatsApp ---------- */
  var form = document.getElementById('leadForm');
  var okMessage = document.getElementById('formOk');
  var PHONE = '79805579411';

  function setError(field, text) {
    var wrap = field.closest('.field');
    var err = wrap.querySelector('.err');
    wrap.classList.toggle('has-error', Boolean(text));
    err.textContent = text || '';
  }

  function digits(value) {
    return (value || '').replace(/\D/g, '');
  }

  if (form) {
    // Простая маска для телефона
    var phoneInput = document.getElementById('phone');
    phoneInput.addEventListener('input', function () {
      var d = digits(phoneInput.value);
      if (d.startsWith('8')) d = '7' + d.slice(1);
      if (d && !d.startsWith('7')) d = '7' + d;
      d = d.slice(0, 11);
      var out = '';
      if (d.length) out = '+7';
      if (d.length > 1) out += ' (' + d.slice(1, 4);
      if (d.length >= 5) out += ') ' + d.slice(4, 7);
      if (d.length >= 8) out += '-' + d.slice(7, 9);
      if (d.length >= 10) out += '-' + d.slice(9, 11);
      phoneInput.value = out;
      if (wrapHasError(phoneInput)) setError(phoneInput, '');
    });

    function wrapHasError(el) {
      return el.closest('.field').classList.contains('has-error');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = document.getElementById('name');
      var phone = document.getElementById('phone');
      var program = document.getElementById('program');
      var comment = document.getElementById('comment');
      var valid = true;

      if (name.value.trim().length < 2) {
        setError(name, 'Напишите, пожалуйста, имя');
        valid = false;
      } else setError(name, '');

      var d = digits(phone.value);
      if (d.length < 11) {
        setError(phone, 'Введите номер полностью');
        valid = false;
      } else setError(phone, '');

      if (!valid) {
        var firstError = form.querySelector('.field.has-error input');
        if (firstError) firstError.focus();
        return;
      }

      var lines = [
        'Здравствуйте! Заявка с сайта Main Street.',
        'Имя: ' + name.value.trim(),
        'Телефон: ' + phone.value.trim(),
        'Интересует: ' + program.value
      ];
      if (comment.value.trim()) lines.push('Комментарий: ' + comment.value.trim());

      var url = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(lines.join('\n'));

      if (okMessage) {
        okMessage.hidden = false;
        okMessage.textContent = 'Спасибо! Открываем WhatsApp — останется только нажать «Отправить».';
      }

      window.open(url, '_blank', 'noopener');

      // Показываем подтверждение ненадолго
      setTimeout(function () {
        if (okMessage) okMessage.hidden = true;
        form.reset();
      }, 9000);
    });
  }

  /* ---------- Год в подвале ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
