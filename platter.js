// A textured relief mesh for the plate, breast, wings, drumsticks and garnish.
// Keep the server-rendered image visible until the first successful draw.
(async () => {
  const stage = document.querySelector('.platter');
  const image = stage.querySelector('img');
  const canvas = stage.querySelector('canvas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || navigator.connection?.saveData || !window.IntersectionObserver) return;
  if(!matchMedia('(min-height:620px)').matches) return;
  const story=document.querySelector('#yolculuk');
  await image.decode().catch(() => {});
  if (!image.naturalWidth) return;
  const gl = canvas.getContext('webgl', {
    alpha:true, antialias:false, powerPreference:'low-power', failIfMajorPerformanceCaveat:true
  });
  if (!gl) return;
  const program = gl.createProgram();
  function attach(type, code) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  attach(gl.VERTEX_SHADER, `
    attribute vec3 vertex;
    uniform float progress;
    varying vec2 uv;
    void main(){
      uv = vec2(.496,.496) + vertex.xy * vec2(.477,-.484);
      float a = progress * -2.85;
      float b = progress * .58;
      vec2 p = mat2(cos(a),sin(a),-sin(a),cos(a)) * vertex.xy;
      float z = vertex.z * cos(b) - p.y * sin(b);
      float y = p.y * cos(b) + vertex.z * sin(b);
      gl_Position = vec4(p.x*.987, y*.987, -z*.65, 1.0);
    }`);
  attach(gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying vec2 uv;
    uniform sampler2D dish;
    void main(){gl_FragColor=texture2D(dish,uv);}
  `);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const mobile = matchMedia('(max-width:760px)').matches;
  const rings = mobile ? 42 : 64, segments = rings * 2;
  const vertices = [], indices = [];
  for (let i=0; i<=rings; i++) {
    for (let j=0; j<=segments; j++) {
      const r = i/rings, t = j/segments * Math.PI*2;
      const x = Math.cos(t)*r, y = Math.sin(t)*r;
      const dome = (cx,cy,rx,ry,h) => h*Math.sqrt(Math.max(0,1-((Math.abs(x)-cx)/rx)**2-((y-cy)/ry)**2));
      const z = Math.max(.04*r**8,dome(0,.16,.4,.64,.39),
        dome(.43,.39,.12,.28,.21),dome(.33,-.19,.21,.34,.26),
        dome(.15,-.57,.105,.3,.14),dome(.69,0,.19,.5,.095));
      vertices.push(x,y,z);
      if (!i || !j) continue;
      const k = i*(segments+1)+j, prev=k-segments-1;
      indices.push(prev-1,k-1,k,prev-1,k,prev);
    }
  }
  function buffer(target,data) {
    gl.bindBuffer(target,gl.createBuffer());
    gl.bufferData(target,data,gl.STATIC_DRAW);
  }
  buffer(gl.ARRAY_BUFFER,new Float32Array(vertices));
  buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices));
  const pos=gl.getAttribLocation(program,'vertex');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  for (const side of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D,side,gl.CLAMP_TO_EDGE);
  try {
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  } catch (error) {
    // Local files and restricted image origins keep the CSS rotation.
    if (error.name === 'SecurityError') return;
    throw error;
  }
  if (gl.getError() !== gl.NO_ERROR) return;
  gl.enable(gl.DEPTH_TEST);
  const locationProgress=gl.getUniformLocation(program,'progress');
  let active=false, pending=0, last=-1;
  function draw() {
    pending=0;
    if (!active || reduced.matches || gl.isContextLost()) return;

    const progress=scrollY/Math.max(1,story.offsetHeight-story.firstElementChild.offsetHeight);
    if(progress<.74 || progress>1.35) return;
    const value=Math.min(1,Math.max(0,(progress-.76)*1.75));
    const width=Math.min(mobile?640:1080,Math.round(stage.clientWidth*Math.min(devicePixelRatio,2)));
    if (width!==canvas.width) {
      canvas.width=canvas.height=width;
      gl.viewport(0,0,width,width);
    } else if (value===last && stage.classList.contains('live')) return;
    last=value;
    gl.uniform1f(locationProgress,value);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    stage.classList.add('live');
  }
  function queue() {
    if (active && !pending && !reduced.matches) pending=requestAnimationFrame(draw);
  }
  new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting;
    if (active) { last=-1; queue(); }
  }).observe(stage);
  canvas.addEventListener('webglcontextlost',()=>stage.classList.remove('live'));
  reduced.addEventListener('change',()=>{stage.classList.remove('live');queue()});
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',queue);
})();
