(() => {
  'use strict';
  const buttons = Array.from(document.querySelectorAll('[data-filter]'));
  const cards = Array.from(document.querySelectorAll('[data-category]'));
  const count = document.querySelector('.catalog-count');
  function filter(value) {
    buttons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.filter === value)));
    cards.forEach(card => { card.hidden = value !== 'Tümü' && card.dataset.category !== value; });
    if (count) count.textContent = cards.filter(card => !card.hidden).length + ' kayıt gösteriliyor';
  }
  buttons.forEach(button => button.addEventListener('click', () => filter(button.dataset.filter)));
  if (buttons.length) filter('Tümü');
  function openRecord() {
    const id = decodeURIComponent(location.hash.slice(1));
    const record = id && document.getElementById(id);
    if (record && record.matches('details.digital-record')) {
      filter('Tümü');
      record.open = true;
      record.scrollIntoView({block:'start'});
    }
  }
  window.addEventListener('hashchange', openRecord);
  openRecord();
})();
