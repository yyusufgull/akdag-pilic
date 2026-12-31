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
// Gallery links still open their full image when dialog support is unavailable.
(() => {
  const dialog = document.querySelector('#galeri dialog');
  if (!dialog.showModal) return;
  const photos = [...document.querySelectorAll('.photo')];
  const image = dialog.querySelector('img');
  const [close,previous,next] = dialog.querySelectorAll('button');
  let index = 0, startX;
  function show(i) {
    index=(i+photos.length)%photos.length;
    image.src=photos[index].href;
    image.alt=photos[index].querySelector('img').alt;
    dialog.querySelector('span').textContent=(index+1)+' / '+photos.length+' · '+image.alt;
  }
  photos.forEach((photo,i)=>photo.addEventListener('click', event=>{
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    show(i);
    dialog.showModal();
  }));
  close.onclick=()=>dialog.close();
  previous.onclick=()=>show(index-1);
  next.onclick=()=>show(index+1);
  dialog.addEventListener('keydown',e=>{
    if (e.key==='ArrowRight') next.click();
    if (e.key==='ArrowLeft') previous.click();
  });
  image.addEventListener('touchstart',e=>{startX=e.touches[0].clientX},{passive:true});
  image.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-startX;
    if (Math.abs(dx)>50) show(index-Math.sign(dx));
  });
})();
