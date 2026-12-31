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
      if (!saving) observer.observe(model);
    });
    addEventListener('scroll', schedule, {passive:true});
    addEventListener('resize', schedule);
    reduced.addEventListener('change', schedule);
  }
})();
