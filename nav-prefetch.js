/**
 * Lightweight sibling-route & asset prefetcher for instant tab switching.
 */
(function () {
  'use strict';

  const ROUTES = ['index.html', 'program.html', 'in-the-making.html', 'about.html'];
  const prefetched = new Set();

  function prefetchUrl(url, asType) {
    if (!url || prefetched.has(url)) return;
    prefetched.add(url);
    const link = document.createElement('link');
    link.rel = 'prefetch';
    if (asType) link.as = asType;
    link.href = url;
    document.head.appendChild(link);
  }

  function warmRoutes() {
    const current = window.location.pathname.split('/').pop() || 'index.html';
    ROUTES.forEach((route) => {
      if (route !== current) {
        prefetchUrl(route, 'document');
      }
    });
  }

  // Hover / touch pre-warming on nav links
  document.addEventListener(
    'pointerenter',
    (e) => {
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      const link = target.closest('.nav-link, .brand-wordmark');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http')) return;
      prefetchUrl(href, 'document');
      if (href === 'index.html') {
        prefetchUrl('cream-butterfly.webp', 'image');
        prefetchUrl('orange-butterfly.webp', 'image');
      } else if (href === 'program.html') {
        prefetchUrl('program_subject.png', 'image');
      }
    },
    { capture: true, passive: true }
  );

  const scheduleIdle = window.requestIdleCallback || function (cb) { return setTimeout(cb, 250); };
  if (document.readyState === 'complete') {
    scheduleIdle(warmRoutes);
  } else {
    window.addEventListener('load', () => scheduleIdle(warmRoutes), { once: true });
  }
})();
