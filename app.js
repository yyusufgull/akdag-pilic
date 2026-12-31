/**
 * Akdağ Tavuk Orhangazi — Etkileşim & Scroll Animasyonları
 */

(() => {
  'use strict';

  /* 1. Canlı Açık/Kapalı Durumu (Mağaza 09:00–20:00) */
  const statusText = document.getElementById('statusText');
  function updateStatus() {
    try {
      const hourStr = new Intl.DateTimeFormat('tr-TR', {
        timeZone: 'Europe/Istanbul',
        hour: '2-digit',
        hour12: false
      }).format(new Date());
      const hour = Number(hourStr);
      if (statusText) {
        statusText.textContent = (hour >= 9 && hour < 20)
          ? 'ŞU AN AÇIK • 20:00’DE KAPANIYOR'
          : 'ŞU AN KAPALI • 09:00’DE AÇILIYOR';
      }
    } catch {
      /* varsayılan metin kalsın */
    }
  }
  updateStatus();

  /* 2. Lenis Smooth Scroll */
  if (window.Lenis) {
    const lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  /* 3. Mobil Menü */
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const hidden = mobileDrawer.classList.toggle('hidden');
      mobileToggle.setAttribute('aria-expanded', String(!hidden));
    });
    mobileDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileDrawer.classList.add('hidden');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* 4. Manifesto Kelime Kelime Scroll Aydınlatma (#hikaye) */
  const manifesto = document.getElementById('manifestoText');
  if (manifesto) {
    const words = manifesto.textContent.trim().split(/\s+/);
    manifesto.innerHTML = words.map((w) => `<span class="manifesto-word">${w}</span>`).join(' ');
    const wordEls = manifesto.querySelectorAll('.manifesto-word');

    function updateManifesto() {
      const rect = manifesto.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(1, Math.max(0, (vh * 0.85 - rect.top) / (rect.height + vh * 0.35)));
      const litCount = Math.floor(progress * wordEls.length);
      wordEls.forEach((el, i) => el.classList.toggle('is-lit', i <= litCount));
    }
    window.addEventListener('scroll', updateManifesto, { passive: true });
    updateManifesto();
  }

  /* 5. Timeline Dikey Turuncu Çizgi Dolumu (#gunun-ritmi) */
  const timeline = document.getElementById('timeline');
  const timelineFill = document.getElementById('timelineFill');
  if (timeline && timelineFill) {
    function updateTimeline() {
      const rect = timeline.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(1, Math.max(0, (vh * 0.7 - rect.top) / rect.height));
      timelineFill.style.height = `${progress * 100}%`;
    }
    window.addEventListener('scroll', updateTimeline, { passive: true });
    updateTimeline();
  }

  /* 6. Reveal Observer */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* 7. Toptan Teklif Formu — Ürün Seçim Butonları & WhatsApp Gönderimi */
  const selectedProducts = new Set();
  document.querySelectorAll('.prod-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prod = btn.dataset.product;
      if (selectedProducts.has(prod)) {
        selectedProducts.delete(prod);
        btn.classList.remove('is-selected');
      } else {
        selectedProducts.add(prod);
        btn.classList.add('is-selected');
      }
    });
  });

  const toast = document.getElementById('toast');
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 4000);
  }

  const form = document.getElementById('wholesaleForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('wf-name')?.value.trim() || '';
      const company = document.getElementById('wf-company')?.value.trim() || '';
      const phone = document.getElementById('wf-phone')?.value.trim() || '';
      const type = document.getElementById('wf-type')?.value || '';
      const volume = document.getElementById('wf-volume')?.value || '';
      const location = document.getElementById('wf-location')?.value.trim() || '';
      const notes = document.getElementById('wf-notes')?.value.trim() || '';
      const products = Array.from(selectedProducts).join(', ') || 'Belirtilmedi';

      const msg = [
        'Merhaba Akdağ Tavuk, toptan fiyat teklifi almak istiyorum.',
        `Yetkili: ${name}`,
        `Firma: ${company}`,
        `Telefon: ${phone}`,
        `İşletme Türü: ${type}`,
        `Haftalık İhtiyaç: ${volume}`,
        `Teslimat Bölgesi: ${location}`,
        `İlgilenilen Ürünler: ${products}`,
        notes ? `Notlar: ${notes}` : ''
      ].filter(Boolean).join('\n');

      showToast('Talebiniz hazırlandı, WhatsApp’a yönlendiriliyorsunuz...');
      window.open(`https://wa.me/905377914642?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    });
  }
})();
