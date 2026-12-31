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
  const [close,back,forward] = dialog.querySelectorAll('button');
  const image = dialog.querySelector('img');
  const filters = [...section.querySelectorAll('.filters button')];
  let items = cards, current = 0, step = 1, page = 1;
  function update() {
    const start = Math.max(0,Math.round(rail.scrollLeft / step));
    const end = Math.min(items.length,start+page);
    output.textContent = rail.classList.contains('grid') ? items.length+' ürün' :
      (start+1===end ? end : (start+1)+'–'+end)+' / '+items.length;
    prev.disabled = rail.scrollLeft < 2;
    next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth-2;
  }
  function measure() {
    const gap = parseFloat(getComputedStyle(rail).columnGap)||0;
    step = items[0].getBoundingClientRect().width+gap;
    page = Math.max(1,Math.floor((rail.clientWidth+gap+1)/step));
    update();
  }
  new ResizeObserver(measure).observe(rail);
  rail.addEventListener('scroll',update,{passive:true});
  prev.onclick = () => rail.scrollBy({left:-step*page});
  next.onclick = () => rail.scrollBy({left:step*page});
  const picker = document.createElement('select');
  if(filters.length){
    picker.className='category-picker';
    picker.setAttribute('aria-label','Ürün kategorisi');
    filters.forEach((button,i)=>picker.add(new Option(i?button.textContent:'Tüm kategoriler',i)));
    filters[0].parentElement.after(picker);
    picker.onchange=()=>filters[picker.selectedIndex].click();
  }
  filters.forEach((button,i)=>button.onclick = () => {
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
