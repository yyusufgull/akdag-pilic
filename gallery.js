(() => {
  'use strict';
  const dialog = document.getElementById('gallery-dialog');
  if (!dialog) return;
  const photos = [
    { src: 'assets/gallery/shop.jpg', alt: 'Temsili tavuk satış reyonu', caption: 'Dükkân · Temsili görsel' },
    { src: 'assets/gallery/facility.jpg', alt: 'Temsili paslanmaz çelik hazırlık alanı', caption: 'İmalathane · Temsili görsel' }
  ];
  const image = document.getElementById('gallery-dialog-image');
  const caption = document.getElementById('gallery-dialog-caption');
  let current = 0;
  let opener;
  function show(index) {
    current = (index + photos.length) % photos.length;
    image.src = photos[current].src;
    image.alt = photos[current].alt;
    caption.textContent = photos[current].caption;
  }
  document.querySelectorAll('[data-gallery-index]').forEach(button => {
    button.addEventListener('click', () => {
      opener = button;
      show(Number(button.dataset.galleryIndex));
      dialog.showModal();
    });
  });
  dialog.querySelector('.gallery-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.gallery-prev').addEventListener('click', () => show(current - 1));
  dialog.querySelector('.gallery-next').addEventListener('click', () => show(current + 1));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => opener?.focus());
})();
