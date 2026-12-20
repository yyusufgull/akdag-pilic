(() => {
  'use strict';

  const root = document.documentElement;
  const scroller = () => document.scrollingElement || root;
  let frame = 0;
  let stepGoal = null;
  let arriving = null;
  let arrivalTimer = 0;

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    stepGoal = null;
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

  function animateScroll(end, complete) {
    stop();
    const scrolling = scroller();
    const start = scrolling.scrollTop;
    const distance = end - start;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 220 : Math.min(2000, Math.max(800, 600 + Math.sqrt(Math.abs(distance)) * 12));
    root.classList.add('is-navigating');
    if (Math.abs(distance) < 2) {
      scrolling.scrollTop = end;
      stop();
      if (complete) complete();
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
        stop();
        if (complete) complete();
      }
    }
    frame = requestAnimationFrame(step);
  }

  function navigate(target, hash) {
    const scrolling = scroller();
    const nav = document.getElementById('siteNav');
    const offset = (nav ? nav.offsetHeight : 0) + 16;
    const max = Math.max(0, scrolling.scrollHeight - root.clientHeight);
    const end = target ? Math.max(0, Math.min(max, documentTop(target) - offset)) : 0;
    animateScroll(end, () => finish(target, hash));
  }

  const stepButton = document.getElementById('scrollStep');
  if (stepButton) {
    function nextStep(base, scrolling) {
      const height = root.clientHeight;
      const max = Math.max(0, scrolling.scrollHeight - height);
      const track = document.getElementById('track');
      const details = document.getElementById('details');
      const nav = document.getElementById('siteNav');
      const header = (nav ? nav.offsetHeight : 0) + 16;
      if (track && details) {
        const trackTop = documentTop(track);
        const travel = Math.max(1, track.offsetHeight - height);
        const duration = Number(track.dataset.reelDuration) || 9.8;
        const stops = (track.dataset.scrollStops || '').split(',')
          .map(Number).filter(t => t > 0 && t < duration)
          .map(t => trackTop + travel * t / duration);
        // Sahne geçişlerinde durmak yerine tamamlanmış görünümlere ilerle.
        const detailStart = Math.max(0, documentTop(details) - header);
        const sceneStop = stops.find(position => position > base + 8);
        if (base < detailStart - 8) {
          return Math.min(max, sceneStop === undefined ? detailStart : Math.min(sceneStop, detailStart));
        }
        const sections = Array.from(details.querySelectorAll('.sec-block'))
          .map(section => Math.max(0, documentTop(section) - header))
          .filter(position => position > base + 8);
        const nextSection = sections.length ? Math.min(...sections) : max;
        return Math.min(max, base + Math.max(240, height * 0.8), nextSection);
      }
      return Math.min(max, base + Math.max(240, height * 0.8));
    }
    function updateStepButton() {
      const scrolling = scroller();
      const remaining = scrolling.scrollHeight - root.clientHeight - scrolling.scrollTop;
      stepButton.disabled = remaining <= 4;
    }
    stepButton.addEventListener('click', () => {
      const scrolling = scroller();
      const start = Math.max(scrolling.scrollTop, stepGoal === null ? 0 : stepGoal);
      const end = nextStep(start, scrolling);
      if (end <= scrolling.scrollTop) return;
      animateScroll(end, () => window.dispatchEvent(new Event('scrollstepend')));
      stepGoal = end;
    });
    window.addEventListener('scroll', updateStepButton, { passive: true });
    window.addEventListener('resize', updateStepButton, { passive: true });
    window.addEventListener('load', updateStepButton);
    updateStepButton();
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
