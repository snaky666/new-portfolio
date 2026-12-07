/**
 * NOVAWEB — Shared behavior
 * - Mobile navigation
 * - Header scroll state
 * - Reveal on scroll
 * - FAQ accordion
 * - Active nav
 * - EN/FR/AR language toggle (data-en / data-fr / data-ar + AR dictionary fallback)
 */
(function () {
  'use strict';

  // ---------- Mobile nav ----------
  const toggle = document.querySelector('.menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      const isOpen = mobileNav.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      document.body.classList.toggle('nav-open', isOpen);
    });
    mobileNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('nav-open');
      });
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) {
        mobileNav.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('nav-open');
      }
    });
  }

  // ---------- Header scroll ----------
  const header = document.querySelector('.site-header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Reveal on scroll ----------
  const reveals = document.querySelectorAll('.reveal');
  // auto-stagger children in common grids
  document.querySelectorAll('.projects-grid, .service-cats, .values-grid, .info-grid, .articles-grid, .results-grid, .process-grid').forEach(function(grid){
    var children = Array.prototype.slice.call(grid.children);
    children.forEach(function(child, i){
      if (!child.classList.contains('reveal')) child.classList.add('reveal');
      if (!child.classList.contains('reveal-delay-1') && !child.classList.contains('reveal-delay-2') && !child.classList.contains('reveal-delay-3')) {
        child.style.transitionDelay = ((i % 4) * 0.1) + 's';
      }
    });
  });
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('visible'); });
  }

  // ---------- FAQ ----------
  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const item = btn.closest('.faq-item');
      const wasOpen = item.classList.contains('open');
      const list = item.closest('.faq-list');
      if (list) {
        list.querySelectorAll('.faq-item.open').forEach(function (openItem) {
          openItem.classList.remove('open');
          const b = openItem.querySelector('.faq-question');
          if (b) b.setAttribute('aria-expanded', 'false');
        });
      }
      if (!wasOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      } else {
        item.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // ---------- Active nav ----------
  const path = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('[data-nav]').forEach(function (link) {
    const nav = (link.getAttribute('data-nav') || '').toLowerCase();
    if (nav === path) link.classList.add('active');
  });

  // ---------- Language toggle (EN/FR/AR) ----------
  const STORAGE_KEY = 'novaweb_lang';
  const AR_DICT = (window.NovaWebAR || {});
  function normKey(s) {
    return String(s || '')
      .replace(/&rsquo;|&#39;|’|‘/g, "'")
      .replace(/&ldquo;|&rdquo;|“|”/g, '"')
      .replace(/&amp;/g, '&')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function tAr(en, fr) {
    var k = en || fr || '';
    if (!k) return null;
    if (AR_DICT[k]) return AR_DICT[k];
    var nk = normKey(k);
    if (AR_DICT[nk]) return AR_DICT[nk];
    // try matching normalized keys
    for (var key in AR_DICT) {
      if (normKey(key) === nk) return AR_DICT[key];
    }
    return null;
  }
  function getLang() {
    try { var v = localStorage.getItem(STORAGE_KEY); return (v === 'fr' || v === 'ar') ? v : 'en'; } catch (e) { return 'en'; }
  }
  function setLang(lang) {
    lang = (lang === 'fr' || lang === 'ar') ? lang : 'en';
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    applyLang(lang);
  }
  function applyLang(lang) {
    const isFr = lang === 'fr';
    const isAr = lang === 'ar';
    document.documentElement.lang = isAr ? 'ar' : (isFr ? 'fr' : 'en');
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.body.classList.toggle('rtl', isAr);
    document.body.classList.toggle('lang-ar', isAr);

    document.querySelectorAll('[data-en]').forEach(function (el) {
      var en = el.getAttribute('data-en');
      var fr = el.getAttribute('data-fr');
      var ar = el.getAttribute('data-ar') || tAr(en, fr);
      var value = isAr ? (ar || en || fr) : (isFr ? (fr || en) : en);
      if (value === null || value === undefined) return;
      const attr = el.getAttribute('data-lang-attr');
      if (attr) {
        el.setAttribute(attr, value);
      } else {
        el.innerHTML = value;
      }
    });
    // placeholders
    document.querySelectorAll('[data-placeholder-en]').forEach(function (el) {
      var en = el.getAttribute('data-placeholder-en');
      var fr = el.getAttribute('data-placeholder-fr');
      var ar = el.getAttribute('data-placeholder-ar') || tAr(en, fr);
      var value = isAr ? (ar || en || fr) : (isFr ? (fr || en) : en);
      if (value !== null && value !== undefined) el.setAttribute('placeholder', value);
    });
    // select options
    document.querySelectorAll('option[data-en]').forEach(function (opt) {
      var en = opt.getAttribute('data-en');
      var fr = opt.getAttribute('data-fr');
      var ar = opt.getAttribute('data-ar') || tAr(en, fr);
      var value = isAr ? (ar || en || fr) : (isFr ? (fr || en) : en);
      if (value !== null && value !== undefined) opt.textContent = value;
    });
    document.querySelectorAll('.lang-switch button[data-lang]').forEach(function (btn) {
      const active = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }
  document.querySelectorAll('.lang-switch button[data-lang]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setLang(btn.getAttribute('data-lang'));
    });
  });
  applyLang(getLang());

  window.NovaWeb = window.NovaWeb || {};
  window.NovaWeb.getLang = getLang;
  window.NovaWeb.applyLang = applyLang;
  window.NovaWeb.tAr = tAr;
  window.NovaWeb.escapeHtml = function (str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };
})();

