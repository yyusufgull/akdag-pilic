/**
 * Akdağ Tavuk Orhangazi — Three.js ColdMistCanvas
 * Hero arka planında yumuşak soğuk sis ve amber parlaklık dalgası
 */

(() => {
  const THREE = window.THREE;
  const canvas = document.getElementById('coldMistCanvas');
  if (!THREE || !canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec2 uMouse;
      uniform vec2 uRes;
      varying vec2 vUv;

      void main() {
        vec2 uv = vUv;
        float t = uTime * 0.18;

        float wave1 = sin(uv.x * 3.2 + t) * cos(uv.y * 2.6 - t * 0.7);
        float wave2 = cos((uv.x + uv.y) * 2.4 - t * 0.9);
        float mist = smoothstep(-0.6, 0.85, wave1 * 0.6 + wave2 * 0.4);

        vec2 m = uMouse;
        float d = distance(uv, m);
        float glow = exp(-d * 3.4) * 0.35;

        vec3 noir = vec3(0.047, 0.043, 0.039);
        vec3 cold = vec3(0.11, 0.17, 0.21);
        vec3 amber = vec3(0.85, 0.467, 0.024);

        vec3 col = mix(noir, cold, mist * 0.55);
        col += amber * (glow * 0.55 + smoothstep(0.65, 1.0, wave2) * 0.08);
        gl_FragColor = vec4(col, 0.95);
      }
    `
  });

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  scene.add(quad);

  function resize() {
    const parent = canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
  }
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('pointermove', (e) => {
    uniforms.uMouse.value.set(e.clientX / window.innerWidth, 1.0 - e.clientY / window.innerHeight);
  }, { passive: true });

  const clock = new THREE.Clock();
  function render() {
    requestAnimationFrame(render);
    uniforms.uTime.value = clock.getElapsedTime();
    renderer.render(scene, camera);
  }
  render();
})();
