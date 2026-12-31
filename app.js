const toggle = document.querySelector('.toggle');
const menu = document.querySelector('#menu');
document.documentElement.classList.add('js');
function showMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Kapat' : 'Menü';
}
toggle.addEventListener('click', () => showMenu(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    showMenu(false);
    toggle.focus();
  }
});
document.querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const lines = Array.from(form.querySelectorAll('label'), label =>
    label.firstChild.textContent + ': ' + label.control.value.trim());
  location.assign(form.action + '?text=' + encodeURIComponent(['Merhaba, toptan fiyat almak istiyorum.', ...lines].join('\n')));
});
// Native timelines handle both scroll directions. Older browsers reveal once.
if (!CSS.supports('animation-timeline: view()') && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('enter');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.block h2,.product,#farkimiz article').forEach(item => observer.observe(item));
}
// Shared controls for both the product catalogue and gallery.
document.querySelectorAll('.collection').forEach(section => {
  const rail = section.querySelector('.rail');
  const cards = [...rail.children];
  const tools = section.querySelector('.rail-tools');
  const [prev,next] = tools.querySelectorAll('button');
  const output = tools.querySelector('output');
  const expand = section.querySelector('.expand');
  const dialog = section.querySelector('dialog');
  const [close,back,forward] = dialog?.querySelectorAll('button') ?? [];
  const image = dialog?.querySelector('img');
  const filters = [...section.querySelectorAll('.filters button')];
  let items = cards, current = 0, step = 1, page = 1;
  // Keep native touch scrolling. The fractional position avoids rounding away slow frames.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pause = document.createElement('button');
  pause.type = 'button';
  pause.className = 'autoplay';
  tools.insertBefore(pause,next);
  let visible=false, hovered=false, touching=false, paused=false;
  let position=0, limit=0, direction=1, frame=0, last=0, delay=0;

  function advance(now) {
    const elapsed = Math.min(50,now-last);
    last=now;
    position += direction * elapsed * (dialog ? 0.033 : 0.022);
    if (position>=limit || position<=0) {
      position=Math.min(limit,Math.max(0,position));
      direction=position===0 ? 1 : -1;
    }
    if (Math.round(position)!==Math.round(rail.scrollLeft)) {
      rail.scrollTo({left:position,behavior:'instant'});
    }
    frame=requestAnimationFrame(advance);
  }
  function sync() {
    if(frame) cancelAnimationFrame(frame);
    frame=0;
    if(!visible || paused || hovered || touching || delay || reduced.matches ||
       !limit || document.hidden || dialog?.open || rail.classList.contains('grid') ||
       rail.querySelector(':focus-visible')) return;
    position=rail.scrollLeft;
    last=performance.now();
    frame=requestAnimationFrame(advance);
  }
  function manual() {
    clearTimeout(delay);
    delay=setTimeout(()=>{delay=0;sync()},2400);
    sync();
  }
  function togglePause() {
    pause.textContent=paused?'▶':'Ⅱ';
    pause.setAttribute('aria-label',paused?'Otomatik kaydırmayı başlat':'Otomatik kaydırmayı duraklat');
    sync();
  }
  pause.onclick=()=>{paused=!paused;togglePause()};
  togglePause();
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    sync();
  }).observe(rail);
  section.addEventListener('pointerenter',e=>{
    if(e.pointerType==='mouse'){hovered=true;sync()}
  });
  section.addEventListener('pointerleave',e=>{
    if(e.pointerType==='mouse'){hovered=false;sync()}
  });
  rail.addEventListener('touchstart',()=>{touching=true;sync()},{passive:true});
  for(const type of ['touchend','touchcancel']){
    rail.addEventListener(type,()=>{touching=false;manual()},{passive:true});
  }
  rail.addEventListener('wheel',manual,{passive:true});
  rail.addEventListener('scroll',()=>{if(delay && !touching)manual()},{passive:true});
  rail.addEventListener('focusin',sync);
  rail.addEventListener('focusout',()=>queueMicrotask(sync));
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',measure);
  dialog?.addEventListener('close',manual);

  function update() {
    const start = Math.max(0,Math.round(rail.scrollLeft / step));
    const end = Math.min(items.length,start+page);
    const count = rail.classList.contains('grid') ? items.length+' ürün' :
      (start+1===end ? end : (start+1)+'–'+end)+' / '+items.length;
    if(output.textContent!==count) output.textContent=count;
    const left=rail.scrollLeft;
    if(prev.disabled!==(left<2)) prev.disabled=left<2;
    if(next.disabled!==(left>=limit-2)) next.disabled=left>=limit-2;
  }
  function measure() {
    const gap = parseFloat(getComputedStyle(rail).columnGap)||0;
    step = items[0].getBoundingClientRect().width+gap;
    page = Math.max(1,Math.floor((rail.clientWidth+gap+1)/step));
    limit=Math.max(0,rail.scrollWidth-rail.clientWidth);
    pause.hidden=reduced.matches || !limit;
    update();
    sync();
  }
  new ResizeObserver(measure).observe(rail);
  rail.addEventListener('scroll',update,{passive:true});
  prev.onclick = () => {manual();rail.scrollBy({left:-step*page})};
  next.onclick = () => {manual();rail.scrollBy({left:step*page})};
  if(section.id==='yorumlar'){
    const load = new IntersectionObserver(async ([entry])=>{
      if(!entry.isIntersecting) return;
      load.disconnect();
      try {
        const response=await fetch('/api/reviews',{signal:AbortSignal.timeout(8000)});
        if(!response.ok) return;
        const data=await response.json();
        const reviews=data.filter(r=>r.author && r.text && Number.isInteger(r.rating) && r.rating>=1 && r.rating<=5);
        if(!reviews.length) return;
        items=reviews.map(r=>{
          const card=cards[0].cloneNode(true);
          const author=document.createElement(r.uri?.startsWith('https://')?'a':'span');
          if(author.tagName==='A') author.href=r.uri;
          author.textContent=r.author;
          card.querySelector('figcaption').replaceChildren(author);
          const stars=card.querySelector(':scope > span');
          stars.textContent='★'.repeat(r.rating)+'☆'.repeat(5-r.rating);
          stars.setAttribute('aria-label','5 üzerinden '+r.rating+' yıldız');
          card.querySelector('blockquote').textContent='“'+r.text+'”';
          return card;
        });
        rail.replaceChildren(...items);
        tools.querySelector('small').textContent='En alakalı yorumlar';
        measure();
      } catch { /* Keep the original excerpts when offline or unconfigured. */ }
    },{rootMargin:'450px'});
    load.observe(section);
    return;
  }
  const picker = document.createElement('select');
  if(filters.length){
    picker.className='category-picker';
    picker.setAttribute('aria-label','Ürün kategorisi');
    filters.forEach((button,i)=>picker.add(new Option(i?button.textContent:'Tüm kategoriler',i)));
    filters[0].parentElement.after(picker);
    picker.onchange=()=>filters[picker.selectedIndex].click();
  }
  filters.forEach((button,i)=>button.onclick = () => {
    manual();
    direction=1;
    picker.selectedIndex=i;
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    items=cards.filter(card=>{
      card.hidden = i!==0 && card.dataset.group!==button.textContent;
      return !card.hidden;
    });
    rail.scrollTo({left:0,behavior:'instant'});
    measure();
  });
  if(expand) expand.onclick = () => {
    const grid=rail.classList.toggle('grid');
    expand.textContent=grid?'Kaydırmalı görünüm':'Tümünü göster';
    expand.setAttribute('aria-pressed',String(grid));
    tools.classList.toggle('simple',grid);
    measure();
  };
  measure();
  if(!dialog.showModal) return;
  function show(index) {
    current=(index+items.length)%items.length;
    const item=items[current], thumb=item.querySelector('img');
    image.src=expand?thumb.src:item.href;
    image.alt=thumb.alt;
    let caption=thumb.alt;
    if(expand){
      dialog.querySelector('h3').textContent=thumb.alt;
      dialog.querySelector('a').href=item.href;
      caption=item.dataset.group+' · '+item.querySelector('small').textContent;
    }
    dialog.querySelector('span').textContent=(current+1)+' / '+items.length+' · '+caption;
    back.disabled=forward.disabled=items.length===1;
  }
  cards.forEach(card=>card.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey) return;
    e.preventDefault();
    show(items.indexOf(card));
    dialog.showModal();
    sync();
  }));
  close.onclick=()=>dialog.close();
  back.onclick=()=>show(current-1);
  forward.onclick=()=>show(current+1);
  dialog.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft') back.click();
    if(e.key==='ArrowRight') forward.click();
  });
  dialog.addEventListener('close',()=>{
    const card=items[current];
    card.focus({preventScroll:true});
    card.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  });
  let start;
  image.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  image.addEventListener('touchend',e=>{
    if(!start)return;
    const end=e.changedTouches[0], dx=end.clientX-start.clientX;
    if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(end.clientY-start.clientY))show(current-Math.sign(dx));
    start=null;
  });
});
