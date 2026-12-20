(() => {
  'use strict';

  const root = document.documentElement;
  const scroller = () => document.scrollingElement || root;
  let frame = 0;
  let arriving = null;
  let arrivalTimer = 0;

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    root.classList.remove('is-navigating');
  }

  function documentTop(element) {
    let top = 0;
    for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
    return top;
  }

  function finish(target, hash) {
    stop();
    try {
      if (hash !== location.hash) history.pushState(null, '', hash);
    } catch (_) {
      // Yerel dosyalarda geçmiş güncellemesi engellense de kaydırma çalışır.
    }
    if (!target) return;
    if (arriving) arriving.classList.remove('is-arriving');
    clearTimeout(arrivalTimer);
    arriving = target;
    const reveal = target.closest('.detail-reveal');
    if (reveal) reveal.classList.add('is-visible');
    target.classList.add('is-arriving');
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    arrivalTimer = setTimeout(() => target.classList.remove('is-arriving'), 850);
  }

  function navigate(target, hash) {
    stop();
    const scrolling = scroller();
    const start = scrolling.scrollTop;
    const nav = document.getElementById('siteNav');
    const offset = (nav ? nav.offsetHeight : 0) + 16;
    const max = Math.max(0, scrolling.scrollHeight - root.clientHeight);
    const end = target ? Math.max(0, Math.min(max, documentTop(target) - offset)) : 0;
    const distance = end - start;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 220 : Math.min(2000, Math.max(800, 600 + Math.sqrt(Math.abs(distance)) * 12));
    root.classList.add('is-navigating');
    if (Math.abs(distance) < 2) {
      scrolling.scrollTop = end;
      finish(target, hash);
      return;
    }
    let began = null;
    function step(now) {
      if (began === null) began = now;
      const t = Math.min(1, (now - began) / duration);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      scrolling.scrollTop = start + distance * eased;
      if (t < 1) frame = requestAnimationFrame(step);
      else {
        scrolling.scrollTop = end;
        finish(target, hash);
      }
    }
    frame = requestAnimationFrame(step);
  }

  document.addEventListener('click', event => {
    const link = event.target.closest && event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey || link.hasAttribute('download') ||
        (link.target && link.target !== '_self')) return;
    const hash = link.getAttribute('href');
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch (_) { return; }
    const target = id ? document.getElementById(id) : null;
    if (id && !target) return;
    event.preventDefault();
    const menu = document.getElementById('mobileMenu');
    if (menu) menu.classList.add('hidden');
    navigate(target, hash);
  }, true);

  // Yalnızca kullanıcının kaydırma girişimi geçişi durdurur.
  window.addEventListener('wheel', stop, { passive: true });
  window.addEventListener('touchmove', stop, { passive: true });
  window.addEventListener('popstate', stop);
  window.addEventListener('keydown', event => {
    if (['Escape', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) stop();
  });
})();
