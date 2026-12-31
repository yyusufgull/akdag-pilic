// Every sheet contains 36 camera angles, in six rows. Only move the visible sheets.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const saving = navigator.connection?.saveData;
  const visible = new Set();
  let pending = 0;
  const clamp = n => Math.max(0, Math.min(1, n));

  function paint(model, frame) {
    if (model.frame === frame || !model.firstChild) return;
    model.frame = frame;
    model.firstChild.style.transform =
      'translate(' + (-100 * (frame % 6) / 6) + '%, ' + (-100 * Math.floor(frame / 6) / 6) + '%)';
  }
  function update() {
    pending = 0;
    if (reduced.matches) return;
    const height = innerHeight;
    const positions = Array.from(visible, model => {
      const rect = model.getBoundingClientRect();
      return [model, clamp((height - rect.top) / (height + rect.height))];
    });
    for (const [model, progress] of positions) {
      if (model === hero) {
        if (!viewer.hasPointerCapture(pointerId) && !hero.manual) {
          const turn = Math.round((scrollY - originY) / Math.max(innerHeight, 1) * 28);
          paint(hero, ((originFrame + turn) % 36 + 36) % 36);
        }
        continue;
      }
      const truck = model.dataset.model === 'truck';
      const frame = model.dataset.model === 'pin'
        ? Math.round(34 + progress * 9)
        : Math.round(progress * (truck ? 35 : 24));
      paint(model, frame % 36);
      if (truck) model.style.translate = (progress * 60 - 30) + '% 0';
    }
  }
  function schedule() {
    if (!pending && visible.size && !reduced.matches) pending = requestAnimationFrame(update);
  }
  function load(model) {
    if (model.firstChild) return;
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.draggable = false;
    img.onload = () => model.classList.add('ready');
    img.onerror = () => model.classList.add('failed');
    img.src = 'assets/3d/' + model.dataset.model + '.webp';
    model.append(img);
    paint(model, 0);
  }
  const viewer = document.querySelector('.viewer');
  const control = document.querySelector('.view-switch');
  const hero = viewer.firstElementChild;
  const caption = document.querySelector('figcaption');
  const original = caption.textContent;
  if (matchMedia('(max-width:760px)').matches || saving) hero.dataset.model = 'whole';
  if (saving || !('IntersectionObserver' in window)) document.body.classList.add('lightweight');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (isIntersecting) {
          load(target);
          visible.add(target);
        } else visible.delete(target);
      }
      schedule();
    });
    document.querySelectorAll('.model').forEach(model => {
      if (model === hero || !saving) observer.observe(model);
    });
    addEventListener('scroll', schedule, {passive:true});
    addEventListener('resize', schedule);
    reduced.addEventListener('change', schedule);
  }
  control.hidden = false;
  control.addEventListener('click', () => {
    const open = viewer.hidden;
    if (open) {
      load(hero);
      originY = scrollY;
      originFrame = hero.frame;
      hero.manual = false;
    }
    viewer.hidden = !open;
    control.setAttribute('aria-pressed', String(open));
    control.textContent = open ? 'Fotoğrafa dön' : '3D incele';
    caption.textContent = open ? 'Döndürmek için sürükleyin veya ok tuşlarını kullanın' : original;
    if (open) viewer.focus({preventScroll:true});
  });
  viewer.tabIndex = 0;
  viewer.setAttribute('role','group');
  viewer.setAttribute('aria-label','Bütün piliç modeli. Sağ ve sol oklarla döndürün.');
  let start, angle, originY, originFrame, pointerId = 0;
  viewer.addEventListener('pointerdown', e => {
    pointerId = e.pointerId;
    start = e.clientX;
    angle = hero.frame;
    viewer.setPointerCapture(e.pointerId);
  });
  viewer.addEventListener('pointermove', e => {
    if (!viewer.hasPointerCapture(e.pointerId)) return;
    const delta = Math.round((e.clientX - start) * 36 / viewer.clientWidth);
    if (delta) hero.manual = true;
    paint(hero, ((angle + delta) % 36 + 36) % 36);
  });
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      hero.manual = true;
      paint(hero,(hero.frame + (e.key === 'ArrowLeft' ? 35 : 1)) % 36);
    } else if (e.key === 'Escape') {
      control.click();
      control.focus();
    }
  });
})();
