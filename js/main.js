/* ==========================================================================
   May Zin Oo · Portfolio · behaviour
   - Light / dark theme toggle (saved in localStorage)
   - tsParticles "ledger network" background, recoloured per theme
   - Mobile menu, active nav link, scroll reveal
   ========================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const THEME_KEY = 'theme';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PARTICLE_COLORS = {
    light: { dot: '#0F766E', link: '#0F766E', dotOpacity: 0.35, linkOpacity: 0.18 },
    dark:  { dot: '#2DD4BF', link: '#2DD4BF', dotOpacity: 0.55, linkOpacity: 0.22 }
  };

  /* ---------- Theme ---------- */
  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function updateToggleLabel(button, theme) {
    const next = theme === 'dark' ? 'light' : 'dark';
    button.setAttribute('aria-label', 'Switch to ' + next + ' theme');
  }

  function initThemeToggle() {
    const button = document.querySelector('.theme-toggle');
    if (!button) return;

    updateToggleLabel(button, currentTheme());

    button.addEventListener('click', function () {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem(THEME_KEY, next);
      updateToggleLabel(button, next);
      loadParticles(next);
    });

    // Follow the system setting until the visitor picks a theme themselves
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (event) {
      if (localStorage.getItem(THEME_KEY)) return;
      const theme = event.matches ? 'dark' : 'light';
      root.setAttribute('data-theme', theme);
      updateToggleLabel(button, theme);
      loadParticles(theme);
    });
  }

  /* ---------- Particles ---------- */
  function particleOptions(theme) {
    const c = PARTICLE_COLORS[theme];
    return {
      fullScreen: { enable: false },
      background: { color: { value: 'transparent' } },
      fpsLimit: 60,
      detectRetina: true,
      particles: {
        number: { value: 60, density: { enable: true } },
        color: { value: c.dot },
        opacity: { value: c.dotOpacity },
        size: { value: { min: 1.5, max: 3.5 } },
        links: { enable: true, distance: 150, color: c.link, opacity: c.linkOpacity, width: 1 },
        move: { enable: !reducedMotion, speed: 0.6, outModes: { default: 'bounce' } }
      },
      interactivity: {
        events: { onHover: { enable: !reducedMotion, mode: 'grab' } },
        modes: { grab: { distance: 160, links: { opacity: 0.45 } } }
      }
    };
  }

  let particlesReady = null;

  async function loadParticles(theme) {
    // The site still works without the library (e.g. offline or CDN blocked)
    if (typeof window.tsParticles === 'undefined' || typeof window.loadSlim !== 'function') return;

    try {
      if (!particlesReady) particlesReady = window.loadSlim(window.tsParticles);
      await particlesReady;

      const existing = window.tsParticles.domItem(0);
      if (existing) existing.destroy();

      await window.tsParticles.load({ id: 'particles', options: particleOptions(theme) });
    } catch (error) {
      console.warn('Particle background could not load:', error);
    }
  }

  /* ---------- Mobile menu ---------- */
  function initMobileMenu() {
    const button = document.querySelector('.nav__menu-btn');
    const links = document.getElementById('nav-links');
    if (!button || !links) return;

    function setOpen(open) {
      links.classList.toggle('is-open', open);
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    button.addEventListener('click', function () {
      setOpen(!links.classList.contains('is-open'));
    });

    links.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });
  }

  /* ---------- Active nav link + scroll reveal ---------- */
  function initScrollEffects() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    const revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach(function (el) { revealObserver.observe(el); });

    const navLinks = Array.from(document.querySelectorAll('.nav__links a'));
    const sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    document.querySelectorAll('main section[id]').forEach(function (section) { sectionObserver.observe(section); });
  }

  /* ---------- Init ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());

    initThemeToggle();
    initMobileMenu();
    initScrollEffects();
    loadParticles(currentTheme());
  });
})();
