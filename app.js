/**
 * Akdağ Piliç Orhangazi
 * Scroll-Driven 3D Fly-Through Motoru (Copperline Koreografisi)
 * + 3D Bakır Perspektif Koridor Canvas'ı
 * + React Bits (SpotlightCard & Magnet)
 * + WhatsApp Fiyat Teklifi, Filtreleme, Accordion & Mobil Menü
 */

(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =================================================================== */
  /* 1. YARDIMCI MATEMATİK & EASING (Copperline Referans Sistemi)        */
  /* =================================================================== */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lin = (t, a, b) => clamp((t - a) / (b - a));
  const easeOut = x => 1 - Math.pow(1 - x, 3);
  const easeIn = x => x * x * x;
  const easeIO = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const mix = (a, b, t) => a + (b - a) * t;

  const REEL = 9.8;

  /* =================================================================== */
  /* 2. SAHNE ÖLÇEKLENDİRME (1600×900 cover-fit + visible-frame clamp)   */
  /* =================================================================== */
  const stage = $('stage');
  const scene = $('scene');
  const plans = $('plans');
  const bgHero = $('bgHero');
  const bgRack = $('bgRack');
  const tunnelCanvas = $('bgTunnelCanvas');
  const tctx = tunnelCanvas ? tunnelCanvas.getContext('2d') : null;
  const siteNav = $('siteNav');
  const scrollProgress = $('scroll-progress');
  const scrollCue = $('scrollCue');
  const track = $('track');
  const details = $('details');

  const hero = $('hero');
  const signA = $('signA');
  const signB = $('signB');
  const wall = $('wall');
  const zone = $('zone');
  const planEls = plans ? Array.from(plans.children) : [];
  const over = $('over');
  const s1 = $('s1');
  const s2 = $('s2');
  const arrows = $('arrows');
  const dots = $('dots');

  let S = 1;
  let VX0 = 0;
  let VW = 1600;
  let narrow = false;
  let cw = 0;
  let ch = 0;

  const fx = (x, w, pad = 24) => Math.min(Math.max(x, VX0 + pad), VX0 + VW - w - pad);

  function layout() {
    S = Math.max(window.innerWidth / 1600, window.innerHeight / 900);
    VW = window.innerWidth / S;
    VX0 = 800 - VW / 2;
    narrow = VW < 760;

    if (plans) plans.classList.toggle('tight', VW < 560);
    if (scene) {
      const tr = `translate(${-800 * S}px, ${-450 * S}px) scale(${S})`;
      scene.style.webkitTransform = tr;
      scene.style.transform = tr;
    }

    if (tunnelCanvas && tctx) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = window.innerWidth;
      ch = window.innerHeight;
      tunnelCanvas.width = Math.round(cw * dpr);
      tunnelCanvas.height = Math.round(ch * dpr);
      tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }
  window.addEventListener('resize', layout);
  layout();

  /* =================================================================== */
  /* 3. 3D BAKIR/ESPRESSO PERSPEKTİF KORİDOR CANVAS'I                    */
  /* =================================================================== */
  const particles = Array.from({ length: 42 }, (_, i) => ({
    angle: (i / 42) * Math.PI * 2 + (i % 5) * 0.4,
    radius: 0.25 + ((i * 37) % 100) / 140,
    z: ((i * 19) % 100) / 100,
    size: 1.1 + ((i * 13) % 10) / 5
  }));

  function drawTunnel(T, turn) {
    if (!tctx || !cw || !ch) return;
    tctx.clearRect(0, 0, cw, ch);

    // Ufuk noktası: kamera koridorda ilerlerken hafif sola dönünce sağa kayar
    const vpX = cw * 0.5 + turn * cw * 0.22;
    const vpY = ch * 0.51 - lin(T, 7.6, 8.6) * ch * 0.12;
    const fly = T * 0.42; // İleri hareket hızı
    const ringCount = 9;

    // Bakır koridor tavan ve yan ışık şeritleri (perspektif)
    tctx.save();
    for (let i = 0; i < ringCount; i++) {
      let z = ((i / ringCount) + fly * 0.5) % 1;
      // Kameraya yaklaştıkça katlanarak büyüsün
      const depth = Math.pow(z, 2.25);
      const rw = cw * 0.08 + depth * cw * 1.45;
      const rh = ch * 0.05 + depth * ch * 1.18;
      const alpha = Math.sin(z * Math.PI) * 0.34 * (1 - lin(T, 7.6, 8.8) * 0.55);

      if (alpha <= 0.005) continue;

      tctx.strokeStyle = `rgba(232, 145, 58, ${alpha.toFixed(3)})`;
      tctx.lineWidth = 0.8 + depth * 2.2;
      tctx.beginPath();
      tctx.rect(vpX - rw / 2, vpY - rh / 2, rw, rh);
      tctx.stroke();

      // Üst bakır ışık çubuğu vurgusu
      tctx.strokeStyle = `rgba(250, 247, 242, ${(alpha * 1.35).toFixed(3)})`;
      tctx.lineWidth = 1 + depth * 2.6;
      tctx.beginPath();
      tctx.moveTo(vpX - rw * 0.24, vpY - rh / 2);
      tctx.lineTo(vpX + rw * 0.24, vpY - rh / 2);
      tctx.stroke();
    }

    // Dört köşeden ufuk noktasına giden kılavuz çizgiler
    const rayAlpha = 0.18 * (1 - lin(T, 7.5, 8.6) * 0.5);
    tctx.strokeStyle = `rgba(232, 145, 58, ${rayAlpha.toFixed(3)})`;
    tctx.lineWidth = 1;
    const corners = [
      [0, 0],
      [cw, 0],
      [cw, ch],
      [0, ch],
      [cw * 0.22, 0],
      [cw * 0.78, 0]
    ];
    for (const [cx, cy] of corners) {
      tctx.beginPath();
      tctx.moveTo(cx, cy);
      tctx.lineTo(vpX, vpY);
      tctx.stroke();
    }

    // Süzülen sıcak köz / altın toz parçacıkları
    for (const pt of particles) {
      const z = (pt.z + fly * 0.35) % 1;
      const depth = Math.pow(z, 2.0);
      const px = vpX + Math.cos(pt.angle + T * 0.08) * pt.radius * cw * depth * 0.85;
      const py = vpY + Math.sin(pt.angle + T * 0.06) * pt.radius * ch * depth * 0.75;
      const alpha = Math.sin(z * Math.PI) * 0.55;
      if (alpha <= 0.02) continue;

      tctx.fillStyle = `rgba(232, 145, 58, ${alpha.toFixed(3)})`;
      tctx.beginPath();
      tctx.arc(px, py, pt.size * (0.5 + depth * 1.4), 0, Math.PI * 2);
      tctx.fill();
    }

    tctx.restore();
  }

  /* =================================================================== */
  /* 4. SAHNE YERLEŞTİRME (Tabelalar, Duvar, Cam Kart, Ürün Yelpazesi)   */
  /* =================================================================== */
  const VP = { x: 800, y: 455 };
  let turn = 0;

  function placeSign(el, q, off, base, fadeIn) {
    if (!el) return;
    const s = 1 / Math.max(0.06, 1 - q);
    const x = VP.x + turn * 900 + off.x * s;
    const y = VP.y + off.y * s;
    const blur = Math.max(0, s - 2.6) * 1.6;
    const op = clamp(fadeIn) * (1 - lin(s, 5.5, 9));
    el.style.fontSize = base + 'px';
    const tr = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${s})`;
    el.style.webkitTransform = tr;
    el.style.transform = tr;
    el.style.filter = blur > 0.05 ? `blur(${blur / s}px)` : 'none';
    el.style.opacity = op;
    el.style.visibility = op < 0.01 ? 'hidden' : 'visible';
  }

  function show(el, op, extra = '', blur = 0) {
    if (!el) return;
    el.style.opacity = op;
    el.style.visibility = op < 0.01 ? 'hidden' : 'visible';
    el.style.filter = blur > 0.05 ? `blur(${blur}px)` : 'none';
    if (extra) {
      el.style.webkitTransform = extra;
      el.style.transform = extra;
    }
  }

  /* Slayt kontrolü (#over) */
  let slideManual = null;
  let slideMix = 0;

  function setDots(n) {
    if (!dots) return;
    Array.from(dots.children).forEach((d, i) => d.classList.toggle('on', i === n));
  }

  const prevBtn = $('prev');
  const nextBtn = $('next');
  if (nextBtn) nextBtn.addEventListener('click', () => { slideManual = 1; });
  if (prevBtn) prevBtn.addEventListener('click', () => { slideManual = 0; });
  if (dots) {
    Array.from(dots.children).forEach((btn, idx) => {
      btn.addEventListener('click', () => { slideManual = idx; });
    });
  }

  /* =================================================================== */
  /* 5. ANA SCROLL -> REEL TIME `T` DÖNGÜSÜ                              */
  /* =================================================================== */
  let target = 0;
  let p = 0;
  let stageFade = 1;
  let isPastStage = false;
  let last = performance.now();

  function readScroll() {
    const sy = window.pageYOffset || document.documentElement.scrollTop || 0;
    const totalScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    // Üst genel ilerleme çubuğu
    if (scrollProgress) {
      scrollProgress.style.width = `${clamp(sy / totalScroll) * 100}%`;
    }

    // Nav arka planı
    if (siteNav) {
      siteNav.classList.toggle('scrolled', sy > 40);
    }

    // Fly-through track ilerlemesi (0 .. 1)
    const trackMax = track ? Math.max(1, track.offsetHeight - window.innerHeight) : window.innerHeight * 6;
    target = clamp(sy / trackMax, 0, 1);

    // Detay bölümüne geçildiğinde sabit sahneyi yumuşakça gizle
    if (details) {
      const dTop = details.getBoundingClientRect().top;
      const vh = window.innerHeight;
      isPastStage = dTop <= 2;
      stageFade = isPastStage ? 0 : clamp(dTop / (vh * 0.8), 0, 1);
      if (stage) {
        stage.classList.toggle('is-past', isPastStage);
        stage.style.opacity = stageFade.toFixed(3);
      }
      if (scrollCue) {
        scrollCue.style.visibility = isPastStage ? 'hidden' : 'visible';
      }
    }
  }

  window.addEventListener('scroll', readScroll, { passive: true });
  readScroll();
  p = target;

  function render(T) {
    turn = easeIO(lin(T, 2.8, 4.3));

    // Arka plan fotoğraf hareketi & crossfade
    if (bgHero) {
      const hScale = 1.04 + lin(T, 0, 4.8) * 0.24;
      const hPanX = -turn * 4.5;
      const hOp = 1 - lin(T, 3.2, 4.8) * 0.78;
      bgHero.style.webkitTransform = `translate(-50%, -50%) translateX(${hPanX}%) scale(${hScale.toFixed(3)})`;
      bgHero.style.transform = `translate(-50%, -50%) translateX(${hPanX}%) scale(${hScale.toFixed(3)})`;
      bgHero.style.opacity = Math.max(0.18, hOp).toFixed(3);
    }

    if (bgRack) {
      const rIn = lin(T, 3.0, 4.6);
      const rScale = 1.18 - lin(T, 4.5, 9.8) * 0.14;
      const rOp = rIn * (0.58 + lin(T, 7.6, 8.8) * 0.18);
      bgRack.style.webkitTransform = `translate(-50%, -50%) scale(${rScale.toFixed(3)})`;
      bgRack.style.transform = `translate(-50%, -50%) scale(${rScale.toFixed(3)})`;
      bgRack.style.opacity = rOp.toFixed(3);
    }

    // 3D bakır perspektif koridor canvas çizimi
    drawTunnel(T, turn);

    // Kaydır ipucu (hemen başta görünür, ilk hareketle solar)
    if (scrollCue) {
      scrollCue.style.opacity = (1 - lin(T, 0.15, 0.75)).toFixed(2);
    }

    // Hero başlık: kamera içinden geçer (0.25–1.2 s)
    const h = easeIn(lin(T, 0.25, 1.2));
    show(
      hero,
      (1 - lin(T, 0.7, 1.2)) * stageFade,
      `translate(${(-h * 240 * S).toFixed(1)}px, ${(h * 130 * S).toFixed(1)}px) scale(${(1 + h * 0.85).toFixed(3)})`,
      h * 14
    );

    // Perspektif asılı tabelalar
    placeSign(signA, easeIn(lin(T, 0, 1.65)) * 0.93, { x: 0, y: -70 }, 34, 1);
    placeSign(signB, mix(-1.4, 0.93, easeIn(lin(T, 1.5, 3.4))), { x: 0, y: -60 }, 30, lin(T, 1.5, 1.9));

    // Duvar sloganı ("Taze / kesim.")
    const wIn = easeOut(lin(T, 3.3, 4.2));
    const wOut = easeIn(lin(T, 6.0, 6.6));
    if (wall) {
      wall.style.fontSize = '82px';
      show(
        wall,
        wIn * (1 - wOut) * 0.92,
        `translate(${(fx(1040, wall.offsetWidth || 300) - wOut * 420 + (1 - wIn) * 260).toFixed(1)}px, 175px) perspective(900px) rotateY(-10deg)`,
        (1 - wIn) * 6 + wOut * 8
      );
    }

    // Cam kalite / soğuk zincir kartı (#zone)
    const zIn = easeOut(lin(T, 3.95, 4.3));
    const zOut = lin(T, 5.95, 6.3);
    if (zone) {
      show(
        zone,
        zIn * (1 - zOut),
        `translate(${(fx(170, 355) - zOut * 160).toFixed(1)}px, ${narrow ? 390 : 320}px) perspective(1000px) rotateY(16deg) scale(${(0.94 + 0.06 * zIn).toFixed(3)})`,
        (1 - zIn) * 10 + zOut * 12
      );
      zone.style.pointerEvents = zIn * (1 - zOut) > 0.5 ? 'auto' : 'none';
    }

    // 3 ürün kartı yelpazesi (#plans)
    if (plans && planEls.length === 3) {
      const pOut = easeIn(lin(T, 7.35, 7.95));
      const pw = plans.classList.contains('tight') ? 440 : 716;
      const pfit = Math.min(1, (VW - 90) / pw);
      const pTr = `translate(${(fx(240, pw * pfit, 20) - pOut * 40).toFixed(1)}px, ${(250 + pOut * 60 + (1 - pfit) * 120).toFixed(1)}px) scale(${(pfit * (1 - pOut * 0.45)).toFixed(3)})`;
      plans.style.webkitTransform = pTr;
      plans.style.transform = pTr;
      plans.style.transformOrigin = '0 100%';

      [6.15, 6.35, 6.75].forEach((t0, i) => {
        const k = easeOut(lin(T, t0, t0 + 0.3));
        const el = planEls[i];
        const sc = [0.82, 0.91, 1][i];
        show(
          el,
          k * (1 - lin(T, 7.6, 7.95)),
          `perspective(1200px) rotateY(-14deg) translateY(${((1 - k) * 32).toFixed(1)}px) scale(${sc})`,
          (1 - k) * 12
        );
      });

      plans.style.pointerEvents = T > 6.4 && T < 7.4 ? 'auto' : 'none';
      if (T < 6.4 || T > 7.4) planEls[2].classList.remove('lift');
    }

    // Genel bakış slaytları (#s1: Trendyol/Yemeksepeti/Getir, #s2: Teklif)
    const oIn = easeOut(lin(T, 7.7, 8.1)) * stageFade;
    const autoSlide = lin(T, 8.85, 9.3);
    if (T < 8.75) slideManual = null;
    const goal = slideManual !== null ? slideManual : autoSlide;
    slideMix += (goal - slideMix) * (slideManual === null ? 1 : 0.14);
    const sm = slideMix;

    show(s1, oIn * (1 - sm), `translateY(-50%) scale(${(1.22 - 0.22 * oIn).toFixed(3)})`, (1 - oIn) * 14 + sm * 10);
    show(s2, oIn * sm, 'translateY(-50%)', (1 - sm) * 10);
    if (over) {
      over.style.visibility = isPastStage || oIn < 0.01 ? 'hidden' : 'visible';
    }
    if (s1) s1.style.pointerEvents = !isPastStage && oIn > 0.3 && sm < 0.5 ? 'auto' : 'none';
    if (s2) s2.style.pointerEvents = !isPastStage && oIn > 0.3 && sm >= 0.5 ? 'auto' : 'none';

    const ui = lin(T, 8.65, 8.95) * stageFade;
    if (arrows) {
      arrows.style.opacity = ui.toFixed(2);
      arrows.style.visibility = isPastStage || ui < 0.01 ? 'hidden' : 'visible';
      arrows.style.pointerEvents = !isPastStage && ui > 0.5 ? 'auto' : 'none';
    }
    if (dots) {
      dots.style.opacity = oIn.toFixed(2);
      dots.style.visibility = isPastStage || oIn < 0.01 ? 'hidden' : 'visible';
    }
    setDots(sm >= 0.5 ? 1 : 0);
  }

  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    p += (target - p) * (reduce ? 1 : 1 - Math.exp(-dt * 7));
    render(p * REEL);
    window.requestAnimationFrame(tick);
  }
  window.requestAnimationFrame(tick);

  /* Hover etkileşimleri */
  if (zone) {
    zone.addEventListener('mouseenter', () => zone.classList.add('open'));
    zone.addEventListener('mouseleave', () => zone.classList.remove('open'));
  }
  if (planEls[2]) {
    planEls[2].addEventListener('mouseenter', () => planEls[2].classList.add('lift'));
    planEls[2].addEventListener('mouseleave', () => planEls[2].classList.remove('lift'));
  }

  /* =================================================================== */
  /* 6. MOBİL MENÜ, FİLTRE, FORM, ACCORDION & REACT BITS                 */
  /* =================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    // Mobil Menü
    const mobileMenuBtn = $('mobileMenuBtn');
    const mobileMenu = $('mobileMenu');
    if (mobileMenuBtn && mobileMenu) {
      mobileMenuBtn.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
      mobileMenu.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => mobileMenu.classList.add('hidden'));
      });
    }

    // Ürün Kategori Filtreleri
    const filterTabs = document.querySelectorAll('.filter-tab');
    const productCards = document.querySelectorAll('.product-card');
    filterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        filterTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const category = tab.getAttribute('data-category');
        productCards.forEach(card => {
          const cardCat = card.getAttribute('data-cat') || '';
          card.style.display = category === 'all' || cardCat.includes(category) ? 'flex' : 'none';
        });
      });
    });

    // Toptan Fiyat & Bilgi Talep Formu (WhatsApp)
    const contactForm = $('contact-form');
    const formFeedback = $('form-feedback');
    if (contactForm) {
      contactForm.addEventListener('submit', e => {
        e.preventDefault();
        const name = $('contact-name')?.value.trim() || 'Belirtilmedi';
        const phone = $('contact-phone')?.value.trim() || 'Belirtilmedi';
        const business = $('contact-business')?.value || 'Restoran';
        const district = $('contact-district')?.value || 'Orhangazi';
        const userMessage = $('contact-message')?.value.trim() || 'Toptan fiyat teklifi almak istiyorum.';

        if (formFeedback) formFeedback.classList.remove('hidden');

        let waText = `*AKDAĞ PİLİÇ ORHANGAZİ - TOPTAN FİYAT & BİLGİ TALEBİ*\n\n`;
        waText += `Ad Soyad / Firma: ${name}\n`;
        waText += `İletişim Telefonu: ${phone}\n`;
        waText += `İşletme Türü: ${business}\n`;
        waText += `Teslimat Bölgesi: ${district}\n`;
        waText += `Talep / Ürünler: ${userMessage}\n\n`;
        waText += `Merhaba Akdağ Piliç, web siteniz üzerinden ilettiğim bu talep için toptan fiyat teklifi ve detaylı şartlarınızı iletmenizi rica ederim.`;

        const targetNumber = '902245730000'; // Akdağ Piliç WhatsApp Hattı
        const whatsappUrl = `https://wa.me/${targetNumber}?text=${encodeURIComponent(waText)}`;
        setTimeout(() => window.open(whatsappUrl, '_blank'), 600);
      });
    }

    // SSS Accordion
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
      const btn = item.querySelector('.faq-btn');
      const content = item.querySelector('.faq-content');
      if (!btn || !content) return;
      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('active');
        faqItems.forEach(other => {
          other.classList.remove('active');
          const oc = other.querySelector('.faq-content');
          if (oc) oc.classList.add('hidden');
        });
        if (!isOpen) {
          item.classList.add('active');
          content.classList.remove('hidden');
        }
      });
    });

    // Detay bölümleri scroll-reveal
    const reveals = document.querySelectorAll('.detail-reveal');
    if (!reduce && 'IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });
      reveals.forEach(el => obs.observe(el));
    } else {
      reveals.forEach(el => el.classList.add('is-visible'));
    }

    // Bölüm bağlantıları için kaydırma geçişi
    let navigationFrame = 0;
    let navigationTarget = null;
    let arrivalTimer = 0;
    function stopNavigation() {
      if (navigationFrame) cancelAnimationFrame(navigationFrame);
      navigationFrame = 0;
      document.documentElement.classList.remove('is-navigating');
    }
    function arrive(target, hash) {
      stopNavigation();
      if (hash !== location.hash) history.pushState(null, '', hash || '#');
      if (!target) return;
      if (navigationTarget) navigationTarget.classList.remove('is-arriving');
      clearTimeout(arrivalTimer);
      navigationTarget = target;
      target.classList.add('is-arriving');
      if (target.classList.contains('detail-reveal')) target.classList.add('is-visible');
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      arrivalTimer = window.setTimeout(() => target.classList.remove('is-arriving'), 850);
    }
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey || link.hasAttribute('download') ||
          (link.target && link.target !== '_self')) return;
      const hash = link.getAttribute('href');
      let id;
      try { id = decodeURIComponent(hash.slice(1)); } catch (_) { return; }
      const target = id ? $(id) : null;
      if (id && !target) return;
      event.preventDefault();
      stopNavigation();
      const start = window.scrollY;
      const navHeight = siteNav ? siteNav.getBoundingClientRect().height : 0;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const end = target ? clamp(target.getBoundingClientRect().top + start - navHeight - 16, 0, maxScroll) : 0;
      const distance = end - start;
      if (reduce || Math.abs(distance) < 2) {
        document.documentElement.classList.add('is-navigating');
        window.scrollTo(0, end);
        arrive(target, hash);
        return;
      }
      const duration = clamp(500 + Math.sqrt(Math.abs(distance)) * 10, 550, 1450);
      let began = 0;
      document.documentElement.classList.add('is-navigating');
      function step(now) {
        if (!began) began = now;
        const progress = clamp((now - began) / duration);
        window.scrollTo(0, start + distance * easeIO(progress));
        if (progress < 1) navigationFrame = requestAnimationFrame(step);
        else arrive(target, hash);
      }
      navigationFrame = requestAnimationFrame(step);
    });
    window.addEventListener('wheel', stopNavigation, { passive: true });
    window.addEventListener('touchstart', stopNavigation, { passive: true });
    window.addEventListener('pointerdown', stopNavigation, { passive: true });
    window.addEventListener('resize', stopNavigation, { passive: true });
    window.addEventListener('popstate', stopNavigation);
    window.addEventListener('keydown', event => {
      if (['Escape', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
        stopNavigation();
      }
    });

    // Kartlarda imleci izleyen ışık
    if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      document.querySelectorAll('.spotlight-card').forEach(card => {
        card.addEventListener('mousemove', e => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
          card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
        });
      });

    }
  });
})();
