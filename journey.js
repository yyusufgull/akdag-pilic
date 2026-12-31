// Scroll remains native. Only the pinned composition interpolates between positions.
(() => {
  const root = document.querySelector('#yolculuk');
  const stage = root.querySelector('.stage');
  const texts = [...stage.querySelectorAll('.words')];
  const [closed, packed, road] = stage.querySelectorAll('.shot');
  const store = stage.querySelector('.store');
  const plate = stage.querySelector('.platter');
  const running = stage.querySelector('.running');
  const meter = stage.querySelector('.track span');
  const label = stage.querySelector('.illustration');
  const enabled = matchMedia('(prefers-reduced-motion:no-preference) and (min-height:520px)');
  const clamp = n => Math.max(0,Math.min(1,n));
  const ramp = (p,a,b) => {
    const x=clamp((p-a)/(b-a));
    return x*x*(3-2*x);
  };
  const beats=[[0,.064],[.19,.253],[.543,.583],[.685,.752],[.88,1]];
  let travel=0, x=0, target=0, time=0, pending=0, sentence=0;
  function fade(el, opacity) {
    const visible=opacity>.001;
    el.style.visibility=visible?'visible':'hidden';
    el.style.opacity=opacity;
    return visible;
  }
  let render, loading=false;
  async function loadWorld(){
    if (loading || !enabled.matches || location.protocol==='file:') return;
    loading=true;
    try {
      const module=await import('./drive.mjs');
      render=await module.start(stage);
      draw(x);
    } catch (error) {
      console.warn('3D kullanılamıyor, hafif görünüm etkin.',error);
    }
  }
  function draw(p) {
    stage.style.setProperty('--night',ramp(p,.26,.39)-ramp(p,.75,.93));
    stage.style.setProperty('--read',.04+.96*p);
    texts.forEach((el,i)=>{
      const [start,end]=beats[i];
      const enter=i?ramp(p,start-.075,start):1;
      const exit=i===4?0:ramp(p,end,end+.072);
      const opacity=enter-exit;
      if (el.inert !== (opacity<.5)) el.inert=opacity<.5;
      if (!fade(el,opacity)) return;
      const shift=1-enter-exit;
      el.firstElementChild.style.transform='translate3d(0,'+(shift*46)+'px,0) rotateX('+(-shift*14)+'deg)';
      el.lastElementChild.style.transform='translate3d(0,'+(shift*30)+'px,0)';
    });
    const open=ramp(p,.079,.163);
    const route=ramp(p,.275,.36);
    const depart=ramp(p,.379,.465);
    const arrival=ramp(p,.581,.676);
    const dinner=ramp(p,.762,.87);
    const live=enabled.matches && render && render(p);
    stage.classList.toggle('rendered',!!live);
    if(!live){
      // Cross-dissolve between matched shots, then let the type pass through the cut.
      if (fade(closed,1-ramp(p,.14,.165))) {
        closed.querySelector('img').style.transform='scale('+(1+.15*ramp(p,0,.16))+')';
      }
      if (fade(packed,open-route)) {
        packed.querySelector('img').style.transform='scale('+(1.085-.085*ramp(p,.08,.24)+.1*route)+')';
      }
      if (fade(road,depart-arrival)) {
        const t=clamp((p-.38)/.30);
        road.querySelector('img').style.transform='translate3d('+(-3+6*t)+'%,0,0) scale('+(1.12-.05*t)+')';
      }
      if (fade(store,arrival-dinner)) {
        store.style.transform='perspective(1200px) translate3d(0,'+((1-arrival-dinner)*45)+'px,0) rotateY('+((1-arrival)*20-dinner*16)+'deg) scale('+(.84+.16*arrival-.08*dinner)+')';
      }
      if (fade(plate,dinner)) plate.style.transform='scale('+(.78+.22*dinner)+')';
    }
    if (fade(running,ramp(p,.403,.42)-ramp(p,.473,.495))) {
      const t=clamp((p-.407)/.087);
      running.style.transform='translate3d('+(innerWidth*.81-(sentence+innerWidth*.54)*t)+'px,-50%,0)';
    }
    label.style.opacity=live ? 1 : 1-arrival;
    meter.textContent=p<.385?'01':p<.63?'02':p<.81?'03':'04';
  }
  function tick(now) {
    pending=0;
    const dt=Math.min(64,now-time);
    time=now;
    x+=(target-x)*(1-Math.exp(-dt/65));
    if (Math.abs(x-target)<.00025) x=target;
    draw(x);
    if (target!==x) pending=requestAnimationFrame(tick);
  }
  function queue() {
    const next=travel?clamp(scrollY/travel):0;
    if (next===target) return;
    target=next;
    if (!pending) {
      time=performance.now()-12;
      pending=requestAnimationFrame(tick);
    }
  }
  function layout() {
    document.documentElement.classList.toggle('story-on',enabled.matches);
    travel=enabled.matches?root.offsetHeight-stage.offsetHeight:0;
    sentence=running.offsetWidth;
    target=x=travel?clamp(scrollY/travel):0;
    draw(x);
    loadWorld();
  }
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',layout);
  enabled.addEventListener('change',layout);
  layout();
})();
