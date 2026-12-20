(() => {
  'use strict';

  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('#site-menu');
  function closeMenu() {
    menu.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
  }
  menuButton.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(open));
  });
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });

  const form = document.querySelector('#contact-form');
  document.querySelectorAll('[data-product]').forEach(link => {
    link.addEventListener('click', () => {
      form.elements.message.value = link.dataset.product + ' için fiyat teklifi istiyorum.';
    });
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const message = [
      'Merhaba Akdağ Piliç, toptan fiyat teklifi almak istiyorum.',
      'Ad / Firma: ' + data.get('name'),
      'Telefon: ' + data.get('phone'),
      'Teslimat: ' + data.get('district'),
      'Ürün ve miktar: ' + (data.get('message') || 'Belirtilmedi')
    ].join('\n');
    const url = 'https://wa.me/902245730000?text=' + encodeURIComponent(message);
    document.querySelector('#form-feedback').textContent = 'WhatsApp bağlantısını açmak için aşağıdaki bağlantıyı kullanabilirsiniz.';
    const feedback = document.querySelector('#form-feedback');
    const fallback = document.createElement('a');
    fallback.href = url;
    fallback.target = '_blank';
    fallback.rel = 'noopener noreferrer';
    fallback.textContent = ' WhatsApp’ı aç';
    feedback.appendChild(fallback);
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  const canvas = document.querySelector('#chicken-model');
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  const stage = canvas.parentElement;
  const runway = document.querySelector('#hero-runway');
  const angleLabel = document.querySelector('#angle-label');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)
    || window.matchMedia('(pointer: coarse)').matches;
  const faces = [];
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
  const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const unit = a => {
    const n = Math.hypot(...a) || 1;
    return a.map(v => v/n);
  };
  function face(points, color, center) {
    let normal = unit(cross(sub(points[1], points[0]), sub(points[2], points[0])));
    const middle = [0, 0, 0];
    points.forEach(p => p.forEach((v, i) => { middle[i] += v / points.length; }));
    if (dot(normal, sub(middle, center)) < 0) normal = normal.map(v => -v);
    faces.push({ points, normal, color });
  }
  function ellipsoid(center, radii, color, tilt = 0, lon = 12, lat = 8) {
    if (lowPower) {
      lon = Math.max(7, Math.round(lon * .75));
      lat = Math.max(4, Math.round(lat * .75));
    }
    const c = Math.cos(tilt), s = Math.sin(tilt);
    function point(i, j) {
      const a = i * Math.PI * 2 / lon;
      const b = -Math.PI/2 + j * Math.PI / lat;
      const x = radii[0]*Math.cos(b)*Math.cos(a);
      const y = radii[1]*Math.sin(b);
      const z = radii[2]*Math.cos(b)*Math.sin(a);
      return [center[0]+x*c-y*s, center[1]+x*s+y*c, center[2]+z];
    }
    for (let j=0; j<lat; j++) for (let i=0; i<lon; i++) {
      // Triangular caps avoid degenerate faces at the poles.
      const p = j === 0
        ? [point(i, 0), point(i+1, 1), point(i, 1)]
        : j === lat-1
          ? [point(i, j), point(i+1, j), point(i, lat)]
          : [point(i, j), point(i+1, j), point(i+1, j+1), point(i, j+1)];
      face(p, color, center);
    }
  }
  function tube(a, b, ra, rb, color, sides = 8) {
    if (lowPower) sides = Math.min(sides, 14);
    const axis = unit(sub(b, a));
    const u = unit(cross(axis, Math.abs(axis[1]) < .9 ? [0,1,0] : [1,0,0]));
    const v = cross(axis, u);
    const center = a.map((n, i) => (n+b[i])/2);
    function ring(p, r, i) {
      const t = i * Math.PI * 2 / sides;
      return p.map((n, j) => n + r*(u[j]*Math.cos(t)+v[j]*Math.sin(t)));
    }
    const low = [], high = [];
    for (let i=0; i<sides; i++) {
      low.push(ring(a, ra, i));
      high.push(ring(b, rb, i));
    }
    for (let i=0; i<sides; i++) {
      const n = (i+1)%sides;
      face([low[i], low[n], high[n], high[i]], color, center);
    }
    face(low, color, center);
    if (rb > 0) face(high, color, center);
  }

  const cream = [240, 207, 143], light = [255, 229, 166];
  const gold = [225, 158, 67], red = [204, 68, 44];
  // A small, faceted display plinth.
  tube([0,-1.34,0], [0,-1.15,0], 1.23, 1.23, [160, 76, 42], 32);
  tube([0,-1.15,0], [0,-1.08,0], 1.23, 1.16, [223, 133, 65], 32);
  // Tail feathers, arranged behind the body.
  [
    [-1.02,.41,-.31,-.68], [-1.12,.51,-.14,-.90],
    [-1.17,.52,.05,-1.05], [-1.09,.39,.23,-.82],
    [-.99,.25,.36,-.55]
  ].forEach((p, i) => {
    ellipsoid([p[0],p[1],p[2]], [.61,.18,.16],
      i%2 ? [79,130,98] : [54,105,83], p[3], 10, 6);
  });
  // Legs and toes.
  [-.23,.23].forEach(z => {
    tube([-.12,-.42,z],[-.08,-.91,z],.075,.057,gold);
    tube([-.08,-.91,z],[.12,-1.055,z],.057,.045,gold);
    [-.15,0,.15].forEach(d => {
      tube([.10,-1.055,z],[.36,-1.06,z+d],.042,.012,gold,6);
    });
    tube([-.06,-1.01,z],[-.24,-1.06,z],.035,.012,gold,6);
  });
  ellipsoid([-.20,.02,0],[.88,.61,.56],cream,-.07,16,10);
  ellipsoid([.39,.40,0],[.39,.59,.40],light,-.30);
  ellipsoid([.63,.79,0],[.42,.42,.39],light,0,14,9);
  // A pair of sculpted wings, with overlapping feather tips.
  [-1,1].forEach(side => {
    ellipsoid([-.27,.06,side*.47],[.62,.33,.19],[224,164,82],.12);
    for (let i=0; i<3; i++) {
      ellipsoid([-.56+i*.17,-.05+i*.045,side*(.59+i*.015)],
        [.30,.095,.075], i%2 ? cream : [239,184,103], .38, 9, 5);
    }
    ellipsoid([.78,.88,side*.35],[.105,.105,.065],gold,0,10,6);
    ellipsoid([.80,.89,side*.40],[.061,.068,.045],[42,43,31],0,10,6);
    ellipsoid([.82,.92,side*.431],[.018,.018,.015],[255,239,193],0,8,5);
  });
  tube([.93,.76,0],[1.26,.70,0],.16,0,gold,7);
  ellipsoid([.85,.57,0],[.10,.17,.105],red,-.18,10,6);
  [[.36,1.11,.13],[.52,1.19,.17],[.69,1.19,.15],[.83,1.12,.11]].forEach(p => {
    ellipsoid([p[0],p[1],0],[.12,p[2],.12],red,-.15,10,6);
  });

  let width = 0, height = 0, visible = true, pending = 0, lastDraw = 0;
  let progress = 0;
  const cameraTilt = .27;
  function render() {
    if (!width || !height || !visible) return;
    const yaw = -.32 + progress * Math.PI * 2;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const ct = Math.cos(cameraTilt), st = Math.sin(cameraTilt);
    const scale = Math.min(width / 4.15, height / 3.55);
    const ox = width * .50, oy = height * .51;
    function rotate(p) {
      const x = p[0]*cy+p[2]*sy;
      const z = -p[0]*sy+p[2]*cy;
      return [x, p[1]*ct-z*st, p[1]*st+z*ct];
    }
    function project(p) {
      const k = 6 / (6-p[2]);
      return [ox+p[0]*scale*k, oy-p[1]*scale*k];
    }
    const draw = [];
    for (const f of faces) {
      const n = rotate(f.normal);
      if (n[2] < -.10) continue;
      const pts = f.points.map(rotate);
      const depth = pts.reduce((s,p) => s+p[2], 0) / pts.length;
      const illumination = .61 + .39 * Math.max(0, dot(n, [-.34,.72,.60]));
      const rgb = f.color.map(c => Math.round(clamp(c*illumination,0,255)));
      draw.push({ pts, depth, color: 'rgb('+rgb.join(',')+')' });
    }
    draw.sort((a,b) => a.depth-b.depth);
    ctx.clearRect(0,0,width,height);
    // A soft shadow beneath the display.
    ctx.save();
    ctx.translate(ox, oy+scale*1.23);
    ctx.scale(1,.20);
    const shadow = ctx.createRadialGradient(0,0,0,0,0,scale*1.28);
    shadow.addColorStop(0,'rgba(8,25,17,.40)');
    shadow.addColorStop(1,'rgba(8,25,17,0)');
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(0,0,scale*1.28,0,Math.PI*2);
    ctx.fill();
    ctx.restore();
    ctx.lineWidth = .55;
    ctx.lineJoin = 'round';
    for (const f of draw) {
      const p = f.pts.map(project);
      ctx.beginPath();
      ctx.moveTo(p[0][0],p[0][1]);
      for (let i=1; i<p.length; i++) ctx.lineTo(p[i][0],p[i][1]);
      ctx.closePath();
      ctx.fillStyle = f.color;
      ctx.strokeStyle = f.color;
      ctx.fill();
      ctx.stroke();
    }
    angleLabel.textContent = String(Math.round(progress*360)).padStart(3,'0') + '°';
  }
  function updateProgress() {
    if (motion.matches) {
      progress = 0;
      return;
    }
    const rect = runway.getBoundingClientRect();
    const header = document.querySelector('.site-header').offsetHeight;
    const travel = rect.height - window.innerHeight + header;
    if (travel > 40) {
      progress = clamp((header-rect.top)/travel,0,1);
    } else {
      const stageRect = stage.getBoundingClientRect();
      progress = clamp((header-stageRect.top)/(stageRect.height+header),0,1);
    }
  }
  function schedule() {
    if (pending || !visible) return;
    pending = requestAnimationFrame(tick);
  }
  function tick(time) {
    pending = 0;
    // Limit rendering to roughly 30 frames per second while scrolling.
    if (time-lastDraw < 32) {
      pending = requestAnimationFrame(tick);
      return;
    }
    lastDraw = time;
    updateProgress();
    render();
  }
  function resize() {
    const rect = stage.getBoundingClientRect();
    width = Math.round(rect.width);
    height = Math.round(rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.5);
    canvas.width = Math.round(width*dpr);
    canvas.height = Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    schedule();
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) schedule();
    });
    observer.observe(stage);
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('scroll', () => {
    if (!motion.matches) schedule();
  }, { passive: true });
  if (motion.addEventListener) motion.addEventListener('change', schedule);
  resize();
})();
