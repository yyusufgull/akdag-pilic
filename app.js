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
