(() => {
  'use strict';
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('main-nav');
  if (toggle && nav) {
    const close = () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded','false'); };
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded',String(open));
    });
    nav.addEventListener('click', e => { if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }
  document.querySelectorAll('[data-filter-group]').forEach(group => {
    const section = group.parentElement;
    const buttons = Array.from(group.querySelectorAll('[data-filter]'));
    const cards = Array.from(section.querySelectorAll('.filter-items > [data-category]'));
    buttons.forEach(button => button.addEventListener('click', () => {
      const category = button.dataset.filter;
      buttons.forEach(b => { b.classList.toggle('active',b===button); b.setAttribute('aria-pressed',String(b===button)); });
      cards.forEach(card => { card.hidden = category !== 'Tümü' && card.dataset.category !== category; });
    }));
  });
  const viewer = document.getElementById('document-viewer');
  if (viewer) {
    const frame = viewer.querySelector('iframe');
    const title = viewer.querySelector('#document-title');
    const external = viewer.querySelector('.viewer-foot a');
    let opener = null;
    document.querySelectorAll('[data-document]').forEach(button => button.addEventListener('click', () => {
      opener = button;
      title.textContent = button.dataset.title;
      frame.src = button.dataset.document;
      external.href = button.dataset.document;
      viewer.showModal();
    }));
    viewer.querySelector('.close-viewer').addEventListener('click', () => viewer.close());
    viewer.addEventListener('close', () => { frame.removeAttribute('src'); if (opener) opener.focus(); });
    viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  }
  const contactForm = document.querySelector('[data-whatsapp-form]');
  if (contactForm) contactForm.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const message = 'Merhaba Akdağ Tavuk,\nAd soyad: ' + data.get('name') +
      '\nTelefon: ' + data.get('phone') + '\nMesaj: ' + data.get('message');
    window.location.href = 'https://wa.me/905362191132?text=' + encodeURIComponent(message);
  });
})();
