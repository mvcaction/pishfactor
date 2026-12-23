(function () {
  'use strict';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var promo = document.querySelector('.promo-video');
  if (promo) {
    var promoLoaded = false;
    function loadPromoMedia() {
      if (promoLoaded) return;
      promoLoaded = true;
      var source = promo.querySelector('source[data-src]');
      if (!source) return;
      source.src = source.getAttribute('data-src');
      source.removeAttribute('data-src');
      promo.load();
    }
    promo.addEventListener('play', loadPromoMedia, { once: true });
    promo.addEventListener('pointerdown', loadPromoMedia, { once: true });
    var touchStartY = 0;
    var touchScroll = false;
    promo.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      touchStartY = e.touches[0].clientY;
      touchScroll = false;
    }, { passive: true });
    promo.addEventListener('touchmove', function (e) {
      if (e.touches.length !== 1) return;
      var dy = e.touches[0].clientY - touchStartY;
      if (Math.abs(dy) > 12) touchScroll = true;
      if (promo.paused && touchScroll) {
        promo.style.pointerEvents = 'none';
      }
    }, { passive: true });
    function restoreVideoPointer() {
      promo.style.pointerEvents = '';
      touchScroll = false;
    }
    promo.addEventListener('touchend', restoreVideoPointer, { passive: true });
    promo.addEventListener('touchcancel', restoreVideoPointer, { passive: true });
    promo.addEventListener('pause', function () {
      promo.style.pointerEvents = '';
    });
  }

  var feat = document.getElementById('features');
  var featBtn = document.getElementById('features-toggle-all');
  if (feat && featBtn) {
    var cats = feat.querySelectorAll('details.feature-category');
    var allOpen = false;
    function syncFeat() {
      var n = 0;
      cats.forEach(function (d) { if (d.open) n++; });
      allOpen = n === cats.length;
      featBtn.textContent = allOpen ? 'بستن همه' : 'باز کردن همه';
      featBtn.setAttribute('aria-pressed', allOpen ? 'true' : 'false');
    }
    featBtn.addEventListener('click', function () {
      cats.forEach(function (d) { d.open = !allOpen; });
      syncFeat();
    });
    cats.forEach(function (d) { d.addEventListener('toggle', syncFeat); });
    syncFeat();
  }

  var faq = document.getElementById('faq');
  if (faq) {
    faq.querySelectorAll('details.faq-item').forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (!item.open) return;
        faq.querySelectorAll('details.faq-item').forEach(function (o) {
          if (o !== item) o.open = false;
        });
      });
    });
  }

  var blocks = document.querySelectorAll('.story-block');
  if (!reduced) {
    document.documentElement.classList.add('js-enhanced');
    if (blocks.length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('is-visible');
            io.unobserve(en.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
      blocks.forEach(function (b) { io.observe(b); });
    } else {
      blocks.forEach(function (b) { b.classList.add('is-visible'); });
    }
  } else {
    blocks.forEach(function (b) { b.classList.add('is-visible'); });
  }

  var bar = document.getElementById('sticky-cta');
  var hero = document.getElementById('hero-cta-anchor');
  var dl = document.getElementById('download');
  if (bar && 'IntersectionObserver' in window) {
    var heroOn = true, dlOn = false;
    var barLink = bar.querySelector('a');
    function syncBar() {
      var on = !heroOn && !dlOn;
      bar.classList.toggle('is-active', on);
      bar.setAttribute('aria-hidden', on ? 'false' : 'true');
      if (barLink) {
        if (on) barLink.removeAttribute('tabindex');
        else barLink.setAttribute('tabindex', '-1');
      }
      try {
        if (on) bar.removeAttribute('inert');
        else bar.setAttribute('inert', '');
      } catch (e) { /* inert unsupported */ }
    }
    if (hero) new IntersectionObserver(function (e) { heroOn = e[0].isIntersecting; syncBar(); }, { threshold: 0.15 }).observe(hero);
    if (dl) new IntersectionObserver(function (e) { dlOn = e[0].isIntersecting; syncBar(); }, { threshold: 0.2 }).observe(dl);
  }

  var footerYear = document.getElementById('footer-year');
  if (footerYear) {
    try {
      var parts = new Intl.DateTimeFormat('en-u-ca-persian', {
        timeZone: 'Asia/Tehran',
        year: 'numeric',
      }).formatToParts(new Date());
      var jy = '';
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].type === 'year') jy = parts[i].value;
      }
      if (jy) {
        footerYear.textContent = jy.replace(/[0-9]/g, function (c) {
          return '۰۱۲۳۴۵۶۷۸۹'[c.charCodeAt(0) - 48];
        });
      }
    } catch (err) {
      /* ignore */
    }
    if (!footerYear.textContent) {
      footerYear.textContent = String(new Date().getFullYear()).replace(/[0-9]/g, function (c) {
        return '۰۱۲۳۴۵۶۷۸۹'[c.charCodeAt(0) - 48];
      });
    }
  }
})();