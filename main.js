/* =========================================================
   Plumber Grants Pass — Shared JavaScript
   ========================================================= */

(function () {
  'use strict';

  /* ---------------------------------------------------------
     Sticky Header on Scroll
  --------------------------------------------------------- */
  function initStickyHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    const SCROLL_THRESHOLD = 40;

    function onScroll() {
      if (window.scrollY > SCROLL_THRESHOLD) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------------------------------------------------------
     Mobile Hamburger Menu Toggle
  --------------------------------------------------------- */
  function initHamburger() {
    const hamburger  = document.querySelector('.hamburger');
    const mobileNav  = document.querySelector('.mobile-nav');
    const body       = document.body;

    if (!hamburger || !mobileNav) return;

    function openMenu() {
      hamburger.classList.add('open');
      hamburger.setAttribute('aria-expanded', 'true');
      mobileNav.classList.add('open');
      body.style.overflow = 'hidden';
    }

    function closeMenu() {
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      mobileNav.classList.remove('open');
      body.style.overflow = '';
    }

    hamburger.addEventListener('click', function () {
      const isOpen = hamburger.classList.contains('open');
      isOpen ? closeMenu() : openMenu();
    });

    /* Close when a nav link is tapped */
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    /* Close on ESC */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---------------------------------------------------------
     FAQ Accordion
  --------------------------------------------------------- */
  function initFaqAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    if (!faqItems.length) return;

    faqItems.forEach(function (item) {
      const question = item.querySelector('.faq-question');
      const answer   = item.querySelector('.faq-answer');

      if (!question || !answer) return;

      question.setAttribute('aria-expanded', 'false');
      question.setAttribute('aria-controls', answer.id || '');

      question.addEventListener('click', function () {
        const isOpen = item.classList.contains('open');

        /* Close all other open items */
        faqItems.forEach(function (other) {
          if (other !== item && other.classList.contains('open')) {
            other.classList.remove('open');
            const otherQ = other.querySelector('.faq-question');
            if (otherQ) otherQ.setAttribute('aria-expanded', 'false');
          }
        });

        /* Toggle current */
        item.classList.toggle('open', !isOpen);
        question.setAttribute('aria-expanded', String(!isOpen));
      });
    });
  }

  /* ---------------------------------------------------------
     Lazy Image Loading (IntersectionObserver)
  --------------------------------------------------------- */
  function initLazyImages() {
    const lazyImgs = document.querySelectorAll('img.lazy[data-src]');
    if (!lazyImgs.length) return;

    if (!('IntersectionObserver' in window)) {
      /* Fallback: load all immediately */
      lazyImgs.forEach(function (img) {
        img.src = img.dataset.src;
        if (img.dataset.srcset) img.srcset = img.dataset.srcset;
        img.classList.add('loaded');
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const img = entry.target;
          img.src = img.dataset.src;
          if (img.dataset.srcset) img.srcset = img.dataset.srcset;
          img.addEventListener('load', function () {
            img.classList.add('loaded');
          });
          obs.unobserve(img);
        });
      },
      { rootMargin: '200px 0px' }
    );

    lazyImgs.forEach(function (img) {
      observer.observe(img);
    });
  }

  /* ---------------------------------------------------------
     Smooth Scroll for anchor links
  --------------------------------------------------------- */
  function initSmoothScroll() {
    document.addEventListener('click', function (e) {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;

      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;

      const target = document.querySelector(hash);
      if (!target) return;

      e.preventDefault();

      const headerH = parseInt(
        getComputedStyle(document.documentElement)
          .getPropertyValue('--header-h'),
        10
      ) || 72;

      const top = target.getBoundingClientRect().top + window.scrollY - headerH - 16;

      window.scrollTo({ top, behavior: 'smooth' });

      /* Update URL hash without jumping */
      history.pushState(null, '', hash);
    });
  }

  /* ---------------------------------------------------------
     Active Nav Link Highlighter (IntersectionObserver)
  --------------------------------------------------------- */
  function initActiveNav() {
    const navLinks = document.querySelectorAll('.main-nav a[href^="#"], .mobile-nav a[href^="#"]');
    if (!navLinks.length) return;

    const sectionIds = Array.from(navLinks)
      .map(function (link) { return link.getAttribute('href'); })
      .filter(function (href) { return href && href.startsWith('#'); });

    const sections = sectionIds
      .map(function (id) { return document.querySelector(id); })
      .filter(Boolean);

    if (!sections.length) return;

    function setActive(id) {
      navLinks.forEach(function (link) {
        const matches = link.getAttribute('href') === id;
        link.classList.toggle('active', matches);
      });
    }

    if (!('IntersectionObserver' in window)) return;

    const headerH = parseInt(
      getComputedStyle(document.documentElement)
        .getPropertyValue('--header-h'),
      10
    ) || 72;

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActive('#' + entry.target.id);
          }
        });
      },
      {
        rootMargin: '-' + (headerH + 20) + 'px 0px -60% 0px',
        threshold: 0,
      }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* ---------------------------------------------------------
     Init all on DOM ready
  --------------------------------------------------------- */
  function init() {
    initStickyHeader();
    initHamburger();
    initFaqAccordion();
    initLazyImages();
    initSmoothScroll();
    initActiveNav();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
