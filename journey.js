// Native scrolling drives one pinned stage. The four chapters below remain ordinary HTML.
(() => {
  const root = document.querySelector('#yolculuk');
  const stage = root.querySelector('.stage');
  const texts = [...root.querySelectorAll('.words')];
  const cargo = root.querySelector('.cargo');
  const truck = root.querySelector('.van');
  const store = root.querySelector('.store');
  const plate = root.querySelector('.platter');
  const running = root.querySelector('.running');
  const meter = root.querySelector('.track span');
  const enabled = matchMedia('(prefers-reduced-motion:no-preference) and (min-height:620px)');
  const clamp = n => Math.max(0,Math.min(1,n));
  function ramp(t,a,b) {
    const f = clamp((t-a)/(b-a));
    return f*f*(3-2*f);
  }
  function frame(item,n) {
    if (item.frame===n) return;
    item.frame=n;
    item.querySelector("img").style.transform='translate('+(-100*(n%6)/6)+'%,'+(-100*Math.floor(n/6)/6)+'%)';
  }
  let pending=0, last=-1, travel=0;
  function draw() {
    pending=0;
    const p=travel ? clamp(scrollY/travel) : 0;
    if (last===p) return;
    last=p;
    const blue=ramp(p,.25,.39)-ramp(p,.74,.95);
    stage.style.setProperty('--night',blue);
    stage.style.setProperty('--read',.04+.96*p);
    const breakpoints=[[0,.075],[.17,.27],[.51,.60],[.68,.76],[.87,1]];
    texts.forEach((el,i)=>{
      const [start,end]=breakpoints[i];
      const enter=i?ramp(p,start-.065,start):1;
      const exit=i===4?0:ramp(p,end,end+.06);
      const opacity=enter-exit;
      if (el.inert !== (opacity<.5)) el.inert=opacity<.5;
      el.style.opacity=opacity;
      el.style.transform='translateY('+((1-enter-exit)*35)+'px)';
    });
    const change=ramp(p,.405,.50);
    const arrival=ramp(p,.60,.695);
    const dinner=ramp(p,.765,.866);
    frame(cargo,Math.round(35*clamp(p/.44)));
    cargo.style.opacity=1-change;
    cargo.style.transform='translateY('+(-change*22)+'%) scale('+(1-.22*change)+')';
    frame(truck,Math.round(35*clamp((p-.44)/.38)));
    store.style.opacity=arrival-dinner;
    store.style.transform='perspective(900px) rotateY('+((1-arrival)*42-dinner*32)+'deg) scale('+(.75+.25*arrival-.12*dinner)+')';
    truck.style.opacity=change-arrival;
    truck.style.transform='translateX('+(-45*(1-change)+arrival*48)+'%)';
    plate.style.opacity=dinner;
    plate.style.transform='scale('+(.6+.4*dinner)+')';
    running.style.opacity=ramp(p,.305,.35)-ramp(p,.44,.49);
    running.style.transform='translate('+ (75-245*clamp((p-.30)/.2))+'vw,-50%)';
    meter.textContent=p<.44?'01':p<.65?'02':p<.81?'03':'04';
  }
  function queue(){if (!pending) pending=requestAnimationFrame(draw)}
  function layout(){
    document.documentElement.classList.toggle('story-on',enabled.matches);
    travel=enabled.matches?root.offsetHeight-stage.offsetHeight:0;
    last=-1;
    draw();
  }
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',layout);
  enabled.addEventListener('change',layout);
  layout();
})();
